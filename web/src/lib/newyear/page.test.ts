import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadReference } from "@/lib/references/repository.server";
import * as analytics from "./analytics";
import { askPainting, askState, atTheDoor, CalledOff, stillStops, TroubleError, troubleOf } from "./ask";
import { browserOf, outsideOf, savesByFile } from "./browser";
import { swatches } from "./swatches.server";

afterEach(() => vi.unstubAllGlobals());
const answer = (status: number, body?: object, headers?: Record<string, string>) => new Response(body ? JSON.stringify(body) : "<html>", { status, headers });

describe("what goes out", () => {
  const photo = new Blob(["a"], { type: "image/jpeg" }), BOTH = { people: true, abroad: true };
  const ask = (withdrawn = new AbortController().signal, consent = BOTH, left = () => {}) => askPainting("toss", photo, consent, withdrawn, left);
  it("is the look, the photo and the two consents, and nothing else", async () => {
    let gone: unknown[] = [];
    vi.stubGlobal("fetch", async (address: string, { method, body }: RequestInit) => { gone = [address, method, [...(body as FormData).keys()]]; return new Response(photo); });
    await ask();
    expect(gone).toEqual(["/api/newyear", "POST", ["look", "photo", "consentPeople", "consentAbroad"]]);
  });
  it("without an answer is said to be lost, which may have cost one of the three", async () => {
    vi.stubGlobal("fetch", atTheDoor(async () => { throw new TypeError("offline"); }));
    await expect(ask()).rejects.toMatchObject({ trouble: { code: "lost" } });
    expect(await askState()).toBeNull();
  });
  it("is nothing without both ticks", async () => {
    const fetched = vi.fn();
    vi.stubGlobal("fetch", fetched);
    for (const consent of [{ people: false, abroad: true }, { people: true, abroad: false }]) await expect(ask(undefined, consent)).rejects.toBeInstanceOf(CalledOff);
    expect(fetched).not.toHaveBeenCalled();
  });
  describe("when the bot check stands before it", () => {
    /** As botid 1.5 does it: wait for the script, copy the request, sometimes wait for a second script, let it go. */
    const guard = (script: Promise<unknown>, server: typeof fetch, second?: Promise<unknown>): typeof fetch => {
      const transport = atTheDoor(server);
      return async (address, request) => {
        await script;
        const headers = new Headers(request?.headers);
        headers.set("x-is-human", "");
        const copy = { ...request, headers };
        await second;
        return transport(address, copy);
      };
    };
    const held = () => { let come = () => {}; return { script: new Promise<void>((resolve) => { come = resolve; }), come: () => come() }; };
    const photoIn = (send: ReturnType<typeof vi.fn<typeof fetch>>) => (send.mock.calls[0][1]?.body as FormData).get("photo");
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });
    it.each([["did not load", () => Promise.reject(new Event("error")), 0], ["never answers", () => new Promise(() => {}), 20_000]])("and its script %s, the page has to be loaded again and nothing was sent", async (_, script, after) => {
      const server = vi.fn<typeof fetch>();
      vi.stubGlobal("fetch", guard(script(), server));
      const asked = expect(ask()).rejects.toMatchObject({ trouble: { code: "unloaded" } });
      await vi.advanceTimersByTimeAsync(after);
      await asked;
      expect(server).not.toHaveBeenCalled();
    });
    it.each([["fails", () => Promise.reject(new Event("error")), 0], ["never answers", () => new Promise(() => {}), 20_000]])("nor when it wants a second script and that one %s", async (_, second, after) => {
      const server = vi.fn<typeof fetch>();
      vi.stubGlobal("fetch", guard(Promise.resolve(), server, second()));
      const asked = expect(ask()).rejects.toMatchObject({ trouble: { code: "unloaded" } });
      await vi.advanceTimersByTimeAsync(after);
      await asked;
      expect(server).not.toHaveBeenCalled();
    });
    it("a script that comes after we gave up sends nothing any more", async () => {
      const server = vi.fn<typeof fetch>(), { script, come } = held();
      vi.stubGlobal("fetch", guard(script, server));
      const asked = expect(ask()).rejects.toMatchObject({ trouble: { code: "unloaded" } });
      await vi.advanceTimersByTimeAsync(20_000);
      await asked;
      come();
      await vi.advanceTimersByTimeAsync(0);
      expect(server).not.toHaveBeenCalled();
    });
    it.each(["first", "second"])("taken back while its %s script is on the way, it never leaves and lets go of the photo at once", async (which) => {
      const server = vi.fn<typeof fetch>(), { script, come } = held(), taken = new AbortController();
      const waits = vi.fn(which === "first" ? guard(script, server) : guard(Promise.resolve(), server, script));
      vi.stubGlobal("fetch", waits);
      const asked = expect(ask(taken.signal)).rejects.toBeInstanceOf(CalledOff);
      await vi.advanceTimersByTimeAsync(1_000);
      expect(photoIn(waits)).toBeInstanceOf(Blob);
      taken.abort();
      await asked;
      expect(photoIn(waits)).toBeNull();
      come();
      await vi.advanceTimersByTimeAsync(0);
      expect(server).not.toHaveBeenCalled();
    });
    describe("and it makes the request anew", () => {
      /** Each send waits for a script of its own. */
      const anew = (server: typeof fetch, ...scripts: Promise<unknown>[]): typeof fetch => { const transport = atTheDoor(server); return async (address, request) => { const script = scripts.shift(), made = new Request(`https://oh-my-design.kr${address}`, { method: request?.method, headers: request?.headers, body: request?.body }); await script; return transport(made); }; };
      it("it is known by its number: what it has cost is not called unsent", async () => {
        const server = vi.fn<typeof fetch>(() => new Promise(() => {})), left = vi.fn();
        vi.stubGlobal("fetch", anew(server));
        const asked = expect(ask(undefined, BOTH, left)).rejects.toMatchObject({ trouble: { code: "lost" } });
        await vi.advanceTimersByTimeAsync(20_000);
        expect([server.mock.calls.length, left.mock.calls.length]).toEqual([1, 1]);
        await vi.advanceTimersByTimeAsync(80_000);
        await asked;
      });
      it("one that leaves does not take another with it: that one is still taken back", async () => {
        const server = vi.fn<typeof fetch>(async () => new Response("picture")), [first, second] = [held(), held()], taken = new AbortController(), left = [vi.fn(), vi.fn()];
        vi.stubGlobal("fetch", anew(server, first.script, second.script));
        const one = ask(undefined, BOTH, left[0]), two = expect(ask(taken.signal, BOTH, left[1])).rejects.toBeInstanceOf(CalledOff);
        first.come();
        expect(await (await one).text()).toBe("picture");
        taken.abort();
        await two;
        second.come();
        await vi.advanceTimersByTimeAsync(0);
        expect([server.mock.calls.length, ...left.map((told) => told.mock.calls.length)]).toEqual([1, 1, 0]);
      });
      it("one taken back does not leave as the one that waits now", async () => {
        const server = vi.fn<typeof fetch>(async () => new Response("picture")), [first, second] = [held(), held()], taken = new AbortController(), left = vi.fn();
        vi.stubGlobal("fetch", anew(server, first.script, second.script));
        const one = expect(ask(taken.signal)).rejects.toBeInstanceOf(CalledOff);
        taken.abort();
        await one;
        const two = ask(undefined, BOTH, left);
        first.come();
        await vi.advanceTimersByTimeAsync(0);
        expect([server.mock.calls.length, left.mock.calls.length]).toEqual([0, 0]);
        second.come();
        expect(await (await two).text()).toBe("picture");
      });
    });
    it("the door lets everything else through, and nothing of ours that nobody waits for", async () => {
      const server = vi.fn<typeof fetch>(async () => new Response()), door = atTheDoor(server);
      await door("/api/newyear");
      await door("/_next/data", { method: "POST" });
      await expect(door("/api/newyear", { method: "POST" })).rejects.toThrow("taken back");
      expect(server).toHaveBeenCalledTimes(2);
    });
    it("taken back after it has left, its picture still comes", async () => {
      const taken = new AbortController(), server = vi.fn<typeof fetch>(async () => { taken.abort(); return new Response("picture"); });
      vi.stubGlobal("fetch", guard(Promise.resolve(), server));
      expect(await (await ask(taken.signal)).text()).toBe("picture");
      expect(server.mock.calls[0][1]?.signal?.aborted).toBe(false);
    });
    it("taken back before it is asked for, it is not asked for", async () => {
      const waits = vi.fn<typeof fetch>();
      vi.stubGlobal("fetch", waits);
      await expect(ask(AbortSignal.abort())).rejects.toBeInstanceOf(CalledOff);
      expect(waits).not.toHaveBeenCalled();
    });
    it("a sent photo without an answer ends after a hundred seconds, and nobody knows what it cost", async () => {
      const server = vi.fn<typeof fetch>((_, request) => new Promise((__, reject) => { request?.signal?.addEventListener("abort", () => reject(new DOMException("", "AbortError"))); }));
      vi.stubGlobal("fetch", guard(Promise.resolve(), server));
      const asked = expect(ask()).rejects.toMatchObject({ trouble: { code: "lost" } });
      await vi.advanceTimersByTimeAsync(99_000);
      expect(server.mock.calls[0][1]?.signal?.aborted).toBe(false);
      await vi.advanceTimersByTimeAsync(1_000);
      await asked;
      expect(server.mock.calls[0][1]?.signal?.aborted).toBe(true);
    });
  });
  it("comes back with the server's reason", async () => {
    vi.stubGlobal("fetch", async () => answer(422, { code: "refused", counted: false }));
    await expect(ask()).rejects.toBeInstanceOf(TroubleError);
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
    [answer(422, { code: "refused", counted: null }), { code: "refused" }],
    [answer(404, { code: "over" }), { code: "over" }],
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
    ["ny_open", "app"], ["ny_look", "look", "place"], ["ny_made", "look"], ["ny_share", "look"], ["ny_save", "how", "look"], ["ny_fail", "look", "why"],
  ]);
  sent.length = 0;
  for (const code of ["refused", "not_picture", "too_small", "too_large", "unopened"] as const) analytics.trackFail(code, "toss");
  expect(new Set(sent.map(([, params]) => JSON.stringify(params))).size).toBe(1);
  expect(sent[0][1]).toMatchObject({ why: "photo" });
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
