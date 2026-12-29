/**
 * One call of the capture service (capture-mcp.mjs), without the MCP around it, so that web/scripts/check-refusals.mjs can
 * run it as it is.
 *
 * A site that refuses an automated browser ends the call, also when it does so on a later load (the scroll film, the text
 * census): its pictures are removed, nothing it said is left but the refusal, and the service does not ask it again.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REFUSED_EXIT, siteOf } from '../../web/scripts/lib/open-browser.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PROBE = path.join(REPO, 'web/scripts/probe-keyboard-states.mjs');
const TEXT_CENSUS = path.join(REPO, 'web/scripts/text-census.mjs');
/** The probe ended at its time limit with what it had read. */
const PARTIAL_EXIT = 5;
const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');

function run(script, args, timeoutMs) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [script, ...args], { cwd: path.join(REPO, 'web') });
    let out = '', err = '';
    const t = setTimeout(() => p.kill('SIGTERM'), timeoutMs);
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('close', (code) => { clearTimeout(t); resolve({ code, out, err }); });
  });
}

/** `probeFlags` is for the check, which has no reason to wait for a page of its own. */
export function captureService({ browser = 'worker', root = path.join(REPO, 'artifacts/reference-evidence/visual'), probeFlags = [] } = {}) {
  const refused = new Map(); // site -> its refusal, for as long as this service runs
  const refusedAnswer = (message) => ({ isError: true, text: `REFUSED · ${message}\nReport it and leave this site out. No value of it may be used, and it is not asked again.` });

  return async ({ url, id, locale, mode, viewport, controls, close, hideOverlays }) => {
    const before = refused.get(siteOf(url));
    if (before) return refusedAnswer(before);
    if (mode === 'states' && !controls?.length) return { isError: true, text: 'mode "states" needs controls (run mode "survey" first)' };
    const dir = path.join(root, id, stamp());
    fs.mkdirSync(dir, { recursive: true });
    const main = path.join(dir, mode === 'survey' ? 'survey.json' : 'states.json');
    const args = [url, '--browser', browser, '--locale', locale, '--out', main, '--quiet', '--summary', ...probeFlags];
    if (close?.length) args.push('--close', close.join(','));
    if (viewport === 'phone') args.push('--viewport', 'phone');
    if (mode === 'survey') args.push('--survey', '--census', '--visual', dir);
    else {
      const cfg = path.join(dir, 'cfg.json');
      // close / hideOverlays are recorded beside the controls so the orchestrator's re-measurement can repeat the
      // exact call (2026-11-06: four batch-6 headlines needed a second run because these flags weren't saved).
      fs.writeFileSync(cfg, JSON.stringify({ controls, ...(close?.length ? { close } : {}), ...(hideOverlays ? { hideOverlays: true } : {}), ...(viewport === 'phone' ? { viewport } : {}) }, null, 2));
      args.push('--cfg', cfg, '--shots', path.join(dir, 'shots'), '--visual', dir);
      if (hideOverlays) args.push('--hide-overlays');
    }
    const r = await run(PROBE, args, 15 * 60 * 1000);
    let last = r, record = main, census = '';
    // A survey also records the sizes headings and paragraphs are set in (they are not interactive, so the probe's
    // rows do not hold them). Always headless: it only reads, and it must not open a second window. An error here
    // leaves the survey as it is; a refusal does not.
    if (mode === 'survey' && r.code === 0) {
      const file = path.join(dir, 'text-census.json');
      const t = await run(TEXT_CENSUS, [url, '--locale', locale, '--out', file, ...(viewport === 'phone' ? ['--viewport', 'phone'] : [])], 2 * 60 * 1000);
      if (t.code === REFUSED_EXIT) { last = t; record = file; }
      else census = `\n${(t.out + t.err).trim().split('\n').pop()}`;
    }
    if (last.code === REFUSED_EXIT) {
      const said = JSON.parse(fs.readFileSync(record, 'utf8'));
      const refusal = said.boot?.refused ?? said.refused;
      for (const site of refusal.sites) refused.set(site, refusal.message);
      fs.rmSync(dir, { recursive: true });
      fs.mkdirSync(dir);
      fs.writeFileSync(path.join(dir, 'refused.json'), JSON.stringify({ url, ...refusal }, null, 1) + '\n');
      return refusedAnswer(refusal.message);
    }
    fs.writeFileSync(path.join(dir, 'summary.txt'), r.out + r.err + census);
    const files = fs.readdirSync(dir, { recursive: true }).filter((f) => /\.(png|webm|json|txt)$/.test(f)).sort();
    return {
      isError: r.code !== 0 && r.code !== PARTIAL_EXIT,
      text: [`exit ${r.code} · output ${dir}`, `files: ${files.join(', ')}`, '', (r.out + r.err).slice(-12000) + census].join('\n'),
    };
  };
}
