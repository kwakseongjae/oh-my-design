"use client";

import { Fragment } from "react";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import { usePick } from "@/components/kit/use-pick";
import type { Lines } from "./runs";

interface Step extends Lines { sentence: string; picture: string; alt: string }
export interface ShopChoice {
  id: string;
  name: string;
  kind: string;
  ground: string;
  small: string;
  tile?: string;
  photo: Step & { size: readonly [width: number, height: number] };
  page: Step;
}
export interface StepWords { title: string; copy: string; after: string }

function Say({ n, step, words, hint, said }: { n: number; step: Step; words: StepWords; hint: readonly [string, string]; said: Omit<CopyLabels, "copy"> }) {
  return (
    <div className="kit-card try-say" data-step={n}>
      <h2 className="try-step"><i>{n}</i>{words.title}</h2>
      <small><mark>{hint[0]}</mark>{hint[1]}</small>
      <div className="try-s" aria-live="polite">
        {step.paragraphs.map((lines, pi) => (
          <p key={pi}>
            {lines.map((parts, li) => (
              <Fragment key={li}>
                {li > 0 ? <br /> : null}
                {parts.map((part, i) => (part.mark ? <mark key={i}>{part.text}</mark> : <Fragment key={i}>{part.text}</Fragment>))}
              </Fragment>
            ))}
          </p>
        ))}
        <p className="try-same">{step.rest}</p>
      </div>
      <CopyButton key={step.sentence} text={step.sentence} labels={{ copy: words.copy, ...said }} icon className="kit-pill kit-pill-primary" />
      <small className="try-after">{words.after}</small>
    </div>
  );
}

/** A photo to ask for, then the page to ask for with it, each beside what came of it. Another shop changes all four. The
 *  first is in the page before any script runs. */
export function ShopChooser({ shops, steps, hint, names, said }: {
  shops: readonly ShopChoice[];
  steps: Record<"photo" | "page", StepWords>;
  hint: readonly [string, string];
  names: string;
  said: Omit<CopyLabels, "copy">;
}) {
  const { at, group, option } = usePick(shops.length, 0);
  const { id, ground, small, photo, page } = shops[at];
  return (
    <div className="kit-panel try-swap">
      <Say n={1} step={photo} words={steps.photo} hint={hint} said={said} />
      <div className="kit-card try-got" style={{ background: ground }}>
        <img key={id} src={photo.picture} alt={photo.alt} width={photo.size[0]} height={photo.size[1]} fetchPriority="high" />
      </div>
      <Say n={2} step={page} words={steps.page} hint={hint} said={said} />
      <div className="kit-card try-show" style={{ background: ground }}>
        {/* The small one, already loaded for the row of names, stands in until the picture is there. */}
        <img key={id} src={page.picture} alt={page.alt} width={390} height={844} fetchPriority="high" style={{ backgroundImage: `url(${small})` }} />
      </div>
      <div className="kit-all try-names" {...group} aria-label={names}>
        {shops.map((shop, i) => (
          <button key={shop.id} className="kit-card kit-pick" {...option(i)}>
            <span style={{ backgroundImage: `url(${shop.small})`, backgroundPositionY: shop.tile }} />
            <b>{shop.name}</b>
            <small>{shop.kind}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
