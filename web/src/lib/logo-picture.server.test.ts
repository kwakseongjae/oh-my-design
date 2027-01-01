import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { proportions, shapes } from "@/data/logo-shapes.json";
import { REGISTRY } from "@/data/registry.generated";
import { ICON_RECORDS, leadOf, LOGO_RECORDS, type LogoRecord } from "@/lib/brand-logos";
import { logoPicture, tileFor, variantPicture } from "./logo-picture.server";

const files = [...new Set([...LOGO_RECORDS.flatMap((r) => Object.values(r.variants).map((v) => v.ref)), ...ICON_RECORDS.map((r) => r.file)])];

describe("logo pictures", () => {
  it("every stored logo file has a shape (run node scripts/build-logo-shapes.mjs after adding one)", () => {
    expect(Object.keys(shapes).sort()).toEqual([...files].sort());
  });

  it("a file that shows nothing on white is exactly one the collection marks for dark grounds", () => {
    const blank = Object.entries(shapes).filter(([, s]) => s === "blank").map(([f]) => f).sort();
    const forDark = LOGO_RECORDS.flatMap((r) => Object.values(r.variants).filter((v) => v.dark_bg).map((v) => v.ref)).sort();
    expect(blank).toEqual(forDark);
  });

  it("draws a company that asks first only by the owner's decision, and then with no effect of ours", () => {
    for (const id of ["line", "cybozu", "loglass"]) expect(logoPicture(id), id).toMatchObject({ flat: true });
    // The decision is about Cybozu's own mark; its product kintone, under the same rule, has no picture.
    expect(logoPicture("kintone")).toBeNull();
    // Its file's colours were written from prose, so its page shows none and its card has none either.
    expect(tileFor("kintone")).toBeNull();
    expect(tileFor("ably")).toMatchObject({ colors: ["#ff5160", "#1f1f1f"] });
    expect(logoPicture("karrot")).not.toHaveProperty("flat");
  });

  it("every picture is a stored file, and no reference gets a remote favicon or our own logo", () => {
    for (const { id } of REGISTRY) {
      for (const logo of [logoPicture(id), ((t) => (t && "logo" in t ? t.logo : null))(tileFor(id))]) {
        if (!logo) continue;
        expect(logo.src, id).toMatch(/^\/(brand-svg|logos\/icons)\//);
        expect(existsSync(join(process.cwd(), "public", logo.src)), logo.src).toBe(true);
      }
    }
  });

  it("a company with any file that may be shown has it on its card, never its colours", () => {
    for (const record of LOGO_RECORDS) {
      if (record.risk_tier === "high" && !record.shown) continue;
      expect(tileFor(record.id), record.id).toEqual({ logo: logoPicture(record.id, { tile: true }) });
      expect(logoPicture(record.id), record.id).not.toBeNull();
    }
    for (const id of ["kakao", "naver", "samsung", "coupang", "kurly", "hyundaicard"]) expect(logoPicture(id)?.wide, id).toBeDefined();
    expect(logoPicture("karrot")?.wide).toBeUndefined();
  });

  it("the symbol stands for its company, unless the company's guide asks for another drawing", () => {
    const of = (variants: string[], default_variant?: string) => leadOf({ id: "x", name: "X", country: "KR", default_variant, variants: Object.fromEntries(variants.map((v) => [v, { ref: `${v}.svg`, width: 1, height: 1 }])) } as LogoRecord);
    expect([of(["combined", "symbol"]), of(["combined", "symbol"], "symbol"), of(["combined", "symbol"], "combined"), of(["wordmark"], "wordmark"), leadOf(undefined)]).toEqual(["symbol", "symbol", "combined", undefined, undefined]);
  });

  it("a tile keeps the symbol where the guide asks for the whole logo elsewhere: a name cannot be read in it", () => {
    const first = logoPicture("channeltalk")!, tile = tileFor("channeltalk") as { logo: { src: string; flat?: boolean } };
    expect([first.src, first.flat, tile.logo.src, tile.logo.flat]).toEqual(["/brand-svg/channeltalk/combined.svg", true, "/brand-svg/channeltalk/symbol.svg", true]);
    for (const { id } of REGISTRY) if (id !== "channeltalk") expect((tileFor(id) as { logo?: object } | null)?.logo ?? null, id).toEqual(logoPicture(id));
  });

  it("a logo that is kept as it is has the room on every side that the company asks for", () => {
    for (const { variants } of LOGO_RECORDS) for (const [name, v] of Object.entries(variants)) {
      if (name === "symbol") continue;
      const { ratio, span } = variantPicture(name, v, { room: 1 }).wide!, height = span / ratio, free = (1 - height) / 2; // at the ends a tile leaves 0.3 (.kit-mark[data-wide])
      const down = (proportions as Record<string, number[]>)[v.ref][2]; expect(height * down, v.ref).toBeLessThanOrEqual(0.301); expect(free + (height * (1 - down)) / 2, v.ref).toBeGreaterThanOrEqual(height * down);
      expect(span, v.ref).toBeLessThanOrEqual(variantPicture(name, v).wide!.span);
    }
  });

  it("every wordmark has its proportions, and covers the same area as the others unless it is too tall", () => {
    const wordmarks = LOGO_RECORDS.flatMap((r) => Object.entries(r.variants).filter(([name]) => name !== "symbol").map(([name, v]) => ({ name, v })));
    expect(Object.keys(proportions).sort()).toEqual([...new Set(wordmarks.map(({ v }) => v.ref))].sort());
    for (const { name, v } of wordmarks) {
      const [ratio, across, down] = (proportions as Record<string, number[]>)[v.ref];
      const { span } = variantPicture(name, v).wide!;
      const height = (span / ratio) * down, area = span * across * height;
      expect(height, v.ref).toBeLessThanOrEqual(0.625);
      if (height < 0.61) expect(area, v.ref).toBeCloseTo(0.47, 2);
    }
  });
});
