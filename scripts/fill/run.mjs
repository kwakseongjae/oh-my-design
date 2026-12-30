#!/usr/bin/env node
/**
 * Take one brand from what its page lacks to a filled file, one step after another, and stop where a person or Opus has to
 * decide (.agents/skills/omd-fill-reference/SKILL.md).
 *
 *   node scripts/fill/run.mjs <folder> [--evidence <root>] [--write]
 *
 * <folder> is the brand's own, named by its id, outside the repository. What is there tells where it stands: run it again
 * after each stop. Nothing done is done twice; to repeat a step, move its file away.
 *
 *   1 card.md        script
 *   2 plan.json      STOP: 3 to 6 screens, chosen by Opus
 *   3 surveys.json   script, no window
 *   4 controls.json  Neon chooses rows, a script checks that each will be found again
 *   5 compiled/      script: states, the stylesheet's names, the rows to point at
 *   6 patch.neon.json  Neon writes pointers and words
 *   7 patch.json     STOP: Opus reads the draft beside the pictures and writes the one that counts
 *   8 the file       script: a dry run; with --write it is written and its generated data with it
 *   9 card-after.md  script: the card again
 *
 * record.json keeps the seconds of each step, the tokens of each model and what became of the fields that were offered.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { ROOT } from "./page-model.mjs";
import { controlsFrom, digestOf } from "./digest.mjs";
import { evidenceOf } from "./parts.mjs";
import { partsText, problemsOf } from "./patch.mjs";

const args = process.argv.slice(2), at = args.indexOf("--evidence"), evidenceArgs = at < 0 ? [] : ["--evidence", resolve(args[at + 1])];
const home = resolve(args.find((a, i) => !a.startsWith("--") && (at < 0 || i !== at + 1)) ?? ""), id = basename(home);
const here = (name) => join(home, name), read = (name) => JSON.parse(readFileSync(here(name), "utf8")), save = (name, value) => writeFileSync(here(name), JSON.stringify(value, null, 1) + "\n");
if (!existsSync(join(ROOT, "web/references", id, "DESIGN.md"))) throw new Error(`${home}: the folder is named by the reference's id, and there is no reference ${id}`);

const record = existsSync(here("record.json")) ? read("record.json") : { id, steps: [] };
const note = (step) => { record.steps.push({ ...step, at: new Date().toISOString() }); save("record.json", record); };
const stop = (words) => { console.log(`\nSTOP · ${words}`); process.exit(0); };
/** Runs a script of ours; a failure ends the run with what it said. */
function script(step, file, ...rest) {
  const started = Date.now(), r = spawnSync(process.execPath, [join(ROOT, file), ...rest], { encoding: "utf8", cwd: ROOT, maxBuffer: 1 << 28 });
  note({ step, seconds: Math.round((Date.now() - started) / 1000), ...(r.status ? { failed: true } : {}) });
  if (r.status) { console.error(r.stdout + r.stderr); process.exit(1); }
  return r.stdout;
}

