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

  it("toss: every recorded type role (49, not 6) and eight hue ramps in numeric order", () => {
    const m = model("toss");
    expect(m.scale).toHaveLength(49);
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
    expect(m.fonts[0].live).toEqual({ css: '"Noto Sans KR"', needs: ["Noto Sans KR"] });
  });

  it("line: the brand face loads under the name Google Fonts gives it, and the page is told which", () => {
    const face = model("line").fonts.find((f) => f.family === "LINESeed")!;
    expect(face.live).toEqual({ css: '"LINE Seed JP"', needs: ["LINE Seed JP"] });
    expect(face.license).toBe("OFL");
  });

  it("stripe: records no face and no main colour, so the page names neither; its accent is an accent", () => {
    const m = model("stripe");
    expect(m.fonts).toEqual([]);
    expect(m.colors?.lead).toBeNull();
    expect(m.colors?.groups[0].swatches.map((s) => s.name)).toContain("accent");
    expect(m.scale.map((s) => s.name)).toEqual(["heading", "body", "control"]);
  });

  it("puts a face we load ourselves behind one that only some devices have, and says which", () => {
    const step = (id: string, locale: "en" | "ko", name: string) => recordedOf(loadDetail(id)!, locale).scale.find((s) => s.name === name)!.specimen!;
    const karrot = recordedOf(loadDetail("karrot")!, "ko").scale.find((s) => s.specimen?.device)!.specimen!;
    expect(karrot).toMatchObject({ lang: "ko", needs: ["Pretendard Variable"], device: { name: "Apple SD Gothic Neo", on: "apple", instead: "Pretendard" } });
    expect(karrot.css).toBe('-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard Variable"');
    expect(step("apple", "ko", "section")).toMatchObject({ lang: "en", needs: ["DM Sans"], device: { name: "SF Pro Display", instead: "DM Sans" } });
    // Nothing falls through to an interface face the page does not name, but where the file itself says "the system's".
    for (const { id } of REGISTRY) for (const s of recordedOf(loadDetail(id)!).scale) if (s.specimen && /system-ui|sans-serif/.test(s.specimen.css)) expect(s.face, id).toMatch(/^(?:system|ui-|sans-serif|serif|monospace)/i);
  });

  it("draws a resting background only from the value recorded for it, whole", () => {
    // Its gradient stands in a sentence about the hero behind it, and two colours in its pressed state.
    expect(model("gaudiolab").components.find((c) => c.name === "button-outline")?.fill).toBeUndefined();
    expect(model("payhere").components.find((c) => c.name === "floating-cta")!.fill).toBe("linear-gradient(290.64deg, #163bd8 6.63%, #3da7ff 107.33%)");
    expect(model("pairs").components.find((c) => c.name === "button-signup")!.fill).toBe("linear-gradient(90deg, #70dfab, #3bd6cb, #20cfe3)");
    for (const { id } of REGISTRY) for (const c of model(id).components) if (/gradient/.test(c.fill ?? "")) expect(loadDetail(id)!.designMd, `${id} ${c.name}`).toContain(c.fill!);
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

  it("enforces the reviewed state rules on the real catalog references", () => {
    const comp = (id: string, name: string) => model(id).components.find((c) => c.name === name)!;
    // Unread recorded press stays marked unread so hover never leaks into press.
    for (const [id, name] of [["hncb", "rates-more"], ["idus", "button-primary"], ["nec", "purpose"], ["railway", "query"]] as const) {
      expect(comp(id, name).press, `${id}/${name}`).toBe("unread");
    }
    // Unrecorded/unmeasured press stays marked unrecorded so hover carries through.
    expect(comp("corca", "cta-primary").press).toBe("unrecorded");
    expect(comp("shiftee", "addon-button").press).toBe("read");
    // Gradient fill in `use` (Odoo), ::after / full-box overlays (Banksalad, SOCAR), and arrow-rotating states (Shiftee).
    for (const name of ["hero-cta", "advisor", "header-cta"]) expect(comp("odoo", name).states, `odoo/${name}`).toEqual([]);
    expect(comp("banksalad", "primary-action").states).toEqual([]);
    expect(comp("socar", "primary-action").states).toEqual([]);
    expect(comp("socar", "floating-control").states).toEqual([]);
    expect(comp("shiftee", "features-expander").states.map((s) => s.key)).toEqual(["focus"]);
    // Focus tint without ring (Ohouse); outward ring + outline without offset (FlixBus, Komoot) stays unread.
    expect(comp("ohouse", "circular-floating-control").states.find((s) => s.key === "focus")?.paint).toEqual({ fill: "#f7f9fa" });
    expect(comp("flixbus", "button-search").states.find((s) => s.key === "focus")).toBeUndefined();
    expect(comp("komoot", "button-primary").states.find((s) => s.key === "focus")).toBeUndefined();
    // Gousto primary CTA keeps its inset+outline focus, while prose-only press fill leaves press unread.
    expect(comp("gousto", "button-primary").press).toBe("unread");
    expect(comp("gousto", "button-primary").states.find((s) => s.key === "focus")?.paint).toEqual({
      shadow: "inset 0 0 0 1px #ffffff",
      outline: "2px solid #412dee",
    });
    // Whole-record hover references on press resolve when hover is read, and stay unread when hover is unread.
    expect(comp("portone", "login-button").press).toBe("read");
    expect(comp("portone", "login-button").states.find((s) => s.key === "pressed")?.paint).toEqual({ fill: "#eeeeee" });
    expect(comp("rebellions", "button-secondary").press).toBe("read");
    expect(comp("rebellions", "button-secondary").states.find((s) => s.key === "pressed")?.paint).toEqual({ fill: "#52f756" });
    expect(comp("rebellions", "contact-pill").press).toBe("read");
    expect(comp("rebellions", "contact-pill").states.find((s) => s.key === "pressed")?.paint).toEqual({ fill: "#52f756", text: "#24292e" });
    expect(comp("moreh", "ghost-on-dark-button").press).toBe("read");
    expect(comp("moreh", "ghost-on-dark-button").states.find((s) => s.key === "pressed")?.paint).toEqual({
      fill: "rgba(255, 255, 255, 0.06)",
      border: "1px solid rgba(255, 255, 255, 0.4)",
    });
    expect(comp("rebellions", "cta-primary").press).toBe("unread");
    // Dark-plate translucent change (Citymapper) is preserved rather than judged on white.
    expect(comp("citymapper", "pill-city").states.map((s) => s.key)).toEqual(["hover", "pressed", "focus"]);
  });
});
