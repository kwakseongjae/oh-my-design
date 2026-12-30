#!/usr/bin/env node
/**
 * Put a patch into a brand's file: the values from the compiled evidence, the words from the patch, and for each field the
 * claim that says on which screen and day it was read (.agents/skills/omd-fill-reference/SKILL.md, step 8).
 *
 *   node scripts/fill/apply.mjs <patch.json> [--write]
 *
 * The patch lies beside plan.json. Without --write nothing changes: it prints what would. It goes through
 * readReferenceSource and writeReference like every other tool, and then compares the result with the file as it was: a
 * field, a claim, a source or a line of text that changes and is not in the patch ends the run. Added without being named,
 * and printed as such: the surfaces and sources of the screens, the colour roles as lines of text, the contrast note the
 * format asks for, the rows of the proof table in .verification.md, and what the writer itself does to a file it rewrites.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { compileControl, proofMarkdown } from "../../web/scripts/compile-evidence.mjs";
import { parseV3, splitFrontmatter } from "../../web/scripts/lib/design-md-v3.mjs";
import { readReferenceSource } from "../../web/scripts/lib/reference-source.mjs";
import { contrastGaps, runLint } from "../design-md-v3/convert-legacy.mjs";
import { renderReference, writeReference } from "../design-md-v3/writer.mjs";
import { ROOT, WEB } from "./page-model.mjs";
import { evidenceOf } from "./parts.mjs";
import { fieldsOf, fillIn, problemsOf } from "./patch.mjs";

const yaml = createRequire(join(WEB, "package.json"))("js-yaml"), SCHEMA = { schema: yaml.JSON_SCHEMA };
const PHONE = "Product screens at phone width";

/** The older shape every tool edits: { fm, body }. */
export function sourceOf(id) {
  const { fmText, body } = splitFrontmatter(readReferenceSource(join(WEB, "references", id)).markdown);
  return { fm: yaml.load(fmText, SCHEMA), body };
}
const textOf = ({ fm, body }) => `---\n${yaml.dump(fm, { ...SCHEMA, lineWidth: -1, noRefs: true })}---\n${body}`;

