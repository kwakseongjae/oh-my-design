#!/usr/bin/env node
/**
 * What one brand's page lacks and why, before anything is measured: step 1 of filling a reference
 * (.agents/skills/omd-fill-reference/SKILL.md), and again after it.
 *
 *   node scripts/fill/card.mjs <id…> [--out <folder>]
 *
 * From the page's own model (page-model.mjs) and the main button's rule (web/src/lib/brief/main-button.ts). Writes
 * <folder>/<id>.card.json, and prints at most 3 KB a brand for a model to read.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pageModel, WEB } from "./page-model.mjs";

/** What each missing part waits for: the smallest thing that puts it on the page. */
const NEEDS = {
  "lead colour": "a colour named primary or brand, whose role was seen",
  "body size": "a size named body or base: the one most paragraphs are set in",
  states: "a state of a button or field that can be drawn: bg, fg, border, shadow or opacity",
  parts: "a button or field with fill, label colour, corner and height",
  sizes: "a size with its weight", lines: "fontFamily on the sizes", spacing: "distances", corners: "corner radii", shadows: "a shadow, if the product has one",
};
const LIMIT = 3000;

export function cardOf(model, id) {
  const read = model.read(id), { page, missing, why, detail } = read;
  const fm = model.parseV3(detail.designMd)?.frontmatter ?? {}, evidence = JSON.parse(readFileSync(join(WEB, "references", id, "reference.json"), "utf8")).verification_v2 ?? {};
  const main = model.mainButtons(read).map((b) => ({ id: b.id, fill: b.fill, because: b.because }));
  const components = Object.entries(fm.components ?? {}).filter(([, c]) => c && typeof c === "object").map(([name, c]) => ({
    name, type: c.type, fill: c.backgroundColor, text: c.textColor, corner: c.rounded, height: c.height, states: ["hover", "pressed", "focus", "disabled", "selected"].filter((k) => c[k]) }));
  return {
    id, name: read.name, missing: missing.filter((p) => p !== "screens").map((part) => ({ part, ...(why[part] ? { why: why[part] } : {}), ...(NEEDS[part] ? { needs: NEEDS[part] } : {}) })),
    main, shown: page.parts.map((p) => ({ name: p.sample.name, kind: p.kind, states: p.sample.states.map((s) => s.key) })), told: page.told.map((p) => p.button.name),
    surfaces: (evidence.surfaces ?? []).map(({ id, kind, url, inspected }) => ({ id, kind, url, inspected })),
    names: {
      colors: fm.colors ?? {}, rounded: fm.rounded ?? {}, components,
      typography: Object.fromEntries(Object.entries(fm.typography ?? {}).map(([k, t]) => [k, { size: t.fontSize, weight: t.fontWeight, line: t.lineHeight, face: String(t.fontFamily ?? "").split(",")[0] }])),
    },
  };
}

export function cardText(card) {
  const pairs = (map) => Object.entries(map).map(([k, v]) => `${k} ${v}`).join(", ") || "none";
  const text = [
    `# ${card.name} (${card.id})`,
    `Missing on its page: ${card.missing.map((m) => `${m.part}${m.why ? ` (${m.why})` : ""}${m.needs ? `: needs ${m.needs}` : ""}`).join("; ") || "nothing"}`,
    `Main button: ${card.main.map((b) => `${b.id} ${b.fill} (${b.because})`).join("; ") || "none that the file itself calls the main one"}`,
    `Drawn now, in this order: ${card.shown.map((p) => `${p.name} [${p.kind}]${p.states.length ? ` with ${p.states.join(", ")}` : ""}`).join("; ") || "nothing"}${card.told.length ? `. Told in numbers for want of a value: ${card.told.join(", ")}` : ""}`,
    "Screens measured:", ...card.surfaces.map((s) => `- ${s.id} [${s.kind}] ${s.url.replace(/^https?:\/\//, "").slice(0, 70)} ${s.inspected}`),
    "Published names, to be kept:",
    `- colors: ${pairs(card.names.colors)}`, `- rounded: ${pairs(card.names.rounded)}`,
    `- typography: ${Object.entries(card.names.typography).map(([k, t]) => `${k} ${parseFloat(t.size)}/${t.weight}`).join(", ") || "none"}`,
    `- components: ${card.names.components.map((c) => `${c.name} [${c.type}]`).join(", ") || "none"}`,
  ].join("\n");
  return text.length > LIMIT ? `${text.slice(0, LIMIT - 60)}\n… cut here; the whole card is in the JSON` : text;
}

if (process.argv[1] && import.meta.url.endsWith("/card.mjs") && process.argv[1].endsWith("card.mjs")) {
  const args = process.argv.slice(2), at = args.indexOf("--out"), out = at < 0 ? null : resolve(args[at + 1]);
  const ids = args.filter((a, i) => !a.startsWith("--") && (at < 0 || i !== at + 1));
  if (!ids.length) throw new Error("usage: card.mjs <id…> [--out <folder>]");
  const model = await pageModel();
  if (out) mkdirSync(out, { recursive: true });
  for (const id of ids) {
    const card = cardOf(model, id);
    if (out) writeFileSync(join(out, `${id}.card.json`), JSON.stringify(card, null, 1) + "\n");
    console.log(cardText(card) + "\n");
  }
}
