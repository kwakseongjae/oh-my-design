/**
 * Values a company publishes itself, as things a reading can point at: the rows official.mjs wrote, found by their pointer.
 *
 *   npm:@seed-design/css@3.7.1/vars.css#--seed-color-bg-brand-solid
 *   gh:owner/repository@<commit>/path/tokens.json#color.brand.500
 *   rootage:seed-design.io/rootage@2.1.0/components/action-button.json#/data/definitions/0/…/color
 *
 * One pointer can stand for a value in the light theme, in the dark one and under a selector of its own. It means the first; the
 * dark one is asked for by "dark " in front, and a value that only holds under a selector is refused. So is one that its file
 * gives twice and differently, for a narrow window or for less motion: nothing in the pointer says which is meant.
 *
 * A pointer holds the version, so the value can be read again in the same place. What still points at another name after it was
 * followed to its end is no value, and is refused.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { dayOf } from "./day.mjs";

export const OFFICIAL = /^(?:dark )?(npm|gh|rootage):(.+)$/;
/** { kind, name, version, file, key } and an address a person can open. */
export function partsOf(pointer) {
  const [, kind, rest] = OFFICIAL.exec(pointer) ?? [], cut = rest?.indexOf("#") ?? -1; if (!kind || cut < 0) return null;
  const m = /^(@?[^@]+)@([^/]+)(\/.*)$/.exec(rest.slice(0, cut)); if (!m) return null; const [, name, version, file] = m;
  return { kind, name, version, file, key: rest.slice(cut + 1), url: kind === "npm" ? `https://cdn.jsdelivr.net/npm/${name}@${version}${file}` : kind === "gh" ? `https://github.com/${name}/blob/${version}${file}` : `https://${name}${file}` };
}
/** The published rows of a brand: official.json beside its plan, or among the sources found for it. */
export function publishedOf(home, id) {
  const file = [join(home, "official.json"), join(home, "..", "sources", `${id}.official.json`)].find(existsSync), day = file && dayOf(statSync(file).mtime) /* a file from before it said so itself */, by = new Map(), scoped = new Map();
  for (const ref of file ? JSON.parse(readFileSync(file, "utf8")) : []) for (const row of [...(ref.rows ?? []), ...(ref.parts ?? [])]) { const theme = row.theme ?? ""; if (theme && theme !== "dark") { scoped.set(row.at, theme); continue; } const key = `${theme && "dark "}${row.at}`; const had = by.get(key), value = String(row.end ?? row.value).trim(); if (had) had.values.add(value); else by.set(key, { row, read: ref.read ?? day, values: new Set([value]) }); }
  return { file, size: by.size, at(pointer) {
    const { row, read, values } = by.get(pointer) ?? {}, where = partsOf(pointer); if (!where) return { problem: `${pointer} is not a pointer into a published file` }; if (!row) return { problem: scoped.has(pointer) ? `${pointer} holds only under ${scoped.get(pointer)}` : `${pointer} is not in ${file ? "the published files that were read" : "any published file: official.mjs has not been run for it"}` };
    if (values.size > 1) return { problem: `${pointer} has more than one value in its file: ${[...values].slice(0, 3).join(" / ")}` };
    const value = String(row.end ?? row.value).trim(); return /var\(--|^\{|^\$/.test(value) ? { problem: `${pointer} leads to ${value}, which is not a value` } : { value, ...where, read, pointer };
  } };
}
const WEIGHT_NAMES = { thin: 100, hairline: 100, extralight: 200, ultralight: 200, light: 300, normal: 400, regular: 400, medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, ultrabold: 800, black: 900, heavy: 900 };
/** A weight as a number, also when it is published by its name (CSS Fonts, "Common weight name mapping"); NaN for a name that has none. */
export const weightOf = (value) => WEIGHT_NAMES[String(value).toLowerCase().replace(/[\s_-]+/g, "")] ?? Number(value);
/** One spelling for a value written in two ways: ".5" and "0.50", "#FFF" and "#ffffff", with or without spaces. */
const spelt = (v) => String(v).trim().toLowerCase().replace(/\s+/g, " ").replace(/\s*([(),/*])\s*/g, "$1").replace(/(\d*\.\d+)/g, (n) => String(Math.round(+n * 1e4) / 1e4)).replace(/(^|[^\w.])([\d.]+)s(?!\w)/g, (_, a, n) => `${a}${Math.round(+n * 1000)}ms`).replace(/#([0-9a-f]{3,4})(?![0-9a-f])/g, (_, h) => "#" + [...h].map((c) => c + c).join("")).replace(/(#[0-9a-f]{6})ff(?![0-9a-f])/g, "$1");
/** Does a page run on the published system? Its custom properties beside the published ones of the same name: { shared, differ: [{ name, page, published }] }. */
export function agreement(home, id, vars = {}) {
  const { file } = publishedOf(home, id), by = new Map(); if (!file) return null;
  // A name that several files publish is there with everything they say; a page differs when it has none of it.
  for (const ref of JSON.parse(readFileSync(file, "utf8"))) for (const row of ref.rows ?? []) if (row.name.startsWith("--") && !row.theme) by.set(row.name, [...(by.get(row.name) ?? []), row]);
  const shared = Object.keys(vars).filter((name) => by.has(name)), differ = shared.map((name) => { const rows = by.get(name), said = rows.flatMap((r) => [r.value, r.end]).filter((v) => v !== undefined); return { name, page: vars[name], published: rows.length > 1 ? [...new Set(said)] : said, open: rows.some((r) => /var\(/.test(r.end ?? r.value)) }; }).filter((d) => !d.open && !d.published.some((v) => spelt(v) === spelt(d.page))).map(({ open: _, ...d }) => d);
  return shared.length ? { shared: shared.length, differ } : null;
}
/** Hexadecimal in small letters and six digits; everything else as it is written. */
const alpha = (n) => { const two = Math.round((n / 255) * 100) / 100; return Math.round(two * 255) === n ? two : Math.round((n / 255) * 1000) / 1000; }; // as a browser writes it, so that a published value and a read one compare
export const plainColour = (v) => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(v); if (!m) return v; const h = m[1].toLowerCase(), six = h.length === 3 ? [...h].map((c) => c + c).join("") : h; return six.length === 8 ? (six.endsWith("ff") ? `#${six.slice(0, 6)}` : `rgba(${[0, 2, 4].map((i) => parseInt(six.slice(i, i + 2), 16)).join(", ")}, ${alpha(parseInt(six.slice(6), 16))})`) : `#${six}`; };
const px = (v) => { const m = /^(-?[\d.]+)(px|rem|em)?$/.exec(v ?? ""); return m ? Math.round(+m[1] * (m[2] === "rem" ? 16 : 1) * 100) / 100 : undefined; };
export { px as pixels };
