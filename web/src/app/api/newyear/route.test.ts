import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../../../next.config";
import { BOT_CHECK } from "@/lib/newyear/bot";
import { BREAKER, HOLD, KEY_CLOSED_SECONDS, PER_ADDRESS, PER_ADDRESS_TRIES, PER_DEVICE } from "@/lib/newyear/budget.server";
import { ENDS_AT } from "@/lib/newyear/event";
import { LOOKS, PAINTED_LOOKS } from "@/lib/newyear/looks";
import { LONG_SIDE, MAX_BYTES, sampleOf, waitOf } from "@/lib/newyear/paint.server";
import { promptFor } from "@/lib/newyear/prompts.server";

const checkBotId = vi.hoisted(() => vi.fn());
vi.mock("botid/server", () => ({ checkBotId }));

/**
 * The three scripts of budget.server.ts in JavaScript, each in one step as in the store, with a wait before it so that requests overlap.
 * With NEWYEAR_LUA=1 the same tests run the scripts themselves, in pandoc's Lua (5.4; the store has 5.1).
 */
const store = vi.hoisted(() => ({ values: new Map<string, number>(), expires: new Map<string, number>(), lists: new Map<string, number[]>(), down: false, meanwhile: () => {} }));
vi.mock("@/lib/kv", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/kv")>(),
  getRedis: () => ({
    eval: async (script: string, keys: string[], args: number[]) => {
      await new Promise((resolve) => setTimeout(resolve, 1));
      store.meanwhile();
      if (store.down) throw new Error("unreachable");
      const seconds = Math.floor(Date.now() / 1000);
      for (const [key, at] of store.expires) if (at <= seconds) for (const kept of [store.values, store.lists, store.expires]) kept.delete(key);
      if (process.env.NEWYEAR_LUA) return runLua(script, keys, args);
      const get = (key: string) => store.values.get(key) ?? 0;
      const add = (key: string, by: number) => store.values.set(key, get(key) + by);
      const [day, total, device, address, held, tries, breaker, keyClosed, failures, crowd] = keys;
      const ttl = (key: string) => (store.expires.get(key) ?? seconds) - seconds;
      if (script.includes("'DEL'")) {
        if (!store.values.delete(held)) return 2;
        const kept = store.values.has(total);
        for (const key of [total, day]) if (store.values.has(key)) add(key, args[0]);
        const [, forDevice, forAddress, failed, keyRefused, crowded, at] = args;
        for (const [key, counts] of [[device, forDevice], [address, forAddress]] as const) if (!counts && store.values.has(key)) add(key, -1);
        if (failed) {
          const last = [at, ...store.lists.get(failures) ?? []].slice(0, 10);
          store.lists.set(failures, last);
          store.expires.set(failures, seconds + 300);
          if (last.length === 10 && at - last[9] <= 300) { store.values.set(breaker, 1); store.expires.set(breaker, seconds + 300); }
        }
        if (keyRefused) { store.values.set(keyClosed, 1); store.expires.set(keyClosed, seconds + 600); }
        if (crowded) { store.values.set(crowd, 1); store.expires.set(crowd, seconds + crowded); if (store.values.has(tries)) add(tries, -1); }
        return kept ? 1 : 0;
      }
      const [cost, dayLimit, totalLimit, perDevice, perAddress, ends, dayExpires, , maxTries, trying] = args;
      const left = Math.max(0, Math.min(perDevice - get(device), perAddress - get(address)));
      const verdict = store.values.has(day) && !store.values.has(total) ? "lost" : store.values.has(keyClosed) ? "closed" : get(total) + cost > totalLimit ? "event" : get(day) + cost > dayLimit ? "day" : left === 0 ? "device" : store.values.has(breaker) ? "busy" : store.values.has(crowd) ? "crowded" : "ok";
      const wait = verdict === "busy" ? ttl(breaker) : verdict === "crowded" ? ttl(crowd) : 0;
      if (!script.includes("'SET'")) {
        if (verdict === "ok" && get(tries) >= maxTries) return ["device", 0, 0];
        if (verdict === "ok" && trying) { add(tries, 1); store.expires.set(tries, ends); }
        return [verdict, left, wait];
      }
      if (verdict !== "ok") return [verdict, left, wait];
      add(day, cost); add(total, cost); add(device, 1); add(address, 1); store.values.set(held, 1);
      store.expires.set(day, dayExpires).set(device, ends).set(address, ends);
      return ["ok", left - 1, 0];
    },
  }),
}));
function runLua(script: string, keys: string[], args: number[]): unknown {
  const list = (values: (string | number)[]) => `{${values.map((value) => `'${value}'`).join(",")}}`;
  const program = `
local values, expires = {${[...store.values].map(([key, value]) => `['${key}']='${value}'`).join(",")}}, {${[...store.expires].map(([key, value]) => `['${key}']=${value}`).join(",")}}
local lists, now = {${[...store.lists].map(([key, value]) => `['${key}']=${list(value)}`).join(",")}}, ${Math.floor(Date.now() / 1000)}
local function add(key, by) values[key] = string.format('%d', tonumber(values[key] or '0') + tonumber(by)) return tonumber(values[key]) end
local commands = {
  GET = function(key) return values[key] or false end,
  EXISTS = function(key) return values[key] and 1 or 0 end,
  DEL = function(key) local had = values[key] and 1 or 0; values[key] = nil; return had end,
  SET = function(key, value, ex, seconds) assert(ex == 'EX') values[key] = value expires[key] = now + seconds return { ok = 'OK' } end,
  INCRBY = add,
  INCR = function(key) return add(key, 1) end,
  DECR = function(key) return add(key, -1) end,
  TTL = function(key) return expires[key] and expires[key] - now or -1 end,
  EXPIREAT = function(key, at) expires[key] = values[key] and at return values[key] and 1 or 0 end,
  EXPIRE = function(key, seconds) expires[key] = now + seconds return 1 end,
  LPUSH = function(key, value) lists[key] = lists[key] or {} table.insert(lists[key], 1, value) return #lists[key] end,
  LTRIM = function(key, from, to) assert(from == 0) for i = #lists[key], to + 2, -1 do table.remove(lists[key], i) end return { ok = 'OK' } end,
  LINDEX = function(key, at) return lists[key][at + 1] or false end,
}
redis = { call = function(name, ...) return commands[name](...) end }
KEYS, ARGV = ${list(keys)}, ${list(args)}
local answer = (function() ${script} end)()
if type(answer) == 'table' then print('list', answer[1], math.tointeger(answer[2]), math.tointeger(answer[3])) else print('number', math.tointeger(answer)) end
for key, value in pairs(values) do print('value', key, value) end
for key, items in pairs(lists) do print('items', key, table.concat(items, ',')) end
for key, at in pairs(expires) do if at then print('expires', key, string.format('%d', at)) end end`;
  const [answer, ...rest] = execFileSync("pandoc", ["lua", "-"], { input: program, encoding: "utf8" }).trim().split("\n").map((line) => line.split("\t"));
  store.values.clear();
  for (const [kind, key, value] of rest) if (kind === "items") store.lists.set(key, value.split(",").map(Number)); else (kind === "value" ? store.values : store.expires).set(key, Number(value));
  return answer[0] === "list" ? [answer[1], Number(answer[2]), Number(answer[3])] : Number(answer[1]);
}
const { GET, POST } = await import("./route");

