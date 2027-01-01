import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REGISTRY } from "@/data/registry.generated";
import { REFERENCE_QUALITY, REFERENCE_QUALITY_BY_ID } from "@/data/reference-quality.generated";
import { readReferenceSource } from "../../../scripts/lib/reference-source.mjs";
import { namesIn } from "@/lib/parts";
import { compareReferences, getComponentStates, getDesignMd, getReference, getTokens, sectionsOf, summaryFor } from "./catalog";
import { CATALOG, TOKEN_GROUPS } from "./contracts";
import { mergedSteps, TOKENS_SHORT } from "./lean";
import { MAX_RESPONSE_BYTES, toolResult } from "./response";
import { TEXT_JSON_LIMIT, textOf } from "./text";

it("uses exactly the build-reference-ast hash, never a hash of reserialized v3 markdown", () => {
  const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");
  const corpusHash = sha256(REGISTRY.map(({ id }) => `${id}\0${sha256(readReferenceSource(join(process.cwd(), "references", id)).markdown)}`).join("\n"));
  expect(CATALOG.reference_ast).toBe(corpusHash.slice(0, 12));
  // The newest verification date, not the wall clock, so one catalog always gives one answer.
  expect(CATALOG.generated).toBe(REGISTRY.map((r) => String(r.verified ?? "")).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().at(-1));
});

it.each(["toss", "sixt"])("every emitted %s token value has joined claim evidence", (id) => {
  for (const group of TOKEN_GROUPS) {
    const values = getTokens({ id, groups: [group] }).groups[group] ?? [];
    for (const value of values) {
      expect(value.evidence.status, value.path).toBeUndefined();
      expect(value.evidence.source?.url, value.path).toMatch(/^https?:/);
      expect(value.evidence.surface?.url, value.path).toMatch(/^https?:/);
      expect(value.evidence.method, value.path).toBeTruthy();
      expect(value.evidence.captured, value.path).toBeTruthy();
    }
  }
});

it("leaves the source of each value out of component answers unless asked, and never what changes how a value may be used", () => {
  const strip = (value: unknown): unknown => Array.isArray(value) ? value.map(strip) : value && typeof value === "object"
    ? Object.fromEntries(Object.entries(value).filter(([key, item]) => !(["evidence", "type_evidence"].includes(key) && item && !Array.isArray(item) && item.status !== "unsourced")).map(([key, item]) => [key, strip(item)])) : value;
  let left = 0;
  let whole = 0;
  for (const { id } of REGISTRY) {
    const full = getComponentStates({ id, evidence: true });
    const { evidence_left_out: note, ...lean } = getComponentStates({ id }) as ReturnType<typeof getComponentStates> & { evidence_left_out?: string };
    expect(lean, id).toEqual(strip(full));
    const marks = (data: unknown) => JSON.stringify(data).match(/"status":"unsourced"|"trust":"unverified"|substitute — not the brand face/g)?.length ?? 0;
    expect(marks(lean), id).toBe(marks(full));
    // The note says a source, a method and a date are recorded for what it left out.
    for (const value of [...full.components.flatMap((c) => [...c.rest, ...Object.values(c.states).flat()]), ...Object.values(getTokens({ id, groups: [...TOKEN_GROUPS] }).groups).flat()]) if (value.evidence.status !== "unsourced") expect([value.path, !!value.evidence.source, !!value.evidence.method, !!value.evidence.captured], id).toEqual([value.path, true, true, true]);
    expect(!!note, id).toBe(JSON.stringify(lean) !== JSON.stringify(full));
    if (note) { expect(note).toContain("evidence: true"); left += JSON.stringify(lean).length; whole += JSON.stringify(full).length; }
  }
  expect(left / whole).toBeLessThan(0.35);
});

