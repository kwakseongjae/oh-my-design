#!/usr/bin/env node
// Write one reference's type record into its DESIGN.md front matter and reference.json, with a claim for every value.
//
//   node scripts/fonts/apply-type.mjs <id> [<id> ...]    # docs/research/2026-12-29-platform/type-100/records/<id>.json
//   node scripts/fonts/apply-type.mjs --check [<id> ...] # exit 1 when applying would change a file
//   node scripts/fonts/apply-type.mjs --ledger           # the ledger of all records: one line per claim
//
// A record holds what was read, where and when:
//   surfaces, sources   added to verification_v2 (same id: replaced)
//   roles               fonts.roles, whole: { role: [family, surface, source, method] }; a bare family keeps the claim it had
//   faces               fonts.faces entries, merged over what the file has; null takes a field away
//   steps               groups of typography roles read from one place: { surface, source, method, roles }; "family" is
//                       [fontFamily, surface, source, method] for the steps of the group that name none themselves
//   values              groups of other front matter values: { group: "colors" | "rounded" | "spacing" | "components", surface,
//                       source, method, values }; merge: only the named parts of a component were read again.
//                       group "prose": what the front matter has no place for, such as "shadow.s1"; the body says it too
//   setAt               { family: { stand-in or "*": { weight on the page: weight it needs } } }, where the file's own weight says less than
//                       it draws; a measurement that compared two different weights says so by itself
//   forWeights          { family: { stand-in: [lightest, heaviest] } }: the weights of the brand face a stand-in is for
//   dropFaces           faces a new reading takes out of fonts.faces
//   drop                what a new reading replaces: a typography role, or a path such as "colors.primary-hover"
//   was                 { path: [old value, day it was read] }, for the ledger
//   substitutes         { family: comparison target }: the measured choice, one per script (compare.mjs)
//   alternatives        the one to three faces recommended per script, the measured choice first, with the reason in both
//                       languages; atSize: only at another size, so it stays in the prose; prose: a relative, not a stand-in
//   families            { fontFamily, roles, surface, source, method, read }: the face of steps read before, with its own day
// The body of DESIGN.md is written by hand and left alone. catalog.verified stays: only the type was read again.
import fs from "node:fs";
import path from "node:path";
import { runLint, lintRecord } from "../design-md-v3/convert-legacy.mjs";
import { checkV3 } from "../../web/scripts/lib/design-md-v3-check.mjs";
import { split, dump, orderedFace } from "./apply.mjs";
import { LABEL, MAX_SCORE } from "./score.mjs";
import { WIDE } from "./candidates.wide.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const HOME = path.join(ROOT, "docs/research/2026-12-29-platform/type-100");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const byId = (list, more) => [...list.map((x) => more.find((m) => m.id === x.id) ?? x), ...more.filter((m) => !list.some((x) => x.id === m.id))];
const latinFirst = ([a], [b]) => (a === "latin" ? -1 : b === "latin" ? 1 : a.localeCompare(b));

