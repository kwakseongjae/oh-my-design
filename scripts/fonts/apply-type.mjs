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
//   faces               fonts.faces entries, merged over what the file has
//   steps               groups of typography roles read from one place: { surface, source, method, roles }
//   drop                typography roles that a new reading replaces
//   substitutes         { family: comparison target }: the measured choice, one per script (compare.mjs)
//   alternatives        the one to three faces recommended per script, with the reason; the prose says the same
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

/** The reference.json record of a comparison's choice, one per script; a script with no choice gets none. */
function chosen(targets) {
  const out = {};
  for (const key of [targets].flat()) {
    const m = read(path.join(HOME, "measurements", key + ".json"));
    for (const [script, result] of Object.entries(m.candidates)) {
      const row = result.ranked.find((r) => r.family === result.chosen);
      if (!row) continue;
      const pool = WIDE.find((c) => c.family === row.family);
      const brand = m.brand.weights[m.weights[0]][script];
      out[script] = {
        family: row.family, provider: row.provider, label: LABEL, ...(pool.cssUrl ? { cssUrl: pool.cssUrl } : {}),
        metrics: {
          xHeightRatio: row.xHeightRatio, avgAdvance: row.avgAdvance,
          weightRange: pool.weights.variable ? pool.weights.min + "–" + pool.weights.max + ", variable wght axis" : pool.weights.list.join(", ") + " (static)",
          classification: row.class ?? "not stated by a first-party source",
          delta: {
            xHeightRatio: Math.round((row.xHeightRatio - brand.xHeightRatio) * 1e4) / 1e4, avgAdvance: Math.round((row.avgAdvance - brand.avgAdvance) * 1e4) / 1e4,
            score: row.score, texture: row.texture, inkDensity: row.inkDensity, brandInkDensity: brand.inkDensity, brandXHeightRatio: brand.xHeightRatio, brandAvgAdvance: brand.avgAdvance,
            brandClassification: m.class?.value ?? "not stated by a first-party source",
            definition: script === "latin" ? "xHeightRatio = x-height / cap height, both as drawn; avgAdvance, inkDensity: per em" : "xHeightRatio = drawn height of the sample characters / 1em; avgAdvance, inkDensity: per em",
            sample: m.samples[script], weights: m.weights.join(", "), drawnAt: row.drawnAt.join(", "), sizePx: m.sizePx, rule: result.rule, tool: m.tool, page: m.page, measured: m.measured.slice(0, 10),
            record: "docs/research/2026-12-29-platform/type-100/measurements/" + key + ".json",
          },
        },
      };
    }
  }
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
  for (const [family, face] of Object.entries(record.faces)) faces[family] = orderedFace({ ...(faces[family] ?? {}), ...face });

  const measured = { ...(sidecar.fonts?.substitutes ?? {}) };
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

  const typography = { ...(fm.typography ?? {}) };
  for (const role of record.drop ?? []) { delete typography[role]; unclaim("typography." + role); unprose("typography." + role); }
  for (const { surface, source, method, roles: steps } of record.steps ?? []) for (const [role, step] of Object.entries(steps)) {
    typography[role] = step;
    unclaim("typography." + role);
    unprose("typography." + role);
    // Every value needs one, the note on its use too, or the reference stops counting as verified.
    for (const key of Object.keys(step)) claim("typography." + role + "." + key, [surface, source, method]);
  }
  // A role set in a measured face lists its stand-ins after it (spec §6.4).
  for (const role of Object.values(typography)) {
    if (!role.fontFamily) continue;
    const first = role.fontFamily.split(",")[0].trim();
    const subs = faces[first]?.substitutes;
    if (subs) role.fontFamily = [first, ...new Set(Object.entries(subs).sort(latinFirst).map(([, s]) => s.family)), role.fontFamily.split(",").at(-1).trim()].join(", ");
  }
  for (const c of Object.values(v.claims)) if (!known.surface.has(c.surface_id) || !known.source.has(c.source_id)) throw new Error(id + ": a claim names an unknown surface or source: " + JSON.stringify(c));
  v.checked = record.read;

  const next = {};
  for (const key of ["name", "description", "colors", "typography", "rounded", "spacing", "components", "omitted", "fonts", "typesetting"]) {
    if (key === "typography") next.typography = typography;
    else if (key === "fonts") next.fonts = { roles, faces, ...(fonts.safeDefaults ? { safeDefaults: fonts.safeDefaults } : {}), ...Object.fromEntries(Object.entries(fonts).filter(([k]) => !["roles", "faces", "safeDefaults"].includes(k))) };
    else if (fm[key] !== undefined) next[key] = fm[key];
  }
  const design = "---\n" + dump(next) + "---\n" + body;
  const lint = runLint(design);
  const { migration, fonts: _f, lint: _l, ...rest } = sidecar;
  const nextSidecar = { ...rest, lint: lintRecord(lint), ...(Object.keys(measured).length ? { fonts: { ...(sidecar.fonts ?? {}), substitutes: measured } } : {}), ...(migration ? { migration } : {}) };
  const text = JSON.stringify(nextSidecar, null, 2) + "\n";
  return { id, files, design, sidecar: text, changed: design !== before.design || text !== before.sidecar, problems: checkV3({ text: design, sidecar: nextSidecar, lint }), steps: Object.keys(typography).length };
}

/** One line per claim: what, the value, who says so, the address, the day. */
function ledger() {
  const lines = ["# Type ledger", "", "One line per claim, written by `scripts/fonts/apply-type.mjs --ledger` from `records/<id>.json`. Method: official-doc is the company's own page; computed-style is what a page of theirs drew in headless Chromium on macOS on that day (`scripts/fonts/probe-page.mjs`).", ""];
  for (const file of fs.readdirSync(path.join(HOME, "records")).filter((f) => f.endsWith(".json")).sort()) {
    const r = read(path.join(HOME, "records", file));
    const sidecar = read(path.join(ROOT, "web/references", r.id, "reference.json"));
    const url = (source) => sidecar.verification_v2.sources.find((s) => s.id === source).url;
    lines.push("## " + r.id, "", "| Claim | Value | Method | Address | Read |", "|---|---|---|---|---|");
    for (const [role, value] of Object.entries(r.roles)) {
      const c = sidecar.verification_v2.claims["fonts.roles." + role]; // a face not read again keeps its own day
      lines.push("| face, " + role + " | " + [value].flat()[0] + " | " + c.method + " | " + url(c.source_id) + " | " + c.captured + " |");
    }
    for (const s of r.steps ?? []) for (const [role, step] of Object.entries(s.roles)) lines.push("| " + role + " | " + [step.fontSize, step.lineHeight].filter(Boolean).join(" / ") + (step.fontWeight ? ", " + step.fontWeight : "") + (step.letterSpacing ? ", tracking " + step.letterSpacing : "") + " | " + s.method + " | " + url(s.source) + " | " + r.read + " |");
    for (const f of r.facts ?? []) lines.push("| " + f.claim + " | " + f.value + " | " + (f.method ?? "official-doc") + " | " + f.url + " | " + (f.read ?? r.read) + " |");
    for (const a of r.alternatives ?? []) lines.push("| alternative for " + a.for + ", " + a.script + " | " + a.family + (a.atSize ? " at " + a.atSize + " of the size" : "") + ": " + a.why + " | measured | measurements/" + a.target + ".json | " + r.read + " |");
    lines.push("");
  }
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
