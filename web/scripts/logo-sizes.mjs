/**
 * Writes the width and height of every file in src/data/brand-logos.json, read from the SVG itself. Run it after adding a
 * file; src/lib/logo-index.server.test.ts fails when a size is missing or no longer matches.
 *   node scripts/logo-sizes.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { svgSize } from "./lib/svg-size.mjs";

const DATA = new URL("../src/data/brand-logos.json", import.meta.url);
const data = JSON.parse(readFileSync(DATA, "utf8"));
let count = 0;
for (const record of data.records) for (const [name, variant] of Object.entries(record.variants)) {
  const { ref } = variant;
  const size = svgSize(readFileSync(new URL(`../public/${ref}`, import.meta.url), "utf8"));
  if (!size) throw new Error(`${ref}: no size in the file`);
  record.variants[name] = { ref, ...size, ...variant, ...size };
  count++;
}
writeFileSync(DATA, JSON.stringify(data, null, 2) + "\n");
console.log(`${count} files`);