/** The reference.json record of one measured face: what it is, where a person gets it, how far off it is. */
function measuredFace(key, script, family) {
  const m = read(path.join(HOME, "measurements", key + ".json"));
  const result = m.candidates[script];
  const row = result?.ranked.find((r) => r.family === family);
  if (!row) return null;
  const pool = WIDE.find((c) => c.family === family);
  const brand = m.brand.weights[m.weights[0]][script];
  return {
    family: row.family, provider: row.provider, label: LABEL, ...(pool.cssUrl ? { cssUrl: pool.cssUrl } : {}),
    licence: pool.licence, source: row.provider === "google" ? "https://fonts.google.com/specimen/" + family.replaceAll(" ", "+") : pool.licenceSource,
    metrics: {
      xHeightRatio: row.xHeightRatio, avgAdvance: row.avgAdvance,
      weightRange: pool.weights.variable ? pool.weights.min + "–" + pool.weights.max + ", variable wght axis" : pool.weights.list.join(", ") + " (static)",
      classification: row.class ?? "not stated by a first-party source",
      delta: {
        xHeightRatio: Math.round((row.xHeightRatio - brand.xHeightRatio) * 1e4) / 1e4, avgAdvance: Math.round((row.avgAdvance - brand.avgAdvance) * 1e4) / 1e4,
        score: row.score, texture: row.texture, inkDensity: row.inkDensity, brandInkDensity: brand.inkDensity, brandXHeightRatio: brand.xHeightRatio, brandAvgAdvance: brand.avgAdvance,
        brandClassification: m.class?.value ?? "not stated by a first-party source",
        definition: script === "latin" ? "xHeightRatio = x-height / cap height, both as drawn; avgAdvance, inkDensity: per em" : "xHeightRatio = drawn height of the sample characters / 1em; avgAdvance, inkDensity: per em",
        sample: m.samples[script], weights: m.weights.join(", "), drawnAt: row.drawnAt.join(", "), sizePx: m.sizePx, rule: family === result.chosen ? result.rule : "another choice within the tolerance, offered for its build", tool: m.tool, page: m.page, measured: m.measured.slice(0, 10),
        record: "docs/research/2026-12-29-platform/type-100/measurements/" + key + ".json",
      },
    },
  };
}

/** A comparison's choice, one per script; a script with no choice gets none. */
function chosen(targets) {
  const out = {};
  for (const key of [targets].flat())
    for (const [script, result] of Object.entries(read(path.join(HOME, "measurements", key + ".json")).candidates))
      if (result.chosen) out[script] = measuredFace(key, script, result.chosen);
  return Object.fromEntries(Object.entries(out).sort(latinFirst));
}

