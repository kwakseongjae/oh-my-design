import { event } from "@/lib/gtag";
import type { AgentId } from "@/data/agent-marks";

/** The brand page's own events, beside lib/design-systems/analytics.ts; `reference` as everywhere (web/docs/funnel-analytics.md). */
type Agent = AgentId | "any";

/** An agent chosen in "Give it to my agent". */
export function trackAgentPick(args: { reference: string; agent: Agent }) {
  event("ds_agent_pick", args);
}

/** The message, command or question for that agent copied. Not an export: it never moves the public install count. */
export function trackAgentCopy(args: { reference: string; agent: Agent; what: "message" | "command" | "ask" }) {
  event("ds_agent_copy", args);
}

export function trackLogoDownload(args: { reference: string; variant: string }) {
  event("ds_logo_download", args);
}