/** A cost nobody knows stays counted at all that was held. */
const UNKNOWN = HOLD;
const SECRET_TEXT = "UPSTREAM-SAYS-THIS";
const model = vi.fn<typeof fetch>();
const said: unknown[] = [];
let photo: Buffer, painted: Buffer;

const flat = (width: number, height: number) => sharp({ create: { width, height, channels: 3, background: "#c83c28" } });
/** What a call of this cost reports, all of it as text in, at 5 USD a million. */
const usage = (usd: number) => ({ usage: { input_tokens_details: { text_tokens: Math.round(usd * 2e5), image_tokens: 0 }, output_tokens: 0 } });
const paintedAnswer = (usd?: number) => Response.json({ data: [{ b64_json: painted.toString("base64") }], ...(usd === undefined ? {} : usage(usd)) });
const upstreamError = (status: number, code: string | null = null, type = "invalid_request_error", headers: Record<string, string> = {}) =>
  Response.json({ error: { code, type, message: SECRET_TEXT, param: null, moderation_details: { categories: [SECRET_TEXT] } } }, { status, headers });
const blocked = () => upstreamError(400, "moderation_blocked", "image_generation_user_error");
const crowded = (headers: Record<string, string> = { "retry-after": "12" }) => upstreamError(429, "rate_limit_exceeded", "requests", headers);

type Fields = { look?: string; photo?: Buffer; consentPeople?: string; consentAbroad?: string };
function post(fields: Fields = {}, headers: Record<string, string> = {}, signal?: AbortSignal): Promise<Response> {
  const form = new FormData();
  const all = { look: "toss", photo, consentPeople: "1", consentAbroad: "1", ...fields };
  for (const [name, value] of Object.entries(all)) {
    if (value !== undefined) form.set(name, typeof value === "string" ? value : new Blob([new Uint8Array(value)]));
  }
  return POST(new Request("http://localhost/api/newyear", { method: "POST", body: form, signal, headers: { "x-forwarded-for": "203.0.113.7", "user-agent": "phone", ...headers } }));
}
const status = (headers: Record<string, string> = {}) => GET(new Request("http://localhost/api/newyear", { headers: { "x-forwarded-for": "203.0.113.7", "user-agent": "phone", ...headers } }));
/** One browser that has its number. */
const MINE = { cookie: "ny=0b6c1a52-7c1c-4a0e-9a53-0d6d3a8f3f11" };
const count = (what: string) => [...store.values].find(([key]) => key.includes(what))?.[1] ?? 0;
const spent = (what: "day:" | "total") => count(what);

beforeAll(async () => {
  photo = await flat(1600, 1200).withExif({ IFD0: { Make: "SecretCam" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "37/1 33/1 0/1" } }).withMetadata({ orientation: 6 }).jpeg().toBuffer();
  painted = Buffer.concat([await flat(895, 1120).withExif({ IFD0: { Make: "SecretPainter" } }).png().toBuffer(), Buffer.from(SECRET_TEXT)]);
});
beforeEach(() => {
  store.values.clear();
  store.expires.clear();
  store.lists.clear();
  store.down = false;
  store.meanwhile = () => {};
  said.length = 0;
  model.mockReset().mockImplementation(async () => paintedAnswer(0.056));
  vi.stubGlobal("fetch", model);
  vi.stubEnv("NEWYEAR_OPEN", "1");
  vi.stubEnv("OMD_OPENAI_API_KEY", "test-key");
  vi.stubEnv("VERCEL", undefined);
  // Within the event, whenever these tests are run.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T12:00:00+09:00") });
  checkBotId.mockReset().mockResolvedValue({ isBot: false });
  for (const level of ["log", "info", "warn", "error"] as const) vi.spyOn(console, level).mockImplementation((...args) => { said.push(...args); });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe("closed unless opened", () => {
  it.each([["NEWYEAR_OPEN", undefined], ["NEWYEAR_OPEN", "0"], ["NEWYEAR_OPEN", "true"], ["OMD_OPENAI_API_KEY", undefined]])("%s=%s answers 404 to both", async (name, value) => {
    vi.stubEnv(name, value);
    vi.stubEnv("OPENAI_API_KEY", "another key is not used");
    for (const response of [await status(), await post()]) {
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ code: "closed" });
    }
    expect(model).not.toHaveBeenCalled();
  });
});

