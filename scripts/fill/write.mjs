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
import { COMPONENT_FORWARD, parseV3, splitFrontmatter } from "../../web/scripts/lib/design-md-v3.mjs";
import { INDEXED_STATE_KEYS } from "../../web/scripts/lib/reference-quality.mjs";
import { readReferenceSource } from "../../web/scripts/lib/reference-source.mjs";
import { contrastGaps, runLint } from "../design-md-v3/convert-legacy.mjs";
import { renderReference, writeReference } from "../design-md-v3/writer.mjs";
import { ROOT, WEB } from "./page-model.mjs";
import { FILE } from "./page-read.mjs";

const yaml = createRequire(join(WEB, "package.json"))("js-yaml"), SCHEMA = { schema: yaml.JSON_SCHEMA };
const HEAD = { surface: "Grounds", text: "Text", line: "Lines", accent: "Accents", status: "Status" }, LONG_STATES = 100, LONG_LINE = 140;
export const ROLES = Object.keys(HEAD);
/** Words that tell how something was measured. A long line without them is about the design, and stays. */
const AUDIT = /\d{4}-\d\d-\d\d|\b(?:measured|matched|captured?|captures|sampled?|probed?|computed|re-?read|the capture)\b/i;

/** The components of a file whose states stand only in a long account of how they were measured: when that goes over to the evidence, a few words have to stay. */
export const wordless = (components) => Object.entries(components ?? {}).filter(([, x]) => String(x?.states ?? "").length > LONG_STATES && AUDIT.test(x.states) && ![...INDEXED_STATE_KEYS].some((k) => x[k])).map(([name]) => name);

/** The older shape every tool edits: { fm, body }. */
export const fromText = (markdown) => { const { fmText, body } = splitFrontmatter(markdown); return { fm: yaml.load(fmText, SCHEMA), body }; };
export const sourceOf = (id) => fromText(readReferenceSource(join(WEB, "references", id)).markdown);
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

