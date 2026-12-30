import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../../../next.config";
import { BREAKER, HOLD, KEY_CLOSED_SECONDS, PER_ADDRESS, PER_ADDRESS_TRIES, PER_DEVICE, UNKNOWN_USD } from "@/lib/newyear/budget.server";
import { LOOKS } from "@/lib/newyear/looks";
import { LONG_SIDE, MAX_BYTES, sampleOf } from "@/lib/newyear/paint.server";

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
      const [day, total, device, address, held, tries, breaker, keyClosed, failures] = keys;
      if (script.includes("'DEL'")) {
        if (!store.values.delete(held)) return 1;
        const kept = store.values.has(total);
        for (const key of [total, day]) if (store.values.has(key)) add(key, args[0]);
        if (!args[1]) for (const key of [device, address]) if (store.values.has(key)) add(key, -1);
        const [, , failed, keyRefused, at] = args;
        if (failed) {
          const last = [at, ...store.lists.get(failures) ?? []].slice(0, 10);
          store.lists.set(failures, last);
          store.expires.set(failures, seconds + 300);
          if (last.length === 10 && at - last[9] <= 300) { store.values.set(breaker, 1); store.expires.set(breaker, seconds + 300); }
        }
        if (keyRefused) { store.values.set(keyClosed, 1); store.expires.set(keyClosed, seconds + 600); }
        return kept ? 1 : 0;
      }
      const [cost, dayLimit, totalLimit, perDevice, perAddress, ends, dayExpires, , maxTries, trying] = args;
      const left = Math.max(0, Math.min(perDevice - get(device), perAddress - get(address)));
      const verdict = store.values.has(day) && !store.values.has(total) ? "lost" : store.values.has(keyClosed) ? "closed" : get(total) + cost > totalLimit ? "event" : get(day) + cost > dayLimit ? "day" : left === 0 ? "device" : store.values.has(breaker) ? "busy" : "ok";
      if (!script.includes("'SET'")) {
        if (verdict === "ok" && get(tries) >= maxTries) return ["device", 0];
        if (verdict === "ok" && trying) { add(tries, 1); store.expires.set(tries, ends); }
        return [verdict, left];
      }
      if (verdict !== "ok") return [verdict, left];
      add(day, cost); add(total, cost); add(device, 1); add(address, 1); store.values.set(held, 1);
      store.expires.set(day, dayExpires).set(device, ends).set(address, ends);
      return ["ok", left - 1];
    },
  }),
}));
function runLua(script: string, keys: string[], args: number[]): unknown {
  const list = (values: (string | number)[]) => `{${values.map((value) => `'${value}'`).join(",")}}`;
  const program = `
local values, expires = {${[...store.values].map(([key, value]) => `['${key}']='${value}'`).join(",")}}, {}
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
  EXPIREAT = function(key, at) expires[key] = values[key] and at return values[key] and 1 or 0 end,
  EXPIRE = function(key, seconds) expires[key] = now + seconds return 1 end,
  LPUSH = function(key, value) lists[key] = lists[key] or {} table.insert(lists[key], 1, value) return #lists[key] end,
  LTRIM = function(key, from, to) assert(from == 0) for i = #lists[key], to + 2, -1 do table.remove(lists[key], i) end return { ok = 'OK' } end,
  LINDEX = function(key, at) return lists[key][at + 1] or false end,
}
redis = { call = function(name, ...) return commands[name](...) end }
KEYS, ARGV = ${list(keys)}, ${list(args)}
local answer = (function() ${script} end)()
if type(answer) == 'table' then print('list', answer[1], math.tointeger(answer[2])) else print('number', math.tointeger(answer)) end
for key, value in pairs(values) do print('value', key, value) end
for key, items in pairs(lists) do print('items', key, table.concat(items, ',')) end
for key, at in pairs(expires) do if at then print('expires', key, string.format('%d', at)) end end`;
  const [answer, ...rest] = execFileSync("pandoc", ["lua", "-"], { input: program, encoding: "utf8" }).trim().split("\n").map((line) => line.split("\t"));
  store.values.clear();
  for (const [kind, key, value] of rest) if (kind === "items") store.lists.set(key, value.split(",").map(Number)); else (kind === "value" ? store.values : store.expires).set(key, Number(value));
  return answer[0] === "list" ? [answer[1], Number(answer[2])] : Number(answer[1]);
}
const { GET, POST } = await import("./route");

