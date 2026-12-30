/**
 * The icons and pictures inside a part, and what they are. The sweep knows where one is, how large and in which ink; a model says
 * what it shows; this file holds the words both sides use, and refuses any other.
 *
 *   marks: { "1": { "icon": "magnifying-glass" }, "2": { "logo": "wordmark" }, "3": { "app": "envelope" }, "4": { "shows": "food from above", "by": "users" }, "5": { "own": true } }
 *
 * in a reading, by the number of the mark inside its part (marks-*.jpg shows "p7.2": part 7, mark 2). In the file:
 *
 *   icon (magnifying-glass, regular)   app icon (envelope, fill, brand on canvas)   logo (wordmark)   picture (photo: food from above, square, by users)
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { launchBrowser } from "../../web/scripts/lib/open-browser.mjs";
import { WEB } from "./page-model.mjs";

export const WEIGHTS = ["thin", "light", "regular", "bold", "fill", "duotone"], LOGOS = ["wordmark", "symbol", "combined"], SHAPES = ["square", "wide", "tall", "round"], KINDS = ["photo", "film", "drawing", "logo"], MAKERS = ["users", "the company", "the press", "advertisers"];

/** Every icon and picture of a part in reading order; what repeats stands once. What lies inside an app icon is that icon. */
export function marksOf(inside) { const out = []; (function walk(n) { if (n.kind === "icon" || n.kind === "picture") out.push(n); n.children?.forEach(walk); n.over?.forEach(walk); })(inside); return out; }
export const shapeOf = (n) => { const [w, h] = n.off ?? n.box.slice(2), r = w / h; return r > 0.9 && r < 1.12 ? (typeof n.corner === "number" && n.corner >= Math.min(w, h) / 2 - 1 ? "round" : "square") : r > 1 ? "wide" : "tall"; };
const kindOf = (n) => ({ film: "film", drawing: "drawing", icon: "drawing" })[n.of] ?? "photo";
/** What a reading says of a mark, as the file keeps it: { mark }, { problem }, or { later } when an icon's name could not be checked yet. `weigh(name)`: the weight nearest to the measured ink, or a problem. */
export function markFor(node, said, weigh) {
  const only = ["icon", "app", "logo", "shows", "own"].filter((k) => said[k]); if (only.length !== 1) return { problem: "say one of icon, app, logo, shows or own" };
  if (said.own) return { mark: { own: true } };
  if (said.logo) return LOGOS.includes(said.logo) ? { mark: { logo: said.logo, ink: node.ink } } : { problem: `${said.logo} is not a kind of logo` };
  if (said.icon || said.app) { const name = said.icon ?? said.app, found = weigh(name); if (found.problem || found.later) return found; if (said.icon) return { mark: { icon: name, weight: found.weight, ink: node.ink } }; const sign = marksOf({ children: node.children }).find((k) => k.kind === "icon"); const ink = sign?.ink ?? node.ink, ground = node.fill ?? node.ground ?? "#ffffff"; return ink ? { mark: { app: name, weight: found.weight, ink, ground } } : { problem: `no ink was read for the app icon ${name}` }; }
  const words = said.shows.trim(), n = words.split(/\s+/).length, kind = said.kind ?? kindOf(node); if (n < 2 || n > 5 || /[(),:·|"]/.test(words)) return { problem: `"${words}" is not two to five plain words` };
  if (!KINDS.includes(kind)) return { problem: `${kind} is not a kind of picture` }; const shot = /^product shot on #[0-9a-f]{6}$/.test(said.by ?? ""); if (!shot && !MAKERS.includes(said.by)) return { problem: `"${said.by}" does not say who made it` };
  return { mark: { kind, shows: words, shape: shapeOf(node), by: shot ? said.by : `by ${said.by}` } };
}

/** The bracket of a line, and back. */
export function sayMark(m, color = (v) => v) { return m.own ? ["icon", "own shape"] : m.icon ? ["icon", `${m.icon}, ${m.weight}`] : m.app ? ["app icon", `${m.app}, ${m.weight}, ${color(m.ink)} on ${color(m.ground)}`] : m.logo ? ["logo", m.logo] : ["picture", `${m.kind}: ${m.shows}, ${m.shape}, ${m.by}`]; }
const NAME = "[a-z0-9]+(?:-[a-z0-9]+)*", W = WEIGHTS.join("|");
export function readMark(kind, what) {
  let m; if (kind === "logo") return LOGOS.includes(what) ? { logo: what } : null;
  if (kind === "icon") return what === "own shape" ? { own: true } : (m = new RegExp(`^(${NAME}), (${W})$`).exec(what)) ? { icon: m[1], weight: m[2] } : null;
  if (kind === "app icon") return (m = new RegExp(`^(${NAME}), (${W}), (.+) on (.+)$`).exec(what)) ? { app: m[1], weight: m[2], ink: m[3], ground: m[4] } : null;
  return (m = new RegExp(`^(${KINDS.join("|")}): ([^,]+), (${SHAPES.join("|")}), (by (?:${MAKERS.join("|")})|product shot on #[0-9a-f]{6})$`).exec(what)) ? { kind: m[1], shows: m[2], shape: m[3], by: m[4] } : null;
}

/** Every mark enlarged, with its number, for whoever names them. list: [{ label, png, w, inside }]. Returns the files written. */
export async function drawMarks(list, to) {
  const sharp = createRequire(join(WEB, "package.json"))("sharp"), cells = [];
  for (const { label, png, w, inside } of list) {
    const from = readFileSync(png), { width, height } = await sharp(from).metadata(), k = width / w;
    for (const [i, n] of marksOf(inside).entries()) { const [x, y, bw, bh] = n.shape && n.kind === "icon" ? n.shape : n.box, m = n.kind === "icon" ? 3 : 0, left = Math.max(0, Math.floor((x - m) * k)), top = Math.max(0, Math.floor((y - m) * k)), box = { left, top, width: Math.min(width, Math.ceil((x + bw + m) * k)) - left, height: Math.min(height, Math.ceil((y + bh + m) * k)) - top }; if (box.width < 3 || box.height < 3) continue; const cut = await sharp(from).extract(box).png().toBuffer(), z = Math.min(150 / box.width, 110 / box.height); cells.push(`<figure><b>${label}.${i + 1}</b><img src="data:image/png;base64,${cut.toString("base64")}" style="width:${box.width * z}px"></figure>`); }
  }
  const browser = await launchBrowser(), page = await browser.newPage({ viewport: { width: 1360, height: 900 } }), files = [], EACH = 64;
  for (let i = 0; i < cells.length; i += EACH) { await page.setContent(`<style>body{margin:12px;background:#cfd5df;display:flex;flex-wrap:wrap;gap:12px;font:600 15px sans-serif}figure{margin:0;width:156px}b{display:block;color:#a00000;margin-bottom:3px}img{display:block}</style>${cells.slice(i, i + EACH).join("")}`); await page.waitForTimeout(150); files.push(`${to}-${files.length + 1}.jpg`); await page.screenshot({ path: files.at(-1), type: "jpeg", quality: 86, fullPage: true }); }
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 4000))]); return files;
}
