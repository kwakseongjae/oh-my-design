import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import config from "../../../next.config";
import sitemap from "@/app/sitemap";
import { AGENTS, MCP_ADDRESS } from "@/data/agents";
import { AGENT_MARKS, shownAgentMark } from "@/data/agent-marks";
import { ConnectPage } from "./connect-page";
import { connectMetadata } from "./metadata";

const render = (locale: "en" | "ko", agents?: typeof AGENTS) => renderToStaticMarkup(<ConnectPage locale={locale} agents={agents} />);

describe("the connect page", () => {
  it("shows a visitor only the agent somebody has run, and says so", () => {
    for (const locale of ["en", "ko"] as const) {
      const html = render(locale);
      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
      expect(html).toContain(`claude mcp add --transport http oh-my-design ${MCP_ADDRESS}`);
      for (const name of ["Cursor", "Codex", "ChatGPT", "Muse", "Grok Bot"]) expect(html, name).not.toContain(name);
      // One agent: no grid of agents, and no section with nothing in it.
      expect(html).not.toContain("cn-grid");
      expect(html).not.toContain('id="talk-heading"');
      expect(html).toContain(locale === "ko" ? "직접 연결해 본 에이전트만 싣습니다." : "Only agents we have connected ourselves are listed.");
    }
  });

  it("gives every agent of a preview a place its links reach, and drops the sentence that would then be untrue", () => {
    const html = render("ko", AGENTS);
    for (const { id } of AGENTS) {
      expect(html.match(new RegExp(`id="${id}"`, "g")), id).toHaveLength(1);
      expect(html, id).toContain(`href="#${id}"`);
    }
    expect(html).not.toContain("직접 연결해 본 에이전트만 싣습니다.");
  });

  it("shows a company that asks for permission by its name alone: no picture and no empty tile in its place", () => {
    const html = render("en", AGENTS);
    for (const { id } of AGENTS) {
      const card = html.split(`href="#${id}"`)[1].split("</a>")[0];
      const mark = shownAgentMark(id);
      expect(card.includes("<img"), id).toBe(mark !== null);
      expect(card.includes("kit-mark"), id).toBe(mark !== null && mark.kind !== "lockup");
      if (!mark) expect(card, id).toContain(`<b>${AGENT_MARKS[id].name.en}</b>`);
    }
  });

  it("draws no mark a company asks permission for", () => {
    const pictures = [...render("en", AGENTS).matchAll(/<img[^>]*src="\/(agents\/[^"]+)"/g)].map((m) => m[1]);
    const allowed = AGENTS.flatMap((a) => { const m = shownAgentMark(a.id); return m ? [m.file, m.dark?.file] : []; });
    expect(pictures.length).toBeGreaterThan(0);
    for (const file of pictures) expect(allowed).toContain(file);
  });

  it("names its twin, is in the sitemap, and is where /docs/connector goes", async () => {
    expect(connectMetadata("ko").alternates).toEqual({ canonical: "/ko/connect", languages: { en: "/connect", ko: "/ko/connect", "x-default": "/connect" } });
    const urls = sitemap().map((r) => r.url);
    expect(urls).toContain("https://oh-my-design.kr/connect");
    expect(urls).toContain("https://oh-my-design.kr/ko/connect");
    expect((await config.redirects!()).find((r) => r.source === "/docs/connector")).toMatchObject({ destination: "/connect", permanent: true });
  });
});
