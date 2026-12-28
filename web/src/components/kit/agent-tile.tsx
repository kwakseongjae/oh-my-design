import { shownAgentMark, type AgentId } from "@/data/agent-marks";
import { Icon } from "./icons";

/**
 * An agent's own mark on a tile, where its company lets a page like this show it. Where the company asks for its
 * permission first, a plain drawing of how one talks to it (a chat, a terminal) stands there: ours, and nobody's mark.
 */
export function AgentTile({ id, codes }: { id: AgentId | "any"; codes?: boolean }) {
  const mark = id === "any" ? null : shownAgentMark(id);
  return (
    <span className="kit-agent" data-app={mark?.kind === "app-icon" || undefined} aria-hidden="true">
      {mark ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- the company's file, as published */}
          <img src={"/" + mark.file} alt="" data-light={mark.dark ? true : undefined} decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element -- its own version for dark grounds */}
          {mark.dark ? <img src={"/" + mark.dark.file} alt="" data-dark="true" loading="lazy" decoding="async" /> : null}
        </>
      ) : (
        <Icon name={codes ? "terminal" : "chat"} />
      )}
    </span>
  );
}