describe("a painting", () => {
  it("answers the picture as bytes, and the real cost is counted", async () => {
    const response = await post({}, MINE);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/jpeg");
    expect(response.headers.get("cache-control")).toBe("no-store");
    const picture = Buffer.from(await response.arrayBuffer());
    expect(await sharp(picture).metadata()).toMatchObject({ format: "jpeg", width: 895, height: 1120 });
    // Written again here, so nothing that came with it goes out: no metadata, nothing after the picture's end.
    for (const hidden of ["SecretPainter", SECRET_TEXT]) {
      expect(painted.includes(hidden)).toBe(true);
      expect(picture.includes(hidden)).toBe(false);
    }
    expect([spent("day:"), spent("total")]).toEqual([56_000, 56_000]);
    expect(await (await status(MINE)).json()).toMatchObject({ code: "open", left: PER_DEVICE - 1 });
  });

  it("goes to OpenAI once, with the sample first and the photo second", async () => {
    await post({ look: "anime" });
    const [address, { headers, body, method }] = model.mock.calls[0] as [string, RequestInit & { body: FormData }];
    expect([address, method, headers]).toEqual(["https://api.openai.com/v1/images/edits", "POST", { Authorization: "Bearer test-key" }]);
    const [sample, own, ...more] = await Promise.all((body.getAll("image[]") as File[]).map(async (file) => Buffer.from(await file.arrayBuffer())));
    expect(more).toEqual([]);
    expect(Object.fromEntries([...body].filter(([name]) => name !== "image[]"))).toEqual({
      model: "gpt-image-2.6-flare", prompt: promptFor("anime"), size: "1024x1280", quality: "medium", output_format: "jpeg", n: "1",
    });
    expect(sample.equals(await sampleOf("anime"))).toBe(true);
    const metadata = await sharp(own).metadata();
    // 1600 x 1200 lying on its side becomes upright, small and bare.
    expect(metadata).toMatchObject({ format: "jpeg", width: 768, height: LONG_SIDE });
    for (const kind of ["exif", "icc", "xmp", "iptc", "orientation"] as const) expect(metadata[kind], kind).toBeUndefined();
    expect(own.includes("SecretCam")).toBe(false);
    expect(model).toHaveBeenCalledTimes(1);
  });

  it("costs its tokens: text in 5, pictures in 8, picture out 30 USD a million", async () => {
    model.mockImplementation(async () => Response.json({ data: [{ b64_json: painted.toString("base64") }], usage: { input_tokens: 2200, input_tokens_details: { text_tokens: 200, image_tokens: 2000 }, output_tokens: 1300 } }));
    await post();
    expect(spent("total")).toBe(1_000 + 16_000 + 39_000);
  });

  it("a still PNG or WebP is a photo too", async () => {
    for (const still of [await flat(900, 900).png().toBuffer(), await flat(900, 900).webp().toBuffer()]) expect((await post({ photo: still })).status).toBe(200);
  });

  it("sharp keeps nothing between requests", async () => {
    await post();
    expect(sharp.cache()).toMatchObject({ memory: { current: 0, max: 0 }, items: { current: 0, max: 0 } });
  });

  it("there are twelve looks; every one but 배민 has a prompt and a sample, and the deployed function carries them", async () => {
    expect([LOOKS.length, PAINTED_LOOKS.length]).toEqual([12, 11]);
    for (const look of PAINTED_LOOKS) {
      expect((await sharp(await sampleOf(look)).metadata()).format, look).toBe("jpeg");
      expect(promptFor(look), look).toMatch(/^Image 1 shows a finished style\. .+ the same number of people; .+ no text, letters, numbers, logos or borders\.$/);
    }
    expect(nextConfig.outputFileTracingIncludes?.["/api/newyear"]).toEqual(["./src/data/newyear/*.jpg"]);
  });
});

describe("the bot check on Vercel", () => {
  beforeEach(() => vi.stubEnv("VERCEL", "1"));
  const ours = { origin: "https://oh-my-design.kr", host: "oh-my-design.kr" };

  it("is asked with the page's own words, and lets people through", async () => {
    expect((await post({}, ours)).status).toBe(200);
    expect(checkBotId).toHaveBeenCalledWith({ advancedOptions: { checkLevel: "basic" } });
    expect(BOT_CHECK).toMatchObject({ path: "/api/newyear", method: "POST", advancedOptions: { checkLevel: "basic" } });
  });

  it.each([
    ["a program", async () => ({ isBot: true }), 403, { code: "bot" }],
    ["no answer", async () => { throw new Error(SECRET_TEXT); }, 503, { code: "busy", counted: false }],
    ["an answer without a verdict", async () => ({}), 503, { code: "busy", counted: false }],
    ["a verdict that is no yes or no", async () => ({ isBot: "false" }), 503, { code: "busy", counted: false }],
  ])("%s is stopped before anything is read or counted", async (_, verdict, code, told) => {
    checkBotId.mockImplementation(verdict);
    const read = vi.spyOn(Request.prototype, "formData");
    const response = await post({}, ours);
    expect([response.status, await response.json()]).toEqual([code, told]);
    expect(read).not.toHaveBeenCalled();
    expect(store.values.size).toBe(0);
    expect(model).not.toHaveBeenCalled();
    expect(said.join()).not.toContain(SECRET_TEXT);
  });
});

