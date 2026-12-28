import { describe, expect, it } from "vitest";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { getRelatedReferences } from "./design-systems";
import { byPopularity } from "./popularity";

const counts = { installs: { airbnb: 90, baemin: 50, naver: 50, toss: 400 }, views: { naver: 9, baemin: 3 } };

describe("brands to look at next", () => {
  it("orders by installs, then views", () => {
    expect(["baemin", "airbnb", "naver", "x"].sort(byPopularity(counts))).toEqual(["airbnb", "naver", "baemin", "x"]);
  });

  it("stays in the field, and puts the most taken first", () => {
    const en = getRelatedReferences("karrot", 24, "en", counts);
    expect(en.slice(0, 3).map((r) => r.id)).toEqual(["airbnb", "naver", "baemin"]);
    for (const r of en) expect(r.category, r.id).toBe("consumer-tech");
  });

  it("puts the field's Korean companies first on a Korean page, before a foreign one that is taken more", () => {
    const ko = getRelatedReferences("karrot", 24, "ko", counts).map((r) => r.id);
    expect(ko.slice(0, 2)).toEqual(["naver", "baemin"]);
    expect(ko.every((id) => REGISTRY_BY_ID[id].country === "KR")).toBe(true);
  });

  it("falls back to the nearest colour when nothing is counted, the same list every time", () => {
    expect(getRelatedReferences("karrot", 6)).toEqual(getRelatedReferences("karrot", 6, "en", { installs: {}, views: {} }));
    expect(getRelatedReferences("karrot", 6)).toHaveLength(6);
  });
});