const WM = join(homedir(), ".claude/skills/worker-models/scripts");
/** One closed piece of work for the model that is due: a folder with what it may see, and the one file it hands back. */
async function neon(step, brief, files, result, check) {
  const due = JSON.parse(spawnSync("python3", ["-I", join(WM, "wm.py"), "pick", "ref-refine"], { encoding: "utf8", cwd: ROOT }).stdout);
  if (due.engine !== "agy") stop(`${step}: ${due.id} is due for ref-refine, which this script does not start. Give it ${brief} and the files named there, and put ${result} beside the plan.`);
  const desk = here(`neon/${step}`);
  mkdirSync(desk, { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(desk, name), text);
  let more = "";
  for (let round = 1; round <= 2; round++) {
    writeFileSync(join(desk, "BRIEF.md"), readFileSync(join(ROOT, "docs/workers", brief), "utf8") + more);
    const started = Date.now(), out = spawnSync(join(WM, "agy_spawn.sh"), ["--workdir", desk, "--prompt-file", join(desk, "BRIEF.md"), "--name", `fill-${id}-${step}`, "--model", due.id, "--effort", due.effort, "--timeout", "20m"], { encoding: "utf8" });
    const run = /RUN_DIR=(.+)/.exec(out.stdout)?.[1];
    if (!run) throw new Error(`agy did not start: ${out.stderr}`);
    while (!existsSync(join(run, "exit-code"))) await wait(3000);
    const usage = (() => { try { const t = readFileSync(join(run, "result.json"), "utf8"); return JSON.parse(t.slice(t.indexOf("{"))).usage ?? {}; } catch { return {}; } })();
    let value = null, problems;
    try { value = JSON.parse(readFileSync(join(desk, result), "utf8")); problems = check(value); } catch (error) { problems = [`${result}: ${error.message}`]; }
    // cache_read_tokens come on top of input_tokens in agy's record.
    note({ step, model: due.id, effort: due.effort, round, seconds: Math.round((Date.now() - started) / 1000), tokens: { input: usage.input_tokens ?? null, cached: usage.cache_read_tokens ?? null, output: usage.output_tokens ?? null, thinking: usage.thinking_tokens ?? null }, run, problems });
    if (!problems.length) return value;
    console.log(`${step}, round ${round}: ${problems.length} problems\n${problems.map((p) => `- ${p}`).join("\n")}`);
    if (existsSync(join(desk, result))) copyFileSync(join(desk, result), join(desk, `${result}.round${round}`));
    more = `\n## Your last ${result} was refused\nIt is still there. Correct only this, and leave the rest as it is:\n${problems.map((p) => `- ${p}`).join("\n")}\n`;
  }
  return stop(`${step}: refused twice. The draft is ${join(desk, result)}; correct it by hand.`);
}

if (!existsSync(here("card.md"))) { const text = script("card", "scripts/fill/card.mjs", id, "--out", home); writeFileSync(here("card.md"), text); console.log(text); }
if (!existsSync(here("plan.json"))) stop(`Opus: write ${here("plan.json")}, 3 to 6 first-party screens where something is done, signed out, at phone width. The card is ${here("card.md")}.`);

const plan = read("plan.json"), surveys = () => (existsSync(here("surveys.json")) ? read("surveys.json") : {});
if (plan.surfaces.some((s) => !surveys()[s.id])) console.log(script("survey", "scripts/fill/survey.mjs", here("plan.json"), ...evidenceArgs));
const refused = Object.entries(surveys()).filter(([, s]) => s.refused);
if (refused.length) console.log(`Left alone, the site refuses: ${refused.map(([k]) => k).join(", ")}`);

if (!existsSync(here("controls.json"))) {
  const { screens } = evidenceOf(home);
  if (!screens.size) stop("no screen could be read; choose others or leave the brand.");
  const picks = await neon("controls", "FILL_CONTROLS_BRIEF.md", { "card.md": readFileSync(here("card.md"), "utf8"), "screens.md": [...screens.values()].map(digestOf).join("\n") }, "picks.json", (value) => controlsFrom(value, screens).problems);
  save("picks.json", picks); save("controls.json", controlsFrom(picks, screens).controls);
}
if (plan.surfaces.some((s) => surveys()[s.id]?.folder && !existsSync(here(`compiled/${s.id}/candidates.json`)))) console.log(script("states", "scripts/fill/states.mjs", here("plan.json"), ...evidenceArgs));

const { sourceOf } = await import("./apply.mjs"), evidence = evidenceOf(home), { fm } = sourceOf(id);
if (!existsSync(here("patch.neon.json")) && !existsSync(here("patch.json"))) {
  const draft = await neon("refine", "FILL_REFINE_BRIEF.md", { "card.md": readFileSync(here("card.md"), "utf8"), "parts.md": partsText(evidence, fm), "patch.schema.json": readFileSync(join(ROOT, "scripts/fill/patch.schema.json"), "utf8") }, "patch.json", (value) => problemsOf(value, evidence, fm));
  save("patch.neon.json", draft);
}
if (!existsSync(here("patch.json"))) stop(`Opus: read ${here("patch.neon.json")} beside the pictures (${Object.values(surveys()).map((s) => s.folder && join(s.folder, "viewport.png")).filter(Boolean).join(", ")}) and write ${here("patch.json")}: the same shape, corrected, with the sentences.`);

/** What became of each field the draft offered: taken as it was, changed, or refused. */
function fate() {
  if (!existsSync(here("patch.neon.json"))) return;
  const draft = read("patch.neon.json"), final = read("patch.json"), count = { offered: 0, taken: 0, changed: 0, refused: 0, added: 0 };
  for (const group of ["components", "colors", "typography", "rounded", "faces", "sentences"]) {
    const key = (x) => x.from ?? x.family ?? x.text, mine = final[group] ?? [];
    for (const x of draft[group] ?? []) { count.offered++; const kept = mine.find((o) => key(o) === key(x)); count[!kept ? "refused" : JSON.stringify(kept) === JSON.stringify(x) ? "taken" : "changed"]++; }
    count.added += mine.filter((o) => !(draft[group] ?? []).some((x) => key(x) === key(o))).length;
  }
  record.fields = count; save("record.json", record);
}
fate();
if (!args.includes("--write")) { console.log(script("dry run", "scripts/fill/apply.mjs", here("patch.json"))); stop("read the difference; --write puts it into the file."); }
if (existsSync(here("applied.json")) && readFileSync(here("applied.json"), "utf8") !== readFileSync(here("patch.json"), "utf8")) {
  stop(`patch.json is not the one that was applied. Put the reference back as it was before (git checkout <commit> -- web/references/${id} design-md/${id}), move ${here("applied.json")} away, and run again.`);
}
if (!existsSync(here("applied.json"))) {
  console.log(script("apply", "scripts/fill/apply.mjs", here("patch.json"), "--write"));
  copyFileSync(here("patch.json"), here("applied.json"));
}
// All that is built from the references and committed: the gate stops at the first of them that is stale.
script("generated data", "web/scripts/generate.mjs", "--reverify");
script("evidence ledger", "web/scripts/build-evidence-ledger.mjs");
script("quality data", "scripts/build-reference-quality-data.mjs");
script("main buttons", "web/scripts/build-brief-samples.ts", "--write");
const after = script("card after", "scripts/fill/card.mjs", id, "--out", here("after"));
writeFileSync(here("card-after.md"), after); console.log(after);
const total = record.steps.reduce((sum, s) => sum + (s.seconds ?? 0), 0), models = Object.groupBy(record.steps.filter((s) => s.tokens), (s) => s.model);
console.log(`${total}s in all; ${Object.entries(models).map(([m, s]) => `${m}: ${["input", "cached", "output"].map((k) => `${s.reduce((n, x) => n + (x.tokens[k] ?? 0), 0)} ${k}`).join(", ")}`).join("; ")}; fields ${JSON.stringify(record.fields ?? {})}`);
