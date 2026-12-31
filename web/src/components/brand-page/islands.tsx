"use client";

/** The small parts of the brand page that need the browser. Everything else on it is rendered once, on the server. */
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import { HandoverButton } from "@/components/kit/handover";
import { Icon } from "@/components/kit/icons";
import { trackLogoDownload } from "@/components/kit/analytics";
import { useSvgCopy } from "@/components/kit/svg-copy";
import { usePick } from "@/components/kit/use-pick";
import type { Handover } from "@/data/agents";
import { copyText } from "@/lib/clipboard";
import { trackDetailView, trackExternalClick } from "@/lib/design-systems/analytics";
import { opensAt, standsAt, thingsIn } from "@/lib/brand-page/opens";
import type { StripColor } from "@/lib/brand-page/page.server";
import { trackAgentCopy, trackAgentPick, trackAskCopy, trackPartCopy } from "./analytics";

/** Counts the visit once. */
export function PageStart({ reference }: { reference: string }) {
  useEffect(() => trackDetailView({ reference, referrer: document.referrer }), [reference]);
  return null;
}

/** On a phone the colours stand in rows: how many fit one, and which cells are the corners of the block. */
function phoneRows(n: number) {
  const across = n <= 5 ? n : n === 6 ? 3 : n <= 8 ? 4 : 5, first = n === 7 || n === 9 ? 2 : 1;
  const rows = Math.ceil((n + first - 1) / across);
  const at = (i: number) => (i === 0 ? 0 : i + first - 1);
  return { across, first, corner: (i: number) => [at(i) === 0 && "tl", (i === 0 ? first : at(i) + 1) === across && "tr", at(i) === across * (rows - 1) && "bl", at(i) === across * rows - 1 && "br"].filter(Boolean).join(" ") };
}

/** The colours side by side, one object; its name appears while a colour is near, and a press copies the value. */
export function ColorStrip({ colors, copied }: { colors: readonly (StripColor & { copy: string })[]; copied: string }) {
  const [done, setDone] = useState<string | null>(null);
  const rows = phoneRows(colors.length);
  return (
    <div className="bp-strip" style={{ "--across": rows.across, "--first": rows.first } as CSSProperties}>
      {colors.map((c, i) => (
        <button
          key={c.name}
          type="button"
          style={{ background: c.hex, color: c.on }}
          data-corner={rows.corner(i) || undefined}
          aria-label={c.copy}
          onClick={async (event) => {
            if (!(await copyText(c.hex, { restoreTarget: event.currentTarget }))) return;
            setDone(c.name);
            setTimeout(() => setDone((name) => (name === c.name ? null : name)), 1400);
          }}
        >
          <b>{c.label ?? c.name}</b>
          <span aria-live="polite">{done === c.name ? copied : c.hex}</span>
        </button>
      ))}
    </div>
  );
}

/** The ground a wide part stands on. On a phone it is moved with a finger; it opens where there is something to see, once, and stays where it is moved to. */
export function WideStage(props: ComponentProps<"div">) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current, part = el?.querySelector<HTMLElement>("[inert] > *"), phone = matchMedia("(max-width:760px)");
    if (!el || !part) return;
    let left: number | undefined;
    const wide = () => phone.matches && el.scrollWidth > el.clientWidth + 1, moved = () => { if (wide()) left = el.scrollLeft; }, open = () => {
      if (wide()) left = el.scrollLeft = standsAt(left, el.scrollLeft, () => opensAt(thingsIn(el, part), part.getBoundingClientRect().width));
    };
    open();
    phone.addEventListener("change", open);
    el.addEventListener("scroll", moved, { passive: true });
    return () => { phone.removeEventListener("change", open); el.removeEventListener("scroll", moved); };
  }, []);
  return <div ref={stage} data-wide {...props} />;
}

/** Appears once the first screen is gone, with the same two actions. Until then nothing in it can be reached. */
export function FollowBar({ label, children }: { label: string; children: ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const look = () => setOn(scrollY > 520);
    look();
    addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, []);
  return <div className="bp-bar" role="group" aria-label={label} data-on={on || undefined} inert={!on}>{children}</div>;
}

/** All the agents in a row, each with its name; under them the button of the one picked, and what to do with it (owner, 2026-12-30). */
export function ConnectPanel({ reference, agents, start, label, said }: {
  reference: string;
  agents: readonly { give: Handover; name: string; tile: ReactNode; steps: ReactNode }[];
  start: number;
  label: string;
  said: Omit<CopyLabels, "copy">;
}) {
  const { at, group, option } = usePick(agents.length, start, (i) => trackAgentPick({ reference, agent: agents[i].give.agent }));
  return (
    <div className="kit-card bp-connect">
      <div className="bp-agents" {...group} aria-label={label}>
        {agents.map((a, i) => <button key={a.give.agent} className="kit-pick" {...option(i)}>{a.tile}<span>{a.name}</span></button>)}
      </div>
      <HandoverButton give={agents[at].give} said={said} onGiven={({ agent, what }) => trackAgentCopy({ reference, agent, what })} />
      <div className="bp-how" aria-live="polite">{agents[at].steps}</div>
    </div>
  );
}

export function OfficialLink({ reference, href, children }: { reference: string; href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackExternalClick(reference)}>{children}</a>;
}

export function AskCopy({ reference, kind, text, labels }: { reference: string; kind: string; text: string; labels: CopyLabels }) {
  return <CopyButton text={text} labels={labels} className="kit-pill kit-pill-small" onCopied={() => trackAskCopy({ reference, kind })} />;
}

export function CodeCopy({ text, labels }: { text: string; labels: CopyLabels }) {
  return <CopyButton text={text} labels={labels} className="kit-pill kit-pill-small" />;
}

/** One part of the brand's screens, as text for an agent. */
export function PartCopy({ reference, part, text, labels }: { reference: string; part: string; text: string; labels: CopyLabels }) {
  return <CopyButton text={text} labels={labels} aria-label={`${part}: ${labels.copy}`} className="kit-pill kit-pill-small" onCopied={() => trackPartCopy({ reference, part })} />;
}

/** A logo file's two ways out: its SVG as text, and the file. */
export function LogoActions({ reference, variant, href, name, labels, get }: { reference: string; variant: string; href: string; name: string; labels: CopyLabels; get: string }) {
  const { state, copy } = useSvgCopy(href, () => trackLogoDownload({ reference, variant, how: "copy", location: "ref_detail" }));
  return (
    <div className="bp-out">
      <button type="button" onClick={copy}><Icon name={state === "ok" ? "check" : "copy"} /><span aria-live="polite">{state === "ok" ? labels.copied : state === "fail" ? labels.failed : labels.copy}</span></button>
      <a href={href} download={name} onClick={() => trackLogoDownload({ reference, variant, how: "file", location: "ref_detail" })}><Icon name="down" />{get}</a>
    </div>
  );
}
