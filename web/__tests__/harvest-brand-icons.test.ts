/**
 * The icon harvester never opens a site on the list of those that refuse, so it must not take "nothing came back" for "there
 * is no icon": what the repository holds of such a site stays. Run on a copy, because --compile deletes files.
 */
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";
import list from "../src/data/refusing-sites.json";

const WEB = resolve(__dirname, ".."), ICONS = "public/logos/icons", DATA = "src/data/brand-icons.json";
let root: string;
beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "omd-icons-"));
  mkdirSync(join(root, "scripts/lib"), { recursive: true });
  for (const path of ["package.json", "scripts/harvest-brand-icons.mjs", "scripts/lib/open-browser.mjs", "scripts/lib/robots.mjs", "src/data", ICONS]) cpSync(join(WEB, path), join(root, path), { recursive: true });
  symlinkSync(join(WEB, "node_modules"), join(root, "node_modules"));
});
afterAll(() => rmSync(root, { recursive: true }));

type Icon = { id: string; file: string };
const icons = (at: string): Icon[] => JSON.parse(readFileSync(join(at, DATA), "utf8")).records;

it("keeps the icons of the sites that refuse, whether this run came to them or not", () => {
  const before = icons(WEB), listed = before.filter(({ id }) => id in list.references);
  const report = join(root, "report.jsonl");
  writeFileSync(report, listed.slice(0, 5).map(({ id }) => JSON.stringify({ id, status: "blocked", reason: "refused", candidates: [] })).join("\n") + "\n");
  const run = spawnSync(process.execPath, ["--no-warnings", "--experimental-strip-types", "scripts/harvest-brand-icons.mjs", "--compile", "--report", report], { cwd: root, encoding: "utf8" });
  expect(run.stderr + run.stdout).toContain("brand-icons.json:");
  const { references } = JSON.parse(readFileSync(join(root, "report.summary.json"), "utf8")) as { references: { id: string; status: string }[] };
  // An icon of a reference that is no longer collected (its official logo came in) is not this list's business.
  const collected = listed.filter(({ id }) => !references.find((r) => r.id === id)?.status.startsWith("skipped"));
  expect(collected.length).toBeGreaterThan(20);
  expect(icons(root)).toEqual(collected);
  expect(readdirSync(join(root, ICONS)).sort()).toEqual(collected.map(({ file }) => file.split("/").at(-1)).sort());
});
