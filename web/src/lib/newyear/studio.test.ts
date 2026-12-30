import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { askPainting, atTheDoor, CalledOff, TroubleError, type Consent, type Trouble } from "./ask";
import type { Picture } from "./draw";
import { ENDS_AT } from "./event";
import type { PaintedLook } from "./looks";
import { PhotoError, type Photo } from "./photo";
import { createStudio, FIRST_VIEW, type Mark } from "./studio";
import { START } from "./words";

// Within the event, whenever these tests are run.
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T12:00:00+09:00") }); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const BOTH: Consent = { people: true, abroad: true };
const later = <T,>() => { let settle!: { resolve: (value: T) => void; reject: (error: unknown) => void }; const promise = new Promise<T>((resolve, reject) => { settle = { resolve, reject }; }); return { promise, ...settle }; };
const settled = () => new Promise((resolve) => setTimeout(resolve));
const fileOf = (name: string) => new File([name], name);
const photoOf = (name: string): Photo => ({ canvas: { width: 1, height: 1 } as HTMLCanvasElement, jpeg: new Blob([name]) });

/** A visit with a history like the browser's, and everything outside of it played. */
function visit({ state = null }: { state?: Trouble | null } = {}) {
  const sent: { look: PaintedLook; photo: Blob; withdrawn: AbortSignal; left: () => void; answer: ReturnType<typeof later<Blob>> }[] = [], opened: Blob[] = [], failed: string[] = [];
  let entries: Mark[] = [{ step: "first" }], at = 0;
  const tools = {
    read: vi.fn(async (file: Blob) => photoOf((file as File).name)),
    ask: vi.fn((look: PaintedLook, photo: Blob, _consent: Consent, withdrawn: AbortSignal, left: () => void) => { const answer = later<Blob>(); sent.push({ look, photo, withdrawn, left, answer }); return answer.promise; }),
    open: vi.fn(async (answered: Blob) => { opened.push(answered); return { of: await answered.text() } as unknown as Picture; }),
    dots: vi.fn(async (photo: Photo) => ({ of: `dots of ${await photo.jpeg.text()}` }) as unknown as Picture),
    state: vi.fn(async () => state),
    choose: vi.fn(),
    reload: vi.fn(),
    mark: (mark: Mark) => { if (JSON.stringify(entries[at]) !== JSON.stringify(mark)) { entries = [...entries.slice(0, at + 1), mark]; at++; } },
    told: { look: vi.fn(), made: vi.fn(), failed: (code: string) => { failed.push(code); } },
  };
  const studio = createStudio(tools);
  const go = (by: number) => { at += by; studio.travel(entries[at]); };
  const answer = async (which: number, picture = `${sent[which].look} ${which}`) => { sent[which].left(); sent[which].answer.resolve(new Blob([picture])); await settled(); };
  const choose = async (name: string) => { await studio.take(fileOf(name)); };
  const shown = () => { const { step, poster } = studio.view(); return poster ? [step, poster.look, (poster.picture as unknown as { of: string }).of] : [step]; };
  return { studio, tools, sent, opened, failed, go, answer, choose, shown };
}

