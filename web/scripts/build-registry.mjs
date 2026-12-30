#!/usr/bin/env node
/**
 * Build typed registry from references/<id>/DESIGN.md frontmatters.
 * Output: web/src/data/registry.generated.ts
 *
 * Validates the canonical schema. Fails fast with a clear error pointing
 * to the bad file.
 *
 * Run via `npm run build-registry` or auto-prepended to dev/build.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { readReferenceSource } from './lib/reference-source.mjs';
import { buildFontSubstitutes, renderFontSubstitutes } from './lib/font-substitutes.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const WEB_ROOT = resolve(__dirname, '..');
// Canonical source = web/references/. The repo-root `references` symlink is
// gitignored (local convenience), so on Vercel build (root = web/) only
// web/references/ is reachable. Always read SSOT directly from here.
const REFS_DIR = join(WEB_ROOT, 'references');
const OUT_FILE = join(WEB_ROOT, 'src', 'data', 'registry.generated.ts');
const EVIDENCE_OUT_FILE = join(WEB_ROOT, 'src', 'data', 'reference-verification.generated.ts');
const FONT_SUBSTITUTES_OUT_FILE = join(WEB_ROOT, 'src', 'data', 'font-substitutes.generated.json');

const VALID_COUNTRIES = new Set(['KR','US','JP','TW','CN','UK','DE','FR','IT','FI','NL','SE','ES','LT','NO','DK','AT','EE','CZ','RO','BE','CH','HK']);
const VALID_LOGO_TYPES = new Set(['favicon','simpleicons','github']);
const VALID_DS_TYPES = new Set(['system','brand']);

/**
 * Full YAML (JSON_SCHEMA, so dates stay strings). The earlier hand-rolled one-level parser did not
 * unescape YAML quoting, which a projected v3 source (js-yaml dump: `'Adobe''s'`) depends on; every
 * legacy frontmatter already parses as strict YAML (scripts/design-md-v3/dry-run.mjs), and the
 * registry output was checked byte-identical across the switch.
 */
function parseFrontmatter(md, filePath) {
  if (!md.startsWith('---')) throw new Error(`${filePath}: no frontmatter`);
  const end = md.indexOf('\n---', 4);
  if (end === -1) throw new Error(`${filePath}: unterminated frontmatter`);
  const fm = yaml.load(md.slice(4, end), { schema: yaml.JSON_SCHEMA });
  if (!fm || typeof fm !== 'object' || Array.isArray(fm)) throw new Error(`${filePath}: frontmatter is not a mapping`);
  return fm;
}

function fail(file, msg) {
  console.error(`[build-registry] ${file}: ${msg}`);
  process.exit(1);
}

