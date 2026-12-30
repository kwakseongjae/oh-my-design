import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { askPainting, atTheDoor, CalledOff, TroubleError, type Consent, type Trouble } from "./ask";
import type { Picture } from "./draw";
import { ENDS_AT } from "./event";
import type { PaintedLook } from "./looks";
import { PhotoError, type Photo } from "./photo";
import { createStudio, type Mark } from "./studio";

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
  const sent: { look: PaintedLook; photo: Blob; withdrawn: AbortSignal; answer: ReturnType<typeof later<Blob>> }[] = [], opened: Blob[] = [], failed: string[] = [];
  let entries: Mark[] = [{ step: "first" }], at = 0;
  const tools = {
    read: vi.fn(async (file: Blob) => photoOf((file as File).name)),
    ask: vi.fn((look: PaintedLook, photo: Blob, _consent: Consent, withdrawn: AbortSignal) => { const answer = later<Blob>(); sent.push({ look, photo, withdrawn, answer }); return answer.promise; }),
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
  const answer = async (which: number, picture = `${sent[which].look} ${which}`) => { sent[which].answer.resolve(new Blob([picture])); await settled(); };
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
    const { studio, choose, answer, go, shown, tools } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("apple");
    go(-1);
    await answer(0);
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

describe("what is taken back before it has left", () => {
  const BACK: [string, (v: ReturnType<typeof visit>) => void][] = [
    ["a tick", ({ studio }) => studio.tick({ people: true, abroad: false })],
    ["the photo, for another", ({ studio }) => void studio.take(fileOf("B"))],
    ["the page", ({ studio }) => studio.leave()],
    ["the photo, for the first screen", ({ go }) => go(-1)],
  ];
  it.each(BACK)("%s: every send of the photo is told", async (_, takeBack) => {
    const v = visit(), { studio, sent, choose, go } = v;
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    go(-1);
    void studio.make("line");
    go(-1);
    expect(sent.map(({ withdrawn }) => withdrawn.aborted)).toEqual([false, false]);
    takeBack(v);
    expect(sent.map(({ withdrawn }) => withdrawn.aborted)).toEqual([true, true]);
  });

  it("agreed to again, it is asked for anew", async () => {
    const { studio, sent, choose, go, answer, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    go(-1);
    studio.tick({ people: false, abroad: true });
    sent[0].answer.reject(new CalledOff());
    await settled();
    expect(studio.view()).toMatchObject({ step: "photo", trouble: null });
    studio.tick(BOTH);
    void studio.make("toss");
    expect(sent[1].withdrawn.aborted).toBe(false);
    await answer(1);
    expect(shown()).toEqual(["done", "toss", "toss 1"]);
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
    expect(sent.map(({ look, withdrawn }) => [look, withdrawn.aborted])).toEqual([["toss", true], ["line", false]]);
  });
});

describe("the next person at the same screen", () => {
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
  it("Forward from there still finds the photo and its poster", async () => {
    const { studio, choose, answer, go, shown } = visit();
    await choose("A");
    studio.tick(BOTH);
    void studio.make("toss");
    await answer(0);
    go(-2);
    expect(studio.view().work).toBeNull();
    go(1);
    expect(studio.view()).toMatchObject({ step: "photo", work: { consent: BOTH } });
    go(1);
    expect(shown()).toEqual(["done", "toss", "toss 0"]);
  });
  it("and nothing after they have chosen another", async () => {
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