describe("what is asked of the visitor", () => {
  it.each<[string, Fields]>([["the look that sends nothing", { look: "baemin" }], ["an unknown look", { look: "cinema" }], ["a path as a look", { look: "../newyear/toss" }], ["no photo", { photo: undefined }]])("%s is a bad request", async (_, fields) => {
    const response = await post(fields);
    expect([response.status, await response.json()]).toEqual([400, { code: "bad_request", counted: false }]);
  });

  it.each<Fields>([{ consentPeople: undefined }, { consentAbroad: undefined }, { consentAbroad: "0" }])("both consents: %o", async (fields) => {
    const response = await post(fields);
    expect([response.status, await response.json()]).toEqual([400, { code: "consent", counted: false }]);
    expect(model).not.toHaveBeenCalled();
  });

  it("a photo that cannot be painted is refused with the reason and costs nothing", async () => {
    const cases: [string, Buffer][] = [
      ["not_picture", Buffer.from("hello")],
      ["not_picture", photo.subarray(0, 300)],
      ["not_picture", Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"/>')],
      ["too_large", Buffer.alloc(MAX_BYTES + 1)],
      ["too_large", Buffer.alloc(MAX_BYTES + 100_000)],
      ["too_large", await flat(5001, 5000).png().toBuffer()],
      ["not_picture", await flat(900, 900).tiff().toBuffer()],
      ["not_picture", await sharp([photo, painted], { join: { animated: true } }).webp().toBuffer()],
      ["too_small", await flat(200, 900).jpeg().toBuffer()],
      ["too_small", await flat(4000, 600).jpeg().toBuffer()],
    ];
    for (const [reason, bytes] of cases) {
      const response = await post({ photo: bytes });
      expect([response.status, await response.json()]).toEqual([422, { code: "photo", reason }]);
    }
    expect(model).not.toHaveBeenCalled();
    // Only the tries were counted.
    expect([...store.values].map(([key, value]) => [key.split(":")[3], value])).toEqual([["tries", cases.length]]);
  });
});

describe("money", () => {
  it("requests at once do not pass the day's limit together", async () => {
    vi.stubEnv("NEWYEAR_DAY_USD", String((HOLD * 2.5) / 1e6));
    let finish = () => {};
    const waiting = new Promise<void>((resolve) => { finish = resolve; });
    model.mockImplementation(async () => { await waiting; return paintedAnswer(0.056); });
    const all = Array.from({ length: 8 }, (_, i) => post({}, { "x-forwarded-for": `198.51.100.${i}` }));
    // The money of a painting that is done counts at its real cost, so none may finish before the last request has asked.
    const turnedAway: number[] = [];
    for (const one of all) void one.then((r) => turnedAway.push(r.status));
    await vi.waitFor(() => expect(turnedAway).toEqual(Array(6).fill(429)), { timeout: 20_000 });
    expect(model).toHaveBeenCalledTimes(2);
    finish();
    expect((await Promise.all(all)).map((r) => r.status).sort()).toEqual([200, 200, 429, 429, 429, 429, 429, 429]);
    expect(spent("day:")).toBe(112_000);
  });

  it("says when the day opens again: 09:00 in Seoul", async () => {
    vi.stubEnv("NEWYEAR_DAY_USD", "0");
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T08:59:00+09:00") });
    const response = await post();
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(await response.json()).toEqual({ code: "day_full", opensAt: "2027-01-01T00:00:00.000Z" });
    expect(await (await status()).json()).toEqual({ code: "day_full", left: PER_DEVICE, opensAt: "2027-01-01T00:00:00.000Z" });
  });

  it("the hour it opens belongs to the moment it was asked, also when the day ends before the answer", async () => {
    vi.stubEnv("NEWYEAR_DAY_USD", "0");
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T08:59:59.990+09:00") });
    for (const ask of [post, status]) {
      vi.setSystemTime(new Date("2027-01-01T08:59:59.990+09:00"));
      store.meanwhile = () => vi.setSystemTime(new Date("2027-01-01T09:00:00.010+09:00"));
      const response = await ask();
      if (ask === post) expect(response.headers.get("retry-after")).toBe("1");
      expect(await response.json()).toMatchObject({ code: "day_full", opensAt: "2027-01-01T00:00:00.000Z" });
    }
  });

  it("a new day starts at 09:00 in Seoul, for the money and for the device; the event's total goes on", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T08:59:00+09:00") });
    for (let i = 0; i < PER_DEVICE; i++) await post({}, MINE);
    expect(await (await status(MINE)).json()).toMatchObject({ code: "device_full", left: 0 });
    vi.setSystemTime(new Date("2027-01-01T09:00:00+09:00"));
    expect(await (await status(MINE)).json()).toMatchObject({ code: "open", left: PER_DEVICE });
    await post({}, MINE);
    expect([...store.values].filter(([key]) => key.includes("day:")).map(([, value]) => value).sort()).toEqual([168_000, 56_000]);
    expect(spent("total")).toBe(224_000);
  });

  it("the event's total ends it, without a day on which it opens again", async () => {
    vi.stubEnv("NEWYEAR_TOTAL_USD", String((HOLD + 50_000) / 1e6));
    expect((await post()).status).toBe(200);
    const response = await post();
    expect([response.status, await response.json()]).toEqual([410, { code: "event_full" }]);
    expect(await (await status()).json()).toMatchObject({ code: "event_full" });
  });

  it.each(["", "thirty", "-5"])("a limit that reads %o buys nothing", async (value) => {
    vi.stubEnv("NEWYEAR_DAY_USD", value);
    expect((await post()).status).toBe(429);
    expect(model).not.toHaveBeenCalled();
  });

  it.each<[string, () => Promise<Response>, number]>([
    ["a call turned away was not charged", async () => crowded(), 0],
    ["a model without room did no work", async () => upstreamError(503, "server_is_overloaded", "service_unavailable_error"), 0],
    ["an error of its own that says nothing about the bill", async () => upstreamError(500, null, "server_error"), UNKNOWN],
    ["an error inside a 200", async () => Response.json({ error: { code: "server_error" } }), UNKNOWN],
    ["an error with a cost", async () => Response.json({ error: { code: null }, ...usage(0.03) }, { status: 500 }), 30_000],
    ["a refusal does not say whether it was charged", async () => blocked(), UNKNOWN],
    ["a refusal with a cost", async () => Response.json({ error: { code: "moderation_blocked" }, ...usage(0.01) }, { status: 400 }), 10_000],
    ["a gateway's page says nothing", async () => new Response("<html>", { status: 502 }), UNKNOWN],
    ["a gateway's own JSON says nothing", async () => Response.json({ error: "bad gateway" }, { status: 429 }), UNKNOWN],
    ["a broken connection says nothing", async () => { throw new TypeError("fetch failed"); }, UNKNOWN],
    ["a time-out says nothing", async () => { throw new DOMException("", "TimeoutError"); }, UNKNOWN],
    ["no picture, but a cost", async () => Response.json({ data: [], ...usage(0.03) }), 30_000],
    ["a picture without a cost", async () => paintedAnswer(), UNKNOWN],
    ["a picture whose tokens are no numbers", async () => Response.json({ data: [{ b64_json: painted.toString("base64") }], usage: { output_tokens: "1300" } }), UNKNOWN],
    ["dearer than what was held", async () => paintedAnswer(0.5), 500_000],
  ])("%s", async (_, reply, left) => {
    model.mockImplementation(reply);
    await post();
    expect(model).toHaveBeenCalledTimes(1);
    expect([spent("day:"), spent("total")]).toEqual([left, left]);
  });

  it("two of the dearest calls at once, and one nobody knows the cost of, stay within the day", async () => {
    vi.stubEnv("NEWYEAR_DAY_USD", String((HOLD * 3) / 1e6));
    const costs = [HOLD / 1e6, HOLD / 1e6, undefined];
    model.mockImplementation(async () => paintedAnswer(costs[model.mock.calls.length - 1]));
    await Promise.all(costs.map((_cost, i) => post({}, { "x-forwarded-for": `198.51.100.${i}` })));
    expect(spent("day:")).toBe(3 * HOLD);
    expect(await (await post()).json()).toMatchObject({ code: "day_full" });
  });

  it("holds more than the largest call takes: a token for each 32 x 32 patch of what goes in, as measured", async () => {
    const patches = (width: number, height: number) => Math.ceil(width / 32) * Math.ceil(height / 32), largest = (sample: number, words: number, photo: number) => 1_248 * 30 + words * 5 + (sample + photo) * 8;
    // 토스 with a photo of 1024 x 768 said 1,600 for the pictures and 199 for the words, and cost 0.051235.
    const samples = await Promise.all(PAINTED_LOOKS.map(async (look) => { const { width, height } = await sharp(await sampleOf(look)).metadata(); return [look, patches(width, height)] as const; }));
    expect(largest(new Map(samples).get("toss")!, 199, patches(1024, 768))).toBe(51_235);
    const most = largest(Math.max(...samples.map(([, tokens]) => tokens)), 210, patches(LONG_SIDE, LONG_SIDE));
    expect(most).toBe(56_922);
    expect(HOLD).toBeGreaterThan(most);
    for (const look of PAINTED_LOOKS) expect(promptFor(look).length, look).toBeLessThan(1_000);
  });

  it("is not spent when the counter cannot be reached", async () => {
    store.down = true;
    for (const response of [await post(), await status()]) expect([response.status, await response.json()]).toEqual([503, { code: "busy", counted: false }]);
    expect(model).not.toHaveBeenCalled();
  });

  it("a counter lost during the call does not lose the visitor's picture", async () => {
    model.mockImplementation(async () => { store.down = true; return paintedAnswer(0.056); });
    expect((await post()).status).toBe(200);
    expect(spent("day:")).toBe(HOLD);
    expect(said).toEqual(["newyear: not_settled 0.056"]);
  });

  it("a call dearer than what was held can pass the limit once; nothing is bought after it", async () => {
    vi.stubEnv("NEWYEAR_DAY_USD", String(HOLD / 1e6));
    model.mockImplementation(async () => paintedAnswer(0.5));
    expect((await post()).status).toBe(200);
    expect(await (await post()).json()).toMatchObject({ code: "day_full" });
    expect(model).toHaveBeenCalledTimes(1);
    expect(spent("day:")).toBe(500_000);
  });

  it("a total that is gone while the day has money in it closes the event, and a settlement does not make it again", async () => {
    model.mockImplementation(async () => {
      for (const key of store.values.keys()) if (key.endsWith("total")) store.values.delete(key);
      return paintedAnswer(0.056);
    });
    expect((await post()).status).toBe(200);
    expect(said).toEqual(["newyear: not_settled 0.056"]);
    for (const response of [await post(), await status()]) expect([response.status, await response.json()]).toEqual([404, { code: "closed" }]);
    expect(said.slice(1)).toEqual(["newyear: total_lost", "newyear: total_lost"]);
    expect(model).toHaveBeenCalledTimes(1);
  });

  it.each([["production", "omd:newyear:", "open"], ["preview", "omd:newyear:preview:", "day_full"], [undefined, "omd:newyear:local:", "day_full"]])("%s counts in its own keys with its own limits", async (place, root, code) => {
    vi.stubEnv("VERCEL_ENV", place);
    model.mockImplementation(async () => paintedAnswer(HOLD / 1e6));
    // Three dollars, the day's limit of a preview.
    for (let i = 0; i < 3e6 / HOLD; i++) await post({}, { "x-forwarded-for": `198.51.100.${i}` });
    expect([...store.values.keys()].every((key) => key.startsWith(root) && /^(day|total|device|address|hold|tries)(:|$)/.test(key.slice(root.length)))).toBe(true);
    expect(await (await status()).json()).toMatchObject({ code });
  });
});

