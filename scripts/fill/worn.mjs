#!/usr/bin/env node
/**
 * Asks pages that were read before 3 January 2027 which face their letters are in, which those sweeps do not say, and nothing else:
 * one visit a page, no press, no picture. Another sweep would bring new values for everything.
 *
 *   node scripts/fill/worn.mjs <folder with plan.sweep.json> --only <screen,…>
 *   node scripts/fill/worn.mjs <the same folder> --settle [--write]
 *
 * The first writes <folder>/worn/<screen>.json, and compile.mjs takes the faces of that page from there. A page that was asked is not
 * asked again, and one that refuses is written down as a sweep does it (visits.mjs). The second holds the names in the reference
 * against the answers: a face these letters are in stays, one they are not in goes, and .verification.md says which and why.
 * Nothing else of the file changes; what a new reading would change besides is for file.mjs.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launchBrowser, REFUSED_EXIT } from "../../web/scripts/lib/open-browser.mjs";
import { parseV3 } from "../../web/scripts/lib/design-md-v3.mjs";
import { renderReference, writeReference } from "../design-md-v3/writer.mjs";
import { compile } from "./compile.mjs";
import { dayOf } from "./day.mjs";
import { isFor } from "./look.mjs";
import { ROOT, WEB } from "./page-model.mjs";
import { elementsOf, readLetters } from "./page-read.mjs";
import { moveTo } from "./shots.mjs";
import { arrive, facesOn, reach, snapshot, withoutAddress, wornOn } from "./sweep.mjs";
import { alone, refusedBefore, writeWhole } from "./visits.mjs";
import { sourceOf, textOf } from "./write.mjs";

const MOST = 12000;
/** { page, read, faces, letters }, or { refused }. */
export const lettersOn = (browser, surface) => arrive(browser, surface, async ({ page, context, width, fold }) => {
  const session = await context.newCDPSession(page), faces = await facesOn(page, session); await moveTo(page, 0);
  const els = elementsOf(await snapshot(session), { width, height: Math.min(await reach(page, fold), MOST), fold }); await wornOn(session, els, faces);
  return { url: page.url(), ...(await page.evaluate(() => ({ userAgent: navigator.userAgent }))), read: new Date().toISOString(), faces, letters: readLetters(els).map((l) => (l.words ? { ...l, words: withoutAddress(l.words) } : l)) };
});
/** One page. `read`: for the tests. */
export async function ask(browser, home, plan, surface, read = lettersOn) {
  const file = join(home, "worn", `${surface.id}.json`), shut = refusedBefore(home, surface), of = { asked: surface.url, viewport: surface.viewport ?? "phone", kind: surface.kind ?? "product" }; if (shut) return { code: shut.refused ? REFUSED_EXIT : 1, line: `${surface.id} was not opened: ${shut.why}` };
  if (existsSync(file)) return { code: 0, line: `${surface.id} was asked already, and is not opened again: ${file}` };
  const d = await read(browser, { locale: plan.locale, ...surface }).catch((error) => ({ failed: String(error).slice(0, 300) }));
  if (d.refused) { writeWhole(join(home, "sweep", surface.id, "tried.json"), { ...of, read: new Date().toISOString(), refused: d.refused }); return { code: REFUSED_EXIT, line: `${surface.id} refused: ${d.refused}` }; } if (d.failed) return { code: 1, line: `${surface.id} failed: ${d.failed}` };
  writeWhole(file, { ...of, ...d }); return { code: 0, line: `${surface.id}: ${d.letters.length} kinds of letters, in ${[...new Set(d.letters.flatMap((l) => l.worn ?? []).map((w) => w.face ?? (w.machine ? `${w.machine} of this machine` : `${w.unknown}, not told apart`)))].join(", ")}` };
}

/** Where a page had a face from: its one file, or how many and where; an address without its query. */
const filesOf = ({ faces, type }, face) => {
  const its = faces.filter((f) => f.family.toLowerCase() === face.toLowerCase()), fit = its.filter((f) => isFor(f.weight, type.weight)), some = fit.length ? fit : its, files = [...new Set(some.flatMap((f) => f.files).map((f) => f.replace(/\?.*$/, "")))], at = [...new Set(some.map((f) => f.weight.replace(" ", " to ")))].join(", "); let under = files[0]?.replace(/[^/]*$/, ""); while (under && !files.every((f) => f.startsWith(under))) under = under.replace(/[^/]*\/$/, "");
  return `registered at ${at}${files.length === 1 ? `, from ${files[0]}` : files.length ? `, from ${files.length} files under ${under}` : ", from no file that could be read"}`;
};
const SECTION = (day) => `## Faces, asked for by themselves — ${day}`;
/**
 * What the answers do to a reference: { problems, fm, lines, gone }. `before`: what sourceOf gives; `c`: the compiled reading, each of
 * its faces and controls with what the page said (`asked`).
 */
