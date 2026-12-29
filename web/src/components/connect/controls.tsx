"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import { HandoverButton } from "@/components/kit/handover";
import { usePick, watchHash } from "@/components/kit/use-pick";
import type { Handover } from "@/data/agents";
import { event } from "@/lib/gtag";

/** The connect page's events (web/docs/funnel-analytics.md). `any`: the address in the first screen, for no one agent. */
export function CopyAddress({ address, labels }: { address: string; labels: CopyLabels }) {
  return <CopyButton text={address} labels={labels} icon className="kit-pill kit-pill-primary" onCopied={() => event("conn_copy", { agent: "any", what: "address" })} />;
}

export interface Choice {
  give: Handover;
  name: string;
  way: string;
  /** The mark on the card, and the one beside the steps. */
  picture: ReactNode;
  tile: ReactNode;
  /** The steps somebody took, or what to paste and that nobody here has. */
  how: ReactNode;
}

/** Every agent as a cell to pick, and under them the one picked. All of them are in the page; one is shown. */
export function AgentChooser({ choices, start, label, said }: { choices: readonly Choice[]; start: number; label: string; said: Omit<CopyLabels, "copy"> }) {
  const shown = useRef<HTMLDivElement>(null);
  const { at, setAt, group, option } = usePick(choices.length, start, (index, by) => {
    window.history.replaceState(window.history.state, "", `#${choices[index].give.agent}`);
    // On a phone the answer is below the fold of the cells: bring it in. The arrow keys leave the page where it is.
    if (by === "press") requestAnimationFrame(() => shown.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  });
  useEffect(() => watchHash((hash) => {
    const named = choices.findIndex((c) => c.give.agent === hash);
    setAt(named >= 0 ? named : start);
  }), [choices, setAt, start]);
  return (
    <>
      <div className="kit-panel kit-agent-cells" {...group} aria-label={label}>
        {choices.map((c, i) => (
          <button key={c.give.agent} id={c.give.agent} className="kit-card kit-pick kit-agent-cell" {...option(i)}>
            <b>{c.name}</b>
            <small>{c.way}</small>
            {c.picture}
          </button>
        ))}
      </div>
      <div ref={shown} className="cn-shown" aria-live="polite">
        {choices.map((c, i) => (
          <div key={c.give.agent} className="kit-panel cn-how" hidden={i !== at}>
            <div className="kit-card">
              {c.tile}
              <h2>{c.name}</h2>
              <HandoverButton give={c.give} said={said} onGiven={({ agent, what }) => event(what === "link" ? "conn_open" : "conn_copy", what === "link" ? { agent } : { agent, what })} />
            </div>
            <div className="kit-card">{c.how}</div>
          </div>
        ))}
      </div>
    </>
  );
}
