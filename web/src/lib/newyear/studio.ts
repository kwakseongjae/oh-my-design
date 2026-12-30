/**
 * One visit: what the page shows and everything that changes it, without React and without the DOM, so that a whole visit can
 * be tested. The ticks belong to the photo they were given for, and a picture to the photo and the look it was made of; no
 * step can put them together in another way. Two rules keep it from doing several things at once. The first screen is a new
 * visit: nothing of the one before is left. And whoever goes to another screen ends what the one before still waited for,
 * a photo that is being opened and a send that has not left.
 */
import { agreed, CalledOff, stillStops, TroubleError, type Consent, type Trouble } from "./ask";
import type { Picture } from "./draw";
import { isOver } from "./event";
import { isPaintedLook, type Look, type PaintedLook } from "./looks";
import { PhotoError, type Photo } from "./photo";
import { START, type Typed } from "./words";
import { within } from "./within";

const NOT_TICKED: Consent = { people: false, abroad: false };
/** A photo that is not open by then does not open: until it does, or fails, no button works. */
const OPEN_MS = 60_000;
/** The first send waits this long for the answer to the page's own question. */
const STATE_MS = 4_000;

export interface Poster { look: Look; picture: Picture }
/** A photo, the ticks given for it, and what came of it. What was paid for is kept here, so nothing is bought twice. */
export interface Work { id: number; photo: Photo; consent: Consent; asked: Map<PaintedLook, Promise<Blob>>; pictures: Map<Look, Picture> }

export type Step = "first" | "photo" | "making" | "done" | "trouble";
/** What the browser's back button finds. */
export type Mark = { step: "first" } | { step: "photo" } | { step: "poster"; photo: number; look: Look };
export interface View {
  step: Step;
  /** Goes up when the visitor is led to another screen; not when a picture comes to the one they are on. What was begun at another number reaches nobody. */
  turned: number;
  /** The look that is picked. What a finished poster shows is its own. */
  look: Look;
  work: Work | null;
  typed: Typed;
  /** A photo of this visit has left the device. */
  left: boolean;
  opening: boolean;
  poster: Poster | null;
  trouble: Trouble | null;
  /** The event has ended, for good. No look that needs AI is offered. */
  over: boolean;
}
export const FIRST_VIEW: View = { step: "first", turned: 0, look: "toss", work: null, typed: START, left: false, opening: false, poster: null, trouble: null, over: false };

export type Act = "again" | "photo" | "baemin" | "first" | "reload";
export interface Tools {
  read: (file: Blob) => Promise<Photo>;
  /** `left` is told when it goes out; until then `withdrawn` keeps it here. */
  ask: (look: PaintedLook, photo: Blob, consent: Consent, withdrawn: AbortSignal, left: () => void) => Promise<Blob>;
  open: (answered: Blob) => Promise<Picture>;
  dots: (photo: Photo) => Promise<Picture>;
  state: () => Promise<Trouble | null>;
  /** Opens the phone's own picker. */
  choose: () => void;
  mark: (mark: Mark) => void;
  reload: () => void;
  told: { look: (look: Look, place: "first" | "photo" | "done") => void; made: (look: Look) => void; failed: (code: Trouble["code"], look: Look) => void };
}

