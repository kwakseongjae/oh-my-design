"use client";

import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import type { Handover } from "@/data/agents";

/** The one button that gives an agent what it needs: it copies a text, or opens the agent's own page already filled in. */
export function HandoverButton({ give, said, onGiven }: { give: Handover; said: Omit<CopyLabels, "copy">; onGiven: (give: Handover) => void }) {
  if (give.href) {
    return <a className="kit-pill kit-pill-primary" href={give.href} target="_blank" rel="noopener noreferrer" onClick={() => onGiven(give)}>{give.label}</a>;
  }
  return <CopyButton key={give.agent} text={give.text!} labels={{ copy: give.label, ...said }} className="kit-pill kit-pill-primary" onCopied={() => onGiven(give)} />;
}
