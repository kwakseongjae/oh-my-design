import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BrandPage } from "@/components/brand-page/brand-page";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { briefOf } from "@/lib/mcp/catalog";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { refusalSeen, shutPlaces } from "@/lib/refusing-sites";
import { brandPage } from "./page.server";

/** The line under a page's values on where they were read, as a reader sees it. */
const lineOf = (id: string, locale: "en" | "ko") => {
  const detail = loadDetail(id)!, html = renderToStaticMarkup(<BrandPage page={brandPage(detail, locale === "ko" ? koName(id) : REGISTRY_BY_ID[id].name, locale)} designMd={detail.designMd} />);
  return html.match(/<p class="kit-note bp-source">(.*?)<\/p>/)?.[1].replace(/<[^>]+>/g, "") ?? "";
};
const DAY = "[A-Z][a-z]+ \\d{1,2}(?:, \\d{4})?";
const SAID = {
  en: new RegExp(`^This site refuses automated reading \\(seen on December 29, 2026\\)\\. The values were read on [^ ]+.*?,? (?:on ${DAY}|from ${DAY} to ${DAY})\\.`),
  ko: /^이 사이트는 자동 읽기를 막습니다\(2026년 12월 29일 확인\)\. 값은 .+에서 (?:\d{4}년 \d{1,2}월 \d{1,2}일에|\d{4}년 \d{1,2}월 \d{1,2}일부터 .+까지) 읽은 것입니다\./,
};

describe("a site that refuses automated reading", () => {
  it("is named as one on its page, with the days its values were read, and no other site is", () => {
    for (const { id } of REGISTRY) for (const locale of hasKoDetailId(id) ? (["en", "ko"] as const) : (["en"] as const)) {
      const line = lineOf(id, locale);
      if (refusalSeen(id)) expect(line, id).toMatch(SAID[locale]);
      else expect(line, id).not.toMatch(/refuses|막습니다/);
    }
  }, 180_000);

  it("is said with the sites its shown values were read on, not with a licence page or a site the reference keeps its values from", () => {
    expect(lineOf("evaair", "ko")).toBe("이 사이트는 자동 읽기를 막습니다(2026년 12월 29일 확인). 값은 evaair.com에서 2026년 7월 13일에 읽은 것입니다.");
    expect(lineOf("sktelecom", "en")).toBe("This site refuses automated reading (seen on December 29, 2026). The values were read on sktelecom.com, from July 13 to October 16, 2026.");
  });

  it("is still named as one where no site or no day is on record for the values", () => {
    const line = (source: ReturnType<typeof brandPage>["source"], locale: "en" | "ko", refuses: string | null = "2026-12-29") => {
      const detail = loadDetail("evaair")!, page = { ...brandPage(detail, "EVA Air", locale), source, refuses };
      return renderToStaticMarkup(<BrandPage page={page} designMd={detail.designMd} />).match(/<p class="kit-note bp-source">(.*?)<\/p>/)?.[1].trim();
    };
    const day = { hosts: [], more: 0, days: { from: "2026-07-13", to: "2026-07-13" } }, days = { hosts: [], more: 0, days: { from: "2026-07-13", to: "2026-10-16" } };
    expect(line(day, "ko")).toBe("이 사이트는 자동 읽기를 막습니다(2026년 12월 29일 확인). 값은 2026년 7월 13일에 읽은 것입니다.");
    expect(line(days, "en")).toBe("This site refuses automated reading (seen on December 29, 2026). The values were read from July 13 to October 16, 2026.");
    expect([line(day, "en", null), line(days, "ko", null)]).toEqual(["Read on July 13, 2026.", "값은 2026년 7월 13일부터 10월 16일까지 확인했습니다."]);
    expect([line(null, "ko"), line(null, "en", null)]).toEqual(["이 사이트는 자동 읽기를 막습니다(2026년 12월 29일 확인).", undefined]);
  });

  it("is named as one in one line of what an agent gets", () => {
    for (const { id } of REGISTRY) for (const [lang, said] of [["en", /^The company's site refuses automated reading \(seen 2026-12-29\)\.$/gm], ["ko", /^회사 사이트가 자동 읽기를 막아요 \(2026-12-29 확인\)\.$/gm]] as const)
      expect(briefOf(id, { lang }).text.match(said)?.length ?? 0, `${id} ${lang}`).toBe(refusalSeen(id) ? 1 : 0);
  }, 60_000);

  it("or only closes places in its robots.txt: then the page and the brief name those that values were read on", () => {
    expect(lineOf("baemin", "ko")).toContain("자동 읽기를 막는 곳: www.baemin.com, ceo.baemin.com(2026년 12월 30일 확인).");
    for (const { id } of REGISTRY) {
      const at = shutPlaces(id), read = JSON.stringify(loadDetail(id)?.referenceAst?.evidence?.surfaces?.map((s) => s.url) ?? []);
      if (at) for (const place of at.places) expect(read, `${id}: no value was read on ${place}`).toContain(place);
      const brief = briefOf(id).text, said = brief.match(/^Closed to automated reading: .*$/gm) ?? [];
      // The brief says it before any rule, and only a value takes its place.
      if (!at) expect(said, id).toEqual([]); else if (!said.length) { expect(brief, id).not.toMatch(/^- Do(?:n't)?: /m); expect(brief.length, id).toBeGreaterThan(850); }
      if (at) expect(lineOf(id, "en"), id).toContain(`Closed to automated reading: ${at.places.join(", ")}`);
    }
  }, 180_000);

  it("is not said of one that serves other countries only", () => {
    expect(["folio", "gousto"].map(refusalSeen)).toEqual([null, null]);
  });
});
