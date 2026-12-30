#!/usr/bin/env node
/**
 * Capture MCP server for sandboxed workers (docs/WORKER_PLAN_2026-10-29.md §4).
 *
 * A Codex worker runs in a sandbox where Chrome cannot start. This stdio MCP server runs outside the sandbox and
 * opens exactly one fixed tool, `probe_page`, which runs web/scripts/probe-keyboard-states.mjs in the worker's own
 * Chrome (`--browser worker`: headed, a fresh temporary profile, never the owner's profile or logins). There is
 * deliberately no tool that runs arbitrary code: that would undo the sandbox.
 *
 * Output goes to artifacts/reference-evidence/visual/<id>/<timestamp>/ (local-only, never committed):
 * states.json, summary.txt, shots/<key>-<state>.png, viewport.png, full.png, scroll.webm.
 *
 * Wired by scripts/workers/spawn.sh --mcp capture. Uses the MCP SDK installed under packages/mcp.
 *
 * `--browser headless` (spawn.sh --mcp capture-headless) runs the same probe with no window, so a batch can run
 * while the owner is at the computer (docs/ROADMAP.md T0). The default stays the headed worker Chrome. A site that
 * refuses an automated browser ends the call and is not asked again (capture.mjs); the worker reports it. Whether such a
 * site may be opened in a window at night is the owner's decision (docs/ROADMAP.md T0), not the worker's.
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { captureService } from './capture.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const req = createRequire(path.join(REPO, 'packages/mcp/package.json'));
const { McpServer } = await import(req.resolve('@modelcontextprotocol/sdk/server/mcp.js'));
const { StdioServerTransport } = await import(req.resolve('@modelcontextprotocol/sdk/server/stdio.js'));
const { z } = await import(req.resolve('zod'));

const BROWSER = process.argv.includes('--browser') ? process.argv[process.argv.indexOf('--browser') + 1] : 'worker';
if (BROWSER !== 'worker' && BROWSER !== 'headless') { console.error('--browser must be "worker" or "headless"'); process.exit(2); }
const capture = captureService({ browser: BROWSER });

const server = new McpServer({ name: 'omd-capture', version: '0.1.0' });
server.registerTool('probe_page', {
  description:
    `Load one public page in ${BROWSER === 'headless' ? 'a headless Chrome (no window' : 'the worker Chrome (headed'}, fresh profile, consent rejected) and measure it with probe-keyboard-states.mjs. ` +
    'mode "survey" lists interactive elements to choose from and records the census (every custom property with its value, the top rendered colours, paragraph ink, fonts and @font-face sources), a text census (text-census.json: the sizes headings and paragraphs are set in) plus page screenshots and a scroll video; mode "states" measures up to 6 controls (identity, rest, hover, pressed, keyboard focus) ' +
    'and saves a PNG crop of each control in each state, page screenshots (viewport, full) and a scroll video. Returns the summary and the output directory. An answer that starts with REFUSED means the site refuses an automated browser: report it and stop reading that site.',
  inputSchema: {
    url: z.string().regex(/^https?:\/\/[^\s]+$/),
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/).describe('reference id, e.g. sbb'),
    locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/).default('en-US'),
    mode: z.enum(['survey', 'states']).default('states'),
    viewport: z.enum(['desktop', 'phone']).default('desktop')
      .describe('desktop = 1440x1000 (the default every reference was measured at). phone = 390x844 with touch, and a phone user agent: only for a product that is a mobile web, and only when the order says so. Use the same viewport for the survey and the states call, and say in your report which one each value came from.'),
    controls: z.array(z.object({
      key: z.string().regex(/^[a-z0-9-]{1,30}$/),
      label: z.string().max(80).optional(),
      find: z.object({
        tag: z.string().max(20).optional(), text: z.string().max(120).optional(), exact: z.boolean().optional(),
        landmark: z.string().max(20).optional(), selector: z.string().max(300).optional(), minH: z.number().optional(),
        nth: z.number().int().min(0).max(50).optional(), href: z.string().max(300).optional(),
      }),
    })).max(6).optional().describe('required for mode "states": the controls to measure, in the probe cfg shape'),
    close: z.array(z.string().regex(/^[^,]{1,200}$/)).max(4).optional()
      .describe('CSS selectors of dialog close buttons to click once after the consent step (a region, newsletter or promo dialog that covers the page or traps focus). Close buttons only: never Accept, Confirm or a country choice. Each click is printed as "# closed <selector>: <label>".'),
    hideOverlays: z.boolean().optional()
      .describe('states mode: hide a fixed/sticky layer that still covers a control during the pointer pass only. Say so in your report.'),
  },
}, async (call) => {
  const { text, isError } = await capture(call);
  return { content: [{ type: 'text', text }], isError };
});

await server.connect(new StdioServerTransport());
