import type { PageLocale } from "@/components/kit/paths";
import type { Agent } from "@/data/agents";

/** The company the steps take as their example; a company's own page says its own name there. */
const EXAMPLE: Record<PageLocale, string> = { en: "Karrot", ko: "당근" };

/** What to do to connect an agent, in order. `given`: what the page hands over, shown under the step that uses it. */
export function AgentSteps({ agent: { steps, givenAt = 0 }, locale, given, company = EXAMPLE[locale] }: { agent: Agent; locale: PageLocale; given?: string | null; company?: string }) {
  return (
    <ol className="kit-steps">
      {steps[locale].map((step, i) => (
        <li key={step}>
          <span>
            {step.split("**").map((part, k) => ((text) => (k % 2 ? <b key={k}>{text}</b> : text))(part.replaceAll(EXAMPLE[locale], company)))}
            {given && i === givenAt ? <code>{given}</code> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
