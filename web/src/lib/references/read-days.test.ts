import { describe, expect, it } from "vitest";
import { REFERENCE_VERIFICATION_BY_ID } from "@/data/reference-verification.generated";
import { daysOf, isoDays, lastRead, spanOf } from "./read-days.server";

describe("the days a reference was read", () => {
  it("run from the first claim to the last, and are one day when there is one", () => {
    expect(spanOf(["2026-12-29", "2026-07-11", "2026-09-29"])).toEqual({ from: "2026-07-11", to: "2026-12-29" });
    expect(spanOf(["", "not a day"])).toBeNull();
    expect(isoDays({ from: "2026-07-11", to: "2026-12-29" })).toBe("2026-07-11 to 2026-12-29");
    expect(isoDays({ from: "2026-07-11", to: "2026-07-11" })).toBe("2026-07-11");
  });

  it("come from the claims, never from the day of the last look at a file", () => {
    expect(daysOf("karrot")!.from < daysOf("karrot")!.to).toBe(true);
    let late = 0;
    for (const [id, { claims, checked }] of Object.entries(REFERENCE_VERIFICATION_BY_ID)) {
      const days = Object.values(claims).map((c) => c.captured).sort();
      if (days.length) expect([daysOf(id), lastRead(id)], id).toEqual([{ from: days[0], to: days.at(-1) }, days.at(-1)]);
      late += Number(days.length > 0 && days.at(-1) !== checked);
    }
    expect(late).toBeGreaterThan(0);
    expect(lastRead("no-such-reference")).toBeNull();
  });
});
