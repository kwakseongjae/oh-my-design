// What the scripts of omd-like share: the browser, asking a site before it is opened, and sheets of pictures.
import { createRequire } from "node:module";
import { lookup } from "node:dns/promises";
import { rmSync, writeFileSync } from "node:fs";
import { BlockList, isIP } from "node:net";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { NAMES, groupsOf, shutFor } from "./robots.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
/** No page is walked further than this many screens: a feed has no end. */
export const MAX_SCREENS = 60;
export const VIEWS = {
  phone: { viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
};
export const stop = (why, code = 2) => { console.error(why); process.exit(code); };
export const asUrl = (at) => (/^https?:|^file:/.test(at) ? at : pathToFileURL(resolve(at)).href);

/** playwright-core from PW_CORE, the working folder or beside this skill. It drives the Chrome that is installed, and says that it is automated. */
export async function launch() {
  let pw;
  for (const dir of [process.env.PW_CORE, process.cwd(), HERE].filter(Boolean)) for (const name of ["playwright-core", "playwright"]) {
    if (!pw) try { pw = createRequire(join(resolve(dir), "noop.js"))(name); } catch { /* the next place */ }
  }
  if (!pw) stop("playwright-core is not here. In the folder you work in: npm i -D playwright-core (it uses the Chrome you have).");
  const args = process.platform === "darwin" ? ["--use-angle=metal"] : [];
  // A page can keep a script waiting for ever. Nothing here takes this long.
  setTimeout(() => stop("It took more than 20 minutes and was ended.", 5), 20 * 60000).unref();
  try { return await pw.chromium.launch({ channel: "chrome", headless: true, args }); } catch { return pw.chromium.launch({ headless: true, args }); }
}

/* ── asking first ── */

/** Addresses of this machine and of the network it stands in. A page of the web has no business there. */
const INSIDE = new BlockList();
for (const [net, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3]]) INSIDE.addSubnet(net, bits, "ipv4");
for (const [net, bits] of [["::", 127], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]]) INSIDE.addSubnet(net, bits, "ipv6");
const looked = new Map();
export async function isInside(hostname) {
  const host = hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "").toLowerCase();
  if (/(?:^|\.)(?:localhost|local|internal|lan|home\.arpa)$/.test(host)) return true;
  if (!looked.has(host)) looked.set(host, isIP(host) ? Promise.resolve([{ address: host }]) : lookup(host, { all: true }).catch(() => []));
  return (await looked.get(host)).some(({ address }) => { const v4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address)?.[1] ?? address; return INSIDE.check(v4, isIP(v4) === 6 ? "ipv6" : "ipv4") || /^::ffff:/i.test(v4); });
}

/** An address for a line that an agent reads: where it is, without what a site may have written behind it. */
export const short = (url) => { const at = new URL(url), s = at.origin + at.pathname; return s.length > 100 ? s.slice(0, 100) + "…" : s; };

/** At most this much of a robots.txt is read (RFC 9309 asks for 500 KiB). */
async function textOf(response, most = 512 * 1024) {
  const reader = response.body?.getReader(), parts = []; let size = 0;
  while (reader && size < most) { const { done, value } = await reader.read(); if (done) break; parts.push(value); size += value.length; }
  await reader?.cancel().catch(() => {}); return Buffer.concat(parts).subarray(0, most).toString("utf8");
}

/** Whoever runs this skill: a rule for everyone, or for one of these, closes the page. */
const AGENTS = ["*", ...NAMES, "chatgpt-user", "gptbot", "oai-searchbot"];
const rules = new Map();
async function rulesOf(origin, web) {
  let at = new URL("/robots.txt", origin).href;
  for (let hop = 0; hop < 6; hop++) {
    if (!/^https?:/.test(at) || (web && await isInside(new URL(at).hostname))) return { no: "robots.txt leads off the web" };
    const r = await fetch(at, { redirect: "manual", signal: AbortSignal.timeout(15000) }), to = r.status >= 300 && r.status < 400 && r.headers.get("location");
    if (to) { await r.body?.cancel().catch(() => {}); at = new URL(to, at).href; continue; }
    if (r.status === 404 || r.status === 410) return { groups: [] };
    return r.ok ? { groups: groupsOf(await textOf(r)) } : { no: `robots.txt answered ${r.status}` };
  }
  return { no: "robots.txt sends one on without end" };
}

