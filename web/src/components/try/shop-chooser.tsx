"use client";

import { Fragment } from "react";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import { usePick } from "@/components/kit/use-pick";
import type { ShopLines } from "./runs";

export interface ShopChoice extends ShopLines {
  id: string;
  name: string;
  kind: string;
  sentence: string;
  ground: string;
  picture: string;
  small: string;
  alt: string;
}

/** One prompt and what came of it; choosing another shop changes both. The first is in the page before any script runs. */
export function ShopChooser({ shops, hint, names, copy }: {
  shops: readonly ShopChoice[];
  hint: readonly [string, string];
  names: string;
  copy: CopyLabels;
}) {
  const { at, group, option } = usePick(shops.length, 0);
  const { id, sentence, ground, picture, small, alt, paragraphs, common } = shops[at];
  return (
    <div className="kit-panel try-swap">
      <div className="kit-card try-say">
        <small><mark>{hint[0]}</mark>{hint[1]}</small>
        <div className="try-s" aria-live="polite">
          {paragraphs.map((lines, pi) => (
            <p key={pi}>
              {lines.map((parts, li) => (
                <Fragment key={li}>
                  {li > 0 ? <br /> : null}
                  {parts.map((part, i) => (part.mark ? <mark key={i}>{part.text}</mark> : <Fragment key={i}>{part.text}</Fragment>))}
                </Fragment>
              ))}
            </p>
          ))}
          <p className="try-same">{common}</p>
        </div>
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
            <small>{shop.kind}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
