import type { CSSProperties } from "react";
import { shownAgentMark, type AgentId, type AgentMarkFile } from "@/data/agent-marks";

/**
 * An agent, drawn from data/agent-marks.ts alone: a square mark stands on a tile beside the name (AgentTile), a lockup
 * stands in place of the name because it spells it (AgentName), and where the company asks for its permission first there
 * is the name in the page's own type and nothing else. Which of the three it is changes with that file, not here.
 */

/** The square mark, or null. */
export function squareMark(id: AgentId | "any") {
  const mark = id === "any" ? null : shownAgentMark(id);
  return mark && mark.kind !== "lockup" ? mark : null;
}

export function AgentTile({ id }: { id: AgentId | "any" }) {
  const mark = squareMark(id);
  if (!mark) return null;
  return (
    <span className="kit-agent" data-app={mark.kind === "app-icon" || undefined} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- the company's file, as published */}
      <img src={"/" + mark.file} alt="" data-light={mark.dark ? true : undefined} decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element -- its own version for dark grounds */}
      {mark.dark ? <img src={"/" + mark.dark.file} alt="" data-dark="true" loading="lazy" decoding="async" /> : null}
    </span>
  );
}

/** The whole file, placed so that its drawing starts where a word would and its capitals are as tall as --capital. */
function Lockup({ file, alt, scheme }: { file: AgentMarkFile; alt: string; scheme?: "light" | "dark" }) {
  const d = file.drawing ?? { x: 0, y: 0, width: 1, height: 1, capital: 1 };
  const style = { "--dx": d.x, "--dy": d.y, "--dw": d.width, "--dh": d.height, "--dc": d.capital, "--ratio": file.width / file.height } as CSSProperties;
  // eslint-disable-next-line @next/next/no-img-element -- the company's file, as published
  return <span className="kit-lockup" style={style} data-light={scheme === "light" || undefined} data-dark={scheme === "dark" || undefined}><img src={"/" + file.file} alt={alt} decoding="async" /></span>;
}

export function AgentName({ id, name }: { id: AgentId | "any"; name: string }) {
  const mark = id === "any" ? null : shownAgentMark(id);
  if (mark?.kind !== "lockup") return name;
  return (
    <>
      <Lockup file={mark} alt={name} scheme={mark.dark ? "light" : undefined} />
      {mark.dark ? <Lockup file={mark.dark} alt={name} scheme="dark" /> : null}
    </>
  );
}
