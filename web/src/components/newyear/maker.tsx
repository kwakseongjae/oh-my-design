"use client";

import { initBotId } from "botid/client/core";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { trackFail, trackLook, trackMade, trackOpen } from "@/lib/newyear/analytics";
import { askPainting, askState, atTheDoor } from "@/lib/newyear/ask";
import { BOT_CHECK } from "@/lib/newyear/bot";
import { browserOf, type Browser } from "@/lib/newyear/browser";
import { halftone, pictureFrom, readPhoto } from "@/lib/newyear/photo";
import { createStudio, FIRST_VIEW, type Mark, type Tools, type View } from "@/lib/newyear/studio";
import type { Swatches } from "@/lib/newyear/swatches.server";
import { START, type Typed } from "@/lib/newyear/words";
import { COPY, troubleWords } from "./copy";
import { First } from "./first";
import { PhotoStep } from "./photo-step";
import { PosterStep } from "./poster-step";
import { TroubleStep } from "./trouble-step";

/** After this the wait is longer than was said. */
const SLOW_MS = 15_000;
const CLOCK_MS = 30_000;

let here: Browser | undefined;
const thisBrowser = () => (here ??= browserOf(navigator.userAgent, navigator.maxTouchPoints));
/** On the server, and so in the first paint, it is nobody's. */
const NO_BROWSER: Browser = { app: null, system: "other" };
const never = () => () => {};

const markOf = (state: unknown) => (state as { newyear?: Mark } | null)?.newyear;
/** Next keeps its own things in the entry. */
const withMark = (mark?: Mark) => ({ ...window.history.state, newyear: mark });

const PHOTO_INPUT = "ny-photo";
const TOOLS: Tools = {
  read: readPhoto,
  ask: askPainting,
  open: pictureFrom,
  // After the next paint, which says that it is being made.
  dots: async (photo) => { await new Promise((resolve) => setTimeout(resolve)); return halftone(photo); },
  state: askState,
  choose: () => document.getElementById(PHOTO_INPUT)?.click(),
  mark: (mark) => {
    if (JSON.stringify(markOf(window.history.state)) !== JSON.stringify(mark)) window.history.pushState(withMark(mark), "");
  },
  reload: () => window.location.reload(),
  told: { look: trackLook, made: trackMade, failed: trackFail },
};

/** What a screen reader hears without being moved. */
function said({ opening, step, trouble }: View, slow: boolean): string {
  if (opening) return COPY.photo.opening;
  if (step === "making") return slow ? COPY.making.slow : COPY.making.status;
  if (step === "done") return COPY.done.title;
  return step === "trouble" && trouble ? troubleWords(trouble).title.join(" ") : "";
}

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
  const top = useRef<HTMLDivElement>(null);
  const [studio] = useState(() => createStudio(TOOLS));
  const view = useSyncExternalStore(studio.subscribe, studio.view, () => FIRST_VIEW);
  const browser = useSyncExternalStore(never, thisBrowser, () => NO_BROWSER);
  const [typed, setTyped] = useState<Typed>(START);
  const { step, turned, look, work, opening, poster, trouble, over } = view;

  useEffect(() => {
    trackOpen(thisBrowser().app);
    if (!guarded) {
      guarded = true;
      // In this order: the bot check keeps the fetch it finds.
      window.fetch = atTheDoor(window.fetch);
      if (onVercel) initBotId({ protect: [BOT_CHECK] });
    }
    // After a reload the entry still says where the visitor was, but nothing of it is left.
    if (markOf(window.history.state)) window.history.replaceState(withMark(), "");
    void studio.start();
    const travel = (event: PopStateEvent) => studio.travel(markOf(event.state));
    window.addEventListener("popstate", travel);
    window.addEventListener("pagehide", studio.leave);
    // A page left open notices the end, also after a night asleep.
    const clock = setInterval(studio.watch, CLOCK_MS);
    return () => {
      window.removeEventListener("popstate", travel);
      window.removeEventListener("pagehide", studio.leave);
      clearInterval(clock);
      studio.leave();
    };
  }, [onVercel, studio]);

  /** Every screen somebody is led to starts at its top, and a screen reader hears its name. A picture that comes leads nowhere: whoever is writing a greeting stays where they are. */
  useEffect(() => {
    if (!turned) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    top.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [turned]);

  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (step !== "making") return;
    const late = setTimeout(() => setSlow(true), SLOW_MS);
    return () => { clearTimeout(late); setSlow(false); };
  }, [step, turned]);

  const steps = {
    first: () => <First opening={opening} over={over} browser={browser} onBegin={studio.begin} />,
    photo: () => work && (
      <PhotoStep
        photo={work.photo} opening={opening} over={over} look={look} consent={work.consent} notice={notice}
        onLook={studio.pick} onConsent={studio.tick} onChange={() => studio.act("photo")} onMake={() => studio.make(look)}
      />
    ),
    // Every failure is a new one, with its own words and its own wait.
    trouble: () => trouble && <TroubleStep key={turned} trouble={trouble} photo={work?.photo ?? null} opening={opening} onAct={studio.act} />,
  };
  const shown = step === "done" && poster ? poster : { look, picture: null };
  return (
    <div ref={top} className="ny-steps">
      <input
        id={PHOTO_INPUT} type="file" accept="image/*,.heic,.heif" hidden aria-hidden tabIndex={-1} data-testid="photo"
        onChange={(event) => {
          const file = event.target.files?.[0];
          // The same photo can be chosen again.
          event.target.value = "";
          if (file) void studio.take(file);
        }}
      />
      {step === "making" || step === "done" ? (
        // Its own from painting to done, and nobody else's: another poster starts with an empty canvas, and nothing waits for its file.
        <PosterStep key={`${work?.id} ${shown.look}`} poster={shown} slow={slow} over={over} typed={typed} onTyped={setTyped} browser={browser} swatches={swatches[shown.look] ?? []} count={count} onMore={studio.more} />
      ) : steps[step]()}
      <p className="ny-said" role="status">{said(view, slow)}</p>
    </div>
  );
}