describe("the end of the event, at 09:00 in Seoul on 8 January", () => {
  it("is eight days after the first morning, and eight days of the daily limit are the whole", () => expect((ENDS_AT - Date.parse("2026-12-31T09:00:00+09:00")) / 86_400_000 * 30).toBe(240));
  it("stops everything, also for a store that has lost all it knew", async () => {
    vi.setSystemTime(ENDS_AT - 1_000);
    expect((await post()).status).toBe(200);
    vi.setSystemTime(ENDS_AT);
    store.values.clear();
    model.mockClear();
    for (const response of [await post(), await status()]) {
      expect([response.status, response.headers.get("set-cookie"), await response.json()]).toEqual([404, null, { code: "over" }]);
    }
    expect(model).not.toHaveBeenCalled();
    expect(store.values.size).toBe(0);
  });
  it("is looked at before the bot check, which is not asked any more", async () => {
    vi.setSystemTime(ENDS_AT);
    vi.stubEnv("VERCEL", "1");
    checkBotId.mockRejectedValue(new Error(SECRET_TEXT));
    const response = await post();
    expect([response.status, await response.json()]).toEqual([404, { code: "over" }]);
    expect(checkBotId).not.toHaveBeenCalled();
  });
  it("comes while the store holds the money: nothing is asked for, and all of it is given back", async () => {
    vi.setSystemTime(ENDS_AT - 1);
    let asked = 0;
    store.meanwhile = () => { if (++asked === 2) vi.setSystemTime(ENDS_AT); };
    const response = await post();
    expect([response.status, await response.json()]).toEqual([404, { code: "over" }]);
    expect(model).not.toHaveBeenCalled();
    expect(asked).toBe(3);
    expect([spent("day:"), spent("total"), count("device:"), count("address:"), count("hold:")]).toEqual([0, 0, 0, 0, 0]);
  });
  it("holds for a photo that was sent before it and is painted after it", async () => {
    vi.setSystemTime(ENDS_AT - 1);
    const read = FormData.prototype.get;
    vi.spyOn(FormData.prototype, "get").mockImplementation(function (this: FormData, name) { vi.setSystemTime(ENDS_AT); return read.call(this, name); });
    expect(await (await post()).json()).toEqual({ code: "over" });
    expect(model).not.toHaveBeenCalled();
  });
});

