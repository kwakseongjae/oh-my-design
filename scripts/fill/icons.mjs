/**
 * Names for icons, checked against a set of drawings: Phosphor (@phosphor-icons/core, MIT), one folder for each weight.
 *
 * A model names an icon by its look. The script holds the name against the set, and then the drawing against the cut: how much of
 * its square the ink covers tells the weight, and how far the two shapes overlap tells whether the name can be right at all.
 */
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { WEIGHTS } from "./marks.mjs";
import { WEB } from "./page-model.mjs";

export const SET = [process.env.OMD_ICONS, join(WEB, "node_modules/@phosphor-icons/core/assets")].filter(Boolean).find((d) => existsSync(d)) ?? null;
const SIDE = 48, sharp = createRequire(join(WEB, "package.json"))("sharp"), fileOf = (set, name, weight) => join(set, weight, weight === "regular" ? `${name}.svg` : `${name}-${weight}.svg`);
export const namesIn = (set) => new Set(readdirSync(join(set, "regular")).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)));

/** Ink as numbers from 0 to 1 on a square, cut to what is drawn; with the box it was cut from. */
function fitted(ink, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ink[y * w + x] > 0.35) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 < 0) return null;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.max(bw, bh) / SIDE, ox = (SIDE - bw / k) / 2, oy = (SIDE - bh / k) / 2, out = new Float32Array(SIDE * SIDE);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { const sx = Math.floor(x0 + (x + 0.5 - ox) * k), sy = Math.floor(y0 + (y + 0.5 - oy) * k); if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) out[y * SIDE + x] = ink[sy * w + sx]; }
  return { out, box: [x0 / w, y0 / h, bw / w, bh / h], cover: out.reduce((n, v) => n + v, 0) / (SIDE * SIDE) };
}
const drawn = new Map();
/** One drawing of the set as ink. */
export async function drawing(set, name, weight) { const file = fileOf(set, name, weight); if (!drawn.has(file)) { const { data, info } = await sharp(readFileSync(file), { density: 96 }).resize(SIDE * 4, SIDE * 4, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const ink = new Float32Array(info.width * info.height); for (let i = 0; i < ink.length; i++) ink[i] = data[i * 4 + 3] / 255; drawn.set(file, fitted(ink, info.width, info.height)); } return drawn.get(file); }
/** An icon cut from a picture as ink: how far each point is from the ground around it. */
export async function inkOf(png, [left, top, width, height]) {
  const { data, info } = await sharp(png).extract({ left, top, width, height }).resize({ width: Math.max(width, 96), kernel: "cubic" }).removeAlpha().raw().toBuffer({ resolveWithObject: true }), { width: w, height: h } = info, at = (x, y) => [0, 1, 2].map((c) => data[(y * w + x) * 3 + c]), rim = []; for (let x = 0; x < w; x += 3) rim.push(at(x, 0), at(x, h - 1)); for (let y = 0; y < h; y += 3) rim.push(at(0, y), at(w - 1, y));
  const ground = [0, 1, 2].map((c) => rim.map((p) => p[c]).sort((a, b) => a - b)[rim.length >> 1]), far = (p) => Math.hypot(...p.map((v, c) => v - ground[c])), ink = new Float32Array(w * h); let most = 0; for (let i = 0; i < ink.length; i++) { ink[i] = far([data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]); most = Math.max(most, ink[i]); } if (most < 18) return null;
  for (let i = 0; i < ink.length; i++) ink[i] = Math.min(1, ink[i] / (most * 0.85)); return fitted(ink, w, h);
}
/** How far two inks lie on each other, 0 to 1, with a point's play in every direction: two hands draw one thing a little differently. */
export function alike(a, b) {
  const near = (m) => { const o = new Float32Array(m.length); for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { let v = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const px = x + dx, py = y + dy; if (px >= 0 && py >= 0 && px < SIDE && py < SIDE) v = Math.max(v, m[py * SIDE + px]); } o[y * SIDE + x] = v; } return o; }, na = near(a.out), nb = near(b.out); let hit = 0, all = 0;
  for (let i = 0; i < na.length; i++) { hit += Math.min(a.out[i], nb[i]) + Math.min(b.out[i], na[i]); all += a.out[i] + b.out[i]; } return all ? hit / all : 0;
}
/** A drawing in 64 steps of ink, enough to tell a heart from a speech bubble: 8 × 8, each 0 to f. Null where there is no ink. */
export async function sketch(png, box) { const ink = await inkOf(png, box).catch(() => null); if (!ink) return null; let s = ""; const K = SIDE / 8; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { let v = 0; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) v += ink.out[(y * K + j) * SIDE + x * K + i]; s += Math.min(15, Math.round((v / (K * K)) * 15)).toString(16); } return s; }
/** Gives every icon in a part's tree its sketch, from the part's own cut. */
export async function sketchAll(tree, png, scale) {
  const { width, height } = await sharp(png).metadata(); await (async function walk(n) { if (n.picture === "icon") { const [x, y, w, h] = n.shape ?? n.box, left = Math.max(0, Math.floor((x - 1.5) * scale)), top = Math.max(0, Math.floor((y - 1.5) * scale)), box = [left, top, Math.min(width - left, Math.ceil((w + 3) * scale)), Math.min(height - top, Math.ceil((h + 3) * scale))]; if (box[2] > 4 && box[3] > 4) { const s = await sketch(png, box); if (s) n.sketch = s; } } for (const k of n.children ?? []) await walk(k); })(tree);
}

/** The weight of a named icon nearest to the ink of a cut: { weight, score } or { problem }. { later }: no set here to hold the name against, so it is not used. */
export async function weigh(set, name, ink) {
  if (!set) return { later: true }; if (!namesIn(set).has(name)) return { problem: `${name} is not an icon of the set` }; if (!ink) return { problem: `the cut of ${name} shows no ink` };
  const tried = []; for (const weight of WEIGHTS) if (existsSync(fileOf(set, name, weight))) { const d = await drawing(set, name, weight); if (d) tried.push({ weight, score: alike(ink, d), off: Math.abs(d.cover - ink.cover) }); }
  const best = tried.sort((a, b) => b.score - b.off - (a.score - a.off))[0]; return best && best.score >= 0.45 ? { weight: best.weight, score: Math.round(best.score * 100) / 100 } : { problem: `${name} does not look like the cut (${Math.round((best?.score ?? 0) * 100)}% of the ink lies on it); try another name, or "own"` };
}
/** The paths of a drawing and the part of its square that holds ink, to draw it as large as it was measured. */
export async function svgOf(set, name, weight) { const text = readFileSync(fileOf(set, name, weight), "utf8"), [, , w, h] = /viewBox="([^"]+)"/.exec(text)[1].split(/\s+/).map(Number), d = await drawing(set, name, weight), [x, y, bw, bh] = d.box; return { inner: text.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, ""), view: [x * w, y * h, bw * w, bh * h].map((v) => Math.round(v * 100) / 100).join(" ") }; }