describe("a photo goes out only with both ticks for exactly this photo", () => {
  it("not by 다시 해 보기 after a second photo that did not open", async () => {
    const { studio, tools, choose } = visit();
    await choose("A");
    await studio.make("baemin");
    studio.more("toss");
    expect(studio.view()).toMatchObject({ step: "photo", look: "toss", work: { consent: { people: false, abroad: false } } });
    tools.read.mockRejectedValueOnce(new Error("no libheif"));
    await choose("B");
    expect(studio.view()).toMatchObject({ step: "trouble", trouble: { code: "unopened" }, work: null });
    studio.act("again");
    studio.act("photo");
    await studio.make("toss");
    expect(tools.ask).not.toHaveBeenCalled();
    expect(tools.choose).toHaveBeenCalledTimes(3);
  });

  it.each<Consent>([{ people: false, abroad: false }, { people: true, abroad: false }, { people: false, abroad: true }])("with %o it leads to the ticks, whichever button was pressed", async (consent) => {
    const { studio, tools, choose } = visit();
    await choose("A");
    studio.tick(consent);
    await studio.make("line");
    expect(studio.view()).toMatchObject({ step: "photo", look: "line" });
    expect(tools.ask).not.toHaveBeenCalled();
    studio.tick(BOTH);
    void studio.make("line");
    expect(tools.ask).toHaveBeenCalledTimes(1);
    expect(tools.ask.mock.calls[0][2]).toEqual(BOTH);
  });

  it("a new photo ends the ticks and the retry of the one before at once, while it is still being opened", async () => {
    const { studio, tools, sent, choose } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    sent[0].answer.reject(new TroubleError({ code: "busy", counted: false }));
    await settled();
    const slow = later<Photo>();
    tools.read.mockReturnValueOnce(slow.promise);
    const taking = studio.take(fileOf("B"));
    expect(studio.view().work?.consent).toEqual({ people: false, abroad: false });
    studio.act("again");
    slow.resolve(photoOf("B"));
    await taking;
    expect(studio.view()).toMatchObject({ step: "photo", work: { consent: { people: false, abroad: false } } });
    expect(tools.ask).toHaveBeenCalledTimes(1);
  });

  it("a photo that never opens ends after a minute, and the picker works again", async () => {
    vi.useFakeTimers({ now: new Date() });
    try {
      const { studio, tools, choose } = visit();
      const never = later<Photo>();
      tools.read.mockReturnValueOnce(never.promise);
      const taking = studio.take(fileOf("A"));
      studio.act("photo");
      expect([studio.view().opening, tools.choose.mock.calls.length]).toEqual([true, 0]);
      await vi.advanceTimersByTimeAsync(60_000);
      await taking;
      expect(studio.view()).toMatchObject({ step: "trouble", opening: false, trouble: { code: "unopened" }, work: null });
      studio.act("photo");
      expect(tools.choose).toHaveBeenCalledTimes(1);
      await choose("B");
      never.resolve(photoOf("A"));
      await vi.advanceTimersByTimeAsync(0);
      expect(await studio.view().work!.photo.jpeg.text()).toBe("B");
    } finally {
      vi.useRealTimers();
    }
  });

  it("배민 needs none and sends nothing", async () => {
    const { studio, tools, choose, shown } = visit();
    await choose("A");
    await studio.make("baemin");
    expect(shown()).toEqual(["done", "baemin", "dots of A"]);
    expect(tools.ask).not.toHaveBeenCalled();
  });
});

