#!/usr/bin/env node
/**
 * Runs the real tools, in the real browser, against a server of our own that refuses at a chosen moment, and counts what it
 * was asked. Part of `npm run capture:fixture:check`.
 *
 * A page is asked for as /<name>?allow=<n>: the first n requests for it are served, every later one is a 403. localhost and
 * 127.0.0.1 are two sites on one server, so /hop can send a visitor from one to the other.
 */
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { captureService } from "../../scripts/workers/capture.mjs";
import { launchBrowser, openUrl, refuse, Refused, refusing, REFUSED_EXIT } from "./lib/open-browser.mjs";

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = resolve(WEB, "..");
const TMP = mkdtempSync(join(tmpdir(), "omd-refusals-"));

/** What leads to the other site: a new window, one behind a redirect, a frame, a picture. */
const LEADS = (other) => `<!doctype html><title>Leads away</title><a id="window" target="_blank" href="${other}/kept-window">a</a><a id="hop" target="_blank" href="/hop-kept-window">b</a><iframe src="${other}/kept-frame"></iframe>`;
const PAGE = `<!doctype html><html lang="en"><title>A shop</title><style>button{background:#123456;color:#fff;height:44px;width:140px;border:0}button:hover{background:#654321}</style>
<h1>A shop</h1><p>${"Words in a paragraph. ".repeat(60)}</p>${"<button>Buy now</button><a href='#more'>More</a>".repeat(12)}<script>fetch("/seen?webdriver=" + navigator.webdriver)</script></html>`;
/** Every document asked for, by name, and the user agents it was asked with. */
const asked = new Map(), webdriver = new Set();
const server = createServer((request, response) => {
  const url = new URL(request.url, "http://shop.test");
  const name = url.pathname.slice(1);
  if (name === "robots.txt") return response.writeHead(302, { location: "/rules" }).end();
  if (name === "rules") {
    const rules = request.headers.host.startsWith("localhost:") ? "User-agent: ClaudeBot\nDisallow: /by-name" : "User-agent: *\nDisallow: /\nAllow : /$";
    return response.writeHead(200, { "content-type": "text/plain" }).end(rules);
  }
  if (name === "seen") { webdriver.add(url.searchParams.get("webdriver")); return response.writeHead(204).end(); }
  if (!["document", "iframe"].includes(request.headers["sec-fetch-dest"])) return response.writeHead(404).end();
  const agents = asked.get(name) ?? asked.set(name, []).get(name);
  agents.push(request.headers["user-agent"]);
  if (!name) return response.writeHead(200, { "content-type": "text/html" }).end(`<title>Front</title><iframe src="/inside?allow=9"></iframe><a target="_blank" href="/window">window</a><a href="/click">click</a>`);
  if (name.startsWith("hop")) return response.writeHead(302, { location: `http://127.0.0.1:${server.address().port}/end-${name}?allow=0` }).end();
  if (name === "refresh") return response.writeHead(200, { "content-type": "text/html" }).end(`<title>moving</title><meta http-equiv="refresh" content="0;url=http://127.0.0.1:${server.address().port}/kept-refresh">`);
  if (name === "leads") return response.writeHead(200, { "content-type": "text/html" }).end(LEADS(`http://127.0.0.1:${server.address().port}`));
  const served = agents.length <= Number(url.searchParams.get("allow"));
  response.writeHead(served ? 200 : 403, { "content-type": "text/html; charset=utf-8" }).end(served ? PAGE : "<title>no</title>");
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
const { port } = server.address();
const at = (name, allow) => `http://localhost:${port}/${name}?allow=${allow}`;
const count = (name) => asked.get(name)?.length ?? 0;

const problems = [];
const same = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(`${what}: ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`); };
const run = (script, args, env = {}) => new Promise((done) => {
  const child = spawn(process.execPath, ["--no-warnings", ...(script.endsWith(".ts") ? ["--experimental-strip-types"] : []), script, ...args], { cwd: WEB, env: { ...process.env, ...env } });
  let said = "";
  child.stdout.on("data", (chunk) => (said += chunk));
  child.stderr.on("data", (chunk) => (said += chunk));
  child.on("close", (code) => done({ code, said, lines: said.split("\n").filter((line) => line.includes("refuses an automated browser")).length }));
});
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const PROBE = join(WEB, "scripts/probe-keyboard-states.mjs");
const FAST = ["--wait", "200", "--locale", "en-US", "--quiet"];
const CONTROL = { key: "buy", find: { tag: "button", text: "Buy now" } };

async function probe() {
  const film = join(TMP, "film.json"), dead = join(TMP, "dead.json"), hop = join(TMP, "hop.json");
  const [a, b, c] = await Promise.all([
    run(PROBE, [at("film", 1), "--survey", "--visual", join(TMP, "film"), ...FAST, "--out", film]),
    run(PROBE, ["http://localhost:1/", "--survey", "--retries", "0", ...FAST, "--out", dead]),
    run(PROBE, [at("hop-probe", 1), "--survey", ...FAST, "--out", hop]),
  ]);
  same("probe, refused at the scroll film: exit, requests, lines", [a.code, count("film"), a.lines], [REFUSED_EXIT, 2, 1]);
  const { boot, ...rest } = json(film);
  same("probe, refused at the scroll film: sites, values left", [boot.refused?.sites, rest.rows, rest.census, rest.controls], [["localhost"], undefined, undefined, {}]);
  same("probe, no connection: exit, refused", [b.code, json(dead).boot.refused], [4, undefined]);
  same("probe, sent to a site that refuses: exit, sites", [c.code, json(hop).boot.refused?.sites], [REFUSED_EXIT, ["localhost", "127.0.0.1"]]);
}

/** A site on the list is somebody's, so this run is given no browser to open it with: it has to end before it wants one. */
async function listed() {
  const [{ sites: [site] }] = Object.values(json(join(WEB, "src/data/refusing-sites.json")).references), out = join(TMP, "listed.json");
  const { code, lines } = await run(PROBE, [`https://${site}/`, "--survey", ...FAST, "--out", out], { OMD_CHROME_PATH: join(TMP, "no-browser") });
  same("probe, a site on the list: exit, lines, loads", [code, lines, json(out).boot.loads], [REFUSED_EXIT, 1, 0]);
}

/** The collector that ships, alone in a folder, given a site on the list and a browser that would say it was started. */
async function shipped() {
  const [{ sites: [site] }] = Object.values(json(join(WEB, "src/data/refusing-sites.json")).references), alone = join(TMP, "alone"), started = join(TMP, "started"), stub = join(TMP, "browser.sh");
  mkdirSync(alone);
  cpSync(join(ROOT, "skills/omd-reference-capture/scripts/capture-reference-evidence.mjs"), join(alone, "collector.mjs"));
  writeFileSync(stub, `#!/bin/sh\ntouch "${started}"\nexit 1\n`, { mode: 0o755 });
  const { code, lines } = await run(join(alone, "collector.mjs"), [`https://www.${site}/`, "--id", "listed", "--out", join(alone, "bundle.json")], { OMD_CHROME_PATH: stub });
  same("the shipped collector alone, a site on the list: exit, lines, browser started, bundle", [code, lines, existsSync(started), existsSync(join(alone, "bundle.json"))], [REFUSED_EXIT, 1, false, false]);
}

/** Only this server asks to be treated like a public site. Its two names give different answers. */
async function robots() {
  const env = { OMD_TEST_ROBOTS_PORT: String(port) }, front = `http://127.0.0.1:${port}/`;
  const script = join(ROOT, "skills/omd-reference-capture/scripts/capture-reference-evidence.mjs");
  for (const [url, reason] of [[at("by-name", 9), "/by-name for claudebot"], [front + "private", "/ for every robot"]]) {
    const bundle = join(TMP, "shut.json");
    const result = await run(script, [url, "--id", "closed", "--out", bundle], { ...env, OMD_CHROME_PATH: join(TMP, "no-browser") });
    same(`collector, ${reason}`, [result.code, result.lines, result.said.includes("robots.txt shuts " + reason), existsSync(bundle)], [REFUSED_EXIT, 1, true, false]);
  }
  same("shut before launch", [count("by-name"), count("private")], [0, 0]);

  const out = join(TMP, "robots.json");
  const hop = await run(PROBE, [at("hop-robots", 9), "--survey", ...FAST, "--out", out], env);
  same("probe, shut after redirect", [hop.code, hop.lines, count("hop-robots"), count("end-hop-robots"), json(out).boot.refused?.sites], [REFUSED_EXIT, 1, 1, 0, []]);

  const browser = await launchBrowser(), spoken = console.error;
  process.env.OMD_TEST_ROBOTS_PORT = env.OMD_TEST_ROBOTS_PORT;
  console.error = () => {};
  try {
    const context = await browser.newContext(), page = await context.newPage();
    await openUrl(page, front, { waitUntil: "load" });
    same("front page and its frame", [await page.title(), await page.frames()[1]?.title(), count("inside")], ["Front", "A shop", 1]);
    const opened = context.waitForEvent("page");
    await page.click('a[target="_blank"]');
    await (await opened).waitForTimeout(400);
    const failed = page.waitForEvent("requestfailed", (request) => request.url() === front + "click");
    await page.click('a[href="/click"]', { noWaitAfter: true });
    await failed;
    same("a window and a click, both shut", [count("window"), count("click"), refusing(front)], [0, 0, false]);
    await openUrl(page, front, { waitUntil: "load" });
    same("front page still open", await page.title(), "Front");
  } finally {
    await browser.close();
    delete process.env.OMD_TEST_ROBOTS_PORT;
    console.error = spoken;
    process.exitCode = undefined;
  }
}

/** Whatever leads to a site that refuses, it is not asked. 127.0.0.1 is made one here, so nobody's site is in this test. */
async function kept() {
  const spoken = console.error;
  console.error = () => {};
  const other = `http://127.0.0.1:${port}`;
  refuse(new Refused(other, other, "a test"));
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext(), page = await context.newPage();
    await openUrl(page, at("leads", 9), { waitUntil: "load" });
    for (const id of ["window", "hop"]) { const opened = context.waitForEvent("page"); await page.click(`#${id}`); await (await opened).waitForTimeout(400); }
    same("a page whose frame and windows lead to a site that refuses: still read, its site not refused", [await page.title(), refusing(at("leads", 9))], ["Leads away", false]);
    const redirect = await openUrl(page, at("hop-kept", 9), { waitUntil: "load" }).catch((error) => error);
    same("a redirect to a site that refuses ends the reading, for both sites", [redirect instanceof Refused, refusing(at("hop-kept", 9))], [true, true]);
    same("what the site that refuses was asked", [...asked.keys()].filter((name) => /^(end-hop-)?kept/.test(name)), []);
  } finally {
    await browser.close();
    console.error = spoken;
    process.exitCode = undefined;
  }
}

