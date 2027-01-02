// What the scripts of omd-like share: the browser, the site's own word on being read, and sheets of pictures.
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

/** playwright-core from PW_CORE, the working folder or beside this skill. It drives the Chrome that is installed. */
export async function launch() {
  const from = [process.env.PW_CORE, process.cwd(), HERE].filter(Boolean);
  let pw;
  for (const dir of from) for (const name of ["playwright-core", "playwright"]) { if (pw) break; try { pw = createRequire(join(resolve(dir), "noop.js"))(name); } catch {} }
  if (!pw) { console.error("playwright-core is not here. In the folder you work in: npm i -D playwright-core (it uses the Chrome you have)."); process.exit(2); }
  const args = ["--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required", ...(process.platform === "darwin" ? ["--use-angle=metal"] : [])];
  try { return await pw.chromium.launch({ channel: "chrome", headless: true, args }); } catch { return pw.chromium.launch({ headless: true, args }); }
}

export const VIEWS = { phone: { viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } };

/** What robots.txt says to everyone ("*") about this path. A site that says no is not read. */
export async function mayRead(url) {
  const u = new URL(url); let text;
  try { const r = await fetch(new URL("/robots.txt", u), { signal: AbortSignal.timeout(15000) }); if (r.status === 404 || r.status === 410) return { ok: true, why: "no robots.txt" }; if (!r.ok) return { ok: false, why: `robots.txt answered ${r.status}` }; text = await r.text(); } catch (e) { return { ok: false, why: `robots.txt could not be read (${e.name})` }; }
  const groups = []; let open = null;
  for (const line of text.split(/\r?\n/)) { const m = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(line); if (!m) continue; const key = m[1].toLowerCase(), value = m[2].trim(); if (key === "user-agent") { if (!open || open.rules.length) groups.push(open = { agents: [], rules: [] }); open.agents.push(value.toLowerCase()); } else if (open) open.rules.push({ allow: key === "allow", path: value }); }
  const path = u.pathname + u.search, hit = (rule) => rule.path && new RegExp("^" + rule.path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$")).test(path);
  const best = groups.filter((g) => g.agents.includes("*")).flatMap((g) => g.rules).filter(hit).sort((a, b) => b.path.length - a.path.length || b.allow - a.allow)[0];
  return best && !best.allow ? { ok: false, why: `robots.txt: Disallow: ${best.path}` } : { ok: true, why: best ? `robots.txt: Allow: ${best.path}` : "robots.txt does not name it" };
}

/** Cookie, region and newsletter windows are left unanswered, neither yes nor no, and only kept out of the picture. */
export const quiet = (page) => page.evaluate(() => {
  const W = innerWidth, H = innerHeight, says = /cookie|consent|gdpr|onetrust|privacy|modal|popup|newsletter|region|locale|쿠키|개인정보|올바른 사이트|クッキー/i; let n = 0;
  for (const e of document.querySelectorAll("body *")) {
    const s = getComputedStyle(e); if (s.position !== "fixed" || s.display === "none" || s.visibility === "hidden") continue; const r = e.getBoundingClientRect(), area = (Math.min(W, r.right) - Math.max(0, r.left)) * (Math.min(H, r.bottom) - Math.max(0, r.top)) / (W * H); if (!(area > 0.12)) continue;
    const alpha = +(/rgba\([^)]*[,/]\s*([\d.]+)\)/.exec(s.backgroundColor)?.[1] ?? 1), veil = area > 0.85 && !e.textContent.trim() && alpha > 0 && alpha < 1, name = [e.id, e.className?.baseVal ?? e.className, e.getAttribute("role"), e.getAttribute("aria-label"), e.textContent.slice(0, 300)].join(" ");
    if (veil || e.matches('[role="dialog"],[role="alertdialog"],[aria-modal="true"]') || e.querySelector('[role="dialog"],[aria-modal="true"]') || says.test(name)) { e.style.setProperty("display", "none", "important"); n++; }
  }
  for (const e of [document.documentElement, document.body]) if (/hidden|clip/.test(getComputedStyle(e).overflowY)) e.style.setProperty("overflow-y", "auto", "important"); return n;
});

/** Pictures in rows with a word under each, as one JPEG. */
export async function sheet(browser, file, items, { width = 200, cols = 8, gap = 10, label = 16 } = {}) {
  const page = await browser.newPage({ viewport: { width: cols * (width + gap) + gap, height: 400 } });
  const cell = (i) => `<figure style="width:${i.width ?? width}px">${i.html ?? `<img src="${pathToFileURL(resolve(i.src))}">`}<figcaption>${i.label ?? ""}</figcaption></figure>`;
  const { writeFileSync, rmSync } = await import("node:fs"), tmp = file.replace(/\.\w+$/, ".sheet.html");
  writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:${gap}px;background:#3a3a40;display:flex;flex-wrap:wrap;gap:${gap}px;align-items:flex-start;font:600 ${label}px/1.3 system-ui;color:#fff}figure{margin:0}img{display:block;width:100%}figcaption{padding:4px 2px 2px}</style>${items.map(cell).join("")}`);
  await page.goto(pathToFileURL(resolve(tmp)).href); await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {})))); await page.screenshot({ path: file, type: "jpeg", quality: 82, fullPage: true }); await page.close(); rmSync(tmp);
}
export const asUrl = (at) => (/^https?:|^file:/.test(at) ? at : pathToFileURL(resolve(at)).href);
export const has = existsSync;
