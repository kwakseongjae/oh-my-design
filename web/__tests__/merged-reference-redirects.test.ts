import { describe, expect, it } from "vitest";
// The matcher Next itself uses for config redirects, so rule order and patterns are read the way the server reads them.
import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import config from "../next.config";
import { REGISTRY_BY_ID } from "../src/data/registry.generated";
import { briefOf, getReference } from "../src/lib/mcp/catalog";
import { MERGED_REFERENCES } from "../src/lib/merged-references";
import { loadReference } from "../src/lib/references/repository.server";

/**
 * A reference removed as a duplicate (src/lib/merged-references.ts) must keep
 * every URL it ever had: each one 308s to the surviving reference in one hop,
 * and no earlier rule shadows it.
 */
type Rule = { source: string; destination: string; permanent?: boolean };

function firstMatch(rules: Rule[], pathname: string) {
  for (const rule of rules) {
    const params = getPathMatch(rule.source, { strict: true, removeUnnamedParams: true })(pathname);
    if (!params) continue;
    const destination = Object.entries(params).reduce((dest: string, [name, value]) => dest.replace(`:${name}`, String(value)), rule.destination);
    return { rule, destination, permanent: rule.permanent === true };
  }
  return null;
}

/** Every address a reference has, as a removed id and as the one that stayed. */
const addressesOf = (removed: string, kept: string): Record<string, string> => ({
  [`/design-systems/${removed}`]: `/design-systems/${kept}`,
  [`/ko/design-systems/${removed}`]: `/ko/design-systems/${kept}`,
  [`/ja/design-systems/${removed}`]: `/ja/design-systems/${kept}`,
  [`/${removed}/design.md`]: `/${kept}/design.md`,
  [`/${removed}/brief.md`]: `/${kept}/brief.md`,
  [`/r/${removed}`]: `/r/${kept}`,
  [`/design-systems/${removed}.md`]: `/${kept}/design.md`,
});
const MERGED = Object.entries(MERGED_REFERENCES);

describe("merged-reference redirects", () => {
  it("next.config.ts mirrors the table in src/lib/merged-references.ts", async () => {
    const rules = await config.redirects!();
    const mirrored = Object.fromEntries(
      rules
        .map((rule) => /^\/r\/([^/:]+)$/.exec(rule.source) && [rule.source.slice(3), rule.destination.slice(3)])
        .filter((pair): pair is string[] => Array.isArray(pair)),
    );
    expect(mirrored).toEqual(MERGED_REFERENCES);
  });

  it("removes each merged id from the catalog and keeps its survivor", () => {
    for (const [removed, kept] of MERGED) {
      expect(Object.hasOwn(REGISTRY_BY_ID, removed), removed).toBe(false);
      expect(Object.hasOwn(REGISTRY_BY_ID, kept), kept).toBe(true);
    }
  });

  it.each(MERGED)("answers for %s with %s where the id is an argument: MCP, the API and the share card", (removed, kept) => {
    expect(getReference({ id: removed })).toEqual(getReference({ id: kept }));
    expect(briefOf(removed)).toEqual(briefOf(kept));
    expect(loadReference(removed)?.entry.id).toBe(kept);
  });

  it.each(MERGED)("308s every URL of %s to %s in one hop", async (removed, kept) => {
    const rules = await config.redirects!();
    for (const [source, destination] of Object.entries(addressesOf(removed, kept))) {
      const hit = firstMatch(rules, source);
      expect(hit, source).not.toBeNull();
      expect({ source, destination: hit!.destination, permanent: hit!.permanent }).toEqual({ source, destination, permanent: true });
      // One hop: the destination itself is not redirected again.
      expect(firstMatch(rules, destination.split("#")[0]), destination).toBeNull();
    }
  });

  it.each(MERGED)("puts the .md rule of %s above the generic .md rule that would shadow it", async (removed) => {
    const rules = await config.redirects!();
    const merged = rules.findIndex((rule) => rule.source === `/design-systems/${removed}.md`);
    const generic = rules.findIndex((rule) => rule.source === "/design-systems/:id.md");
    expect(merged).toBeGreaterThanOrEqual(0);
    expect(merged).toBeLessThan(generic);
  });

  it.each(MERGED)("of %s leaves the URLs of %s alone", async (_, kept) => {
    const rules = await config.redirects!();
    for (const path of [`/design-systems/${kept}`, `/ko/design-systems/${kept}`, `/${kept}/design.md`, `/${kept}/brief.md`, `/r/${kept}`]) {
      expect(firstMatch(rules, path), path).toBeNull();
    }
  });
});
