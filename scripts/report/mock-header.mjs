#!/usr/bin/env node
/**
 * Still mock-ups of the phone header (owner 2026-11-30: the header shows its links as a second row on a phone, three
 * rows at 320px in Korean; a menu button is wanted, mock-ups first). Nothing in the site changes: each still is the
 * live page with a variant's markup and CSS injected in a headless browser.
 *
 *   node scripts/report/mock-header.mjs <out-dir> [--base https://oh-my-design.kr]
 *
 * Variants
 *   A  the bar holds the logo, the GitHub star pill and a menu button; the links and the languages open in a sheet
 *   B  the bar holds the logo and the menu button only; links, languages and GitHub are in the sheet
 *      (logo, language, star and button together do not fit a 390px bar: measured 16–26px over, so no variant keeps all four)
 *   C  no button: the second row stays, on one line that scrolls sideways (the smallest change)
 * Each is shot closed and open at 390 and 320px in Korean, Japanese and English, and A also on the other headers
 * (item page, blog, docs, the dark kana header). Writes <variant>-<page>-<width>-<state>.jpg and mocks.json.
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(REPO, "web/"));
const { chromium } = require("playwright-core");
const args = process.argv.slice(2);
const out = args[0];
if (!out) { console.error("usage: mock-header.mjs <out-dir> [--base URL]"); process.exit(2); }
const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "https://oh-my-design.kr";
const blog = base.replace("://", "://blog.");
fs.mkdirSync(out, { recursive: true });

const MENU = { ko: ["메뉴", "메뉴 닫기", "언어"], ja: ["メニュー", "メニューを閉じる", "言語"], en: ["Menu", "Close menu", "Language"] };
const PAGES = {
  ko: { url: base + "/ko", lang: "ko" }, ja: { url: base + "/ja", lang: "ja" }, en: { url: base + "/", lang: "en" },
  "item-ko": { url: base + "/ko/design-systems/toss", lang: "ko" },
  "blog-ko": { url: blog + "/", lang: "ko" },
  "docs-ja": { url: base + "/docs/ja", lang: "ja" },
  "kana-ja": { url: base + "/ja/kana", lang: "ja" },
};
const JOBS = [];
for (const v of ["A", "B"]) for (const p of ["ko", "ja", "en"]) for (const w of [390, 320]) for (const s of ["closed", "open"]) JOBS.push([v, p, w, s]);
for (const p of ["item-ko", "blog-ko", "docs-ja", "kana-ja"]) for (const s of ["closed", "open"]) JOBS.push(["A", p, 390, s]);
for (const [p, w] of [["ko", 390], ["ko", 320], ["ja", 390]]) JOBS.push(["C", p, w, "closed"]);

/** Runs in the page: builds the variant from the header that is there. */
function apply({ variant, state, labels }) {
  const top = document.querySelector("header.sq-top");
  const bar = top.querySelector(".sq-bar"), tools = top.querySelector(".sq-tools"), row = top.querySelector(".sq-menu-m");
  const probe = (prop, value) => { const e = document.createElement("i"); e.style.cssText = prop + ":" + value + ";position:absolute"; top.append(e); const c = getComputedStyle(e)[prop === "background" ? "backgroundColor" : "color"]; e.remove(); return c; };
  const paper = probe("background", "var(--sq-paper)"), ink = probe("color", "var(--sq-ink)"), ink2 = getComputedStyle(row.querySelector("a") ?? row).color, line = probe("color", "var(--sq-guide, var(--sq-line, #e4e4e7))");
  const css = document.createElement("style");
  if (variant === "C") {
    css.textContent = ".sq-menu-m{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;gap:4px 20px;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 32px),transparent)}.sq-menu-m a{flex:none}";
    document.head.append(css);
    return;
  }
  css.textContent = [
    ".sq-menu-m{display:none!important}",
    ".sq-top{position:sticky}",
    ".mk-burger{flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;margin-left:2px;border:0;border-radius:999px;background:transparent;color:" + ink + ";cursor:pointer}",
    ".mk-burger svg{width:22px;height:22px}",
    ".mk-sheet{position:absolute;left:0;right:0;top:100%;background:" + paper + ";border-top:1px solid " + line + ";padding:4px 16px 20px;box-shadow:0 28px 40px -28px rgba(0,0,0,.35)}",
    ".mk-sheet a.mk-row{display:flex;align-items:center;justify-content:space-between;min-height:52px;border-bottom:1px solid " + line + ";font-size:18px;font-weight:600;line-height:1.3;color:" + ink + ";text-decoration:none}",
    ".mk-sheet a.mk-row[aria-current]{color:" + ink + "}",
    ".mk-sheet a.mk-row::after{content:'';width:8px;height:8px;border-right:1.5px solid " + ink2 + ";border-top:1.5px solid " + ink2 + ";transform:rotate(45deg);opacity:.7}",
    ".mk-h{margin:18px 0 8px;font-size:13px;font-weight:650;color:" + ink2 + "}",
    ".mk-langs{display:flex;flex-wrap:wrap;gap:8px}",
    ".mk-langs a{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid " + line + ";font-size:15px;font-weight:550;color:" + ink + ";text-decoration:none}",
    ".mk-langs a[aria-current]{background:" + ink + ";color:" + paper + ";border-color:" + ink + "}",
    ".mk-gh{margin-top:16px}",
    ".mk-scrim{position:fixed;inset:0;background:rgba(0,0,0,.32);z-index:15}",
  ].join("");
  document.head.append(css);
  const open = state === "open";
  const btn = document.createElement("button");
  btn.className = "mk-burger"; btn.type = "button"; btn.setAttribute("aria-expanded", String(open)); btn.setAttribute("aria-label", open ? labels[1] : labels[0]);
  btn.innerHTML = open
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  // the language targets: the landing's menu, or the blog's and docs' own language links in the tools slot
  let langs = [...top.querySelectorAll("#sq-lp-menu a")].map((a) => ({ text: a.textContent.trim(), cur: a.hasAttribute("aria-current") }));
  if (!langs.length) langs = [...tools.querySelectorAll("a.sq-xlink, select option")].map((a) => ({ text: a.textContent.trim(), cur: a.classList.contains("sq-xlink-on") || a.selected === true }));
  const star = top.querySelector(".sq-star");
  for (const el of [...tools.children]) if (!(variant === "A" && el === star)) el.style.display = "none";
  if (variant === "B") { const text = top.querySelector(".sq-logo-text"); if (text) text.style.display = "inline"; }
  tools.append(btn);
  if (!open) return;
  const sheet = document.createElement("div");
  sheet.className = "mk-sheet";
  for (const a of row.querySelectorAll("a")) { const r = a.cloneNode(true); r.className = "mk-row"; sheet.append(r); }
  {
    if (langs.length) { const h = document.createElement("p"); h.className = "mk-h"; h.textContent = labels[2]; const l = document.createElement("div"); l.className = "mk-langs"; for (const x of langs) { const a = document.createElement("a"); a.textContent = x.text; if (x.cur) a.setAttribute("aria-current", "page"); l.append(a); } sheet.append(h, l); }
    if (variant === "B" && star) { const g = star.cloneNode(true); g.style.display = "inline-flex"; const w = document.createElement("div"); w.className = "mk-gh"; w.append(g); sheet.append(w); }
  }
  top.append(sheet);
  const scrim = document.createElement("div"); scrim.className = "mk-scrim"; document.body.append(scrim);
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const rows = [];
for (const [variant, pageKey, width, state] of JOBS) {
  const p = PAGES[pageKey];
  const ctx = await browser.newContext({ viewport: { width, height: 640 }, deviceScaleFactor: 2, locale: p.lang === "ja" ? "ja-JP" : p.lang === "ko" ? "ko-KR" : "en-US" });
  const page = await ctx.newPage();
  const name = `${variant}-${pageKey}-${width}-${state}`;
  try {
    await page.goto(p.url, { waitUntil: "networkidle", timeout: 120000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { [...document.querySelectorAll("button")].find((b) => /^(拒否|거부|Decline|拒絕)$/.test(b.textContent.trim()))?.click(); });
    await page.waitForTimeout(350);
    await page.evaluate(apply, { variant, state, labels: MENU[p.lang] });
    await page.waitForTimeout(250);
    const facts = await page.evaluate(() => { const t = document.querySelector("header.sq-top"), b = t.querySelector(".sq-bar"); const kids = [...b.querySelectorAll(":scope > *, .sq-tools > *")].filter((e) => e.getBoundingClientRect().width > 0); return { headerH: Math.round((t.querySelector(".mk-sheet") ? b : t).getBoundingClientRect().height), overflowX: document.documentElement.scrollWidth - innerWidth, barOverflow: b.scrollWidth - b.clientWidth, rows: document.querySelectorAll(".mk-row").length }; });
    await page.screenshot({ path: path.join(out, name + ".jpg"), type: "jpeg", quality: 70 });
    rows.push({ name, variant, page: pageKey, width, state, ...facts });
  } catch (e) { rows.push({ name, error: String(e).slice(0, 200) }); }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(out, "mocks.json"), JSON.stringify(rows, null, 1) + "\n");
console.log(JSON.stringify(rows.map((r) => [r.name, r.error ?? r.headerH, r.overflowX, r.barOverflow]), null, 0));
