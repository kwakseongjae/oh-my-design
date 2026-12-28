import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { CHECKS, plan } from '../../../scripts/ci/plan.mjs';

const ROOT = resolve(import.meta.dirname, '../../..');
const PLAN = join(ROOT, 'scripts/ci/plan.mjs');

describe('what a change needs', () => {
  it.each([
    ['docs only', ['docs/ROADMAP.md', 'docs/research/2026-12-10-direction/new.md', 'JOURNAL.md'], ''],
    ['one reference', ['web/references/toss/DESIGN.md'], 'core package catalog web site'],
    ['a landed reference with its copies', [
      'web/references/toss/DESIGN.md', 'design-md/toss/DESIGN.md', 'data/reference-fingerprints.json',
      '.claude/data/reference-fingerprints.json', 'web/src/data/registry.generated.ts', 'README.md',
    ], CHECKS.join(' ')],
    ['web/src only', ['web/src/components/brand-a/site-footer.tsx'], 'web types site'],
    ['a site test only', ['web/__tests__/r11-hero.test.ts', 'web/src/lib/gtag.test.ts'], 'web types'],
    ['a SKILL.md, which the site build reads', ['skills/omd-apply/SKILL.md'], 'core package bench web site'],
    ['another file of a skill, which it does not', ['skills/hangul/scripts/check.mjs'], 'core package bench web'],
    ['benchmark records only', ['benchmarks/ui-resolve-bench/reports/x/RESULTS.md'], 'bench'],
    ['benchmark tests only', ['test/unit/bench/ui-resolve-bench.test.mjs'], 'bench'],
    ['the changelog, a page of the site', ['CHANGELOG.md'], 'package web site'],
    ['docs/guide, part of llms-full.txt', ['docs/guide/skills.md'], 'site'],
    ['the record of the agents that were run, which a site test looks for', ['docs/agent-doors/E2E.md'], 'web'],
    ['its neighbours, which nothing reads', ['docs/agent-doors/main-buttons.md'], ''],
    ['a root lockfile', ['package-lock.json'], CHECKS.join(' ')],
    ['a web lockfile', ['web/package-lock.json'], CHECKS.join(' ')],
    ['a workflow', ['.github/workflows/quality.yml'], CHECKS.join(' ')],
    ['a composite action', ['.github/actions/web-deps/action.yml'], CHECKS.join(' ')],
    ['the planner itself', ['scripts/ci/plan.mjs'], CHECKS.join(' ')],
    ['the hook', ['.husky/pre-commit'], CHECKS.join(' ')],
    ['a mix: the union', ['docs/ROADMAP.md', 'benchmarks/README.md', 'web/src/app/robots.ts'], 'bench web types site'],
    ['a path no rule names', ['docs/ROADMAP.md', 'something-new/file.txt'], CHECKS.join(' ')],
    ['an empty diff', [], CHECKS.join(' ')],
  ])('%s', (_name, paths, expected) => {
    expect(plan(paths).join(' ')).toBe(expected);
  });

  it('and the rules are still true (check-plan.mjs, a guard on every pull request)', () => {
    const result = spawnSync(process.execPath, [join(ROOT, 'scripts/ci/check-plan.mjs')], { encoding: 'utf8' });
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });
});

describe('reading the change', () => {
  let root;
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.test', ...args], { cwd: root, encoding: 'utf8' }).trim();
  const put = (path, text = 'x') => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  const commit = (...paths) => {
    for (const path of paths) put(path, String(Math.random()));
    git('add', '-A');
    git('commit', '--quiet', '-m', 'x');
    return git('rev-parse', 'HEAD');
  };
  const start = () => {
    root = mkdtempSync(join(tmpdir(), 'omd-plan-'));
    git('init', '--quiet', '--initial-branch=main');
    return commit('web/src/page.tsx', 'docs/a.md');
  };
  const run = (args, env = {}, cwd = root) => spawnSync(process.execPath, [PLAN, ...args], {
    cwd, encoding: 'utf8', env: { PATH: process.env.PATH, HOME: root, GITHUB_OUTPUT: join(root, 'output'), ...env },
  });
  const github = (event) => {
    const result = run(['--github'], { GITHUB_EVENT_NAME: event });
    expect(result.status).toBe(0);
    const answer = JSON.parse(readFileSync(join(root, 'output'), 'utf8').trim().replace('checks=', ''));
    return Object.keys(answer).filter((check) => answer[check]);
  };

  it('GitHub: a pull request is its merge commit against the base', () => {
    start();
    git('checkout', '--quiet', '-b', 'feature');
    commit('docs/b.md');
    git('checkout', '--quiet', 'main');
    commit('web/src/other.tsx'); // on main meanwhile, not part of the pull request
    git('merge', '--quiet', '--no-ff', '-m', 'merge', 'feature');
    expect(github('pull_request')).toEqual([]);
  });

  it.each(['push', 'schedule', 'workflow_dispatch'])('GitHub: %s runs everything', (event) => {
    start();
    commit('docs/b.md');
    expect(github(event)).toEqual(CHECKS);
  });

  it('GitHub: a pull request without a base runs everything', () => {
    start(); // one commit, so HEAD^1 is not there
    expect(github('pull_request')).toEqual(CHECKS);
  });

  it('Vercel: skips (0) when nothing the site reads changed since its last deployment, builds (1) otherwise', () => {
    const deployed = start();
    const vercel = (env) => run(['--vercel'], { VERCEL_ENV: 'preview', ...env }, join(root, 'web')).status;
    commit('docs/b.md');
    expect(vercel({ VERCEL_GIT_PREVIOUS_SHA: deployed })).toBe(0);
    expect(vercel({ VERCEL_GIT_PREVIOUS_SHA: deployed, VERCEL_ENV: 'production' })).toBe(1);
    expect(vercel({ VERCEL_GIT_PREVIOUS_SHA: deployed, VERCEL_ENV: '' })).toBe(1);
    expect(vercel({})).toBe(1); // first push of a branch
    expect(vercel({ VERCEL_GIT_PREVIOUS_SHA: '0123456789012345678901234567890123456789' })).toBe(1); // beyond the shallow clone
    commit('web/src/page.tsx');
    commit('docs/c.md'); // the last commit alone would say skip
    expect(vercel({ VERCEL_GIT_PREVIOUS_SHA: deployed })).toBe(1);
  });

  it('answers the same when it is reached through a symlink, as the shared hook does', () => {
    const before = start();
    commit('web/src/page.tsx');
    symlinkSync(ROOT, join(root, 'link'));
    const result = spawnSync(process.execPath, [join(root, 'link/scripts/ci/plan.mjs'), '--vercel'], {
      cwd: root, env: { PATH: process.env.PATH, VERCEL_ENV: 'preview', VERCEL_GIT_PREVIOUS_SHA: before },
    });
    expect(result.status).toBe(1);
  });

  it('a file moved out of the site counts where it was; names with spaces and Hangul are read as they are', () => {
    const before = start();
    git('mv', 'web/src/page.tsx', 'docs/페이지 1.md');
    git('commit', '--quiet', '-m', 'move');
    expect(run([before, 'HEAD']).stdout.trim().split('\n')).toEqual(['web', 'types', 'site']);
  });

  it('pre-commit: only what is staged', () => {
    start();
    put('web/references/x/DESIGN.md');
    put('docs/b.md');
    git('add', 'docs/b.md');
    expect(run(['--staged']).stdout).toBe('');
    git('add', '-A');
    expect(run(['--staged']).stdout.split('\n')).toContain('catalog');
  });
});
