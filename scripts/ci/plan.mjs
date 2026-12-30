#!/usr/bin/env node
/**
 * What does this change need? One answer for GitHub (quality.yml), Vercel (web/vercel.json) and the
 * pre-commit hook, so that none of them keeps a path list of its own.
 *
 *   node scripts/ci/plan.mjs --github      the checks for this run, written to GITHUB_OUTPUT
 *   node scripts/ci/plan.mjs --vercel      exit 0: skip the build, exit 1: build (Vercel's contract)
 *   node scripts/ci/plan.mjs --staged      the checks for the commit being made, one per line
 *   node scripts/ci/plan.mjs A B           the checks for the difference between two commits
 *
 * It fails towards work, never towards silence: a path no rule names, a base that is not there, an empty diff
 * and any error all mean everything runs. No dependencies, because it runs before any install.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** core, package, bench: the root vitest projects. catalog: generated data against the references (pre-commit; in
 *  CI it is the first step of web). web, types: the site's tests and type check. capture: the browser fixture.
 *  site: the Next.js build on Vercel. */
export const CHECKS = ['core', 'package', 'bench', 'catalog', 'web', 'types', 'capture', 'site'];

/**
 * The first pattern that matches a path decides. `*` stays inside one folder, `**` does not.
 *
 * These come from tracing what each check opens (docs/pipeline/RESULTS.md, "How the rules were found"), not from
 * what a folder is called; check-plan.mjs, a guard on every pull request, keeps them true. A rule with no check says that nothing reads the file. Left out on purpose, because they
 * can change everything: package.json, package-lock.json, .github/workflows, .github/actions, .husky.
 *
 * Two reads are left to another check: the site build type-checks the tests (types does that), and the catalog data
 * counts public skills from each SKILL.md (web runs the same step, and check-counts runs on every commit).
 */
export const RULES = [
  // Documents that a test, the package or the site build does read
  ['docs/guide/**', 'site'],
  ['docs/{CLI_QUICKSTART,DESIGN_MD_CORE_V2_MIGRATION_PLAN}.md', 'package'],
  ['docs/{CLI_V2_AUTOPILOT_CONTRACT,OMD_2_0_LUNA_MAX_RELEASE_PLAN}.md', 'bench'],
  ['docs/design-excellence/**', 'core', 'package'],
  ['docs/drafts/**', 'core', 'web'],
  ['docs/agent-doors/E2E.md', 'web'], // agents.test.ts: an agent marked as tested has its record
  ['docs/design-md-weight/{migrated,golden-samples}/**', 'core', 'web'],
  ['docs/research/{2026-10-14-referral,2026-10-20-r11}/**', 'core', 'web'],
  ['CHANGELOG.md', 'package', 'web', 'site'],
  ['README.md', 'package', 'site'],
  ['LICENSE', 'package', 'web'],
  ['{AGENTS,MIGRATION,README.*}.md', 'package'],
  ['web/AGENTS.md', 'package'],
  ['spec/design-md-core-v2.md', 'core', 'package', 'bench', 'site'],
  ['spec/{schema,fixtures}/**', 'core', 'package', 'bench', 'web'],
  ['.github/ISSUE_TEMPLATE/**', 'web'],
  ['.github/assets/**', 'package'],

  // Text and records that nothing reads
  ['{docs,spec,artifacts,research,packages}/**'],
  ['{CLAUDE,JOURNAL}.md'],
  ['.github/PULL_REQUEST_TEMPLATE.md'],
  ['web/{README.md,CLAUDE.md,.env.example,docs/**}'],
  ['data/{architecture-proposals,issues,reference-audits}/**'],

  // The catalog and what is generated from it
  ['web/references/**', 'core', 'package', 'catalog', 'web', 'site'],
  ['design-md/**', 'catalog', 'web'],
  ['.{claude,codex}/data/**', 'catalog', 'web'],
  ['data/{colour-grounding,source-reachability-*,surface-drift-*}.json', 'catalog', 'web', 'site'],
  ['data/evidence-ledger.json', 'catalog', 'web'],
  ['data/**', 'core', 'package', 'bench', 'catalog', 'web'],

  // The CLI and what it ships
  ['test/unit/bench/**', 'bench'],
  ['benchmarks/ui-resolve-bench/{scripts,fixtures}/**', 'core', 'package', 'bench'],
  ['benchmarks/**', 'bench'],
  ['test/**', 'core', 'package', 'bench'],
  ['test-v2/{tools,content-runs}/**', 'core', 'package'],
  ['test-v2/**'],
  ['{src,bin}/**', 'core', 'package', 'bench', 'web'],
  ['{tsup.config.ts,tsconfig.json,vitest.config.ts}', 'core', 'package', 'bench'],
  ['skills/*/SKILL.md', 'core', 'package', 'bench', 'web', 'site'],
  ['skills/omd-reference-capture/**', 'core', 'package', 'bench', 'web', 'capture'],
  ['skills/**', 'core', 'package', 'bench', 'web'],
  ['agents/**', 'core', 'package', 'bench', 'site'],
  ['.claude/{hooks/**,settings.json}', 'core', 'package', 'bench'],
  ['{.claude,.agents,.codex}/**', 'core'],
  ['skills-lock.json', 'core'],

  // Tools of this repository
  ['scripts/gen-llms-full.cjs', 'core', 'site'],
  ['scripts/{analytics,activation,execution}/**', 'core'],
  ['scripts/{lang,fonts,design-md-v3,hangul}/**', 'core', 'web', 'types'],
  ['scripts/{workers,t1}/**', 'web', 'capture'], // they read other people's sites: open-browser.test.ts, check-refusals.mjs
  ['scripts/{growth,content,readme,site-audit,collection-r4,bench}/**'],
  ['scripts/ci/**', ...CHECKS],
  ['scripts/**', 'core', 'package', 'bench', 'catalog', 'web'],
  ['config/**', 'capture', 'web'],

  // The site
  ['web/__tests__/fixtures/reference-capture/**', 'capture', 'web', 'types'],
  ['web/__tests__/{catalog-integrity,reference-quality,reference-ast-fleet,evidence-integrity}.test.ts', 'catalog', 'web', 'types'],
  ['web/{__tests__/**,**.test.ts,**.test.tsx}', 'web', 'types'],
  ['web/scripts/**', 'core', 'package', 'catalog', 'web', 'types', 'capture', 'site'],
  ['web/src/data/refusing-sites.json', 'core', 'package', 'catalog', 'web', 'types', 'capture', 'site'], // inside the collector that ships
  ['web/src/{lib,data}/**', 'core', 'catalog', 'web', 'types', 'capture', 'site'],
  ['web/public/schema/**', 'core', 'web', 'site'],
  ['web/public/llms*.txt', 'catalog', 'web', 'site'],
  ['web/{package.json,package-lock.json}', ...CHECKS],
  ['web/**', 'web', 'types', 'site'],
];

