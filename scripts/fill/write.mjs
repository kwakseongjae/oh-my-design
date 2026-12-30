/**
 * A compiled reading put into a brand's file. Values go with the claim that says where each was read, the prose goes into its
 * sections, and what only tells how something was measured goes over to .verification.md beside the file, word for word.
 *
 * Everything passes through readReferenceSource and writeReference, like every tool that edits a reference. The result is then
 * held against the file as it was: a field, a claim, a source or a line that changed and that nobody named is a problem.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseV3, splitFrontmatter } from "../../web/scripts/lib/design-md-v3.mjs";
import { readReferenceSource } from "../../web/scripts/lib/reference-source.mjs";
import { contrastGaps, runLint } from "../design-md-v3/convert-legacy.mjs";
import { renderReference, writeReference } from "../design-md-v3/writer.mjs";
import { ROLES } from "./compile.mjs";
import { ROOT, WEB } from "./page-model.mjs";

const yaml = createRequire(join(WEB, "package.json"))("js-yaml"), SCHEMA = { schema: yaml.JSON_SCHEMA };
const HEAD = { surface: "Grounds", text: "Text", line: "Lines", accent: "Accents", status: "Status" }, LONG_STATES = 100, LONG_LINE = 140;
/** Words that tell how something was measured. A long line without them is about the design, and stays. */
const AUDIT = /\d{4}-\d\d-\d\d|\b(?:measured|matched|captured?|captures|sampled?|probed?|computed|re-?read|the capture)\b/i;

/** The older shape every tool edits: { fm, body }. */
export function sourceOf(id) { const { fmText, body } = splitFrontmatter(readReferenceSource(join(WEB, "references", id)).markdown); return { fm: yaml.load(fmText, SCHEMA), body }; }
export const textOf = ({ fm, body }) => `---\n${yaml.dump(fm, { ...SCHEMA, lineWidth: -1, noRefs: true })}---\n${body}`;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Every path at which two values differ. */
function differences(a, b, path = []) { if (JSON.stringify(a) === JSON.stringify(b)) return []; const maps = [a, b].every((v) => v && typeof v === "object" && !Array.isArray(v)); return maps ? [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => differences(a[k], b[k], [...path, k])) : [path.join(".")]; }
/** Lines that went and lines that came, by diff. */
export function lineChanges(before, after) {
  const dir = mkdtempSync(join(tmpdir(), "omd-fill-"));
  try { writeFileSync(join(dir, "a"), before); writeFileSync(join(dir, "b"), after); let out = ""; try { execFileSync("diff", ["-U0", join(dir, "a"), join(dir, "b")]); } catch (error) { out = String(error.stdout); } const lines = out.split("\n").slice(2).filter((l) => /^[-+]/.test(l)); return { gone: lines.filter((l) => l[0] === "-").map((l) => l.slice(1)), come: lines.filter((l) => l[0] === "+").map((l) => l.slice(1)) }; }
  finally { rmSync(dir, { recursive: true }); }
}

/**
 * The Korean of what the file says in English, for its page: web/src/data/brand-parts/<id>.json. Every colour, step, part and word
 * in round brackets has one, and only one; a page is no place for backticks.
 */
export function koreanOf(c) {
  const problems = [], ko = (what, said) => { if (!said) problems.push(`${what} has no Korean`); else if (said.includes("`")) problems.push(`${what}: the Korean has a backtick in it`); return said; }, slots = {}, name = (value) => c.colors.find((x) => x.token && x.value === value)?.name ?? value;
  for (const p of c.parts) for (const [en, said] of Object.entries(p.slots)) { if (slots[en] && slots[en] !== said) problems.push(`"${en}" is ${slots[en]} in one part and ${said} in another`); slots[en] = ko(`"${en}"`, said); }
  return { problems, words: { read: c.read, colors: Object.fromEntries(c.colors.map((x) => [x.token ? x.name : x.value, ko(x.name, x.use.ko)])), type: Object.fromEntries(c.type.map((t) => [t.name, ko(t.name, t.use.ko)])), parts: Object.fromEntries(c.parts.map((p) => [p.title.en, { title: ko(p.name, p.title.ko), use: ko(p.name, p.use.ko), on: name(p.on) }])), slots } };
}

/* ─────────── the body ─────────── */