const UNKNOWN = UNKNOWN_USD * 1e6;
const SECRET_TEXT = "UPSTREAM-SAYS-THIS";
const model = vi.fn<typeof fetch>();
const said: unknown[] = [];
let photo: Buffer, painted: Buffer;

const flat = (width: number, height: number) => sharp({ create: { width, height, channels: 3, background: "#c83c28" } });
const paintedAnswer = (cost?: number) => Response.json({ data: [{ b64_json: painted.toString("base64") }], ...(cost === undefined ? {} : { usage: { cost } }) });
const upstreamError = (code: number, metadata: object = {}) => Response.json({ error: { code, message: SECRET_TEXT, metadata } }, { status: code });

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
const spent = (what: "day:" | "total") => [...store.values].find(([key]) => key.includes(what))?.[1] ?? 0;
const sent = () => JSON.parse(String(model.mock.calls[0][1]?.body));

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
  vi.stubEnv("OPENROUTER_API_KEY", "test-key");
  for (const level of ["log", "info", "warn", "error"] as const) vi.spyOn(console, level).mockImplementation((...args) => { said.push(...args); });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe("closed unless opened", () => {
  it.each([["NEWYEAR_OPEN", undefined], ["NEWYEAR_OPEN", "0"], ["NEWYEAR_OPEN", "true"], ["OPENROUTER_API_KEY", undefined]])("%s=%s answers 404 to both", async (name, value) => {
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
    const response = await post();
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
    expect(await (await status()).json()).toMatchObject({ code: "open", left: PER_DEVICE - 1 });
  });

  it("goes to one model on one route, with the sample first and the photo second", async () => {
    await post({ look: "cinema" });
    const { input_references: [sample, own], prompt, ...rest } = sent();
    expect(model.mock.calls[0][0]).toBe("https://openrouter.ai/api/v1/images");
    expect(rest).toEqual({
      model: "google/gemini-nano-banana-3", n: 1, aspect_ratio: "4:5", resolution: "1K", response_format: "b64_json",
      provider: { only: ["google-vertex/global"], zdr: true, data_collection: "deny", allow_fallbacks: false },
    });
    expect(prompt).toContain("cinema billboard");
    const bytes = (reference: { image_url: { url: string } }) => Buffer.from(reference.image_url.url.split(",")[1], "base64");
    expect(bytes(sample).equals(await sampleOf("cinema"))).toBe(true);
    const metadata = await sharp(bytes(own)).metadata();
    // 1600 x 1200 lying on its side becomes upright, small and bare.
    expect(metadata).toMatchObject({ format: "jpeg", width: 768, height: LONG_SIDE });
    for (const kind of ["exif", "icc", "xmp", "iptc", "orientation"] as const) expect(metadata[kind], kind).toBeUndefined();
    expect(bytes(own).includes("SecretCam")).toBe(false);
  });

  it("a still PNG or WebP is a photo too", async () => {
    for (const still of [await flat(900, 900).png().toBuffer(), await flat(900, 900).webp().toBuffer()]) expect((await post({ photo: still })).status).toBe(200);
  });

  it("sharp keeps nothing between requests", async () => {
    await post();
    expect(sharp.cache()).toMatchObject({ memory: { current: 0, max: 0 }, items: { current: 0, max: 0 } });
  });

  it("has a sample for every look, and the deployed function carries them", async () => {
    for (const look of LOOKS) expect((await sharp(await sampleOf(look)).metadata()).format, look).toBe("jpeg");
    expect(nextConfig.outputFileTracingIncludes?.["/api/newyear"]).toEqual(["./src/data/newyear/*.jpg"]);
  });
});