describe("a visitor who leaves", () => {
  it("is painted to the end and settled at the real cost", async () => {
    const leaving = new AbortController();
    model.mockImplementation(async () => { leaving.abort(); return paintedAnswer(0.056); });
    await post({}, {}, leaving.signal);
    expect(model.mock.calls[0][1]?.signal?.aborted).toBe(false);
    expect([spent("day:"), spent("total")]).toEqual([56_000, 56_000]);
  });
});

describe("failures of unknown cost", () => {
  const broken = async () => { throw new TypeError("fetch failed"); };
  const from = (i: number) => ({ "x-forwarded-for": `198.51.100.${i}` });
  const seconds = (n: number) => vi.setSystemTime(Date.now() + n * 1000);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T12:00:00+09:00") }); model.mockImplementation(broken); });

  it("count as the device's and the address's pictures", async () => {
    for (let i = 0; i < PER_DEVICE; i++) expect((await post()).status).toBe(503);
    expect(await (await post()).json()).toMatchObject({ code: "device_full" });
    expect(await (await status({ "user-agent": "laptop" })).json()).toMatchObject({ code: "open" });
    expect([...store.values].find(([key]) => key.includes("address:"))?.[1]).toBe(PER_DEVICE);
    expect(spent("total")).toBe(PER_DEVICE * UNKNOWN);
  });

  it("ten within five minutes stop new calls for five minutes, for everyone", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    for (let i = 0; i < BREAKER.failures; i++) { expect((await status(from(99))).status).toBe(200); await post({}, from(i)); seconds(33); }
    model.mockClear().mockImplementation(async () => paintedAnswer(0.056));
    for (const response of [await post({}, from(99)), await status(from(99))]) expect([response.status, await response.json()]).toEqual([503, { code: "busy", counted: false }]);
    expect(model).not.toHaveBeenCalled();
    expect([...store.values.keys(), ...store.lists.keys()].every((key) => key.startsWith("omd:newyear:preview:"))).toBe(true);
    seconds(BREAKER.seconds - 34);
    expect((await post({}, from(99))).status).toBe(503);
    seconds(1);
    expect((await post({}, from(99))).status).toBe(200);
  });

  it("at once: the tenth stops the next, and those already painting are still settled", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    const fail = model.getMockImplementation()!;
    let finish = () => {};
    const waiting = new Promise<void>((resolve) => { finish = resolve; });
    model.mockImplementation(async (...call) => { if (model.mock.calls.length === 12) finish(); await waiting; return fail(...call); });
    await Promise.all(Array.from({ length: 12 }, (_, i) => post({}, from(i))));
    expect(spent("total")).toBe(12 * UNKNOWN);
    expect((await post({}, from(99))).status).toBe(503);
    expect(model).toHaveBeenCalledTimes(12);
  });

  it("ten over a longer time, or ten whose cost is known, stop nothing", async () => {
    for (let i = 0; i < BREAKER.failures; i++) { await post({}, from(i)); seconds(34); }
    expect((await status(from(99))).status).toBe(200);
    model.mockImplementation(async () => upstreamError(404));
    for (let i = 0; i < BREAKER.failures; i++) await post({}, from(20 + i));
    expect((await status(from(99))).status).toBe(200);
  });

  it("refused photos are nobody's failure: ten of them stop nothing", async () => {
    model.mockImplementation(async () => blocked());
    for (let i = 0; i < BREAKER.failures; i++) await post({}, from(i));
    expect((await status(from(99))).status).toBe(200);
  });
});

describe("a key that was turned away", () => {
  it.each([[401, "invalid_api_key"], [403, "unsupported_country_region_territory"], [429, "credit_balance_exhausted"]])("%i %s closes the event for ten minutes without another call", async (status_, code) => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T12:00:00+09:00") });
    model.mockImplementation(async () => upstreamError(status_, code));
    await post();
    model.mockClear().mockImplementation(async () => paintedAnswer(0.056));
    vi.setSystemTime(Date.now() + (KEY_CLOSED_SECONDS - 1) * 1000);
    for (const response of [await post({}, { "x-forwarded-for": "198.51.100.1" }), await status()]) expect([response.status, await response.json()]).toEqual([404, { code: "closed" }]);
    expect(model).not.toHaveBeenCalled();
    vi.setSystemTime(Date.now() + 1000);
    expect((await post()).status).toBe(200);
  });
});

