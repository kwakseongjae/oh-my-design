import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { firstSentence } from "@/app/(en)/design-systems/archive-rows.server";
import { BrandPage } from "@/components/brand-page/brand-page";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { pageDescription } from "./description";
import { brandPage } from "./page.server";

const familiesOf = (id: string) => Object.values((REGISTRY_BY_ID[id].tokens?.typography as { family?: Record<string, unknown> } | undefined)?.family ?? {})
  .filter((f): f is string => typeof f === "string").map((f) => f.split(",")[0].replace(/["']/g, "").trim());
/** Every typeface any reference records: a description must not name one its page does not. */
const FACES = [...new Set(REGISTRY.flatMap((r) => familiesOf(r.id)))].filter((f) => f.length > 3 && /[A-Z\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]/.test(f) && !/^(?:system|sans-serif|serif|monospace|inherit)/i.test(f));

const read = (id: string, locale: "en" | "ko") => {
  const detail = loadDetail(id)!, page = brandPage(detail, locale === "ko" ? koName(id) : REGISTRY_BY_ID[id].name, locale);
  return { page, description: pageDescription(page, firstSentence(detail.mood)), html: () => renderToStaticMarkup(<BrandPage page={page} designMd={detail.designMd} />) };
};
const seen = (html: string) => html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, "\u0000").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

describe("what a search result says of a brand's page", () => {
  it("names no colour, size or typeface that the page does not show, on any page in either language", () => {
    let values = 0;
    for (const { id } of REGISTRY) for (const locale of hasKoDetailId(id) ? (["en", "ko"] as const) : (["en"] as const)) {
      const { page, description, html } = read(id, locale), text = seen(html());
      for (const value of description.match(/#[0-9a-f]{3,8}\b|\d+(?:\.\d+)?(?:px|%)/gi) ?? []) { values++; expect(text, `${id} ${locale} ${value}`).toContain(value); }
      const named = FACES.filter((f) => f !== page.name && description.replaceAll(page.name, "").includes(f) && new RegExp(`(?<![\\p{L}\\p{N}])${f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u").test(description.replaceAll(page.name, "")));
      for (const face of named) expect(text, `${id} ${locale} ${face}`).toContain(face);
      expect(description.length, id).toBeGreaterThan(25);
      expect(description, id).not.toMatch(/undefined|null|NaN|  |다운로드|내려받|[Dd]ownload (?:it|the file)/);
    }
    expect(values).toBeGreaterThan(2000);
  }, 180_000);

  it("says what each number measures", () => {
    expect(read("toss", "en").description).toBe("Toss DESIGN.md: main color #3182f6, typeface Toss Product Sans, body text 16px / 24px, main button 56px tall with 16px corners. Blue is kept for what you can press; the type is large and the words are plain.");
    expect(read("toss", "ko").description).toBe("토스 DESIGN.md입니다. 대표색은 #3182f6, 서체는 Toss Product Sans, 본문은 16px / 24px, 기본 버튼은 높이 56px에 모서리 16px입니다. 파랑은 누를 곳에만 쓰고, 글은 크고 쉽게 씁니다. 파일을 복사하거나 쓰던 에이전트에 연결해 쓸 수 있습니다.");
    expect(read("apple", "en").description).toContain("main button 44px tall, pill-shaped");
    expect(read("apple", "en").description).not.toMatch(/8px\b|980px/);
  });

  it("leaves out a colour that only the catalogue knows, and says little of a file whose values were never read one by one", () => {
    for (const id of ["dabang", "renault", "bilibili", "intercom", "gangnamunni", "revolut", "replicate", "warp", "superhuman"]) expect(read(id, "en").description.toLowerCase(), id).not.toContain(REGISTRY_BY_ID[id].primaryColor.toLowerCase());
    expect(read("netflix", "ko").description).toBe("Netflix DESIGN.md입니다. 파일을 복사하거나 쓰던 에이전트에 연결해 쓸 수 있습니다.");
  });
});
