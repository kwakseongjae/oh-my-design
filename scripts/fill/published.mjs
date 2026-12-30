/**
 * Values a company publishes itself, as things a reading can point at: the rows official.mjs wrote, found by their pointer.
 *
 *   npm:@seed-design/css@3.7.1/vars.css#--seed-color-bg-brand-solid
 *   gh:owner/repository@<commit>/path/tokens.json#color.brand.500
 *   rootage:seed-design.io/rootage@2.1.0/components/action-button.json#/data/definitions/0/…/color
 *
 * A pointer holds the version, so the value can be read again in the same place. What still points at another name after it was
 * followed to its end is no value, and is refused.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export const OFFICIAL = /^(npm|gh|rootage):(.+)$/;
/** { kind, name, version, file, key } and an address a person can open. */
export function partsOf(pointer) {
  const [, kind, rest] = OFFICIAL.exec(pointer) ?? [], cut = rest?.indexOf("#") ?? -1; if (!kind || cut < 0) return null;
  const m = /^(@?[^@]+)@([^/]+)(\/.*)$/.exec(rest.slice(0, cut)); if (!m) return null; const [, name, version, file] = m;
  return { kind, name, version, file, key: rest.slice(cut + 1), url: kind === "npm" ? `https://cdn.jsdelivr.net/npm/${name}@${version}${file}` : kind === "gh" ? `https://github.com/${name}/blob/${version}${file}` : `https://${name}${file}` };
}
/** The published rows of a brand: official.json beside its plan, or among the sources found for it. */
export function publishedOf(home, id) {
  const file = [join(home, "official.json"), join(home, "..", "sources", `${id}.official.json`)].find(existsSync), read = file && statSync(file).mtime.toLocaleDateString("en-CA"), by = new Map();
  for (const ref of file ? JSON.parse(readFileSync(file, "utf8")) : []) for (const row of [...(ref.rows ?? []), ...(ref.parts ?? [])]) by.set(`${row.theme === "dark" ? "dark " : ""}${row.at}`, by.get(`${row.theme === "dark" ? "dark " : ""}${row.at}`) ?? row);
  return { file, read, size: by.size, at(pointer) { const row = by.get(pointer), where = partsOf(pointer.replace(/^dark /, "")); if (!row || !where) return { problem: `${pointer} is not in ${file ? "the published files that were read" : "any published file: official.mjs has not been run for it"}` }; const value = String(row.end ?? row.value).trim(); return /var\(--|^\{|^\$/.test(value) ? { problem: `${pointer} leads to ${value}, which is not a value` } : { value, ...where, read, pointer }; } };
}
/** Hexadecimal in small letters and six digits; everything else as it is written. */
export const plainColour = (v) => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(v); if (!m) return v; const h = m[1].toLowerCase(), six = h.length === 3 ? [...h].map((c) => c + c).join("") : h; return six.length === 8 ? (six.endsWith("ff") ? `#${six.slice(0, 6)}` : `rgba(${[0, 2, 4].map((i) => parseInt(six.slice(i, i + 2), 16)).join(", ")}, ${Math.round((parseInt(six.slice(6), 16) / 255) * 100) / 100})`) : `#${six}`; };
const px = (v) => { const m = /^(-?[\d.]+)(px|rem|em)?$/.exec(v ?? ""); return m ? Math.round(+m[1] * (m[2] === "rem" ? 16 : 1) * 100) / 100 : undefined; };
export { px as pixels };
