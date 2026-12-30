import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton } from "@/components/brand-a/copy-button";
import { CONNECT_PATH } from "@/components/kit/paths";
import { trackFail, trackSave, trackShare } from "@/lib/newyear/analytics";
import { outsideOf, savesByFile, type Browser } from "@/lib/newyear/browser";
import { drawPoster, newCanvas, type Drawing, type Picture } from "@/lib/newyear/draw";
import { LOOK_NAMES, LOOKS, type Look } from "@/lib/newyear/looks";
import { jpegOf } from "@/lib/newyear/photo";
import { HEIGHT, WIDTH } from "@/lib/newyear/poster";
import { SHOWS_NAMES, wordsOf, type Typed, type Words } from "@/lib/newyear/words";
import { ADDRESS, COPY } from "./copy";
import { Window } from "./window";
import { WordsForm } from "./words-form";

/** While somebody types, the poster waits for a pause this long. */
const PAUSE_MS = 120;
/** After this the wait is longer than was said. */
const SLOW_MS = 15_000;

/** `words`, `picture`: what it was made of. A browser may take a second over the file, and by then the visitor has typed on. */
interface Finished { file: File; url: string; words: Words; picture: Picture }

/** Draws the poster whenever something of it changes; with the picture there, also makes the file, so that a press on Share finds it ready. */
function usePoster(look: Look, typed: Typed, picture: Picture | null, inApp: boolean) {
  const canvas = useRef<HTMLCanvasElement>(null), drawn = useRef(false);
  const [state, setState] = useState<{ drawing?: Drawing; finished?: Finished; broken?: boolean }>({}), [again, setAgain] = useState(0);
  const words = useMemo(() => wordsOf(look, typed), [look, typed]);
  useEffect(() => {
    let stale = false;
    const later = setTimeout(async () => {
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
        if (stale) return;
        trackFail("type", look);
        setState((before) => ({ ...before, broken: true }));
      }
    }, drawn.current ? PAUSE_MS : 0);
    return () => { stale = true; clearTimeout(later); };
  }, [look, words, picture, inApp, again]);
  const made = state.finished, finished = made?.words === words && made.picture === picture ? made : undefined, url = made?.url;
  const latest = useRef(finished);
  useEffect(() => { latest.current = finished; });
  /** The file of what is on the screen now. It is there already unless the words changed a moment ago. */
  const finish = async () => {
    for (let tries = 0; !latest.current && tries < 80; tries++) await new Promise((resolve) => setTimeout(resolve, 50));
    return latest.current;
  };
  useEffect(() => () => { if (url?.startsWith("blob:")) URL.revokeObjectURL(url); }, [url]);
  return { canvas, words, drawing: state.drawing, broken: state.broken, finished, finish, retry: () => { setState({}); setAgain((n) => n + 1); } };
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
export function PosterStep({ look, picture, typed, onTyped, browser, swatches, count, onMore }: {
  look: Look;
  /** Null while it is being painted. */
  picture: Picture | null;
  typed: Typed;
  onTyped: (typed: Typed) => void;
  browser: Browser;
  swatches: readonly string[];
  count: number;
  onMore: (look: Look) => void;
}) {
  const { canvas, words, drawing, finished, finish, broken, retry } = usePoster(look, typed, picture, Boolean(browser.app));
  const done = Boolean(picture), t = COPY.done, name = LOOK_NAMES[look].name;
  const [slow, setSlow] = useState(false), [keeping, setKeeping] = useState(false), [saved, setSaved] = useState(false);
  useEffect(() => {
    if (done) return;
    const late = setTimeout(() => setSlow(true), SLOW_MS);
    return () => { clearTimeout(late); setSlow(false); };
  }, [done]);

  const save = async () => {
    const finished = await finish();
    if (!finished) return;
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
  const share = async () => {
    const finished = await finish();
    if (!finished) return;
    const what = { files: [finished.file] };
    if (!navigator.canShare?.(what)) return save();
    try {
      await navigator.share(what);
      trackShare(look);
    } catch (error) {
      // Closing the sheet is an answer too; anything else means that this browser cannot.
      if ((error as Error)?.name !== "AbortError") setKeeping(true);
    }
  };
  const [before, ask, after] = COPY.making.catalog(count, name);
  const outside = outsideOf(browser, ADDRESS), alt = t.alt(name, words.greeting.big.replace("\n", " "));
  return (
    <section className="ny-two ny-make" data-done={done || undefined}>
      <h1 tabIndex={-1} className="ny-hidden">{done ? t.title : COPY.making.title}</h1>
      <div className="ny-poster">
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} role="img" aria-label={alt} aria-hidden={Boolean(done && finished)} />
        {/* A real picture, so that a long press or a right click offers to keep it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {done && finished ? <img src={finished.url} alt={alt} width={WIDTH} height={HEIGHT} /> : null}
        {done || broken ? null : <p className="ny-status"><i aria-hidden />{slow ? COPY.making.slow : COPY.making.status}</p>}
        {broken ? <div className="ny-broken" role="alert"><p>{t.type}</p><button type="button" className="ny-link" onClick={retry}>{t.again}</button></div> : null}
      </div>
      <div className="ny-side">
        <WordsForm look={look} typed={typed} onTyped={onTyped} done={done} drawing={drawing} label={!done ? COPY.making.greeting : SHOWS_NAMES.includes(look) ? t.greetingNames : t.greeting} />
        {!done && swatches.length ? (
          <div className="ny-card">
            <h2>{COPY.making.values(name)}</h2>
            <ul className="ny-values">{swatches.map((hex) => <li key={hex}><i style={{ background: hex }} />{hex}</li>)}</ul>
            <p>{before}<span>{ask}</span>{after}</p>
          </div>
        ) : null}
        {done ? (
          <>
            <div className="ny-more">
              <p className="ny-label" id="ny-more">{t.more}</p>
              <div className="ny-mini" role="group" aria-labelledby="ny-more">
                {LOOKS.filter((one) => one !== look).map((one) => (
                  <button key={one} type="button" onClick={() => onMore(one)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/newyear/${one}-small.webp`} alt={LOOK_NAMES[one].name} width={180} height={225} />
                  </button>
                ))}
              </div>
              <CopyButton text={ADDRESS} labels={t.copy} className="ny-link" />
            </div>
            <div className="ny-bar">
              <div className="ny-acts">
                <button type="button" className="ny-btn" onClick={share}>{t.share}</button>
                <button type="button" className="ny-btn ny-btn-quiet" onClick={save}><span aria-live="polite">{saved ? t.saved : t.save}</span></button>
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
