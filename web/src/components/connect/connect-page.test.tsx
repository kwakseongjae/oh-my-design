import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import config from "../../../next.config";
import sitemap from "@/app/sitemap";
import { AGENT_MARKS } from "@/data/agent-marks";
import { AGENTS, MCP_ADDRESS, untriedLine } from "@/data/agents";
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

  it("gives steps only for an agent somebody connected, and says plainly which ones nobody has", () => {
    for (const locale of ["en", "ko"] as const) {
      const html = render(locale);
      AGENTS.forEach((agent, i) => {
        const text = panel(html, i);
        expect(text.includes("<ol"), agent.id).toBe(agent.steps !== null);
        // Said of every agent that has not answered yet, with steps or without.
        const untried = untriedLine(agent, locale);
        expect(untried === null || text.includes(untried), agent.id).toBe(true);
        expect(untried === null, agent.id).toBe(agent.tested !== null);
        if (agent.setup.kind !== "link") expect(text, agent.id).toContain(renderToStaticMarkup(<>{agent.setup.text[locale]}</>));
      });
      expect(html).toContain(`codex mcp add oh-my-design --url ${MCP_ADDRESS}`);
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