describe("another site", () => {
  it.each<Record<string, string>>([
    { "sec-fetch-site": "cross-site" }, { "sec-fetch-site": "same-site" }, { "sec-fetch-site": "none" },
    { origin: "https://elsewhere.example" }, { origin: "null" }, { origin: "http://localhost.elsewhere.example" },
    { "sec-fetch-site": "same-origin", origin: "https://elsewhere.example" },
  ])("%o is turned away before the photo is read", async (headers) => {
    const read = vi.spyOn(Request.prototype, "formData");
    const response = await post({}, headers);
    expect([response.status, await response.json()]).toEqual([403, { code: "cross_site", counted: false }]);
    expect(read).not.toHaveBeenCalled();
    expect(store.values.size).toBe(0);
  });

  it.each<Record<string, string>>([{ "sec-fetch-site": "same-origin", origin: "http://localhost" }, { origin: "https://oh-my-design.kr", host: "oh-my-design.kr" }])("%o is ours", async (headers) => {
    expect((await post({}, headers)).status).toBe(200);
  });
});

describe("the page's own address on Vercel", () => {
  it.each([["https://oh-my-design.kr", 200], ["http://oh-my-design.kr", 403], ["oh-my-design.kr", 403]])("%s answers %i", async (origin, code) => {
    vi.stubEnv("VERCEL", "1");
    expect((await post({}, { origin, host: "oh-my-design.kr" })).status).toBe(code);
  });
});

describe("the number of a browser", () => {
  const numberIn = (response: Response) => response.headers.get("set-cookie")!.split(";")[0];

  it("comes with the page's first question, for this route only and until the day ends", async () => {
    const given = (await status()).headers.get("set-cookie");
    expect(given).toMatch(/^ny=[0-9a-f-]{36}; Path=\/api\/newyear; Expires=Sat, 02 Jan 2027 00:00:00 GMT; HttpOnly; Secure; SameSite=Strict$/);
    expect((await status({ cookie: `other=1; ${given!.split(";")[0]}` })).headers.get("set-cookie")).toBeNull();
    expect((await post()).headers.get("set-cookie")).toBeNull();
  });

  it("gives two phones of the same make behind one address three each", async () => {
    const [mine, yours] = [numberIn(await status()), numberIn(await status())];
    for (let i = 0; i < PER_DEVICE; i++) expect((await post({}, { cookie: mine })).status).toBe(200);
    expect(await (await post({}, { cookie: mine })).json()).toMatchObject({ code: "device_full" });
    expect(await (await status({ cookie: yours })).json()).toMatchObject({ code: "open", left: PER_DEVICE });
    expect((await post({}, { cookie: yours })).status).toBe(200);
  });

  it("goes with the browser to another network", async () => {
    const mine = numberIn(await status());
    for (let i = 0; i < PER_DEVICE; i++) await post({}, { cookie: mine });
    expect((await post({}, { cookie: mine, "x-forwarded-for": "198.51.100.1" })).status).toBe(429);
  });

  it.each(["ny=", "ny=1", "ny=../../total", `ny=${"a".repeat(5_000)}`, `sun${MINE.cookie}`])("%.40s is none: the address and the browser's name count", async (cookie) => {
    for (let i = 0; i < PER_DEVICE; i++) await post();
    expect((await post({}, { cookie })).status).toBe(429);
  });

  it("is kept as a digest only", async () => {
    const mine = numberIn(await status());
    await post({}, { cookie: mine });
    expect(JSON.stringify([...store.values])).not.toContain(mine.slice(3));
  });
});

describe("three pictures a day for one device", () => {
  it("holds for requests at once, and another browser at the same address has its own three", async () => {
    const answers = await Promise.all(Array.from({ length: 5 }, () => post()));
    expect(answers.map((r) => r.status).sort()).toEqual([200, 200, 200, 429, 429]);
    expect(await answers.find((r) => r.status === 429)!.json()).toMatchObject({ code: "device_full", opensAt: expect.any(String) });
    expect((await post({}, { "user-agent": "laptop" })).status).toBe(200);
  });

  it("an address that keeps changing its browser's name still ends", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    for (let i = 0; i < PER_ADDRESS; i++) expect((await post({}, { "user-agent": `b${i}` })).status).toBe(200);
    expect((await post({}, { "user-agent": "new" })).status).toBe(429);
  });

  it("an address stops after its tries, before its photo is opened, even when none was painted", async () => {
    const opened = vi.spyOn(FormData.prototype, "get");
    for (let i = 0; i < PER_ADDRESS_TRIES; i++) expect((await post({ photo: Buffer.from("no picture") }, { "user-agent": `b${i}` })).status).toBe(422);
    opened.mockClear();
    const response = await post();
    expect([response.status, await response.json()]).toEqual([429, { code: "device_full", opensAt: expect.any(String) }]);
    expect(opened).not.toHaveBeenCalled();
    expect(await (await status()).json()).toMatchObject({ code: "device_full", left: 0 });
    expect((await post({}, { "x-forwarded-for": "198.51.100.1" })).status).toBe(200);
  });

  it.each([["refused", blocked, "refused"], ["failed", () => upstreamError(404), "busy"]])("a %s picture does not count, and the answer says so", async (_, reply, code) => {
    model.mockImplementation(async () => reply());
    for (let i = 0; i < PER_DEVICE + 1; i++) expect(await (await post({}, MINE)).json()).toEqual({ code, counted: false });
    expect(await (await status(MINE)).json()).toMatchObject({ left: PER_DEVICE });
  });

  it("a picture that could not be given back is not said to be", async () => {
    model.mockImplementation(async () => { store.down = true; return blocked(); });
    expect(await (await post({}, MINE)).json()).toEqual({ code: "refused", counted: null });
    store.down = false;
    expect(await (await status(MINE)).json()).toMatchObject({ left: PER_DEVICE - 1 });
  });

  it("a hold that is not there at the end leaves open what was counted", async () => {
    model.mockImplementation(async () => { for (const key of store.values.keys()) if (key.includes("hold:")) store.values.delete(key); return blocked(); });
    expect(await (await post({}, MINE)).json()).toEqual({ code: "refused", counted: null });
    expect(await (await status(MINE)).json()).toMatchObject({ left: PER_DEVICE - 1 });
  });

  it("a failure after the money was held leaves open what was counted", async () => {
    model.mockImplementation(async () => Response.json({ data: [{ b64_json: "" }], get usage() { throw new Error(SECRET_TEXT); } }));
    const response = await post();
    expect(await response.json()).not.toHaveProperty("counted", false);
  });

  it("refused photos cost money, so an address runs out of them", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    model.mockImplementation(async () => blocked());
    for (let i = 0; i < PER_ADDRESS; i++) expect((await post()).status).toBe(422);
    expect(await (await post()).json()).toMatchObject({ code: "device_full" });
    expect(spent("total")).toBe(PER_ADDRESS * UNKNOWN);
  });

  it("keeps only a digest that is gone with the day", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T12:00:00+09:00") });
    await post();
    const kept = JSON.stringify([...store.values]);
    expect(kept).not.toContain("203.0.113.7");
    expect(kept).not.toContain("phone");
    const ends = Date.parse("2027-01-02T09:00:00+09:00") / 1000;
    for (const kind of ["device:", "address:", "tries:"]) expect([...store.expires].find(([key]) => key.includes(kind))?.[1]).toBe(ends);
  });

  it("asking for the state spends nothing", async () => {
    await status();
    expect(store.values.size).toBe(0);
    expect(model).not.toHaveBeenCalled();
  });
});

