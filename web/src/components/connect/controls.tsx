"use client";

import type { ReactNode } from "react";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import type { AgentId } from "@/data/agent-marks";
import { event } from "@/lib/gtag";

/** The connect page's events (web/docs/funnel-analytics.md). `any`: the address in the first screen, for no one agent. */
type What = "address" | "message" | "command" | "file" | "values";

export function ConnectCopyButton({ agent, what, text, labels, className, name }: {
  agent: AgentId | "any";
  what: What;
  text: string;
  labels: CopyLabels;
  className: string;
  /** What this button copies, when its label alone ("Copy") does not say. */
  name?: string;
}) {
  return <CopyButton text={text} labels={labels} icon={what !== "address"} className={className} aria-label={name} onCopied={() => event("conn_copy", { agent, what })} />;
}

/** The vendor's own page, with our name and address filled in. */
export function ConnectOpen({ agent, href, children }: { agent: AgentId; href: string; children: ReactNode }) {
  return <a className="kit-pill kit-pill-primary" href={href} target="_blank" rel="noopener noreferrer" onClick={() => event("conn_open", { agent })}>{children}</a>;
}