const matcher = (pattern) => new RegExp(`^${pattern
  .replace(/[.+()[\]|^$]/g, '\\$&')
  .replace(/\{([^}]*)\}/g, (_, names) => `(?:${names.replaceAll(',', '|')})`)
  .replace(/\*\*|\*/g, (stars) => (stars === '**' ? '.*' : '[^/]*'))}$`);
const COMPILED = RULES.map((rule) => [matcher(rule[0]), rule]);

/** The rule that decides a path, if one names it. */
export const ruleFor = (path) => COMPILED.find(([pattern]) => pattern.test(path))?.[1];

/** The checks one path needs. A path no rule names needs all of them. */
export const checksFor = (path) => ruleFor(path)?.slice(1) ?? CHECKS;

/** The checks a list of changed paths needs, in CHECKS order. No paths is not "no work": it means the diff failed. */
export function plan(paths) {
  const needed = new Set(paths.length ? paths.flatMap(checksFor) : CHECKS);
  return CHECKS.filter((check) => needed.has(check));
}

/** --no-renames: a file moved from web/src to docs has to count as a change in web/src. -z: names come unquoted. */
function changed(...range) {
  return execFileSync('git', ['diff', '--name-only', '--no-renames', '-z', ...range], {
    encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'],
  }).split('\0').filter(Boolean);
}

/** Paths for the calling system, or null when everything has to run whatever changed. */
function changedFor(mode, env) {
  if (mode === '--staged') return changed('--cached');
  // actions/checkout leaves HEAD on the merge commit of a pull request; its first parent is the base.
  if (mode === '--github') return env.GITHUB_EVENT_NAME === 'pull_request' ? changed('HEAD^1', 'HEAD') : null;
  if (mode === '--vercel') {
    // Production always builds. A branch's first push has no previous deployment to compare with, and one that
    // Vercel's ten-commit clone no longer reaches makes git fail, which also means build.
    return env.VERCEL_ENV === 'preview' && env.VERCEL_GIT_PREVIOUS_SHA
      ? changed(env.VERCEL_GIT_PREVIOUS_SHA, 'HEAD') : null;
  }
  throw new Error(`unknown mode ${mode}`);
}

function main([mode, head]) {
  let checks = CHECKS;
  let why = 'everything';
  try {
    const paths = head ? changed(mode, head) : changedFor(mode, process.env);
    if (paths) {
      checks = plan(paths);
      why = `${paths.length} changed files`;
    }
  } catch (error) {
    why = `everything, because the change could not be read: ${error.stderr?.toString().trim() || error.message}`;
  }
  console.error(`plan (${why}): ${checks.join(' ') || 'nothing'}`);
  if (mode === '--vercel') return checks.includes('site') ? 1 : 0;
  if (mode === '--github') {
    const answer = JSON.stringify(Object.fromEntries(CHECKS.map((check) => [check, checks.includes(check)])));
    appendFileSync(process.env.GITHUB_OUTPUT, `checks=${answer}\n`);
  } else if (checks.length) console.log(checks.join('\n'));
  return 0;
}

// realpath: the hook is reached through a symlink, and not recognising ourselves would mean exit 0, "nothing to do".
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
