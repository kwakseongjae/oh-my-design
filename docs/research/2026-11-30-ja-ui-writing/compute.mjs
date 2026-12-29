#!/usr/bin/env node
/**
 * The writing half of the 2026-11-14 /kana baseline (arm A, no skill): the copy checker over the nine pages the
 * typography eval already produced. No new model run.
 *
 *   node docs/research/2026-11-30-ja-ui-writing/compute.mjs [RUNS_DIR]
 *
 * RUNS_DIR defaults to ~/.omd-workers/kana-eval/20261114/runs (this Mac only: nine Next.js workspaces written by
 * Codex gpt-6.1-sol at medium on 2026-11-13/14, three prompts × three runs; see docs/research/2026-11-14-kana-eval-arm-a.md).
 * Writes rows.json (one row per finding) and summary.json beside this file. The checker is
 * scripts/lang/kana-copy-check.mjs as of the commit this file is in; its findings are prompts to read a string in
 * place, not defects, and WARN/FYI follow the standing of the sources (see the checker's header).
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../../..");
const RUNS = path.resolve(process.argv[2] ?? path.join(os.homedir(), ".omd-workers/kana-eval/20261114/runs"));
const CHECK = path.join(REPO, "scripts/lang/kana-copy-check.mjs");
const PROMPT = { p1: "fintech landing hero", p2: "mobile settings page", p3: "SaaS pricing section" };

const rows = [];
const runs = fs.readdirSync(RUNS).filter((d) => /^p\d-A-r\d$/.test(d)).sort();
for (const run of runs) {
  const out = execFileSync("node", [CHECK, "--json", path.join(RUNS, run, "app")], { encoding: "utf8" });
  for (const f of JSON.parse(out).findings) {
    rows.push({ run, prompt: PROMPT[run.slice(0, 2)], file: path.basename(f.file), line: f.line, severity: f.severity, rule: f.rule, match: f.match, source: f.source });
  }
}
const perRun = Object.fromEntries(runs.map((r) => [r, { WARN: 0, FYI: 0 }]));
const perRule = {};
for (const r of rows) {
  perRun[r.run][r.severity]++;
  const k = r.rule;
  perRule[k] ??= { severity: r.severity, findings: 0, runs: new Set(), source: r.source };
  perRule[k].findings++;
  perRule[k].runs.add(r.run);
}
const summary = {
  runs: runs.length,
  findings: rows.length,
  warn: rows.filter((r) => r.severity === "WARN").length,
  perRun,
  perRule: Object.fromEntries(Object.entries(perRule).sort((a, b) => b[1].runs.size - a[1].runs.size || b[1].findings - a[1].findings)
    .map(([k, v]) => [k, { severity: v.severity, findings: v.findings, runs: v.runs.size, source: v.source }])),
  anataPerRun: Object.fromEntries(runs.map((r) => [r, rows.filter((x) => x.run === r && x.rule === "KW-12").length])),
  kanjiRatioPerRun: Object.fromEntries(runs.map((r) => [r, (rows.find((x) => x.run === r && x.rule === "KW-35")?.match ?? "").split(" ")[0] || null])),
};
fs.writeFileSync(path.join(HERE, "rows.json"), JSON.stringify(rows, null, 1) + "\n");
fs.writeFileSync(path.join(HERE, "summary.json"), JSON.stringify(summary, null, 1) + "\n");
console.log(JSON.stringify(summary, null, 1));