/** The same with a refresh in the page, in a process of its own, since the site that led there counts as refused too. */
async function refreshed() {
  const program = `const { launchBrowser, openUrl, refuse, Refused } = await import(${JSON.stringify(new URL("./lib/open-browser.mjs", import.meta.url).href)});
    refuse(new Refused("http://127.0.0.1:${port}", "http://127.0.0.1:${port}", "a test"));
    const page = await (await (await launchBrowser()).newContext()).newPage();
    const error = await openUrl(page, "${at("refresh", 9)}", { waitUntil: "load", wait: 800 }).catch((thrown) => thrown);
    process.exit(error instanceof Refused ? 3 : 0);`;
  const { code } = await run("--input-type=module", ["-e", program]);
  same("a refresh to a site that refuses: exit, requests", [code, count("refresh"), count("kept-refresh")], [REFUSED_EXIT, 1, 0]);
}

async function service() {
  const call = { id: "shop", locale: "en-US", mode: "survey", viewport: "desktop" };
  const root = join(TMP, "service"), capture = () => captureService({ browser: "headless", root, probeFlags: ["--wait", "200"] });
  const first = capture(), second = capture();
  const [film, census] = await Promise.all([first({ ...call, url: at("service-film", 1) }), second({ ...call, id: "shop-2", url: at("service-census", 2) })]);
  same("service, refused at the scroll film: error, requests", [film.isError, film.text.startsWith("REFUSED"), count("service-film")], [true, true, 2]);
  same("service, refused at the text census: error, requests", [census.isError, census.text.startsWith("REFUSED"), count("service-census")], [true, true, 3]);
  same("service, what is left in the folder", readdirSync(join(root, "shop"), { recursive: true }).filter((name) => name.includes("/")).map((name) => name.split("/")[1]), ["refused.json"]);
  const again = await first({ ...call, mode: "states", controls: [CONTROL], url: at("service-again", 9) });
  same("service, the same site a second time: error, requests", [again.isError, count("service-again")], [true, 0]);
}

