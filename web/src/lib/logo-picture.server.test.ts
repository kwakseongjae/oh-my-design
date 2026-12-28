import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import shapes from "@/data/logo-shapes.json";
import { REGISTRY } from "@/data/registry.generated";
import { ICON_RECORDS, LOGO_RECORDS } from "@/lib/brand-logos";
import { heroPicture, tileFor } from "./logo-picture.server";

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

  it("draws no mark of a company whose guideline forbids it, only its colours", () => {
    for (const id of ["line", "cybozu", "loglass", "kintone"]) {
      expect(heroPicture(id), id).toBeNull();
      const tile = tileFor(id);
      if (tile) expect(tile, id).toHaveProperty("colors");
    }
    expect(tileFor("line")).toHaveProperty("colors");
  });

  it("every picture is a stored file, and no reference gets a remote favicon or our own logo", () => {
    for (const { id } of REGISTRY) {
      for (const logo of [heroPicture(id), ((t) => (t && "logo" in t ? t.logo : null))(tileFor(id))]) {
        if (!logo) continue;
        expect(logo.src, id).toMatch(/^\/(brand-svg|logos\/icons)\//);
        expect(existsSync(join(process.cwd(), "public", logo.src)), logo.src).toBe(true);
      }
    }
  });

  it("a wordmark never goes on a square tile", () => {
    for (const { id } of REGISTRY) {
      const tile = tileFor(id);
      if (tile && "logo" in tile) expect(tile.logo.wide, id).toBeUndefined();
    }
    expect(heroPicture("naver")?.wide).toBe(true);
  });
});
