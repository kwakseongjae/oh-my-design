"use client";

/** The small parts of the brand page that need the browser. Everything else on it is rendered once, on the server. */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import { HandoverButton } from "@/components/kit/handover";
import { Icon } from "@/components/kit/icons";
import { usePick } from "@/components/kit/use-pick";
import type { Handover } from "@/data/agents";
import { copyText } from "@/lib/clipboard";
import { trackDetailView, trackExternalClick } from "@/lib/design-systems/analytics";
import type { StripColor } from "@/lib/brand-page/page.server";
import { trackAgentCopy, trackAgentPick, trackAskCopy, trackLogoDownload } from "./analytics";

/** Counts the visit once, and loads the web fonts the samples are set in after the page is up. */
export function PageStart({ reference, stylesheets }: { reference: string; stylesheets: readonly string[] }) {
  useEffect(() => trackDetailView({ reference, referrer: document.referrer }), [reference]);
  const hrefs = stylesheets.join("|");
  useEffect(() => {
    const links = (hrefs ? hrefs.split("|") : []).map((href) => {
      const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
      document.head.appendChild(link);
      return link;
    });
    return () => links.forEach((link) => link.remove());
  }, [hrefs]);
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

/** All the agents in a row, and one button for the one picked. */
export function ConnectPanel({ reference, agents, start, labels, said, address }: {
  reference: string;
  agents: readonly { give: Handover; name: string; tile: ReactNode; untried: string | null }[];
  start: number;
  labels: { list: string; other: string };
  said: Omit<CopyLabels, "copy">;
  address: string;
}) {
  const { at, group, option } = usePick(agents.length, start, (i) => trackAgentPick({ reference, agent: agents[i].give.agent }));
  const [done, setDone] = useState(false);
  const { give, untried } = agents[at];
  return (
    <div className="kit-card bp-connect">
      <div className="bp-agents">
        <div {...group} aria-label={labels.list}>
          {agents.map((a, i) => <button key={a.give.agent} className="kit-pick" aria-label={a.name} title={a.name} {...option(i)}>{a.tile}</button>)}
        </div>
        <button
          type="button" className="kit-pick" aria-label={labels.other} title={labels.other}
          onClick={async (event) => {
            if (!(await copyText(address, { restoreTarget: event.currentTarget, onSuccess: () => trackAgentCopy({ reference, agent: "any", what: "address" }) }))) return;
            setDone(true);
            setTimeout(() => setDone(false), 1600);
          }}
        >
          <span className="kit-agent" data-kind="line"><Icon name={done ? "check" : "link"} /></span>
          <span className="bp-said" aria-live="polite">{done ? said.copied : ""}</span>
        </button>
      </div>
      <HandoverButton give={give} said={said} onGiven={({ agent, what }) => trackAgentCopy({ reference, agent, what })} />
      {untried ? <small>{untried}</small> : null}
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

/** A logo file's two ways out: its SVG as text, and the file. */
export function LogoActions({ reference, variant, href, name, labels, get }: { reference: string; variant: string; href: string; name: string; labels: CopyLabels; get: string }) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const copy = async () => {
    const svg = fetch(href).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
    const ok = await (async () => {
      try {
        // Handed over as a promise: Safari allows a press to copy only what it is promised at once.
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": svg.then((text) => new Blob([text], { type: "text/plain" })) })]);
        return true;
      } catch {
        return svg.then((text) => copyText(text), () => false);
      }
    })();
    if (ok) trackLogoDownload({ reference, variant, how: "copy" });
    setState(ok ? "ok" : "fail");
    setTimeout(() => setState("idle"), 1600);
  };
  return (
    <div className="bp-out">
      <button type="button" onClick={copy}><Icon name={state === "ok" ? "check" : "copy"} /><span aria-live="polite">{state === "ok" ? labels.copied : state === "fail" ? labels.failed : labels.copy}</span></button>
      <a href={href} download={name} onClick={() => trackLogoDownload({ reference, variant, how: "file" })}><Icon name="down" />{get}</a>
    </div>
  );
}
