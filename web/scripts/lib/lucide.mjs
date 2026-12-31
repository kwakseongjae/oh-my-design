/**
 * The drawings of Lucide (lucide-react, ISC, already a dependency) as this repository uses them: each shape of an icon with
 * what it does when the icon is filled, and the square the whole drawing takes. drawing.mjs puts ink on them.
 */
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), "../.."), DIR = join(WEB, "node_modules/lucide-react/dist/esm/icons"), sharp = createRequire(join(WEB, "package.json"))("sharp");
const LIST = /const __iconNode = (\[[\s\S]*?\n?\]);\n/;
const sourceOf = (name) => { const file = join(DIR, `${name}.js`); return /^[a-z0-9-]+$/.test(name) && existsSync(file) ? readFileSync(file, "utf8") : null; };

/** The names that have a drawing of their own; an older name for one of them is not among them. */
export const lucideNames = () => readdirSync(DIR).filter((f) => f.endsWith(".js") && LIST.test(readFileSync(join(DIR, f), "utf8"))).map((f) => f.slice(0, -3));
/** What an older name is called now, or null. */
export const calledNow = (name) => /from '\.\/([a-z0-9-]+)\.js'/.exec(sourceOf(name) ?? "")?.[1] ?? null;

/** Whether every line of a path comes back to where it began. */
export function comesBack(d) {
  let at = 0, x = 0, y = 0, from = [0, 0], open = false, whole = true, command = "";
  const skip = () => { while (/[\s,]/.test(d[at] ?? "")) at++; }, number = () => { skip(); const m = /^-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/i.exec(d.slice(at)); at += m[0].length; return +m[0]; }, flag = () => { skip(); return +d[at++]; }, shut = () => { if (open && Math.hypot(x - from[0], y - from[1]) > 0.05) whole = false; open = false; };
  for (skip(); at < d.length; skip()) {
    if (/[a-z]/i.test(d[at])) command = d[at++]; const far = command === command.toLowerCase(), c = command.toLowerCase(), move = (nx, ny) => { x = far ? x + nx : nx; y = far ? y + ny : ny; };
    if (c === "z") { [x, y] = from; open = false; continue; }
    if (c === "m") { shut(); move(number(), number()); from = [x, y]; command = far ? "l" : "L"; continue; }
    if (!open) { open = true; from = [x, y]; }
    if (c === "h") { const n = number(); x = far ? x + n : n; } else if (c === "v") { const n = number(); y = far ? y + n : n; }
    else if (c === "a") { number(); number(); number(); flag(); flag(); move(number(), number()); }
    else { for (let i = { c: 4, s: 2, q: 2, t: 0, l: 0 }[c]; i > 0; i--) number(); move(number(), number()); }
  }
  shut(); return whole;
}

const GRID = 24, FINE = 40;
/** Where a drawing lies on the 24 by 24 square, to a quarter of a point: [x, y, width, height] of its lines, without their thickness. */
async function placeOf(svg) {
  const { data, info } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GRID} ${GRID}" width="${GRID * FINE}" height="${GRID * FINE}" fill="none" stroke="#000" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = info.width, y0 = info.height, x1 = 0, y1 = 0; for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 127) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  const quarter = (v) => Math.round(v * 4) / 4, [a, b, c, e] = [quarter(x0 / FINE + 0.5), quarter(y0 / FINE + 0.5), quarter(x1 / FINE - 0.5), quarter(y1 / FINE - 0.5)]; return [a, b, c - a, e - b];
}

const kept = new Map();
/**
 * One icon: { box, shapes: [{ svg, as }] }. `as` is what a shape does in the filled weight: "solid" is filled; "cut" is a line and
 * "hole" a shape on a solid one, and both are left open in it; "line" stays a line. Null when the set has no such drawing.
 */
export async function lucide(name) {
  if (kept.has(name)) return kept.get(name); const list = LIST.exec(sourceOf(name) ?? "")?.[1]; if (!list) return null;
  // The list is written as JavaScript: names without quotes, and commas after the last one.
  const nodes = JSON.parse(list.replace(/([{,]\s*)([a-zA-Z][\w-]*): (?=")/g, '$1"$2": ').replace(/,(\s*[\]}])/g, "$1")), shapes = [];
  for (const [tag, attributes] of nodes) { const svg = `<${tag}${Object.entries(attributes).filter(([k]) => k !== "key").map(([k, v]) => ` ${k}="${v}"`).join("")}/>`, box = await placeOf(svg); shapes.push({ svg, box, closed: box[2] > 0 && box[3] > 0 && (tag === "path" ? comesBack(attributes.d) : ["circle", "ellipse", "rect", "polygon"].includes(tag)) }); } // a dot is a line of no length
  const lies = (a, b) => a !== b && a.box[0] >= b.box[0] - 0.3 && a.box[1] >= b.box[1] - 0.3 && a.box[0] + a.box[2] <= b.box[0] + b.box[2] + 0.3 && a.box[1] + a.box[3] <= b.box[1] + b.box[3] + 0.3;
  const icon = { box: await placeOf(shapes.map((s) => s.svg).join("")), shapes: shapes.map((s) => ({ svg: s.svg, as: shapes.some((o) => o.closed && lies(s, o) && !(s.closed && lies(o, s))) ? (s.closed ? "hole" : "cut") : s.closed ? "solid" : "line" })) };
  kept.set(name, icon); return icon;
}
