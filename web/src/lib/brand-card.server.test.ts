import { describe, expect, it } from "vitest";
import { REGISTRY } from "@/data/registry.generated";
import { enName } from "@/app/(en)/design-systems/archive-rows.server";
import { koName } from "@/lib/i18n/ko-detail.server";
import { brandCard, shortName } from "./brand-card.server";

describe("a company on a card", () => {
  it("has one name, in the page's language when the registry records it", () => {
    expect(shortName("Olive Young (올리브영)", "ko")).toBe("올리브영");
    expect(shortName("여기어때 (GoodChoice)", "ko")).toBe("여기어때");
    expect(shortName("닥터차(오토피디아)", "ko")).toBe("닥터차");
    expect(shortName("Claude (Anthropic)", "en")).toBe("Claude");
    expect(shortName("Books.com.tw (博客來)", "ko")).toBe("Books.com.tw");
    expect(shortName("Toss", "en")).toBe("Toss");
  });

  it.each(["en", "ko"] as const)("%s: shortening makes no two companies look the same", (locale) => {
    const twice = (names: string[]) => names.filter((n, i) => names.indexOf(n) !== i);
    const full = REGISTRY.map((r) => (locale === "ko" ? koName(r.id) : enName(r)));
    expect(twice(REGISTRY.map((r) => brandCard(r.id, locale).name))).toEqual(twice(full));
  });
});
