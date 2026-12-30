import { describe, expect, it } from "vitest";
// The matcher Next itself uses for config redirects, so rule order and patterns are read the way the server reads them.
import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import config from "../next.config";
import { REGISTRY_BY_ID } from "../src/data/registry.generated";
import { compareReferences, briefOf, getReference, searchReferences } from "../src/lib/mcp/catalog";
import { getLogo, searchLogos } from "../src/lib/mcp/logo";
import { MERGED_REFERENCES } from "../src/lib/merged-references";
import { loadReference } from "../src/lib/references/repository.server";
import { GET as evolution } from "../src/app/api/reference-evolution/[id]/route";
import { GET as shareCard } from "../src/app/og/reference/route";
import { NextRequest } from "next/server";
import descriptors from "../src/data/search-descriptors.generated.json";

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
  "/b/en/tokyo": "/b/en/tokyo-metropolitan",
  "/b/ko/tokyo": "/b/ko/tokyo-metropolitan",
  "/design-systems/1111-jobbank": "/design-systems/1111",
  "/ko/design-systems/1111-jobbank": "/ko/design-systems/1111",
  "/ja/design-systems/1111-jobbank": "/ja/design-systems/1111",
  "/1111-jobbank/design.md": "/1111/design.md",
  "/1111-jobbank/brief.md": "/1111/brief.md",
  "/r/1111-jobbank": "/r/1111",
  "/design-systems/1111-jobbank.md": "/1111/design.md",
  "/b/en/1111-jobbank": "/b/en/1111",
  "/b/ko/1111-jobbank": "/b/ko/1111",
};
/** Written out and not read from the table: a pair that falls out of it has to be seen here. */
const PAIRS: [removed: string, kept: string][] = [["tokyo", "tokyo-metropolitan"], ["1111-jobbank", "1111"]];

describe("merged-reference redirects", () => {
  it("next.config.ts mirrors the table in src/lib/merged-references.ts", async () => {
    const rules = await config.redirects!();
    const mirrored = Object.fromEntries(
      rules
        .map((rule) => /^\/r\/([^/:]+)$/.exec(rule.source) && [rule.source.slice(3), rule.destination.slice(3)])
        .filter((pair): pair is string[] => Array.isArray(pair)),
    );
    expect(mirrored).toEqual(MERGED_REFERENCES);
    expect(MERGED_REFERENCES).toEqual(Object.fromEntries(PAIRS));
  });

  it("removes each merged id from the catalog and keeps its survivor", () => {
    for (const [removed, kept] of Object.entries(MERGED_REFERENCES)) {
      expect(Object.hasOwn(REGISTRY_BY_ID, removed), removed).toBe(false);
      expect(Object.hasOwn(REGISTRY_BY_ID, kept), kept).toBe(true);
    }
  });

  it("308s every URL of tokyo to tokyo-metropolitan, and of 1111-jobbank to 1111, in one hop", async () => {
    const rules = await config.redirects!();
    for (const [source, destination] of Object.entries(EXPECTED)) {
      const hit = firstMatch(rules, source);
      expect(hit, source).not.toBeNull();
      expect({ source, destination: hit!.destination, permanent: hit!.permanent }).toEqual({ source, destination, permanent: true });
      // One hop: the destination itself is not redirected again.
      expect(firstMatch(rules, destination.split("#")[0]), destination).toBeNull();
    }
  });

  it.each(["tokyo", "1111-jobbank"])("puts the .md rule of %s above the generic .md rule that would shadow it", async (removed) => {
    const rules = await config.redirects!();
    const merged = rules.findIndex((rule) => rule.source === `/design-systems/${removed}.md`);
    const generic = rules.findIndex((rule) => rule.source === "/design-systems/:id.md");
    expect(merged).toBeGreaterThanOrEqual(0);
    expect(merged).toBeLessThan(generic);
  });

  it("leaves the surviving reference's own URLs alone", async () => {
    const rules = await config.redirects!();
    for (const path of ["/design-systems/tokyo-metropolitan", "/ko/design-systems/tokyo-metropolitan", "/tokyo-metropolitan/design.md", "/r/tokyo-metropolitan", "/b/en/tokyo-metropolitan",
      "/design-systems/1111", "/ko/design-systems/1111", "/1111/design.md", "/1111/brief.md", "/r/1111", "/b/en/1111", "/b/ko/1111"]) {
      expect(firstMatch(rules, path), path).toBeNull();
    }
  });

  it.each(PAIRS)("answers for %s with %s where the id is an argument: MCP, the API and the share card", async (removed, kept) => {
    expect(getReference({ id: removed })).toEqual(getReference({ id: kept }));
    expect(briefOf(removed)).toEqual(briefOf(kept));
    expect(getLogo({ id: removed })).toEqual(getLogo({ id: kept }));
    expect(searchLogos({ names: [removed] }).not_found).toBeUndefined();
    expect(compareReferences({ ids: [removed, "toss"] })).toEqual(compareReferences({ ids: [kept, "toss"] }));
    expect((compareReferences({ ids: [removed, kept] }).references as { id: string }[]).map(({ id }) => id)).toEqual([kept]);
    expect(loadReference(removed)?.entry.id).toBe(kept);
    const card = async (id: string) => { const answer = await shareCard(new NextRequest(`http://localhost/og/reference?id=${id}`)); return Buffer.from(await answer.arrayBuffer()).equals(Buffer.from(await (await shareCard(new NextRequest(`http://localhost/og/reference?id=${kept}`))).arrayBuffer())); };
    expect(await card(removed)).toBe(true);
    // Neither has the artifact; the old id must get the answer the new one gets.
    const artifact = async (id: string) => { const answer = await evolution(new Request("http://localhost/"), { params: Promise.resolve({ id }) }); return [answer.status, await answer.text()]; };
    expect(await artifact(removed)).toEqual(await artifact(kept));
  }, 30_000);

  it("finds 1111 by its old id and by every word the merged reference was found by", () => {
    const { terms } = descriptors.entries["1111-jobbank"];
    expect(terms.zh).toContain("履歷媒合");
    for (const query of ["1111-jobbank", "jobbank", ...Object.values(terms).flat()]) {
      const found = searchReferences({ query, country: ["TW"], limit: 20 }).results as { id: string }[];
      expect(found.map(({ id }) => id), query).toContain("1111");
    }
  });
});
