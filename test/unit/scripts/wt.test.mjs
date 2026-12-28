import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const WT = resolve(import.meta.dirname, '../../../scripts/wt.mjs');
let root;
let main;

const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.test', ...args], { cwd, encoding: 'utf8' });
const wt = (...args) => spawnSync(process.execPath, [WT, ...args], { cwd: main, encoding: 'utf8' });
const pathOf = (name) => join(main, '.claude/worktrees', name);

beforeEach(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'omd-wt-')));
  main = join(root, 'repo');
  mkdirSync(join(root, 'origin.git'));
  git(join(root, 'origin.git'), 'init', '--quiet', '--bare', '--initial-branch=main');
  git(root, 'clone', '--quiet', join(root, 'origin.git'), main);
  git(main, 'checkout', '--quiet', '-B', 'main');
  mkdirSync(join(main, 'node_modules/dep'), { recursive: true });
  writeFileSync(join(main, 'node_modules/dep/index.js'), 'dep');
  writeFileSync(join(main, '.gitignore'), 'node_modules\n.claude/worktrees\n');
  writeFileSync(join(main, 'package-lock.json'), '{"lockfileVersion":3}\n');
  git(main, 'add', '-A');
  git(main, 'commit', '--quiet', '-m', 'first');
  git(main, 'push', '--quiet', 'origin', 'main');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

// A tool for the owner's Mac, which has lsof; without lsof it refuses to answer, so there is nothing to test.
describe.skipIf(spawnSync('lsof', ['-v']).error)('wt', () => {
  it('starts a branch from origin/main with dependencies in place, and removes it when it is merged', () => {
    git(main, 'commit', '--quiet', '--allow-empty', '-m', 'local only, not on origin');
    const made = wt('new', 'feat/one');
    expect(made.stderr).toBe('');
    expect(made.stdout.trim()).toBe(pathOf('one'));
    expect(git(pathOf('one'), 'rev-parse', 'HEAD')).toBe(git(main, 'rev-parse', 'origin/main'));
    expect(readFileSync(join(pathOf('one'), 'node_modules/dep/index.js'), 'utf8')).toBe('dep');
    expect(wt('list').stdout).toContain(`feat/one\tclean, merged\t${pathOf('one')}`);

    expect(wt('done', 'feat/one').status).toBe(0);
    expect(existsSync(pathOf('one'))).toBe(false);
    expect(git(main, 'branch', '--list', 'feat/one')).toBe('');
  });

  it('keeps a worktree with uncommitted files, naming them', () => {
    wt('new', 'feat/dirty');
    writeFileSync(join(pathOf('dirty'), 'note.txt'), 'x');
    const result = wt('done', 'feat/dirty');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('1 uncommitted: ?? note.txt');
    expect(existsSync(join(pathOf('dirty'), 'note.txt'))).toBe(true);
  });

  it('keeps a branch that origin/main does not contain', () => {
    wt('new', 'feat/ahead');
    git(pathOf('ahead'), 'commit', '--quiet', '--allow-empty', '-m', 'work');
    const result = wt('done', 'feat/ahead');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('origin/main does not contain it');
    expect(existsSync(pathOf('ahead'))).toBe(true);
  });

  it('keeps a worktree a process is working in', async () => {
    wt('new', 'feat/busy');
    const child = spawn(process.execPath, ['-e', 'console.log(1); setInterval(() => {}, 1000)'], { cwd: pathOf('busy') });
    try {
      await new Promise((ready) => child.stdout.once('data', ready));
      const result = wt('done', 'feat/busy');
      expect(result.status).toBe(1);
      expect(result.stderr).toContain(`in use by pid ${child.pid}`);
    } finally {
      child.kill('SIGKILL');
    }
  });
});
