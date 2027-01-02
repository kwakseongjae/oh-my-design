/**
 * What the icons and pictures inside a part are. The sweep knows where one is, how large and in which ink; a model says what it
 * shows, by the number of the mark in its part (marks-*.jpg shows "p7.2": part 7, mark 2); this file refuses any other word.
 *
 *   marks: { "1": { "icon": "search" }, "6": { "icon": "keyboard", "filled": true }, "7": { "icon": "ellipsis", "ink": "canvas" }, "2": { "logo": "wordmark" }, "3": { "app": "mail-open" }, "4": { "shows": "food from above", "by": "users" }, "5": { "own": true }, "8": { "none": true } }
 *
 * How it stands in the file: web/src/lib/parts/list.mjs.
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { launchBrowser } from "../../web/scripts/lib/open-browser.mjs";
import { KINDS, LOGOS, MAKERS, marksOf } from "../../web/src/lib/parts/list.mjs";
import { WEB } from "./page-model.mjs";
import { sheet } from "./shots.mjs";

export const shapeOf = (n) => { const [w, h] = n.off ?? n.box.slice(2), r = w / h; return r > 0.9 && r < 1.12 ? (typeof n.corner === "number" && n.corner >= Math.min(w, h) / 2 - 1 ? "round" : "square") : r > 1 ? "wide" : "tall"; };
const kindOf = (n) => ({ film: "film", drawing: "drawing", icon: "drawing" })[n.of] ?? "photo";
/** What a reading says of a mark, as the file keeps it: { mark }, { none } or { problem }. `weigh(name)`: the weight nearest to the measured ink, or a problem; without a name, the ink alone, or whether there is none. */
export function markFor(node, said, weigh) {
  const only = ["icon", "app", "logo", "shows", "own", "none"].filter((k) => said[k]); if (only.length !== 1) return { problem: "say one of icon, app, logo, shows, own or none" };
  if (said.none || said.own) { const found = weigh(null); return found.problem ? found : said.none ? { none: true } : { mark: { own: true, ink: found.ink ?? node.ink } }; }
  if (said.logo) return LOGOS.includes(said.logo) ? { mark: { logo: said.logo, ink: node.ink } } : { problem: `${said.logo} is not a kind of logo` };
  if (said.icon || said.app) { const name = said.icon ?? said.app, found = weigh(name); if (found.problem) return found; if (said.icon) return { mark: { icon: name, weight: found.weight, ink: found.ink ?? node.ink } }; const sign = marksOf({ children: node.children }).find((k) => k.kind === "icon"); const ink = found.ink ?? sign?.ink ?? node.ink, ground = node.fill ?? node.ground ?? "#ffffff"; return ink ? { mark: { app: name, weight: found.weight, ink, ground } } : { problem: `no ink was read for the app icon ${name}` }; }
  const words = (said.shows.en ?? said.shows).trim(), n = words.split(/\s+/).length, kind = said.kind ?? kindOf(node); if (n < 2 || n > 5 || /[(),:·|"#]/.test(words)) return { problem: `"${words}" is not two to five plain words` };
  if (!KINDS.includes(kind)) return { problem: `${kind} is not a kind of picture` }; const shot = /^product shot on #[0-9a-f]{6}$/.test(said.by ?? ""); if (!shot && !MAKERS.includes(said.by)) return { problem: `"${said.by}" does not say who made it` };
  return { mark: { kind, shows: words, shape: shapeOf(node), by: shot ? said.by : `by ${said.by}` } };
}

/** Every mark enlarged, with its number, for whoever names them. list: [{ label, png, w, inside }]. Returns the files written. */
export async function drawMarks(list, to) {
  const sharp = createRequire(join(WEB, "package.json"))("sharp"), cells = [];
  for (const { label, png, w, inside } of list) {
    const from = readFileSync(png), { width, height } = await sharp(from).metadata(), k = width / w;
    for (const [i, n] of marksOf(inside).entries()) { const [x, y, bw, bh] = n.shape && n.kind === "icon" ? n.shape : n.box, m = n.kind === "icon" ? 3 : 0, left = Math.max(0, Math.floor((x - m) * k)), top = Math.max(0, Math.floor((y - m) * k)), box = { left, top, width: Math.min(width, Math.ceil((x + bw + m) * k)) - left, height: Math.min(height, Math.ceil((y + bh + m) * k)) - top }; if (box.width < 3 || box.height < 3) continue; const cut = await sharp(from).extract(box).png().toBuffer(), z = Math.min(150 / box.width, 110 / box.height); cells.push(`<figure><b>${label}.${i + 1}</b><img src="data:image/png;base64,${cut.toString("base64")}" style="width:${box.width * z}px"></figure>`); }
  }
  const browser = await launchBrowser(), page = await browser.newPage({ viewport: { width: 1360, height: 900 } }), files = [], EACH = 64;
  for (let i = 0; i < cells.length; i += EACH) { await page.setContent(`<style>body{margin:12px;background:#cfd5df;display:flex;flex-wrap:wrap;gap:12px;font:600 15px sans-serif}figure{margin:0;width:156px}b{display:block;color:#a00000;margin-bottom:3px}img{display:block}</style>${cells.slice(i, i + EACH).join("")}`); await page.waitForTimeout(150); files.push(`${to}-${files.length + 1}.jpg`); await sheet(page, files.at(-1), { type: "jpeg", quality: 86 }); }
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 4000))]); return files;
}