describe("what is asked of the visitor", () => {
  it.each<[string, Fields]>([["an unknown look", { look: "baemin" }], ["a path as a look", { look: "../newyear/toss" }], ["no photo", { photo: undefined }]])("%s is a bad request", async (_, fields) => {
    const response = await post(fields);
    expect([response.status, await response.json()]).toEqual([400, { code: "bad_request" }]);
  });

  it.each<Fields>([{ consentPeople: undefined }, { consentAbroad: undefined }, { consentAbroad: "0" }])("both consents: %o", async (fields) => {
    const response = await post(fields);
    expect([response.status, await response.json()]).toEqual([400, { code: "consent" }]);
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
    for (let i = 0; i < PER_DEVICE; i++) await post();
    expect(await (await status()).json()).toMatchObject({ code: "device_full", left: 0 });
    vi.setSystemTime(new Date("2027-01-01T09:00:00+09:00"));
    expect(await (await status()).json()).toMatchObject({ code: "open", left: PER_DEVICE });
    await post();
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
    ["a call turned away was not charged", async () => upstreamError(503), 0],
    ["a painting that did not finish was not charged, says OpenRouter's 502", async () => upstreamError(502), 0],
    ["an error of its own that says nothing about the bill", async () => upstreamError(500), UNKNOWN],
    ["an error inside a 200", async () => Response.json({ error: { code: 502 } }), UNKNOWN],
    ["an error with a cost", async () => Response.json({ error: { code: 502 }, usage: { cost: 0.03 } }, { status: 502 }), 30_000],
    ["a refusal was not charged", async () => upstreamError(403, { error_type: "content_policy_violation" }), 0],
    ["a gateway's page says nothing", async () => new Response("<html>", { status: 502 }), UNKNOWN],
    ["a gateway's own JSON says nothing", async () => Response.json({ error: "bad gateway" }, { status: 502 }), UNKNOWN],
    ["a broken connection says nothing", async () => { throw new TypeError("fetch failed"); }, UNKNOWN],
    ["a time-out says nothing", async () => { throw new DOMException("", "TimeoutError"); }, UNKNOWN],
    ["no picture, but a cost", async () => Response.json({ data: [], usage: { cost: 0.03 } }), 30_000],
    ["a picture without a cost", async () => paintedAnswer(), UNKNOWN],
    ["dearer than what was held", async () => paintedAnswer(0.5), 500_000],
  ])("%s", async (_, reply, left) => {
    model.mockImplementation(reply);
    await post();
    expect(model).toHaveBeenCalledTimes(1);
    expect([spent("day:"), spent("total")]).toEqual([left, left]);
  });

  it("is not spent when the counter cannot be reached", async () => {
    store.down = true;
    for (const response of [await post(), await status()]) expect([response.status, await response.json()]).toEqual([503, { code: "busy" }]);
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
    for (let i = 0; i < 10; i++) await post({}, { "x-forwarded-for": `198.51.100.${i}` });
    expect([...store.values.keys()].every((key) => key.startsWith(root) && /^(day|total|device|address|hold|tries)(:|$)/.test(key.slice(root.length)))).toBe(true);
    // Ten calls at 0.30 are three dollars.
    expect(await (await status()).json()).toMatchObject({ code });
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
    for (const response of [await post({}, from(99)), await status(from(99))]) expect([response.status, await response.json()]).toEqual([503, { code: "busy" }]);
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
    model.mockImplementation(async () => upstreamError(502));
    for (let i = 0; i < BREAKER.failures; i++) await post({}, from(20 + i));
    expect((await status(from(99))).status).toBe(200);
  });
});

