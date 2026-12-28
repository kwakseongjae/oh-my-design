import { describe, expect, it } from "vitest";
import { REGISTRY } from "@/data/registry.generated";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { NOTHING_RECORDED } from "./recorded";
import { recordedOf } from "./recorded.server";

const model = (id: string) => recordedOf(loadDetail(id)!);

describe("what the brand page may draw, from a reference's own tokens", () => {
  it("pixiv: primary first and large, groups in the author's order, all eleven type roles, no stand-in face", () => {
    const m = model("pixiv");
    expect(m.colors?.lead).toEqual({ name: "primary", hex: "#0096fa" });
    expect(m.colors?.groups.map((g) => g.key)).toEqual(["brand", "surface", "status", "other"]);
    expect(m.colors?.groups[0].swatches.map((s) => s.name)).toEqual(["primary-hover", "primary-ui-hover", "primary-pressed", "primary-faded"]);
    // extractTokens() capped the scale at ten and dropped caption-s; this keeps it.
    expect(m.scale).toHaveLength(11);
    expect(m.scale.at(-1)).toMatchObject({ name: "caption-s", size: 12 });
    // `lineHeight: 40` on a 32px role is 40px, not 40×.
    expect(m.scale[0]).toMatchObject({ name: "heading-xxxl", size: 32, weight: 700, lineHeight: { css: "40px" } });
    // Noto Sans CJK JP is not a face the browser can load here: metadata, no specimen, no licence guess.
    expect(m.fonts).toEqual([{ role: "sans", family: "Noto Sans CJK JP", name: "Noto Sans CJK JP" }]);
    expect(m.scale.every((s) => !s.specimen)).toBe(true);
    // The recorded focus is a bare colour, which could be a ring, a border or a fill: it is not drawn.
    const primary = m.components.find((c) => c.name === "button-primary")!;
    expect(primary.states).toEqual([
      { key: "hover", paint: { fill: "#0090f0" } },
      { key: "pressed", paint: { fill: "#007ed2" } },
    ]);
  });

  it("toss: every recorded type role (26, not 6) and eight hue ramps in numeric order", () => {
    const m = model("toss");
    expect(m.scale).toHaveLength(26);
    expect(m.scale.filter((s) => s.weight === undefined)).toHaveLength(20);
    expect(m.colors?.lead?.hex).toBe("#3182f6");
    expect(m.colors?.ramps.map((r) => r.hue)).toEqual(["grey", "blue", "red", "orange", "yellow", "green", "teal", "purple"]);
    for (const r of m.colors!.ramps) expect(r.steps.map((s) => s.step)).toEqual(["50", "100", "200", "300", "400", "500", "600", "700", "800", "900"]);
    // Toss Product Sans is brand-proprietary: named, never set in its recorded fallbacks.
    expect(m.fonts.map((f) => [f.family, Boolean(f.live)])).toEqual([["Toss Product Sans", false]]);
    expect(m.scale.every((s) => !s.specimen)).toBe(true);
    // A geometric press and a focus ring recipe are prose: they stay in the file, undrawn.
    expect(m.components.find((c) => c.name === "tds-button")!.states).toEqual([]);
  });

  it("11st: the brand colour leads by its key; Noto Sans KR loads, but with three faces a role naming none gets no specimen", () => {
    const m = model("11st");
    expect(m.colors?.lead?.name).toBe("brand-red");
    expect(m.fonts.map((f) => [f.family, Boolean(f.live)])).toEqual([
      ["Noto Sans KR", true],
      ["Lato New", false],
      ["11StreetGothic", false],
    ]);
    expect(m.scale.every((s) => !s.specimen)).toBe(true);
    expect(m.stylesheets.some((h) => decodeURIComponent(h).includes("family=Noto Sans KR"))).toBe(true);
  });

  it("line: the brand face loads under the name Google Fonts gives it, and the page is told which", () => {
    const face = model("line").fonts.find((f) => f.family === "LINESeed")!;
    expect(face.live).toMatch(/^"LINE Seed JP"/);
    expect(face.license).toBe("OFL");
  });

  it("stripe: records no face, so the column names none", () => {
    const m = model("stripe");
    expect(m.fonts).toEqual([]);
    expect(m.colors?.lead?.name).toBe("accent");
    expect(m.scale.map((s) => s.name)).toEqual(["heading", "body", "control"]);
  });

  it("shows nothing for a reference whose tokens were written from prose", () => {
    for (const r of REGISTRY.filter((x) => x.tokens?.source === "prose-derived")) {
      expect(model(r.id), r.id).toEqual(NOTHING_RECORDED);
    }
    expect(model("discord")).toEqual(NOTHING_RECORDED);
  });

  it("never shows a colour or a size the reference does not record", () => {
    for (const { id } of REGISTRY) {
      const detail = loadDetail(id)!;
      const md = detail.designMd.toLowerCase();
      const m = recordedOf(detail);
      const hexes = [m.colors?.lead, ...(m.colors?.groups.flatMap((g) => g.swatches) ?? []), ...(m.colors?.ramps.flatMap((r) => r.steps) ?? [])]
        .filter(Boolean)
        .map((s) => s!.hex.toLowerCase());
      for (const hex of hexes) expect(md, `${id} ${hex}`).toContain(hex);
      // md is lowercased above, so the key is too (samsunghospital's `cardLabel`).
      for (const t of m.scale) expect(md, `${id} type ${t.name}`).toContain(`${t.name.toLowerCase()}:`);
    }
  });
});
