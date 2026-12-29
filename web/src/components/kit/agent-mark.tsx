import { AGENT_MARKS, type AgentId } from "@/data/agent-marks";
import { Rings } from "./brand-card";

/** An agent's own mark on a white tile, beside or instead of its printed name (data/agent-marks.ts). Decoration: the name is always said elsewhere. */
export function AgentTile({ id }: { id: AgentId }) {
  const mark = AGENT_MARKS[id];
  return (
    <span className="kit-agent" data-kind={mark.kind} data-both={mark.dark ? true : undefined} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- the company's file, as published */}
      <img src={"/" + mark.file} alt="" data-light={mark.dark ? true : undefined} decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element -- its own version for dark grounds */}
      {mark.dark ? <img src={"/" + mark.dark.file} alt="" data-dark="true" loading="lazy" decoding="async" /> : null}
    </span>
  );
}

/** A few of them in a row, on a button that leads to all. */
export function AgentRow({ ids }: { ids: readonly AgentId[] }) {
  return <span className="kit-agents" aria-hidden="true">{ids.map((id) => <AgentTile key={id} id={id} />)}</span>;
}

/** The mark in the corner of its cell. A product shown as several characters stands as those, without a tile. */
export function AgentPicture({ id }: { id: AgentId }) {
  const { others, file } = AGENT_MARKS[id];
  if (!others) return <span className="kit-agent-corner" aria-hidden="true"><Rings /><AgentTile id={id} /></span>;
  const [first, last] = others;
  return (
    <span className="kit-three" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- the company's files, as published */}
      {[first.file, file, last.file].map((src) => <img key={src} src={"/" + src} alt="" loading="lazy" decoding="async" />)}
    </span>
  );
}