describe("a key that was turned away", () => {
  it.each([[401, {}], [402, { limit_source: "openrouter_credits" }], [403, { limit_source: "openrouter_key_limit" }]])("%i closes the event for ten minutes without another call", async (code, metadata) => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T12:00:00+09:00") });
    model.mockImplementation(async () => upstreamError(code, metadata));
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
    expect([response.status, await response.json()]).toEqual([403, { code: "cross_site" }]);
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

describe("three pictures a day for one device", () => {
  it("holds for requests at once, and another browser at the same address has its own three", async () => {
    const answers = await Promise.all(Array.from({ length: 5 }, () => post()));
    expect(answers.map((r) => r.status).sort()).toEqual([200, 200, 200, 429, 429]);
    expect(await answers.find((r) => r.status === 429)!.json()).toMatchObject({ code: "device_full", opensAt: expect.any(String) });
    expect((await post({}, { "user-agent": "laptop" })).status).toBe(200);
  });

  it("an address that keeps changing its browser's name still ends", async () => {
    for (let i = 0; i < PER_ADDRESS; i++) expect((await post({}, { "user-agent": `b${i}` })).status).toBe(200);
    expect((await post({}, { "user-agent": "new" })).status).toBe(429);
  });

  it("an address stops after sixty tries, before its photo is opened, even when none was painted", async () => {
    const opened = vi.spyOn(FormData.prototype, "get");
    for (let i = 0; i < PER_ADDRESS_TRIES; i++) expect((await post({ photo: Buffer.from("no picture") }, { "user-agent": `b${i}` })).status).toBe(422);
    opened.mockClear();
    const response = await post();
    expect([response.status, await response.json()]).toEqual([429, { code: "device_full", opensAt: expect.any(String) }]);
    expect(opened).not.toHaveBeenCalled();
    expect(await (await status()).json()).toMatchObject({ code: "device_full", left: 0 });
    expect((await post({}, { "x-forwarded-for": "198.51.100.1" })).status).toBe(200);
  });

  it.each([["refused", async () => upstreamError(403, { error_type: "refusal" })], ["failed", async () => upstreamError(502)]])("a %s picture does not count", async (_, reply) => {
    model.mockImplementation(reply);
    for (let i = 0; i < PER_DEVICE + 1; i++) await post();
    expect(await (await status()).json()).toMatchObject({ left: PER_DEVICE });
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
    ["a content block", 422, "refused", async () => upstreamError(403, { error_type: "content_policy_violation", reasons: [SECRET_TEXT] })],
    ["a flagged photo", 422, "refused", async () => upstreamError(403, { reasons: [SECRET_TEXT], flagged_input: SECRET_TEXT })],
    ["a key that has ended", 404, "closed", async () => upstreamError(401)],
    ["a key that has spent its limit", 404, "closed", async () => upstreamError(403, { limit_source: "openrouter_key_limit" })],
    ["an account without money", 404, "closed", async () => upstreamError(402, { limit_source: "openrouter_credits" })],
    ["too much at once for the account", 503, "busy", async () => upstreamError(402, { limit_source: "openrouter_in_flight_budget" })],
    ["a 403 that does not say why", 503, "busy", async () => upstreamError(403)],
    ["no route with these settings", 503, "busy", async () => Response.json({ error: { code: 404, message: SECRET_TEXT, metadata: null } }, { status: 404 })],
    ["too many requests", 503, "busy", async () => upstreamError(429)],
    ["an error inside a 200", 503, "busy", async () => Response.json({ error: { code: 502, message: SECRET_TEXT } })],
    ["bytes that are no picture", 503, "busy", async () => Response.json({ data: [{ b64_json: btoa(SECRET_TEXT) }], usage: { cost: 0.05 } })],
    ["a picture too large to open", 503, "busy", async () => Response.json({ data: [{ b64_json: (await flat(5001, 5000).png().toBuffer()).toString("base64") }], usage: { cost: 0.05 } })],
    ["too slow", 504, "timeout", async () => { throw new DOMException(SECRET_TEXT, "TimeoutError"); }],
  ])("%s", async (_, code, name, reply) => {
    model.mockImplementation(reply);
    const response = await post();
    const text = await response.text();
    expect([response.status, JSON.parse(text)]).toEqual([code, { code: name }]);
    // Neither its words nor the photo reach the visitor or the log.
    const log = said.map(String).join("\n");
    expect(text + log).not.toContain(SECRET_TEXT);
    expect(log).toMatch(name === "closed" ? /^newyear: key 40[123]$/ : new RegExp(`^newyear: ${name} \\d*$`));
    expect(model).toHaveBeenCalledTimes(1);
  });
});