/** The section of a heading, up to the next one of its level or above. */
function cutOut(body, heading) { const level = /^#+/.exec(heading)[0].length, lines = body.split("\n"), from = lines.indexOf(heading); if (from < 0) return null; let to = from + 1; while (to < lines.length && !(/^#{1,6} /.test(lines[to]) && /^#+/.exec(lines[to])[0].length <= level)) to++; return { from, to, text: lines.slice(from, to).join("\n").trim() }; }
const under = (body, heading, text) => { const lines = body.split("\n"), at = lines.indexOf(heading); if (at < 0) return `${body.trimEnd()}\n\n${heading}\n\n${text}\n`; // What stands right under the section's own heading stays there; ours comes after it, before the next heading.
  let to = at + 1; while (to < lines.length && !/^#{2,3} /.test(lines[to])) to++; lines.splice(to, 0, text, ""); return lines.join("\n"); };
const address = (url) => url.replace(/^https?:\/\//, "").replace(/\/?(?:\?.*)?$/, "");
const standing = ({ beside, across, down } = {}) => [beside > 1 && `${beside} stand beside each other${across ? `, ${across}px apart` : ""}`, down && `${down}px to the one below`].filter(Boolean).join("; ").replace(/^./, (x) => x.toUpperCase());

/** Our own sections, by heading: written new every time, so that a second run replaces the first. */
function sections(c) {
  return [
    ["## Overview", "### Visual Theme & Atmosphere", [c.look.line.en, "", c.look.paragraph.en, "", ...c.look.points.map((p) => `- ${p.en}`), "", "This is our reading of the screens, not the company's own words.", ...(c.look.scope ? ["", c.look.scope.en] : [])]],
    ...c.scales.map((s) => [s.under, `### ${s.title.en}`, [s.use.en, "", ...s.rows.map((r) => `- ${r.name}: ${r.values.map((v) => `${v.what} \`${v.value}\``).join(", ")}`)]]),
    ["## Colors", "### By role", ROLES.flatMap((r) => { const list = c.colors.filter((v) => v.role === r); return list.length ? [`**${HEAD[r]}**`, ...list.map((v) => (v.token ? `- \`${v.name}\` (\`${v.value}\`): ${v.use.en}` : `- \`${v.value}\`: ${v.use.en}`)), ""] : []; })],
    ["## Layout", "### Pictures", c.pictures.map((p) => `- ${p.kind[0].toUpperCase()}${p.kind.slice(1)}, in ${p.where.split(", ").map((n) => c.parts.find((x) => x.name === n)?.title.en ?? n).join("; ")}: ${p.note.en}`)],
    ["## Layout", "### Columns and margins", c.layout.map((l) => `- ${address(l.url)}, ${l.width} wide: ${[l.column && `content ${l.column}px`, l.side && `${l.side}px from the edge`, l.between.length && `${l.between.join(", ")}px between blocks`, l.pictures !== undefined && `pictures covered ${Math.round(l.pictures * 100)}% of the page when it was read`].filter(Boolean).join("; ")}`)],
    ["## Components", "### Main button and field", c.states.map((s) => `- ${s.kind === "button" ? "Button" : "Field"} "${s.words}", ${s.w} × ${s.h}px, ${s.viewport}: ${["hover", "pressed", "focus"].filter((k) => s[k]).map((k) => `${k}: ${s[k]}`).join("; ")}.`)],
    ...[...c.parts].reverse().map((p) => ["## Components", `### ${p.title.en}`, [[p.use.en, standing(p.stands) && `${standing(p.stands)}.`].filter(Boolean).join(" "), "", ...p.lines]]),
    ["## Components", "### How the parts below are written", ["Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there."]],
  ].filter(([, , lines]) => lines.length).map(([section, heading, lines]) => [section, heading, `${heading}\n\n${lines.join("\n").trim()}`]);
}

