/**
 * Prints how many of the catalogue's briefs have each value, and writes 30 samples for a person to read
 * (docs/agent-doors/brief-samples.md): the 10 most installed references and 20 drawn with a fixed seed. Also writes every
 * button a brief calls the main one, with the file's words for it (docs/agent-doors/main-buttons.md).
 *   node --no-warnings --experimental-strip-types scripts/build-brief-samples.ts [--write]
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { REGISTRY } from "../src/data/registry.generated.ts";
import { REFERENCE_QUALITY_BY_ID } from "../src/data/reference-quality.generated.ts";
import { hasKoDetail } from "../src/lib/i18n/ko-detail.ts";
import { BRIEF_LIMIT, BRIEF_PURPOSES, buildBrief, mainButtonsOf, type BriefSource } from "../src/lib/brief/brief.ts";
import { parseV3 } from "./lib/design-md-v3.mjs";
import { sectionsOf } from "../src/lib/mcp/search-data.mjs";
import { refusalSeen } from "../src/lib/refusing-sites.ts";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://oh-my-design.kr";
/** Copy + download + install counters of the live leaderboard on 2026-12-28 (GET /api/leaderboard?event=…&limit=64). */
const MOST_INSTALLED: string[] = JSON.parse(readFileSync(join(web, "scripts/brief-samples.most-installed.json"), "utf8")).ids;
const SEED = 20261228;

function sourceOf(entry: (typeof REGISTRY)[number]): BriefSource {
  const markdown = readFileSync(join(web, "references", entry.id, "DESIGN.md"), "utf8");
  const sidecar = JSON.parse(readFileSync(join(web, "references", entry.id, "reference.json"), "utf8"));
  const quality = REFERENCE_QUALITY_BY_ID[entry.id];
  const page = `${SITE}/design-systems/${entry.id}`, words = join(web, "src/data/brand-parts", `${entry.id}.json`);
  return {
    id: entry.id, country: entry.country, name: entry.name, ...(/\p{Script=Hangul}/u.test(entry.displayName) ? { nameKo: entry.displayName } : {}),
    status: quality.status === "legacy_snapshot" ? "legacy" : quality.status, ...(quality.verifiedAt ? { verifiedAt: quality.verifiedAt } : {}),
    urls: { page, raw: `${SITE}/${entry.id}/design.md`, ...(hasKoDetail(entry.country, quality.status) ? { page_ko: `${SITE}/ko/design-systems/${entry.id}` } : {}) },
    frontmatter: (parseV3(markdown) as { frontmatter: Record<string, unknown> }).frontmatter, sections: sectionsOf(markdown),
    refusedOn: refusalSeen(entry.id) ?? undefined, fromProse: entry.tokens?.source === "prose-derived", substituteMeasurements: sidecar.fonts?.substitutes, readOn: (path) => sidecar.verification_v2?.claims?.[path]?.captured, ...(existsSync(words) ? { words: JSON.parse(readFileSync(words, "utf8")) } : {}),
  };
}
const sources = new Map(REGISTRY.map((entry) => [entry.id, sourceOf(entry)]));
const briefs = [...sources.values()].map((source) => ({ source, brief: buildBrief(source) }));

const ROLES = [["canvas", "Canvas"], ["text", "Text"], ["button_fill", "Main button, fill"], ["button_label", "Main button, label colour"], ["button_height", "Main button, height"], ["button_radius", "Main button, radius"], ["button_weight", "Main button, weight"], ["brand", "Brand colour other than the button's"], ["face", "Face"], ["heading_face", "Separate heading face"], ["face_substitute", "Measured substitute"], ["body_size", "Body size"]] as const;
const has = (role: string) => briefs.filter(({ brief }) => brief.values.some((v) => v.role === role));
const pct = (n: number) => `${n} (${Math.round((n / briefs.length) * 100)}%)`;
const top = new Set(MOST_INSTALLED);
const row = (label: string, list: typeof briefs) => `| ${label} | ${pct(list.length)} | ${list.filter(({ source }) => source.status === "verified_v2").length} | ${list.filter(({ source }) => top.has(source.id)).length} |`;
const CORE = ["canvas", "text", "button_fill", "button_height", "button_radius", "face", "body_size"];
const lengths = briefs.flatMap(({ source }) => (["en", "ko"] as const).flatMap((lang) => [undefined, ...BRIEF_PURPOSES].map((purpose) => buildBrief(source, { lang, for: purpose }).text.length)));
const table = [
  `| Value | Briefs that have it, of ${briefs.length} | Verified references (${briefs.filter(({ source }) => source.status === "verified_v2").length}) | 10 most installed |`, "|---|---:|---:|---:|",
  ...ROLES.map(([role, label]) => row(label, has(role))),
  row("At least one do/don't line", briefs.filter(({ brief }) => !brief.notInBrief.includes("rules"))),
  row("Canvas, text, button fill, height, radius, face and body size all there", briefs.filter(({ brief }) => CORE.every((role) => brief.values.some((v) => v.role === role)))),
  row("None of canvas, text, button", briefs.filter(({ brief }) => !["canvas", "text", "button_fill"].some((role) => brief.values.some((v) => v.role === role)))),
].join("\n");
console.log(table);
console.log(`\nLongest of ${lengths.length} briefs (2 languages, 6 forms): ${Math.max(...lengths)} characters; limit ${BRIEF_LIMIT}.`);

