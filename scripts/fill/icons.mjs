/**
 * Names for icons, checked against the drawings of Lucide (web/scripts/lib/lucide.mjs).
 *
 * A model names an icon by its look. The script holds the drawing of that name against the cut: how far the two shapes overlap
 * tells whether the name can be right at all, and how much of its square the ink covers tells the weight.
 */
import { createRequire } from "node:module";
import { join } from "node:path";
import { calledNow, lucide } from "../../web/scripts/lib/lucide.mjs";
import { iconSvg } from "../../web/src/lib/parts/drawing.mjs";
import { WEIGHTS } from "../../web/src/lib/parts/list.mjs";
import { WEB } from "./page-model.mjs";

const SIDE = 48, sharp = createRequire(join(WEB, "package.json"))("sharp");

/** Ink as numbers from 0 to 1 on a square, cut to what is drawn; with the box it was cut from. */
function fitted(ink, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (ink[y * w + x] > 0.35) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 < 0) return null;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.max(bw, bh) / SIDE, ox = (SIDE - bw / k) / 2, oy = (SIDE - bh / k) / 2, out = new Float32Array(SIDE * SIDE);
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) { const sx = Math.floor(x0 + (x + 0.5 - ox) * k), sy = Math.floor(y0 + (y + 0.5 - oy) * k); if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1) out[y * SIDE + x] = ink[sy * w + sx]; }
  return { out, box: [x0 / w, y0 / h, bw / w, bh / h], cover: out.reduce((n, v) => n + v, 0) / (SIDE * SIDE) };
}
const drawn = new Map();
/** One drawing of the set as ink, or null when the set has no such name. */
export async function drawing(name, weight) {
  const key = `${name}/${weight}`, icon = drawn.has(key) ? null : await lucide(name); if (!drawn.has(key) && !icon) return null;
  if (icon) { const { data, info } = await sharp(Buffer.from(iconSvg(icon, weight, "m", "").replace("<svg", `<svg width="${SIDE * 4}" height="${SIDE * 4}"`).replaceAll("currentColor", "#000"))).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), ink = new Float32Array(info.width * info.height); for (let i = 0; i < ink.length; i++) ink[i] = data[i * 4 + 3] / 255; drawn.set(key, fitted(ink, info.width, info.height)); }
  return drawn.get(key);
}
/** The colour most of these points have, told from others in steps of 16: an outline or a soft edge does not mix into it. */
export function mostSeen(points) { const bins = new Map(); for (const p of points) { const key = p.map((v) => v >> 4).join(); (bins.get(key) ?? bins.set(key, []).get(key)).push(p); } const most = [...bins.values()].sort((a, b) => b.length - a.length)[0]; return "#" + [0, 1, 2].map((c) => most.map((p) => p[c]).sort((a, b) => a - b)[most.length >> 1].toString(16).padStart(2, "0")).join(""); }
/** An icon cut from a picture as ink: how far each point is from the ground around it; and the colour it is seen in. */
export async function inkOf(png, [left, top, width, height]) {
  const cut = sharp(png).extract({ left, top, width, height }).removeAlpha(), read = async (from) => { const { data, info: { width: w, height: h } } = await from.raw().toBuffer({ resolveWithObject: true }); return { w, h, points: Array.from({ length: w * h }, (_, i) => [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]) }; }, small = await read(cut.clone()), { w, h, points } = await read(cut.clone().resize({ width: Math.max(width, 96), kernel: "cubic" }));
  const rim = []; for (let x = 0; x < w; x += 3) rim.push(points[x], points[(h - 1) * w + x]); for (let y = 0; y < h; y += 3) rim.push(points[y * w], points[y * w + w - 1]);
  const ground = [0, 1, 2].map((c) => rim.map((p) => p[c]).sort((a, b) => a - b)[rim.length >> 1]), far = (p) => Math.hypot(...p.map((v, c) => v - ground[c])), away = points.map(far), most = away.reduce((a, b) => Math.max(a, b), 0); if (most < 18) return null;
  const drawn = fitted(Float32Array.from(away, (v) => Math.min(1, v / (most * 0.85))), w, h), strong = small.points.filter((p) => far(p) > most * 0.5);
  return drawn && { ...drawn, colour: strong.length ? mostSeen(strong) : null, has: (hex) => { const want = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return small.points.filter((p) => p.every((v, c) => Math.abs(v - want[c]) <= 6)).length >= 6; } };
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

/** The weight of a named icon nearest to the ink of a cut, and its colour: { weight, score, ink } or { problem }. `filled`, when a reader has said so, settles that much; `colour` is one the reader saw, and the cut has to have it. */
export async function weigh(name, ink, { filled, colour } = {}) {
  if (!(await lucide(name))) { const now = calledNow(name); return { problem: now ? `${name} is called ${now} now` : `${name} is not an icon of the set` }; } if (!ink) return { problem: `the cut of ${name} shows no ink` };
  const tried = []; if (colour && !ink.has(colour)) return { problem: `the cut of ${name} has nothing in ${colour}` };
  for (const weight of WEIGHTS) { if (filled !== undefined && filled !== (weight === "fill")) continue; const d = await drawing(name, weight); if (d) tried.push({ weight, score: alike(ink, d), off: Math.abs(d.cover - ink.cover) }); }
  const best = tried.sort((a, b) => b.score - b.off - (a.score - a.off))[0]; return best && best.score >= 0.45 ? { weight: best.weight, score: Math.round(best.score * 100) / 100, ink: colour ?? ink.colour } : { problem: `${name} does not look like the cut (${Math.round((best?.score ?? 0) * 100)}% of the ink lies on it); try another name, or "own"` };
}