const GENERIC = /^(?:serif|sans-serif|monospace|system-ui|ui-(?:serif|sans-serif|monospace|rounded)|cursive|fantasy|math|emoji)$/i, listOf = (stack) => String(stack).split(",").map((f) => f.replace(/["']/g, "").trim()).filter(Boolean);
/**
 * The stack of faces a step gets in the file. One the company publishes stands as it is published: its claim cites it. One read
 * off a page is written the way spec/design-md-v3.md §6.4 has it, the company's faces, then the substitutes chosen for them: a
 * stack that is in the file already is taken when the company's own faces in it are those of the page, in the same order; if none
 * is, the page's own stack stands. A face the file has as declared only, never seen drawn, may be missing there. Null when the reading was cut short and nothing in the file fits it:
 * the first sweeps kept four faces, and only one that says it kept them all is believed about a stack of four.
 * stacks: those the file has from elsewhere; known: fonts.faces of the file; weight: of the step. A substitute measured for some
 * weights stands only at those: of several stacks the one with the right substitutes is taken, and if none has them, they are put
 * after the company's faces.
 */
export function stackFor(family, from, stacks, known, weight) {
  const read = listOf(family), low = (list) => list.map((f) => f.toLowerCase()), same = (a, b) => low(a).join() === low(b).join(); if (from?.kind === "published") return stacks.find((s) => same(listOf(s), read)) ?? read.join(", ");
  const chosen = new Set(low(Object.values(known).flatMap((f) => [...Object.values(f?.substitutes ?? {}), ...Object.values(f?.alternatives ?? {}).flat()].map((x) => x?.family)).filter(Boolean))), theirs = new Set(low(Object.keys(known).filter((f) => (known[f]?.evidence ?? []).join() !== "declared-only"))), cut = !from?.whole && read.length === 4 && !GENERIC.test(read[3]);
  const fitting = stacks.filter((s) => { const own = low(listOf(s)).filter((f, i) => i === 0 || (!GENERIC.test(f) && !chosen.has(f))), there = low(read), seen = own.filter((f) => there.includes(f)); return own[0] === there[0] && (cut || seen.length === own.length) && seen.every((f, i) => i === 0 || there.indexOf(f) > there.indexOf(seen[i - 1])) && there.every((f) => !theirs.has(f) || GENERIC.test(f) || own.includes(f)); });
  const at = (s) => { const [least, most] = s.forWeights?.split("–").map(Number) ?? [0, 1000]; return weight >= least && weight <= most && (s.setAt?.[weight] ?? weight) === weight; }, generic = (list) => list.filter((f) => GENERIC.test(f));
  /** The company's faces and, for each script, the substitute that was measured for this weight. */
  const right = (own) => { const per = new Map(); for (const f of own) for (const [script, choice] of Object.entries(known[f]?.substitutes ?? {})) if (!per.has(script)) per.set(script, [choice, ...(known[f].alternatives?.[script] ?? []).filter((s) => s.forWeights)].find(at)?.family); return [...new Set([...own, ...[...per].sort(([a], [b]) => (a === "latin" ? -1 : b === "latin" ? 1 : a.localeCompare(b))).map(([, face]) => face).filter(Boolean)])]; };
  if (!fitting.length) { if (cut) return null; const own = read.slice(0, Math.max(0, read.findIndex((f) => !known[f]))), want = weight === undefined ? own : right(own); return want.length > own.length ? [...want, ...generic(read)].join(", ") : read.join(", "); }
  const first = listOf(fitting[0]), own = first.filter((f, i) => i === 0 || (!GENERIC.test(f) && !chosen.has(f.toLowerCase()))), choices = own.flatMap((f) => [...Object.values(known[f]?.substitutes ?? {}), ...Object.values(known[f]?.alternatives ?? {}).flat()]); if (weight === undefined || !choices.some((s) => s.forWeights || s.setAt)) return fitting[0];
  const want = right(own); return fitting.find((s) => same(listOf(s).filter((f) => !GENERIC.test(f)), want)) ?? [...want, ...generic(first)].join(", ");
}

/** What the claim of a stack says when the file has another than the page: the one that was read there, and which faces beside it are our substitutes. */
export function stackRead(family, from, stack, known) {
  const read = listOf(family), low = (f) => f.toLowerCase(), there = new Set(read.map(low)), chosen = new Set(Object.values(known).flatMap((f) => [...Object.values(f?.substitutes ?? {}), ...Object.values(f?.alternatives ?? {}).flat()]).map((x) => low(String(x?.family)))), ours = listOf(stack).filter((f) => !there.has(low(f)) && chosen.has(low(f)));
  return listOf(stack).map(low).join() === read.map(low).join() ? undefined : `read there${from?.whole || read.length !== 4 ? "" : ", the first four"}: ${read.join(", ")}${ours.length ? `; ours beside it, as substitutes: ${ours.join(", ")}` : ""}`;
}

/**
 * The Korean of what the file says in English, for its page: web/src/data/brand-parts/<id>.json. Every colour, step, part and word
 * in round brackets has one, and only one; a page is no place for backticks.
 */
export function koreanOf(c) {
  const problems = [], ko = (what, said) => { if (!said) problems.push(`${what} has no Korean`); else if (said.includes("`")) problems.push(`${what}: the Korean has a backtick in it`); return said; }, slots = {}, name = (value) => c.colors.find((x) => x.token && x.value === value)?.name ?? value;
  for (const p of c.parts) for (const [en, said] of Object.entries(p.slots)) { if (slots[en] && slots[en] !== said) problems.push(`"${en}" is ${slots[en]} in one part and ${said} in another`); slots[en] = ko(`"${en}"`, said); }
  /* what we put into a drawing: a sample for a text of several lines, and an icon, a word or a picture where the page has a sign of its own */ const beside = (what) => { const has = c.parts.filter((p) => Object.keys(p[what] ?? {}).length); return has.length ? { [what]: Object.fromEntries(has.map((p) => [p.title.en, p[what]])) } : {}; };
  // A step of an earlier reading whose sentence is new stands on the page with the others.
  const steps = (c.moves ?? []).flatMap((m) => { const name = m.from && /^typography\.(.+)\.use$/.exec(m.at ?? "")?.[1]; return name && !c.type.some((t) => t.name === name) ? [[name, ko(`${m.at}, the sentence of a step that the page shows now,`, m.ko)]] : []; });
  return { problems, words: { read: c.read, ...(c.opening ? { opening: c.opening } : {}), ...(c.cuts?.length ? { weights: Object.fromEntries(c.cuts.map((x) => [x.family, x.weight])) } : {}), colors: Object.fromEntries(c.colors.map((x) => [x.token ? x.name : x.value, ko(x.name, x.use.ko)])), type: Object.fromEntries([...c.type.map((t) => [t.name, ko(t.name, t.use.ko)]), ...steps]), parts: Object.fromEntries(c.parts.map((p) => [p.title.en, { title: ko(p.name, p.title.ko), use: ko(p.name, p.use.ko), on: name(p.on) }])), slots, ...beside("samples"), ...beside("ours") } };
}

/* ─────────── the body ─────────── */

/** The section of a heading, up to the next one of its level or above; with `within`, only inside that "## " section. */
function cutOut(body, heading, within) { const level = /^#+/.exec(heading)[0].length, lines = body.split("\n"), start = within ? lines.indexOf(within) : -1, stop = within ? lines.findIndex((l, i) => i > start && /^## /.test(l)) : -1; if (within && start < 0) return null; const from = lines.indexOf(heading, start + 1); if (from < 0 || (stop >= 0 && from > stop)) return null; let to = from + 1; while (to < lines.length && !(/^#{1,6} /.test(lines[to]) && /^#+/.exec(lines[to])[0].length <= level)) to++; return { from, to, text: lines.slice(from, to).join("\n").trim() }; }
const under = (body, heading, text) => { const lines = body.split("\n"), at = lines.indexOf(heading); if (at < 0) return `${body.trimEnd()}\n\n${heading}\n\n${text}\n`; // What stands right under the section's own heading stays there; ours comes after it, before the next heading.
  let to = at + 1; while (to < lines.length && !/^#{2,3} /.test(lines[to])) to++; lines.splice(to, 0, text, ""); return lines.join("\n"); };
const address = (url) => url.replace(/^https?:\/\//, "").replace(/\/?(?:\?.*)?$/, "");
const standing = ({ beside, across, down } = {}) => [beside > 1 ? `${beside} stand beside each other${across ? `, ${across}px apart` : ""}` : across && `${across}px apart`, down && `${down}px to the one below`].filter(Boolean).join("; ").replace(/^./, (x) => x.toUpperCase());

/** How a section is written down in the record as ours: "Components › Feed card". Only what stands there is replaced or taken out by a later run. */
const signed = (section, heading) => `${section.replace(/^#+ /, "")} › ${heading.replace(/^#+ /, "")}`, SIGNED = "- Sections written here: ", signedIn = (record) => new Set(record.split("\n").filter((l) => l.startsWith(SIGNED)).flatMap((l) => [...l.matchAll(/`([^`]+)`/g)].map((m) => m[1])));

/** Our own sections, by heading: written new every time, so that a second run replaces the first. */
function sections(c) {
  return [
    ["## Overview", "### Visual Theme & Atmosphere", [c.look.line.en, "", c.look.paragraph.en, "", ...c.look.points.map((p) => `- ${p.en}`), "", "This is our reading of the screens, not the company's own words.", ...(c.look.scope ? ["", c.look.scope.en] : [])]],
    ...c.scales.map((s) => [s.under, `### ${s.title.en}`, [s.use.en, "", ...s.rows.map((r) => `- ${r.name}: ${r.values.map((v) => `${v.what} \`${v.value}\``).join(", ")}`)]]),
    ["## Colors", "### By role", ROLES.flatMap((r) => { const list = c.colors.filter((v) => v.role === r); return list.length ? [`**${HEAD[r]}**`, ...list.map((v) => (v.token ? `- \`${v.name}\` (\`${v.value}\`): ${v.use.en}` : `- \`${v.value}\`: ${v.use.en}`)), ""] : []; })],
    ["## Layout", "### Pictures", c.pictures.map((p) => `- ${p.kind[0].toUpperCase()}${p.kind.slice(1)}, in ${p.where.split(", ").map((n) => c.parts.find((x) => x.name === n)?.title.en ?? n).join("; ")}: ${p.note.en}`)],
    ["## Layout", "### Columns and margins", c.layout.flatMap((l) => { const said = [l.column && `content ${l.column}px`, l.side && `${l.side}px from the edge`, l.between.length && `${l.between.join(", ")}px between blocks`, l.pictures !== undefined && `pictures covered ${l.pictures > 0 && l.pictures < 0.005 ? "less than 1" : Math.round(l.pictures * 100)}% of ${l.tall > l.height ? `the first ${l.height}px, all that was read of a page ${l.tall}px tall` : "the page when it was read"}`].filter(Boolean); return said.length ? [`- ${address(l.url)}, ${l.width} wide: ${said.join("; ")}`] : []; })],
    ["## Components", "### Main button and field", c.states.map((s) => `- ${s.kind === "button" ? "Button" : "Field"} "${s.words}", ${s.is ? `${s.is}, ` : ""}${s.w} × ${s.h}px, ${s.viewport}: ${["hover", "pressed", "focus"].filter((k) => s[k]).map((k) => `${k}: ${s[k]}`).join("; ")}.`)],
    ...[...c.parts].reverse().map((p) => ["## Components", `### ${p.title.en}`, [[p.use.en, standing(p.stands) && `${standing(p.stands)}.`].filter(Boolean).join(" "), "", ...p.lines]]),
    ["## Components", "### How the parts below are written", ["Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. \"3 ×\" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by \" | \" are said in turn, one each time."]],
  ].filter(([, , lines]) => lines.length).map(([section, heading, lines]) => [section, heading, `${heading}\n\n${lines.join("\n").trim()}`]);
}

/**
 * The stacks of faces a file has from elsewhere. What a run of this script wrote is what one page asks for: no other page takes it
 * over, or a second run would say something else than the first.
 */
export function stacksOf({ tokens, verification_v2: { claims } }) {
  const of = (name, k) => claims[`tokens.typography.${name}.${k}`], place = (claim) => claim && `${claim.source_id} ${claim.captured}`, names = Object.keys(tokens.typography ?? {}), read = new Set(names.filter((n) => of(n, "use")?.method === "editorial").map((n) => place(of(n, "use")))), here = (name) => read.has(place(of(name, "family") ?? of(name, "size")));
  return Object.entries(tokens.typography ?? {}).filter(([name]) => !here(name)).map(([, t]) => t?.family).filter((stack) => typeof stack === "string");
}
/** One published file, in whatever version, or one page. */
export const sameFile = (a, b) => { const [x, y] = [a, b].map((url) => url.replace(/@\d[^/]*(?=\/)|(?<=\/blob\/)[^/]+/, "")); return x === y; };

/**
 * What stood in the record before keeps its place there, and a claim the order of its fields; what is new comes after. A later run
 * lets go of its claims and its places first and takes them up again: without this they would come back in another order, a change
 * that changes nothing.
 */
export function inOldOrder(now, was) {
  const first = (keys, old) => { const has = new Set(keys), had = new Set(old); return [...old.filter((k) => has.has(k)), ...keys.filter((k) => !had.has(k))]; }, sorted = (o, old = {}) => Object.fromEntries(first(Object.keys(o), Object.keys(old)).map((k) => [k, o[k]])), byId = (list, old = []) => first(list.map((x) => x.id), old.map((x) => x.id)).map((id) => list.find((x) => x.id === id));
  const claims = sorted(now.claims, was.claims); for (const k of Object.keys(claims)) claims[k] = sorted(claims[k], was.claims[k]); return { ...now, surfaces: byId(now.surfaces, was.surfaces), sources: byId(now.sources, was.sources), claims };
}

/** record, before: .verification.md, and what sourceOf gives, in place of the ones on disk, for the tests. */
export function prepare(id, c, { record, before: given } = {}) {
  const dir = join(WEB, "references", id), before = given ?? sourceOf(id), fm = structuredClone(before.fm), { tokens, verification_v2: v2 } = fm, named = new Set(), added = [], korean = koreanOf(c), problems = [...c.wrong, ...korean.problems], moved = [], came = [], went = [], kept = record ?? (existsSync(join(dir, ".verification.md")) ? readFileSync(join(dir, ".verification.md"), "utf8") : ""); let { body } = before;
  if (problems.length) return { problems };

  /* a name that belongs to another value now: the old one goes on under its own, with the evidence it had */
  for (const { from, to, why, group = "colors" } of c.renames ?? []) {
    const was = tokens[group]?.[from]; if (was === undefined || tokens[group][to] !== undefined) continue; tokens[group] = Object.fromEntries(Object.entries(tokens[group]).map(([k, v]) => [k === from ? to : k, v])); const old = `tokens.${group}.${from}`, its = Object.keys(v2.claims).filter((k) => k === old || k.startsWith(`${old}.`)), had = v2.claims[its[0]];
    for (const k of its) { v2.claims[`tokens.${group}.${to}${k.slice(old.length)}`] = v2.claims[k]; delete v2.claims[k]; } const said = typeof was === "object" ? [was.size, was.weight, was.lineHeight].filter((v) => v !== undefined).join(" / ") : was;
    moved.push({ what: `\`${from}\`, called \`${to}\` now`, text: `- ${from}: ${said}${had ? ` (${had.captured}, ${v2.sources.find((s) => s.id === had.source_id)?.url})` : ""}\n\n${why.trim()}` }); named.add(`${group}.${from}`).add(`${group}.${to}`);
  }

  /* where: a surface and a source for each screen, and for each published file */
  const have = (list, item, same) => { const known = list.find(same); if (known) return known; let id = item.id; for (let n = 1; list.some((x) => x.id === id); n++) id = `${item.id}-${(item.inspected ?? item.captured).slice(0, 7)}${n > 1 ? `-${n}` : ""}`; const fresh = { ...item, id }; list.push(fresh); added.push(id); return fresh; };
  const placeOf = (from) => {
    if (from.date > v2.checked) v2.checked = from.date;
    if (from.kind === "published") { const file = slug(from.file), surface = have(v2.surfaces, { id: `${slug(from.name)}-${file}`, kind: "design-system", url: from.url, inspected: from.date }, (s) => s.url === from.url && s.inspected === from.date), source = have(v2.sources, { id: `${slug(from.name)}-${slug(from.version)}-${file}`, kind: "official-doc", url: from.url, captured: from.date }, (s) => s.url === from.url && s.captured === from.date); return { surface_id: surface.id, source_id: source.id }; }
    const surface = have(v2.surfaces, { id: from.screen, kind: from.surface, url: from.url, inspected: from.date }, (s) => s.url === from.url && s.inspected === from.date), source = have(v2.sources, { id: `${from.screen}-live`, kind: "product-surface", url: from.url, captured: from.date }, (s) => s.url === from.url && s.captured === from.date && s.kind === "product-surface"); return { surface_id: surface.id, source_id: source.id };
  };
  const claim = (path, from, selector) => { v2.claims[`tokens.${path}`] = { ...placeOf(from), method: from.kind === "published" ? "official-doc" : "computed-style", ...(selector ?? from.pointer ? { selector: selector ?? from.pointer } : {}), captured: from.date }; };
  /** What a control is and what it is for are our words about what stands at that address: no value was measured for them. */
  const editorial = (path, from, selector) => { v2.claims[`tokens.${path}`] = { ...placeOf(from), method: "editorial", ...(selector ? { selector } : {}), captured: from.date }; };

  /* A later run of this reading writes its values and claims anew. What an earlier one took from these same places lets go of its claims first, and the places that nothing cites any more go too. */
  const places = new Set([...c.colors, ...c.type, ...c.rounded, ...(c.faces ?? []), ...c.parts].map((x) => x.from).concat(c.type.flatMap((t) => Object.values(t.fromOf ?? {})), c.controls.flatMap((x) => Object.values(x.from)), c.scales.flatMap((s) => s.rows.flatMap((r) => r.values.map((v) => v.from)))).map((f) => `${f.url} ${f.date}`)), sourceAt = (path) => { const claim = v2.claims[`tokens.${path}`], source = claim && v2.sources.find((s) => s.id === claim.source_id); return source && { url: source.url, day: claim.captured, method: claim.method, selector: claim.selector }; }, /** A value on its way to the record, with all that its claim says of it. */ whence = (path) => { const was = sourceAt(path); return was ? ` (${[was.day, was.url, was.selector && `\`${was.selector}\``].filter(Boolean).join(", ")})` : ""; }, earlier = (path) => { const was = sourceAt(path); return Boolean(was) && places.has(`${was.url} ${was.day}`); };
  const loose = new Set(), letGo = (path) => { const claim = v2.claims[`tokens.${path}`]; if (!claim) return; loose.add(`surfaces ${claim.surface_id}`).add(`sources ${claim.source_id}`); delete v2.claims[`tokens.${path}`]; };
  for (const [group, list] of [["colors", c.colors.filter((x) => x.token)], ["rounded", c.rounded]]) for (const { name } of list) if (earlier(`${group}.${name}`)) { named.add(`${group}.${name}`); delete tokens[group][name]; letGo(`${group}.${name}`); }
  for (const { role } of c.faces ?? []) if (earlier(`typography.family.${role}`)) { named.add(`fonts.roles.${role}`); delete tokens.typography.family[role]; letGo(`typography.family.${role}`); }
  // A step from a page was measured whole; one put together from published values has the fields it points at, and only those are touched.
  const METRICS = ["size", "weight", "lineHeight", "tracking", "family"], /* what a step from elsewhere may lack, and gains here */ FOUND = ["tracking", "family"], IN_FILE = { tracking: "letterSpacing", family: "fontFamily", use: "use" }, steps = c.type.map((t) => { const old = tokens.typography?.[t.name]; return { t, old, ours: !old || earlier(`typography.${t.name}.size`), given: [...METRICS.filter((k) => !t.fromOf || t.fromOf[k]), "use"] }; });
  for (const { t, old, ours, given } of steps) if (old && ours) for (const k of given) letGo(`typography.${t.name}.${k}`); else if (old) for (const k of ["use", ...FOUND]) if (earlier(`typography.${t.name}.${k}`)) { delete old[k]; letGo(`typography.${t.name}.${k}`); named.add(`typography.${t.name}.${IN_FILE[k]}`); }
  // A control is ours when its kind was written here (nothing else says "editorial") and out of the same file, whatever the day and the version.
  const fresh = [...c.parts.filter((p) => p.recipe).map((p) => ({ name: p.name, whole: true, replaces: p.replaces, values: { ...p.recipe, use: p.use.en }, from: () => p.from, at: `${p.cut.replace(/^sweep\/|\.png$/g, "").replace("/parts/", " part ")}` })), ...c.controls.map((x) => ({ name: x.name, values: x.values, from: (k) => x.from[k] ?? Object.values(x.from)[0] })).filter((x) => x.from())].map((x) => {
    const old = tokens.components?.[x.name], was = old && sourceAt(`components.${x.name}.type`), from = Object.keys(x.values).map((k) => x.from(k).url), here = (url) => from.some((u) => sameFile(u, url)), ours = !old || (was?.method === "editorial" && here(was.url)), /* the same control, read again and found to be another: whoever read it says so, and nothing of an earlier reading stays beside the new one, wherever its kind was read. */ whole = Boolean(old && x.replaces), /* a part of a page was read whole: what it no longer has is gone */ gone = x.whole && old ? Object.keys(old).filter((k) => !(k in x.values) && (whole || here(sourceAt(`components.${x.name}.${k}`)?.url ?? ""))) : [], /* for the record: what goes, and what this very reading did not write itself */ instead = whole ? Object.keys(old).filter((k) => gone.includes(k) || was?.method !== "editorial" || !earlier(`components.${x.name}.${k}`)) : []; return { ...x, old, ours: ours || whole, instead, gone };
  });
  for (const x of fresh) if (x.instead.length) { const text = x.instead.map((k) => `- ${k}: ${x.old[k]}${whence(`components.${x.name}.${k}`)}`).join("\n"); if (!kept.includes(text)) moved.push({ what: `\`${x.name}\`, as it was read before`, text }); }
  // A field that turned out to be measured on something else goes to the record with the reason; the rest of the control stays.
  for (const { at, why } of c.drops ?? []) {
    const [, name, k] = /^components\.(.+)\.(\w+)$/.exec(at ?? "") ?? [], x = tokens.components?.[name], what = `\`${name}\`, ${k}, taken out`; if (!x || ["type", "use"].includes(k)) { problems.push(`${at} is no value of a control`); continue; } if (!why?.trim()) { problems.push(`${at} needs the reason why it goes ("why")`); continue; }
    if (x[k] === undefined) { if (!kept.includes(`### From: ${what}\n`)) problems.push(`there is no ${at} to take out`); continue; } moved.push({ what, text: `- ${k}: ${x[k]}${whence(`components.${name}.${k}`)}\n\n${why.trim()}` }); delete x[k]; letGo(`components.${name}.${k}`); named.add(`components.${name}.${COMPONENT_FORWARD[k] ?? k}`);
  }
  for (const x of fresh) if (x.old && x.ours) for (const k of [...Object.keys(x.values), ...x.gone]) letGo(`components.${x.name}.${k}`);
  const cited = (key, id) => Object.values(v2.claims).some((x) => x[key] === id), left = new Set(); for (const [list, key, day] of [["surfaces", "surface_id", "inspected"], ["sources", "source_id", "captured"]]) v2[list] = v2[list].filter((x) => { const stays = !(places.has(`${x.url} ${x[day]}`) || loose.has(`${list} ${x.id}`)) || cited(key, x.id); if (!stays) left.add(`${list} ${x.id}`); return stays; });

  /* values: a name that is there already with this value keeps its claim */
  const stacks = stacksOf(before.fm), /* the file as it stands */ { fonts } = parseV3(readFileSync(join(dir, "DESIGN.md"), "utf8")).frontmatter, known = fonts?.faces ?? {}, untouched = [];
  for (const x of c.colors) if (x.token && tokens.colors?.[x.name] === undefined) { (tokens.colors ??= {})[x.name] = x.value; claim(`colors.${x.name}`, x.from); named.add(`colors.${x.name}`); }
  for (const { t, old, ours, given } of steps) {
    const stack = t.family && stackFor(t.family, t.fromOf?.family ?? t.from, stacks, known, Number(t.weight) || undefined), found = { ...(t.track ? { tracking: `${t.track}px` } : {}), ...(t.family ? { family: stack } : {}) }, /* the page's own stack, where the file has another */ told = (k) => (k === "family" && stack && !t.fromOf?.family ? stackRead(t.family, t.from, stack, known) : undefined);
    if (!ours) { if (!old.use) { old.use = t.use.en; editorial(`typography.${t.name}.use`, t.from); named.add(`typography.${t.name}.use`); } if (!t.fromOf) for (const k of FOUND) if (old[k] === undefined && found[k]) { old[k] = found[k]; claim(`typography.${t.name}.${k}`, t.from, told(k)); named.add(`typography.${t.name}.${IN_FILE[k]}`); } continue; }    const value = { size: t.size, weight: t.weight, /* "normal" is no value: the step says nothing of its lines */ ...(t.line === "normal" ? {} : { lineHeight: `${t.line}px` }), ...found, use: t.use.en }; if (value.family === null) { problems.push(`${t.name}: its stack of faces was cut short when the page was read (${t.family}); sweep the page again`); continue; }
    const stays = Object.keys(old ?? {}).filter((k) => !given.includes(k)); untouched.push(...stays.map((k) => `${t.name}, ${k}`));
    (tokens.typography ??= {})[t.name] = Object.fromEntries([...new Set([...METRICS, "use", ...stays])].flatMap((k) => (stays.includes(k) ? [[k, old[k]]] : k in value ? [[k, value[k]]] : [])));
    for (const k of given) if (k in value) (k === "use" ? editorial : claim)(`typography.${t.name}.${k}`, t.fromOf?.[k] ?? t.from, told(k)); named.add(`typography.${t.name}`);
  }
  for (const { role, face, from } of c.faces ?? []) if (tokens.typography?.family?.[role] === undefined) { const { family = {}, ...steps_ } = tokens.typography ?? {}; tokens.typography = { family: { ...family, [role]: face }, ...steps_ }; claim(`typography.family.${role}`, from); /* a file that said nothing of its faces gets the whole block */ named.add(fonts?.roles ? `fonts.roles.${role}` : fonts ? "fonts.roles" : "fonts"); }
  for (const r of c.rounded) if (tokens.rounded?.[r.name] === undefined) { (tokens.rounded ??= {})[r.name] = r.value; claim(`rounded.${r.name}`, r.from); named.add(`rounded.${r.name}`); }
  for (const x of fresh) {
    if (!x.ours) { problems.push(`${x.name} is in the file already, from another reading`); continue; } const stays = Object.keys(x.old ?? {}).filter((k) => !(k in x.values) && !x.gone.includes(k)); untouched.push(...stays.map((k) => `${x.name}, ${k}`));
    (tokens.components ??= {})[x.name] = { ...x.values, ...Object.fromEntries(stays.map((k) => [k, x.old[k]])) }; for (const k of Object.keys(x.values)) (["type", "use"].includes(k) ? editorial : claim)(`components.${x.name}.${k}`, x.from(k), x.at); named.add(`components.${x.name}`);
  }

  /* what only tells how something was measured goes over to the evidence */
  const over = (what, text) => moved.push({ what, text }), take = (from, to, what, put) => { const lines = body.split("\n"), gone = lines.splice(from, to - from, ...(put ? [put] : [])); went.push(...gone); if (put) came.push(...put.split("\n")); over(what, gone.join("\n").trim()); body = lines.join("\n"); };
  // A sentence in the front matter goes the same way as one in the body: the old one word for word to the evidence, and the claim of the new one says that it is ours and which page bears it out.
  const SENTENCES = { components: ["use", "states"], typography: ["use"] }, sentence = (m) => /^(components|typography)\.(.+)\.(\w+)$/.exec(m.at ?? "");
  for (const m of c.moves) { const [path, group, name, k] = sentence(m) ?? []; if (!path) continue; const old = tokens[group]?.[name]?.[k]; if (!SENTENCES[group].includes(k)) problems.push(`${path} is a value, not a sentence: only ${SENTENCES[group].join(" and ")} can be written anew`); else if (typeof old !== "string") problems.push(`there is no ${path} to move`); else if (!m.put?.trim() || !m.from) problems.push(`${path} needs new words ("put") and the page that bears them out ("on")`); else if (old !== m.put) { over(`\`${name}\`, ${k}`, old); tokens[group][name][k] = m.put; editorial(path, m.from); named.add(path); } }
  // The account of a control's states: the states themselves are fields beside it. Where there are none, a few words of ours stay.
  // A chosen look is no state in use: the catalogue's own rule asks for one of these, or for words.
  const silent = wordless(tokens.components); for (const [name, x] of Object.entries(tokens.components ?? {})) { if (String(x.states ?? "").length <= LONG_STATES || !AUDIT.test(x.states)) continue; const has = !silent.includes(name); if (!has && !c.short[name]) { problems.push(`${name}: its states stand only in a long account; give a few words for it under "short"`); continue; } over(`\`${name}\`, states`, x.states); named.add(`components.${name}.states`); if (has) { delete x.states; delete v2.claims[`tokens.components.${name}.states`]; } else x.states = c.short[name]; }
  // A second run finds things moved already: what stands in the evidence, or has its new words in the file, is done.
  const mine = signedIn(kept), done = (at, put) => (put ? /* whole lines: a line that only loses its end holds its new words already */ `\n${body}\n`.includes(`\n${put.trim()}\n`) : kept.includes(/^#/.test(at) ? `### From: ${at.replace(/^#+ /, "")}\n` : at));
  // New words for an old line can hold only the colours that are in the file.
  const colours = (text) => String(text).toLowerCase().match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/g) ?? [], there = new Set(colours(JSON.stringify(before))); for (const { put } of c.moves) for (const v of colours(put ?? "")) if (!there.has(v)) problems.push(`"${put.slice(0, 50)}" has ${v}, which the file does not have`);
  for (const m of c.moves) { if (sentence(m)) continue; const { at, put } = typeof m === "string" ? { at: m } : m; if (done(at, put)) continue; if (/^#/.test(at)) { const s = cutOut(body, at); if (s) take(s.from, s.to, at.replace(/^#+ /, ""), put); else problems.push(`there is no "${at}" to move`); continue; } const lines = body.split("\n"), hits = lines.flatMap((l, i) => (l.startsWith(at) ? [i] : [])); if (hits.length !== 1) problems.push(`"${at.slice(0, 50)}" begins ${hits.length} lines`); else take(hits[0], hits[0] + 1, "a line", put); }
  { const s = cutOut(body, "### Visual Theme & Atmosphere"); if (s && !mine.has("Overview › Visual Theme & Atmosphere")) take(s.from, s.to, "Visual Theme & Atmosphere"); }
  for (let i; (i = body.split("\n").findIndex((l) => /^- (?:Pointer s|S)tates: /.test(l) && l.length > LONG_LINE && AUDIT.test(l))) >= 0;) { const lines = body.split("\n"), name = lines.slice(0, i).reverse().find((l) => /^\*\*|^###/.test(l)) ?? ""; take(i, i + 1, `${name.replace(/[*#]/g, "").trim()}, states`); }
  for (let i; (i = body.split("\n").findIndex((l) => /^\*\*Verified:\*\*/.test(l))) >= 0;) { const lines = body.split("\n"); let from = i, to = i; while (from > 0 && (!lines[from - 1].trim() || lines[from - 1].trim() === "---")) from--; while (to < lines.length && !/^#/.test(lines[to])) to++; take(from + 1, to, "how it was verified"); }

  // A list of sources kept as a comment was never part of what one reads.
  for (let i; (i = body.split("\n").findIndex((l) => l.trim() === "<!--")) >= 0;) { const to = body.split("\n").findIndex((l, n) => n > i && l.trim() === "-->"); if (to < 0) break; take(i, to + 1, "a comment with sources"); }

  /* our sections */
  const made_ = sections(c), titles = made_.map(([section, heading]) => signed(section, heading)), takeOut = (old) => { const lines = body.split("\n"); went.push(...lines.splice(old.from, old.to - old.from)); body = lines.join("\n"); };
  for (const twice of new Set(titles.filter((t, i) => titles.indexOf(t) !== i))) problems.push(`"${twice}" would stand there twice; give one another title`);
  // What an earlier run wrote and this one no longer has goes with it.
  for (const title of mine) if (!titles.includes(title)) { const [section, heading] = title.split(" › "), old = cutOut(body, `### ${heading}`, `## ${section}`); if (old) takeOut(old); }
  for (const [section, heading, text] of made_) {
    const old = cutOut(body, heading, section); if (old && !mine.has(signed(section, heading))) { problems.push(`"${heading}" stands in ${section} already, and not from here: give it another title, or move the old one by "moves"`); continue; }
    if (old) takeOut(old); body = under(body, section, `${text}\n`); came.push(section, ...text.split("\n"));
  }
  body = body.replace(/\n{3,}/g, "\n\n");

  fm.verification_v2 = inOldOrder(v2, before.fm.verification_v2);

  /* a contrast below 4.5:1 is stated, as the format asks */
  const low = contrastGaps(runLint(renderReference(dir, textOf({ fm, body })).designMd)).filter((note) => fresh.some(({ name }) => note.includes(`\`${name}\``)) && !body.includes(note)); if (low.length) { /* the last thing in the last section; a file that had nothing to say there gets both */ const [head, gaps] = ["## Governance", "### Known Gaps"].map((h) => `\n${body}\n`.includes(`\n${h}\n`)); body = gaps ? under(body, "### Known Gaps", low.join("\n")) : `${body.trimEnd()}\n\n${head ? "" : "## Governance\n\n"}### Known Gaps\n\n${low.join("\n")}\n`; came.push("## Governance", "### Known Gaps", ...low); }
  const text = textOf({ fm, body }), made = renderReference(dir, text); problems.push(...made.problems);

  /* nothing else may have changed */
  const disk = { md: readFileSync(join(dir, "DESIGN.md"), "utf8"), side: JSON.parse(readFileSync(join(dir, "reference.json"), "utf8")) }, side = JSON.parse(made.sidecarJson), plain = renderReference(dir, textOf(before)), covered = (path) => [...named].some((n) => path === n || path.startsWith(`${n}.`)), strays = [], were = new Set(plain.designMd.split("\n"));
  // The address of a file is no value: it may hold who was looking.
  for (const line of made.designMd.split("\n")) if (!were.has(line) && /\b(?:url|image-set)\(\s*["']?(?!["']?#)/i.test(line)) problems.push(`the address of a file got into the text: ${line.trim().replace(/\(.*$/, "(…)").slice(0, 90)}`);
  for (const path of differences(parseV3(plain.designMd).frontmatter, parseV3(made.designMd).frontmatter)) if (!covered(path)) strays.push(`field ${path}`);
  const prose = lineChanges(parseV3(plain.designMd).body, parseV3(made.designMd).body), may = (line, list) => !line.trim() || list.some((l) => l.trim() === line.trim()); for (const line of prose.gone) if (!may(line, went) && !may(line, came)) strays.push(`line gone: ${line.slice(0, 90)}`); for (const line of prose.come) if (!may(line, came)) strays.push(`line come: ${line.slice(0, 90)}`);
  for (const path of differences(disk.side.verification_v2.claims, side.verification_v2.claims)) if (!covered(path)) strays.push(`claim ${path}`);
  for (const list of ["surfaces", "sources"]) { const stayed = disk.side.verification_v2[list].filter((x) => !left.has(`${list} ${x.id}`)); if (stayed.some((x) => JSON.stringify(x) !== JSON.stringify(side.verification_v2[list].find((y) => y.id === x.id)))) strays.push(`${list} that were there`); }
  for (const key of ["catalog", "tokens", "fonts"]) if (differences(disk.side[key] ?? null, side[key] ?? null).length) strays.push(`reference.json ${key}`);
  problems.push(...strays.map((s) => `changes though nobody named it: ${s}`));
  // Read on these screens, now or in an earlier run of the same day.
  const ours = (path, from) => { const known = v2.claims[`tokens.${path}`], source = known && v2.sources.find((s) => s.id === known.source_id); return source?.url === from.url && known.captured === from.date; };
  return { problems, dir, text, made, disk, added, moved, ours, low, titles, untouched, words: korean.words };
}

/** How much of its pages a reading saw. The record has one proof for a day, under either of these. */
const WHOLE = "whole screens", IN_PART = "screens, some read only in part", proofOf = (day, seen) => `## Proof — ${day}, ${seen}\n`;
/** The record beside the file: where each new thing was read, and what was moved out of the file. */
export function recordOf(c, { moved, ours, titles }) {
  const cut = (l) => l.tall > l.height, /* a file is not named by its address */ brief = (v) => (FILE.test(v) ? "a file" : v.slice(0, 60)), at = (from) => (from.kind === "published" ? `\`${from.pointer}\`` : from.screen), proof = [proofOf(c.read, c.sweeps.some(cut) ? IN_PART : WHOLE).trimEnd(), "", `Headless Chrome that says so, signed out, ${c.sweeps.some((l) => l.press) ? "nothing sent, and nothing pressed but the button that is named with its page below" : "nothing pressed or sent"}. ${c.states.length ? `How a control looks under a pointer, pressed and in keyboard focus was read by telling the browser to show it in that state${c.states.some((s) => s.kind === "field") ? "; a field was given the focus itself" : ""}. ` : ""}A value is the computed style of what was painted or, where a pointer stands beside it, what the company publishes.`, "", ...c.sweeps.map((l) => `- ${l.screen}: ${l.url} · ${l.width} wide${cut(l) ? ` · the first ${l.height}px of ${l.tall}px` : ""} · ${l.date} · sweep ${l.hash}${l.kind === "design-system" ? " · the system's own documentation, only the parts it names" : ""}${l.press ? `, after a press on "${l.press}"` : ""}${l.system ? ` · ${l.system.shared} of its custom properties have the name of a published one; ${l.system.differ.length ? `${l.system.differ.length} differ: ${[...l.system.differ].sort((a, b) => a.page.length - b.page.length).slice(0, 2).map((d) => `\`${d.name}\` is ${brief(d.page)}, published ${brief(d.published.at(-1))}`).join("; ")}${l.system.differ.length > 2 ? " and others" : ""}` : "all have its value"}` : ""}`), "",
    ...c.colors.filter((x) => !x.token || ours(`colors.${x.name}`, x.from)).map((x) => `- \`${x.token ? x.name : x.value}\`${x.token ? ` ${x.value}` : ""}: ${at(x.from)}${x.area >= 0.001 ? `, ${Math.round(x.area * 1000) / 10}% of what is seen` : ""}${x.letters >= 0.001 ? `, ${Math.round(x.letters * 1000) / 10}% of the letters` : ""}`), ...c.type.filter((t) => ours(`typography.${t.name}.size`, t.from)).map((t) => `- \`${t.name}\` ${t.size}px / ${t.weight} / ${t.line === "normal" ? t.line : `${t.line}px`}: ${at(t.from)}`), ...c.rounded.filter((r) => ours(`rounded.${r.name}`, r.from)).map((r) => `- \`${r.name}\` ${r.value}px: ${at(r.from)}`), ...c.scales.map((s) => `- ${s.title.en}: ${s.rows.flatMap((r) => r.values.map((v) => at(v.from))).join(", ")}`), ...c.parts.map((p) => `- ${p.title.en}: ${p.cut.replace(/^sweep\/|\.png$/g, "").replace("/parts/", ", part ")}, ${p.w} × ${p.h}px${p.twice?.length ? `; painted there in two layers of one frame and written once: ${p.twice.join(", ")}` : ""}${p.untold?.length ? `; measured there, and a list has no word for it: ${p.untold.join("; ")}` : ""}`), ...(c.cuts ?? []).map((x) => `- \`${x.family}\` is registered at 400, and another face is drawn at ${x.weight} in its place: among its files is \`${x.file}\` (${x.read}), and ${x.from.url} registers \`${x.name}\` at ${x.weight} (${x.from.date})`), "", `${SIGNED}${titles.map((t) => `\`${t}\``).join(", ")}`, ""].join("\n");
  return { proof, moved: moved.length ? [`## Moved out of DESIGN.md — ${c.read}`, "", "How values were measured and corrected, word for word as it stood in the file.", "", ...moved.flatMap(({ what, text }) => [`### From: ${what}`, "", text.replace(/^(#{1,4}) /gm, "#### ").replace(/^---$/gm, ""), ""])].join("\n") : "" };
}

export function put(id, c, result) {
  writeReference(result.dir, result.text); const words = join(WEB, "src/data/brand-parts"); mkdirSync(words, { recursive: true }); writeFileSync(join(words, `${id}.json`), `${JSON.stringify(result.words, null, 1)}\n`); const { proof, moved } = recordOf(c, result);
  for (const dir of [result.dir, join(ROOT, "design-md", id)]) { const record = join(dir, ".verification.md"); if (!existsSync(record)) continue; const old = readFileSync(record, "utf8").split(/^(?=## )/m), at = old.findIndex((p) => [WHOLE, IN_PART].some((seen) => p.startsWith(proofOf(c.read, seen)))); if (at < 0) old.push(`\n${proof}`); else old[at] = `${proof}\n`; if (moved) old.push(`\n${moved}`); writeFileSync(record, `${old.join("").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`); }
}
