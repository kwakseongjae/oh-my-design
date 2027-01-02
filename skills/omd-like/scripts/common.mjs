// What the scripts of omd-like share: the browser, asking a site before it is opened, and sheets of pictures.
import { createRequire } from "node:module";
import { rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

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
  const args = ["--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required", ...(process.platform === "darwin" ? ["--use-angle=metal"] : [])];
  try { return await pw.chromium.launch({ channel: "chrome", headless: true, args }); } catch { return pw.chromium.launch({ headless: true, args }); }
}

/* ── asking first ── */

const robots = new Map();
const plain = (path) => { try { return decodeURIComponent(path); } catch { return path; } };

/** What robots.txt says to everyone ("*") about this address. No answer is no. */
export async function mayRead(url) {
  const at = new URL(url);
  if (!/^https?:$/.test(at.protocol)) return { ok: false, why: "only http and https pages are read" };
  if (!robots.has(at.origin)) robots.set(at.origin, fetch(new URL("/robots.txt", at), { signal: AbortSignal.timeout(15000) })
    .then(async (r) => (r.status === 404 || r.status === 410 ? { text: "" } : r.ok ? { text: await r.text() } : { no: `robots.txt answered ${r.status}` }), (e) => ({ no: `robots.txt could not be read (${e.name})` })));
  const { text, no } = await robots.get(at.origin);
  if (no) return { ok: false, why: no };
  const groups = []; let open;
  for (const line of text.split(/\r\n|\r|\n/)) {
    const m = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(line); if (!m) continue;
    const key = m[1].toLowerCase(), value = m[2].trim();
    if (key !== "user-agent") { open?.rules.push({ allow: key === "allow", path: value }); continue; }
    if (!open || open.rules.length) groups.push(open = { agents: [], rules: [] });
    open.agents.push(value.toLowerCase());
  }
  const path = plain(at.pathname + at.search);
  const hit = (rule) => rule.path && new RegExp("^" + plain(rule.path).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$")).test(path);
  const best = groups.filter((g) => g.agents.includes("*")).flatMap((g) => g.rules).filter(hit).sort((a, b) => b.path.length - a.path.length || b.allow - a.allow)[0];
  const said = best?.path.replace(/[^\x21-\x7e]/g, "").slice(0, 60); // the site's own text goes into what an agent reads: a path, and no more
  return best && !best.allow ? { ok: false, why: `robots.txt: Disallow: ${said}` } : { ok: true, why: best ? `robots.txt: Allow: ${said}` : "robots.txt does not name it" };
}

/** Opens a page of the web. An address that sends one on is followed step by step, and every host on the way is asked first. */
export async function visit(page, url) {
  let at = url, may;
  for (let hop = 0; ; hop++) {
    if (hop > 6) stop(`${url} sends one on without end. It is not read.`, 3);
    may = await mayRead(at); if (!may.ok) stop(`${at} is not read: ${may.why}. Pick another page.`, 3);
    const r = await fetch(at, { redirect: "manual", signal: AbortSignal.timeout(20000) }).catch(() => null), to = r && r.status >= 300 && r.status < 400 && r.headers.get("location");
    await r?.body?.cancel().catch(() => {}); if (!to) break; at = new URL(to, at).href;
  }
  const answer = await page.goto(at, { waitUntil: "domcontentloaded", timeout: 60000 }).catch((e) => ({ status: () => 0, why: e.message.split("\n")[0] }));
  if (!answer || !answer.status() || answer.status() >= 400) stop(`${at} answered ${answer?.status() || answer?.why || "nothing"}. It is not read.`, 3);
  await page.waitForLoadState("load", { timeout: 25000 }).catch(() => {}); await page.waitForTimeout(1500);
  if (new URL(page.url()).origin !== new URL(at).origin) { at = page.url(); may = await mayRead(at); if (!may.ok) stop(`${at} is not read: ${may.why}. Pick another page.`, 3); }
  return { url: at, why: may.why };
}

/* ── in the page ── */

/** How far down a page goes, up to MAX_SCREENS. */
export const depth = (page) => page.evaluate((max) => Math.min(document.documentElement.scrollHeight, max * innerHeight), MAX_SCREENS);
/** Once down and up again, so that what loads late is there. */
export async function warm(page, pause) {
  const H = page.viewportSize().height;
  for (let y = 0; y < (await depth(page)); y += H * 0.8) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(pause); }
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
