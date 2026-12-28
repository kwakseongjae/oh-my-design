#!/usr/bin/env node
/**
 * Are the rules of plan.mjs still true? Any file can make them false (a site test that starts reading docs/, a
 * folder that is deleted), so this runs on every pull request and not only when the planner says so. It has no
 * dependencies.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHECKS, RULES, checksFor, ruleFor } from './plan.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean);
const problems = [];

for (const [pattern, ...checks] of RULES) {
  for (const check of checks) if (!CHECKS.includes(check)) problems.push(`rule ${pattern} asks for ${check}, which is not a check`);
  if (checks.includes('catalog') && !checks.includes('web')) problems.push(`rule ${pattern}: in CI catalog is a step of web, so it has to ask for web too`);
}
const used = new Set(tracked.map((path) => ruleFor(path)?.[0]));
for (const [pattern] of RULES) if (!used.has(pattern)) problems.push(`rule ${pattern} decides no file`);

// What code names by path is not called unread. Comments are removed; join('docs', 'x') reads as docs/x.
const NAMED_NOT_READ = [
  'web/scripts/build-brief-samples.ts names docs/agent-doors/brief-samples.md', // writes them, by hand, for a person
  'web/scripts/build-brief-samples.ts names docs/agent-doors/main-buttons.md',
  'src/core/agent-detect.ts names CLAUDE.md', // looks for one in the user's project
  'test/unit/bench/ui-resolve-bench.test.mjs names CLAUDE.md', // writes one in a temporary folder
  'web/src/data/go-links.ts names docs/HANGUL_VIRAL_2026-11-05.md', // where a link was decided
  'web/src/data/go-links.ts names docs/THREADS_PLAN_2026-11.md',
];
const files = new Set(tracked);
const readers = tracked.filter((path) => /\.(ts|tsx|mjs|cjs)$/.test(path) && !path.includes('.generated.')
  && path !== 'test/unit/scripts/plan.test.mjs' && (path === 'scripts/gen-llms-full.cjs'
    || /^(test\/unit|web\/__tests__|web\/src|web\/scripts\/(lib|build-|generate)|src|bin)/.test(path)));
for (const reader of readers) {
  const code = read(reader).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '').replace(/['"]\s*,\s*['"]/g, '/');
  const named = code.match(/(?<![\w@-])(?:docs|spec|research|artifacts|packages|data|test-v2|JOURNAL|CLAUDE)[\w./@-]*/g) ?? [];
  for (const path of new Set(named)) {
    const line = `${reader} names ${path}`;
    if (files.has(path) && !checksFor(path).length && !NAMED_NOT_READ.includes(line)) problems.push(`${line}, which plan.mjs says nothing reads`);
  }
}

// What npm ships runs the packaged tests.
const shipped = JSON.parse(read('package.json')).files.map((entry) => entry.split('*')[0]);
for (const path of tracked) {
  if (shipped.some((entry) => path === entry || path.startsWith(entry.endsWith('/') ? entry : `${entry}/`))
    && !checksFor(path).includes('package')) problems.push(`npm ships ${path}, but it does not run package`);
}

// What the site build reads outside web/ rebuilds the site.
const sources = [...read('scripts/gen-llms-full.cjs').matchAll(/safeRead\('([^']+)'\)/g)].map(([, path]) => path);
if (sources.length < 5) problems.push('gen-llms-full.cjs no longer names its sources as safeRead(\'path\')');
for (const path of [...sources, 'CHANGELOG.md', 'package.json', 'agents/omd-new.md', 'data/surface-drift-2027-01-01.json']) {
  if (!checksFor(path).includes('site')) problems.push(`the site build reads ${path}, but it does not run site`);
}

// The workflow runs every check, under the two names it has always reported. Vercel asks the planner.
const workflow = read('.github/workflows/quality.yml');
for (const check of CHECKS) {
  if (!['catalog', 'site'].includes(check) && !workflow.includes(`if: fromJSON(needs.plan.outputs.checks).${check}\n`)) problems.push(`quality.yml has no job for ${check}`);
}
for (const name of ['CLI', 'Web and reference integrity']) if (!workflow.includes(`{ name: ${name}, `)) problems.push(`quality.yml no longer reports "${name}"`);
if (JSON.parse(read('web/vercel.json')).ignoreCommand !== 'node ../scripts/ci/plan.mjs --vercel') problems.push('web/vercel.json does not ask the planner');

for (const problem of problems) console.error(`✗ ${problem}`);
if (!problems.length) console.log(`✓ check-plan: ${RULES.length} rules hold for ${tracked.length} files`);
process.exitCode = problems.length ? 1 : 0;
