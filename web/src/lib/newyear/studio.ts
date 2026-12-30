/**
 * One visit: what the page shows and everything that changes it, without React and without the DOM, so that a whole visit can
 * be tested. The ticks belong to the photo they were given for, and a picture to the photo and the look it was made of; no
 * step can put them together in another way.
 */
import { agreed, CalledOff, stillStops, TroubleError, type Consent, type Trouble } from "./ask";
import type { Picture } from "./draw";
import { isOver } from "./event";
import { isPaintedLook, type Look, type PaintedLook } from "./looks";
import { PhotoError, type Photo } from "./photo";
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
  /** Goes up when the visitor is led to another screen; not when a picture comes to the one they are on. */
  turned: number;
  /** The look that is picked. What a finished poster shows is its own. */
  look: Look;
  /** Nothing on the first screen: whoever is there chooses a photo of their own. */
  work: Work | null;
  opening: boolean;
  poster: Poster | null;
  trouble: Trouble | null;
  /** The event has ended, for good. No look that needs AI is offered. */
  over: boolean;
}
export const FIRST_VIEW: View = { step: "first", turned: 0, look: "toss", work: null, opening: false, poster: null, trouble: null, over: false };

export type Act = "again" | "photo" | "baemin" | "first" | "reload";
export interface Tools {
  read: (file: Blob) => Promise<Photo>;
  ask: (look: PaintedLook, photo: Blob, consent: Consent, withdrawn: AbortSignal) => Promise<Blob>;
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
  /** What Back and Forward can bring back. */
  let last: Work | null = null;
  /** The picture and the photo the page waits for; what comes for an older one is kept, not shown. */
  let making = 0, taking = 0;
  /** The page's question while it has no answer. */
  let asking: Promise<void> | null = null;
  /** Ends every send that still waits at the bot check. */
  let withdrawal = new AbortController();
  const withdraw = () => { withdrawal.abort(); withdrawal = new AbortController(); };
  const listeners = new Set<() => void>();
  const set = (change: Partial<View>) => {
    view = { ...view, ...change };
    if (view.over && (view.step === "first" || view.step === "photo")) view.look = "baemin";
    if (view.work) last = view.work;
    listeners.forEach((tell) => tell());
  };
  const lead = (step: Step, change: Partial<View> = {}) => set({ ...change, step, turned: view.turned + 1 });
  /** Whoever comes next stands there, so nothing of this photo goes out any more. */
  const home = () => { withdraw(); lead("first", { work: null, poster: null }); };
  const fail = (trouble: Trouble, change: Partial<View> = {}) => {
    tools.told.failed(trouble.code, change.look ?? view.look);
    lead("trouble", { ...change, trouble, over: view.over || trouble.code === "over" });
  };
  const close = () => { if (!view.over) set({ over: true }); };
  const watch = () => { if (isOver(new Date())) close(); };
  const enquire = () => {
    watch();
    const mine: Promise<void> = asking = tools.state().then((state) => {
      known = state;
      if (state?.code === "over") close();
    }).finally(() => { if (asking === mine) asking = null; });
    return mine;
  };

  /** That answer also gives this browser its number, without which its three are counted by its address and its name. */
  async function ask(work: Work, at: PaintedLook): Promise<Blob> {
    const { signal } = withdrawal;
    if (asking) await within(STATE_MS, asking).catch(() => {});
    if (view.over) throw new TroubleError({ code: "over" });
    return tools.ask(at, work.photo.jpeg, work.consent, signal);
  }

  async function pictureOf(work: Work, at: Look): Promise<Picture> {
    let picture = work.pictures.get(at);
    if (picture) return picture;
    if (isPaintedLook(at)) {
      let coming = work.asked.get(at);
      if (!coming) {
        const asked = coming = ask(work, at);
        work.asked.set(at, asked);
        // A later try for the same look is not this one's to remove.
        asked.catch(() => { if (work.asked.get(at) === asked) work.asked.delete(at); });
      }
      picture = await tools.open(await coming);
    } else picture = await tools.dots(work.photo);
    work.pictures.set(at, picture);
    return picture;
  }

  async function make(at: Look) {
    watch();
    const { work, opening } = view;
    if (opening) return;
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
    const mine = ++making;
    tools.mark({ step: "poster", photo: work.id, look: at });
    lead("making", { look: at, poster: null, trouble: null });
    try {
      const picture = await pictureOf(work, at);
      if (mine !== making) return;
      tools.told.made(at);
      set({ step: "done", poster: { look: at, picture } });
    } catch (error) {
      if (mine !== making) return;
      if (error instanceof CalledOff) return lead("photo");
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

  /** A new photo ends the one before it at once, its ticks, its retries and what has not left yet, also when the new one does not open. */
  async function take(file: Blob) {
    const mine = ++taking;
    making++;
    withdraw();
    last = null;
    set({ opening: true, work: view.work && { ...view.work, consent: NOT_TICKED } });
    try {
      const photo = await within(OPEN_MS, tools.read(file));
      if (mine !== taking) return;
      tools.mark({ step: "photo" });
      lead("photo", { opening: false, poster: null, trouble: null, work: { id: ++works, photo, consent: NOT_TICKED, asked: new Map(), pictures: new Map() } });
    } catch (error) {
      if (mine !== taking) return;
      last = null;
      fail({ code: error instanceof PhotoError ? error.fault : "unopened" }, { opening: false, work: null, poster: null });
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
    tick: (consent: Consent) => {
      if (!agreed(consent)) withdraw();
      set({ work: view.work && { ...view.work, consent } });
    },
    /** One more of the same photo: back to where it is agreed to and sent. */
    more: (at: Look) => {
      watch();
      tools.told.look(at, "done");
      tools.mark({ step: "photo" });
      lead("photo", { look: at });
    },
    /** Back or Forward: the poster of that photo and that look, or the photo. The only way back to a photo from the first screen. */
    travel: (to: Mark | undefined) => {
      watch();
      making++;
      if (!last || !to || to.step === "first") return home();
      const picture = to.step === "poster" && to.photo === last.id ? last.pictures.get(to.look) : undefined;
      if (to.step !== "poster" || !picture) return lead("photo", { work: last });
      lead("done", { work: last, look: to.look, poster: { look: to.look, picture } });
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
