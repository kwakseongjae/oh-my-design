#!/usr/bin/env node
/**
 * Still mock-ups of the phone menu (owner 2026-11-30). First round (A/B/C of 11/30 15:58) was rejected: the
 * hamburger is fine, the opened menu was a bare list. The owner's reference is a floating bar and a floating card
 * with labelled groups, an icon tile + title + one-line description per row, a quieter second group and one large
 * action at the bottom. Nothing in the site changes: each still is the live page with markup injected in a
 * headless browser.
 *
 *   node scripts/report/mock-header.mjs <out-dir> [--base https://oh-my-design.kr]
 *
 * Variants (same structure, different rules)
 *   A  as the reference: hairlines between groups, ink tiles on the second group, the install command as one large
 *      ink button
 *   B  by web/public/design.md ("separate by space and tone, not by lines"; one accent): groups are band-toned
 *      cards, tiles are paper, the selected language is the only Iris, the install command is the site's copy field
 * Shot open at 390px in ko / ja / en / zh-TW, closed once, at 320px, on the dark kana header and on the blog.
 * Values are web/public/design.md's (radius 28 / 20 / 14 / 6, controls 44px on a phone, 16/650 and 14/400 labels).
 * Counts are typed in here for the still; the build reads them from the data. Strings marked NEW in COPY are not
 * on the site yet (Japanese ones go through the cross-model check; zh-TW has no review route).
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

const COPY = {
  ko: { menu: "메뉴", close: "메뉴 닫기", g1: "레퍼런스" /* NEW */, g2: "스킬", lang: "언어", copy: "복사",
    archive: ["아카이브", "실제 회사의 DESIGN.md 621개"], screens: ["서비스 화면", "화면 137개 · 서비스 12곳"],
    skills: ["스킬", "에이전트에 설치하는 디자인 스킬" /* NEW */], hangul: ["/hangul", "한국어 조판·문구 스킬"], kana: ["/kana", "일본어 UI 문구 스킬"],
    docs: "문서", blog: "블로그" },
  en: { menu: "Menu", close: "Close menu", g1: "References" /* NEW */, g2: "Skills", lang: "Language", copy: "Copy",
    archive: ["Archive", "621 DESIGN.md files from real companies"], screens: ["Screens", "137 screens · 12 services"],
    skills: ["Skills", "Design skills for your coding agent" /* NEW */], hangul: ["/hangul", "Korean typography and UX writing" /* NEW */],
    docs: "Docs", blog: "Blog" },
  ja: { menu: "メニュー" /* NEW */, close: "メニューを閉じる" /* NEW */, g1: "リファレンス", g2: "スキル", lang: "言語", copy: "コピー",
    archive: ["アーカイブ", "実在する企業のDESIGN.mdを621件収録"],
    skills: ["スキル一覧" /* NEW */, "AIエージェント向けのデザインスキル" /* NEW */], hangul: ["/hangul", "韓国語の組版と文言のスキル（英語）" /* NEW */], kana: ["/kana", "日本語UIテキストのスキル"],
    docs: "ドキュメント", blog: "ブログ" },
  "zh-tw": { menu: "選單" /* NEW */, close: "關閉選單" /* NEW */, g1: "參考資料" /* NEW */, g2: "技能", lang: "語言", copy: "複製",
    archive: ["典藏", "621 份真實企業的 DESIGN.md"],
    skills: ["技能", "安裝到程式代理的設計技能" /* NEW */], hangul: ["/hangul", "韓文排版與文案技能（英文）" /* NEW */],
    docs: "文件", blog: "部落格" },
};
const PAGES = {
  ko: { url: base + "/ko", lang: "ko" }, ja: { url: base + "/ja", lang: "ja" }, en: { url: base + "/", lang: "en" }, zhtw: { url: base + "/zh-tw", lang: "zh-tw" },
  "kana-ja": { url: base + "/ja/kana", lang: "ja" }, "blog-ko": { url: blog + "/", lang: "ko" }, "archive-ko": { url: base + "/ko/design-systems", lang: "ko", current: "archive" },
};
const JOBS = [["A", "ko", 390, 844, "closed"]];
for (const v of ["A", "B"]) {
  for (const p of ["ko", "ja", "en", "zhtw"]) JOBS.push([v, p, 390, 844, "open"]);
  JOBS.push([v, "kana-ja", 390, 844, "open"], [v, "ko", 320, 640, "open"], [v, "archive-ko", 390, 844, "open"]);
}
JOBS.push(["A", "blog-ko", 390, 844, "open"], ["B", "blog-ko", 390, 844, "open"]);

