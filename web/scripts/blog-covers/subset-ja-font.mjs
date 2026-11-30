#!/usr/bin/env node
/**
 * Makes the Japanese covers' face: a subset of Noto Sans JP (SIL OFL 1.1, variable weight) holding printable
 * ASCII plus every character of every Japanese cover title and of the blog's Japanese name, written beside
 * frame.mjs as fonts/NotoSansJP-cover.ttf, with the characters it holds in fonts/NotoSansJP-cover.txt.
 * render.mjs refuses a Japanese title with a character the subset lacks, so a new Japanese cover starts here.
 *
 *   curl -LO "https://github.com/google/fonts/raw/main/ofl/notosansjp/NotoSansJP%5Bwght%5D.ttf"
 *   cd web && node scripts/blog-covers/subset-ja-font.mjs <path to NotoSansJP[wght].ttf>
 *
 * Needs pyftsubset (fonttools). TrueType rather than woff2, so brotli is not needed; the subset is small either way. The full font (9.6 MB) is not kept in the repository.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { BLOG_NAME, JA_FONT } from "./frame.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const source = process.argv[2];
if (!source) throw new Error("usage: node scripts/blog-covers/subset-ja-font.mjs <NotoSansJP[wght].ttf>");

let text = BLOG_NAME.ja;
for (const file of readdirSync(join(here, "covers")).filter((f) => f.endsWith(".mjs")).sort()) {
  const spec = await import(pathToFileURL(join(here, "covers", file)).href);
  if (spec.titles?.ja) text += spec.titles.ja.replaceAll("|", "");
}
for (let c = 0x20; c < 0x7f; c++) text += String.fromCharCode(c);
const chars = [...new Set(text)].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join("");

execFileSync("pyftsubset", [
  source,
  "--text=" + chars,
  "--no-hinting",
  "--output-file=" + join(here, "fonts", JA_FONT.file),
], { stdio: "inherit" });
writeFileSync(join(here, "fonts", JA_FONT.glyphs), chars + "\n");
console.log(chars.length + " characters → fonts/" + JA_FONT.file);
