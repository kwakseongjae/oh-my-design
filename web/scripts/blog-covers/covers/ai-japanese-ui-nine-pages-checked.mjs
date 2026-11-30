/**
 * Cover: the post's nine pages as nine small screens, three tasks (rows: hero, settings, pricing) by three
 * runs, in the order of its figure 2. Grey bars stand for lines of copy; each Iris bar is one 「あなた」 the
 * writing checker flagged on that page (docs/research/2026-11-30-ja-ui-writing/summary.json, anataPerRun:
 * 4 5 7 / 7 6 6 / 2 1 1), read from that file so the cover cannot drift from the figure. The finding is
 * visible without a word: every screen carries at least one.
 *
 * The Japanese title is the post's title, verbatim; "|" marks the phrase boundaries it may break at
 * (frame.mjs), and the run stops if the joined phrases differ from ja.md's title.
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const slug = "ai-japanese-ui-nine-pages-checked";
export const titles = {
  ja: "AIに|日本語の|画面を|9回|作らせたら、|9回とも|「あなた」が|入った",
  ko: "AI가 짠 일본어 화면 9개 검사",
};

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const jaTitle = readFileSync(join(webRoot, "src/content/blog", slug, "ja.md"), "utf8").match(/^title: "(.+)"$/m)?.[1];
if (titles.ja.replaceAll("|", "") !== jaTitle) throw new Error(slug + ": the Japanese cover title is not ja.md's title verbatim");

function marks() {
  const summary = JSON.parse(readFileSync(join(webRoot, "..", "docs/research/2026-11-30-ja-ui-writing/summary.json"), "utf8"));
  const runs = Object.keys(summary.anataPerRun).sort();
  if (runs.length !== 9) throw new Error(slug + ": expected nine pages in summary.json, found " + runs.length);
  return runs.map((run) => summary.anataPerRun[run]);
}

// Word widths (px) for the copy lines of one screen: five lines, three or four words each. Fixed, so the
// picture is the same on every run; only which words are marked changes from screen to screen.
const LINES = [
  [34, 52, 28],
  [46, 30, 40],
  [26, 44, 36],
  [50, 24, 42],
  [32, 48, 30],
];

export const pictureCss = `
.nine{position:absolute;inset:28px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:16px}
.scr{background:#ffffff;border-radius:14px;box-shadow:inset 0 0 0 1px #e5e6eb;padding:18px 16px;display:flex;flex-direction:column;gap:9px}
.scr .hd{width:58%;height:10px;border-radius:3px;background:#d3d3db;margin-bottom:5px}
.scr .ln{display:flex;gap:6px}
.scr .ln i{height:7px;border-radius:2px;background:#e5e6eb}
.scr .ln i.m{background:#6749e2}
`;

export function picture() {
  return (
    '<div class="nine">' +
    marks()
      .map((n) => {
        const words = LINES.flat().length;
        // n marked words, spread evenly through the screen's copy
        const marked = new Set(Array.from({ length: n }, (_, k) => Math.floor(((k + 0.5) * words) / n)));
        let w = 0;
        const lines = LINES.map((line) => '<div class="ln">' + line.map((px) => '<i' + (marked.has(w++) ? ' class="m"' : "") + ' style="width:' + px + 'px"></i>').join("") + "</div>").join("");
        return '<div class="scr"><div class="hd"></div>' + lines + "</div>";
      })
      .join("") +
    "</div>"
  );
}
