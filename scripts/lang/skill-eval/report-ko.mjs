#!/usr/bin/env node
/**
 * Scores the Korean runs of scripts/lang/skill-eval/run-arm.sh with /hangul's two source checkers.
 *
 *   node scripts/lang/skill-eval/report-ko.mjs <out-dir> [--json]
 *
 * Per run: BLOCK / WARN / FYI and the rules that fired, from check.mjs (typography) and copy-check.mjs (copy),
 * whether the run wrote anything, and the lang attribute it left. Per arm: runs with a BLOCK, runs with a WARN,
 * totals and the rules by count. Writes <out-dir>/summary-ko.json. The checkers are the ones in this checkout:
 * compare their SHA-256 with meta-<arm>.json before quoting a number (the report prints "checker changed" when
 * they differ). Rendered line breaks are a separate pass (render-check.mjs needs the page built).
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const out = process.argv[2];
if (!out) { console.error("usage: report-ko.mjs <out-dir> [--json]"); process.exit(2); }
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const S = path.join(REPO, "skills/hangul/scripts");
const sha = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const run = (script, dir) => { try { return JSON.parse(execFileSync("node", [path.join(S, script), "--json", dir], { encoding: "utf8", maxBuffer: 64 << 20 })); } catch (e) { try { return JSON.parse(e.stdout); } catch { return { error: String(e).slice(0, 200), findings: [] }; } } };
const tally = (fs_) => { const t = { BLOCK: 0, WARN: 0, FYI: 0, rules: {} }; for (const f of fs_ ?? []) { t[f.severity] = (t[f.severity] ?? 0) + 1; if (f.severity !== "FYI") t.rules[f.rule] = (t.rules[f.rule] ?? 0) + 1; } return t; };
const rows = [];
for (const rid of fs.readdirSync(path.join(out, "runs")).sort()) {
  const dir = path.join(out, "runs", rid), [prompt, arm] = rid.split("-");
  const layout = ["app/layout.tsx", "src/app/layout.tsx"].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f));
  const page = ["app/page.tsx", "src/app/page.tsx"].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f));
  const wrote = page ? !/To get started, edit/.test(fs.readFileSync(page, "utf8")) : false;
  const typo = run("check.mjs", dir), copy = run("copy-check.mjs", dir);
  rows.push({ rid, prompt, arm, wrote, lang: layout ? (fs.readFileSync(layout, "utf8").match(/<html[^>]*\blang="([^"]+)"/) ?? [])[1] ?? null : null, hangul: typo.hangul ?? null, typo: tally(typo.findings), copy: tally(copy.findings), errors: [typo.error, copy.error].filter(Boolean) });
}
const arms = {};
for (const r of rows) {
  const a = (arms[r.arm] ??= { runs: 0, wrote: 0, typoBlockRuns: 0, typoWarnRuns: 0, typoAnyRuns: 0, copyAnyRuns: 0, typo: { BLOCK: 0, WARN: 0, FYI: 0 }, copy: { BLOCK: 0, WARN: 0, FYI: 0 }, typoRules: {}, copyRules: {} });
  a.runs++; a.wrote += r.wrote ? 1 : 0;
  a.typoBlockRuns += r.typo.BLOCK ? 1 : 0; a.typoWarnRuns += r.typo.WARN ? 1 : 0; a.typoAnyRuns += r.typo.BLOCK || r.typo.WARN ? 1 : 0; a.copyAnyRuns += r.copy.BLOCK || r.copy.WARN ? 1 : 0;
  for (const k of ["BLOCK", "WARN", "FYI"]) { a.typo[k] += r.typo[k]; a.copy[k] += r.copy[k]; }
  for (const [k, v] of Object.entries(r.typo.rules)) a.typoRules[k] = (a.typoRules[k] ?? 0) + v;
  for (const [k, v] of Object.entries(r.copy.rules)) a.copyRules[k] = (a.copyRules[k] ?? 0) + v;
}
const now = { "skills/hangul/scripts/check.mjs": sha(path.join(S, "check.mjs")), "skills/hangul/scripts/copy-check.mjs": sha(path.join(S, "copy-check.mjs")) };
const metas = fs.readdirSync(out).filter((f) => /^meta-.+\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(path.join(out, f), "utf8")));
const changed = metas.flatMap((m) => Object.entries(now).filter(([k, v]) => m.checkerSha256?.[k] && m.checkerSha256[k] !== v).map(([k]) => m.arm + ":" + k));
const summary = { out, scoredAt: new Date().toISOString(), checkerSha256: now, checkerChanged: changed, metas: metas.map((m) => ({ arm: m.arm, model: m.model, effort: m.effort, codex: m.codex, skill: m.skill?.name ?? null })), arms, rows };
fs.writeFileSync(path.join(out, "summary-ko.json"), JSON.stringify(summary, null, 1) + "\n");
if (process.argv.includes("--json")) { console.log(JSON.stringify(summary, null, 1)); process.exit(0); }
if (changed.length) console.log("checker changed since the run: " + changed.join(", "));
for (const r of rows) console.log(`${r.rid}  wrote=${r.wrote ? "y" : "n"} lang=${r.lang}  typo B${r.typo.BLOCK} W${r.typo.WARN} F${r.typo.FYI} [${Object.entries(r.typo.rules).map(([k, v]) => k + "×" + v).join(" ")}]  copy B${r.copy.BLOCK} W${r.copy.WARN} F${r.copy.FYI} [${Object.entries(r.copy.rules).map(([k, v]) => k + "×" + v).join(" ")}]`);
for (const [k, a] of Object.entries(arms)) console.log(`arm ${k}: runs ${a.runs} (wrote ${a.wrote})  typography: BLOCK in ${a.typoBlockRuns}, WARN in ${a.typoWarnRuns}, either in ${a.typoAnyRuns}; totals ${a.typo.BLOCK}/${a.typo.WARN}/${a.typo.FYI}; ${JSON.stringify(a.typoRules)}  copy: either in ${a.copyAnyRuns}; totals ${a.copy.BLOCK}/${a.copy.WARN}/${a.copy.FYI}; ${JSON.stringify(a.copyRules)}`);
