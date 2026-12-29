#!/usr/bin/env node
/**
 * What kind of picture each logo file is, so a page can stand it on the right ground without touching it:
 *   fill   an opaque square (an app icon): it covers the tile
 *   dark   a mark with dark parts on nothing: on a dark page it needs a white plate, and it is not shown on a dark ground
 *          (a wordmark is read, so it is dark as soon as a fifth of it has less than 3:1 with the dark tile)
 *   plain  any other mark on nothing
 *   blank  nothing opaque, or nothing that shows on white: not drawn on a light tile
 * and, for a wordmark or a lockup, its proportions: the file's width over its height, and how much of each the drawing
 * fills. Some files carry an empty margin, and a card gives every wordmark the same area, not the same height; a margin on
 * one side only is recorded too, so that a page can put the drawing in the middle.
 * Reads the two collections (src/data/brand-logos.json, brand-icons.json), draws each file small and counts pixels.
 * A person runs it after adding a logo; src/lib/logo-picture.server.test.ts fails while a file has no entry.
 *
 *   node scripts/build-logo-shapes.mjs          writes src/data/logo-shapes.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => JSON.parse(readFileSync(join(WEB, "src/data", file), "utf8")).records;
const variants = read("brand-logos.json").flatMap((r) => Object.entries(r.variants).map(([name, v]) => ({ name, file: v.ref })));
const files = [...new Set([...variants.map((v) => v.file), ...read("brand-icons.json").map((r) => r.file)])].sort();
const wordmarks = [...new Set(variants.filter((v) => v.name !== "symbol").map((v) => v.file))].sort();

/** The lighter end of --sq-tile in src/styles/dark.css: what fades there fades on all of it. */
const DARK_TILE = [0x2b, 0x2b, 0x33];
const luminance = (rgb) => rgb.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const fades = (rgb) => {
  const [a, b] = [luminance(rgb), luminance(DARK_TILE)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 3;
};

async function shapeOf(file, wordmark) {
  const SIDE = wordmark ? 320 : 64; // thin letters need more pixels to be seen at all
  const { data } = await sharp(join(WEB, "public", file), { density: 300 })
    .resize(SIDE, SIDE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let seen = 0, dark = 0, faded = 0, onWhite = 0;
  for (let p = 0; p < data.length; p += 4) {
    if (data[p + 3] <= 200) continue;
    const light = (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255;
    seen++;
    if (light < 0.25) dark++;
    if (fades([data[p], data[p + 1], data[p + 2]])) faded++;
    if (light < 0.92) onWhite++;
  }
  const solid = (x, y) => data[(y * SIDE + x) * 4 + 3] > 200;
  const square = (solid(1, 1) && solid(SIDE - 2, 1) && solid(1, SIDE - 2)) || seen / SIDE ** 2 > 0.9;
  if (!seen || (!square && onWhite / seen < 0.02)) return "blank";
  return square ? "fill" : (wordmark ? faded / seen > 0.2 : dark / seen > 0.22) ? "dark" : "plain";
}

const WIDTH = 1200;
async function proportionsOf(file) {
  const path = join(WEB, "public", file);
  const { width, height } = await sharp(path).metadata();
  const { data, info } = await sharp(path, { density: Math.min(2400, Math.max(72, (72 * WIDTH) / width)) })
    .resize({ width: WIDTH }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let left = info.width, right = -1, top = info.height, bottom = -1;
  for (let i = 0; i < info.width * info.height; i++) {
    if (data[i * 4 + 3] <= 16) continue;
    const x = i % info.width, y = Math.floor(i / info.width);
    left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  // Where the drawing's middle is, as a share of the file's width right of the file's own, when that is enough to be seen.
  const off = (left + right + 1) / 2 / info.width - 0.5;
  return [width / height, (right - left + 1) / info.width, (bottom - top + 1) / info.height, ...(Math.abs(off) >= 0.03 ? [off] : [])].map((n) => Number(n.toFixed(3)));
}

const shapes = {}, proportions = {};
for (const file of files) shapes[file] = await shapeOf(file, wordmarks.includes(file));
for (const file of wordmarks) proportions[file] = await proportionsOf(file);
const lines = (map) => JSON.stringify(map).replaceAll(',"', ',\n"');
writeFileSync(join(WEB, "src/data/logo-shapes.json"), `{"shapes":${lines(shapes)},\n"proportions":${lines(proportions)}}\n`);
const count = Object.values(shapes).reduce((all, s) => ({ ...all, [s]: (all[s] ?? 0) + 1 }), {});
console.log(`${files.length} files`, count);
