#!/usr/bin/env node
/**
 * Makes a picture of ours that was made on white (src/data/stock.json, "plain") clear around its shape, in place. White is taken
 * out by how white it is, so soft shadows stay soft; what is darker, or pale with a colour of its own, stays whole. One that is
 * clear already is left. With --whole, white inside the shape stays too (a light on a screen): for one that has no hole in it.
 *
 *   node scripts/cut-stock.mjs [--whole] <name>…
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const STOCK = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "public/stock");
const whole = process.argv.includes("--whole");
for (const name of process.argv.slice(2).filter((a) => a !== "--whole")) {
  const file = join(STOCK, `${name}.webp`), before = readFileSync(file);
  if ((await sharp(before).metadata()).hasAlpha) { console.log(`${name}: clear already`); continue; }
  const { data, info: { width, height } } = await sharp(before).removeAlpha().raw().toBuffer({ resolveWithObject: true }), out = Buffer.alloc(width * height * 4);
  // The ground is a touch off white: how much is read along the top and the sides.
  const gain = [0, 1, 2].map((k) => {
    const edge = []; for (let x = 0; x < width; x += 3) for (const y of [1, 3]) edge.push(data[(y * width + x) * 3 + k]); for (let y = 0; y < height * 0.8; y += 3) for (const x of [1, width - 2]) edge.push(data[(y * width + x) * 3 + k]);
    return Math.max(1.06, Math.min(1.12, 257 / edge.sort((a, b) => a - b)[Math.floor(edge.length * 0.05)]));
  });
  const at = (i) => { const c = [0, 1, 2].map((k) => Math.min(255, data[i * 3 + k] * gain[k])), white = Math.min(...c), tint = Math.max(0, Math.min(1, (Math.max(...c) - white - 6) / 10)); return { c, white, t: Math.max(0, Math.min(1, (white - 170) / 65)) * (1 - tint) }; };
  // What is reached from the edge without crossing the shape lies outside it.
  const outside = new Uint8Array(width * height).fill(whole ? 0 : 1), next = []; if (whole) for (let i = 0; i < width * height; i++) if (i < width || i >= width * (height - 1) || i % width === 0 || i % width === width - 1) next.push(i);
  while (next.length) { const i = next.pop(); if (outside[i] || !at(i).t) continue; outside[i] = 1; const x = i % width; if (x) next.push(i - 1); if (x < width - 1) next.push(i + 1); if (i >= width) next.push(i - width); if (i < width * (height - 1)) next.push(i + width); }
  for (let i = 0; i < width * height; i++) {
    const { c, white, t: pale } = at(i), t = outside[i] ? pale : 0, alpha = 1 - (t * t * (3 - 2 * t) * white) / 255;
    for (let k = 0; k < 3; k++) out[i * 4 + k] = alpha <= 0 ? 0 : Math.max(0, Math.min(255, Math.round((c[k] - 255 * (1 - alpha)) / alpha)));
    out[i * 4 + 3] = Math.round(alpha * 255);
  }
  writeFileSync(file, await sharp(out, { raw: { width, height, channels: 4 } }).webp({ quality: 80, alphaQuality: 95, effort: 6 }).toBuffer()); console.log(`${name}: cut out`);
}
