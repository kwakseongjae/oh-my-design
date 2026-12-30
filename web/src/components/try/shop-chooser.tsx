"use client";

import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import { usePick } from "@/components/kit/use-pick";

export interface ShopChoice { id: string; name: string; sentence: string; ground: string; picture: string; small: string; alt: string }

/** One request and what came of it; choosing another company changes both. The first is in the page before any script runs. */
export function ShopChooser({ shops, label, names, copy }: { shops: readonly ShopChoice[]; label: string; names: string; copy: CopyLabels }) {
  const { at, group, option } = usePick(shops.length, 0);
  const { id, name, sentence, ground, picture, small, alt } = shops[at];
  const [ask, ...rest] = sentence.split("\n\n");
  return (
    <div className="kit-panel try-swap">
      <div className="kit-card try-say">
        <small>{label}</small>
        <p className="try-ask" aria-live="polite"><em>{name}</em>{ask.slice(name.length)}</p>
        {rest.map((part) => <p key={part} className="try-rest">{part}</p>)}
        <CopyButton key={id} text={sentence} labels={copy} icon className="kit-pill kit-pill-primary" />
      </div>
      <div className="kit-card try-show" style={{ background: ground }}>
        {/* The small one, already loaded for the row of names, stands in until the picture is there. */}
        <img key={id} src={picture} alt={alt} width={390} height={844} fetchPriority="high" style={{ backgroundImage: `url(${small})` }} />
      </div>
      <div className="kit-all try-names" {...group} aria-label={names}>
        {shops.map((shop, i) => (
          <button key={shop.id} className="kit-card kit-pick" {...option(i)}>
            <span style={{ backgroundImage: `url(${shop.small})` }} />
            <b>{shop.name}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