export function createStudio(tools: Tools) {
  let view = FIRST_VIEW, known: Trouble | null = null, works = 0;
  /** The page's question while it has no answer. */
  let asking: Promise<void> | null = null;
  /** The one send that has not left. */
  let waiting: { stop: AbortController; forget: () => void } | null = null;
  const withdraw = () => {
    waiting?.stop.abort();
    waiting?.forget();
    waiting = null;
  };
  const listeners = new Set<() => void>();
  const set = (change: Partial<View>) => {
    view = { ...view, ...change };
    if (view.over && (view.step === "first" || view.step === "photo")) view.look = "baemin";
    listeners.forEach((tell) => tell());
  };
  const lead = (step: Step, change: Partial<View> = {}) => {
    withdraw();
    set({ opening: false, ...change, step, turned: view.turned + 1 });
  };
  const home = () => lead("first", { ...FIRST_VIEW, over: view.over });
  const fail = (trouble: Trouble, change: Partial<View> = {}) => {
    tools.told.failed(trouble.code, change.look ?? view.look);
    lead("trouble", { ...change, trouble });
  };
  const close = () => {
    if (view.over) return;
    withdraw();
    set({ over: true });
  };
  const watch = () => { if (isOver(new Date())) close(); };
  const enquire = () => {
    watch();
    const mine: Promise<void> = asking = tools.state().then((state) => {
      known = state;
      if (state?.code === "over") close();
    }).finally(() => { if (asking === mine) asking = null; });
    return mine;
  };

  /** It waits for that answer, which also gives this browser its number; without one its three are counted by its address and its name. */
  function ask(work: Work, at: PaintedLook): Promise<Blob> {
    withdraw();
    const stop = new AbortController(), mine = waiting = { stop, forget: () => { work.asked.delete(at); } };
    const go = async () => {
      if (asking) await within(STATE_MS, asking).catch(() => {});
      if (stop.signal.aborted) throw new CalledOff();
      if (view.over) throw new TroubleError({ code: "over" });
      return tools.ask(at, work.photo.jpeg, work.consent, stop.signal, () => { waiting = null; set({ left: true }); });
    };
    const asked = go();
    work.asked.set(at, asked);
    asked.catch((error) => {
      // Also when nobody waits for this answer any more.
      if (error instanceof TroubleError && error.trouble.code === "over") close();
      // A later try for the same look is not this one's to remove.
      if (work.asked.get(at) === asked) work.asked.delete(at);
    }).finally(() => { if (waiting === mine) waiting = null; });
    return asked;
  }

  async function pictureOf(work: Work, at: Look): Promise<Picture> {
    let picture = work.pictures.get(at);
    if (picture) return picture;
    picture = isPaintedLook(at) ? await tools.open(await (work.asked.get(at) ?? ask(work, at))) : await tools.dots(work.photo);
    work.pictures.set(at, picture);
    return picture;
  }

  async function make(at: Look) {
    watch();
    const { work, opening, step } = view;
    if (opening || step === "making") return;
    if (!work) {
      set({ look: at });
      return tools.choose();
    }
    // What was already paid for is still shown.
    if (isPaintedLook(at) && view.over && !work.pictures.has(at) && !work.asked.has(at)) return fail({ code: "over" }, { look: at });
    // Whichever button leads here: nothing goes out without both ticks for this photo.
    if (isPaintedLook(at) && !agreed(work.consent)) {
      tools.mark({ step: "photo" });
      return lead("photo", { look: at });
    }
    tools.mark({ step: "poster", photo: work.id, look: at });
    lead("making", { look: at, poster: null, trouble: null });
    const mine = view.turned;
    try {
      const picture = await pictureOf(work, at);
      if (view.turned !== mine) return;
      tools.told.made(at);
      set({ step: "done", poster: { look: at, picture } });
    } catch (error) {
      if (view.turned !== mine) return;
      if (error instanceof CalledOff) return view.over ? fail({ code: "over" }, { look: at }) : lead("photo");
      fail(error instanceof TroubleError ? error.trouble : { code: "undrawn" }, { look: at });
    }
  }

  /** On the first screen a card is a look and the way on; when nothing can be painted it says so before a photo is chosen. */
  function begin(at: Look, picked: boolean) {
    watch();
    if (picked) tools.told.look(at, "first");
    const stops = !isPaintedLook(at) ? null : view.over ? { code: "over" as const } : stillStops(known);
    if (stops) {
      known = null;
      void enquire();
      return fail(stops, { look: at });
    }
    set({ look: at });
    tools.choose();
  }

  /** A new photo ends the one before it at once, its ticks and its retries too, also when the new one does not open. */
  async function take(file: Blob) {
    if (view.opening) return;
    const mine = view.turned;
    withdraw();
    set({ opening: true, work: view.work && { ...view.work, consent: NOT_TICKED } });
    try {
      const photo = await within(OPEN_MS, tools.read(file));
      if (view.turned !== mine) return;
      tools.mark({ step: "photo" });
      lead("photo", { poster: null, trouble: null, work: { id: ++works, photo, consent: NOT_TICKED, asked: new Map(), pictures: new Map() } });
    } catch (error) {
      if (view.turned === mine) fail({ code: error instanceof PhotoError ? error.fault : "unopened" }, { work: null, poster: null });
    }
  }

  return {
    view: () => view,
    subscribe: (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; },
    start: enquire,
    watch,
    /** The page is left: what has not gone out stays here. */
    leave: withdraw,
    begin,
    take,
    make,
    pick: (at: Look) => { tools.told.look(at, "photo"); set({ look: at }); },
    tick: (consent: Consent) => set({ work: view.work && { ...view.work, consent } }),
    type: (typed: Typed) => set({ typed }),
    /** One more of the same photo: back to where it is agreed to and sent. */
    more: (at: Look) => {
      watch();
      tools.told.look(at, "done");
      tools.mark({ step: "photo" });
      lead("photo", { look: at });
    },
    /** Back or Forward: the poster of that photo and that look, or the photo; or a new visit. */
    travel: (to: Mark | undefined) => {
      watch();
      const { work } = view;
      if (!work || !to || to.step === "first") return home();
      const picture = to.step === "poster" && to.photo === work.id ? work.pictures.get(to.look) : undefined;
      if (to.step !== "poster" || !picture) return lead("photo");
      lead("done", { look: to.look, poster: { look: to.look, picture } });
    },
    act: (act: Act) => {
      if (view.opening) return;
      if (act === "photo") return tools.choose();
      if (act === "reload") return tools.reload();
      if (act === "first") {
        tools.mark({ step: "first" });
        return home();
      }
      if (act === "baemin") {
        tools.told.look("baemin", "photo");
        return void make("baemin");
      }
      if (view.work) void make(view.look);
      else begin(view.look, false);
    },
  };
}
