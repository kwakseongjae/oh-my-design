"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import type { AgentId } from "@/data/agent-marks";
import { trackAgentCopy, trackAgentPick } from "./analytics";

export interface AgentChoice {
  id: AgentId | "any";
  name: string;
  way: string;
  tile: ReactNode;
  title: string;
  /** What to paste: the message with the values, or the command that connects. */
  text: string;
  command: boolean;
  /** What to say after a command. */
  ask?: string;
  connect: string;
}

/** Addresses in the accent colour, so a reader sees where the text leads. */
export function Linked({ text }: { text: string }) {
  return text.split(/(https?:\/\/[^\s"]+)/).map((part, i) => (i % 2 ? <u key={i}>{part}</u> : part));
}

/** Pick an agent, get the text for it. A list of tabs: arrow keys move, the panel follows. */
export function AgentPanel({ reference, agents, labels }: {
  reference: string;
  agents: readonly AgentChoice[];
  labels: { list: string; ask: string; copyText: CopyLabels; copyCommand: CopyLabels; connect: string };
}) {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const agent = agents[at];
  const pick = (i: number) => {
    setAt(i);
    trackAgentPick({ reference, agent: agents[i].id });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (at + step + agents.length) % agents.length;
    pick(next);
    tabs.current[next]?.focus();
  };
  const copied = (what: "message" | "command" | "ask") => () => trackAgentCopy({ reference, agent: agent.id, what });
  return (
    <div className="kit-panel bp-give" data-few={agents.length < 4 || undefined}>
      <div className="kit-card bp-agents" role="tablist" aria-label={labels.list} aria-orientation="vertical" onKeyDown={onKeyDown}>
        {agents.map((a, i) => (
          <button key={a.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`agent-${a.id}`} aria-selected={i === at} aria-controls="agent-text" tabIndex={i === at ? 0 : -1} onClick={() => pick(i)}>
            {a.tile}
            {a.name}
            <small>{a.way}</small>
          </button>
        ))}
      </div>
      <div className="kit-card bp-text" role="tabpanel" id="agent-text" aria-labelledby={`agent-${agent.id}`}>
        <h3>{agent.title}</h3>
        <div className="bp-tx kit-num" data-mono={agent.command || undefined}><Linked text={agent.text} /></div>
        {agent.ask ? (
          <>
            <div className="bp-ask-h"><h3>{labels.ask}</h3><CopyButton text={agent.ask} labels={labels.copyCommand} icon className="kit-pill kit-pill-line kit-pill-small" onCopied={copied("ask")} /></div>
            <div className="bp-tx">{agent.ask}</div>
          </>
        ) : null}
        <div className="kit-acts">
          <CopyButton key={agent.id} text={agent.text} labels={agent.command ? labels.copyCommand : labels.copyText} icon className="kit-pill kit-pill-primary" onCopied={copied(agent.command ? "command" : "message")} />
          <Link className="kit-pill kit-pill-line" href={agent.connect} prefetch={false}>{labels.connect}</Link>
        </div>
      </div>
    </div>
  );
}
