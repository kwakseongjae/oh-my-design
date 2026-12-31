#!/usr/bin/env node
/**
 * The icons that the references name in their lists of parts, as drawings the page can put ink on without the library:
 * src/data/part-icons.generated.json. A name without a drawing stops it.
 *
 *   node scripts/build-part-icons.mjs [--check]
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fromLines, marksOf } from "../src/lib/parts/list.mjs";
import { lucide } from "./lib/lucide.mjs";

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), ".."), OUT = join(WEB, "src/data/part-icons.generated.json"), names = new Map();
for (const id of readdirSync(join(WEB, "references")).sort()) {
  const file = join(WEB, "references", id, "DESIGN.md"); if (!existsSync(file)) continue;
  for (const [list] of readFileSync(file, "utf8").matchAll(/^- part:.*(?:\n[ \t]+- .*)*/gm)) for (const { mark } of marksOf(fromLines(list.split("\n")).root)) if (mark?.icon ?? mark?.app) names.set(mark.icon ?? mark.app, id);
}
// And those we draw where a page has a sign of its own.
const words = join(WEB, "src/data/brand-parts"); for (const file of readdirSync(words).filter((f) => f.endsWith(".json")).sort()) for (const one of Object.values(JSON.parse(readFileSync(join(words, file), "utf8")).ours ?? {}).flatMap(Object.values)) for (const name of [one.icon ?? []].flat()) names.set(name, file);
const icons = {}; for (const name of [...names.keys()].sort()) { const icon = await lucide(name); if (!icon) throw new Error(`${names.get(name)} names the icon ${name}, which Lucide does not have`); icons[name] = icon; }
const text = `${JSON.stringify({ note: "Written by scripts/build-part-icons.mjs from the names in web/references and web/src/data/brand-parts. Lucide, ISC License, Copyright (c) 2026 Lucide Icons and Contributors; some icons derive from Feather, MIT License, Copyright (c) 2013-present Cole Bemis.", icons }, null, 1)}\n`;
if (process.argv.includes("--check")) { if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== text) { console.error("part-icons.generated.json is not what the references name; run node scripts/build-part-icons.mjs"); process.exit(1); } console.log(`part icons: ${names.size}, as the references name them`); }
else { writeFileSync(OUT, text); console.log(`part icons: ${names.size}`); }
