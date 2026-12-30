import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { AGENT_MARKS, type AgentId } from "./agent-marks";

const PUBLIC = join(__dirname, "../../public");
const entries = Object.entries(AGENT_MARKS) as [AgentId, (typeof AGENT_MARKS)[AgentId]][];
const files = entries.flatMap(([, mark]) => [mark, ...(mark.dark ? [mark.dark] : []), ...(mark.bare ? [mark.bare] : []), ...(mark.others ?? [])]);

describe("agent marks", () => {
  it("public/agents holds exactly the files the data names", () => {
    expect(readdirSync(join(PUBLIC, "agents")).map((name) => `agents/${name}`).sort()).toEqual([...new Set(files.map((f) => f.file))].sort());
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

  it("says where each came from, and keeps the rule of a company that wants to be asked first", () => {
    for (const [id, mark] of entries) {
      expect(mark.source_url ?? mark.source_path, id).toBeTruthy();
      expect(mark.captured, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (mark.asks_first) expect(mark.terms_url, id).toMatch(/^https:/);
    }
    expect(entries.filter(([, m]) => m.asks_first).map(([id]) => id).sort()).toEqual(["chatgpt", "claude", "claude-code", "codex", "dots", "muse"]);
  });
});
