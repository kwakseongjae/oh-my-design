import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CopyButton } from "@/components/brand-a/copy-button";
import { CONNECT_PATH } from "@/components/kit/paths";
import { trackFail, trackSave, trackShare } from "@/lib/newyear/analytics";
import { outsideOf, savesByFile, type Browser } from "@/lib/newyear/browser";
import { drawPoster, newCanvas, type Drawing, type Picture } from "@/lib/newyear/draw";
import { LOOK_NAMES, rowsFor, type Look } from "@/lib/newyear/looks";
import { jpegOf } from "@/lib/newyear/photo";
import { HEIGHT, WIDTH } from "@/lib/newyear/poster";
import { SHOWS_NAMES, wordsOf, type Typed, type Words } from "@/lib/newyear/words";
import { ADDRESS, COPY } from "./copy";
import { Window } from "./window";
import { WordsForm } from "./words-form";

/** While somebody types, the poster waits for a pause this long. */
const PAUSE_MS = 120;
const LOOK_AGAIN_MS = 50;
/** The letters and the file have come by then, or it is said that they have not. */
const READY_MS = 20_000;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** `words`, `picture`: what it was made of. A browser may take a second over the file, and by then the visitor has typed on. */
interface Finished { file: File; url: string; words: Words; picture: Picture }

/** Draws the poster whenever something of it changes; with the picture there, also makes the file, so that a press on Share finds it ready. */
function usePoster(look: Look, typed: Typed, picture: Picture | null, inApp: boolean) {
  const canvas = useRef<HTMLCanvasElement>(null), drawn = useRef(false);
  const [state, setState] = useState<{ drawing?: Drawing; finished?: Finished; broken?: boolean }>({}), [again, setAgain] = useState(0);
  const words = useMemo(() => wordsOf(look, typed), [look, typed]);
  useEffect(() => {
    let stale = false, late: ReturnType<typeof setTimeout> | undefined;
    const giveUp = () => {
      if (stale) return;
      stale = true;
      trackFail("undrawn", look);
      setState((before) => ({ ...before, broken: true }));
    };
    const later = setTimeout(async () => {
      if (picture) late = setTimeout(giveUp, READY_MS);
      try {
        const under = picture ?? await blurOf(look).catch(() => null);
        if (stale || !canvas.current) return;
        const drawing = await drawPoster(canvas.current, look, words, under, () => stale);
        if (!drawing) return;
        drawn.current = true;
        if (!picture) return setState({ drawing });
        const file = new File([await jpegOf(canvas.current, 0.92)], "oh-my-design-2027.jpg", { type: "image/jpeg" });
        // An app's own browser can keep a picture only when its address holds the picture itself.
        const url = inApp ? await dataUrlOf(file) : URL.createObjectURL(file);
        if (!stale) setState({ drawing, finished: { file, url, words, picture } });
        else if (!inApp) URL.revokeObjectURL(url);
      } catch {
        giveUp();
      } finally {
        clearTimeout(late);
      }
    }, drawn.current ? PAUSE_MS : 0);
    return () => { stale = true; clearTimeout(later); clearTimeout(late); };
  }, [look, words, picture, inApp, again]);
  const made = state.finished, finished = made?.words === words && made.picture === picture ? made : undefined, url = made?.url;
  const retry = () => { setState({}); setAgain((n) => n + 1); };
  const now = useRef<{ finished?: Finished; broken?: boolean } | null>(null);
  useEffect(() => { now.current = { finished, broken: state.broken }; });
  useEffect(() => () => { now.current = null; }, []);
  /** The file of what is on the screen, once it is there. Nothing when it could not be made, which the page then says, or when the visitor has gone on. */
  const finish = async () => {
    if (now.current?.broken) { retry(); await wait(LOOK_AGAIN_MS); }
    while (now.current && !now.current.finished && !now.current.broken) await wait(LOOK_AGAIN_MS);
    return now.current?.finished;
  };
  useEffect(() => () => { if (url?.startsWith("blob:")) URL.revokeObjectURL(url); }, [url]);
  return { canvas, words, drawing: state.drawing, broken: state.broken, finished, finish, retry };
}

const dataUrlOf = (file: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});

const blurs = new Map<Look, Promise<Picture | null>>();
/** The look's own sample, out of focus, where the picture will be. */
function blurOf(look: Look): Promise<Picture | null> {
  if (look === "baemin") return Promise.resolve(null);
  const known = blurs.get(look);
  if (known) return known;
  const image = new Image();
  image.src = `/newyear/${look}-blur.jpg`;
  const coming = image.decode().then(() => {
    const [canvas, context] = newCanvas(image.naturalWidth, image.naturalHeight);
    context.drawImage(image, 0, 0);
    return canvas;
  });
  blurs.set(look, coming);
  coming.catch(() => blurs.delete(look));
  return coming;
}

