import { event } from "@/lib/gtag";
import type { AgentId } from "@/data/agent-marks";
import type { Handover } from "@/data/agents";

/** The brand page's own events, beside lib/design-systems/analytics.ts; `reference` as everywhere (web/docs/funnel-analytics.md). */

/** An agent chosen under "Connect the agent you use". */
export function trackAgentPick(args: { reference: string; agent: AgentId }) {
  event("ds_agent_pick", args);
}

/** What that agent needs, handed over. Not an export: it never moves the public install count. */
export function trackAgentCopy(args: { reference: string; agent: AgentId; what: Handover["what"] }) {
  event("ds_agent_copy", args);
}

/** The words of "Ask like this" copied. */
export function trackAskCopy(args: { reference: string; kind: string }) {
  event("ds_ask_copy", args);
}

/** One drawn part copied as text. */
export function trackPartCopy(args: { reference: string; part: string }) {
  event("ds_part_copy", args);
}
