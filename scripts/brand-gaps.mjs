#!/usr/bin/env node
/**
 * What each reference's page does not have, most used first: the order in which to fill them.
 *
 *   node scripts/brand-gaps.mjs --out docs/research/<folder>/gaps.md [--order <ids.json>] [--save-order <ids.json>]
 *
 * It asks the page's own model (web/src/lib/brand-page/page.server.ts, partsPresent), so a part counts as missing exactly
 * when the page leaves it out. The order is the one the live list shows (its cards run from the most taken); --order reads
 * a saved one instead, which is needed once that page groups by field, and --save-order keeps the one just read.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), ".."), WEB = resolve(ROOT, "web");
const LIVE = "https://oh-my-design.kr/design-systems";
const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : resolve(process.argv[i + 1]); };
const out = arg("--out"), orderFile = arg("--order"), saveOrder = arg("--save-order");
if (!out) throw new Error("--out <file.md> is needed");

async function liveOrder() {
  const res = await fetch(LIVE);
  if (!res.ok) throw new Error(`${LIVE}: ${res.status}`);
  return { source: `${LIVE}, in the order the page lists them`, read: new Date().toISOString().slice(0, 10), ids: [...new Set([...(await res.text()).matchAll(/href="\/design-systems\/([a-z0-9._-]+)"/g)].map((m) => m[1]))] };
}
const order = orderFile ? JSON.parse(readFileSync(orderFile, "utf8")) : await liveOrder();

process.chdir(WEB); // the loaders read from the site's own folder
const { createJiti } = await import(pathToFileURL(createRequire(resolve(WEB, "package.json")).resolve("jiti")).href);
const jiti = createJiti(resolve(WEB, "gaps.mjs"), { alias: { "@": resolve(WEB, "src") }, jsx: true, fsCache: false });
const load = (path) => jiti.import(resolve(WEB, path));
const { REGISTRY } = await load("src/data/registry.generated.ts"), { loadDetail } = await load("src/lib/references/detail-loader.server.ts");
const { brandPage, partsPresent, PAGE_PARTS } = await load("src/lib/brand-page/page.server.ts"), { parseV3 } = await import(pathToFileURL(resolve(WEB, "scripts/lib/design-md-v3.mjs")).href);
const known = new Set(REGISTRY.map((r) => r.id)), ranked = order.ids.filter((id) => known.has(id));
const unranked = [...known].filter((id) => !ranked.includes(id)).sort();
if (ranked.length < known.size / 2) throw new Error(`only ${ranked.length} of ${known.size} references are in the order: is the live page still a list?`);
if (saveOrder) writeFileSync(saveOrder, JSON.stringify({ source: order.source, read: order.read, ids: ranked }, null, 1) + "\n");

/** Two parts are missing for more than one reason, and each asks for other work. */
const STATE = /^(?:hover|pressed|active|focus|disabled|selected|checked|error)$/;
const WHY = {
  lines: (page) => {
    const { type } = page;
    if (!type?.rows.length) return "no sizes";
    if (!type.lead) return "no face";
    if (!type.rows.some((r) => r.weight)) return "no weight";
    return [type.lead, ...type.others].some((f) => f.live) ? "sizes do not name their face" : "no stand-in";
  },
  states: (_, md) => {
    if (!md.startsWith("---")) return "none";
    const parts = Object.values(parseV3(md).frontmatter.components ?? {}).filter((c) => c && typeof c === "object");
    return parts.some((c) => Object.keys(c).some((k) => STATE.test(k))) ? "in words only" : "none";
  },
};

