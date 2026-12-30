#!/usr/bin/env node
/**
 * Measure hover, press and keyboard focus of the controls chosen for each surveyed screen, then compile every capture of the
 * plan into the parts a writer picks from. No model, no window.
 *
 *   node scripts/fill/states.mjs <plan.json> [--evidence <root>]
 *
 * Beside the plan it reads controls.json: { "<surface id>": { "controls": [{ "key", "find": { "text", "exact", "tag", "selector", … } }], "hideOverlays"?: true } }
 * (at most six a screen, the shape of the probe's cfg) and surveys.json from survey.mjs. It writes the states folder of each
 * screen into surveys.json, and compiled/<surface id>/ (web/scripts/compile-evidence.mjs).
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { captureService } from "../workers/capture.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2), at = args.indexOf("--evidence");
const planFile = resolve(args[0] ?? ""), home = dirname(planFile), plan = JSON.parse(readFileSync(planFile, "utf8"));
const capture = captureService({ browser: "headless", ...(at < 0 ? {} : { root: resolve(args[at + 1]) }) });
const surveysFile = join(home, "surveys.json"), surveys = JSON.parse(readFileSync(surveysFile, "utf8"));
const chosen = JSON.parse(readFileSync(join(home, "controls.json"), "utf8"));
const published = join(REPO, "web/references", plan.id, "DESIGN.md");

for (const surface of plan.surfaces) {
  const survey = surveys[surface.id], pick = chosen[surface.id];
  if (!survey?.folder || !pick) continue;
  if (!survey.states) {
    const started = Date.now();
    const { text, isError } = await capture({ url: surface.url, id: plan.id, locale: plan.locale, mode: "states", viewport: surface.viewport ?? "phone", close: surface.close, ...pick });
    const folder = /output (\S+)/.exec(text)?.[1];
    if (text.startsWith("REFUSED")) survey.refused = text.split("\n")[0];
    else if (isError || !folder) survey.statesFailed = text.slice(0, 400);
    else survey.states = folder;
    survey.statesSeconds = Math.round((Date.now() - started) / 1000);
    writeFileSync(surveysFile, JSON.stringify(surveys, null, 1) + "\n");
  }
  if (!survey.states) { console.log(surface.id, survey.refused ? "refused" : "failed"); continue; }
  const compiled = spawnSync(process.execPath, [join(REPO, "web/scripts/compile-evidence.mjs"), survey.folder, survey.states, "--id", plan.id, "--out", join(home, "compiled", surface.id), ...(existsSync(published) ? ["--published", published] : [])], { encoding: "utf8" });
  console.log(surface.id, compiled.status === 0 ? "compiled" : `compile failed: ${compiled.stderr.slice(-300)}`, `${survey.statesSeconds ?? 0}s`);
}
