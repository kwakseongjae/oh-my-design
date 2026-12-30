#!/usr/bin/env node
/**
 * Measure hover, press and keyboard focus of the controls chosen for each surveyed screen, read what the site's stylesheet
 * calls their values, and compile every capture of the plan into the parts a patch points at. No model, no window.
 *
 *   node scripts/fill/states.mjs <plan.json> [--evidence <root>]
 *
 * Beside the plan it reads surveys.json from survey.mjs and controls.json (digest.mjs, controlsFrom): { "<screen>":
 * { "controls": [{ "key", "find", "expect"? }], "hideOverlays"?: true } }, at most six a screen. It writes the states folder of
 * each screen into surveys.json, and compiled/<screen>/ (web/scripts/compile-evidence.mjs, and bindings.json). A screen
 * without chosen controls is compiled from its survey alone: it still gives colours and sizes. A control whose size is not
 * the chosen row's is another control: it is reported as "not the one chosen" and left out of what can be pointed at.
 * Controls under a bar that stays in place (Naver's search bar) are read a second time with such bars hidden, once.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { captureService } from "../workers/capture.mjs";
import { bindingsOf } from "./bindings.mjs";
import { ROOT } from "./page-model.mjs";
import { evidenceOf } from "./parts.mjs";

const args = process.argv.slice(2), at = args.indexOf("--evidence");
const planFile = resolve(args[0] ?? ""), home = dirname(planFile), plan = JSON.parse(readFileSync(planFile, "utf8"));
const capture = captureService({ browser: "headless", ...(at < 0 ? {} : { root: resolve(args[at + 1]) }) });
const surveysFile = join(home, "surveys.json"), surveys = JSON.parse(readFileSync(surveysFile, "utf8"));
const chosen = existsSync(join(home, "controls.json")) ? JSON.parse(readFileSync(join(home, "controls.json"), "utf8")) : {};
const published = join(ROOT, "web/references", plan.id, "DESIGN.md");

for (const surface of plan.surfaces) {
  const survey = surveys[surface.id], pick = chosen[surface.id], out = join(home, "compiled", surface.id);
  if (!survey?.folder) continue;
  if (pick && !survey.states && !survey.refused) {
    const started = Date.now(), controls = pick.controls.map(({ key, find }) => ({ key, find }));
    const measure = (these, more = {}) => capture({ url: surface.url, id: plan.id, locale: plan.locale, mode: "states", viewport: surface.viewport ?? "phone", close: surface.close, ...pick, ...more, controls: these });
    const { text, isError } = await measure(controls);
    const folder = /output (\S+)/.exec(text)?.[1];
    if (text.startsWith("REFUSED")) survey.refused = text.split("\n")[0];
    else if (isError || !folder) survey.statesFailed = text.slice(0, 400);
    else survey.states = folder;
    if (survey.states) {
      const measured = JSON.parse(readFileSync(join(folder, "states.json"), "utf8")).controls ?? {};
      survey.notChosen = pick.controls.filter(({ key, expect }) => { const rect = measured[key]?.identity?.rect; return !rect || (expect && (Math.abs(rect.w - expect.w) > 2 || Math.abs(rect.h - expect.h) > 2)); }).map(({ key }) => key);
      const covered = pick.hideOverlays ? [] : controls.filter(({ key }) => /hide-overlays/.test(measured[key]?.hover?.unmeasured ?? ""));
      if (covered.length) { const again = await measure(covered, { hideOverlays: true }); if (!again.isError) survey.uncovered = /output (\S+)/.exec(again.text)?.[1]; }
    }
    survey.statesSeconds = Math.round((Date.now() - started) / 1000);
    writeFileSync(surveysFile, JSON.stringify(surveys, null, 1) + "\n");
  }
  if (survey.refused || (pick && !survey.states)) { console.log(surface.id, survey.refused ? "refused" : "failed"); continue; }
  const compiled = spawnSync(process.execPath, [join(ROOT, "web/scripts/compile-evidence.mjs"), survey.folder, ...[survey.states, survey.uncovered].filter(Boolean), "--id", plan.id, "--out", out, ...(existsSync(published) ? ["--published", published] : [])], { encoding: "utf8" });
  if (compiled.status === 0 && survey.states && !existsSync(join(out, "bindings.json"))) {
    const { controls } = evidenceOf(home).screens.get(surface.id);
    writeFileSync(join(out, "bindings.json"), JSON.stringify(await bindingsOf({ ...surface, locale: plan.locale }, controls), null, 1) + "\n");
  }
  console.log(surface.id, compiled.status === 0 ? "compiled" : `compile failed: ${compiled.stderr.slice(-300)}`, `${survey.statesSeconds ?? 0}s`, survey.notChosen?.length ? `not the one chosen: ${survey.notChosen.join(", ")}` : "");
}
