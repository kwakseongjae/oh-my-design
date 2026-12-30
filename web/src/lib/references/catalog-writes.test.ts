import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { refuseV3Target } from "../../../scripts/lib/legacy-writer-guard.mjs";
import { isV3Markdown, readReferenceSource } from "../../../scripts/lib/reference-source.mjs";

/**
 * What the catalog lets a writer do. The skills used to say every write was locked until a Core v2 catalog existed; v3
 * took its place (spec/design-md-v3.md). In web/ and not in test/: the writer needs Google's linter, which only web/ installs.
 */
const REFS = join(import.meta.dirname, "../../../references");
const temp = mkdtempSync(join(tmpdir(), "omd-catalog-writes-"));
afterAll(() => rmSync(temp, { recursive: true, force: true }));
const source = () => readReferenceSource(join(REFS, "kia")).markdown as string;
const writer = () => import("../../../../scripts/design-md-v3/writer.mjs");

describe("catalog writes", () => {
  it("are open: a reference the catalog does not hold yet is written as DESIGN.md v3 with its sidecar", async () => {
    const { writeReference } = await writer();
    const dir = join(temp, "newco");
    writeReference(dir, source().replace(/^id: kia$/m, "id: newco"), { mirror: false });
    expect(isV3Markdown(readFileSync(join(dir, "DESIGN.md"), "utf8"))).toBe(true);
    expect(JSON.parse(readFileSync(join(dir, "reference.json"), "utf8")).catalog.id).toBe("newco");
  });

  it("write nothing when the text fails the v3 checks", async () => {
    const { writeReference } = await writer();
    const dir = join(temp, "broken");
    const broken = source().replace(/^id: kia$/m, "id: broken") + "\n# A second title\n";
    expect(() => writeReference(dir, broken, { mirror: false })).toThrow(/not written/);
    expect(existsSync(dir)).toBe(false);
  });

  it("still refuse a tool made for OmD 0.1 text on every file in the catalog", () => {
    const ids = readdirSync(REFS).filter((id) => existsSync(join(REFS, id, "DESIGN.md")));
    expect(ids.length).toBeGreaterThan(600);
    for (const id of ids) {
      const text = readFileSync(join(REFS, id, "DESIGN.md"), "utf8");
      expect(() => refuseV3Target(text, id, "a 0.1 tool"), id).toThrow(/is DESIGN\.md v3/);
    }
    expect(() => refuseV3Target(source(), "kia", "a 0.1 tool")).not.toThrow();
  });
});