/** The poster, from the moment it is asked for: first its words over a blur, then the picture, then what can be done with it. */
export function PosterStep({ poster: { look, picture }, slow, over, typed, onTyped, browser, swatches, count, onMore }: {
  /** The look and its own picture, which is null while it is being painted. */
  poster: { look: Look; picture: Picture | null };
  /** It takes longer than was said. */
  slow: boolean;
  over: boolean;
  typed: Typed;
  onTyped: (typed: Typed) => void;
  browser: Browser;
  swatches: readonly string[];
  count: number;
  onMore: (look: Look) => void;
}) {
  const { canvas, words, drawing, finished, finish, broken, retry } = usePoster(look, typed, picture, Boolean(browser.app));
  const done = Boolean(picture), t = COPY.done, name = LOOK_NAMES[look].name;
  /** Who is in a field when the picture comes keeps the arrangement they write in: the finished one would move the field. */
  const [writing, setWriting] = useState(false), [before, setBefore] = useState(done), [still, setStill] = useState(false);
  if (before !== done) {
    setBefore(done);
    setStill(done && writing);
  }
  const arranged = done && !still;
  /** On a wide screen the column stands in the middle, and the finished poster's is taller: for that writer it stays where it stood. */
  const column = useRef<HTMLDivElement>(null), stood = useRef(0);
  useLayoutEffect(() => {
    const { style, offsetTop } = column.current!;
    if (!still) {
      style.top = "";
      stood.current = offsetTop;
    } else if (!style.top) style.top = `${stood.current - offsetTop}px`;
  });
  const [keeping, setKeeping] = useState(false), [saved, setSaved] = useState(false);
  /** The button that waits for the file. */
  const [waiting, setWaiting] = useState<"share" | "save" | null>(null);

  const save = (finished: Finished) => {
    if (!savesByFile(browser)) {
      trackSave(look, "press");
      return setKeeping(true);
    }
    const link = document.createElement("a");
    link.href = finished.url;
    link.download = finished.file.name;
    link.click();
    trackSave(look, "file");
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };
  const share = async (finished: Finished) => {
    const what = { files: [finished.file] };
    if (!navigator.canShare?.(what)) return save(finished);
    try {
      await navigator.share(what);
      trackShare(look);
    } catch (error) {
      // Closing the sheet is an answer too; anything else means that this browser cannot.
      if ((error as Error)?.name !== "AbortError") setKeeping(true);
    }
  };
  const hand = async (way: "share" | "save") => {
    let file = finished;
    if (!file) {
      setWaiting(way);
      file = await finish();
      setWaiting(null);
    }
    if (file) await (way === "share" ? share : save)(file);
  };
  const others = rowsFor(over).flatMap(({ looks }) => looks).filter((one) => one !== look);
  const [first, ask, last] = COPY.making.catalog(count, name);
  const outside = outsideOf(browser, ADDRESS), alt = t.alt(name, words.greeting.big.replace("\n", " "));
  return (
    <section className="ny-two ny-make" data-done={arranged || undefined}>
      <h1 tabIndex={-1} className="ny-hidden">{done ? t.title : COPY.making.title}</h1>
      <div className="ny-poster">
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} role="img" aria-label={alt} aria-hidden={Boolean(done && finished)} />
        {/* A real picture, so that a long press or a right click offers to keep it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {done && finished ? <img src={finished.url} alt={alt} width={WIDTH} height={HEIGHT} /> : null}
        {done || broken ? null : <p className="ny-status"><i aria-hidden />{slow ? COPY.making.slow : COPY.making.status}</p>}
        {broken ? <div className="ny-broken" role="alert"><p>{t.broken}</p><button type="button" className="ny-link" onClick={retry}>{t.again}</button></div> : null}
      </div>
      <div ref={column} className="ny-side" onFocus={({ target }) => setWriting(target instanceof HTMLInputElement)} onBlur={() => setWriting(false)}>
        <WordsForm look={look} typed={typed} onTyped={onTyped} done={done} together={arranged} drawing={drawing} label={!done ? COPY.making.greeting : arranged && SHOWS_NAMES.includes(look) ? t.greetingNames : t.greeting} />
        {!done && swatches.length ? (
          <div className="ny-card">
            <h2>{COPY.making.values(name)}</h2>
            <ul className="ny-values">{swatches.map((hex) => <li key={hex}><i style={{ background: hex }} />{hex}</li>)}</ul>
            <p>{first}<span>{ask}</span>{last}</p>
          </div>
        ) : null}
        {done ? (
          <>
            <div className="ny-more">
              {others.length ? (
                <>
                  <p className="ny-label" id="ny-more">{t.more}</p>
                  <div className="ny-mini" role="group" aria-labelledby="ny-more">
                    {others.map((one) => (
                      <button key={one} type="button" onClick={() => onMore(one)}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/newyear/${one}-small.webp`} alt={LOOK_NAMES[one].name} width={180} height={225} />
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
              <CopyButton text={ADDRESS} labels={t.copy} className="ny-link" />
            </div>
            <div className="ny-bar">
              <div className="ny-acts">
                {(["share", "save"] as const).map((way) => {
                  const busy = waiting === way, told = busy ? t.preparing : way === "save" && saved ? t.saved : null;
                  return <button key={way} type="button" className={way === "share" ? "ny-btn" : "ny-btn ny-btn-quiet"} aria-disabled={waiting !== null} onClick={() => { if (!waiting) void hand(way); }}><span aria-live="polite" data-told={told ? "" : undefined}>{told ?? t[way]}</span></button>;
                })}
              </div>
              <p className="ny-after">{swatches.length || look === "baemin" ? t.site : t.siteOther} <a href={CONNECT_PATH.ko} target="_blank" rel="noopener" className="ny-link">{t.connect}</a></p>
            </div>
          </>
        ) : null}
      </div>
      {keeping && finished ? (
        <Window label={COPY.keep.title} close={COPY.keep.close} onClose={() => setKeeping(false)}>
          <h2>{COPY.keep.title}</h2>
          <p>{COPY.keep.text}{browser.app ? ` ${COPY.keep.app}` : ""}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ny-keep" src={finished.url} alt={alt} width={WIDTH} height={HEIGHT} />
          {outside ? <a className="ny-btn ny-btn-quiet" href={outside}>{COPY.keep.outside}</a> : null}
        </Window>
      ) : null}
    </section>
  );
}