describe("a picture stays with its photo and its look", () => {
  it("Forward after one more look shows the picture that was made, under its own look", async () => {
    const { studio, choose, answer, go, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    await answer(0);
    expect(shown()).toEqual(["done", "toss", "toss 0"]);
    go(-1);
    studio.pick("baemin");
    go(1);
    expect(shown()).toEqual(["done", "toss", "toss 0"]);
    studio.more("baemin");
    await studio.make("baemin");
    go(-1);
    expect(shown()[0]).toBe("photo");
    go(-1);
    expect(shown()).toEqual(["done", "toss", "toss 0"]);
    go(2);
    expect(shown()).toEqual(["done", "baemin", "dots of A"]);
  });

  it("the poster of an earlier photo leads to the photo there is now", async () => {
    const { studio, choose, answer, go, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    await answer(0);
    go(-1);
    await choose("B");
    expect(studio.view()).toMatchObject({ step: "photo", poster: null });
    go(-1);
    expect(studio.view().step).not.toBe("done");
    expect(shown()).not.toContain("toss 0");
  });

  it("one that comes after the visitor has gone back is kept, and Forward finds it", async () => {
    const { studio, choose, sent, go, shown, tools } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("apple");
    sent[0].left();
    go(-1);
    expect(sent[0].withdrawn.aborted).toBe(false);
    sent[0].answer.resolve(new Blob(["apple 0"]));
    await settled();
    expect(studio.view().step).toBe("photo");
    go(1);
    expect(shown()).toEqual(["done", "apple", "apple 0"]);
    expect(tools.ask).toHaveBeenCalledTimes(1);
  });
});

describe("nothing is bought twice", () => {
  it("a failure for the photo before does not remove the new photo's picture", async () => {
    const { studio, sent, choose, answer, go, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    go(-1);
    await choose("B");
    studio.tick(BOTH);
    void studio.make("toss");
    await answer(1);
    sent[0].answer.reject(new TroubleError({ code: "lost" }));
    await settled();
    go(-1);
    await studio.make("toss");
    expect(shown()).toEqual(["done", "toss", "toss 1"]);
    expect(sent).toHaveLength(2);
  });

  it("an answer that could not be unpacked is tried again as it is", async () => {
    const { studio, tools, sent, opened, choose, answer, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    tools.open.mockRejectedValueOnce(new Error("decode"));
    void studio.make("card");
    await answer(0);
    expect(studio.view()).toMatchObject({ step: "trouble", trouble: { code: "undrawn" } });
    studio.act("again");
    await settled();
    expect(shown()).toEqual(["done", "card", "card 0"]);
    expect([sent.length, opened.length]).toEqual([1, 1]);
  });

  it("pressing twice asks once, and a failure can be tried again", async () => {
    const { studio, sent, choose, answer, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    void studio.make("toss");
    expect(sent).toHaveLength(1);
    sent[0].answer.reject(new TroubleError({ code: "busy", counted: false }));
    await settled();
    expect(studio.view()).toMatchObject({ step: "trouble", trouble: { code: "busy" } });
    studio.act("again");
    await answer(1);
    expect(shown()).toEqual(["done", "toss", "toss 1"]);
  });
});

describe("who is led and who is left alone", () => {
  it("a picture that comes does not turn the page; every other step does", async () => {
    const { studio, choose, answer } = visit();
    const turned = () => studio.view().turned;
    await choose("A");
    studio.tick(BOTH);
    const before = turned();
    void studio.make("toss");
    expect(turned()).toBe(before + 1);
    await answer(0);
    expect([studio.view().step, turned()]).toEqual(["done", before + 1]);
    studio.more("line");
    expect(turned()).toBe(before + 2);
  });

  it("each failure is a new one", async () => {
    const { studio, tools, failed, choose } = visit();
    tools.read.mockRejectedValueOnce(new PhotoError("too_small")).mockRejectedValueOnce(new PhotoError("not_picture"));
    await choose("A");
    const first = studio.view().turned;
    await choose("B");
    expect(studio.view()).toMatchObject({ trouble: { code: "not_picture" }, turned: first + 1 });
    expect(failed).toEqual(["too_small", "not_picture"]);
  });

  it("a full day is said before a photo is chosen, 배민 goes on", async () => {
    const { studio, tools } = visit({ state: { code: "day_full", opensAt: "2999-01-01T00:00:00.000Z" } });
    await studio.start();
    studio.begin("baemin", true);
    expect(tools.choose).toHaveBeenCalledTimes(1);
    studio.begin("toss", true);
    expect(studio.view()).toMatchObject({ step: "trouble", trouble: { code: "day_full" } });
    expect(tools.choose).toHaveBeenCalledTimes(1);
  });

  it("the end of the event is known on the first screen", async () => {
    const { studio } = visit({ state: { code: "over" } });
    await studio.start();
    expect(studio.view()).toMatchObject({ step: "first", over: true });
  });
});

describe("a send that has not left waits only while its painting is on the screen", () => {
  const AWAY: [string, (v: ReturnType<typeof visit>) => void][] = [
    ["Back", ({ go }) => go(-1)],
    ["Back to the first screen", ({ go }) => go(-2)],
    ["an entry that is not ours", ({ studio }) => studio.travel(undefined)],
    ["leaving the page", ({ studio }) => studio.leave()],
    ["another photo", ({ studio }) => void studio.take(fileOf("B"))],
  ];
  it.each(AWAY)("%s takes it back", async (_, away) => {
    const v = visit(), { studio, sent, choose } = v;
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    expect(sent[0].withdrawn.aborted).toBe(false);
    away(v);
    expect(sent[0].withdrawn.aborted).toBe(true);
    expect(studio.view().left).toBe(false);
  });

  it("agreed to again in the same breath, it is asked for anew", async () => {
    const { studio, sent, choose, go, answer, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    go(-1);
    studio.tick({ people: false, abroad: true });
    studio.tick(BOTH);
    void studio.make("toss");
    sent[0].answer.reject(new CalledOff());
    await settled();
    expect(sent.map(({ withdrawn }) => withdrawn.aborted)).toEqual([true, false]);
    await answer(1);
    expect(shown()).toEqual(["done", "toss", "toss 1"]);
  });

  it("so there is never more than one", async () => {
    const { studio, sent, choose, go } = visit();
    await choose("A");
    studio.tick(BOTH);
    for (const look of ["toss", "line", "toss", "card"] as const) { void studio.make(look); go(-1); }
    void studio.make("apple");
    expect(sent.map(({ withdrawn }) => withdrawn.aborted)).toEqual([true, true, true, true, false]);
  });

  it("배민 after it: the phone has kept the photo, and only then is that said", async () => {
    const { studio, sent, choose, go, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    go(-1);
    await studio.make("baemin");
    expect([sent[0].withdrawn.aborted, studio.view().left, shown()]).toEqual([true, false, ["done", "baemin", "dots of A"]]);
    studio.more("toss");
    void studio.make("toss");
    sent[1].left();
    go(-1);
    expect([sent[1].withdrawn.aborted, studio.view().left]).toEqual([false, true]);
    await studio.make("baemin");
    expect(studio.view().left).toBe(true);
    go(-4);
    expect(studio.view()).toMatchObject({ step: "first", left: false });
  });

  it("a page that was left and comes back stands at the photo, not at a failure", async () => {
    const { studio, sent, failed, choose } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    studio.leave();
    sent[0].answer.reject(new CalledOff());
    await settled();
    expect([studio.view().step, failed]).toEqual(["photo", []]);
  });

  it("the whole way: a check that answers after both ticks and the photo are gone lets nothing out", async () => {
    let come = () => {};
    const server = vi.fn<typeof fetch>(async () => new Response("picture")), transport = atTheDoor(server), script = new Promise<void>((resolve) => { come = resolve; });
    vi.stubGlobal("fetch", async (address: string, request: RequestInit) => { await script; return transport(address, { ...request }); });
    const { studio, tools, choose, go, shown } = visit();
    tools.ask.mockImplementation(askPainting);
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    go(-1);
    studio.tick({ people: false, abroad: false });
    await choose("B");
    await studio.make("baemin");
    come();
    await settled();
    expect(server).not.toHaveBeenCalled();
    expect(shown()).toEqual(["done", "baemin", "dots of B"]);
    studio.more("toss");
    studio.tick(BOTH);
    void studio.make("toss");
    await settled();
    expect(await ((server.mock.calls[0][1]!.body as FormData).get("look"))).toBe("toss");
    expect(server).toHaveBeenCalledTimes(1);
  });
});

describe("the first send and the page's own question", () => {
  it("goes out after the answer, which gives the browser its number", async () => {
    const { studio, tools, choose } = visit(), state = later<null>();
    tools.state.mockReturnValueOnce(state.promise);
    void studio.start();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    await settled();
    expect(tools.ask).not.toHaveBeenCalled();
    state.resolve(null);
    await settled();
    expect(tools.ask).toHaveBeenCalledTimes(1);
  });
  it("does not wait longer than four seconds, and is still taken back meanwhile", async () => {
    vi.useFakeTimers({ now: new Date() });
    const { studio, tools, sent, choose, go } = visit();
    tools.state.mockReturnValue(new Promise(() => {}));
    void studio.start();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    go(-1);
    studio.tick({ people: false, abroad: false });
    studio.tick(BOTH);
    void studio.make("line");
    await vi.advanceTimersByTimeAsync(3_999);
    expect(tools.ask).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(sent.map(({ look, withdrawn }) => [look, withdrawn.aborted])).toEqual([["line", false]]);
  });
  it("the same look, taken back and asked for again meanwhile, goes out once", async () => {
    const { studio, tools, choose, go, answer, shown } = visit(), state = later<null>();
    tools.state.mockReturnValueOnce(state.promise);
    void studio.start();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    go(-1);
    studio.tick({ people: false, abroad: false });
    studio.tick(BOTH);
    void studio.make("toss");
    state.resolve(null);
    await settled();
    expect([studio.view().step, tools.ask.mock.calls.length]).toEqual(["making", 1]);
    await answer(0);
    expect(shown()).toEqual(["done", "toss", "toss 0"]);
  });
});

describe("the first screen is a new visit", () => {
  it.each<[string, (read: ReturnType<typeof later<Photo>>) => void]>([["opens", (read) => read.resolve(photoOf("C"))], ["does not open", (read) => read.reject(new PhotoError("not_picture"))]])("a photo that was being opened there and %s reaches nobody", async (_, end) => {
    const { studio, tools, choose, go, failed } = visit(), read = later<Photo>();
    await choose("A");
    tools.read.mockReturnValueOnce(read.promise);
    void studio.take(fileOf("C"));
    go(-1);
    expect(studio.view()).toMatchObject({ step: "first", opening: false, work: null });
    end(read);
    await settled();
    expect([studio.view().step, studio.view().work, failed]).toEqual(["first", null, []]);
    studio.begin("baemin", true);
    expect(tools.choose).toHaveBeenCalledTimes(1);
    await choose("B");
    expect(await studio.view().work!.photo.jpeg.text()).toBe("B");
  });
  it("neither does a picture, a failure or anything that was typed", async () => {
    const { studio, sent, choose, go, failed } = visit();
    await choose("A");
    studio.tick(BOTH);
    studio.type({ ...START, names: "지우", own: "할머니", greeting: "own", year: false });
    void studio.make("toss");
    sent[0].left();
    go(-1);
    void studio.make("toss");
    expect(studio.view().typed.names).toBe("지우");
    go(-2);
    expect(studio.view()).toEqual({ ...FIRST_VIEW, turned: studio.view().turned });
    sent[0].answer.reject(new TroubleError({ code: "busy" }));
    await settled();
    expect([studio.view().step, failed]).toEqual(["first", []]);
    await choose("B");
    expect(studio.view()).toMatchObject({ typed: START, left: false, work: { consent: { people: false, abroad: false } } });
  });
  it("Forward from there finds nothing", async () => {
    const { studio, choose, answer, go, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    await answer(0);
    go(-2);
    for (const by of [1, 1]) { go(by); expect([shown(), studio.view().work]).toEqual([["first"], null]); }
  });
  it("chooses a photo of their own, also for the 배민 that a failure offers", async () => {
    const { studio, tools, choose, go, shown } = visit({ state: { code: "event_full" } });
    await studio.start();
    await choose("A");
    await studio.make("baemin");
    go(-2);
    expect(studio.view()).toMatchObject({ step: "first", work: null, poster: null });
    tools.choose.mockClear();
    studio.begin("toss", true);
    expect(studio.view()).toMatchObject({ step: "trouble", work: null });
    studio.act("baemin");
    expect(tools.choose).toHaveBeenCalledTimes(1);
    expect(tools.dots).toHaveBeenCalledTimes(1);
    expect(studio.view()).toMatchObject({ step: "trouble", poster: null });
    studio.act("first");
    studio.begin("baemin", true);
    expect(tools.choose).toHaveBeenCalledTimes(2);
    expect(shown()).toEqual(["first"]);
  });
  it("nor does an entry of the photo before, once another did not open", async () => {
    const { studio, tools, choose, go } = visit();
    await choose("A");
    await studio.make("baemin");
    go(-2);
    tools.read.mockRejectedValueOnce(new Error("no"));
    await choose("B");
    go(0);
    studio.travel({ step: "poster", photo: 1, look: "baemin" });
    expect(studio.view()).toMatchObject({ step: "first", work: null });
  });
});

describe("the end of the event", () => {
  it("the clock ends it on a page that was left open, and there only 배민 is left to choose", async () => {
    const { studio, tools, choose } = visit();
    await choose("A");
    studio.tick(BOTH);
    vi.setSystemTime(ENDS_AT - 1);
    studio.watch();
    expect(studio.view()).toMatchObject({ over: false, look: "toss" });
    vi.setSystemTime(ENDS_AT);
    studio.watch();
    expect(studio.view()).toMatchObject({ over: true, step: "photo", look: "baemin" });
    await studio.make("toss");
    expect(studio.view()).toMatchObject({ step: "trouble", trouble: { code: "over" } });
    expect(tools.ask).not.toHaveBeenCalled();
  });
  it("a painting that is told so ends it for good", async () => {
    const { studio, tools, sent, choose } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    sent[0].answer.reject(new TroubleError({ code: "over" }));
    await settled();
    expect(studio.view()).toMatchObject({ step: "trouble", trouble: { code: "over" }, over: true });
    tools.state.mockResolvedValue(null);
    studio.act("first");
    await studio.start();
    expect(studio.view()).toMatchObject({ step: "first", over: true, look: "baemin" });
    studio.begin("line", true);
    expect(studio.view()).toMatchObject({ trouble: { code: "over" } });
    expect(tools.ask).toHaveBeenCalledTimes(1);
  });
  it("an answer that says so counts also when the visitor has gone back", async () => {
    const { studio, sent, choose, go } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    sent[0].left();
    go(-1);
    sent[0].answer.reject(new TroubleError({ code: "over" }));
    await settled();
    expect(studio.view()).toMatchObject({ over: true, step: "photo", look: "baemin" });
  });
  it("takes back what still waits: 라인 at the bot check does not go out once 토스 has said so", async () => {
    const come: (() => void)[] = [], server = vi.fn<typeof fetch>(async () => Response.json({ code: "over" }, { status: 404 })), transport = atTheDoor(server);
    vi.stubGlobal("fetch", async (address: string, request: RequestInit) => { await new Promise<void>((resolve) => { come.push(resolve); }); return transport(address, { ...request }); });
    const { studio, tools, choose, go, failed } = visit();
    tools.ask.mockImplementation(askPainting);
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    await settled();
    // 토스 has left, and its answer comes while 라인 waits.
    let reply!: (response: Response) => void;
    server.mockImplementationOnce(() => new Promise((resolve) => { reply = resolve; }));
    come[0]();
    await settled();
    go(-1);
    void studio.make("line");
    await settled();
    reply(Response.json({ code: "over" }, { status: 404 }));
    await settled();
    expect(studio.view()).toMatchObject({ over: true, step: "trouble", trouble: { code: "over" } });
    come[1]();
    await settled();
    expect([server.mock.calls.length, failed]).toEqual([1, ["over"]]);
  });
  it("what was painted before it can still be seen", async () => {
    const { studio, choose, answer, go, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    await answer(0);
    vi.setSystemTime(ENDS_AT);
    go(-1);
    expect(studio.view()).toMatchObject({ over: true, step: "photo", look: "baemin" });
    go(1);
    expect(shown()).toEqual(["done", "toss", "toss 0"]);
  });
});
