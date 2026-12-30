#!/usr/bin/env node
/**
 * Worktrees, the same way every time.
 *
 *   node scripts/wt.mjs new <branch>    worktree at .claude/worktrees/<name> from origin/main, dependencies ready
 *   node scripts/wt.mjs done <branch>   removes the worktree and its branch once nothing would be lost
 *   node scripts/wt.mjs list            every worktree: clean or not, merged or not, in use or not
 *
 * `done` refuses when there are uncommitted files, when a process works in the folder, or when origin/main does
 * not contain the branch. There is no --force: whatever it refuses is for a person to look at.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { basename, join, sep } from 'node:path';

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const succeeds = (cwd, ...args) => spawnSync('git', args, { cwd, stdio: 'ignore' }).status === 0;
const same = (a, b) => existsSync(a) && existsSync(b) && readFileSync(a).equals(readFileSync(b));

function worktrees(cwd) {
  return git(cwd, 'worktree', 'list', '--porcelain').split('\n\n').filter(Boolean).map((block) => {
    const field = (name) => block.match(new RegExp(`^${name} (.+)$`, 'm'))?.[1];
    return { path: field('worktree'), branch: field('branch')?.replace('refs/heads/', '') };
  });
}

/** Pids whose working directory is the folder or inside it. */
function processesIn(path) {
  const root = realpathSync(path);
  const { stdout, error } = spawnSync('lsof', ['-a', '-d', 'cwd', '-F', 'pn'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (error) throw new Error(`cannot tell which processes use ${path}: ${error.message}`);
  let pid;
  const found = [];
  for (const line of stdout.split('\n')) {
    if (line[0] === 'p') pid = line.slice(1);
    else if (line[0] === 'n' && (line.slice(1) === root || line.slice(1).startsWith(root + sep))) found.push(pid);
  }
  return found;
}

function state(cwd, { path, branch }) {
  if (!existsSync(path)) return { missing: true };
  return {
    dirty: git(path, 'status', '--porcelain').split('\n').filter(Boolean),
    merged: Boolean(branch) && succeeds(cwd, 'merge-base', '--is-ancestor', branch, 'origin/main'),
    pids: processesIn(path),
  };
}

function create(cwd, branch) {
  const main = worktrees(cwd)[0].path;
  const path = join(main, '.claude/worktrees', basename(branch));
  if (existsSync(path)) throw new Error(`${path} exists already`);
  git(main, 'fetch', '--quiet', 'origin', 'main');
  git(main, 'worktree', 'add', '--quiet', '--no-track', '-b', branch, path, 'origin/main');
  for (const dir of ['.', 'web']) {
    const from = join(main, dir);
    const to = join(path, dir);
    if (!existsSync(join(to, 'package-lock.json'))) continue;
    // A copy-on-write clone costs no disk and no install, but only the same lockfile makes it the right one.
    if (existsSync(join(from, 'node_modules')) && same(join(from, 'package-lock.json'), join(to, 'package-lock.json'))) {
      // cp, not fs.cpSync: that one ignores its clone flag here and wrote 890 MB in three times the time.
      const clone = process.platform === 'darwin' ? '-Rc' : '-R';
      execFileSync('cp', [clone, join(from, 'node_modules'), join(to, 'node_modules')]);
    } else {
      execFileSync('npm', ['ci'], { cwd: to, stdio: 'inherit' });
    }
  }
  console.log(path);
}

function finish(cwd, branch) {
  const all = worktrees(cwd);
  const tree = all.slice(1).find((item) => item.branch === branch);
  if (!tree) throw new Error(`no worktree has the branch ${branch}`);
  git(all[0].path, 'fetch', '--quiet', 'origin', 'main');
  const { missing, dirty, merged, pids } = state(cwd, tree);
  const reasons = missing ? ['its folder is gone; look, then run git worktree prune'] : [
    dirty.length && `${dirty.length} uncommitted: ${dirty.slice(0, 5).join(', ')}`,
    pids.length && `in use by pid ${pids.join(', ')}`,
    !merged && 'origin/main does not contain it',
  ].filter(Boolean);
  if (reasons.length) throw new Error(`${tree.path} stays: ${reasons.join('; ')}`);
  git(all[0].path, 'worktree', 'remove', tree.path);
  git(all[0].path, 'branch', '-D', branch); // merged into origin/main, checked above; -d would compare with HEAD
  console.log(`removed ${tree.path} and ${branch}`);
}

function list(cwd) {
  for (const tree of worktrees(cwd)) {
    const { missing, dirty, merged, pids } = state(cwd, tree);
    const notes = missing ? ['folder gone'] : [
      dirty.length ? `${dirty.length} uncommitted` : 'clean',
      merged ? 'merged' : 'not merged',
      pids.length && `in use (${pids.length})`,
    ].filter(Boolean);
    console.log(`${tree.branch ?? '(detached)'}\t${notes.join(', ')}\t${tree.path}`);
  }
}

const [command, branch] = process.argv.slice(2);
const commands = { new: create, done: finish, list };
if (!Object.hasOwn(commands, command ?? '') || (command !== 'list' && !branch)) {
  console.error('usage: node scripts/wt.mjs new <branch> | done <branch> | list');
  process.exit(2);
}
try {
  commands[command](process.cwd(), branch);
} catch (error) {
  console.error(`wt: ${error.stderr?.toString().trim() || error.message}`);
  process.exit(1);
}