export function settle(before, c) {
  const fm = structuredClone(before.fm), problems = [...c.wrong], lines = [], gone = [], told = ({ of, n, url, viewport, type, words }) => { const all = of?.reduce((sum, w) => sum + w.n, 0); return `${words ? `"${words}"` : `${n} texts`}, ${type.size}px / ${type.weight}, on ${url} (${viewport}): ${of ? of.map((w) => `${w.n} of ${all} glyphs in ${w.face ?? (w.machine ? `${w.machine}, which is installed on the machine that read the page` : `a font of the page that calls itself ${w.unknown}, and the browser does not tell which name of the stack stands for it`)}`).join("; ") : "the browser did not say what they are in"}`; };
  for (const { role, face, asked } of c.faces) if (asked) { if (fm.tokens.typography?.family?.[role] !== face) problems.push(`fonts.roles.${role} is ${fm.tokens.typography?.family?.[role]} in the file, and the letters are in ${face}`); else lines.push(`- \`fonts.roles.${role}\`: ${face} stays. ${told(asked)}, ${filesOf(asked, face)}.`); }
  for (const { name, recipe, asked } of c.parts) if (recipe && asked) {
    const x = fm.tokens.components?.[name], had = x?.font, path = `components.${name}.typography`; if (!had) { problems.push(`there is no ${path}`); continue; }
    if (had === recipe.font) { const face = had.split(" / ")[2]; if (face) lines.push(`- \`${path}\`: ${face} stays. ${told(asked)}, ${filesOf(asked, face)}.`); continue; }
    if (!had.startsWith(`${recipe.font} / `)) { problems.push(`${path} is ${had}, and this reading gives ${recipe.font}: more than the face is another`); continue; }
    x.font = recipe.font; gone.push(`typography: ${had}`); lines.push(`- \`${path}\`: ${had.slice(recipe.font.length + 3)} is taken out of \`${had}\` (${c.read}). ${told(asked)}${asked.why && !asked.of ? `; ${asked.why}` : ""}.`);
  }
  return { problems, fm, lines, gone };
}
/** The section of the record, in the place of an earlier one of the same day. */
export function withFaces(record, lines, day, read) {
  const text = [SECTION(day), "", `The sweeps of ${read} say which faces a page had loaded, not which of them a text was set in. Each page below was opened once more on ${day}, in headless Chrome that says so, signed out, nothing pressed or sent, and the browser was asked in which font it had drawn these very letters. Only the face of each text, with its size and weight, was read from it. A space counts as a glyph.`, "", ...lines, ""].join("\n"), parts = record.split(/^(?=## )/m), at = parts.findIndex((p) => p.startsWith(`${SECTION(day)}\n`)); if (at < 0) parts.push(`\n${text}`); else parts[at] = `${text}\n`; return `${parts.join("").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`;
}
function settleIn(home, write) {
  const { id } = JSON.parse(readFileSync(join(home, "plan.sweep.json"), "utf8")), dir = join(WEB, "references", id), file = join(dir, "DESIGN.md"), now = readFileSync(file, "utf8"), before = sourceOf(id), c = compile(home, parseV3(now).frontmatter), { problems, fm, lines, gone } = settle(before, c), text = textOf({ fm, body: before.body }), made = renderReference(dir, text);
  const was = now.split("\n"), is = made.designMd.split("\n"), other = was.length !== is.length ? ["another number of lines"] : was.filter((l, i) => l !== is[i] && !gone.includes(l.trim())); problems.push(...made.problems, ...other.map((l) => `changes though nobody named it: ${l.trim().slice(0, 90)}`)); if (!lines.length) problems.push("no page of this reading was asked"); if (problems.length) return { problems };
  const days = [...new Set([...c.faces, ...c.parts].filter((x) => x.asked).map((x) => dayOf(x.asked.read)))]; if (write) { if (gone.length) writeReference(dir, text); for (const record of [join(dir, ".verification.md"), join(ROOT, "design-md", id, ".verification.md")]) if (existsSync(record)) writeFileSync(record, withFaces(readFileSync(record, "utf8"), lines, days.sort().at(-1), c.read)); } return { problems, lines };
}

if (process.argv[1]?.endsWith("fill/worn.mjs")) {
  if (process.argv[3] === "--settle") { const { problems, lines } = settleIn(resolve(process.argv[2]), process.argv[4] === "--write"); for (const p of problems) console.error(p); if (problems.length) process.exit(1); console.log(lines.join("\n")); process.exit(0); }
  const [folder, flag, list, ...more] = process.argv.slice(2), home = resolve(folder ?? "."), file = join(home, "plan.sweep.json"), plan = folder && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null, ids = (list ?? "").split(",").filter(Boolean);
  if (!plan || flag !== "--only" || !ids.length || more.length || ids.some((id) => !plan.surfaces.some((s) => s.id === id))) { console.error("nothing was opened: node scripts/fill/worn.mjs <folder with plan.sweep.json> --only <screen,…>"); process.exit(1); }
  const codes = [], done = await alone(home, async () => { const browser = await launchBrowser(); for (const surface of plan.surfaces) if (ids.includes(surface.id)) { const { code, line } = await ask(browser, home, plan, surface); codes.push(code); console.log(line); } await Promise.race([browser.close(), new Promise((go) => setTimeout(go, 5000))]); return {}; });
  if (done.busy) { console.error(done.busy); process.exit(1); } process.exit(codes.includes(1) ? 1 : Math.max(0, ...codes));
}
