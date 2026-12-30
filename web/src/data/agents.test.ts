import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AGENT_MARKS } from "./agent-marks";
import { AGENTS, FIRST_AGENT, MCP_ADDRESS } from "./agents";

describe("the agents", () => {
  it("are all nine, each once, with a mark", () => {
    expect(AGENTS.map((a) => a.id).sort()).toEqual(Object.keys(AGENT_MARKS).sort());
    // A page starts on one that has answered.
    for (const first of Object.values(FIRST_AGENT)) expect(AGENTS.find((a) => a.id === first)?.tested, first).not.toBeNull();
  });

  it("point a tested date at a record in the repository that names the agent and the day", () => {
    const tested = AGENTS.filter((a) => a.tested);
    expect(tested.length).toBeGreaterThan(0);
    for (const { id, tested: { on, evidence } } of tested as (typeof tested[number] & { tested: { on: string; evidence: string } })[]) {
      const file = join(process.cwd(), "..", evidence);
      expect(existsSync(file), `${id}: ${evidence}`).toBe(true);
      const text = readFileSync(file, "utf8");
      expect(text, id).toContain(AGENT_MARKS[id].name.en);
      expect(text, id).toContain(on);
    }
  });

  it("name oh-my-design in every example of what to say", () => {
    // The runs show agents finding it when it is named; none shows one finding it by a company's name alone.
    const said = AGENTS.flatMap((a) => (["en", "ko"] as const).flatMap((l) => [...(a.steps[l]), ...(a.setup.kind === "link" ? [] : [a.setup.text[l]])]));
    const examples = said.flatMap((text) => text.match(/“[^”]+”/g) ?? []).filter((q) => /당근|Karrot/.test(q));
    expect(examples.length).toBeGreaterThan(5);
    for (const q of examples) expect(q).toContain("oh-my-design");
  });

  it("all say what to do, in both languages, from a run or the vendor's own pages", () => {
    for (const a of AGENTS) {
      expect(a.steps.ko.length, a.id).toBeGreaterThan(1);
      expect(a.steps.en, a.id).toHaveLength(a.steps.ko.length);
      if (!a.tested && a.id !== "pickle") expect(a.docs?.length, a.id).toBeGreaterThan(0);
      for (const { url, read } of a.docs ?? []) { expect(url, a.id).toMatch(/^https:\/\/([a-z]+\.)*(claude\.com|openai\.com|grok\.com)\//); expect(read).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
    }
  });

  it("are given something that leads here", () => {
    for (const a of AGENTS) {
      // Grok Build's link carries the address inside an encoded settings entry.
      const config = a.setup.kind === "link" ? new URL(a.setup.href).searchParams.get("config") : null;
      const setup = config ? atob(config) : a.setup.kind === "link" ? decodeURIComponent(a.setup.href) : a.setup.text.en + a.setup.text.ko;
      expect(setup, a.id).toMatch(new RegExp(`${MCP_ADDRESS}|https://oh-my-design.kr/agents.md`));
    }
  });
});
