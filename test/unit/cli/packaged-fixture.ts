import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { TestProject } from 'vitest/node';

/**
 * What a user gets from npm, made once for the three packaged smoke files: build, pack, install the
 * tarball offline into an empty project, install every channel from it, run the doctor.
 *
 * The build runs in a staging copy, never in the repository. Each smoke file used to build in place, so
 * tsup rewrote skills/ while other test files were installing from skills/. The tests only read what is
 * here and write in their own directories.
 */
export interface PackagedCli {
  readonly packedPaths: readonly string[];
  readonly packageRoot: string;
  readonly cli: string;
  /** Four channels installed from the package, with a DESIGN.md. */
  readonly installDir: string;
  readonly doctorReport: string;
}

declare module 'vitest' {
  export interface ProvidedContext { packagedCli: PackagedCli }
}

const repoRoot = resolve(import.meta.dirname, '../../..');

function run(command: string, args: string[], cwd: string): string {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    env: {
      ...process.env,
      CI: '1',
      DISABLE_TELEMETRY: '1',
      DO_NOT_TRACK: '1',
      NO_UPDATE_NOTIFIER: '1',
      npm_config_audit: 'false',
      npm_config_fund: 'false',
    },
  });
  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')}\n${result.stderr || result.stdout}`);
  return result.stdout;
}

/** The files npm would read (package.json `files` plus the ones it always includes) and what the build reads. */
function stage(staging: string): void {
  const { files } = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as { files: string[] };
  const always = readdirSync(repoRoot).filter((name) => /^(package\.json|readme|licen[cs]e)/i.test(name));
  // npm also matches the bare name AGENTS.md in the folders it already walks, so web/AGENTS.md ships too.
  const buildInputs = ['web/AGENTS.md', 'bin', 'src', 'tsup.config.ts', 'tsconfig.json', 'web/scripts', 'web/src/lib', 'web/src/data/refusing-sites.json', 'node_modules/playwright-core'];
  for (const entry of [...always, ...files, ...buildInputs]) {
    const path = entry.split('*')[0].replace(/\/$/, ''); // a glob stages its directory; npm applies the glob
    const source = join(repoRoot, path);
    if (path !== 'dist' && existsSync(source)) cpSync(source, join(staging, path), { recursive: true });
  }
  // playwright-core is bundled into the collector, so it is copied above: esbuild writes the resolved path of
  // every bundled module into the output. The rest of node_modules only has to be found.
  for (const name of readdirSync(join(repoRoot, 'node_modules'))) {
    const link = join(staging, 'node_modules', name);
    if (!existsSync(link)) symlinkSync(join(repoRoot, 'node_modules', name), link);
  }
}

export default function setup(project: TestProject): () => void {
  const root = mkdtempSync(join(tmpdir(), 'omd-packaged-'));
  const [staging, consumer, installDir] = ['staging', 'consumer', 'all-channels'].map((name) => {
    mkdirSync(join(root, name));
    return join(root, name);
  });
  const teardown = () => rmSync(root, { recursive: true, force: true });
  try {
    stage(staging);
    run('npm', ['run', 'build'], staging);
    const packed = run('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', root], staging);
    // npm can print notices before the JSON payload, which starts at the first standalone `[`.
    const [manifest] = JSON.parse(packed.slice(packed.search(/^\[\s*$/m)));

    // The install below is --offline, so what it resolves has to be in npm's cache first. npm ci does not
    // put it there: it fetches tarballs by URL and never asks for the package metadata.
    const { dependencies } = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8'));
    const warm = Object.entries(dependencies).map(([name, range]) => `${name}@${range}`);
    mkdirSync(join(root, 'warm'));
    run('npm', ['install', '--prefer-offline', '--ignore-scripts', '--no-save', '--no-package-lock', ...warm], join(root, 'warm'));

    writeFileSync(join(consumer, 'package.json'), '{"name":"omd-packaged-consumer","private":true}\n');
    run('npm', ['install', '--offline', '--ignore-scripts', '--no-package-lock', join(root, manifest.filename)], consumer);
    const packageRoot = join(consumer, 'node_modules/oh-my-design-cli');
    const cli = join(packageRoot, 'dist/bin/oh-my-design.js');

    run(process.execPath, [
      cli, 'install-skills', '--dir', installDir,
      '--agent', 'claude-code', 'codex', 'opencode', 'cursor', '--all',
    ], installDir);
    writeFileSync(join(installDir, 'DESIGN.md'), '# Packaged install activation\n');
    const doctorReport = run(process.execPath, [cli, 'doctor', '--dir', installDir, '--json', '--self-test'], installDir);

    project.provide('packagedCli', {
      packedPaths: manifest.files.map((file: { path: string }) => file.path),
      packageRoot,
      cli,
      installDir,
      doctorReport,
    });
  } catch (error) {
    teardown();
    throw error;
  }
  return teardown;
}
