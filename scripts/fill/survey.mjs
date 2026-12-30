#!/usr/bin/env node
/**
 * Survey the screens a plan names, one after another, with no model and no window: the first step of filling a reference
 * (.agents/skills/omd-fill-reference/SKILL.md).
 *
 *   node scripts/fill/survey.mjs <plan.json> [--evidence <root>]
 *
 * plan.json: { "id", "locale", "surfaces": [{ "id", "url", "why", "viewport": "phone" | "desktop", "close"?: [selector] }] }
 * Writes <plan folder>/surveys.json: for each screen its evidence folder, or that the site refuses (it is then not asked again).
 * A screen already surveyed is skipped, so the script can be started again with the same plan.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { captureService } from "../workers/capture.mjs";

const args = process.argv.slice(2), at = args.indexOf("--evidence");
const planFile = resolve(args[0] ?? ""), plan = JSON.parse(readFileSync(planFile, "utf8"));
const capture = captureService({ browser: "headless", ...(at < 0 ? {} : { root: resolve(args[at + 1]) }) });
const out = resolve(dirname(planFile), "surveys.json"), done = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};

for (const { id, url, viewport = "phone", close } of plan.surfaces) {
  if (done[id]?.folder || done[id]?.refused) continue;
  const started = Date.now(), { text, isError } = await capture({ url, id: plan.id, locale: plan.locale, mode: "survey", viewport, close });
  const seconds = Math.round((Date.now() - started) / 1000);
  done[id] = text.startsWith("REFUSED") ? { url, refused: text.split("\n")[0], seconds } : isError ? { url, failed: text.slice(0, 300), seconds } : { url, viewport, folder: /output (\S+)/.exec(text)?.[1], seconds };
  writeFileSync(out, JSON.stringify(done, null, 1) + "\n");
  console.log(id, done[id].refused ? "refused" : isError ? "failed" : "ok", `${seconds}s`);
}