/** What robots.txt says about this address. No answer is no. Nothing of the file itself is repeated: an agent reads this. */
export async function mayRead(url, web = false) {
  const at = new URL(url);
  if (!/^https?:$/.test(at.protocol)) return { ok: false, why: "only http and https pages are read" };
  if (!rules.has(at.origin)) rules.set(at.origin, rulesOf(at.origin, web).catch((e) => ({ no: `robots.txt could not be read (${e.name})` })));
  const { groups, no } = await rules.get(at.origin);
  if (no) return { ok: false, why: no };
  const shut = AGENTS.find((name) => (name === "*" || groups.some((g) => g.agents.includes(name))) && shutFor(groups, name, at.pathname + at.search));
  return shut ? { ok: false, why: `robots.txt closes it for ${shut === "*" ? "everyone" : shut}` } : { ok: true, why: "robots.txt leaves it open" };
}

/** A wall that answers as if all were well: its words stand in the title, or on a page with little else. */
const WALL = /access denied|forbidden|just a moment|attention required|captcha|are you (a )?robot|unusual traffic|request blocked|비정상적인 접근|접근이 거부|접근 제한/i;

/** A window for a page of others: nothing is downloaded, nothing else opens, and it keeps nothing of yours. */
export async function reader(browser, view) {
  const context = await browser.newContext({ ...view, locale: process.env.LOCALE || undefined, acceptDownloads: false, serviceWorkers: "block" }), page = await context.newPage();
  context.on("page", (other) => { if (other !== page) other.close().catch(() => {}); }); return page;
}

/** Opens a page of the web. An address that sends one on is followed step by step, and every host on the way is asked first. */
export async function visit(page, url) {
  // Someone may read a page on their own machine; a page of the web may not lead there.
  const web = !(await isInside(new URL(url).hostname)), inside = async (at) => web && (await isInside(new URL(at).hostname)); let at = url, may;
  const ask = async () => { if (await inside(at)) stop(`${short(url)} leads to an address inside your network. It is not read.`, 3); may = await mayRead(at, web); if (!may.ok) stop(`${short(at)} is not read: ${may.why}. Pick another page.`, 3); };
  for (let hop = 0; ; hop++) {
    if (hop > 6) stop(`${short(url)} sends one on without end. It is not read.`, 3);
    await ask();
    const r = await fetch(at, { redirect: "manual", signal: AbortSignal.timeout(20000) }).catch(() => null), to = r && r.status >= 300 && r.status < 400 && r.headers.get("location");
    await r?.body?.cancel().catch(() => {}); if (!to) break; at = new URL(to, at).href;
  }
  if (web) {
    await page.context().route("**/*", async (route) => { const asked = route.request().url(); if (/^(?:data|blob|about):/.test(asked)) return route.continue(); return /^https?:/.test(asked) && !(await inside(asked)) ? route.continue() : route.abort(); });
    await page.context().routeWebSocket?.(/./, (socket) => socket.close());
  }
  const answer = await page.goto(at, { waitUntil: "domcontentloaded", timeout: 60000 }).catch((e) => ({ status: () => 0, why: e.name }));
  if (!answer || !answer.status() || answer.status() >= 400) stop(`${short(at)} answered ${answer?.status() || answer?.why || "nothing"}. It is not read.`, 3);
  await page.waitForLoadState("load", { timeout: 25000 }).catch(() => {}); await page.waitForTimeout(1500);
  if (new URL(page.url()).origin !== new URL(at).origin) { at = page.url(); await ask(); }
  const { title, text } = await page.evaluate(() => ({ title: document.title, text: document.body?.innerText.slice(0, 900) ?? "" }));
  if (WALL.test(title) || (text.length < 800 && WALL.test(text))) stop(`${short(at)} shows a wall, not its page. It is not read.`, 3);
  return { url: at, why: may.why };
}

/* ── in the page ── */

/** How far down a page goes, up to MAX_SCREENS. Reckoned here: a page can bend its own arithmetic. */
export async function depth(page) { const H = page.viewportSize().height, far = Number(await page.evaluate(() => document.documentElement.scrollHeight)); return Number.isFinite(far) ? Math.min(Math.max(far, H), MAX_SCREENS * H) : H; }
/** Once down and up again, so that what loads late is there. */
export async function warm(page, pause) {
  const H = page.viewportSize().height;
  for (let k = 0; k < MAX_SCREENS * 2 && k * H * 0.8 < (await depth(page)); k++) { await page.evaluate((y) => scrollTo(0, y), k * H * 0.8); await page.waitForTimeout(pause); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1000);
}
export const noGlide = (page) => page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });

