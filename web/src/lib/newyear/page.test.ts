import { afterEach, describe, expect, it, vi } from "vitest";
import { loadReference } from "@/lib/references/repository.server";
import * as analytics from "./analytics";
import { askPainting, askState, stillStops, TroubleError, troubleOf } from "./ask";
import { browserOf, outsideOf, savesByFile } from "./browser";
import { swatches } from "./swatches.server";

afterEach(() => vi.unstubAllGlobals());
const answer = (status: number, body?: object, headers?: Record<string, string>) => new Response(body ? JSON.stringify(body) : "<html>", { status, headers });

describe("what goes out", () => {
  const photo = new Blob(["a"], { type: "image/jpeg" });
  it("is the look, the photo and the two consents, and nothing else", async () => {
    const fetched = vi.fn<typeof fetch>(async () => new Response(photo));
    vi.stubGlobal("fetch", fetched);
    await askPainting("toss", photo);
    const [address, { method, body }] = fetched.mock.calls[0] as [string, RequestInit];
    expect([address, method, [...(body as FormData).keys()]]).toEqual(["/api/newyear", "POST", ["look", "photo", "consentPeople", "consentAbroad"]]);
  });
  it("without an answer is said to be lost, which may have cost one of the three", async () => {
    vi.stubGlobal("fetch", async () => { throw new TypeError("offline"); });
    await expect(askPainting("toss", photo)).rejects.toMatchObject({ trouble: { code: "lost" } });
    expect(await askState()).toBeNull();
  });
  it("comes back with the server's reason", async () => {
    vi.stubGlobal("fetch", async () => answer(422, { code: "refused", counted: false }));
    await expect(askPainting("toss", photo)).rejects.toBeInstanceOf(TroubleError);
  });
});

describe("the server's reasons", () => {
  it.each([
    [answer(422, { code: "refused", counted: false }), { code: "refused", counted: false }],
    [answer(422, { code: "photo", reason: "too_small" }), { code: "too_small" }],
    [answer(503, { code: "crowded", counted: false }, { "retry-after": "12" }), { code: "crowded", counted: false, wait: 12 }],
    [answer(429, { code: "day_full", opensAt: "2027-01-01T00:00:00.000Z" }), { code: "day_full", opensAt: "2027-01-01T00:00:00.000Z" }],
    [answer(413), { code: "too_large" }],
    [answer(502), { code: "other" }],
    [answer(400, { code: "bad_request" }), { code: "other" }],
  ])("%#", async (response, trouble) => expect(await troubleOf(response)).toEqual(trouble));
  it("an open day is no trouble, a full or closed one is", async () => {
    vi.stubGlobal("fetch", async () => answer(200, { code: "open", left: 3, opensAt: "2027-01-01T00:00:00.000Z" }));
    expect(await askState()).toBeNull();
    vi.stubGlobal("fetch", async () => answer(200, { code: "device_full", left: 0, opensAt: "2027-01-01T00:00:00.000Z" }));
    expect(await askState()).toMatchObject({ code: "device_full" });
    vi.stubGlobal("fetch", async () => answer(404, { code: "closed" }));
    expect(await askState()).toMatchObject({ code: "closed" });
  });
});

it("only what lasts keeps somebody from choosing a photo", () => {
  const nine = "2027-01-01T00:00:00.000Z", before = new Date("2026-12-31T20:00:00Z"), after = new Date("2027-01-01T00:00:01Z");
  expect(stillStops({ code: "day_full", opensAt: nine }, before)?.code).toBe("day_full");
  expect(stillStops({ code: "day_full", opensAt: nine }, after)).toBeNull();
  expect(stillStops({ code: "closed" }, after)?.code).toBe("closed");
  for (const code of ["crowded", "busy", "other"] as const) expect(stillStops({ code, wait: 12 }, before)).toBeNull();
  expect(stillStops(null)).toBeNull();
});