const names = new Map(REGISTRY.map((r) => [r.id, r.name]));
const rows = [...ranked, ...unranked].map((id, i) => {
  const detail = loadDetail(id), page = brandPage(detail, names.get(id), "en"), there = partsPresent(page), missing = PAGE_PARTS.filter((p) => !there[p]);
  return { rank: i < ranked.length ? i + 1 : null, id, name: names.get(id), page, missing, why: Object.fromEntries(Object.entries(WHY).filter(([p]) => missing.includes(p)).map(([p, reason]) => [p, reason(page, detail.designMd)])) };
});
const lacking = (list, part) => list.filter((r) => r.missing.includes(part)).length;
const first = rows.slice(0, 100), withScreens = rows.filter((r) => !r.missing.includes("screens")).map((r) => r.id);
// Nothing is drawn from a file whose values were written from prose: one piece of work, not eleven.
const PROSE = new Set(REGISTRY.filter((r) => r.tokens?.source === "prose-derived").map((r) => r.id));
const said = (r) => PROSE.has(r.id) ? ["every value (written from prose)", ...r.missing.filter((p) => ["mark", "about", "logo files"].includes(p))] : r.missing.filter((p) => p !== "screens" && p !== "shadows").map((p) => (r.why[p] ? `${p} (${r.why[p]})` : p));
const because = (part) => [...new Set(rows.map((r) => r.why[part]).filter(Boolean))].map((why) => [why, (list) => list.filter((r) => r.why[part] === why).length]).sort((a, b) => b[1](rows) - a[1](rows));
const whole = (list) => list.filter((r) => !said(r).length).length;
const cell = (n) => n || "·";

const md = `# What each brand page does not have

Written by \`scripts/brand-gaps.mjs\` from the page's own model. Do not edit by hand: fill the reference and run it again.
Order: ${order.source}, read ${order.read}. A part is missing exactly when the page leaves it out.

- **about**: our own reading of the design (\`web/src/data/brand-notes/<id>.json\`), the four points with it.
- **every value (written from prose)**: the values in the file were worked out from its prose and not recorded one by one, so the page shows none of them. Only the mark, the logo files and the file itself are there. **These come first: measure the site.** ${first.filter((r) => PROSE.has(r.id)).length} are in the first 100: ${first.filter((r) => PROSE.has(r.id)).map((r) => r.id).join(", ")}.
- **a named face**: the file says only "System" or nothing.
- **lines**: no line of text is set in the brand's face or in a labelled stand-in. Why, in brackets. *Sizes do not name their face*: the file records several faces and its sizes do not say which, so the page does not guess; write \`fontFamily\` on the sizes. *No stand-in*: the face does not load here and nothing was measured in its place. *No weight*: a size without a weight is not drawn.
- **states**: no button or field changes when pointed at or pressed. *In words only*: the file describes it in a sentence that is not a value; measure it again as one. *None*: nothing is recorded.
- **alternatives**: a face that people cannot use has no measured stand-in. Where every face is free or comes with the device none is owed, and none is counted.
- **shadows**: many products use none, and a file seldom says so, so a missing one may be right. It has its own column and does not count against a page.
- **screens**: only ${withScreens.length} have them (${withScreens.join(", ")}), so they are left out of the rows.

| Part | Missing in the first 100 | Missing in all ${rows.length} |
|---|---:|---:|
${PAGE_PARTS.flatMap((p) => [`| ${p} | ${lacking(first, p)} | ${lacking(rows, p)} |`, ...(WHY[p] ? because(p).map(([why, count]) => `| – ${why} | ${count(first)} | ${count(rows)} |`) : [])]).join("\n")}
| **every value (written from prose)** | ${first.filter((r) => PROSE.has(r.id)).length} | ${PROSE.size} |
| **nothing missing** (screens and shadows aside) | ${whole(first)} | ${whole(rows)} |

The numbers in the rows are how many the page shows: of ten colours, six sizes, four parts.

${rows.filter((r) => r.missing.includes("mark")).length} pages have no mark in the hero. The first sixty, most used first: ${rows.filter((r) => r.missing.includes("mark")).slice(0, 60).map((r) => `${r.id} (${r.rank ?? "–"})`).join(", ")}.

| # | Reference | Colours | Sizes | Parts | Shadows | Missing |
|---:|---|---:|---:|---:|---:|---|
${rows.map((r) => `| ${r.rank ?? "–"} | ${r.name.replace(/\|/g, "/")} (\`${r.id}\`) | ${cell(r.page.strip.length)} | ${cell(r.page.type?.rows.length)} | ${cell(r.page.parts.length)} | ${cell(r.page.shape?.shadows.length)} | ${said(r).join(", ") || "nothing"} |`).join("\n")}
`;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, md);
console.log(`${rows.length} references, ${ranked.length} in the order; nothing missing in ${whole(first)} of the first 100 and ${whole(rows)} of all`);
