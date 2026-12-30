import { useEffect, useState } from "react";
import type { Trouble } from "@/lib/newyear/ask";
import type { Photo } from "@/lib/newyear/photo";
import type { Act } from "@/lib/newyear/studio";
import { COPY, inSeconds, troubleWords } from "./copy";

/** Short waits are counted down on the button; a longer one is said in the text. */
const COUNTED = 60;

export function TroubleStep({ trouble, photo, opening, onAct }: { trouble: Trouble; photo: Photo | null; opening: boolean; onAct: (act: Act) => void }) {
  const [{ title, text, actions }] = useState(() => troubleWords(trouble));
  const [left, setLeft] = useState(trouble.wait && trouble.wait <= COUNTED ? trouble.wait : 0);
  useEffect(() => {
    if (!left) return;
    const second = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(second);
  }, [left]);
  // The photo itself was the trouble: show it.
  const own = trouble.code === "refused" && photo;
  return (
    <section className="ny-trouble">
      {own ? <canvas ref={(canvas) => {
        if (!canvas) return;
        canvas.width = own.canvas.width;
        canvas.height = own.canvas.height;
        canvas.getContext("2d")!.drawImage(own.canvas, 0, 0);
      }} aria-hidden /> : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src="/newyear/baemin.webp" alt="" width={480} height={600} />
      )}
      <h1 tabIndex={-1}>{title[0]} <br />{title[1]}</h1>
      <p>{text}</p>
      <div className="ny-bar">
        {actions.map(({ label, act }, i) => {
          const waits = act === "again" && left > 0;
          return <button key={act} type="button" className={i ? "ny-btn ny-btn-quiet" : "ny-btn"} disabled={waits || opening} onClick={() => onAct(act)}>{opening && act === "photo" ? COPY.photo.opening : waits ? inSeconds(left) : label}</button>;
        })}
      </div>
    </section>
  );
}
