import { ADDRESS, COPY } from "./copy";
import { CopyButton } from "@/components/brand-a/copy-button";
import { outsideOf, type Browser } from "@/lib/newyear/browser";
import { LOOK_NAMES, rowsFor, type Look } from "@/lib/newyear/looks";

/** In an app's own browser saving may fail, and leaving it later would lose the poster: so it is said before anything is made. */
function InApp({ browser }: { browser: Browser }) {
  if (!browser.app) return null;
  const outside = outsideOf(browser, ADDRESS);
  return (
    <p className="ny-inapp">
      {COPY.inApp.text(browser.app)}{" "}
      {outside ? <a href={outside}>{COPY.inApp.open}</a> : null}
      <CopyButton text={ADDRESS} labels={COPY.done.copy} className="ny-link" />
    </p>
  );
}

export function First({ opening, over, browser, onBegin }: { opening: boolean; over: boolean; browser: Browser; onBegin: (look: Look, picked: boolean) => void }) {
  const t = COPY.first;
  return (
    <section className="ny-first">
      <div className="ny-say">
        <h1 tabIndex={-1}>{t.title[0]} <br />{t.title[1]}</h1>
        <p>{t.sub}</p>
      </div>
      {over ? <p className="ny-inapp">{t.over}</p> : null}
      <InApp browser={browser} />
      <div className="ny-rows">
        {rowsFor(over).map(({ title, looks }, row) => (
          <section key={title}>
            <h2>{title}</h2>
            <div className="ny-row">
              {looks.map((look, i) => (
                <button key={look} type="button" disabled={opening} onClick={() => onBegin(look, true)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/newyear/${look}.webp`} alt="" width={480} height={600} loading={i < 3 ? "eager" : "lazy"} fetchPriority={row === 0 && i === 0 ? "high" : undefined} />
                  <b>{LOOK_NAMES[look].name}</b>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="ny-foot">
        <button type="button" className="ny-btn" disabled={opening} onClick={() => onBegin(over ? "baemin" : "toss", false)}>{opening ? COPY.photo.opening : t.start}</button>
        <p className="ny-fine">{t.fine}</p>
      </div>
    </section>
  );
}