export function applyType(id) {
  const record = read(path.join(HOME, "records", id + ".json"));
  const dir = path.join(ROOT, "web/references", id);
  const files = { design: path.join(dir, "DESIGN.md"), sidecar: path.join(dir, "reference.json") };
  const before = { design: fs.readFileSync(files.design, "utf8"), sidecar: fs.readFileSync(files.sidecar, "utf8") };
  const { fm, body } = split(before.design);
  const sidecar = JSON.parse(before.sidecar);
  const v = sidecar.verification_v2;
  const claim = (key, [surface, source, method]) => { v.claims[key] = { surface_id: surface, source_id: source, method, captured: record.read }; };
  const unclaim = (prefix) => { for (const key of Object.keys(v.claims)) if (key === prefix || key.startsWith(prefix + ".") || key.startsWith("prose:" + prefix + ".")) delete v.claims[key]; };
  const unprose = (prefix) => { if (sidecar.migration?.prose) sidecar.migration.prose = sidecar.migration.prose.filter((p) => !p.path.startsWith(prefix + ".")); };

  v.surfaces = byId(v.surfaces, record.surfaces ?? []);
  v.sources = byId(v.sources, record.sources ?? []);
  const known = { surface: new Set(v.surfaces.map((s) => s.id)), source: new Set(v.sources.map((s) => s.id)) };

  const fonts = fm.fonts ?? {};
  const roles = {};
  const kept = Object.fromEntries(Object.entries(v.claims).filter(([key]) => key.startsWith("fonts.roles.")));
  unclaim("fonts.roles");
  for (const [role, value] of Object.entries(record.roles)) {
    const [family, ...where] = [value].flat();
    roles[role] = family;
    if (where.length) claim("fonts.roles." + role, where);
    else if (kept["fonts.roles." + role] && fonts.roles[role] === family) v.claims["fonts.roles." + role] = kept["fonts.roles." + role];
    else throw new Error(id + ": role " + role + " has no reading, old or new");
  }
  const faces = { ...(fonts.faces ?? {}) };
  for (const family of record.dropFaces ?? []) delete faces[family];
  for (const [family, face] of Object.entries(record.faces)) faces[family] = orderedFace(Object.fromEntries(Object.entries({ ...(faces[family] ?? {}), ...face }).filter(([, value]) => value !== null)));

  const measured = Object.fromEntries(Object.entries(sidecar.fonts?.substitutes ?? {}).filter(([family]) => !record.dropFaces?.includes(family)));
  for (const [family, targets] of Object.entries(record.substitutes ?? {})) {
    const byScript = chosen(targets);
    if (!Object.keys(byScript).length) continue;
    measured[family] = byScript;
    faces[family] = orderedFace({ ...faces[family], substitutes: Object.fromEntries(Object.entries(byScript).map(([s, r]) => [s, { family: r.family, provider: r.provider, label: r.label }])) });
  }

  // A recommendation stands on a measurement: the face has to be in the comparison it names.
  for (const a of record.alternatives ?? []) {
    const row = read(path.join(HOME, "measurements", a.target + ".json")).candidates[a.script]?.ranked.find((r) => r.family === a.family);
    if (!row) throw new Error(id + ": " + a.family + " (" + a.script + ") is not among the candidates measured in " + a.target);
    if (row.score > MAX_SCORE && !a.atSize) throw new Error(id + ": " + a.family + " scores " + row.score + ", past the tolerance, and no size is given for it");
  }

  // The other faces recommended for a script, in order, beside the measured choice; each with its reason.
  const alternatives = {};
  for (const a of record.alternatives ?? []) {
    if (a.atSize || a.prose) continue;
    const where = id + ": " + a.family + " for " + a.for + " (" + a.script + ")";
    if (!a.reason?.ko || !a.reason?.en) throw new Error(where + " has no reason in both languages");
    if (/[—–:]/.test(a.reason.ko)) throw new Error(where + ": a colon or a dash in the Korean reason");
    const face = measuredFace(a.target, a.script, a.family);
    const choice = measured[a.for]?.[a.script];
    if (choice?.family === a.family) measured[a.for][a.script] = { ...choice, licence: face.licence, source: face.source, reason: a.reason };
    else ((alternatives[a.for] ??= {})[a.script] ??= []).push({ ...face, reason: a.reason });
  }
  for (const [family, byScript] of Object.entries(alternatives)) for (const script of Object.keys(byScript))
    if (!measured[family]?.[script]) throw new Error(id + ": " + family + " (" + script + ") has alternatives and no measured choice");
  // The file names what a reader needs to choose: the face, its licence and the reason. The measurement stays in reference.json.
  // Beside a stand-in stands what a reader would get wrong: the weight it needs, and the weights it is for.
  const setAt = (of, r) => {
    const { weights, drawnAt } = r.metrics.delta;
    const list = (s) => String(s ?? "").split(", ").filter(Boolean).map(Number);
    const differs = list(weights).map((w, i) => [w, list(drawnAt)[i]]).filter(([w, at]) => at && at !== w);
    return { ...Object.fromEntries(differs), ...(record.setAt?.[of]?.[r.family] ?? record.setAt?.[of]?.["*"] ?? {}) };
  };
  const forWeights = (of, r) => record.forWeights?.[of]?.[r.family] ?? null;
  const named = (of, r) => ({ family: r.family, provider: r.provider, label: r.label, ...(r.licence ? { licence: r.licence } : {}),
    ...(forWeights(of, r) ? { forWeights: forWeights(of, r).join("–") } : {}), ...(Object.keys(setAt(of, r)).length ? { setAt: setAt(of, r) } : {}), ...(r.reason ? { why: r.reason.en } : {}) });
  for (const [family, byScript] of Object.entries(measured)) {
    if (!faces[family]) continue;
    const { alternatives: _old, ...face } = faces[family];
    const more = alternatives[family];
    faces[family] = orderedFace({ ...face, substitutes: Object.fromEntries(Object.entries(byScript).map(([s, r]) => [s, named(family, r)])),
      ...(more ? { alternatives: Object.fromEntries(Object.entries(more).sort(latinFirst).map(([s, list]) => [s, list.map((r) => named(family, r))])) } : {}) });
  }
  const inRoleOrder = (map) => Object.fromEntries([...new Set([...Object.values(roles), ...Object.keys(map)])].filter((family) => map[family]).map((family) => [family, map[family]]));

  const typography = { ...(fm.typography ?? {}) };
  const groups = Object.fromEntries(["colors", "rounded", "spacing", "components"].map((group) => [group, { ...(fm[group] ?? {}) }]));
  for (const what of record.drop ?? []) {
    const [group, ...rest] = what.split(".");
    if (rest.length) { delete groups[group][rest.join(".")]; unclaim(what); }
    else {
      delete typography[what];
      unclaim("typography." + what);
      unprose("typography." + what);
      if (sidecar.migration?.numeric) sidecar.migration.numeric = sidecar.migration.numeric.filter((p) => !p.startsWith("typography." + what + "."));
    }
  }
  for (const { group, surface, source, method, values, merge } of record.values ?? []) for (const [key, value] of Object.entries(values)) {
    if (group === "prose") {
      if (!body.includes("`" + value + "`")) throw new Error(id + ": the body does not say " + key + ": " + value);
      const prose = ((sidecar.migration ??= {}).prose ??= []);
      const known = prose.find((p) => p.path === key);
      if (known) known.value = value;
      else prose.push({ path: key, value });
      delete v.claims["prose:" + key];
      claim("prose:" + key, [surface, source, method]);
      continue;
    }
    groups[group][key] = merge ? { ...groups[group][key], ...value } : value;
    if (!merge) unclaim(group + "." + key);
    // The catalog's readers take a radius as a number; the file writes it with its unit (spec §8.2, migration.numeric).
    if (group === "rounded" && sidecar.migration?.numeric && !sidecar.migration.numeric.includes("rounded." + key)) sidecar.migration.numeric.push("rounded." + key);
    if (typeof value !== "object") claim(group + "." + key, [surface, source, method]);
    else for (const leaf of Object.keys(value)) claim(group + "." + key + "." + leaf, [surface, source, method]);
  }
  for (const { surface, source, method, roles: steps, family } of record.steps ?? []) for (const [role, own] of Object.entries(steps)) {
    const { use, ...sizes } = own;
    if (!use && typography[role]?.use) throw new Error(id + ": " + role + " loses its note on use; write one in the record");
    const step = { ...sizes, ...(family && !own.fontFamily ? { fontFamily: family[0] } : {}), ...(use ? { use } : {}) };
    typography[role] = step;
    unclaim("typography." + role);
    unprose("typography." + role);
    // Every value needs one, the note on its use too, or the reference stops counting as verified.
    for (const key of Object.keys(step)) claim("typography." + role + "." + key, key === "fontFamily" && !own.fontFamily ? family.slice(1) : [surface, source, method]);
  }
  for (const { fontFamily, roles: named, surface, source, method, read: day } of record.families ?? []) for (const role of named) {
    if (!typography[role]) throw new Error(id + ": no step " + role + " to give a face");
    const { use, fontFamily: _, ...sizes } = typography[role];
    typography[role] = { ...sizes, fontFamily, ...(use ? { use } : {}) };
    delete v.claims["typography." + role + ".fontFamily"]; // re-added last, so that a second run changes nothing
    claim("typography." + role + ".fontFamily", [surface, source, method]);
    if (day) v.claims["typography." + role + ".fontFamily"].captured = day;
  }
  // A role lists the company's own faces in the company's order (a page may draw Latin in one and Hangul in another), then
  // the stand-ins measured for them (spec §6.4). A stand-in that needs another weight than the role's is left out: the same
  // declaration would call it at the wrong one.
  const standIns = (family) => [...Object.entries(measured[family] ?? {}), ...Object.entries(alternatives[family] ?? {}).flatMap(([s, list]) => list.filter((r) => forWeights(family, r)).map((r) => [s, r]))].sort(latinFirst);
  const fits = (family, r, weight) => {
    if (weight === undefined) return !forWeights(family, r);
    const range = forWeights(family, r), at = setAt(family, r)[weight];
    return (!range || (weight >= range[0] && weight <= range[1])) && (!at || at === weight);
  };
  for (const role of Object.values(typography)) {
    if (!role.fontFamily) continue;
    const names = role.fontFamily.split(",").map((s) => s.trim());
    const generic = names.pop(), own = [];
    for (const name of names) {
      if (own.length && (!(faces[name] || name === "-apple-system") || own.some((o) => standIns(o).some(([, r]) => r.family === name)))) break;
      own.push(name);
    }
    if (!own.some((o) => standIns(o).length)) continue;
    const weight = role.fontWeight === undefined ? undefined : Number(role.fontWeight);
    role.fontFamily = [...new Set([...own, ...own.flatMap((o, i) => standIns(o).filter(([s, r], at, all) => !own.slice(0, i).some((e) => standIns(e).some(([t]) => t === s)) && fits(o, r, weight) && !all.slice(0, at).some(([t, first]) => t === s && fits(o, first, weight))).map(([, r]) => r.family)), generic])].join(", ");
  }
  for (const c of Object.values(v.claims)) if (!known.surface.has(c.surface_id) || !known.source.has(c.source_id)) throw new Error(id + ": a claim names an unknown surface or source: " + JSON.stringify(c));
  v.checked = record.checked ?? record.read; // a site that refused the reading keeps the day it was last read

  const next = {};
  for (const key of ["name", "description", "colors", "typography", "rounded", "spacing", "components", "omitted", "fonts", "typesetting"]) {
    if (key === "typography") next.typography = typography;
    else if (groups[key] && Object.keys(groups[key]).length) next[key] = groups[key];
    else if (key === "fonts") next.fonts = { roles, faces, ...(fonts.safeDefaults ? { safeDefaults: fonts.safeDefaults } : {}), ...Object.fromEntries(Object.entries(fonts).filter(([k]) => !["roles", "faces", "safeDefaults"].includes(k))) };
    else if (fm[key] !== undefined) next[key] = fm[key];
  }
  const design = "---\n" + dump(next) + "---\n" + body;
  const lint = runLint(design);
  const { migration, fonts: _f, lint: _l, ...rest } = sidecar;
  const nextSidecar = { ...rest, lint: lintRecord(lint), ...(Object.keys(measured).length ? { fonts: { substitutes: inRoleOrder(measured), ...(Object.keys(alternatives).length ? { alternatives: inRoleOrder(alternatives) } : {}) } } : {}), ...(migration ? { migration } : {}) };
  const text = JSON.stringify(nextSidecar, null, 2) + "\n";
  return { id, files, design, sidecar: text, changed: design !== before.design || text !== before.sidecar, problems: checkV3({ text: design, sidecar: nextSidecar, lint }), steps: Object.keys(typography).length };
}

