import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import config from "../../../next.config";
import sitemap from "@/app/sitemap";
import { AgentSteps } from "@/components/kit/agent-steps";
import { AGENT_MARKS } from "@/data/agent-marks";
import { AGENTS, MCP_ADDRESS } from "@/data/agents";
import { ConnectPage } from "./connect-page";
import { connectMetadata } from "./metadata";

const render = (locale: "en" | "ko") => renderToStaticMarkup(<ConnectPage locale={locale} />);
/** The panel of one agent: everything between its heading's tray and the next. */
const panel = (html: string, i: number) => html.split('class="kit-panel cn-how"')[i + 1];

describe("the connect page", () => {
  it("shows all nine agents, each where a link to it lands, with its mark and one picked", () => {
    for (const locale of ["en", "ko"] as const) {
      const html = render(locale);
      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
      expect(html.match(/role="radio"/g)).toHaveLength(9);
      expect(html.match(/aria-checked="true"/g)).toHaveLength(1);
      for (const { id } of AGENTS) {
        expect(html.match(new RegExp(`id="${id}"`, "g")), id).toHaveLength(1);
        const cell = html.split(`id="${id}"`)[1].split("</button>")[0];
        expect(cell, id).toContain(`<b>${AGENT_MARKS[id].name[locale]}</b>`);
        expect(cell, id).toContain(`src="/${AGENT_MARKS[id].file}"`);
      }
    }
  });

  it("tells of every agent what to do, with what it is given", () => {
    for (const locale of ["en", "ko"] as const) {
      const html = render(locale);
      AGENTS.forEach((agent, i) => {
        const text = panel(html, i);
        expect(text.split("</ol>")[0].match(/<li/g), agent.id).toHaveLength(agent.steps[locale].length);
        if (agent.setup.kind !== "link") expect(text, agent.id).toContain(renderToStaticMarkup(<>{agent.setup.text[locale]}</>));
        expect(text, agent.id).not.toContain("`");
      });
      expect(html).toContain(`codex mcp add oh-my-design --url ${MCP_ADDRESS}`);
      // An app's own link opens over the page, not in an empty tab.
      expect(html).toMatch(/<a class="[^"]*" href="cursor:\/\/[^"]*">/);
    }
  });

  it("takes a company's own name for the example on that company's page", () => {
    for (const agent of AGENTS) {
      const steps = renderToStaticMarkup(<AgentSteps agent={agent} locale="ko" company="토스" />);
      expect(steps, agent.id).not.toContain("당근");
      expect(steps.includes("토스"), agent.id).toBe(agent.steps.ko.some((step) => step.includes("당근")));
    }
  });

  it("names its twin, is in the sitemap, and is where /docs/connector goes", async () => {
    expect(connectMetadata("ko").alternates).toEqual({ canonical: "/ko/connect", languages: { en: "/connect", ko: "/ko/connect", "x-default": "/connect" } });
    const urls = sitemap().map((r) => r.url);
    expect(urls).toContain("https://oh-my-design.kr/connect");
    expect(urls).toContain("https://oh-my-design.kr/ko/connect");
    expect((await config.redirects!()).find((r) => r.source === "/docs/connector")).toMatchObject({ destination: "/connect", permanent: true });
  });
});
