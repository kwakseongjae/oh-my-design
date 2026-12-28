import { afterEach, describe, expect, inject, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const { packedPaths, cli } = inject('packagedCli');
let root: string | null = null;

function run(command: string, args: string[], cwd: string) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      OMD_BROWSER: 'chrome',
      NO_UPDATE_NOTIFIER: '1',
      npm_config_audit: 'false',
      npm_config_fund: 'false',
    },
  });
  expect(result.status, `${command} ${args.join(' ')}\n${result.stderr || result.stdout}`).toBe(0);
  return result;
}

afterEach(() => {
  if (root && existsSync(root)) rmSync(root, { recursive: true, force: true });
  root = null;
});

describe('published Aphrodite dependency closure', () => {
  it('installs into a clean consumer and runs its font, fx, and real render paths', () => {
    root = mkdtempSync(join(tmpdir(), 'omd-packaged-aphrodite-'));
    const consumerDir = root;
    const packagedPaths = new Set(packedPaths);
    for (const path of [
      'skills/omd-aphrodite/SKILL.md',
      'test-v2/tools/font-inline.mjs',
      'test-v2/tools/render-integrity.mjs',
      'test-v2/tools/lib/browser.mjs',
      'docs/design-excellence/storyboard-review.md',
      'docs/design-excellence/fx-library/scroll-gsap/lib/LICENSES.md',
    ]) expect(packagedPaths.has(path), `tarball contains ${path}`).toBe(true);

    run(process.execPath, [cli, 'install-skills', '--dir', consumerDir, '--agent', 'codex', '--skills', 'omd-aphrodite', '--skills-only'], consumerDir);

    const skillRoot = join(consumerDir, '.agents/skills/omd-aphrodite');
    for (const path of [
      'SKILL.md',
      'docs/design-excellence/landing-craft-codex.md',
      'docs/design-excellence/storyboard-review.md',
      'docs/design-excellence/fx-library/INDEX.md',
      'docs/design-excellence/fx-library/scroll-gsap/lib/LICENSES.md',
    ]) expect(existsSync(join(skillRoot, path)), `installed ${path}`).toBe(true);
    expect(readFileSync(join(skillRoot, 'SKILL.md'), 'utf8')).toContain('omd check render');

    expect(run(process.execPath, [cli, 'font', 'inline', '--list'], consumerDir).stdout).toContain('fraunces');
    run(process.execPath, [join(skillRoot, 'docs/design-excellence/fx-library/scroll-gsap/build.mjs')], consumerDir);

    const html = join(consumerDir, 'render.html');
    writeFileSync(html, '<!doctype html><style>*{box-sizing:border-box}body{margin:0;font-family:sans-serif}main{padding:32px}</style><main>Installed render check</main>\n');
    const checked = run(process.execPath, [cli, 'check', 'render', html, '--json'], consumerDir);
    expect(checked.stdout).toContain('"verdict": "PASS"');
  }, 60_000);
});
