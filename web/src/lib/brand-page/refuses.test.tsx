import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BrandPage } from "@/components/brand-page/brand-page";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { briefOf } from "@/lib/mcp/catalog";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { refusalSeen } from "@/lib/refusing-sites";
import { brandPage } from "./page.server";

/** The line under a page's values on where they were read, as a reader sees it. */
const lineOf = (id: string, locale: "en" | "ko") => {
  const detail = loadDetail(id)!, html = renderToStaticMarkup(<BrandPage page={brandPage(detail, locale === "ko" ? koName(id) : REGISTRY_BY_ID[id].name, locale)} designMd={detail.designMd} />);
  return html.match(/<p class="kit-note bp-source">(.*?)<\/p>/)?.[1].replace(/<[^>]+>/g, "") ?? "";
};
const DAY = "[A-Z][a-z]+ \\d{1,2}(?:, \\d{4})?";
const SAID = {
  en: new RegExp(`^This site refuses automated reading\\. The values were read on [^ ]+.*?,? (?:on ${DAY}|from ${DAY} to ${DAY})\\.`),
  ko: /^이 사이트는 자동 읽기를 막습니다\. 값은 .+에서 (?:\d{4}년 \d{1,2}월 \d{1,2}일에|\d{4}년 \d{1,2}월 \d{1,2}일부터 .+까지) 읽은 것입니다\./,
};

describe("a site that refuses automated reading", () => {
  it("is named as one on its page, with the days its values were read, and no other site is", () => {
    for (const { id, tokens } of REGISTRY) for (const locale of hasKoDetailId(id) ? (["en", "ko"] as const) : (["en"] as const)) {
      const line = lineOf(id, locale);
      if (refusalSeen(id) && tokens) expect(line, id).toMatch(SAID[locale]);
      else if (!refusalSeen(id)) expect(line, id).not.toMatch(/refuses|막습니다/);
    }
    expect([lineOf("104", "en"), lineOf("104", "ko")]).toEqual(["This site refuses automated reading, so no values of it are given here.", "이 사이트는 자동 읽기를 막습니다. 그래서 값을 싣지 않았습니다."]);
  }, 180_000);

  it("is named as one in one line of what an agent gets", () => {
    for (const { id } of REGISTRY) for (const [lang, said] of [["en", /^The company's site refuses automated reading \(seen 2026-12-29\)\.$/gm], ["ko", /^회사 사이트가 자동 읽기를 막아요 \(2026-12-29 확인\)\.$/gm]] as const)
      expect(briefOf(id, { lang }).text.match(said)?.length ?? 0, `${id} ${lang}`).toBe(refusalSeen(id) ? 1 : 0);
  }, 60_000);

  it("is not said of one that serves other countries only", () => {
    expect(["folio", "gousto"].map(refusalSeen)).toEqual([null, null]);
  });
});