async function runner() {
  // The baseline is a capture of the page as it is; the repeats go to pages that refuse at once, or at the second call.
  const cfg = join(TMP, "cfg.json"), states = join(TMP, "states.json");
  writeFileSync(cfg, JSON.stringify({ controls: [CONTROL] }));
  const made = await run(PROBE, [at("baseline", 9), "--cfg", cfg, ...FAST, "--out", states]);
  same("the baseline of the runner", made.code, 0);
  const evidence = join(TMP, "evidence");
  for (const [id, url] of [["at-once", at("runner-at-once", 0)], ["second", at("runner-second", 1)]]) for (const stamp of ["20260101-000000", "20260101-000100"]) {
    const dir = join(evidence, id, stamp);
    mkdirSync(dir, { recursive: true });
    cpSync(cfg, join(dir, "cfg.json"));
    const capture = json(states);
    writeFileSync(join(dir, "states.json"), JSON.stringify({ ...capture, boot: { ...capture.boot, url } }));
  }
  const out = join(TMP, "runs"), repeat = (id) => run(join(ROOT, "scripts/t1/remeasure.mjs"), [id, "--runs", "3", "--out", out, "--evidence", evidence]);
  const [once, second] = await Promise.all([repeat("at-once"), repeat("second")]);
  same("runner, refused at once: exit, requests, runs", [once.code, count("runner-at-once"), json(join(out, "at-once/result.json")).runs.length], [REFUSED_EXIT, 1, 1]);
  same("runner, refused at the second call: exit, requests, exits", [second.code, count("runner-second"), json(join(out, "second/result.json")).runs.map((r) => r.exits)], [REFUSED_EXIT, 2, [[0, 3]]]);
  same("runner, values of a site that refused", existsSync(join(out, "second/run-1/values.json")), false);
}

