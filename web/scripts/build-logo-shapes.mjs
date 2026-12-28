#!/usr/bin/env node
/**
 * What kind of picture each logo file is, so a page can stand it on the right ground without touching it:
 *   fill   an opaque square (an app icon): it covers the tile
 *   dark   a mark with dark parts on nothing: on a dark page it needs a white plate, and it is not shown on a dark ground
 *   plain  any other mark on nothing
 *   blank  nothing opaque, or nothing that shows on white: not drawn on a light tile
 * Reads the two collections (src/data/brand-logos.json, brand-icons.json), draws each file at 64px and counts pixels.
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
const files = [...new Set([
  ...read("brand-logos.json").flatMap((r) => Object.values(r.variants).map((v) => v.ref)),
  ...read("brand-icons.json").map((r) => r.file),
])].sort();

const SIDE = 64;
async function shapeOf(file) {
  const { data } = await sharp(join(WEB, "public", file), { density: 300 })
    .resize(SIDE, SIDE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let seen = 0, dark = 0, onWhite = 0;
  for (let p = 0; p < data.length; p += 4) {
    if (data[p + 3] <= 200) continue;
    const light = (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255;
    seen++;
    if (light < 0.25) dark++;
    if (light < 0.92) onWhite++;
  }
  const solid = (x, y) => data[(y * SIDE + x) * 4 + 3] > 200;
  const square = (solid(1, 1) && solid(SIDE - 2, 1) && solid(1, SIDE - 2)) || seen / SIDE ** 2 > 0.9;
  if (!seen || (!square && onWhite / seen < 0.02)) return "blank";
  return square ? "fill" : dark / seen > 0.22 ? "dark" : "plain";
}

const shapes = {};
for (const file of files) shapes[file] = await shapeOf(file);
writeFileSync(join(WEB, "src/data/logo-shapes.json"), JSON.stringify(shapes, null, 0).replaceAll(',"', ',\n"') + "\n");
const count = Object.values(shapes).reduce((all, s) => ({ ...all, [s]: (all[s] ?? 0) + 1 }), {});
console.log(`${files.length} files`, count);
