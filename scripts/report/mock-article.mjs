#!/usr/bin/env node
/**
 * Still mock-ups of the blog article page (2026-12-10). Nothing on the site changes and nothing is built: each still is
 * the LIVE published Korean colour article with CSS and a little markup injected in headless Chrome, then shot. The
 * directions are section 5 of docs/research/2026-12-10-direction/4-blog-direction.md ("Directions for the mock-ups").
 *
 *   node scripts/report/mock-article.mjs <out-dir> [--base https://blog.oh-my-design.kr]
 *
 * The out dir must be outside any git work tree (the stills are report material, never committed).
 *
 * Page: /korean-brand-colors-measured, the same article in every still so the variants compare.
 *
 * Variants
 *   now  the live page untouched (the cookie card is declined and animations are stopped for the capture).
 *   A    reading page. Type and width only: 680px text column (about 40 Hangul a line at 17px), reading body 17px
 *        (16px on a phone) at 1.7, ink text; page title 40/760 (32 at 900-1279px, 28 below), section heading 26/760
 *        (22 on a phone); the rule under the title and the line under every h2 removed for space; date and topics as
 *        plain 14px ink-2 text (no chips); tables at column width without outlines or row lines, header row on
 *        color.cell, even rows on color.band; inline code 14px in the platform monospace stack (the live inline code
 *        resolves to Wanted Sans Variable, measured) on color.cell, radius.inner; captions stay 13px; body
 *        links in ink with an underline; the closing install card on color.band, radius.card, no border.
 *   A2   A plus the answer box and nothing else. The box sits under the lede at text-column width (the same object
 *        as in B): the label, 35.5% large, a clause quoted from the first paragraph, the seven-methods sentence MOVED
 *        out of the body, and the first figure with its caption MOVED out of the body (not copied).
 *   B    A2 plus: a side table of contents from 1280px built from the h2 (ids added), nothing on the phone; figures and
 *        tables widened to 960px on desktop (the text column stays 680px and the extra runs to the right); a strip of
 *        every item page the article links to, de-duplicated by address, in order of first mention, names only (the
 *        article has no stills or logos for a service card); a method footer with the calculation date, the data
 *        folder and the two scripts the article names; Iris only on the closing action's link. The research note's
 *        "next read" part is not drawn (not in this round's brief).
 *
 * Output: <variant>-<width>-first.jpg (first viewport), <variant>-<width>-full.jpg (whole page, cut at 12000 image px:
 * 12000 CSS px at 1440, 6000 CSS px on the 2x phone), and <variant>-<width>-end.jpg for now, A and B (the closing
 * part of the page, which the cut leaves out), plus B-1440-mid.jpg (a viewport part-way down, where the side contents
 * stays beside a wide figure; a whole-page capture pins it at the top) and now-390-table.jpg / A-390-table.jpg (the
 * first table, which on the phone lies past the cut). JPEG quality 85. Desktop 1440x900 at 1x, phone 390x844 at 2x.
 * A table of measurements is printed to stdout; nothing else is written. --selftest instead runs A with break-all and
 * an over-wide element injected, to show the word-break and overflow checks report them (no stills written).
 *
 * Values: web/public/design.md's (color.ink #13131a, ink-2 #5a5a63, paper #fff, band #f9faff, cell #f3f3f8,
 * primary #6749e2; radius.inner 6, radius.control 14, radius.card 20; page title 40/32/28 at 760; section heading
 * 26/22 at 760; reading body 17/16; control-small label 14/600; control label 15; weight 650 "strong"; page gutter
 * 40px, 16px at 900px and below). The 17px reading body is in design.md but marked "In code, outside the approval".
 *
 * Values not in design.md (nearest used, listed for the owner):
 *   - spacing: design.md records no spacing scale (verified-absent). Paragraph gap 20px; h2 64px above, 16px below
 *     (48 / 12 on a phone); h3 40 / 8; figure 40px above, caption 12px under it and 40px after; tables 32px; closing
 *     blocks 64px / 24px apart; table cells 10px / 12px (8px sides on a phone, so the four-column tables fit 358px); box padding 28px (20 on a phone), 24px on the strip, method footer and closing card.
 *   - line-heights: body 1.7 (/hangul HG-4 long-form 1.6-1.7), title 1.3 (design.md: "1.3 on the item title"),
 *     headings 1.35 (HG-5), captions 1.5, tables 1.45, the answer box's large figure 1.2 (one line).
 *   - h3: no role; 17px at 760 (reading-body size, heading weight).
 *   - lede: no approved role; 19px (the older --sq-fs-lede listed in design.md), 17px on a phone, ink-2.
 *   - caption 13px (the older --sq-fs-small is 13.5px, fractional; 13px is what the live page uses).
 *   - table text 14px (control-small size; /hangul dense-UI range 13-14px).
 *   - link underline: ink-2, 1px, 3px offset.
 *   - answer box large figure: 40px/760 (page-title size), 32px on a phone.
 *   - widths: text column 680px, wide figures and tables 960px, side contents 200px in a 260px rail (the research
 *     note's direction B; design.md has only the 1360px page width).
 *
 * Labels added (NEW, Korean). Every number and every other sentence is the article's own text:
 *   "결론" (answer box), "차례" (side contents), "이 글에 나온 서비스" (brand strip), "측정 기록" (method footer),
 *   "계산한 날", "자료 폴더", "계산 스크립트", "그림 스크립트" (method footer rows). The "·" between topics is a separator.
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(REPO, "web/"));
const { chromium } = require("playwright-core");
const args = process.argv.slice(2);
const out = args[0] && path.resolve(args[0]);
if (!out) { console.error("usage: mock-article.mjs <out-dir> [--base URL]"); process.exit(2); }
const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "https://blog.oh-my-design.kr";
const PAGE_URL = base + "/korean-brand-colors-measured";

// Refuse an out dir inside a git work tree: walk up to the nearest existing folder and ask git.
{
  let probe = out;
  while (!fs.existsSync(probe)) probe = path.dirname(probe);
  let inside = false;
  try { inside = execFileSync("git", ["-C", probe, "rev-parse", "--is-inside-work-tree"], { stdio: ["ignore", "pipe", "ignore"] }).toString().trim() === "true"; } catch { inside = false; }
  if (inside) { console.error("refusing: " + out + " is inside a git work tree; write the stills outside the repo"); process.exit(2); }
}
fs.mkdirSync(out, { recursive: true });

const CAP = 12000; // image px

/** Runs in the page: turns the live article into variant A, A2 or B. */
function apply(variant) {
  const art = document.querySelector("article#main");
  const md = art.querySelector(":scope > div.text-sm");
  const meta = art.querySelector(":scope > div.flex");
  const h1 = art.querySelector(":scope > h1");
  const lede = h1.nextElementSibling;
  const hr = art.querySelector(":scope > hr");
  const cta = art.lastElementChild;
  // design.md: brand components use the platform monospace stack (--sq-f-mono); the live inline code resolves to the sans face
  const mono = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
  document.documentElement.classList.add("mk", "mk-" + variant);
  md.classList.add("mk-md"); meta.classList.add("mk-meta"); lede.classList.add("mk-lede"); cta.classList.add("mk-cta"); hr.classList.add("mk-hr");
  [...md.querySelectorAll(":scope > picture + p")].forEach((p) => p.classList.add("mk-cap"));
  [...md.querySelectorAll(":scope > div")].forEach((d) => { if (d.querySelector("table")) d.classList.add("mk-table"); });
  const css = document.createElement("style");
  css.textContent = [
    "html.mk{--mk-ink:#13131a;--mk-ink2:#5a5a63;--mk-paper:#fff;--mk-band:#f9faff;--mk-cell:#f3f3f8;--mk-guide2:#e5e6eb;--mk-primary:#6749e2;--mk-mono:__MONO__}",
    "html.mk,html.mk *{animation:none!important;transition:none!important;scroll-behavior:auto!important}",
    "html.mk article#main{max-width:760px;padding:48px 40px 96px}",
    "html.mk article#main > a:first-child{margin-bottom:24px}",
    "html.mk .mk-meta{gap:0 8px}",
    "html.mk .mk-meta time{font-family:inherit;font-size:14px;line-height:1.5;font-weight:400;text-transform:none;letter-spacing:0;color:var(--mk-ink2)}",
    "html.mk .mk-meta span{border:0;border-radius:0;padding:0;font-size:14px;line-height:1.5;color:var(--mk-ink2)}",
    "html.mk .mk-meta span::before{content:\"·\";margin-right:8px}",
    "html.mk article#main > h1{margin-top:12px;font-size:40px;line-height:1.3;font-weight:760;letter-spacing:0;color:var(--mk-ink);word-break:keep-all;overflow-wrap:anywhere}",
    "html.mk .mk-lede{margin-top:16px;font-size:19px;line-height:1.6;color:var(--mk-ink2)}",
    "html.mk .mk-hr{display:none}",
    "html.mk .mk-md{margin-top:48px;font-size:17px;line-height:1.7;color:var(--mk-ink)}",
    "html.mk .mk-md p{margin:20px 0;line-height:1.7}",
    "html.mk .mk-md > p:first-child{margin-top:0}",
    "html.mk .mk-md h2{margin:64px 0 16px;padding:0;border:0;font-size:26px;line-height:1.35;font-weight:760;letter-spacing:0;color:var(--mk-ink)}",
    "html.mk .mk-md h3{margin:40px 0 8px;font-size:17px;line-height:1.5;font-weight:760;color:var(--mk-ink)}",
    "html.mk .mk-md ul,html.mk .mk-md ol{margin:20px 0;padding-left:1.4em}",
    "html.mk .mk-md li{margin:6px 0;line-height:1.7}",
    "html.mk .mk-md a{color:var(--mk-ink);text-decoration:underline;text-decoration-color:var(--mk-ink2);text-decoration-thickness:1px;text-underline-offset:3px}",
    "html.mk .mk-md code{font-family:var(--mk-mono);font-size:14px;padding:2px 6px;border-radius:6px;background:var(--mk-cell);color:var(--mk-ink)}",
    "html.mk .mk-md pre{font-size:14px;border-radius:6px}",
    "html.mk .mk-md picture{display:block;margin-top:40px}",
    "html.mk .mk-md picture img{display:block;width:100%;height:auto}",
    "html.mk .mk-md .mk-cap{margin:12px 0 40px;font-size:13px;line-height:1.5;color:var(--mk-ink2)}",
    "html.mk .mk-table{margin:32px 0;border:0;border-radius:14px;background:var(--mk-paper)}",
    "html.mk .mk-table table{width:100%;font-size:14px;line-height:1.45;font-variant-numeric:tabular-nums}",
    "html.mk .mk-table thead{background:var(--mk-cell)}",
    "html.mk .mk-table tr,html.mk .mk-table th,html.mk .mk-table td{border:0!important}",
    "html.mk .mk-table tbody tr:nth-child(even){background:var(--mk-band)}",
    "html.mk .mk-table th{padding:10px 12px;font-weight:650;color:var(--mk-ink)}",
    "html.mk .mk-table td{padding:10px 12px;color:var(--mk-ink)}",
    "html.mk .mk-cta{margin-top:64px;border:0;border-radius:20px;background:var(--mk-band);padding:24px}",
    "html.mk .mk-cta pre{border-radius:14px;background:var(--mk-cell);font-size:14px}",
    "@media (max-width:1279px){html.mk article#main > h1{font-size:32px}}",
    "@media (max-width:900px){",
    "  html.mk article#main{padding:32px 16px 72px}",
    "  html.mk article#main > h1{font-size:28px}",
    "  html.mk .mk-lede{font-size:17px}",
    "  html.mk .mk-md{margin-top:40px;font-size:16px}",
    "  html.mk .mk-md h2{margin:48px 0 12px;font-size:22px}",
    "  html.mk .mk-table th,html.mk .mk-table td{padding:10px 8px}",
    "}",
    "html.mk .mk-answer{margin-top:40px;padding:28px;border-radius:20px;background:var(--mk-band);color:var(--mk-ink)}",
    "html.mk .mk-answer *{min-width:0;overflow-wrap:break-word}",
    "html.mk .mk-label{margin:0;font-size:14px;line-height:1.5;font-weight:600;color:var(--mk-ink2)}",
    "html.mk .mk-big{margin:8px 0 0;font-size:40px;line-height:1.2;font-weight:760;letter-spacing:0;font-variant-numeric:tabular-nums}",
    "html.mk .mk-answer .mk-say{margin:8px 0 0;font-size:17px;line-height:1.7;font-weight:650}",
    "html.mk .mk-answer .mk-also{margin:8px 0 0;font-size:17px;line-height:1.7;color:var(--mk-ink2)}",
    "html.mk .mk-answer picture{display:block;margin-top:24px;border-radius:14px;overflow:hidden;background:var(--mk-paper)}",
    "html.mk .mk-answer picture img{display:block;width:100%;height:auto}",
    "html.mk .mk-answer .mk-cap{margin:12px 0 0;font-size:13px;line-height:1.5;color:var(--mk-ink2)}",
    "@media (max-width:900px){html.mk .mk-answer{margin-top:32px;padding:20px}html.mk .mk-big{font-size:32px}html.mk .mk-answer .mk-say,html.mk .mk-answer .mk-also{font-size:16px}}",
    "html.mk .mk-strip,html.mk .mk-method{margin-top:64px;padding:24px;border-radius:20px;background:var(--mk-band)}",
    "html.mk .mk-strip *,html.mk .mk-method *{min-width:0;overflow-wrap:break-word}",
    "html.mk .mk-strip ul{display:flex;flex-wrap:wrap;gap:8px 20px;margin:12px 0 0;padding:0;list-style:none}",
    "html.mk .mk-strip a{font-size:15px;line-height:1.6;color:var(--mk-ink);text-decoration:underline;text-decoration-color:var(--mk-ink2);text-decoration-thickness:1px;text-underline-offset:3px;word-break:keep-all;white-space:nowrap}",
    "html.mk .mk-method{margin-top:24px}",
    "html.mk .mk-method dl{display:grid;grid-template-columns:auto 1fr;gap:8px 24px;margin:12px 0 0}",
    "html.mk .mk-method dt{font-size:14px;line-height:1.5;color:var(--mk-ink2);word-break:keep-all}",
    "html.mk .mk-method dd{margin:0;font-size:14px;line-height:1.5;color:var(--mk-ink)}",
    "html.mk .mk-method dd code{font-family:var(--mk-mono);font-size:14px;overflow-wrap:anywhere}",
    "html.mk.mk-B .mk-cta{margin-top:24px}",
    "html.mk.mk-B .mk-cta a{color:var(--mk-primary)}",
    "html.mk .mk-toc{display:none}",
    "@media (min-width:1280px){",
    "  html.mk.mk-B article#main{position:relative;max-width:1300px;padding-left:300px}",
    "  html.mk.mk-B article#main > *:not(.mk-toc){max-width:680px}",
    "  html.mk.mk-B article#main > .mk-md{max-width:none}",
    "  html.mk.mk-B .mk-md > *{max-width:680px}",
    "  html.mk.mk-B .mk-md > picture,html.mk.mk-B .mk-md > .mk-table{max-width:none;width:960px}",
    "  html.mk.mk-B article#main > .mk-strip{max-width:960px}",
    "  html.mk.mk-B .mk-toc{display:block;position:absolute;left:40px;width:200px;bottom:96px}",
    "  html.mk.mk-B .mk-toc nav{position:sticky;top:100px}",
    "  html.mk.mk-B .mk-toc ol{margin:12px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px}",
    "  html.mk.mk-B .mk-toc a{display:block;font-size:14px;line-height:1.45;color:var(--mk-ink2);text-decoration:none;word-break:keep-all;overflow-wrap:break-word}",
    "  html.mk.mk-B .mk-toc a[aria-current]{color:var(--mk-ink);font-weight:650}",
    "}"
  ].join("\n").replace("__MONO__", mono);
  document.head.append(css);
  if (variant === "A") return;

  // The answer box: one finding, the article's own words; the first figure and its caption are moved in, not copied.
  const first = md.firstElementChild;
  const pic = md.querySelector(":scope > picture");
  const cap = pic.nextElementSibling;
  const also = [...md.children].find((e) => e.tagName === "P" && e.textContent.startsWith("주 색을 정하는 방법을 일곱 가지로"));
  const t = first.textContent;
  const clause = t.slice(t.indexOf("주 색을 하나로 정할 수 있었던"), t.indexOf("셋 중 하나쯤")).trim();
  const big = (clause.match(/\(([\d.]+%)\)/) || [])[1];
  const box = document.createElement("section");
  box.className = "mk-answer";
  box.setAttribute("aria-label", "결론");
  box.innerHTML = '<p class="mk-label">결론</p><p class="mk-big"></p><p class="mk-say"></p>';
  box.querySelector(".mk-big").textContent = big;
  box.querySelector(".mk-say").textContent = clause;
  also.classList.add("mk-also");
  box.append(also, pic, cap);
  md.before(box);
  if (variant === "A2") return;

  // B: ids on the h2 and the side contents
  const hs = [...md.querySelectorAll(":scope > h2")];
  hs.forEach((h, i) => { h.id = "mk-s" + (i + 1); });
  const toc = document.createElement("aside");
  toc.className = "mk-toc";
  toc.innerHTML = '<nav aria-label="차례"><p class="mk-label">차례</p><ol></ol></nav>';
  hs.forEach((h, i) => { const li = document.createElement("li"), a = document.createElement("a"); a.href = "#" + h.id; a.textContent = h.textContent; if (i === 0) a.setAttribute("aria-current", "true"); li.append(a); toc.querySelector("ol").append(li); });
  art.append(toc);
  // the strip: every item page the article links to, by address, in order of first mention
  const seen = new Map();
  for (const a of md.querySelectorAll("a[href*='/design-systems/']")) { const h = a.getAttribute("href"); if (!seen.has(h)) seen.set(h, a.textContent.trim()); }
  const strip = document.createElement("section");
  strip.className = "mk-strip";
  strip.innerHTML = '<p class="mk-label">이 글에 나온 서비스</p><ul></ul>';
  for (const [h, name] of seen) { const li = document.createElement("li"), a = document.createElement("a"); a.href = h; a.textContent = name; li.append(a); strip.querySelector("ul").append(li); }
  // the method footer: values the article states in its opening and closing paragraphs
  const date = (md.textContent.match(/\d{4}년 \d{1,2}월 \d{1,2}일/) || [])[0];
  const method = document.createElement("section");
  method.className = "mk-method";
  method.innerHTML = '<p class="mk-label">측정 기록</p><dl><dt>계산한 날</dt><dd></dd><dt>자료 폴더</dt><dd><code>docs/research/2026-11-14-kr-brand-colours/</code></dd><dt>계산 스크립트</dt><dd><code>compute.py</code></dd><dt>그림 스크립트</dt><dd><code>figures.py</code></dd></dl>';
  method.querySelector("dd").textContent = date;
  cta.before(strip, method);
  toc.style.top = h1.offsetTop + "px"; // the rail starts at the title
}