export function prepare(id, c) {
  const dir = join(WEB, "references", id), before = sourceOf(id), fm = structuredClone(before.fm), { tokens, verification_v2: v2 } = fm, named = new Set(), added = [], korean = koreanOf(c), problems = [...c.wrong, ...korean.problems], moved = [], came = [], went = []; let { body } = before;
  if (problems.length) return { problems };

  /* where: a surface and a source for each screen, and for each published file */
  const have = (list, item, same) => { const known = list.find(same); if (known) return known; const id = list.some((x) => x.id === item.id) ? `${item.id}-${(item.inspected ?? item.captured).slice(0, 7)}` : item.id; const fresh = { ...item, id }; list.push(fresh); added.push(id); return fresh; };
  const placeOf = (from) => {
    if (from.date > v2.checked) v2.checked = from.date;
    if (from.kind === "published") { const surface = have(v2.surfaces, { id: slug(from.name), kind: "design-system", url: from.url, inspected: from.date }, (s) => s.id === slug(from.name)), source = have(v2.sources, { id: `${slug(from.name)}-${slug(from.version)}-${slug(from.url.split("/").at(-1))}`, kind: "official-doc", url: from.url, captured: from.date }, (s) => s.url === from.url && s.captured === from.date); return { surface_id: surface.id, source_id: source.id }; }
    const surface = have(v2.surfaces, { id: from.screen, kind: from.surface, url: from.url, inspected: from.date }, (s) => s.url === from.url && s.inspected === from.date), source = have(v2.sources, { id: `${from.screen}-live`, kind: "product-surface", url: from.url, captured: from.date }, (s) => s.url === from.url && s.captured === from.date && s.kind === "product-surface"); return { surface_id: surface.id, source_id: source.id };
  };
  const claim = (path, from, selector) => { v2.claims[`tokens.${path}`] = { ...placeOf(from), method: from.kind === "published" ? "official-doc" : "computed-style", ...(selector ?? from.pointer ? { selector: selector ?? from.pointer } : {}), captured: from.date }; };

  /* values: a name that is there already with this value keeps its claim */
  const first = (stack) => String(stack).split(",")[0].replace(/["']/g, "").trim().toLowerCase(), stackOf = (family) => Object.values(before.fm.tokens.typography ?? {}).map((t) => t?.family).find((stack) => typeof stack === "string" && first(stack) === first(family)) ?? family;
  for (const x of c.colors) if (x.token && tokens.colors?.[x.name] === undefined) { (tokens.colors ??= {})[x.name] = x.value; claim(`colors.${x.name}`, x.from); named.add(`colors.${x.name}`); }
  for (const t of c.type) { const old = tokens.typography?.[t.name]; if (old) { if (!old.use) { old.use = t.use.en; claim(`typography.${t.name}.use`, t.from); named.add(`typography.${t.name}.use`); } continue; } if (t.line === "normal") { problems.push(`${t.name}: a line height of "normal" is no value; leave the step out or take one that has a line height`); continue; }
    const value = { size: t.size, weight: t.weight, lineHeight: `${t.line}px`, ...(t.track ? { tracking: `${t.track}px` } : {}), ...(t.family ? { family: stackOf(t.family) } : {}), use: t.use.en }; (tokens.typography ??= {})[t.name] = value; for (const k of Object.keys(value)) claim(`typography.${t.name}.${k}`, t.fromOf?.[k] ?? t.from); named.add(`typography.${t.name}`); }
  for (const r of c.rounded) if (tokens.rounded?.[r.name] === undefined) { (tokens.rounded ??= {})[r.name] = r.value; claim(`rounded.${r.name}`, r.from); named.add(`rounded.${r.name}`); }
  const fresh = [...c.parts.filter((p) => p.recipe).map((p) => ({ name: p.name, values: { ...p.recipe, use: p.use.en }, from: () => p.from, at: `${p.cut.replace(/^sweep\/|\.png$/g, "").replace("/parts/", " part ")}` })), ...c.controls.map((x) => ({ name: x.name, values: x.values, from: (k) => x.from[k] ?? Object.values(x.from)[0] }))];
  for (const x of fresh) { if (tokens.components?.[x.name] && !/ part |^(?:npm|gh|rootage):/.test(v2.claims[`tokens.components.${x.name}.type`]?.selector ?? "")) { problems.push(`${x.name} is in the file already, from another reading`); continue; } (tokens.components ??= {})[x.name] = x.values; for (const k of Object.keys(x.values)) claim(`components.${x.name}.${k}`, x.from(k), x.at); named.add(`components.${x.name}`); }

  /* what only tells how something was measured goes over to the evidence */
  const over = (what, text) => moved.push({ what, text }), take = (from, to, what, put) => { const lines = body.split("\n"), gone = lines.splice(from, to - from, ...(put ? [put] : [])); went.push(...gone); if (put) came.push(...put.split("\n")); over(what, gone.join("\n").trim()); body = lines.join("\n"); };
  // The account of a control's states: the states themselves are fields beside it. Where there are none, a few words of ours stay.
  const STATES = ["hover", "pressed", "active", "focus", "disabled", "selected", "checked"]; for (const [name, x] of Object.entries(tokens.components ?? {})) { if (String(x.states ?? "").length <= LONG_STATES || !AUDIT.test(x.states)) continue; const has = STATES.some((k) => x[k]); if (!has && !c.short[name]) { problems.push(`${name}: its states stand only in a long account; give a few words for it under "short"`); continue; } over(`\`${name}\`, states`, x.states); named.add(`components.${name}.states`); if (has) { delete x.states; delete v2.claims[`tokens.components.${name}.states`]; } else x.states = c.short[name]; }
  // A second run finds things moved already: what stands in the evidence, or has its new words in the file, is done.
  const kept = existsSync(join(dir, ".verification.md")) ? readFileSync(join(dir, ".verification.md"), "utf8") : "", done = (at, put) => (put ? body.includes(put) : kept.includes(/^#/.test(at) ? `### From: ${at.replace(/^#+ /, "")}\n` : at));
  const wasOurs = /^This is our reading of the screens, not the company's own words\.$/m;
  for (const m of c.moves) { const { at, put } = typeof m === "string" ? { at: m } : m; if (done(at, put)) continue; if (/^#/.test(at)) { const s = cutOut(body, at); if (s) take(s.from, s.to, at.replace(/^#+ /, ""), put); else problems.push(`there is no "${at}" to move`); continue; } const lines = body.split("\n"), hits = lines.flatMap((l, i) => (l.startsWith(at) ? [i] : [])); if (hits.length !== 1) problems.push(`"${at.slice(0, 50)}" begins ${hits.length} lines`); else take(hits[0], hits[0] + 1, "a line", put); }
  { const s = cutOut(body, "### Visual Theme & Atmosphere"); if (s && !wasOurs.test(s.text)) take(s.from, s.to, "Visual Theme & Atmosphere"); }
  for (let i; (i = body.split("\n").findIndex((l) => /^- (?:Pointer s|S)tates: /.test(l) && l.length > LONG_LINE && AUDIT.test(l))) >= 0;) { const lines = body.split("\n"), name = lines.slice(0, i).reverse().find((l) => /^\*\*|^###/.test(l)) ?? ""; take(i, i + 1, `${name.replace(/[*#]/g, "").trim()}, states`); }
  for (let i; (i = body.split("\n").findIndex((l) => /^\*\*Verified:\*\*/.test(l))) >= 0;) { const lines = body.split("\n"); let from = i, to = i; while (from > 0 && (!lines[from - 1].trim() || lines[from - 1].trim() === "---")) from--; while (to < lines.length && !/^#/.test(lines[to])) to++; take(from + 1, to, "how it was verified"); }

  // A list of sources kept as a comment was never part of what one reads.
  for (let i; (i = body.split("\n").findIndex((l) => l.trim() === "<!--")) >= 0;) { const to = body.split("\n").findIndex((l, n) => n > i && l.trim() === "-->"); if (to < 0) break; take(i, to + 1, "a comment with sources"); }

  /* our sections */
  for (const [section, heading, text] of sections(c)) { const old = cutOut(body, heading); if (old) { const lines = body.split("\n"); went.push(...lines.splice(old.from, old.to - old.from)); body = lines.join("\n"); } body = under(body, section, `${text}\n`); came.push(section, ...text.split("\n")); }
  body = body.replace(/\n{3,}/g, "\n\n");

  /* a contrast below 4.5:1 is stated, as the format asks */
  const low = contrastGaps(runLint(renderReference(dir, textOf({ fm, body })).designMd)).filter((note) => fresh.some(({ name }) => note.includes(`\`${name}\``)) && !body.includes(note)); if (low.length) { body = under(body, "### Known Gaps", low.join("\n")); came.push("## Governance", "### Known Gaps", ...low); }
  const text = textOf({ fm, body }), made = renderReference(dir, text); problems.push(...made.problems);

  /* nothing else may have changed */
  const disk = { md: readFileSync(join(dir, "DESIGN.md"), "utf8"), side: JSON.parse(readFileSync(join(dir, "reference.json"), "utf8")) }, side = JSON.parse(made.sidecarJson), plain = renderReference(dir, textOf(before)), covered = (path) => [...named].some((n) => path === n || path.startsWith(`${n}.`)), strays = [];
  for (const path of differences(parseV3(plain.designMd).frontmatter, parseV3(made.designMd).frontmatter)) if (!covered(path)) strays.push(`field ${path}`);
  const prose = lineChanges(parseV3(plain.designMd).body, parseV3(made.designMd).body), may = (line, list) => !line.trim() || list.some((l) => l.trim() === line.trim()); for (const line of prose.gone) if (!may(line, went) && !may(line, came)) strays.push(`line gone: ${line.slice(0, 90)}`); for (const line of prose.come) if (!may(line, came)) strays.push(`line come: ${line.slice(0, 90)}`);
  for (const path of differences(disk.side.verification_v2.claims, side.verification_v2.claims)) if (!covered(path)) strays.push(`claim ${path}`);
  for (const list of ["surfaces", "sources"]) if (JSON.stringify(disk.side.verification_v2[list]) !== JSON.stringify(side.verification_v2[list].slice(0, disk.side.verification_v2[list].length))) strays.push(`${list} that were there`);
  for (const key of ["catalog", "tokens", "fonts"]) if (differences(disk.side[key] ?? null, side[key] ?? null).length) strays.push(`reference.json ${key}`);
  problems.push(...strays.map((s) => `changes though nobody named it: ${s}`));
  // Read on these screens, now or in an earlier run of the same day.
  const ours = (path, from) => { const known = v2.claims[`tokens.${path}`], source = known && v2.sources.find((s) => s.id === known.source_id); return source?.url === from.url && known.captured === from.date; };
  return { problems, dir, text, made, disk, added, moved, ours, low, words: korean.words };
}

/** The record beside the file: where each new thing was read, and what was moved out of the file. */
function recordOf(c, { moved, ours }) {
  const at = (from) => (from.kind === "published" ? `\`${from.pointer}\`` : from.screen), proof = [`## Proof — ${c.read}, whole screens`, "", "Headless Chrome that says so, signed out, nothing pressed or sent. A value is the computed style of what was painted or, where a pointer stands beside it, what the company publishes.", "", ...c.sweeps.map((l) => `- ${l.screen}: ${l.url} · ${l.width} wide · ${l.date} · sweep ${l.hash}${l.kind === "design-system" ? " · the system's own documentation, only the parts it names" : ""}${l.system ? ` · ${l.system.shared} of its custom properties have the name of a published one; ${l.system.differ.length ? `${l.system.differ.length} differ: ${[...l.system.differ].sort((a, b) => a.page.length - b.page.length).slice(0, 2).map((d) => `\`${d.name}\` is ${d.page.slice(0, 60)}, published ${d.published.at(-1).slice(0, 60)}`).join("; ")}${l.system.differ.length > 2 ? " and others" : ""}` : "all have its value"}` : ""}`), "",
    ...c.colors.filter((x) => !x.token || ours(`colors.${x.name}`, x.from)).map((x) => `- \`${x.token ? x.name : x.value}\`${x.token ? ` ${x.value}` : ""}: ${at(x.from)}${x.area >= 0.001 ? `, ${Math.round(x.area * 1000) / 10}% of what is seen` : ""}${x.letters >= 0.001 ? `, ${Math.round(x.letters * 1000) / 10}% of the letters` : ""}`), ...c.type.filter((t) => ours(`typography.${t.name}.size`, t.from)).map((t) => `- \`${t.name}\` ${t.size}px / ${t.weight} / ${t.line}px: ${at(t.from)}`), ...c.rounded.filter((r) => ours(`rounded.${r.name}`, r.from)).map((r) => `- \`${r.name}\` ${r.value}px: ${at(r.from)}`), ...c.scales.map((s) => `- ${s.title.en}: ${s.rows.flatMap((r) => r.values.map((v) => at(v.from))).join(", ")}`), ...c.parts.map((p) => `- ${p.title.en}: ${p.cut.replace(/^sweep\/|\.png$/g, "").replace("/parts/", ", part ")}, ${p.w} × ${p.h}px`), ""].join("\n");
  return { proof, moved: moved.length ? [`## Moved out of DESIGN.md — ${c.read}`, "", "How values were measured and corrected, word for word as it stood in the file.", "", ...moved.flatMap(({ what, text }) => [`### From: ${what}`, "", text.replace(/^(#{1,4}) /gm, "#### ").replace(/^---$/gm, ""), ""])].join("\n") : "" };
}

export function put(id, c, result) {
  writeReference(result.dir, result.text); const words = join(WEB, "src/data/brand-parts"); mkdirSync(words, { recursive: true }); writeFileSync(join(words, `${id}.json`), `${JSON.stringify(result.words, null, 1)}\n`); const { proof, moved } = recordOf(c, result);
  for (const dir of [result.dir, join(ROOT, "design-md", id)]) { const record = join(dir, ".verification.md"); if (!existsSync(record)) continue; const old = readFileSync(record, "utf8").split(/^(?=## )/m), at = old.findIndex((p) => p.startsWith(`${proof.split("\n")[0]}\n`)); if (at < 0) old.push(`\n${proof}`); else old[at] = `${proof}\n`; if (moved) old.push(`\n${moved}`); writeFileSync(record, `${old.join("").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`); }
}