/** Cookie, region and newsletter windows are left unanswered, neither yes nor no, and only kept out of the picture. */
export const quiet = (page) => page.evaluate(() => {
  const W = innerWidth, H = innerHeight, NAMED = /cookie|consent|gdpr|onetrust|newsletter|(?:region|country|locale)-?(?:selector|modal|popup)/i, SAYS = /cookie|쿠키|クッキー|개인정보 보호|newsletter/i, DIALOG = '[role="dialog"],[role="alertdialog"],[aria-modal="true"]';
  for (const e of document.querySelectorAll("body *")) {
    const s = getComputedStyle(e); if (s.position !== "fixed" || s.display === "none" || s.visibility === "hidden") continue;
    const r = e.getBoundingClientRect(), share = (Math.min(W, r.right) - Math.max(0, r.left)) * (Math.min(H, r.bottom) - Math.max(0, r.top)) / (W * H); if (!(share > 0.05)) continue;
    const text = e.textContent.trim(), name = [e.id, e.className?.baseVal ?? e.className, e.getAttribute("aria-label")].join(" "), inner = [...e.querySelectorAll(DIALOG)].find((d) => d.getBoundingClientRect().height > 40);
    const alpha = +(/rgba\([^)]*[,/]\s*([\d.]+)\)/.exec(s.backgroundColor)?.[1] ?? 1), veil = share > 0.85 && !text && alpha > 0 && alpha < 1, bar = e.matches("header,nav") || (r.top <= 1 && r.height < H * 0.25 && e.querySelector("nav,a[href='/']"));
    if (veil || e.matches(DIALOG) || (inner && inner.textContent.trim().length > text.length * 0.8) || (!bar && (NAMED.test(name) || (text.length < 1500 && SAYS.test(text))))) e.style.setProperty("display", "none", "important");
  }
  for (const e of [document.documentElement, document.body]) if (/hidden|clip/.test(getComputedStyle(e).overflowY)) e.style.setProperty("overflow-y", "auto", "important");
});

/** A title without its words: enough to find it again, not enough to read it. */
export const mark = (s) => { let h = 5381; for (const c of s.toLowerCase().replace(/[\s\p{P}]+/gu, "")) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
/** Every place where the marked titles lie when nothing is scrolled. Handed over as text, because a page may forbid eval. */
export const rests = (page, marks) => page.evaluate(`((marks, mark) => {
  const out = {};
  for (const e of document.body.querySelectorAll("*")) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim().length > 1)) continue;
    const m = mark(e.textContent.replace(/\\s+/g, " ").trim().slice(0, 400)), r = marks.includes(m) && e.getBoundingClientRect();
    if (r && r.height) (out[m] ??= []).push(Math.round(r.top + scrollY));
  }
  return out;
})(${JSON.stringify(marks)}, ${mark})`);

/* ── hosts and sheets ── */

/** example.com of www.example.com, shop.co.kr of www.shop.co.kr. */
export const siteOf = (host) => { const p = host.split("."); return p.slice(p.at(-1).length === 2 && /^(?:co|com|or|ne|go|ac|net|org|re|pe)$/.test(p.at(-2)) ? -3 : -2).join("."); };
/** Hosts that serve half the web: a request there says nothing about whose file it is. */
export const SHARED = /(?:^|\.)(?:googleapis\.com|gstatic\.com|jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|typekit\.net|googletagmanager\.com|google-analytics\.com|doubleclick\.net|facebook\.net)$/;

/** Pictures in rows with a word under each, as one JPEG. */
export async function sheet(browser, file, items, { width = 200, cols = 8, gap = 10, label = 16 } = {}) {
  const page = await browser.newPage({ viewport: { width: cols * (width + gap) + gap, height: 400 } }), esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), tmp = file.replace(/\.\w+$/, ".sheet.html");
  const cell = (i) => `<figure><img src="${esc(pathToFileURL(resolve(i.src)))}"><figcaption>${esc(i.label)}</figcaption></figure>`;
  writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:${gap}px;background:#3a3a40;display:flex;flex-wrap:wrap;gap:${gap}px;align-items:flex-start;font:600 ${label}px/1.3 system-ui;color:#fff}figure{margin:0;width:${width}px}img{display:block;width:100%}figcaption{padding:4px 2px 2px}</style>${items.map(cell).join("")}`);
  await page.goto(pathToFileURL(resolve(tmp)).href); await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  await page.screenshot({ path: file, type: "jpeg", quality: 82, fullPage: true }); await page.close(); rmSync(tmp);
}