if (process.argv.includes("--write")) {
  let state = SEED; // mulberry32
  const random = () => { state = (state + 0x6d2b79f5) | 0; let x = Math.imul(state ^ (state >>> 15), 1 | state); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const pool = REGISTRY.map(({ id }) => id).filter((id) => !top.has(id));
  const drawn: string[] = [];
  while (drawn.length < 20) drawn.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  const show = (id: string) => `### ${id}\n\n\`\`\`markdown\n${buildBrief(sources.get(id)!).text}\`\`\`\n`;
  const out = [
    "# Brief samples for a human check", "",
    "Generated by `web/scripts/build-brief-samples.ts --write`; do not edit. Check each value against the file its brief links to, above all: is the main button really the main button, and is the text colour the page's text?", "",
    "## Coverage over the catalogue", "", table, "", `Longest brief in any language or purpose: ${Math.max(...lengths)} characters (limit ${BRIEF_LIMIT}).`, "",
    "## 10 most installed", "", "Copies, downloads and install-command copies added up, live leaderboard on 2026-12-28.", "", ...MOST_INSTALLED.map(show),
    `## 20 drawn at random (seed ${SEED})`, "", ...drawn.map(show),
    "## The Korean form and the purposes, for one reference", "", `\`\`\`markdown\n${buildBrief(sources.get("karrot")!, { lang: "ko" }).text}\`\`\`\n`,
    ...BRIEF_PURPOSES.filter((p) => p !== "web").map((purpose) => `\`\`\`markdown\n${buildBrief(sources.get("karrot")!, { for: purpose }).text}\`\`\`\n`),
  ].join("\n");
  writeFileSync(join(web, "../docs/agent-doors/brief-samples.md"), out);

  const chosen = [...sources.values()].map((source) => ({ source, buttons: mainButtonsOf(source) })).filter(({ buttons }) => buttons.length);
  const cell = (text: string, length: number) => { const flat = text.replace(/\s+/g, " ").replace(/\|/g, "/").trim(); return flat.length > length ? `${flat.slice(0, length).trimEnd()}…` : flat; };
  const rows = chosen.flatMap(({ source, buttons }) => buttons.map((b) => {
    const use = String((source.frontmatter.components as Record<string, { use?: unknown }>)[b.id].use ?? "");
    const words = b.because.startsWith("rule: ") ? `Rule: ${cell(b.because.slice(6), 150)} Use: ${cell(use, 90)}` : cell(use, 170);
    return `| ${source.id} | ${b.id} | ${b.fill} | ${b.surface ?? ""} | ${b.because.split(":")[0]} | ${words} |`;
  }));
  writeFileSync(join(web, "../docs/agent-doors/main-buttons.md"), [
    "# Every button a brief calls the main one", "",
    "Generated by `web/scripts/build-brief-samples.ts --write`; do not edit. The rule is `web/src/lib/brief/main-button.ts`.", "",
    `${chosen.length} of ${briefs.length} briefs name a main button; ${chosen.filter(({ buttons }) => buttons.length > 1).length} of them name two, one per surface or one per purpose. The others name none, because the file does not say which it is or disagrees with itself.`, "",
    "Basis: `use` = the button's own description calls it the primary or main action; `name` = it is named primary or main and nothing in the file contradicts that; `rule` = a Do/Don't or prompt line gives the primary action this colour and one button has it. Signing in or up counts only with `use` or with such a line.", "",
    "| Reference | Button | Fill | Surface | Basis | The file's words |", "|---|---|---|---|---|---|", ...rows, "",
  ].join("\n"));
}
