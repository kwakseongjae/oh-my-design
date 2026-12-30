/**
 * A cut of a site as it may be shown: photos and films blurred, and so are the names of the people in it. The part is what is
 * compared, not whose post it was. Logos and icons stay. The cut the sweep keeps is not changed.
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { WEB } from "./page-model.mjs";

/** Places of a part where a person is named. */
export const PERSON = /\b(?:author|writer|seller|person|people|user|member|neighbou?r|sender|host)\b/i;
/** What to cover in a part's tree: [x, y, w, h, is it a word] in its own frame. `words`: texts that name someone. */
export function toCover(tree, words = []) {
  const out = [], names = words.map((w) => w.trim()).filter(Boolean);
  (function walk(n) {
    const [, , w, h] = n.box; if (["photo", "film", "frame"].includes(n.picture) || (n.picture === "small picture" && w / h < 2)) out.push(n.cut ? cross(n.box, n.cut.box) : n.box);
    const said = (n.text?.runs ?? []).map((r) => r[4]).join(" ").trim(); if (said && names.some((name) => said.includes(name) || name.includes(said))) for (const r of n.text.runs) out.push([r[0] - 2, r[1] - 2, r[2] + 4, r[3] + 4, true]);
    n.children?.forEach(walk);
  })(tree);
  const real = out.filter((b) => b[2] > 2 && b[3] > 2); return real.filter((b) => !real.some((a) => a !== b && !a[4] && holds(a, b) && (a[2] * a[3] > b[2] * b[3] || real.indexOf(a) < real.indexOf(b))));
}
const cross = (a, b) => { const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]); return [x, y, Math.min(a[0] + a[2], b[0] + b[2]) - x, Math.min(a[1] + a[3], b[1] + b[3]) - y]; }, holds = (a, b) => b[0] >= a[0] - 1 && b[1] >= a[1] - 1 && b[0] + b[2] <= a[0] + a[2] + 1 && b[1] + b[3] <= a[1] + a[3] + 1;

export async function veil(home, part, to) {
  const sharp = createRequire(join(WEB, "package.json"))("sharp"), sweep = JSON.parse(readFileSync(join(home, "sweep", part.screen, "sweep.json"), "utf8")), { tree } = sweep.parts.find((p) => p.id === part.id), from = readFileSync(join(home, part.cut)), { width, height } = await sharp(from).metadata(), k = width / part.w, layers = [];
  for (const [x, y, w, h, word] of toCover(tree, part.people)) {
    const left = Math.max(0, Math.floor(x * k)), top = Math.max(0, Math.floor(y * k)), box = { left, top, width: Math.min(width, Math.ceil((x + w) * k)) - left, height: Math.min(height, Math.ceil((y + h) * k)) - top }; if (box.width < 2 || box.height < 2) continue;
    // Small first, then large again and blurred: nothing of a face or a word is left to sharpen.
    const few = Math.max(2, Math.round(Math.min(box.width, box.height) / (word ? 2 : h < 80 ? 5 : 16))), small = await sharp(from).extract(box).resize(Math.max(2, Math.round(box.width / few)), Math.max(2, Math.round(box.height / few)), { fit: "fill" }).png().toBuffer();
    layers.push({ input: await sharp(small).resize(box.width, box.height, { fit: "fill", kernel: "cubic" }).blur(Math.max(0.5, few * 0.6)).png().toBuffer(), left, top });
  }
  mkdirSync(dirname(join(home, to)), { recursive: true }); await sharp(from).composite(layers).png().toFile(join(home, to)); return layers.length;
}
