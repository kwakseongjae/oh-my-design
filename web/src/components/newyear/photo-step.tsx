import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePick } from "@/components/kit/use-pick";
import { agreed, type Consent } from "@/lib/newyear/ask";
import { LOOK_NAMES, rowsFor, type Look } from "@/lib/newyear/looks";
import type { Photo } from "@/lib/newyear/photo";
import { SHOWS_NAMES } from "@/lib/newyear/words";
import { COPY, NOTICE_PATH } from "./copy";
import { Window } from "./window";

export function PhotoStep({ photo, opening, over, left, look, consent, notice, onLook, onConsent, onChange, onMake }: {
  photo: Photo;
  opening: boolean;
  over: boolean;
  /** A photo of this visit has already gone out. */
  left: boolean;
  look: Look;
  consent: Consent;
  notice: ReactNode;
  onLook: (look: Look) => void;
  onConsent: (consent: Consent) => void;
  onChange: () => void;
  onMake: () => void;
}) {
  const t = COPY.photo, atHome = look === "baemin", ready = atHome || agreed(consent);
  const picture = useRef<HTMLImageElement>(null), boxes = useRef<HTMLDivElement>(null);
  const [reading, setReading] = useState(false), [missed, setMissed] = useState(false);
  const rows = rowsFor(over), offered = rows.flatMap(({ looks }) => looks);
  const { group, option } = usePick(offered.length, 0, (at) => onLook(offered[at]), offered.indexOf(look));
  useEffect(() => {
    const url = URL.createObjectURL(photo.jpeg);
    if (picture.current) picture.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const make = () => {
    if (ready) return onMake();
    setMissed(true);
    boxes.current?.querySelector<HTMLInputElement>("input:not(:checked)")?.focus();
  };
  return (
    <section className="ny-two ny-choose">
      <h1 tabIndex={-1} className="ny-hidden">{t.title}</h1>
      <div className="ny-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={picture} alt={t.alt} width={photo.canvas.width} height={photo.canvas.height} />
        <button type="button" disabled={opening} onClick={onChange}>{opening ? t.opening : t.change}</button>
      </div>
      <div className="ny-side">
        <div {...group} aria-label={t.looks}>
          {rows.map(({ title, looks }) => (
            <div key={title} role="group" aria-label={title}>
              <p className="ny-label" aria-hidden>{title}</p>
              <div className="ny-thumbs">
                {looks.map((one) => (
                  <button key={one} {...option(offered.indexOf(one))}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/newyear/${one}-small.webp`} alt="" width={180} height={225} />
                    {LOOK_NAMES[one].short}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {atHome ? (
          <div className="ny-card ny-home">{left ? null : <h2>{t.home[0]}</h2>}<p>{t.home[1]}</p></div>
        ) : (
          <div ref={boxes} className="ny-checks">
            {(["people", "abroad"] as const).map((which) => (
              <label key={which}>
                <input type="checkbox" checked={consent[which]} aria-invalid={missed && !consent[which]} onChange={(event) => onConsent({ ...consent, [which]: event.target.checked })} />
                <span>{t[which]}</span>
              </label>
            ))}
            <a href={NOTICE_PATH} className="ny-link" onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey) return;
              event.preventDefault();
              setReading(true);
            }}>{t.more}</a>
          </div>
        )}
        <div className="ny-bar">
          <button type="button" className="ny-btn" aria-disabled={!ready} disabled={opening} onClick={make}>{t.make}</button>
          <p className="ny-fine" role="status">{missed && !ready ? t.unticked : SHOWS_NAMES.includes(look) ? t.next : t.nextNoNames}</p>
        </div>
      </div>
      {reading ? <Window onClose={() => setReading(false)} close={COPY.notice.close} label={COPY.notice.title}>{notice}</Window> : null}
    </section>
  );
}