/** The collector as it is written, and as the skill ships it. */
async function collector() {
  for (const [name, script] of [["source", join(WEB, "scripts/capture-reference-evidence.ts")], ["shipped", join(ROOT, "skills/omd-reference-capture/scripts/capture-reference-evidence.mjs")]]) {
    const bundle = join(TMP, `${name}.json`), collect = (page, allow, ...more) => run(script, [at(`${name}-${page}`, allow), "--id", "zz-refusal", "--render-wait-ms", "500", "--no-interactions", "--out", bundle, ...more]);
    const refused = await collect("no", 0);
    same(`collector, ${name}, refused: exit, requests, lines, bundle`, [refused.code, count(`${name}-no`), refused.lines, existsSync(bundle)], [REFUSED_EXIT, 1, 1, false]);
    const later = await collect("first", 1, "--max-routes", "3", "--routes", `${at(`${name}-later`, 0)},${at(`${name}-last`, 9)}`);
    same(`collector, ${name}, refused at the second page: exit, requests for it and the next, bundle`, [later.code, count(`${name}-later`), count(`${name}-last`), existsSync(bundle)], [REFUSED_EXIT, 1, 0, false]);
    const served = await collect("yes", 9, "--max-routes", "1");
    same(`collector, ${name}, served: exit, bundle`, [served.code, existsSync(bundle)], [0, true]);
  }
}

async function others() {
  const component = await run(join(WEB, "scripts/probe-component-states.mjs"), [at("component", 1), "--text", "Buy now", "--wait", "200", "--locale", "en-US"]);
  same("component probe, refused at its second load: exit, requests, values printed", [component.code, count("component"), /#123456/.test(component.said)], [REFUSED_EXIT, 2, false]);
  const sites = join(TMP, "sites.tsv");
  writeFileSync(sites, `refuses\t${at("typography", 0)}\nrefuses-2\t${at("typography-2", 9)}\n`);
  const batch = await run(join(ROOT, "scripts/lang/measure-typography.mjs"), [sites, "--lang", "ko", "--out", join(TMP, "typography")]);
  same("a tool that goes through a list: exit, requests to the site and to its second page", [batch.code, count("typography"), count("typography-2")], [REFUSED_EXIT, 1, 0]);
}

async function phone() {
  const out = join(TMP, "phone.json");
  const { code } = await run(join(WEB, "scripts/text-census.mjs"), [at("phone", 1), "--viewport", "phone", "--out", out]);
  same("text census as a phone: exit, says Mobile", [code, /Mobile/.test(asked.get("phone")?.[0])], [0, true]);
}

try {
  await robots();
  await Promise.all([probe(), listed(), shipped(), service(), runner(), collector(), others(), phone(), refreshed()]);
  await kept();
  const agents = new Set([...asked.values()].flat());
  same("user agents without the word HeadlessChrome", [...agents].filter((agent) => !agent.includes("HeadlessChrome")), []);
  same("navigator.webdriver, as the pages saw it", [...webdriver], ["true"]);
  // The service itself needs the MCP SDK, which is not installed here; that it can be read at all was once lost.
  same("the capture service parses", (await run("--check", [join(ROOT, "scripts/workers/capture-mcp.mjs")])).code, 0);
} finally {
  await new Promise((closed) => server.close(closed));
  rmSync(TMP, { recursive: true });
  for (const problem of problems) console.error(`[refusals] ${problem}`);
}
if (problems.length) process.exitCode = 1;
else console.log(`[refusals] ${[...asked.values()].flat().length} requests, each accounted for: a site that refuses is not asked again`);