/** Runs in the page. */
function apply({ variant, state, c, current }) {
  const top = document.querySelector("header.sq-top");
  const bar = top.querySelector(".sq-bar"), tools = top.querySelector(".sq-tools"), row = top.querySelector(".sq-menu-m");
  const probe = (decl, read) => { const e = document.createElement("i"); e.style.cssText = decl + ";position:absolute"; top.append(e); const v = getComputedStyle(e)[read]; e.remove(); return v; };
  const paper = probe("background:var(--sq-paper)", "backgroundColor"), ink = probe("color:var(--sq-ink)", "color"), ink2 = getComputedStyle(row.querySelector("a") ?? row).color;
  const primary = probe("color:var(--sq-primary)", "color");
  const dark = (() => { const m = paper.match(/\d+/g).map(Number); return (m[0] + m[1] + m[2]) / 3 < 90; })();
  const ICON = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    archive: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    screens: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/>',
    skills: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7.5 10 2.5 2.5L7.5 15M12.5 15h4"/>',
    docs: '<path d="M12 7v13"/><path d="M3 5.5a1 1 0 0 1 1-1h4a4 4 0 0 1 4 4 4 4 0 0 1 4-4h4a1 1 0 0 1 1 1V17a1 1 0 0 1-1 1h-5a3 3 0 0 0-3 2 3 3 0 0 0-3-2H4a1 1 0 0 1-1-1z"/>',
    blog: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.4 18.6 3 20l1.4-4.4z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
  };
  const svg = (k, s = 20) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + "</svg>";
  const css = document.createElement("style");
  css.textContent = `
.sq-menu-m{display:none!important}
.mk-tile-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border:0;border-radius:14px;background:var(--mk-cell);color:var(--mk-ink);cursor:pointer}
.mk{--mk-paper:${paper};--mk-ink:${ink};--mk-ink2:${ink2};--mk-primary:${primary};--mk-cell:color-mix(in srgb,${ink} 6%,${paper});--mk-band:color-mix(in srgb,${ink} 3%,${paper});--mk-line:color-mix(in srgb,${ink} 11%,${paper});--mk-tint:color-mix(in srgb,${primary} ${dark ? 22 : 8}%,${paper});--mk-shadow:0 1px 2px rgba(20,20,60,.04),0 16px 40px -16px rgba(40,30,120,${dark ? ".6" : ".16"});
  position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;gap:8px;padding:8px;background:rgba(10,10,20,${dark ? ".62" : ".42"});font-family:${getComputedStyle(top).fontFamily.replace(/"/g, "'")};color:var(--mk-ink);-webkit-font-smoothing:antialiased}
.mk *{box-sizing:border-box}
.mk-bar{flex:none;display:flex;align-items:center;gap:8px;height:60px;padding:0 8px 0 14px;border-radius:20px;background:var(--mk-paper);box-shadow:var(--mk-shadow)}
.mk-bar .sq-brand{margin-right:auto}
.mk-panel{min-height:0;overflow-y:auto;overscroll-behavior:contain;border-radius:28px;background:var(--mk-paper);box-shadow:var(--mk-shadow);padding:20px 12px 12px;display:flex;flex-direction:column}
.mk-label{margin:0 8px 4px;font-size:13px;line-height:1.5;font-weight:600;color:var(--mk-ink2)}
.mk-row{display:flex;align-items:center;gap:14px;min-height:60px;padding:6px 8px;border-radius:14px;color:inherit;text-decoration:none}
.mk-tile{flex:none;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:14px;background:var(--mk-cell);color:var(--mk-ink);font-size:19px;font-weight:700;line-height:1}
.mk-txt{display:flex;flex-direction:column;min-width:0}
.mk-t{font-size:16px;line-height:1.4;font-weight:650;letter-spacing:0}
.mk-d{font-size:14px;line-height:1.45;font-weight:400;color:var(--mk-ink2)}
.mk-t[data-cmd]{font-family:var(--sq-f-latin,inherit),sans-serif}
.mk-langs{display:flex;flex-wrap:wrap;gap:8px;padding:0 8px}
.mk-langs span{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:999px;font-size:15px;font-weight:550;background:var(--mk-cell)}
.mk-cmd{font:500 14px/1.2 ui-monospace,"SF Mono",Menlo,Consolas,monospace;letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* A: the reference's own devices */
.mk[data-v="A"] .mk-rule{height:1px;margin:10px 8px;background:var(--mk-line)}
.mk[data-v="A"] .mk-label:not(:first-child){margin-top:14px}
.mk[data-v="A"] .mk-row--2{min-height:56px}
.mk[data-v="A"] .mk-row--2 .mk-tile{background:var(--mk-ink);color:var(--mk-paper)}
.mk[data-v="A"] .mk-langs span[data-on]{background:var(--mk-ink);color:var(--mk-paper)}
.mk[data-v="A"] .mk-row[data-on] .mk-tile{background:var(--mk-ink);color:var(--mk-paper)}
.mk[data-v="A"] .mk-go{display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;margin-top:14px;padding:0 18px;border-radius:14px;background:var(--mk-ink);color:var(--mk-paper)}
/* B: space and tone, no lines; one accent on the selected state */
.mk[data-v="B"] .mk-panel{padding:12px;gap:8px}
.mk[data-v="B"] .mk-group{padding:14px 6px 6px;border-radius:20px;background:var(--mk-band)}
.mk[data-v="B"] .mk-tile{background:var(--mk-paper);box-shadow:0 0 0 1px var(--mk-line)}
.mk[data-v="B"] .mk-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mk[data-v="B"] .mk-two .mk-row{min-height:60px;padding:8px;border-radius:20px;background:var(--mk-band)}
.mk[data-v="B"] .mk-group--lang{padding:14px 6px 14px}
.mk[data-v="B"] .mk-langs span{background:var(--mk-paper);box-shadow:0 0 0 1px var(--mk-line)}
.mk[data-v="B"] .mk-langs span[data-on]{background:var(--mk-tint);box-shadow:0 0 0 1px var(--mk-primary);color:var(--mk-primary);font-weight:650}
.mk[data-v="B"] .mk-row[data-on] .mk-tile{background:var(--mk-tint);box-shadow:0 0 0 1px var(--mk-primary);color:var(--mk-primary)}
.mk[data-v="B"] .mk-go{display:flex;align-items:center;gap:8px;min-height:56px;padding:6px 6px 6px 16px;border-radius:14px;background:var(--mk-cell)}
.mk[data-v="B"] .mk-go .mk-cmd{flex:1;color:var(--mk-ink)}
@media (max-width:359px){.mk-cmd{font-size:13px}.mk[data-v="B"] .mk-go{flex-wrap:wrap;padding:14px 6px 6px}.mk[data-v="B"] .mk-go .mk-cmd{flex:1 0 100%;text-align:center}.mk[data-v="B"] .mk-go b{flex:1;justify-content:center}}
.mk[data-v="B"] .mk-go b{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;background:var(--mk-paper);font-size:15px;font-weight:650}
`;
  document.head.append(css);
  const star = top.querySelector(".sq-star");
  const langs = (() => { let l = [...top.querySelectorAll("#sq-lp-menu a")].map((a) => ({ text: a.textContent.trim(), cur: a.hasAttribute("aria-current") })); if (!l.length) l = [{ text: "한국어", cur: true }, { text: "English" }, { text: "日本語" }]; return l; })();
  for (const el of [...tools.children]) if (el !== star) el.style.display = "none";
  const btn = document.createElement("button");
  btn.className = "mk-tile-btn"; btn.type = "button"; btn.setAttribute("aria-label", c.menu); btn.setAttribute("aria-expanded", "false"); btn.innerHTML = svg("menu", 22);
  btn.style.cssText = "--mk-cell:color-mix(in srgb," + ink + " 6%," + paper + ");--mk-ink:" + ink;
  tools.append(btn);
  if (state !== "open") return;
  const mk = document.createElement("div");
  mk.className = "mk"; mk.dataset.v = variant; mk.lang = document.documentElement.lang;
  const brand = top.querySelector(".sq-brand").cloneNode(true);
  const text = brand.querySelector(".sq-logo-text"); if (text) text.style.display = innerWidth < 380 ? "none" : "inline";
  const barEl = document.createElement("div"); barEl.className = "mk-bar"; barEl.append(brand);
  if (star) { const s = star.cloneNode(true), cs = getComputedStyle(star); s.style.background = cs.backgroundColor; s.style.color = cs.color; barEl.append(s); }
  const close = document.createElement("button"); close.className = "mk-tile-btn"; close.setAttribute("aria-label", c.close); close.innerHTML = svg("x", 22); barEl.append(close);
  const rowEl = (icon, pair, key, second) => { const [t, d] = Array.isArray(pair) ? pair : [pair, null]; return '<a class="mk-row' + (second ? " mk-row--2" : "") + '"' + (current === key ? " data-on" : "") + '><span class="mk-tile">' + icon + '</span><span class="mk-txt"><span class="mk-t"' + (t.startsWith("/") ? " data-cmd" : "") + ">" + t + "</span>" + (d ? '<span class="mk-d">' + d + "</span>" : "") + "</span></a>"; };
  const g1 = rowEl(svg("archive"), c.archive, "archive") + (c.screens ? rowEl(svg("screens"), c.screens, "screens") : "");
  const g2 = rowEl(svg("skills"), c.skills, "skills") + rowEl('<span lang="ko">한</span>', c.hangul, "hangul") + (c.kana ? rowEl('<span lang="ja">あ</span>', c.kana, "kana") : "");
  const langHtml = '<div class="mk-langs">' + langs.map((l) => "<span" + (l.cur ? " data-on" : "") + ">" + l.text + "</span>").join("") + "</div>";
  const cmd = "npx oh-my-design-cli@latest";
  const panel = document.createElement("div"); panel.className = "mk-panel";
  panel.innerHTML = variant === "A"
    ? '<p class="mk-label">' + c.g1 + "</p>" + g1 + '<p class="mk-label">' + c.g2 + "</p>" + g2 + '<div class="mk-rule"></div>' + rowEl(svg("docs"), c.docs, "docs", true) + rowEl(svg("blog"), c.blog, "blog", true) + '<div class="mk-rule"></div><p class="mk-label">' + c.lang + "</p>" + langHtml + '<div class="mk-go"><span class="mk-cmd">' + cmd + "</span>" + svg("copy", 18) + "</div>"
    : '<div class="mk-group"><p class="mk-label">' + c.g1 + "</p>" + g1 + '</div><div class="mk-group"><p class="mk-label">' + c.g2 + "</p>" + g2 + '</div><div class="mk-two">' + rowEl(svg("docs"), c.docs, "docs", true) + rowEl(svg("blog"), c.blog, "blog", true) + '</div><div class="mk-group mk-group--lang"><p class="mk-label">' + c.lang + "</p>" + langHtml + '</div><div class="mk-go"><span class="mk-cmd">' + cmd + "</span><b>" + c.copy + "</b></div>";
  mk.append(barEl, panel);
  document.body.append(mk);
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const rows = [];
for (const [variant, pageKey, width, height, state] of JOBS) {
  const p = PAGES[pageKey];
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, locale: { ko: "ko-KR", ja: "ja-JP", en: "en-US", "zh-tw": "zh-TW" }[p.lang] });
  const page = await ctx.newPage();
  const name = `${variant}-${pageKey}-${width}-${state}`;
  try {
    await page.goto(p.url, { waitUntil: "networkidle", timeout: 120000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { [...document.querySelectorAll("button")].find((b) => /^(拒否|거부|Decline|拒絕)$/.test(b.textContent.trim()))?.click(); });
    await page.waitForTimeout(350);
    await page.evaluate(apply, { variant, state, c: COPY[p.lang], current: p.current ?? null });
    await page.waitForTimeout(300);
    const facts = await page.evaluate(() => { const m = document.querySelector(".mk"), pn = document.querySelector(".mk-panel"); const clipped = m ? [...m.querySelectorAll(".mk-t,.mk-d,.mk-langs span,.mk-cmd")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 24)) : []; const wraps = m ? [...m.querySelectorAll(".mk-t,.mk-d")].filter((e) => e.getClientRects().length > 1 || e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).lineHeight) * 1.6).map((e) => e.textContent.slice(0, 24)) : []; return { overflowX: document.documentElement.scrollWidth - innerWidth, barOverflow: (() => { const b = document.querySelector(m ? ".mk-bar" : "header.sq-top .sq-bar"); return b.scrollWidth - b.clientWidth; })(), panelH: pn ? Math.round(pn.getBoundingClientRect().height) : null, scrolls: pn ? pn.scrollHeight - pn.clientHeight : null, clipped, wraps, minTarget: m ? Math.min(...[...m.querySelectorAll(".mk-row,.mk-tile-btn,.mk-go")].map((e) => Math.round(e.getBoundingClientRect().height))) : null }; });
    await page.screenshot({ path: path.join(out, name + ".jpg"), type: "jpeg", quality: 72 });
    rows.push({ name, variant, page: pageKey, width, state, ...facts });
  } catch (e) { rows.push({ name, error: String(e).slice(0, 200) }); }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(out, "mocks.json"), JSON.stringify(rows, null, 1) + "\n");
console.log(JSON.stringify(rows.map((r) => [r.name, r.error ?? r.panelH, r.scrolls, r.barOverflow, r.clipped?.length, r.wraps?.length ? r.wraps : 0]), null, 0));
