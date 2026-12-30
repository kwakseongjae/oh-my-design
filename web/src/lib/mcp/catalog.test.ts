import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REGISTRY } from "@/data/registry.generated";
import { REFERENCE_QUALITY, REFERENCE_QUALITY_BY_ID } from "@/data/reference-quality.generated";
import { readReferenceSource } from "../../../scripts/lib/reference-source.mjs";
import { compareReferences, getComponentStates, getDesignMd, getTokens, sectionsOf, summaryFor } from "./catalog";
import { CATALOG, TOKEN_GROUPS } from "./contracts";
import { TOKENS_SHORT } from "./lean";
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
    const { groups, sources, short_form: note, ...rest } = lean;
    const { groups: fullGroups, ...fullRest } = full;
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
