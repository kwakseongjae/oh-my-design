"use client";

import { initBotId } from "botid/client/core";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { trackFail, trackLook, trackMade, trackOpen } from "@/lib/newyear/analytics";
import { askPainting, askState, TroubleError, type Trouble } from "@/lib/newyear/ask";
import { BOT_CHECK } from "@/lib/newyear/bot";
import { browserOf, type Browser } from "@/lib/newyear/browser";
import { newCanvas, type Picture } from "@/lib/newyear/draw";
import { isPaintedLook, type Look } from "@/lib/newyear/looks";
import { halftone, PhotoError, readPhoto, type Photo } from "@/lib/newyear/photo";
import type { Swatches } from "@/lib/newyear/swatches.server";
import { START, type Typed } from "@/lib/newyear/words";
import { COPY } from "./copy";
import { First } from "./first";
import { PhotoStep } from "./photo-step";
import { PosterStep } from "./poster-step";
import { TroubleStep } from "./trouble-step";

type Step = "first" | "photo" | "making" | "done" | "trouble";
/** What the browser's back button finds: the first screen has no mark. */
type Mark = "photo" | "poster" | undefined;

async function asCanvas(source: Blob | string): Promise<Picture> {
  const url = typeof source === "string" ? source : URL.createObjectURL(source), image = new Image();
  try {
    image.src = url;
    await image.decode();
  } finally {
    if (typeof source !== "string") URL.revokeObjectURL(url);
  }
  const [canvas, context] = newCanvas(image.naturalWidth, image.naturalHeight);
  context.drawImage(image, 0, 0);
  return canvas;
}

let here: Browser | undefined;
const thisBrowser = () => (here ??= browserOf(navigator.userAgent, navigator.maxTouchPoints));
/** On the server, and so in the first paint, it is nobody's. */
const NO_BROWSER: Browser = { app: null, system: "other" };
const never = () => () => {};

let guarded = false;

export interface MakerProps {
  swatches: Swatches;
  count: number;
  /** Built on Vercel: there the bot check answers, and nowhere else. */
  onVercel: boolean;
  /** The notice, for the window over the page. */
  notice: ReactNode;
}

