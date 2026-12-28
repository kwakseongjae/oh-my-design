import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AGENT_MARKS } from "./agent-marks";
import { AGENTS, MCP_ADDRESS, shownAgents } from "./agents";

describe("the agents a page may show", () => {
  it("are only those somebody has run, unless a preview asks for all", () => {
    expect(shownAgents({}).map((a) => a.id)).toEqual(["claude-code"]);
    expect(shownAgents({ OMD_ALL_AGENTS: "1" })).toEqual(AGENTS);
    expect(shownAgents({ OMD_ALL_AGENTS: "true" }).map((a) => a.id)).toEqual(["claude-code"]);
  });

  it("point a tested date at a record that is in the repository", () => {
    for (const { id, tested } of AGENTS) {
      if (!tested) continue;
      expect(tested.on, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(existsSync(join(process.cwd(), "..", tested.evidence)), `${id}: ${tested.evidence}`).toBe(true);
    }
  });

  it("have a name, the same number of steps in both languages, and a setup that leads here", () => {
    for (const a of AGENTS) {
      expect(AGENT_MARKS[a.id], a.id).toBeDefined();
      expect(a.steps.ko, a.id).toHaveLength(a.steps.en.length);
      const setup = a.setup.kind === "link" ? decodeURIComponent(a.setup.href) : a.setup.text.en + a.setup.text.ko;
      if (a.id !== "dots") expect(setup, a.id).toMatch(new RegExp(`${MCP_ADDRESS}|https://oh-my-design.kr/agents.md`));
    }
  });
});