/** One line per claim: what, the value, who says so, the address, the day. */
function ledger() {
  const lines = ["# Type ledger", "", "One line per claim, written by `scripts/fonts/apply-type.mjs --ledger` from `records/<id>.json`. Method: official-doc is the company's own page; computed-style is what a page of theirs drew in headless Chromium on macOS on that day (`scripts/fonts/probe-page.mjs`).", "", "Three habits, from the review of the first ten (2026-12-29): a licence is written with its conditions; an example a company gives is not an assignment; a reading keeps its date and the pages it was made on.", ""];
  for (const file of fs.readdirSync(path.join(HOME, "records")).filter((f) => f.endsWith(".json")).sort()) {
    const r = read(path.join(HOME, "records", file));
    const sidecar = read(path.join(ROOT, "web/references", r.id, "reference.json"));
    const url = (source) => sidecar.verification_v2.sources.find((s) => s.id === source).url;
    lines.push("## " + r.id, "", "| Claim | Value | Method | Address | Read |", "|---|---|---|---|---|");
    for (const [role, value] of Object.entries(r.roles)) {
      const c = sidecar.verification_v2.claims["fonts.roles." + role]; // a face not read again keeps its own day
      lines.push("| face, " + role + " | " + [value].flat()[0] + " | " + c.method + " | " + url(c.source_id) + " | " + c.captured + " |");
    }
    const was = (key) => (r.was?.[key] ? " (was " + r.was[key][0] + ", read " + r.was[key][1] + ")" : "");
    for (const g of r.values ?? []) for (const [key, value] of Object.entries(g.values)) lines.push("| " + g.group + "." + key + " | " + (typeof value !== "object" ? value : Object.entries(value).filter(([k]) => k !== "use" && k !== "states").map(([k, v]) => k + " " + v).join("; ")) + was(g.group + "." + key) + " | " + g.method + " | " + url(g.source) + " | " + r.read + " |");
    for (const what of (r.drop ?? []).filter((d) => d.includes(".") || r.was?.[d])) lines.push("| " + what + " | removed" + was(what) + " | | | " + r.read + " |");
    for (const s of r.steps ?? []) for (const [role, step] of Object.entries(s.roles)) lines.push("| " + role + " | " + [step.fontSize, step.lineHeight].filter(Boolean).join(" / ") + (step.fontWeight ? ", " + step.fontWeight : "") + (step.letterSpacing ? ", tracking " + step.letterSpacing : "") + was(role) + " | " + s.method + " | " + url(s.source) + " | " + r.read + " |");
    for (const f of r.facts ?? []) lines.push("| " + f.claim + " | " + f.value + " | " + (f.method ?? "official-doc") + " | " + f.url + " | " + (f.read ?? r.read) + " |");
    for (const a of r.alternatives ?? []) lines.push("| alternative for " + a.for + ", " + a.script + " | " + a.family + (a.atSize ? " at " + a.atSize + " of the size" : "") + ". " + a.reason.en + " | measured | measurements/" + a.target + ".json | " + r.read + " |");
    lines.push("");
  }
  lines.push("## Sites that refused", "", "| Reference | Address | Answer | Day |", "|---|---|---|---|");
  for (const r of read(path.join(HOME, "refused.json"))) lines.push("| " + [r.id, r.url, r.answer, r.read].join(" | ") + " |");
  lines.push("", "## Open", "", "| Reference | What is to be decided | Address | Read |", "|---|---|---|---|");
  for (const r of read(path.join(HOME, "open.json"))) lines.push("| " + [r.id, r.what, r.url, r.read].join(" | ") + " |");
  lines.push("");
  return lines.join("\n");
}

