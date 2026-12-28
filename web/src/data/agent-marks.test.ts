import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { AGENT_MARKS, shownAgentMark, type AgentId } from "./agent-marks";

const PUBLIC = join(__dirname, "../../public");
const entries = Object.entries(AGENT_MARKS) as [AgentId, (typeof AGENT_MARKS)[AgentId]][];
const files = entries.flatMap(([, mark]) => [mark, ...(mark.dark ? [mark.dark] : [])]);

describe("agent marks", () => {
  it("public/agents holds exactly the files the data names", () => {
    expect(readdirSync(join(PUBLIC, "agents")).map((name) => `agents/${name}`).sort()).toEqual(files.map((f) => f.file).sort());
  });

  it("each file has the recorded proportions and nothing that runs or loads", async () => {
    for (const { file, width, height } of files) {
      const bytes = readFileSync(join(PUBLIC, file));
      if (file.endsWith(".svg")) {
        const svg = bytes.toString("utf8");
        const box = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)!;
        expect(Number(box[1]) / Number(box[2]), file).toBeCloseTo(width / height, 5);
        expect(svg, file).not.toMatch(/<script|<foreignObject|\son[a-z]+=|href="(?!#)|@import/i);
      } else {
        const meta = await sharp(bytes).metadata();
        expect([meta.width, meta.height], file).toEqual([width, height]);
      }
    }
  });

  it("a company that asks for permission first is never drawn, and its rule is on record", () => {
    for (const [id, mark] of entries) {
      expect(shownAgentMark(id), id).toBe(mark.risk_tier === "high" ? null : mark);
      if (mark.risk_tier === "high") expect(mark.terms_url, id).toMatch(/^https:/);
    }
    expect(entries.filter(([id]) => shownAgentMark(id)).map(([id]) => id)).toEqual(["cursor", "grok-bot", "pickle"]);
  });
});