describe("the browser", () => {
  const phone = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)", android = "Mozilla/5.0 (Linux; Android 16; SM-S938N", mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15";
  it.each([
    [`${phone} Version/26.1 Mobile/15E148 Safari/604.1`, 5, null, "ios", false],
    [`${phone} CriOS/142.0 Mobile/15E148 Safari/604.1`, 5, null, "ios", false],
    [`${phone} Mobile/15E148 KAKAOTALK/26.10.0 (INAPP)`, 5, "kakaotalk", "ios", false],
    [`${phone} Mobile/15E148 Instagram 405.0.0`, 5, "instagram", "ios", false],
    [`${phone} Mobile/15E148 Barcelona 405.0.0`, 5, "threads", "ios", false],
    [`${phone} Mobile/15E148`, 5, "other", "ios", false],
    [`${android}) AppleWebKit/537.36 Chrome/142.0.0.0 Mobile Safari/537.36`, 5, null, "android", true],
    [`${android}) AppleWebKit/537.36 SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36`, 5, null, "android", true],
    [`${android} Build/BP1A; wv) AppleWebKit/537.36 Version/4.0 Chrome/142.0.0.0 Mobile Safari/537.36;KAKAOTALK 2610000`, 5, "kakaotalk", "android", false],
    [`${android} Build/BP1A; wv) AppleWebKit/537.36 Version/4.0 Chrome/142.0.0.0 Mobile Safari/537.36`, 5, "other", "android", false],
    [mac, 0, null, "other", true],
    [mac, 5, null, "ios", false],
  ] as const)("%s, %i", (agent, touch, app, system, file) => {
    const browser = browserOf(agent, touch);
    expect(browser).toEqual({ app, system });
    expect(savesByFile(browser)).toBe(file);
  });
  it("is asked to open the page outside only where there is a way", () => {
    const at = "https://oh-my-design.kr/2027";
    expect(outsideOf({ app: null, system: "ios" }, at)).toBeNull();
    expect(outsideOf({ app: "facebook", system: "ios" }, at)).toBeNull();
    expect(outsideOf({ app: "kakaotalk", system: "android" }, at)).toBe("kakaotalk://web/openExternal?url=https%3A%2F%2Foh-my-design.kr%2F2027");
    expect(outsideOf({ app: "line", system: "ios" }, at)).toBe(`${at}?openExternalBrowser=1`);
    expect(outsideOf({ app: "instagram", system: "android" }, at)).toMatch(/^intent:\/\/oh-my-design\.kr\/2027#Intent;scheme=https;.*;end$/);
  });
});

it("the events carry the look and a code, and have no place for a word or a photo", () => {
  const sent: [string, object][] = [];
  vi.stubGlobal("window", { gtag: (_: string, name: string, params: object) => sent.push([name, params]) });
  analytics.trackOpen("kakaotalk");
  analytics.trackLook("toss", "first");
  analytics.trackMade("toss");
  analytics.trackShare("toss");
  analytics.trackSave("toss", "press");
  analytics.trackFail("refused", "toss");
  expect(sent.map(([name, params]) => [name, ...Object.keys(params).filter((key) => key !== "taxonomy_version").sort()])).toEqual([
    ["ny_open", "app"], ["ny_look", "look", "place"], ["ny_made", "look"], ["ny_share", "look"], ["ny_save", "how", "look"], ["ny_fail", "code", "look"],
  ]);
});

it("the colours behind a brand's look are those in its DESIGN.md", () => {
  const shown = swatches();
  for (const [look, id] of [["toss", "toss"], ["karrot", "karrot"], ["line", "line"], ["apple", "apple"], ["linear", "linear.app"]] as const) {
    const file = loadReference(id)!.markdown.toLowerCase();
    expect(shown[look]).toHaveLength(4);
    for (const hex of shown[look]!) expect(file).toContain(hex);
  }
  expect(Object.keys(shown)).toHaveLength(5);
});