/** Runs in the page: the checks the brief asks for. */
function measure() {
  const art = document.querySelector("article#main");
  const md = art.querySelector(":scope > div.text-sm");
  const body = [...md.querySelectorAll(":scope > p")].filter((p) => !(p.previousElementSibling && p.previousElementSibling.tagName === "PICTURE") && p.textContent.length > 60);
  const p0 = body[0], cs = getComputedStyle(p0);
  const lhPx = parseFloat(cs.lineHeight);
  const colW = Math.round(p0.getBoundingClientRect().width);
  // every character in order; sp marks whitespace (a line can end on a collapsed space that has no box)
  const charsOf = (el) => { const res = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { for (let i = 0; i < n.data.length; i++) { const ch = n.data[i]; if (/\s/.test(ch)) { res.push({ ch, sp: true }); continue; } const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getClientRects()[0]; if (b && b.width > 0) res.push({ ch, top: b.top }); } } return res; };
  // characters per line over full lines (the last line of each paragraph is left out)
  let hangul = 0, all = 0, lines = 0;
  for (const p of body) {
    const L = parseFloat(getComputedStyle(p).lineHeight); const groups = []; let cur = null;
    for (const c of charsOf(p)) { if (c.sp) { if (cur) cur.s += " "; continue; } if (!cur || Math.abs(c.top - cur.top) > L / 2) { cur = { top: c.top, s: "" }; groups.push(cur); } cur.s += c.ch; }
    for (const g of groups.slice(0, -1)) { hangul += (g.s.match(/[가-힣]/g) || []).length; all += g.s.trim().length; lines++; }
  }
  // a break inside a word: across a line boundary with a letter or digit on both sides; Hangul if either side is Hangul
  const blocks = [...art.querySelectorAll("p,li,td,th,h1,h2,h3,dt,dd,.mk-strip a,.mk-toc a")].filter((e) => !e.querySelector("p,li,td,th,h1,h2,h3,dd"));
  const hBreaks = [], tokBreaks = [];
  const word = /[\p{L}\p{N}]/u;
  for (const b of blocks) {
    const cs2 = charsOf(b); if (cs2.length < 2) continue;
    const L = parseFloat(getComputedStyle(b).lineHeight) || 20;
    for (let i = 1; i < cs2.length; i++) {
      const a = cs2[i - 1], c = cs2[i];
      if (a.sp || c.sp) continue; // a break at a space is a word boundary
      if (c.top - a.top > L / 2 && word.test(a.ch) && word.test(c.ch)) {
        const ctx = cs2.slice(Math.max(0, i - 8), i).map((x) => x.ch).join("") + "|" + cs2.slice(i, i + 8).map((x) => x.ch).join("");
        (/[가-힣]/.test(a.ch + c.ch) ? hBreaks : tokBreaks).push(b.tagName + ": " + ctx.replace(/\s+/g, " "));
      }
    }
  }
  // horizontal overflow: the document, and any element past the viewport that no clipping box contains
  const docOver = document.documentElement.scrollWidth - innerWidth;
  const clippedBy = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { if (getComputedStyle(p).overflowX !== "visible") return true; } return false; };
  const over = [...document.body.querySelectorAll("*")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 0.5 || r.left < -0.5) && !clippedBy(e); }).map((e) => e.tagName + "." + String(e.className).slice(0, 40));
  // contrast: composite the computed colour over the ground on a canvas pixel
  const bgOf = (e) => { for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; } return "#fff"; };
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const g = cv.getContext("2d", { willReadFrequently: true });
  const px = (fg, bg) => { g.clearRect(0, 0, 1, 1); g.fillStyle = bg; g.fillRect(0, 0, 1, 1); if (fg) { g.fillStyle = fg; g.fillRect(0, 0, 1, 1); } return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const lum = (rgb) => { const [r, gg, b] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gg + 0.0722 * b; };
  const bg = bgOf(p0), fgRgb = px(cs.color, bg), bgRgb = px(null, bg);
  const L1 = lum(fgRgb), L2 = lum(bgRgb);
  const contrast = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
  const link = md.querySelector("a[href*='/design-systems/']");
  const ctaLink = art.querySelector(".mk-cta a, :scope > div.mt-12 a");
  const tocEl = document.querySelector(".mk-toc");
  const tocOn = !!tocEl && getComputedStyle(tocEl).display !== "none";
  const wide = [...document.querySelectorAll(".mk-B .mk-md > picture, .mk-B .mk-md > .mk-table, .mk-strip")].filter((e) => e.getBoundingClientRect().width > 0);
  const tocGap = tocOn && wide.length ? Math.round(Math.min(...wide.map((e) => e.getBoundingClientRect().left)) - tocEl.getBoundingClientRect().right) : null;
  const wideW = wide.length ? Math.round(Math.max(...wide.map((e) => e.getBoundingClientRect().width))) : null;
  const endEl = document.querySelector(".mk-strip") ?? art.lastElementChild;
  // tables scroll inside their own box, which the overflow check above skips: report each box's hidden width
  const tableScroll = [...md.querySelectorAll("table")].map((t) => t.parentElement.scrollWidth - t.parentElement.clientWidth);
  const codeEl = md.querySelector("p code");
  const codeFont = codeEl ? getComputedStyle(codeEl).fontFamily.split(",")[0] : null;
  return {
    fontSize: cs.fontSize, lineHeight: cs.lineHeight + " (" + (lhPx / parseFloat(cs.fontSize)).toFixed(2) + ")", colW,
    hangulPerLine: lines ? +(hangul / lines).toFixed(1) : null, charsPerLine: lines ? +(all / lines).toFixed(1) : null, lines,
    docOver, overflowCount: over.length, overflowing: over.slice(0, 6),
    hangulWordBreaks: hBreaks.length, hangulBreakSamples: hBreaks.slice(0, 6), tokenBreaks: tokBreaks.length, tokenBreakSamples: tokBreaks.slice(0, 6),
    fg: "rgb(" + fgRgb.join(",") + ")", bg: "rgb(" + bgRgb.join(",") + ")", contrast: +contrast.toFixed(2),
    linkColor: link ? getComputedStyle(link).color + " " + getComputedStyle(link).textDecorationLine : null,
    ctaLinkColor: ctaLink ? getComputedStyle(ctaLink).color : null,
    tableScroll: tableScroll.join("/"), codeFont,
    toc: tocOn ? "on" : "off", tocGapToWide: tocGap, wideW, h2: md.querySelectorAll(":scope > h2").length,
    pageH: document.documentElement.scrollHeight,
    endTop: Math.round(endEl.getBoundingClientRect().top + scrollY),
    articleBottom: Math.round(art.getBoundingClientRect().bottom + scrollY),
  };
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
if (args.includes("--selftest")) {
  // proves the two "must be none" checks can fire: A with break-all on the body and one element wider than the page
  for (const [width, height, dsf] of [[1440, 900, 1], [390, 844, 2]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dsf, locale: "ko-KR" });
    const page = await ctx.newPage();
    await page.goto(PAGE_URL, { waitUntil: "networkidle", timeout: 120000 });
    await page.evaluate(apply, "A");
    await page.evaluate(() => { const st = document.createElement("style"); st.textContent = "html.mk .mk-md p{word-break:break-all}"; document.head.append(st); const d = document.createElement("div"); d.style.cssText = "width:" + (innerWidth + 200) + "px;height:10px"; document.querySelector(".mk-md").append(d); });
    const m = await page.evaluate(measure);
    console.log("selftest " + width + ": docOver " + m.docOver + ", overflowCount " + m.overflowCount + ", hangulWordBreaks " + m.hangulWordBreaks + " e.g. " + JSON.stringify(m.hangulBreakSamples.slice(0, 2)));
    await ctx.close();
  }
  await browser.close();
  process.exit(0);
}
const rows = [];
for (const variant of ["now", "A", "A2", "B"]) {
  for (const [width, height, dsf] of [[1440, 900, 1], [390, 844, 2]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dsf, locale: "ko-KR" });
    const page = await ctx.newPage();
    const name = variant + "-" + width;
    try {
      await page.goto(PAGE_URL, { waitUntil: "networkidle", timeout: 120000 });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => { [...document.querySelectorAll("button")].find((b) => /^(拒否|거부|Decline|拒絕)$/.test(b.textContent.trim()))?.click(); });
      await page.waitForTimeout(350);
      if (variant !== "now") await page.evaluate(apply, variant);
      else await page.addStyleTag({ content: "*{animation:none!important;transition:none!important;scroll-behavior:auto!important}" });
      // walk the page so lazy figures load, then back to the top
      await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); });
      await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      const m = await page.evaluate(measure);
      await page.evaluate(() => { document.documentElement.style.overflowAnchor = "none"; scrollTo(0, 0); });
      await page.waitForTimeout(500);
      m.scrollYAtFirst = await page.evaluate(() => scrollY);
      await page.screenshot({ path: path.join(out, name + "-first.jpg"), type: "jpeg", quality: 85 });
      const capCss = Math.floor(CAP / dsf);
      await page.screenshot({ path: path.join(out, name + "-full.jpg"), type: "jpeg", quality: 85, fullPage: true, clip: { x: 0, y: 0, width, height: Math.min(m.pageH, capCss) } });
      if (width < 600 && (variant === "now" || variant === "A")) {
        // the first table sits past the 6000 CSS px cut on the phone, so shoot one viewport at it
        const y = await page.evaluate(() => { const t = document.querySelector("article#main table").parentElement; return Math.round(t.getBoundingClientRect().top + scrollY - 200); });
        await page.evaluate((yy) => scrollTo(0, yy), y);
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(out, name + "-table.jpg"), type: "jpeg", quality: 85 });
        // the 19-row contrast table, the tightest one at 390px
        const y2 = await page.evaluate(() => { const t = document.querySelectorAll("article#main table")[1].parentElement; return Math.round(t.getBoundingClientRect().top + scrollY - 120); });
        await page.evaluate((yy) => scrollTo(0, yy), y2);
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(out, name + "-table2.jpg"), type: "jpeg", quality: 85 });
        await page.evaluate(() => scrollTo(0, 0));
      }
      if (variant === "B" && width >= 1280) {
        // a viewport part-way down, so the side contents is seen held beside a wide figure (a full-page capture pins it at the top)
        const y = await page.evaluate(() => { const f = [...document.querySelectorAll(".mk-md > picture")][3]; return Math.round(f.getBoundingClientRect().top + scrollY - 160); });
        await page.evaluate((yy) => scrollTo(0, yy), y);
        await page.waitForTimeout(400);
        // the still stands for a scroll-driven highlight: mark the last section whose heading is above the fold line
        await page.evaluate(() => { const hs = [...document.querySelectorAll(".mk-md > h2")]; const cur = hs.filter((h) => h.getBoundingClientRect().top < 200).pop() ?? hs[0]; document.querySelectorAll(".mk-toc a").forEach((a) => (a.getAttribute("href") === "#" + cur.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); });
        await page.screenshot({ path: path.join(out, name + "-mid.jpg"), type: "jpeg", quality: 85 });
        m.midTocGap = await page.evaluate(() => { const t = document.querySelector(".mk-toc nav").getBoundingClientRect(); const f = [...document.querySelectorAll(".mk-md > picture")][3].getBoundingClientRect(); return { tocRight: Math.round(t.right), figLeft: Math.round(f.left), tocTop: Math.round(t.top) }; });
        await page.evaluate(() => scrollTo(0, 0));
      }
      if (variant !== "A2") {
        const top = Math.max(0, variant === "B" ? m.endTop - 48 : m.endTop - Math.round(height * 0.6));
        const h = Math.min(m.pageH - top, capCss, Math.max(height, m.articleBottom + 48 - top));
        await page.screenshot({ path: path.join(out, name + "-end.jpg"), type: "jpeg", quality: 85, fullPage: true, clip: { x: 0, y: top, width, height: h } });
      }
      rows.push({ name, ...m });
    } catch (e) { rows.push({ name, error: String(e).slice(0, 300) }); }
    await ctx.close();
  }
}
await browser.close();

const cols = ["name", "fontSize", "lineHeight", "colW", "hangulPerLine", "charsPerLine", "docOver", "overflowCount", "tableScroll", "hangulWordBreaks", "tokenBreaks", "contrast", "toc", "tocGapToWide", "wideW"];
console.log("| " + cols.join(" | ") + " |\n|" + cols.map(() => "---").join("|") + "|");
for (const r of rows) console.log("| " + cols.map((c) => (r.error ? (c === "name" ? r.name : c === "fontSize" ? r.error : "") : String(r[c] ?? "-"))).join(" | ") + " |");
console.log("\ndetail:");
for (const r of rows) console.log(JSON.stringify({ name: r.name, codeFont: r.codeFont, midTocGap: r.midTocGap, scrollYAtFirst: r.scrollYAtFirst, fg: r.fg, bg: r.bg, link: r.linkColor, cta: r.ctaLinkColor, h2: r.h2, pageH: r.pageH, lines: r.lines, overflowing: r.overflowing, hangulBreakSamples: r.hangulBreakSamples, tokenBreakSamples: r.tokenBreakSamples, error: r.error }));