it("answers a token call without groups in the short form: every value, each with a source that the answer lists, and the same marks", () => {
  const marks = (data: unknown) => JSON.stringify(data).match(/"status":"unsourced"|"trust":"unverified"|substitute — not the brand face/g)?.length ?? 0;
  let short = 0;
  let whole = 0;
  for (const { id } of REGISTRY) {
    const full = getTokens({ id, groups: [...TOKEN_GROUPS] });
    const lean = getTokens({ id }) as ReturnType<typeof getTokens> & { sources: { id: string; url: string }[]; short_form: string; omitted_for_size?: string[] };
    const { groups: fullGroups, ...fullRest } = full;
    const { groups: answered, sources, short_form: note, ...rest } = lean;
    // A file too large for one value a line has its type steps joined (mergedSteps): taken apart again they are the same values.
    const groups = Object.fromEntries(Object.entries(answered).map(([name, values]) => [name, values.flatMap((v) => (name === "typography" && v.value && typeof v.value === "object" && /^typography\.[^.]+$/.test(v.path) ? Object.entries(v.value).map(([key, value]) => ({ ...v, path: `${v.path}.${key}`, value })) : [v]))
      .sort((a, b) => fullGroups[name].findIndex((v) => v.path === a.path) - fullGroups[name].findIndex((v) => v.path === b.path))]));
    expect(rest, id).toEqual(fullRest); // the faces, with each measurement once, and what is absent
    expect(marks(lean), id).toBe(marks(full));
    expect(note).toContain("call get_tokens again with groups");
    const listed = new Map(sources.map((s) => [s.id, s.url]));
    for (const [group, values] of Object.entries(fullGroups)) {
      expect(groups[group].map((v) => [v.path, v.value]), id).toEqual(values.map((v) => [v.path, v.value]));
      values.forEach((value, i) => {
        const said = groups[group][i] as { source?: string; evidence?: unknown };
        if (value.evidence.status === "unsourced") expect([value.path, said.source, said.evidence], id).toEqual([value.path, undefined, value.evidence]);
        else expect([value.path, listed.get(said.source!)], id).toEqual([value.path, (value.evidence.source as { url: string }).url]);
      });
    }
    short += JSON.stringify(lean).length; whole += JSON.stringify(full).length;
  }
  expect(TOKENS_SHORT).toMatch(/a value without one says unsourced, and asking again does not give it a source/);
  expect(short / whole).toBeLessThan(0.5);
});

it("says in the text which groups were left out for size", () => {
  expect(textOf({ omitted_for_size: ["typography"], groups: { colors: "x".repeat(TEXT_JSON_LIMIT) } })).toContain("Not in this answer because of its size: typography. Ask for it by name in groups.");
});