function validate(fm, file) {
  // An entry that holds no values at all has no colour to name either (104: its site restricts automated tools).
  const holdsValues = fm.tokens && Object.keys(fm.tokens).length > 0;
  for (const k of ['id','name','country','category','homepage', ...(holdsValues || fm.primary_color !== undefined ? ['primary_color'] : []), 'verified']) {
    if (!fm[k] || typeof fm[k] !== 'string' || !fm[k].trim()) fail(file, `missing/invalid '${k}'`);
  }
  if (!VALID_COUNTRIES.has(fm.country)) fail(file, `country '${fm.country}' not in ${[...VALID_COUNTRIES].join('|')}`);
  if (!fm.logo || typeof fm.logo !== 'object') fail(file, `missing 'logo' object`);
  if (!VALID_LOGO_TYPES.has(fm.logo.type)) fail(file, `logo.type '${fm.logo.type}' invalid`);
  if (!fm.logo.slug || typeof fm.logo.slug !== 'string') fail(file, `logo.slug missing`);
  if (fm.primary_color !== undefined && !/^#[0-9a-fA-F]{6}$/.test(fm.primary_color)) fail(file, `primary_color '${fm.primary_color}' not hex`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fm.verified)) fail(file, `verified '${fm.verified}' not YYYY-MM-DD`);
  // Optional `added` = the date this reference first landed (drives the time-windowed
  // NEW badge). Distinct from `verified` (last re-checked), which bumps on re-audits.
  if (fm.added !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(fm.added)) fail(file, `added '${fm.added}' not YYYY-MM-DD`);
  if (fm.ds) {
    if (typeof fm.ds !== 'object') fail(file, `ds must be object`);
    if (!fm.ds.name || !fm.ds.url || !fm.ds.type || !fm.ds.description) fail(file, `ds missing required subfields`);
    if (!VALID_DS_TYPES.has(fm.ds.type)) fail(file, `ds.type '${fm.ds.type}' invalid`);
  }
}

/** Lite validation for the optional DTCG-lite `tokens` block (forward-only). */
function validateTokens(t, file) {
  if (typeof t !== 'object' || Array.isArray(t)) fail(file, `tokens must be a mapping`);
  // getdesign.md-aligned namespaces: `colors`, `typography`, `rounded`. The
  // older `color`/`text`+`font`/`radius` names stay valid during migration.
  const colorBlock = t.colors ?? t.color;
  if (colorBlock) {
    if (typeof colorBlock !== 'object') fail(file, `tokens.colors must be a mapping`);
    for (const [k, v] of Object.entries(colorBlock)) if (!/^#[0-9a-fA-F]{6}$/.test(String(v))) fail(file, `tokens.colors.${k} '${v}' not #rrggbb`);
  }
  if (t.spacing !== undefined) {
    const arr = Array.isArray(t.spacing) && t.spacing.every(n => typeof n === 'number');
    const map = !Array.isArray(t.spacing) && typeof t.spacing === 'object' && Object.values(t.spacing).every(n => typeof n === 'number');
    if (!arr && !map) fail(file, `tokens.spacing must be number[] or { name: number }`);
  }
  const roundBlock = t.rounded ?? t.radius;
  if (roundBlock) for (const [k, v] of Object.entries(roundBlock)) if (typeof v !== 'number') fail(file, `tokens.rounded.${k} must be a number`);
  if (t.typography && typeof t.typography !== 'object') fail(file, `tokens.typography must be a mapping`);
  if (t.font && typeof t.font !== 'object') fail(file, `tokens.font must be a mapping`);
  if (t.text && typeof t.text !== 'object') fail(file, `tokens.text must be a mapping of named type tokens`);
  if (t.components) {
    if (typeof t.components !== 'object' || Array.isArray(t.components)) fail(file, `tokens.components must be a mapping`);
    const RENDER_TYPES = new Set(['button', 'input', 'card', 'badge', 'tab', 'toggle', 'toast', 'dialog', 'listItem', 'avatar']);
    for (const [name, c] of Object.entries(t.components)) {
      if (typeof c === 'string') continue; // legacy flat-string summary tolerated
      if (typeof c !== 'object') fail(file, `tokens.components.${name} must be an object or string`);
      if (c.type && !RENDER_TYPES.has(c.type)) fail(file, `tokens.components.${name}.type '${c.type}' is not a render type`);
      for (const k of ['bg', 'fg', 'border']) {
        const v = c[k];
        if (v && /#[0-9a-f]/i.test(String(v)) && !/#[0-9a-fA-F]{6}\b/.test(String(v))) fail(file, `tokens.components.${name}.${k} '${v}' has a non-6-digit hex`);
      }
    }
  }
  if (t.components_harvested !== undefined && typeof t.components_harvested !== 'boolean') fail(file, `tokens.components_harvested must be a boolean`);
  if (t.source && !['live-extract', 'design-system', 'manual', 'reconciled', 'prose-derived'].includes(t.source)) fail(file, `tokens.source '${t.source}' invalid`);
}

const ids = readdirSync(REFS_DIR, { withFileTypes: true })
  .filter(d => d.isDirectory() && existsSync(join(REFS_DIR, d.name, 'DESIGN.md')))
  .map(d => d.name)
  .sort();

const entries = [];
for (const id of ids) {
  const file = join(REFS_DIR, id, 'DESIGN.md');
  // An adopted Core v2 canonical has no frontmatter; its legacy source is
  // rebuilt from the package, hash-checked. See lib/reference-source.mjs.
  const md = readReferenceSource(join(REFS_DIR, id)).markdown;
  const fm = parseFrontmatter(md, file);
  if (fm.id !== id) fail(file, `id mismatch: frontmatter '${fm.id}' vs directory '${id}'`);
  validate(fm, file);
  // Optional DTCG-lite design tokens. Hand-rolled parseFrontmatter is 1-level
  // and string-only, so re-parse the frontmatter with full YAML just for `tokens`
  // (nested objects + numeric arrays). Forward-only: refs without it are unaffected.
  let tokens = null;
  let fullFrontmatter = null;
  const fmEnd = md.indexOf('\n---', 4);
  const fmYaml = md.slice(4, fmEnd === -1 ? undefined : fmEnd);
  // Only attempt the strict-YAML pass when a tokens block is actually present —
  // existing frontmatters were authored for the lenient hand-rolled parser and
  // may not be strict-YAML-clean, so we must not fail the build over them.
  if (/^tokens:/m.test(fmYaml)) {
    try { fullFrontmatter = yaml.load(fmYaml); }
    catch (e) { fail(file, `has a 'tokens:' block but frontmatter is not valid YAML: ${e.message}`); }
    if (fullFrontmatter && fullFrontmatter.tokens && Object.keys(fullFrontmatter.tokens).length) {
      validateTokens(fullFrontmatter.tokens, file);
      tokens = fullFrontmatter.tokens;
    }
  }
  const entry = {
    id: fm.id,
    name: fm.name,
    displayName: (fm.display_name_kr && String(fm.display_name_kr).trim()) || fm.name,
    country: fm.country,
    category: fm.category,
    homepage: fm.homepage,
    ...(fm.primary_color ? { primaryColor: fm.primary_color } : {}),
    logo: { type: fm.logo.type, slug: fm.logo.slug },
    verified: fm.verified,
  };
  if (fm.name_local) entry.localName = fm.name_local;
  if (fm.added) entry.added = fm.added;
  if (tokens) entry.tokens = tokens;
  if (fullFrontmatter?.verification_v2) entry.verificationV2 = fullFrontmatter.verification_v2;
  if (fm.ds) {
    entry.ds = {
      name: fm.ds.name,
      url: fm.ds.url,
      type: fm.ds.type,
      description: fm.ds.description,
    };
    if (fm.ds.og_image) entry.ds.ogImage = fm.ds.og_image;
  }
  entries.push(entry);
}

mkdirSync(dirname(OUT_FILE), { recursive: true });

const header = `/* AUTOGENERATED by web/scripts/build-registry.mjs — do not edit.
 *
 * Single source of truth for all references. Schema lives in the
 * frontmatter of references/<id>/DESIGN.md. Run \`npm run build-registry\`
 * after editing any DESIGN.md to regenerate this file. The catalog-integrity
 * vitest plus the pre-commit hook will guard against drift.
 */`;

const TYPES = `export interface RefEntry {
  readonly id: string;
  readonly name: string;
  readonly displayName: string;
  /** The name in the company's own kana or Han, where name is its English one. Found by search; shown on the Japanese and Taiwanese landing pages. */
  readonly localName?: string;
  readonly country: 'KR' | 'US' | 'JP' | 'TW' | 'CN' | 'UK' | 'DE' | 'FR' | 'IT' | 'FI' | 'NL' | 'SE' | 'ES' | 'LT' | 'NO' | 'DK' | 'AT' | 'EE' | 'CZ' | 'RO' | 'BE' | 'CH' | 'HK';
  readonly category: string;
  readonly homepage: string;
  /** Absent only where the entry holds no values at all. */
  readonly primaryColor?: string;
  readonly logo: { readonly type: 'favicon' | 'simpleicons' | 'github'; readonly slug: string };
  readonly verified: string;
  readonly added?: string;
  readonly tokens?: {
    readonly source?: 'live-extract' | 'design-system' | 'manual' | 'reconciled' | 'prose-derived';
    readonly extracted?: string;
    readonly note?: string;
    readonly components_harvested?: boolean;
    readonly colors?: Readonly<Record<string, string>>;
    readonly typography?: Readonly<Record<string, unknown>>;
    readonly rounded?: Readonly<Record<string, number>>;
    // legacy aliases (pre-getdesign.md naming) — still accepted
    readonly color?: Readonly<Record<string, string>>;
    readonly font?: Readonly<Record<string, string>>;
    readonly text?: Readonly<Record<string, { readonly size?: number; readonly weight?: number; readonly lineHeight?: number; readonly tracking?: number }>>;
    readonly spacing?: readonly number[] | Readonly<Record<string, number>>;
    readonly radius?: Readonly<Record<string, number>>;
    readonly shadow?: Readonly<Record<string, string>>;
    // Flat string (legacy/summary) OR structured object (getdesign-aligned
    // component tokens: { type, bg, fg, radius, padding, height, … }).
    readonly components?: Readonly<Record<string, string | Readonly<Record<string, unknown>>>>;
    // base·smartbank(2026-09-22)는 tokens.motion을 싣는다. 타입에 없어서 next build의 tsc가 실패했다.
    readonly motion?: Readonly<Record<string, unknown>>;
  };
  readonly ds?: {
    readonly name: string;
    readonly url: string;
    readonly type: 'system' | 'brand';
    readonly description: string;
    readonly ogImage?: string;
  };
}`;

function literal(v) { return JSON.stringify(v); }

const entryLines = entries.map(e => {
  const dsBlock = e.ds
    ? `, ds: { name: ${literal(e.ds.name)}, url: ${literal(e.ds.url)}, type: ${literal(e.ds.type)}, description: ${literal(e.ds.description)}${e.ds.ogImage ? `, ogImage: ${literal(e.ds.ogImage)}` : ''} }`
    : '';
  return `  { id: ${literal(e.id)}, name: ${literal(e.name)}, displayName: ${literal(e.displayName)}${e.localName ? `, localName: ${literal(e.localName)}` : ''}, country: ${literal(e.country)}, category: ${literal(e.category)}, homepage: ${literal(e.homepage)}, ${e.primaryColor ? `primaryColor: ${literal(e.primaryColor)}, ` : ''}logo: { type: ${literal(e.logo.type)}, slug: ${literal(e.logo.slug)} }, verified: ${literal(e.verified)}${e.added ? `, added: ${literal(e.added)}` : ''}${e.tokens ? `, tokens: ${JSON.stringify(e.tokens)}` : ''}${dsBlock} }`;
}).join(',\n');

const out = `${header}\n\n${TYPES}\n\nexport const REGISTRY: readonly RefEntry[] = [\n${entryLines},\n] as const;\n\nexport const REGISTRY_BY_ID: Readonly<Record<string, RefEntry>> = Object.freeze(\n  Object.fromEntries(REGISTRY.map(e => [e.id, e]))\n);\n\n/** Convenience helper — single homepage URL by id (replaces homepage-urls.ts). */\nexport function getHomepageUrl(id: string): string | null {\n  return REGISTRY_BY_ID[id]?.homepage ?? null;\n}\n`;

writeFileSync(OUT_FILE, out, 'utf-8');
console.log(`[build-registry] wrote ${OUT_FILE} (${entries.length} entries, ${out.length} bytes)`);

const verificationById = Object.fromEntries(
  entries.filter((entry) => entry.verificationV2).map((entry) => [entry.id, entry.verificationV2]),
);
const evidenceOut = `/* AUTOGENERATED by web/scripts/build-registry.mjs — do not edit.\n * Server-side verification_v2 graph; intentionally split from the client-importable registry.\n */\n\n` +
  `import type { ReferenceVerificationV2Input } from "@/lib/references/schema";\n\n` +
  `export const REFERENCE_VERIFICATION_BY_ID: Readonly<Record<string, ReferenceVerificationV2Input>> = ${JSON.stringify(verificationById)};\n`;
writeFileSync(EVIDENCE_OUT_FILE, evidenceOut, 'utf-8');
console.log(`[build-registry] wrote ${EVIDENCE_OUT_FILE} (${Object.keys(verificationById).length} evidence graphs, ${evidenceOut.length} bytes)`);

// Measured font substitutes (spec/design-md-v3.md §6.3) from each reference.json, for
// getSubstitutes() in src/lib/fonts/substitutes.ts. Fails the build on an unlabelled or
// unmeasured record (lib/font-substitutes.mjs).
const fontSubstitutes = buildFontSubstitutes(REFS_DIR, ids);
writeFileSync(FONT_SUBSTITUTES_OUT_FILE, renderFontSubstitutes(fontSubstitutes), 'utf-8');
console.log(`[build-registry] wrote ${FONT_SUBSTITUTES_OUT_FILE} (${Object.values(fontSubstitutes.substitutes).flat().length} measured substitutes)`);

// Emit the CLI (root) package version so the web footer stays in sync with npm.
// A committed baseline (version.generated.ts) guarantees the file always exists;
// this updates it whenever the repo-root package.json is reachable at build time.
try {
  const rootPkg = JSON.parse(readFileSync(resolve(WEB_ROOT, '..', 'package.json'), 'utf-8'));
  const VER_FILE = join(WEB_ROOT, 'src', 'data', 'version.generated.ts');
  writeFileSync(
    VER_FILE,
    `// AUTO-GENERATED by scripts/build-registry.mjs — root (CLI) package version.\nexport const PKG_VERSION = ${JSON.stringify(rootPkg.version)};\n`,
    'utf-8',
  );
  console.log(`[build-registry] wrote ${VER_FILE} (v${rootPkg.version})`);
} catch (e) {
  console.warn('[build-registry] skipped version.generated.ts:', e.message);
}

// A skill is internal when its frontmatter has a `metadata:` block containing
// `internal: true` (vercel-labs/skills checks `metadata.internal === true` and
// leaves it out of `npx skills add <repo>` listings). Same rule as
// scripts/check-counts.mjs; inlined because the Vercel build only sees web/.
function isInternalSkill(skillMd) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(skillMd)?.[1] ?? '';
  const block = /^metadata:[ \t]*\r?\n((?:[ \t]+.*(?:\r?\n|$))*)/m.exec(frontmatter)?.[1] ?? '';
  return /^[ \t]+internal:[ \t]*true[ \t]*$/m.test(block);
}

// Emit catalog meta (reference count + bundled skill + sub-agent counts) so the web app renders the
// real installed counts instead of hand-maintained literals (which drifted —
// "17 skills" / "16 sub-agents" had frozen across surfaces). Sources mirror what
// the user actually gets on `npx oh-my-design-cli install-skills`:
//   SKILL_COUNT    = package.json "files" entries under skills/ (what npm ships;
//                    skills/ also holds local-only dirs like omd-lab-02 that are
//                    NOT distributed, so the dir count would over-report).
//   SUBAGENT_COUNT = agents/omd-*.md (mirrors install-skills.ts's agent filter;
//                    AGENT.md is a template, not a sub-agent).
try {
  const root = resolve(WEB_ROOT, '..');
  const rootPkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8'));
  const shippedSkills = (rootPkg.files || []).filter((f) => f.startsWith('skills/'));
  const skillCount = shippedSkills.length;
  const publicSkillCount = shippedSkills.filter(
    (s) => !isInternalSkill(readFileSync(join(root, s, 'SKILL.md'), 'utf-8')),
  ).length;
  const agentsDir = join(root, 'agents');
  const subagentCount = existsSync(agentsDir)
    ? readdirSync(agentsDir).filter((f) => /^omd-.*\.md$/.test(f)).length
    : 0;
  const META_FILE = join(WEB_ROOT, 'src', 'data', 'catalog-meta.generated.ts');
  writeFileSync(
    META_FILE,
    `// AUTO-GENERATED by scripts/build-registry.mjs — bundled skill + sub-agent counts.\n` +
      `// SKILL_COUNT = package.json "files" entries under skills/ (what npm ships).\n` +
      `// PUBLIC_SKILL_COUNT = those skills minus \`metadata.internal: true\` (what npx skills lists).\n` +
      `// SUBAGENT_COUNT = agents/omd-*.md (mirrors install-skills.ts's agent filter).\n` +
      `// REFERENCE_COUNT = REGISTRY.length, emitted as a literal so client components can\n` +
      `// print the count without bundling the 2 MB registry.\n` +
      `export const REFERENCE_COUNT = ${entries.length};\n` +
      `export const SKILL_COUNT = ${skillCount};\n` +
      `export const PUBLIC_SKILL_COUNT = ${publicSkillCount};\n` +
      `export const SUBAGENT_COUNT = ${subagentCount};\n`,
    'utf-8',
  );
  console.log(`[build-registry] wrote ${META_FILE} (refs=${entries.length}, skills=${skillCount}, public=${publicSkillCount}, sub-agents=${subagentCount})`);
} catch (e) {
  console.warn('[build-registry] skipped catalog-meta.generated.ts:', e.message);
}
