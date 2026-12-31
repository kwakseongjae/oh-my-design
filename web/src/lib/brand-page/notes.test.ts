import { describe, expect, it } from "vitest";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { placeOf, placesIn, say, type BrandNotes } from "./notes";
import { brandNotes, notedIds } from "./notes.server";
import { noteSourceOf } from "./page.server";

/** A value written out drifts the day the file changes; it has to be a place in braces. */
const WRITTEN_OUT = /#[0-9a-f]{3,8}\b|\d+(?:\.\d+)?\s?(?:px|rem|em|%|pt|dp)(?![a-z])/i;
const said = (n: BrandNotes) => [n.line, n.lede, ...n.body, ...n.points.flatMap((p) => [p.title, p.text]), n.ask].filter((s) => s !== undefined);

describe("the notes on brands", () => {
  it.each(notedIds())("%s: every place is in its file, both languages say it, and no value is written out", (id) => {
    expect(REGISTRY_BY_ID[id], "a reference of that id").toBeDefined();
    const notes = brandNotes(id)!, source = noteSourceOf(loadDetail(id)!);
    expect([notes.body.length, notes.points.length]).toEqual([2, 4]);
    for (const on of placesIn(notes)) expect(placeOf(on, source), on).not.toBeNull();
    for (const text of said(notes)) {
      for (const locale of ["en", "ko"] as const) {
        expect(text[locale]?.trim(), JSON.stringify(text)).toBeTruthy();
        expect(text[locale], text[locale]).not.toMatch(WRITTEN_OUT);
        expect(say(text[locale], source)).not.toMatch(/[{}]|undefined|null/);
      }
      expect(text.ko, text.ko).toMatch(/[가-힣]/);
      expect(text.en, text.en).not.toMatch(/[가-힣]/);
    }
    for (const [name, use] of Object.entries(notes.uses ?? {})) { expect(placeOf(`components.${name}`, source), name).not.toBeNull(); expect(use, name).toMatch(/[가-힣]/); expect(use, name).not.toMatch(WRITTEN_OUT); }
  });
});

describe("a place in the file", () => {
  const source = noteSourceOf(loadDetail("apple")!);

  it("is read as what it is", () => {
    expect(placeOf("colors.primary", source)).toEqual({ kind: "color", hex: "#0071e3" });
    expect(placeOf("typography.body.fontSize", source)).toEqual({ kind: "value", text: "17px", of: "fontSize" });
    expect(placeOf("typography", source)).toEqual({ kind: "range", from: "10px", to: "56px" });
    expect(placeOf("spacing", source)).toEqual({ kind: "range", from: "8px", to: "21px" });
    expect(placeOf("typography#", source)).toEqual({ kind: "value", text: "46" });
    expect(placeOf("components.marketing-primary", source)).toMatchObject({ kind: "part", sample: { name: "marketing-primary" } });
    expect(placeOf("fonts.roles", source)).toMatchObject({ kind: "names", names: expect.arrayContaining(["SF Pro Display", "SF Pro Text", "SF Mono"]) });
    expect(placeOf("## Elevation & Depth", source)).toEqual({ kind: "section" });
  });

  it("is nothing when the file does not have it", () => {
    for (const on of ["colors.nope", "typography.body.nope", "components.nope", "fonts.roles.nope", "fonts", "shadow", "shadow.card", "## Nope", "nope", "colors"]) expect(placeOf(on, source), on).toBeNull();
    expect(() => say("{colors.nope}", source)).toThrow(/nothing to print/);
    // Values written from prose carry no note.
    expect(placeOf("colors.primary", noteSourceOf(loadDetail("discord")!))).toBeNull();
  });
});