it("counts only evidenced states, omits missing sections and keeps siblings of absent groups", () => {
  const states = getComponentStates({ id: "toss" });
  const button = states.components.find((component) => component.id === "tds-button")!;
  expect(button.states.pressed?.[0].value).toContain("scale(0.96)");
  expect(button.not_measured).toContain("hover");
  expect(button.states).not.toHaveProperty("hover");
  const section = getDesignMd({ id: "skyscanner", sections: ["Colors", "Governance"] });
  expect(section.absent).toContain("sections.Governance");
  expect(section.markdown).toMatch(/^## Colors\n/);
});

it("slices actual headings without cutting at code samples", () => {
  const text = "---\nname: Example\n---\n## Colors\n\n```md\n## Components\n```\n\n## Typography\n\nBody\n";
  const sections = sectionsOf(text);
  expect(sections.map((section) => section.title)).toEqual(["Colors", "Typography"]);
  expect(sections[0].markdown).toBe(text.slice(text.indexOf("## Colors"), text.indexOf("## Typography")));
});

it("matches Korean detail routing and omits invented Hangul names for every reference", () => {
  for (const entry of REGISTRY) {
    const summary = summaryFor(entry.id);
    expect(!!summary.urls.page_ko).toBe(entry.country === "KR" || REFERENCE_QUALITY_BY_ID[entry.id].status === "verified_v2");
    expect(summary.display_name_ko).toBe(/[가-힣ᄀ-ᇿ㄰-㆏]/u.test(entry.displayName) ? entry.displayName : undefined);
  }
});

// Re-verification moves legacy references to verified (mercury did on 2026-11-02), so the legacy example is
// picked from the data: one that still carries preserved prose shadow values and a primary colour.
const LEGACY = REFERENCE_QUALITY.filter((entry) => entry.status === "legacy_snapshot").map((entry) => entry.id).find((id) => {
  const json = JSON.parse(readFileSync(join(process.cwd(), "references", id, "reference.json"), "utf8"));
  const prose: { path: string }[] = json.migration?.prose ?? [];
  return prose.some(({ path }) => path.startsWith("shadow.")) && getTokens({ id, groups: ["colors"] }).groups.colors?.some((v) => v.path === "colors.primary");
})!;

it("compares original values in aligned cells, without scores or fabricated missing values", () => {
  const result = compareReferences({ ids: ["toss", "sixt", LEGACY], aspects: ["colors", "radius", "motion"] });
  const row = result.rows.find((row) => row.path === "colors.primary")!;
  expect(row.values.toss.value).toBe("#3182f6");
  expect(row.values[LEGACY].trust).toBe("unverified");
  expect(row.values).not.toHaveProperty("sixt");
  expect(row.absent).toContain("sixt");
  expect(result.absent).toContain("sixt.colors.primary");
  expect(JSON.stringify(result)).not.toContain('"score"');
});

describe("the short text of a large answer", () => {
  const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;
  const LABEL = "substitute — not the brand face";

  it("compares toss and krds with the substitute labels and the unsourced marks its JSON has", () => {
    const data = compareReferences({ ids: ["toss", "krds"], aspects: ["typography"] });
    expect(Buffer.byteLength(JSON.stringify(data))).toBeGreaterThan(TEXT_JSON_LIMIT);
    const text = textOf(data);
    expect(text).toMatch(/toss=Toss Product Sans[^|\n]* \[IBM Plex Sans, latin: substitute — not the brand face\]/);
    expect(count(text, new RegExp(LABEL, "g"))).toBe(count(JSON.stringify(data), new RegExp(LABEL, "g")));
  });

  it("marks as many values unsourced, and labels as many substitutes, as the JSON does, for every neighbouring pair", () => {
    let unsourced = 0;
    for (const [i, { id }] of REGISTRY.entries()) for (const data of [
      compareReferences({ ids: [id, REGISTRY[(i + 1) % REGISTRY.length].id] }), getComponentStates({ id }), getTokens({ id }),
    ] as Record<string, unknown>[]) {
      const json = JSON.stringify(data);
      const text = textOf(data);
      if (text === json) continue;
      expect(count(text, / \(unsourced\)/g), id).toBe(count(json, /"status":"unsourced"/g));
      expect(count(text, new RegExp(LABEL, "g")), id).toBe(count(json, new RegExp(LABEL, "g")));
      unsourced += count(text, / \(unsourced\)/g);
    }
    expect(unsourced).toBeGreaterThan(1000);
  });
});

it("reports untrusted preserved shadow values without inferring them from prose", () => {
  expect(LEGACY).toBeDefined();
  const data = getTokens({ id: LEGACY, groups: ["shadow"] });
  const original = JSON.parse(readFileSync(join(process.cwd(), "references", LEGACY, "reference.json"), "utf8"));
  expect(data.groups.shadow.map(({ path, value }) => ({ path, value }))).toEqual(original.migration.prose.filter(({ path }: { path: string }) => path.startsWith("shadow.")));
  expect(data.groups.shadow.every((value) => value.trust === "unverified" && value.evidence.status === "unsourced")).toBe(true);
});

describe("256 KB cap", () => {
  it("measures UTF-8 bytes and both JSON representations; never truncates canonical markdown", () => {
    const within = toolResult({ markdown: "x".repeat(100_000) });
    expect(within.isError).not.toBe(true);
    const oversized = toolResult({ markdown: "가".repeat(50_000) });
    expect(oversized.isError).toBe(true);
    expect(oversized.structuredContent).toMatchObject({ error: { code: "response_too_large" }, catalog: CATALOG });
    expect(Buffer.byteLength(JSON.stringify(oversized))).toBeLessThan(MAX_RESPONSE_BYTES);
  });
});

it("names the parts of a screen, and gives one with its inside and every colour and type step it uses", () => {
  const all = getComponentStates({ id: "naver" }), part = getComponentStates({ id: "naver", component: "feed card" });
  expect(all.parts!.map((p) => p.name)).toContain("Feed card");
  expect(all.parts!.every((p) => p.about && !("inside" in p))).toBe(true);
  expect(all.parts_note).toContain("component");
  expect(part.components).toEqual([]);
  expect(part.absent).not.toContain("components.feed card");
  const [{ inside, uses }] = part.parts as { inside: string; uses: { path: string; value: unknown }[] }[];
  expect(getDesignMd({ id: "naver", sections: ["Components"] }).markdown).toContain(inside);
  expect(inside).toMatch(/^- part: .+\n {2}- /);
  // Every name the list uses for a colour or a step comes with its value, so nothing is left to guess.
  expect(uses.map((u) => u.path)).toEqual(expect.arrayContaining(["colors.canvas", "colors.portal-ink", "typography.feed-title.fontSize"]));
  expect(uses.find((u) => u.path === "colors.canvas")!.value).toBe("#ffffff");
  expect(getComponentStates({ id: "kakaobank" })).not.toHaveProperty("parts"); // its site refuses robots, so none was read
  expect(getReference({ id: "naver" }).counts.parts).toBe(all.parts!.length);
  // An app icon has its two colours in round brackets, and nothing else there is a name.
  const names = (list: string) => ["mail", "envelope", "fill", "on", "brand", "canvas", "white", "author", "food"].filter((n) => namesIn(list).has(n));
  expect(names("  - app icon (envelope, fill, brand on canvas): 50px × 49px · corner 12px")).toEqual(["brand", "canvas"]);
  expect(names("  - app icon (mail, regular, white on rgba(0, 0, 0, 0.1)): 50px × 49px")).toEqual(["white"]);
  expect(names('  - text (author): 14px/400 · canvas\n  - picture (photo: food from above, square, by users): full × 390px\n  - text "brand on white": 14px/400')).toEqual(["canvas"]);
  const [{ uses: shortcut }] = getComponentStates({ id: "naver", component: "service shortcut" }).parts as { uses: { path: string }[] }[]; expect(shortcut.map((u) => u.path)).toContain("colors.brand");
});

it("joins a type step into one value, but for what has another source or a stand-in's label", () => {
  const at = (path: string, value: string, more = {}) => ({ path, value, source: "s1", ...more });
  const { groups } = mergedSteps({ groups: { colors: [at("colors.a", "#fff")], typography: [
    at("typography.body.fontSize", "14px"), at("typography.body.lineHeight", "20px"),
    at("typography.head.fontSize", "20px"), at("typography.head.lineHeight", "28px", { source: "s2" }),
    at("typography.lead.fontFamily", "A, B", { substitutes: [{}] }), at("typography.lead.fontSize", "18px"), at("typography.lead.fontWeight", "700"), at("typography.scale", "1.2"),
  ] } });
  expect(groups.colors).toHaveLength(1);
  expect(groups.typography.map((v) => v.path)).toEqual(["typography.body", "typography.head.fontSize", "typography.head.lineHeight", "typography.lead", "typography.lead.fontFamily", "typography.scale"]);
  expect(groups.typography[0]).toEqual({ path: "typography.body", value: { fontSize: "14px", lineHeight: "20px" }, source: "s1" });
});
