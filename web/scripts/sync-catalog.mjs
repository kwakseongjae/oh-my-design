#!/usr/bin/env node
/**
 * sync-catalog.mjs — one-command SYNC phase for reference additions.
 *
 *   node web/scripts/sync-catalog.mjs [--dry-run]
 *
 * After new references/<id>/ folders pass verify-reference.mjs, this script
 * propagates them to every adjacent surface that historically drifted when
 * done by hand:
 *
 *   1. web/src/data/registry.generated.ts   (build-registry)
 *   2. data/reference-fingerprints.json ×3  (append missing ids, count, mirrors)
 *   3. design-md/ mirror                    (byte-identical re-copy)
 *   4. README ×4 / llms.txt / app layouts   (old count → new count strings)
 *   5. llms.txt Examples line               (append missing display names)
 *   6. npm test                             (catalog-integrity must be green)
 *
 * NOT done here (still the orchestrator's call): CHANGELOG entry, package.json
 * version bump, git commit.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, cpSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readReferenceSource } from './lib/reference-source.mjs';
import { execSync } from 'node:child_process';
import yaml from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WEB = resolve(__dirname, '..');
const ROOT = resolve(WEB, '..');
const REFS = join(WEB, 'references');
const DRY = process.argv.includes('--dry-run');

const FP_PATHS = [
  join(ROOT, 'data', 'reference-fingerprints.json'),
  join(ROOT, '.claude', 'data', 'reference-fingerprints.json'),
  join(ROOT, '.codex', 'data', 'reference-fingerprints.json'),
];
// Static / prose surfaces that carry literal counts and CANNOT import the TS
// constants (markdown) or are SEO metadata prose we keep literal. Rendered web
// pages (docs/page.tsx, landing sections, faq data) are NOT here — they read
// REFERENCE_COUNT / SKILL_COUNT / SUBAGENT_COUNT from @/lib/catalog-count and
// never drift. llms-full.txt is omitted too: gen-llms-full.cjs rebuilds it from
// these sources, so fixing them + regenerating propagates.
const COUNT_SURFACES = [
  'README.md', 'README.ko.md', 'README.ja.md', 'README.zh-TW.md',
  'web/public/llms.txt',
  'web/public/llms.ko.txt', 'web/public/llms.ja.txt',
  'web/public/llms.zh-cn.txt', 'web/public/llms.zh-tw.txt',
  'web/src/components/root-document.tsx', 'web/src/app/(en)/docs/layout.tsx',
  'web/src/app/(en)/design-systems/layout.tsx',
  'web/src/data/cli-docs.ts',
].map(p => join(ROOT, p));

// Authoritative bundled counts (mirror what npm ships + the installer's filters,
// same definitions as scripts/build-registry.mjs → catalog-meta.generated.ts).
// A skill is internal when its frontmatter has a `metadata:` block containing
// `internal: true` (vercel-labs/skills checks `metadata.internal === true` and
// leaves it out of `npx skills add <repo>` listings). Same rule as
// scripts/check-counts.mjs; inlined because the Vercel build only sees web/.
function isInternalSkill(skillMd) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(skillMd)?.[1] ?? '';
  const block = /^metadata:[ \t]*\r?\n((?:[ \t]+.*(?:\r?\n|$))*)/m.exec(frontmatter)?.[1] ?? '';
  return /^[ \t]+internal:[ \t]*true[ \t]*$/m.test(block);
}

function bundledCounts() {
  const rootPkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf-8'));
  const shipped = (rootPkg.files || []).filter((f) => f.startsWith('skills/'));
  const skills = shipped.length;
  const publicSkills = shipped.filter(
    (s) => !isInternalSkill(readFileSync(join(ROOT, s, 'SKILL.md'), 'utf-8')),
  ).length;
  const agentsDir = join(ROOT, 'agents');
  const subagents = existsSync(agentsDir)
    ? readdirSync(agentsDir).filter((f) => /^omd-.*\.md$/.test(f)).length
    : 0;
  return { skills, publicSkills, subagents };
}

// Self-healing count replacement: each rule matches the NUMBER immediately
// before a canonical noun phrase and overwrites it with the true count —
// unconditional and phrase-anchored, so a surface that already drifted heals on
// the next run (the old oldCount→newCount approach could only fix the last-known
// number, which is how "15 skills" / "221 references" froze). Sub-counts like
// "15 specialists" / "6 skills (v0.2 layer)" use different phrasing and are left
// untouched by design.
function countRules({ refs, skills, publicSkills, subagents, tiers }) {
  const rules = [
    // Mirrors check-counts.mjs (2026-10-15): bare "N skills" and "N public/product
    // skills" are the public count; the bundle is "N-skill bundle", "N bundled
    // skills" or "N shipped skills", plus the CJK forms below.
    { re: /\b\d+(?=\s+skills\b)/g, val: publicSkills },
    { re: /\b\d+(?=\s+(?:public|product) skills\b)/g, val: publicSkills },
    { re: /\b\d+(?=\s+bundled skills\b)/g, val: skills },
    { re: /(?<=공개 스킬 )\d+(?=개)/g, val: publicSkills },
    { re: /\d+(?= の公開スキル)/g, val: publicSkills },
    { re: /(?<=公開スキル)\d+(?=個)/g, val: publicSkills },
    { re: /\d+(?= 个公开技能)/g, val: publicSkills },
    { re: /\d+(?= 個公開(?:技能| skills))/g, val: publicSkills },
    { re: /(?<=전체 번들 스킬 )\d+(?=개)/g, val: skills },
    { re: /(?<=フルバンドルの )\d+(?= スキル)/g, val: skills },
    { re: /(?<=完整套件的 )\d+(?= [个個](?:技能| skills))/g, val: skills },
    // Mirrors check-counts.mjs (2026-10-01): "27-skill bundle", "21 shipped product skills".
    { re: /\b\d+(?=-skill\b)/g, val: skills },
    { re: /\b\d+(?=\s+shipped (?:product )?skills\b)/g, val: skills },
    { re: /\b\d+(?=\s+sub-agents\b)/g, val: subagents },
    {
      re: /\b\d+(?=\s+(?:references?\b|reference DESIGN\.md\b|real company design systems\b|design systems\b|verified\b))/g,
      val: refs,
    },
  ];
  // The reference total is also written in a phrasing the rule above cannot reach,
  // in all five locales at once: "448 quality-graded DESIGN.md references" puts
  // "quality-graded" between the number and the noun, and the CJK copy puts the
  // number after "DESIGN.md" entirely. Eleven places drifted to 448 while this gate
  // reported green on 2026-09-22; src/data/cli-docs.test.ts caught it, outside the
  // commit gate. Enumerated rather than generalised, because a loose "any number
  // near DESIGN.md" pattern would start matching version strings.
  for (const re of [
    /\b\d+(?=\s+quality-graded\b)/g,
    /\b\d+(?=\s+DESIGN\.md references\b)/g,
    /(?<=DESIGN\.md 레퍼런스 )\d+(?=개)/g,
    /(?<=DESIGN\.md )\d+(?=件)/g,
    /\d+(?= 份带质量等级)/g,
    /\d+(?= 份有品質分級)/g,
  ]) rules.push({ re, val: refs });

  // Tier counts drift in five locales at once and nothing healed them: seven manual
  // passes between 2026-09-16 and 2026-09-22. English writes the number before the
  // label ("151 verified_v2"), every CJK locale writes it after ("verified_v2 151개",
  // "legacy snapshot 113件"), so each tier needs a rule in both directions. The
  // after-form's `(?![\d/-])` keeps it off an enumeration — README's
  // "legacy 13/15/16-section" lists format versions. `\d` belongs in that class
  // alongside the separators, or the engine backtracks the match to "legacy 1".
  if (tiers) {
    for (const [noun, val] of [['verified_v2\\b', tiers.verified],
                               ['partial\\b', tiers.partial],
                               ['legacy(?:\\s+snapshots?)?\\b', tiers.legacy]]) {
      if (val == null) continue;
      rules.push({ re: new RegExp(`\\b\\d+(?=\\s+${noun})`, 'g'), val });
      rules.push({ re: new RegExp(`(?<=${noun}\\s+)\\d+(?![\\d/-])`, 'g'), val });
    }
  }
  return rules;
}

function tierCounts() {
  const p = join(ROOT, 'data', 'reference-quality.json');
  if (!existsSync(p)) return null;
  const c = JSON.parse(readFileSync(p, 'utf-8')).counts ?? {};
  return c.verified_v2 == null ? null
    : { verified: c.verified_v2, partial: c.partial, legacy: c.legacy_snapshot };
}

const TONE_LEXICON = ['clean', 'bold', 'warm', 'dark', 'playful', 'minimal', 'dense', 'flat', 'editorial', 'calm', 'energetic', 'trustworthy', 'friendly', 'modern', 'vivid', 'systematic', 'utilitarian', 'premium', 'approachable', 'confident', 'cinematic', 'immersive', 'organic', 'human'];

function frontmatter(id) {
  // Through the package-aware reader: an adopted reference keeps its frontmatter
  // in `.omd/`, and the raw file is a Core body whose `md.indexOf('\n---\n')`
  // finds no fence — yaml.load would then be handed the whole document.
  const md = readReferenceSource(join(REFS, id)).markdown;
  const close = md.indexOf('\n---\n', 4);
  return { fm: yaml.load(md.slice(4, close)), md };
}

// Legacy files number their sections; DESIGN.md v3 nests Visual Theme under `## Overview` and
// names `## Components` (spec/design-md-v3.md §4.2). Both are read.
function sec1Prose(md) {
  const sec1 = md.split('## 1. Visual Theme & Atmosphere', 2)[1] ?? md.split('### Visual Theme & Atmosphere', 2)[1] ?? '';
  return (sec1.split('\n').map(l => l.trim()).find(l => l.length > 0) || '').slice(0, 260);
}

const ids = readdirSync(REFS, { withFileTypes: true })
  .filter(d => d.isDirectory() && existsSync(join(REFS, d.name, 'DESIGN.md')))
  .map(d => d.name).sort();

// ── 1. registry ────────────────────────────────────────────────────────
if (!DRY) execSync('node scripts/build-registry.mjs', { cwd: WEB, stdio: 'inherit' });
if (!DRY) execSync('node scripts/build-reference-quality.mjs', { cwd: WEB, stdio: 'inherit' });

// ── 2. fingerprints ×3 ─────────────────────────────────────────────────
const fp = JSON.parse(readFileSync(FP_PATHS[0], 'utf-8'));
const oldCount = fp.count;
const have = new Set(fp.items.map(i => i.id));
const missing = ids.filter(i => !have.has(i));
const gone = [...have].filter(i => !ids.includes(i)); // a removed reference keeps no fingerprint
fp.items = fp.items.filter(i => !gone.includes(i.id));
for (const rid of missing) {
  const { fm, md } = frontmatter(rid);
  const prose = sec1Prose(md);
  const lower = ((md.includes('\n## 4.') ? md.split('## 4.')[0] : md.split('\n## Components')[0]) || '').toLowerCase();
  const tones = TONE_LEXICON.filter(t => lower.includes(t)).slice(0, 4);
  fp.items.push({
    id: rid,
    primary_color_hex: fm.primary_color,
    category: fm.category,
    visual_theme: prose,
    voice_fingerprint: { register: fm.category, sentence_length: 'medium declarative', metaphor_density: 'low', vocabulary_register: 'brand-appropriate' },
    tone_keywords: tones.length ? tones : ['brand-appropriate'],
    antipatterns: ['off-brand'],
    signature_motion: 'See §15 Motion.',
    has_personas: true,
    category_raw: fm.category,
  });
  console.log(`[fingerprints] + ${rid} (tone: ${tones.join(', ') || 'default'}) — refine keywords by hand if needed`);
}
fp.items.sort((a, b) => a.id.localeCompare(b.id));
fp.count = fp.items.length;
fp.generated_at = new Date().toISOString().slice(0, 10) + 'T00:00:00Z';
if (!DRY) {
  const body = JSON.stringify(fp, null, 1) + '\n';
  for (const p of FP_PATHS) writeFileSync(p, body);
}
console.log(`[fingerprints] count ${oldCount} -> ${fp.count} (${missing.length} added, ${gone.length} removed, mirrors x${FP_PATHS.length})`);

// ── 3. design-md mirror ────────────────────────────────────────────────
if (!DRY) {
  const mirror = join(ROOT, 'design-md');
  mkdirSync(mirror, { recursive: true });
  // References are append/update-only, so an in-place overwrite is sufficient
  // and avoids macOS ENOTEMPTY races from deleting a 400-directory tree first.
  cpSync(REFS, mirror, { recursive: true, dereference: true, force: true });
}
console.log('[mirror] design-md re-synced');

// ── 4. count strings (self-healing) ────────────────────────────────────
{
  const { skills, publicSkills, subagents } = bundledCounts();
  const tiers = tierCounts();
  const rules = countRules({ refs: fp.count, skills, publicSkills, subagents, tiers });
  console.log(`[count] targets: refs=${fp.count} skills=${skills} public-skills=${publicSkills} sub-agents=${subagents}`
    + (tiers ? ` verified=${tiers.verified} partial=${tiers.partial} legacy=${tiers.legacy}` : ''));
  for (const p of COUNT_SURFACES) {
    if (!existsSync(p)) { console.warn(`[count] skip missing ${p}`); continue; }
    const before = readFileSync(p, 'utf-8');
    let after = before;
    let n = 0;
    for (const { re, val } of rules) {
      after = after.replace(re, (m) => { if (m !== String(val)) n++; return String(val); });
    }
    if (n && !DRY) writeFileSync(p, after);
    if (n) console.log(`[count] ${p.replace(ROOT + '/', '')}: ${n} fix(es)`);
  }
}

// ── 5. llms.txt Examples ───────────────────────────────────────────────
const llmsPath = join(WEB, 'public', 'llms.txt');
if (existsSync(llmsPath) && missing.length) {
  let txt = readFileSync(llmsPath, 'utf-8');
  const line = txt.match(/^Examples:.*$/m)?.[0] || '';
  const adds = [];
  for (const rid of missing) {
    const { fm } = frontmatter(rid);
    const display = fm.display_name_kr ? `${fm.name} (${fm.display_name_kr})` : fm.name;
    if (!line.includes(fm.name)) adds.push(display);
  }
  if (adds.length && !DRY) {
    txt = txt.replace(/^(Examples:.*)$/m, `$1 · ${adds.join(' · ')}`);
    writeFileSync(llmsPath, txt);
  }
  if (adds.length) console.log(`[llms.txt] Examples += ${adds.join(' · ')}`);
}

// ── 6. tests ───────────────────────────────────────────────────────────
if (!DRY) execSync('npm test --silent', { cwd: WEB, stdio: 'inherit' });
console.log(`\n[sync-catalog] done — ${fp.count} references${DRY ? ' (dry-run, nothing written)' : ''}. Remaining manual: CHANGELOG entry + package.json bump.`);
