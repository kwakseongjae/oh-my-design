import { describe, expect, it } from "vitest";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { logoPicture } from "@/lib/logo-picture.server";
import { FIELD_FACES, FIELDS, PLACED_BY_USE, fieldOf, type Field } from "./brand-fields";

describe("the fields of the list", () => {
  it("place every reference once", () => {
    expect(PLACED_BY_USE.filter((id, i) => PLACED_BY_USE.indexOf(id) !== i)).toEqual([]);
    expect(PLACED_BY_USE.filter((id) => !REGISTRY_BY_ID[id])).toEqual([]);
    expect(REGISTRY.filter((r) => r.category === "consumer-tech" && !PLACED_BY_USE.includes(r.id)).map((r) => r.id)).toEqual([]);
    for (const r of REGISTRY) expect(FIELDS[fieldOf(r)], r.id).toBeDefined();
  });

  it("are none empty, and no two share a name", () => {
    const used = new Set(REGISTRY.map(fieldOf));
    expect((Object.keys(FIELDS) as Field[]).filter((f) => !used.has(f))).toEqual([]);
    for (const locale of ["en", "ko"] as const) {
      const names = Object.values(FIELDS).map((f) => f[locale]);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("show three companies of their own, each with a mark", () => {
    for (const [field, ids] of Object.entries(FIELD_FACES)) {
      for (const id of ids) {
        expect(fieldOf(REGISTRY_BY_ID[id]), id).toBe(field);
        expect(logoPicture(id), id).not.toBeNull();
      }
    }
  });
});
