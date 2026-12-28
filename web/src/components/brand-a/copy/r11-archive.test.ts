import { describe, expect, it } from "vitest";
import { REGISTRY } from "@/data/registry.generated";
import { ARCHIVE_COPY } from "./r11-archive";

const categories = [...new Set(REGISTRY.map((r) => r.category))].sort();

describe("the names of the fields", () => {
  it.each(Object.entries(ARCHIVE_COPY))("%s has one for every category of the registry, and none twice", (_locale, { domains }) => {
    expect(categories.filter((c) => !domains[c])).toEqual([]);
    const names = categories.map((c) => domains[c]);
    expect(new Set(names).size).toBe(names.length);
  });

  it("in Korean they are Korean words (AI is written so in both)", () => {
    expect(categories.filter((c) => c !== "ai" && !/[가-힣]/.test(ARCHIVE_COPY.ko.domains[c] ?? ""))).toEqual([]);
  });
});