if (import.meta.url === "file://" + process.argv[1]) {
  const args = process.argv.slice(2);
  if (args.includes("--ledger")) { fs.writeFileSync(path.join(HOME, "LEDGER.md"), ledger()); console.log("LEDGER.md"); process.exit(0); }
  const check = args.includes("--check");
  const ids = args.filter((a) => !a.startsWith("--"));
  const list = ids.length ? ids : fs.readdirSync(path.join(HOME, "records")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();
  let failed = 0;
  for (const id of list) {
    const r = applyType(id);
    if (r.problems.length) { failed++; console.log(id + ": NOT WRITTEN: " + r.problems.join("; ")); continue; }
    const mirror = [[r.files.design, "DESIGN.md"], [r.files.sidecar, "reference.json"]].map(([from, name]) => [from, path.join(ROOT, "design-md", id, name)]);
    if (check) {
      const behind = mirror.some(([from, to]) => !fs.existsSync(to) || !fs.readFileSync(from).equals(fs.readFileSync(to)));
      if (r.changed || behind) failed++;
      console.log(id + ": " + (r.changed ? "would change" : behind ? "the design-md mirror differs" : "up to date"));
      continue;
    }
    fs.writeFileSync(r.files.design, r.design);
    fs.writeFileSync(r.files.sidecar, r.sidecar);
    for (const [from, to] of mirror) fs.copyFileSync(from, to);
    console.log(id + ": " + (r.changed ? "written" : "unchanged") + ", " + r.steps + " steps");
  }
  process.exit(failed ? 1 : 0);
}
