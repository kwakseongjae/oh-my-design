import { event } from "@/lib/gtag";
import type { AgentId } from "@/data/agent-marks";
import type { Handover } from "@/data/agents";

/** The brand page's own events, beside lib/design-systems/analytics.ts; `reference` as everywhere (web/docs/funnel-analytics.md). */

/** An agent chosen under "Connect the agent you use". */
export function trackAgentPick(args: { reference: string; agent: AgentId }) {
  event("ds_agent_pick", args);
}

/** What that agent needs, handed over; `any` with the plain address. Not an export: it never moves the public install count. */
export function trackAgentCopy(args: { reference: string; agent: AgentId | "any"; what: Handover["what"] }) {
  event("ds_agent_copy", args);
}

/** The words of "Ask like this" copied. */
export function trackAskCopy(args: { reference: string; kind: string }) {
  event("ds_ask_copy", args);
}

export function trackLogoDownload(args: { reference: string; variant: string; how: "copy" | "file" }) {
  event("ds_logo_download", args);
}
