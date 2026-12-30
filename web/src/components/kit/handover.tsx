"use client";

import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import type { Handover } from "@/data/agents";

/** The one button that gives an agent what it needs: it copies a text, or opens the agent's own page, or its app, already filled in. */
export function HandoverButton({ give, said, onGiven }: { give: Handover; said: Omit<CopyLabels, "copy">; onGiven: (give: Handover) => void }) {
  if (give.href) {
    // An app opens over this page; a new tab would stay empty.
    const page = give.href.startsWith("https:") ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return <a className="kit-pill kit-pill-primary" href={give.href} {...page} onClick={() => onGiven(give)}>{give.label}</a>;
  }
  return <CopyButton key={give.agent} text={give.text!} labels={{ copy: give.label, ...said }} className="kit-pill kit-pill-primary" onCopied={() => onGiven(give)} />;
}
