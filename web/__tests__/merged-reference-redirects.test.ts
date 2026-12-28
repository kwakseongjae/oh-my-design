import { describe, expect, it } from "vitest";
// The matcher Next itself uses for config redirects, so rule order and patterns are read the way the server reads them.
import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import config from "../next.config";
import { REGISTRY_BY_ID } from "../src/data/registry.generated";
import { MERGED_REFERENCES } from "../src/lib/merged-references";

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

const EXPECTED: Record<string, string> = {
  "/design-systems/tokyo": "/design-systems/tokyo-metropolitan",
  "/ko/design-systems/tokyo": "/ko/design-systems/tokyo-metropolitan",
  "/ja/design-systems/tokyo": "/ja/design-systems/tokyo-metropolitan",
  "/tokyo/design.md": "/tokyo-metropolitan/design.md",
  "/tokyo/brief.md": "/tokyo-metropolitan/brief.md",
  "/r/tokyo": "/r/tokyo-metropolitan",
  "/design-systems/tokyo.md": "/tokyo-metropolitan/design.md",
};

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
    for (const [removed, kept] of Object.entries(MERGED_REFERENCES)) {
      expect(Object.hasOwn(REGISTRY_BY_ID, removed), removed).toBe(false);
      expect(Object.hasOwn(REGISTRY_BY_ID, kept), kept).toBe(true);
    }
  });

  it("308s every URL of tokyo to tokyo-metropolitan in one hop", async () => {
    const rules = await config.redirects!();
    for (const [source, destination] of Object.entries(EXPECTED)) {
      const hit = firstMatch(rules, source);
      expect(hit, source).not.toBeNull();
      expect({ source, destination: hit!.destination, permanent: hit!.permanent }).toEqual({ source, destination, permanent: true });
      // One hop: the destination itself is not redirected again.
      expect(firstMatch(rules, destination.split("#")[0]), destination).toBeNull();
    }
  });

  it("puts the merged .md rule above the generic .md rule that would shadow it", async () => {
    const rules = await config.redirects!();
    const merged = rules.findIndex((rule) => rule.source === "/design-systems/tokyo.md");
    const generic = rules.findIndex((rule) => rule.source === "/design-systems/:id.md");
    expect(merged).toBeGreaterThanOrEqual(0);
    expect(merged).toBeLessThan(generic);
  });

  it("leaves the surviving reference's own URLs alone", async () => {
    const rules = await config.redirects!();
    for (const path of ["/design-systems/tokyo-metropolitan", "/ko/design-systems/tokyo-metropolitan", "/tokyo-metropolitan/design.md", "/r/tokyo-metropolitan"]) {
      expect(firstMatch(rules, path), path).toBeNull();
    }
  });
});
