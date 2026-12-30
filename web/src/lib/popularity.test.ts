import { describe, expect, it } from "vitest";
import { fieldOf } from "@/data/brand-fields";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { getRelatedReferences } from "./design-systems";
import { byPopularity } from "./popularity";

const counts = { installs: { mercari: 90, coupang: 50, musinsa: 50, toss: 400 }, views: { musinsa: 9, coupang: 3 } };

describe("brands to look at next", () => {
  it("orders by installs, then views", () => {
    expect(["coupang", "mercari", "musinsa", "x"].sort(byPopularity(counts))).toEqual(["mercari", "musinsa", "coupang", "x"]);
  });

  it("stays in the field, and puts the most taken first", () => {
    const en = getRelatedReferences("karrot", 24, "en", counts);
    expect(en.slice(0, 3).map((r) => r.id)).toEqual(["mercari", "musinsa", "coupang"]);
    // The registry files Karrot under "consumer-tech"; people use it to buy and sell.
    for (const r of en) expect(fieldOf(REGISTRY_BY_ID[r.id]), r.id).toBe("ecommerce");
  });

  it("puts the field's Korean companies first on a Korean page, before a foreign one that is taken more", () => {
    const ko = getRelatedReferences("karrot", 24, "ko", counts).map((r) => r.id);
    expect(ko.slice(0, 2)).toEqual(["musinsa", "coupang"]);
    expect(ko.every((id) => REGISTRY_BY_ID[id].country === "KR")).toBe(true);
  });

  it("keeps the order last seen when nothing is counted, then the nearest colour, the same list every time", () => {
    expect(["x", "karrot", "toss"].sort(byPopularity({ installs: {}, views: {} }))).toEqual(["toss", "karrot", "x"]);
    expect(getRelatedReferences("karrot", 3, "ko").map((r) => r.id)).toEqual(["29cm", "oliveyoung", "kurly"]);
    expect(getRelatedReferences("karrot", 6)).toEqual(getRelatedReferences("karrot", 6, "en", { installs: {}, views: {} }));
    expect(getRelatedReferences("karrot", 6)).toHaveLength(6);
  });
});