/** Adds text at the end of a ### block of a section, making the block, or the section, when it is not there. */
export function addUnder(body, section, heading, text) {
  const lines = body.split("\n"), from = lines.findIndex((l) => l.trim() === `## ${section}`);
  if (from < 0) return `${body.trimEnd()}\n\n## ${section}\n\n### ${heading}\n\n${text}\n`;
  const next = lines.findIndex((l, i) => i > from && /^## /.test(l)), end = next < 0 ? lines.length : next;
  const at = lines.findIndex((l, i) => i > from && i < end && l.trim() === `### ${heading}`);
  let stop = end;
  if (at >= 0) { const h = lines.findIndex((l, i) => i > at && i < end && /^#{2,3} /.test(l)); stop = h < 0 ? end : h; }
  while (stop > from + 1 && !lines[stop - 1].trim()) stop--;
  const list = at >= 0 && /^- /.test(text) && /^- /.test(lines[stop - 1]);
  lines.splice(stop, 0, ...(at >= 0 ? [] : ["", `### ${heading}`]), ...(list ? [] : [""]), text);
  return lines.join("\n");
}

/** Every path at which two values differ. */
function differences(a, b, path = []) {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  const maps = [a, b].every((v) => v && typeof v === "object" && !Array.isArray(v));
  return maps ? [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => differences(a[k], b[k], [...path, k])) : [path.join("\u0000")];
}
/** Lines that went and lines that came, by diff. */
function lineChanges(before, after) {
  const dir = mkdtempSync(join(tmpdir(), "omd-fill-"));
  try {
    writeFileSync(join(dir, "a"), before); writeFileSync(join(dir, "b"), after);
    let out = ""; try { execFileSync("diff", ["-U0", join(dir, "a"), join(dir, "b")]); } catch (error) { out = String(error.stdout); }
    const lines = out.split("\n").slice(2).filter((l) => /^[-+]/.test(l));
    return { gone: lines.filter((l) => l[0] === "-").map((l) => l.slice(1)), come: lines.filter((l) => l[0] === "+").map((l) => l.slice(1)) };
  } finally { rmSync(dir, { recursive: true }); }
}

export function prepare(patch, evidence) {
  const { id } = patch, dir = join(WEB, "references", id), before = sourceOf(id);
  const problems = problemsOf(patch, evidence, before.fm);
  if (problems.length) return { problems };
  const fm = structuredClone(before.fm), tokens = fm.tokens, v2 = fm.verification_v2, added = [], named = new Set();
  let { body } = before;

  /* where: a surface and a source for each screen something is taken from */
  const placeOf = (screen) => {
    const known = v2.surfaces.find((s) => s.url === screen.url && s.inspected === screen.date);
    const fresh = (list, name) => (list.some((x) => x.id === name) ? `${name}-${screen.date.slice(0, 7)}` : name);
    const surface = known ?? { id: fresh(v2.surfaces, screen.id), kind: "product", url: screen.url, inspected: screen.date };
    if (!known) { v2.surfaces.push(surface); added.push(`surface ${surface.id}`); }
    const read = v2.sources.find((s) => s.url === screen.url && s.captured === screen.date && s.kind === "product-surface") ?? { id: fresh(v2.sources, `${surface.id}-live`), kind: "product-surface", url: screen.url, captured: screen.date };
    if (!v2.sources.includes(read)) { v2.sources.push(read); added.push(`source ${read.id}`); }
    if (screen.date > v2.checked) v2.checked = screen.date;
    return { surface_id: surface.id, source_id: read.id };
  };
  const fields = fieldsOf(patch, evidence, before.fm, placeOf);
  const claim = (path, value) => { v2.claims[`tokens.${path}`] = value; }, unclaim = (path) => { delete v2.claims[`tokens.${path}`]; };
  /** Fields one measurement reads together: what it no longer finds goes with its claim, what it does not speak of stays. */
  const over = (path, old, next, together) => {
    const kept = Object.fromEntries(Object.entries(old).filter(([k]) => { const gone = together.includes(k) && next[k] === undefined; if (gone) unclaim(`${path}.${k}`); return !gone; }));
    return { ...kept, ...next };
  };
  const REST = ["bg", "fg", "border", "radius", "width", "height", "padding", "size", "font", "shadow", "opacity"];

  /* values */
  for (const { name, value, claim: c } of fields.colors) { (tokens.colors ??= {})[name] = value; claim(`colors.${name}`, c); named.add(`colors.${name}`); }
  for (const { name, value, claim: c } of fields.rounded) { (tokens.rounded ??= {})[name] = value; claim(`rounded.${name}`, c); named.add(`rounded.${name}`); }
  for (const { name, value, claim: c } of fields.typography) { const old = tokens.typography?.[name]; (tokens.typography ??= {})[name] = old ? over(`typography.${name}`, old, value, ["lineHeight"]) : value; for (const k of Object.keys(value)) claim(`typography.${name}.${k}`, c); named.add(`typography.${name}`); }
  for (const { name, before: place, replace, values, claims } of fields.components) {
    const entries = Object.entries((tokens.components ??= {}));
    const old = replace ? tokens.components[name] : null, earlier = old && Object.keys(old).some((k) => ["hover", "pressed", "focus", "disabled", "selected"].includes(k) && values[k] === undefined);
    if (earlier && old.states) values.states += `; before that: ${old.states}`;
    const next = old ? over(`components.${name}`, old, values, REST) : values, at = place ? entries.findIndex(([k]) => k === place) : -1;
    if (replace) tokens.components[name] = next;
    else { entries.splice(at < 0 ? entries.length : at, 0, [name, next]); tokens.components = Object.fromEntries(entries); }
    for (const [k, c] of Object.entries(claims)) claim(`components.${name}.${k}`, c);
    named.add(`components.${name}`);
  }

  /* faces: the older shape has only their roles, so the block itself goes over beside it */
  let overlay;
  if (patch.faces?.length) {
    const { roles: _, ...fonts } = structuredClone(parseV3(readFileSync(join(dir, "DESIGN.md"), "utf8")).frontmatter.fonts ?? {});
    for (const f of patch.faces) {
      const screen = evidence.screens.get(f.screen), from = parseV3(readFileSync(join(WEB, "references", f.like, "DESIGN.md"), "utf8")).frontmatter.fonts?.faces ?? {};
      const like = Object.entries(from).find(([k]) => k.toLowerCase().replace(/ variable$/, "") === f.family.toLowerCase().replace(/ variable$/, ""))?.[1];
      if (!like) return { problems: [`faces: ${f.like} has no record of ${f.family}`] };
      if (!fonts.faces?.[f.family]) (fonts.faces ??= {})[f.family] = { ...(like.name && like.name !== f.family ? { name: like.name } : {}), scripts: like.scripts, evidence: ["live-surface-use"], surface: f.surface ?? new URL(screen.url).hostname, platforms: ["web"], source: like.source, licence: like.licence, distribution: like.distribution, note: fillIn(f.note, evidence) };
      ((tokens.typography ??= {}).family ??= {})[f.role] = f.family;
      claim(`typography.family.${f.role}`, { ...placeOf(screen), method: "computed-style", captured: screen.date });
      named.add(`fonts.roles.${f.role}`); named.add(`fonts.faces.${f.family}`);
    }
    overlay = { fonts };
  }

  /* words */
  const came = [], went = [], say = (section, heading, text) => { body = addUnder(body, section, heading, text); came.push(`### ${heading}`, `## ${section}`, ...text.split("\n")); };
  for (const { name, value, role, screen } of fields.colors) say("Colors", PHONE, `- **${name}** (\`${value}\`): ${role.replace(/\.?$/, ".")} Read on ${new URL(screen.url).hostname}, ${screen.date}.`);
  for (const s of patch.sentences ?? []) {
    const text = fillIn(s.text, evidence);
    if (s.heading) { say(s.section, s.heading, text); continue; }
    if (body.split(s.replace).length !== 2) return { problems: [`sentences: the words to replace are there ${body.split(s.replace).length - 1} times: "${s.replace.slice(0, 60)}"`] };
    const old = body.split("\n").filter((l) => s.replace.split("\n").some((part) => part && l.includes(part)));
    body = body.replace(s.replace, () => text);
    went.push(...old); came.push(...old.map((l) => l.replace(s.replace, () => text)).flatMap((l) => l.split("\n")), ...text.split("\n"));
  }
  /* a value that was replaced may still stand in a sentence: the patch has to say what becomes of it */
  const old = (group, name) => before.fm.tokens[group]?.[name];
  const stale = [...fields.colors.filter((c) => c.replace).map((c) => [c.name, old("colors", c.name)]), ...fields.typography.filter((t) => t.replace).map((t) => [t.name, String(old("typography", t.name).size)])]
    .flatMap(([name, value]) => body.split("\n").filter((l) => l.toLowerCase().includes(String(value).toLowerCase()) && !came.includes(l)).map((l) => `the text may still give ${name} as ${value}: ${l.trim().slice(0, 80)}`));

  /* a contrast below 4.5:1 is stated, as the format asks */
  const low = contrastGaps(runLint(renderReference(dir, textOf({ fm, body }), { overlay }).designMd)).filter((note) => fields.components.some(({ name }) => note.includes(`\`${name}\``)));
  const governance = body.split(/^## Governance$/m)[1] ?? "";
  if (/^### Known Gaps$/m.test(governance)) for (const note of low) { say("Governance", "Known Gaps", note); added.push(`known gap: ${note.slice(2, 60)}`); }
  else added.push(...low.map((note) => `known gap: ${note.slice(2, 60)}`)), came.push("## Governance", "### Known Gaps", ...low);

  const text = textOf({ fm, body }), made = renderReference(dir, text, { overlay });
  if (made.problems.length) return { problems: made.problems };

  /* nothing else may have changed: against the file on disk, less what the writer does to an unpatched one */
  const disk = { md: readFileSync(join(dir, "DESIGN.md"), "utf8"), side: JSON.parse(readFileSync(join(dir, "reference.json"), "utf8")) };
  const plain = renderReference(dir, textOf(before)), own = lineChanges(disk.md, plain.designMd), side = JSON.parse(made.sidecarJson), strays = [];
  const V3 = { bg: "backgroundColor", fg: "textColor", radius: "rounded", font: "typography" };
  const covered = (path) => [...named].some((n) => path === n || path.startsWith(`${n}\u0000`.replaceAll(".", "\u0000")) || path === n.replaceAll(".", "\u0000"));
  for (const path of differences(parseV3(plain.designMd).frontmatter, parseV3(made.designMd).frontmatter)) if (!covered(path)) strays.push(`field ${path.replaceAll("\u0000", ".")}`);
  const prose = lineChanges(parseV3(plain.designMd).body, parseV3(made.designMd).body), may = (line, list) => !line.trim() || list.some((l) => l.trim() === line.trim());
  for (const line of prose.gone) if (!may(line, went)) strays.push(`line gone: ${line.slice(0, 90)}`);
  for (const line of prose.come) if (!may(line, came)) strays.push(`line come: ${line.slice(0, 90)}`);
  const claimed = new Set([...new Set([...Object.keys(v2.claims), ...Object.keys(before.fm.verification_v2.claims)])].filter((k) => JSON.stringify(v2.claims[k]) !== JSON.stringify(before.fm.verification_v2.claims[k])));
  const paths = new Set([...claimed].map((k) => k.replace(/^tokens\./, "").replace(/^typography\.family\./, "fonts.roles.").replace(/^(components\.[^.]+\.)(\w+)$/, (_, a, b) => a + (V3[b] ?? b)).replace(/^(typography\.[^.]+\.)(\w+)$/, (_, a, b) => a + ({ size: "fontSize", weight: "fontWeight", family: "fontFamily" }[b] ?? b))));
  for (const path of differences(disk.side.verification_v2.claims, side.verification_v2.claims)) { const [key] = path.split("\u0000"); if (!paths.has(key)) strays.push(`claim ${key}`); }
  for (const list of ["surfaces", "sources"]) if (JSON.stringify(disk.side.verification_v2[list]) !== JSON.stringify(side.verification_v2[list].slice(0, disk.side.verification_v2[list].length))) strays.push(`${list} that were there`);
  for (const key of ["catalog", "tokens", "fonts"]) if (differences(disk.side[key] ?? null, side[key] ?? null).length) strays.push(`reference.json ${key}`);
  return { stale, problems: strays.map((s) => `changes though the patch does not name it: ${s}`), dir, text, overlay, made, disk, added, fields, own: [...own.gone.map((l) => `-${l}`), ...own.come.map((l) => `+${l}`)].filter((l) => l.length > 1) };
}

/** The measured rows as the record keeps them: the gate accepts "no brand change" only beside the control's own row. */
export function proofOf({ fields }) {
  const rows = fields.components.flatMap(({ name, item, others }) => [[name, item], ...others.map(([k, o]) => [`${name} (${k})`, o.item])]).map(([key, item]) => ({ ...item.raw, key }));
  const screens = [...new Set([...fields.components, ...fields.colors, ...fields.typography, ...fields.rounded].flatMap(({ screen, others }) => [screen, ...(others ?? []).map(([, o]) => o.screen)]))];
  if (!screens.length) return null;
  const date = screens.map((s) => s.date).sort().at(-1), heading = `## Proof — ${date}, product screens at phone width`;
  return { heading, text: [heading, "", "Headless Chrome that says so, signed out, no form sent; one load a screen, a second for the stylesheet's names. Hover on a phone page is a mouse on a page made for touch: the reading stays in the table below and is not given as a value.", "", ...screens.map((s) => `- ${s.url} · ${s.viewport} · ${s.date}`), "",
    ...(rows.length ? [proofMarkdown(rows, rows.map(compileControl)), "As a person sees them, with the label's own ink and weight, and the names the site's stylesheet gives:", ...fields.components.map(({ name, item }) => `- \`${name}\`: ${Object.entries(item.values).filter(([k]) => k !== "type").map(([k, v]) => `${k} ${v}`).join(", ")}${Object.values(item.bound).filter((b) => b.now).length ? `; ${Object.values(item.bound).filter((b) => b.now).map((b) => `\`${b.css}\``).join(" ")}` : ""}`), ""] : []),
    ...(fields.colors.length + fields.typography.length + fields.rounded.length ? ["Tokens and where each was seen:", ...fields.colors.map((c) => `- \`${c.name}\` ${c.value}: ${c.claim.selector}`), ...fields.typography.map((t) => `- \`${t.name}\` ${t.value.size} / ${t.value.weight}${t.value.lineHeight ? ` / ${t.value.lineHeight}` : ""}: ${t.screen.id}`), ...fields.rounded.map((r) => `- \`${r.name}\` ${r.value}px: ${r.screen.id}`), ""] : [])].join("\n") };
}

if (process.argv[1]?.endsWith("fill/apply.mjs")) {
  const args = process.argv.slice(2), file = resolve(args.find((a) => !a.startsWith("--")) ?? ""), patch = JSON.parse(readFileSync(file, "utf8"));
  const result = prepare(patch, evidenceOf(dirname(file)));
  if (result.problems.length) { console.error(`${patch.id}: refused\n${result.problems.map((p) => `- ${p}`).join("\n")}`); process.exit(1); }
  const { gone, come } = lineChanges(result.disk.md, result.made.designMd), shown = [...gone.map((l) => `-${l}`), ...come.map((l) => `+${l}`)].filter((l) => l.length > 1);
  console.log(shown.slice(0, 140).join("\n") + (shown.length > 140 ? `\n… ${shown.length - 140} more lines` : ""));
  console.log(`\n${patch.id}: ${gone.length} lines go, ${come.length} come. Added without being named: ${[...result.added, "proof rows in .verification.md"].join("; ")}.${result.own.length ? ` The writer's own, also without a patch: ${result.own.slice(0, 4).join(" | ")}.` : ""}`);
  for (const line of result.stale) console.log(`LOOK · ${line}`);
  if (!args.includes("--write")) { console.log("Dry run. Add --write to put it into the file."); process.exit(0); }
  writeReference(result.dir, result.text, { overlay: result.overlay });
  const proof = proofOf(result);
  for (const dir of [result.dir, join(ROOT, "design-md", patch.id)]) {
    const record = join(dir, ".verification.md");
    if (!proof || !existsSync(record)) continue;
    const kept = readFileSync(record, "utf8").split(/^(?=## )/m).filter((part) => !part.startsWith(`${proof.heading}\n`)).join("");
    writeFileSync(record, `${kept.trimEnd()}\n\n${proof.text}`);
  }
  console.log("written");
}