describe("when the other side fails", () => {
  it.each<[string, number, string, () => Promise<Response>]>([
    ["a content block", 422, "refused", async () => blocked()],
    ["a photo the model cannot use", 422, "refused", async () => upstreamError(400, "invalid_image", "image_generation_user_error")],
    ["a key that has ended", 404, "closed", async () => upstreamError(401, "invalid_api_key")],
    ["a key that may not use the model", 404, "closed", async () => upstreamError(404, "model_not_found")],
    ["a key that has spent its limit", 404, "closed", async () => upstreamError(429, "api_key_spend_limit_exceeded", "insufficient_quota")],
    ["an account without money", 404, "closed", async () => upstreamError(429, null, "insufficient_quota")],
    ["a request it does not understand", 503, "busy", async () => upstreamError(400, "unsupported_parameter")],
    ["an error of its own", 503, "busy", async () => upstreamError(500, null, "server_error")],
    ["an error inside a 200", 503, "busy", async () => Response.json({ error: { code: "server_error", message: SECRET_TEXT } })],
    ["bytes that are no picture", 503, "busy", async () => Response.json({ data: [{ b64_json: btoa(SECRET_TEXT) }], ...usage(0.05) })],
    ["a picture too large to open", 503, "busy", async () => Response.json({ data: [{ b64_json: (await flat(5001, 5000).png().toBuffer()).toString("base64") }], ...usage(0.05) })],
    ["too slow", 504, "timeout", async () => { throw new DOMException(SECRET_TEXT, "TimeoutError"); }],
  ])("%s", async (_, code, name, reply) => {
    model.mockImplementation(reply);
    const response = await post();
    const text = await response.text();
    expect([response.status, JSON.parse(text)]).toEqual([code, name === "closed" ? { code: name } : { code: name, counted: expect.any(Boolean) }]);
    // Neither its words nor the photo reach the visitor or the log.
    const log = said.map(String).join("\n");
    expect(text + log).not.toContain(SECRET_TEXT);
    expect(log).toMatch(name === "closed" ? /^newyear: key 4\d\d$/ : new RegExp(`^newyear: ${name} \\d*$`));
    expect(model).toHaveBeenCalledTimes(1);
  });
});

describe("too many at once at OpenAI", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T00:00:00+09:00") }); model.mockImplementation(async () => crowded()); });

  it("counts nothing against the visitor, not even the try, and says when to come back", async () => {
    const response = await post();
    expect([response.status, response.headers.get("retry-after"), await response.json()]).toEqual([503, "12", { code: "crowded", counted: false }]);
    expect(["tries:", "device:", "address:", "day:", "total"].map(count)).toEqual([0, 0, 0, 0, 0]);
  });

  it("keeps the others from asking too until then", async () => {
    await post();
    model.mockClear().mockImplementation(async () => paintedAnswer(0.056));
    vi.setSystemTime(Date.now() + 5000);
    for (const response of [await post({}, { "x-forwarded-for": "198.51.100.1" }), await status()]) expect([response.status, response.headers.get("retry-after"), await response.json()]).toEqual([503, "7", { code: "crowded", counted: false }]);
    expect(model).not.toHaveBeenCalled();
    vi.setSystemTime(Date.now() + 7000);
    expect((await post()).status).toBe(200);
  });

  it.each<[Record<string, string>, number]>([
    [{ "retry-after-ms": "8200", "retry-after": "40" }, 9], [{ "retry-after": "30" }, 30], [{ "retry-after": "Fri, 01 Jan 2027 00:00:20 GMT" }, 20],
    [{ "retry-after": "600" }, 60], [{ "retry-after": "0" }, 5], [{ "retry-after": "soon" }, 15], [{}, 15],
  ])("%o is a wait of %i seconds", (headers, seconds) => {
    expect(waitOf(new Headers(headers), Date.parse("2027-01-01T00:00:00Z"))).toBe(seconds);
  });
});
