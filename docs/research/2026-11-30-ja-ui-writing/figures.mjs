#!/usr/bin/env node
/**
 * Figures for the blog post ai-japanese-ui-nine-pages-checked (Japanese first, plus Korean), each in a wide
 * (720) and a narrow (360, chosen by <picture> under 640px) form:
 *
 *   figure-sites.svg / -narrow.svg         Japanese: what 77 Japanese home pages ship (line-height, letter-spacing, first Japanese face)
 *   figure-sites-ko.svg / -ko-narrow.svg   the same in Korean
 *   figure-pages.svg / -narrow.svg         Japanese: per page, 「あなた」 findings and the kanji ratio, by task, with the 30% line
 *   figure-pages-ko.svg / -ko-narrow.svg   the same in Korean
 *
 * Numbers come only from docs/drafts/kana/references/measured-jp.md (figure 1, parsed from its summary lines)
 * and summary.json in this folder (figure 2); any mismatch with the numbers the article states stops the run.
 * Every Japanese string drawn in a Japanese figure must already appear in the post's ja.md (outside its
 * figures): the run stops otherwise, and prints the list it drew.
 *
 * Text is real <text>, set in a font-family stack of system faces (an SVG shown through <img> cannot load web
 * fonts). No raster, no external file. Deterministic: same input, same bytes.
 *
 *   node docs/research/2026-11-30-ja-ui-writing/figures.mjs      (from the repository root)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const SLUG = "ai-japanese-ui-nine-pages-checked";
const OUT = path.join(ROOT, "web/public/blog-assets", SLUG);
const MEASURED = fs.readFileSync(path.join(ROOT, "docs/drafts/kana/references/measured-jp.md"), "utf8");
const SUMMARY = JSON.parse(fs.readFileSync(path.join(HERE, "summary.json"), "utf8"));
const JA_MD = fs.readFileSync(path.join(ROOT, "web/src/content/blog", SLUG, "ja.md"), "utf8");

function check(cond, msg) {
  if (!cond) throw new Error("figures: " + msg);
}

// ------------------------------------------------------------------ figure 1 data: measured-jp.md

function line(re, what) {
  const m = MEASURED.match(re);
  check(m, "measured-jp.md has no line for " + what);
  return m;
}
const dist = (label) => {
  const m = line(new RegExp("^- " + label + " \\(ratio[^\\n]*?\\): n (\\d+), min ([\\d.]+), p25 ([\\d.]+), median ([\\d.]+), p75 ([\\d.]+), max ([\\d.]+)$", "m"), label);
  return { n: +m[1], min: m[2], p25: m[3], median: m[4], p75: m[5], max: m[6] };
};
const SITES = line(/^Sites: (\d+) loaded, (\d+) readable, (\d+) not readable\.$/m, "Sites");
const READABLE = +SITES[2];
const BODY_LH = dist("body line-height"); // measured-jp.md "Size, leading, tracking": body line-height
const PARA_LH = dist("paragraph line-height"); // same section: paragraph line-height
const LS = Object.fromEntries(["0", "positive", "negative"].map((k) => {
  const m = line(new RegExp("^- body letter-spacing is " + k + ": (\\d+) / (\\d+)$", "m"), "letter-spacing " + k);
  check(+m[2] === READABLE, "letter-spacing denominator");
  return [k, +m[1]];
}));
const FACES = line(/^- first face of the script in the stack: (.+)$/m, "first face").at(1).split(" · ").map((s) => {
  const m = s.match(/^(.+) (\d+)$/);
  check(m, "face entry " + s);
  return { name: m[1] === "(none)" ? null : m[1], n: +m[2] };
});
// named faces by count (ties keep the file's order), the unrecognised group last
FACES.sort((a, b) => (a.name === null) - (b.name === null) || b.n - a.n);

check(READABLE === 77 && +SITES[1] === 88, "88 loaded, 77 readable");
check(BODY_LH.n === 75 && BODY_LH.median === "1.6" && BODY_LH.p25 === "1.5" && BODY_LH.p75 === "1.714", "body line-height 75 / 1.6 / 1.5 / 1.714");
check(PARA_LH.n === 57 && PARA_LH.median === "1.7", "paragraph line-height 57 / 1.7");
check(LS["0"] === 63 && LS["0"] + LS.positive + LS.negative === 77, "letter-spacing 0 on 63 of 77, parts sum to 77");
check(FACES.reduce((s, f) => s + f.n, 0) === 77, "first faces sum to 77");
check(JSON.stringify(FACES.slice(0, 3).map((f) => [f.name, f.n])) === JSON.stringify([["Noto Sans JP", 25], ["Hiragino Kaku Gothic", 17], ["Hiragino Sans", 10]]), "the three faces the article names");

// ------------------------------------------------------------------ figure 2 data: summary.json

const TASKS = ["p1", "p2", "p3"];
const RUNS = Object.keys(SUMMARY.anataPerRun).sort();
check(RUNS.length === 9 && SUMMARY.runs === 9, "nine pages");
const PAGES = RUNS.map((run) => {
  const ratio = SUMMARY.kanjiRatioPerRun[run];
  check(/^\d+%$/.test(ratio), "kanji ratio of " + run);
  return { run, task: run.slice(0, 2), anata: SUMMARY.anataPerRun[run], kanji: parseInt(ratio, 10) };
});
check(PAGES.reduce((s, p) => s + p.anata, 0) === 39 && SUMMARY.perRule["KW-12"].findings === 39, "39 findings of KW-12");
check(PAGES.every((p) => p.anata > 0 && p.kanji > 30), "all nine pages: あなた and kanji above 30%");
check(Math.min(...PAGES.map((p) => p.kanji)) === 34 && Math.max(...PAGES.map((p) => p.kanji)) === 44, "kanji 34-44%");

// ------------------------------------------------------------------ words

const T = {
  ja: {
    lang: "ja",
    font: "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', 'Yu Gothic', Meiryo, sans-serif",
    sites: {
      title: "77サイトの計測",
      sub: {
        wide: ["88サイトのトップページを2026年11月12日に測りました。", "読み取れたのは77サイトです。"],
        narrow: ["88サイトのトップページを", "2026年11月12日に測りました。", "読み取れたのは77サイトです。"],
      },
      leading: "行間",
      body: "本文の行間",
      para: "2行以上に折り返す段落",
      median: (v) => "中央値" + v,
      tracking: "本文の字間は、77サイトのうち63サイトが0",
      face: "いちばん先に指定された日本語の書体",
      n: (n) => n + "サイト",
    },
    pages: {
      task: { p1: "ヒーロー", p2: "設定ページ", p3: "料金プラン" },
      anata: "「あなた」",
      kanji: "漢字の割合",
    },
  },
  ko: {
    lang: "ko",
    font: "'Wanted Sans Variable', 'Wanted Sans', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', sans-serif",
    sites: {
      title: "일본 서비스 77곳의 조판",
      sub: {
        wide: ["2026년 11월 12일에 88곳의 홈페이지를 쟀고, 77곳이 읽혔습니다."],
        narrow: ["2026년 11월 12일에 88곳의 홈페이지를 쟀고,", "77곳이 읽혔습니다."],
      },
      leading: "행간",
      body: "본문 행간",
      para: "두 줄 넘게 이어지는 문단",
      median: (v) => "중앙값 " + v,
      tracking: "본문 자간은 77곳 중 63곳이 0",
      face: "맨 앞에 지정한 일본어 글꼴",
      n: (n) => n + "곳",
    },
    pages: {
      task: { p1: "히어로", p2: "설정 페이지", p3: "요금제" },
      anata: "「あなた」",
      kanji: "한자 비율",
    },
  },
};
const JA_FONT = T.ja.font;

// ------------------------------------------------------------------ svg primitives

// Chrome colours are the site's tokens (web/public/design.md, --sq-* in web/src/styles/brand-a.css).
const INK = "#13131a"; // color.ink, n900
const MUTED = "#5a5a63"; // color.ink-2, n600
const RULE = "#d3d3db"; // color.guide, n300
const HAIR = "#e5e6eb"; // color.guide-2, n200
const GRID = "#f3f3f8"; // color.cell, n100
const MID = "#a4a4ab"; // n400
const BAR = "#3f3f48"; // n700
const IRIS = "#6749e2"; // color.primary, p600
const TINT = "#eaebfe"; // p100
const EDGE = "#d8d8ff"; // p200, color.selection

const isJa = (s) => /[぀-ヿ㐀-鿿＀-￯　-〿]/.test(s);
const DRAWN = new Set();

const num = (v) => {
  const s = (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, "");
  return s === "-0" ? "0" : s;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);

/** Worst-case advance width: kana, kanji, Hangul and full-width forms 1em; Latin and digits about 0.62-0.7em. */
function tw(s, size, weight = 400) {
  let w = 0;
  for (const ch of s) {
    const o = ch.codePointAt(0);
    if ((o >= 0xac00 && o <= 0xd7a3) || (o >= 0x3000 && o <= 0x9fff) || (o >= 0xff00 && o <= 0xffef)) w += 1;
    else if (ch === " ") w += 0.33;
    else if ("iljI.,:;|!'()·".includes(ch)) w += 0.4;
    else if ("mwMW%@".includes(ch)) w += 0.95;
    else if (/[A-Z0-9#~–—<>]/.test(ch)) w += 0.7;
    else w += 0.62;
  }
  return w * size * (weight >= 600 ? 1.07 : 1);
}

class Svg {
  constructor(width, t) {
    this.w = width;
    this.t = t;
    this.el = [];
  }
  /** One line of text. parts: a string, or [text, fill, weight] runs; a Japanese run in a Korean figure gets lang="ja" and the Japanese stack. */
  text(x, y, parts, size, { fill = INK, weight = 400, anchor = "start", maxw } = {}) {
    const runs = typeof parts === "string" ? [[parts, fill, weight]] : parts;
    const width = runs.reduce((s, [t, , w]) => s + tw(t, size, w ?? weight), 0);
    if (maxw !== undefined) check(width <= maxw, '"' + runs.map((r) => r[0]).join("") + '" (' + size + "px) does not fit " + num(maxw));
    check(x - (anchor === "end" ? width : anchor === "middle" ? width / 2 : 0) >= 0 && x + (anchor === "start" ? width : anchor === "middle" ? width / 2 : 0) <= this.w, '"' + runs.map((r) => r[0]).join("") + '" runs off the figure');
    for (const [t] of runs) if (this.t.lang === "ja" && isJa(t)) DRAWN.add(t.trim());
    const a = anchor === "start" ? "" : ' text-anchor="' + anchor + '"';
    const span = ([t, f, w]) => {
      const jaRun = this.t.lang !== "ja" && isJa(t) && /[぀-ヿ]/.test(t);
      const attrs = (f && f !== fill ? ' fill="' + f + '"' : "") + (w && w !== weight ? ' font-weight="' + w + '"' : "") + (jaRun ? ' lang="ja" font-family="' + esc(JA_FONT) + '"' : "");
      return attrs ? "<tspan" + attrs + ">" + esc(t) + "</tspan>" : esc(t);
    };
    this.el.push('<text x="' + num(x) + '" y="' + num(y) + '" font-size="' + num(size) + '" fill="' + fill + '"' + (weight === 400 ? "" : ' font-weight="' + weight + '"') + a + ">" + runs.map(span).join("") + "</text>");
    return width;
  }
  rect(x, y, w, h, fill, { rx = 0, stroke, sw = 1 } = {}) {
    this.el.push('<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(w) + '" height="' + num(h) + '"' + (rx ? ' rx="' + num(rx) + '"' : "") + ' fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + num(sw) + '"' : "") + "/>");
  }
  line(x1, y1, x2, y2, stroke, { sw = 1, dash } = {}) {
    this.el.push('<line x1="' + num(x1) + '" y1="' + num(y1) + '" x2="' + num(x2) + '" y2="' + num(y2) + '" stroke="' + stroke + '" stroke-width="' + num(sw) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : "") + "/>");
  }
  render(height, label) {
    const h = Math.round(height);
    return [
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + this.w + '" height="' + h + '" viewBox="0 0 ' + this.w + " " + h + '" role="img" aria-label="' + esc(label) + '" font-family="' + esc(this.t.font) + '" lang="' + this.t.lang + '">',
      "<style>text{font-variant-numeric:tabular-nums}</style>",
      '<rect x="0.5" y="0.5" width="' + (this.w - 1) + '" height="' + (h - 1) + '" rx="16" fill="#ffffff" stroke="' + HAIR + '"/>',
      ...this.el,
      "</svg>",
    ].join("\n") + "\n";
  }
}

const geo = (narrow) => ({
  narrow,
  W: narrow ? 360 : 720,
  pad: narrow ? 20 : 32,
  title: narrow ? 16 : 19,
  sub: narrow ? 12 : 14,
  label: narrow ? 12.5 : 14,
  small: 12,
  get inner() {
    return this.W - 2 * this.pad;
  },
});

// ------------------------------------------------------------------ figure 1: 77 sites

function figSites(t, g) {
  const s = t.sites;
  const svg = new Svg(g.W, t);
  let y = g.pad + g.title;
  svg.text(g.pad, y, s.title, g.title, { weight: 700, maxw: g.inner });
  y += 8;
  for (const ln of s.sub[g.narrow ? "narrow" : "wide"]) {
    y += g.sub * 1.45;
    svg.text(g.pad, y, ln, g.sub, { fill: MUTED, maxw: g.inner });
  }
  y += g.narrow ? 26 : 32;

  // --- line-height: two box plots on one axis
  svg.text(g.pad, y, s.leading, g.label, { weight: 700 });
  y += g.narrow ? 14 : 16;
  const labw = g.narrow ? 0 : 200;
  const x0 = g.pad + labw + (g.narrow ? 0 : 0);
  const x1 = g.W - g.pad;
  const LO = 1, HI = 2.3;
  const X = (v) => x0 + ((x1 - x0) * (v - LO)) / (HI - LO);
  const top = y;
  const rows = [
    [s.body, BODY_LH],
    [s.para, PARA_LH],
  ];
  const rowsY = [];
  for (const [label, d] of rows) {
    if (g.narrow) {
      svg.text(g.pad, y + 12, [[label, INK, 600], ["  " + s.n(d.n), MUTED, 400]], g.label, { maxw: g.inner });
      y += 20;
    }
    rowsY.push([label, d, y]);
    y += g.narrow ? 62 : 66;
  }
  // grid under the marks
  const ticks = [1, 1.5, 2];
  // narrow: the row labels sit above the plot, so the grid runs under each plot only, never through a label
  const spans = g.narrow ? rowsY.map(([, , ry], i) => [ry - 4, i === rowsY.length - 1 ? y - 10 : rowsY[i + 1][2] - 24]) : [[top, y - 10]];
  for (const v of ticks) for (const [a, b] of spans) svg.line(X(v), a, X(v), b, v === 1.5 ? RULE : HAIR);
  for (const [label, d, ry] of rowsY) {
    if (!g.narrow) {
      svg.text(g.pad, ry + 30, label, g.label, { weight: 600, maxw: labw - 12 });
      svg.text(g.pad, ry + 48, s.n(d.n), g.small, { fill: MUTED });
    }
    const by = ry + 18, bh = 16, mid = by + bh / 2;
    svg.line(X(+d.min), mid, X(+d.max), mid, MID, { sw: 1.5 });
    svg.line(X(+d.min), mid - 5, X(+d.min), mid + 5, MID, { sw: 1.5 });
    svg.line(X(+d.max), mid - 5, X(+d.max), mid + 5, MID, { sw: 1.5 });
    svg.rect(X(+d.p25), by, X(+d.p75) - X(+d.p25), bh, TINT, { stroke: EDGE });
    svg.rect(X(+d.median) - 1.5, by - 3, 3, bh + 6, IRIS);
    svg.text(X(+d.median), by - 7, s.median(d.median), g.small, { weight: 650, anchor: "middle" });
    svg.text(X(+d.p25) - 4, by + bh + 15, "p25 " + d.p25, g.small, { fill: MUTED, anchor: "end" });
    svg.text(X(+d.p75) + 4, by + bh + 15, "p75 " + d.p75, g.small, { fill: MUTED });
  }
  y += 6;
  for (const v of ticks) svg.text(X(v), y - 1, String(v.toFixed(1)), g.small, { fill: MUTED, anchor: "middle" });
  y += g.narrow ? 26 : 30;

  // --- letter-spacing: one cell per site, 11 x 7
  svg.text(g.pad, y, s.tracking, g.label, { weight: 700, maxw: g.inner });
  y += 14;
  const cell = g.narrow ? 24 : 20, gap = g.narrow ? 3 : 4, cols = 11;
  const kinds = [["0", LS["0"], IRIS], ["> 0", LS.positive, MID], ["< 0", LS.negative, BAR]];
  let k = 0;
  for (const [, n, fill] of kinds) {
    for (let i = 0; i < n; i++, k++) svg.rect(g.pad + (k % cols) * (cell + gap), y + Math.floor(k / cols) * (cell + gap), cell, cell, fill, { rx: 3 });
  }
  const gridW = cols * (cell + gap) - gap, gridH = 7 * (cell + gap) - gap;
  check(k === 77, "77 cells");
  // legend: right of the grid (wide), under it (narrow)
  let ly = g.narrow ? y + gridH + 22 : y + 14;
  let lx = g.narrow ? g.pad : g.pad + gridW + 32;
  for (const [key, n, fill] of kinds) {
    svg.rect(lx, ly - 11, 12, 12, fill, { rx: 2 });
    svg.text(lx + 20, ly, [[key, INK, 600], ["  " + s.n(n), MUTED, 400]], g.label);
    if (g.narrow) lx += 104;
    else ly += 26;
  }
  y += gridH + (g.narrow ? 54 : 40);

  // --- first Japanese face: bars
  svg.text(g.pad, y, s.face, g.label, { weight: 700, maxw: g.inner });
  y += 12;
  const vmax = Math.max(...FACES.map((f) => f.n));
  for (const f of FACES) {
    const name = f.name ?? "—";
    const fill = f.name ? BAR : RULE;
    if (g.narrow) {
      svg.text(g.pad, y + 14, [[name, INK, 600], ["  " + s.n(f.n), MUTED, 400]], g.label, { maxw: g.inner });
      svg.rect(g.pad, y + 20, (g.inner * f.n) / vmax, 10, fill, { rx: 2 });
      y += 38;
    } else {
      const bx = g.pad + labw, right = 80;
      const unit = (g.W - g.pad - right - bx) / vmax;
      svg.text(bx - 12, y + 17, name, g.label, { anchor: "end", maxw: labw - 14 });
      svg.rect(bx, y + 4, unit * f.n, 18, fill, { rx: 2 });
      svg.text(bx + unit * f.n + 8, y + 18, s.n(f.n), g.label, { fill: MUTED });
      y += 28;
    }
  }
  return svg.render(y + g.pad - (g.narrow ? 8 : 2), s.title);
}

// ------------------------------------------------------------------ figure 2: nine pages

function figPages(t, g) {
  const p = t.pages;
  const svg = new Svg(g.W, t);
  const taskW = g.narrow ? 0 : 128;
  const sq = g.narrow ? 10 : 14, sqGap = g.narrow ? 3 : 4;
  const aW = 7 * (sq + sqGap) + (g.narrow ? 22 : 30);
  const ax = g.pad + taskW; // あなた column
  const kx0 = ax + aW + (g.narrow ? 14 : 28); // kanji axis start
  const kx1 = g.W - g.pad - (g.narrow ? 34 : 44);
  const VMAX = 50;
  const K = (v) => kx0 + ((kx1 - kx0) * v) / VMAX;
  let y = g.pad + (g.narrow ? 14 : 16);
  svg.text(ax, y, p.anata, g.label, { weight: 700, maxw: aW - 8 });
  svg.text(kx0, y, p.kanji, g.label, { weight: 700, maxw: g.W - g.pad - kx0 });
  y += g.narrow ? 12 : 14;
  const axisTop = y;
  const rowH = g.narrow ? 24 : 28;
  const marks = [];
  for (const task of TASKS) {
    y += g.narrow ? 4 : 8;
    if (g.narrow) {
      svg.text(g.pad, y + 13, p.task[task], g.label, { weight: 700, fill: MUTED });
      y += 20;
    }
    const groupTop = y;
    for (const page of PAGES.filter((q) => q.task === task)) {
      marks.push([page, y]);
      y += rowH;
    }
    if (!g.narrow) svg.text(g.pad, groupTop + (y - groupTop) / 2 + 5, p.task[task], g.label, { weight: 600, maxw: taskW - 12 });
    y += g.narrow ? 6 : 8;
    if (task !== TASKS.at(-1)) svg.line(g.pad, y, g.W - g.pad, y, HAIR);
  }
  const axisBottom = y;
  // kanji grid, then the 30% line, then bars
  for (const v of [0, 10, 20, 30, 40, 50]) if (v !== 30) svg.line(K(v), axisTop, K(v), axisBottom, v === 0 ? RULE : GRID);
  for (const [page, ry] of marks) {
    const cy = ry + rowH / 2;
    for (let i = 0; i < page.anata; i++) svg.rect(ax + i * (sq + sqGap), cy - sq / 2, sq, sq, BAR, { rx: 2 });
    svg.text(ax + page.anata * (sq + sqGap) + 4, cy + 4.5, String(page.anata), g.small, { fill: MUTED });
    const bh = g.narrow ? 10 : 12;
    svg.rect(K(0), cy - bh / 2, K(page.kanji) - K(0), bh, BAR, { rx: 2 });
    svg.text(K(page.kanji) + 5, cy + 4.5, page.kanji + "%", g.small, { fill: MUTED });
  }
  svg.line(K(30), axisTop - 2, K(30), axisBottom, IRIS, { sw: 1.5, dash: "4 3" });
  y = axisBottom + 16;
  for (const v of [0, 10, 20, 30, 40, 50]) {
    if (g.narrow && ![0, 30, 50].includes(v)) continue;
    svg.text(K(v), y, v + "%", g.small, { fill: v === 30 ? IRIS : MUTED, weight: v === 30 ? 650 : 400, anchor: "middle" });
  }
  return svg.render(y + g.pad - 6, p.anata + " · " + p.kanji);
}

// ------------------------------------------------------------------ write

const body = JA_MD.replace(/<picture>[\s\S]*?<\/picture>\n\n[^\n]*\n/g, "");
fs.mkdirSync(OUT, { recursive: true });
const written = [];
for (const lang of ["ja", "ko"]) {
  for (const narrow of [false, true]) {
    const suffix = (lang === "ja" ? "" : "-" + lang) + (narrow ? "-narrow" : "");
    for (const [name, fig] of [["sites", figSites], ["pages", figPages]]) {
      const file = "figure-" + name + suffix + ".svg";
      fs.writeFileSync(path.join(OUT, file), fig(T[lang], geo(narrow)));
      written.push(file);
    }
  }
}
const missing = [...DRAWN].filter((s) => !body.includes(s));
check(missing.length === 0, "Japanese strings not in ja.md: " + missing.join(" | "));
console.log(written.join("\n"));
console.log("Japanese strings drawn (each found in ja.md):\n  " + [...DRAWN].join("\n  "));
