import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AGENT_MARKS } from "./agent-marks";
import { AGENTS, FIRST_AGENT, MCP_ADDRESS, untriedLine } from "./agents";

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
    const said = AGENTS.flatMap((a) => (["en", "ko"] as const).flatMap((l) => [...(a.steps?.[l] ?? []), ...(a.setup.kind === "link" ? [] : [a.setup.text[l]])]));
    const examples = said.flatMap((text) => text.match(/“[^”]+”/g) ?? []).filter((q) => /당근|Karrot/.test(q));
    expect(examples.length).toBeGreaterThan(5);
    for (const q of examples) expect(q).toContain("oh-my-design");
  });

  it("have steps only where somebody took them, the same number in both languages", () => {
    expect(AGENTS.filter((a) => a.steps).map((a) => a.id)).toEqual(["claude-code", "codex", "chatgpt", "dots", "muse", "claude"]);
    // Two were connected on 2026-12-29 but have not answered yet: they have steps and no date, and the page says so.
    expect(AGENTS.filter((a) => a.steps && !a.tested).map((a) => a.id)).toEqual(["chatgpt", "claude"]);
    for (const a of AGENTS) for (const locale of ["en", "ko"] as const) expect(untriedLine(a, locale) === null, a.id).toBe(a.tested !== null);
    for (const a of AGENTS) {
      if (a.tested) expect(a.steps, a.id).not.toBeNull();
      if (a.steps) expect(a.steps.ko, a.id).toHaveLength(a.steps.en.length);
    }
  });

  it("are given something that leads here", () => {
    for (const a of AGENTS) {
      const setup = a.setup.kind === "link" ? decodeURIComponent(a.setup.href) : a.setup.text.en + a.setup.text.ko;
      expect(setup, a.id).toMatch(new RegExp(`${MCP_ADDRESS}|https://oh-my-design.kr/agents.md`));
    }
  });
});
