/**
 * The brand page's own model, for scripts: what a page shows of a reference, what it leaves out and why.
 * scripts/brand-gaps.mjs counts with it over the catalogue. The loaders read from web/, so the process moves there: resolve your own paths first.
 */
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../.."), WEB = resolve(ROOT, "web");

/** Some parts are missing for more than one reason, and each asks for other work. */
const STATE = /^(?:hover|pressed|active|focus|disabled|selected|checked|error)$/;
const WHY = (parseV3) => ({
  lines: ({ type }) => {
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
});

/** A module of the site, for a script: resolved the way the site resolves it. */
async function siteModules() {
  const { createJiti } = await import(pathToFileURL(createRequire(resolve(WEB, "package.json")).resolve("jiti")).href), jiti = createJiti(resolve(WEB, "gaps.mjs"), { alias: { "@": resolve(WEB, "src") }, jsx: true, fsCache: false });
  return (path) => jiti.import(resolve(WEB, path));
}
/** What the sample cards of the front page take from a file: (id, tokens, verification) → its slots, or null for a brand that has no card there. */
export async function landing() {
  const load = await siteModules(), { resolveSlots } = await load("src/lib/landing-a/resolve.ts"), picks = await load("src/lib/landing-a/picks.ts");
  return (id, tokens, verification) => (picks.GEN_UI_IDS.includes(id) ? resolveSlots(tokens, verification, { preferButton: picks.GEN_UI_PREFERRED_BUTTON[id], preferCard: picks.GEN_UI_PREFERRED_CARD[id], preferType: picks.GEN_UI_PREFERRED_TYPE[id] }) : null);
}

export async function pageModel() {
  process.chdir(WEB);
  const load = await siteModules();
  const { REGISTRY } = await load("src/data/registry.generated.ts"), { loadDetail } = await load("src/lib/references/detail-loader.server.ts");
  const { brandPage, partsPresent, PAGE_PARTS } = await load("src/lib/brand-page/page.server.ts");
  const { mainButtonsOf } = await load("src/lib/brief/brief.ts"), { sectionsOf } = await load("src/lib/mcp/catalog.ts");
  const { parseV3 } = await import(pathToFileURL(resolve(WEB, "scripts/lib/design-md-v3.mjs")).href);
  const names = new Map(REGISTRY.map((r) => [r.id, r.name])), reasons = WHY(parseV3);
  /** One reference as its page has it: the model, the parts it leaves out, and why where there is more than one reason. */
  const read = (id) => {
    const detail = loadDetail(id), page = brandPage(detail, names.get(id), "en"), there = partsPresent(page), missing = PAGE_PARTS.filter((p) => !there[p]);
    return { id, name: names.get(id), detail, page, missing, why: Object.fromEntries(Object.entries(reasons).filter(([p]) => missing.includes(p)).map(([p, reason]) => [p, reason(page, detail.designMd)])) };
  };
  const mainButtons = ({ id, detail }) => mainButtonsOf({ id, frontmatter: parseV3(detail.designMd)?.frontmatter ?? {}, sections: sectionsOf(detail.designMd) });
  return { REGISTRY, PAGE_PARTS, read, mainButtons, parseV3 };
}