export function Maker({ swatches, count, onVercel, notice }: MakerProps) {
  const [step, setStep] = useState<Step>("first");
  const [look, setLook] = useState<Look>("toss");
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [opening, setOpening] = useState(false);
  const [consent, setConsent] = useState({ people: false, abroad: false });
  const [typed, setTyped] = useState<Typed>(START);
  const [picture, setPicture] = useState<Picture | null>(null);
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const browser = useSyncExternalStore(never, thisBrowser, () => NO_BROWSER);
  const input = useRef<HTMLInputElement>(null), top = useRef<HTMLDivElement>(null);
  /** What the server said when it was last asked. */
  const known = useRef<Trouble | null>(null);
  /** Pictures asked for and not yet shown. Going back does not lose one, and does not buy it twice. */
  const asked = useRef(new Map<Look, Promise<Picture>>());
  /** The picture the page waits for; what comes for an older one is kept, not shown. */
  const waiting = useRef(0);
  const held = useRef({ photo, picture });
  useEffect(() => { held.current = { photo, picture }; });

  useEffect(() => {
    trackOpen(thisBrowser().app);
    if (onVercel && !guarded) {
      guarded = true;
      initBotId({ protect: [BOT_CHECK] });
    }
    void askState().then((state) => { known.current = state; });
  }, [onVercel]);

  const [turned, setTurned] = useState(0);
  const show = useCallback((next: Step) => {
    setStep(next);
    setTurned((n) => n + 1);
  }, []);
  /** Every step starts at its top, and a screen reader hears its name. */
  useEffect(() => {
    if (!turned) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    top.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [turned]);
  const mark = (to: Mark) => {
    if (window.history.state?.newyear !== to) window.history.pushState({ ...window.history.state, newyear: to }, "");
  };
  useEffect(() => {
    const back = (event: PopStateEvent) => {
      const to = event.state?.newyear as Mark, { photo, picture } = held.current;
      waiting.current++;
      show(to === "poster" && picture ? "done" : to && photo ? "photo" : "first");
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [show]);

  const fail = (what: Trouble, at: Look) => {
    trackFail(what.code, at);
    setTrouble(what);
    show("trouble");
  };
  const choosePhoto = () => input.current?.click();

  /** On the first screen a card is a look and the way on; when nothing can be painted it says so before a photo is chosen. */
  const begin = (chosen: Look, picked: boolean) => {
    setLook(chosen);
    if (picked) trackLook(chosen, "first");
    if (isPaintedLook(chosen) && known.current) {
      const stops = known.current;
      known.current = null;
      void askState().then((state) => { known.current = state; });
      return fail(stops, chosen);
    }
    choosePhoto();
  };

  const takePhoto = async (file: File | undefined) => {
    if (!file) return;
    setOpening(true);
    try {
      const next = await readPhoto(file);
      asked.current.clear();
      setPhoto(next);
      setPicture(null);
      setConsent({ people: false, abroad: false });
      mark("photo");
      show("photo");
    } catch (error) {
      fail({ code: error instanceof PhotoError ? error.fault : "lost" }, look);
    } finally {
      setOpening(false);
    }
  };

  const paint = (at: Look, from: Photo): Promise<Picture> => {
    if (!isPaintedLook(at)) return new Promise((resolve) => setTimeout(() => resolve(halftone(from))));
    const before = asked.current.get(at);
    if (before) return before;
    const coming = askPainting(at, from.jpeg).then(asCanvas);
    asked.current.set(at, coming);
    coming.catch(() => asked.current.delete(at));
    return coming;
  };

  const make = async (at: Look) => {
    if (!photo) return choosePhoto();
    const turn = ++waiting.current;
    setLook(at);
    setTrouble(null);
    setPicture(null);
    mark("poster");
    show("making");
    try {
      const next = await paint(at, photo);
      if (turn !== waiting.current) return;
      asked.current.delete(at);
      setPicture(next);
      trackMade(at);
      show("done");
    } catch (error) {
      if (turn !== waiting.current) return;
      fail(error instanceof TroubleError ? error.trouble : { code: "lost" }, at);
    }
  };

  const steps = {
    first: () => <First opening={opening} browser={browser} onBegin={begin} />,
    photo: () => photo && (
      <PhotoStep
        photo={photo} opening={opening} look={look} consent={consent} notice={notice}
        onLook={(next) => { setLook(next); trackLook(next, "photo"); }}
        onConsent={setConsent} onChange={choosePhoto} onMake={() => make(look)}
      />
    ),
    trouble: () => trouble && (
      <TroubleStep
        trouble={trouble} photo={photo}
        onAct={(act) => {
          if (act === "photo") return choosePhoto();
          if (act === "first") return window.history.state?.newyear ? window.history.go(window.history.state.newyear === "poster" ? -2 : -1) : show("first");
          if (act === "baemin") { trackLook("baemin", "photo"); setLook("baemin"); return photo ? make("baemin") : choosePhoto(); }
          return photo ? make(look) : begin(look, false);
        }}
      />
    ),
  };
  return (
    <div ref={top} className="ny-steps">
      <input
        ref={input} type="file" accept="image/*,.heic,.heif" hidden aria-hidden tabIndex={-1} data-testid="photo"
        onChange={(event) => {
          const file = event.target.files?.[0];
          // The same photo can be chosen again.
          event.target.value = "";
          void takePhoto(file);
        }}
      />
      {step === "making" || step === "done" ? (
        <PosterStep
          look={look} picture={picture} typed={typed} onTyped={setTyped} browser={browser} swatches={swatches[look] ?? []} count={count}
          onMore={(next) => { setLook(next); trackLook(next, "done"); window.history.back(); }}
        />
      ) : steps[step]()}
      <p className="ny-said" role="status">{opening ? COPY.photo.opening : ""}</p>
    </div>
  );
}
