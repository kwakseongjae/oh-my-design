/**
 * One visit: what the page shows and everything that changes it, without React and without the DOM, so that a whole visit can
 * be tested. The ticks belong to the photo they were given for, and a picture to the photo and the look it was made of; no
 * step can put them together in another way.
 */
import { agreed, stillStops, TroubleError, type Consent, type Trouble } from "./ask";
import type { Picture } from "./draw";
import { isPaintedLook, type Look, type PaintedLook } from "./looks";
import { PhotoError, type Photo } from "./photo";

const NOT_TICKED: Consent = { people: false, abroad: false };
/** A photo that is not open by then does not open: until it does, or fails, no button works. */
const OPEN_MS = 60_000;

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
  work: Work | null;
  opening: boolean;
  poster: Poster | null;
  trouble: Trouble | null;
  /** The event has ended. */
  over: boolean;
}
export const FIRST_VIEW: View = { step: "first", turned: 0, look: "toss", work: null, opening: false, poster: null, trouble: null, over: false };

export type Act = "again" | "photo" | "baemin" | "first" | "reload";
export interface Tools {
  read: (file: Blob) => Promise<Photo>;
  ask: (look: PaintedLook, photo: Blob, consent: Consent) => Promise<Blob>;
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
  /** The picture and the photo the page waits for; what comes for an older one is kept, not shown. */
  let making = 0, taking = 0;
  const listeners = new Set<() => void>();
  const set = (change: Partial<View>) => {
    view = { ...view, ...change };
    listeners.forEach((tell) => tell());
  };
  const lead = (step: Step, change: Partial<View> = {}) => set({ ...change, step, turned: view.turned + 1 });
  const fail = (trouble: Trouble, change: Partial<View> = {}) => {
    tools.told.failed(trouble.code, change.look ?? view.look);
    lead("trouble", { ...change, trouble });
  };
  const enquire = async () => {
    known = await tools.state();
    if (known?.code === "over") set({ over: true });
  };

  async function pictureOf(work: Work, at: Look): Promise<Picture> {
    let picture = work.pictures.get(at);
    if (picture) return picture;
    if (isPaintedLook(at)) {
      let coming = work.asked.get(at);
      if (!coming) {
        const asked = coming = tools.ask(at, work.photo.jpeg, work.consent);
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
    const { work, opening } = view;
    if (opening) return;
    if (!work) {
      set({ look: at });
      return tools.choose();
    }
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
      if (mine === making) fail(error instanceof TroubleError ? error.trouble : { code: "undrawn" }, { look: at });
    }
  }

  /** On the first screen a card is a look and the way on; when nothing can be painted it says so before a photo is chosen. */
  function begin(at: Look, picked: boolean) {
    if (picked) tools.told.look(at, "first");
    const stops = isPaintedLook(at) ? stillStops(known) : null;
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
    const mine = ++taking;
    making++;
    set({ opening: true, work: view.work && { ...view.work, consent: NOT_TICKED } });
    let late: ReturnType<typeof setTimeout> | undefined;
    try {
      const photo = await Promise.race([tools.read(file), new Promise<never>((_, reject) => { late = setTimeout(() => reject(new Error("newyear: not opened")), OPEN_MS); })]);
      if (mine !== taking) return;
      tools.mark({ step: "photo" });
      lead("photo", { opening: false, poster: null, trouble: null, work: { id: ++works, photo, consent: NOT_TICKED, asked: new Map(), pictures: new Map() } });
    } catch (error) {
      if (mine === taking) fail({ code: error instanceof PhotoError ? error.fault : "unopened" }, { opening: false, work: null, poster: null });
    } finally {
      clearTimeout(late);
    }
  }

  return {
    view: () => view,
    subscribe: (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; },
    start: enquire,
    begin,
    take,
    make,
    pick: (at: Look) => { tools.told.look(at, "photo"); set({ look: at }); },
    tick: (consent: Consent) => set({ work: view.work && { ...view.work, consent } }),
    /** One more of the same photo: back to where it is agreed to and sent. */
    more: (at: Look) => {
      tools.told.look(at, "done");
      tools.mark({ step: "photo" });
      lead("photo", { look: at });
    },
    /** Back or Forward: the poster of that photo and that look, or the photo. */
    travel: (to: Mark | undefined) => {
      const { work } = view;
      making++;
      if (!work || !to || to.step === "first") return lead("first");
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
        return lead("first");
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
