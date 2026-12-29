import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page, { generateMetadata, generateStaticParams } from "./page";
import { generateMetadata as generateEnMetadata } from "@/app/(en)/design-systems/[id]/page";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { REFERENCE_QUALITY_BY_ID } from "@/data/reference-quality.generated";
import { KO_DETAIL_IDS, koName } from "@/lib/i18n/ko-detail.server";
import { detailHrefFor, hasKoDetailShort } from "@/lib/i18n/ko-detail";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { koSummary } from "./ko-summary";
import { FIELDS, fieldOf } from "@/data/brand-fields";

const HANGUL = /[가-힣]/;
const params = (id: string) => ({ params: Promise.resolve({ id }) });

// Hermetic: a local screens folder exported in the shell must not change what these assertions see.
beforeEach(() => vi.stubEnv("OMD_SCREENS_DIR", ""));
afterEach(() => vi.unstubAllEnvs());

async function render(id: string): Promise<string> {
  return renderToStaticMarkup(await Page(params(id)));
}

describe("Korean item page scope", () => {
  it("covers every Korean reference plus every verified one, and nothing else", async () => {
    const expected = REGISTRY.filter(
      (r) => r.country === "KR" || REFERENCE_QUALITY_BY_ID[r.id]?.status === "verified_v2",
    ).map((r) => r.id);
    expect([...KO_DETAIL_IDS]).toEqual(expected);
    expect((await generateStaticParams()).map((p) => p.id)).toEqual(expected);
    expect(KO_DETAIL_IDS).toContain("stripe");
    expect(KO_DETAIL_IDS).toContain("baemin");
  });

  it("links from /ko to the Korean page only where one exists", () => {
    expect(detailHrefFor("ko", "toss", true)).toBe("/ko/design-systems/toss");
    expect(detailHrefFor("ko", "x", hasKoDetailShort("US", "l"))).toBe("/design-systems/x");
    expect(detailHrefFor("en", "toss", true)).toBe("/design-systems/toss");
  });
});

describe("Korean item page metadata", () => {
  it("titles toss with its Korean displayName, taken from the H1 of its own DESIGN.md", async () => {
    const m = await generateMetadata(params("toss"));
    expect(REGISTRY_BY_ID.toss.displayName).toBe("토스");
    expect(m.title).toBe("토스 DESIGN.md — 색상·타이포그래피·컴포넌트");
  });

  it("titles with the registry name when the registry has no Korean displayName", async () => {
    // banksalad: no Hangul brand name anywhere in its DESIGN.md, so none is recorded.
    expect(REGISTRY_BY_ID.banksalad.displayName).toBe(REGISTRY_BY_ID.banksalad.name);
    const m = await generateMetadata(params("banksalad"));
    expect(m.title).toBe(`${REGISTRY_BY_ID.banksalad.name} DESIGN.md — 색상·타이포그래피·컴포넌트`);
  });

  it("titles with the Korean displayName when the registry has one", async () => {
    // tossbank: name "Toss Bank", displayName "토스뱅크".
    const m = await generateMetadata(params("tossbank"));
    expect(m.title).toBe("토스뱅크 DESIGN.md — 색상·타이포그래피·컴포넌트");
  });

  it("is canonical to itself and pairs with the English page (x-default → English) on both sides", async () => {
    for (const id of ["toss", "kakaobank", "baemin", "stripe"]) {
      const ko = await generateMetadata(params(id));
      expect(ko.alternates?.canonical).toBe(`/ko/design-systems/${id}`);
      expect(ko.alternates?.languages).toEqual({
        ko: `/ko/design-systems/${id}`,
        en: `/design-systems/${id}`,
        "x-default": `/design-systems/${id}`,
      });
      const en = await generateEnMetadata(params(id));
      expect(en.alternates?.languages).toMatchObject({ ko: `/ko/design-systems/${id}` });
      expect(ko.openGraph && "locale" in ko.openGraph ? ko.openGraph.locale : null).toBe("ko_KR");
      expect(String(ko.description)).toMatch(HANGUL);
      // share cards live at /og/* since referral-1: robots.txt disallows /api/ for every crawler, so
      // an /api/og URL never reaches the 308 and the card shows no image
      const og = JSON.stringify([ko.openGraph, ko.twitter]);
      expect(og, id).not.toContain("/api/og");
      expect(og, id).toContain(`/og/reference?id=${id}&lang=ko`);
    }
  });
});

describe("Korean display names", () => {
  it("never invents a Korean name: Hangul appears only where the registry displayName has it", () => {
    for (const r of REGISTRY) {
      const n = koName(r.id);
      if (HANGUL.test(n)) expect(n).toBe(r.displayName);
      else expect(n).toBe(r.name || r.displayName);
    }
  });
});

describe("Korean summary", () => {
  it("is built only from recorded values, omits a missing one, and no longer counts sourced values", () => {
    expect(koSummary("A", { primary: "#000000", radius: "", fontFamily: "Inter" })).toBe(
      "A DESIGN.md에는 대표 색상(#000000), 글꼴(Inter)이 기록돼 있어요.",
    );
    expect(koSummary("A", {})).toBe("");
    expect(koSummary("A", { radius: "6px" })).toBe("A DESIGN.md에는 모서리 반경(6px)이 기록돼 있어요.");
  });
});

describe("Korean item page body", () => {
  it("copies the canonical DESIGN.md byte for byte", () => {
    for (const id of ["toss", "kakaobank", "baemin", "stripe"]) {
      const file = readFileSync(join(process.cwd(), "references", id, "DESIGN.md"), "utf8");
      expect(loadDetail(id)?.designMd).toBe(file);
    }
  });

  it("server-renders exactly one h1, '{표시명} DESIGN.md', with Korean chrome and parseable JSON-LD", async () => {
    for (const [id, name] of [["toss", "토스"], ["tossbank", "토스뱅크"], ["stripe", "Stripe"]] as const) {
      const html = await render(id);
      const h1s = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/g) ?? [];
      expect(h1s).toHaveLength(1);
      expect(h1s[0]!.replace(/<[^>]+>/g, "")).toBe(`${name} DESIGN.md`);
      expect(html.match(/id="use"/g)).toHaveLength(1);
      expect(html).toContain("DESIGN.md 복사");
      expect(html).toContain("에이전트에 연결");
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      expect(blocks.length).toBeGreaterThan(0);
      const ld = blocks.flatMap((b) => JSON.parse(b[1]));
      // No FAQPage: its answers are no longer shown on the page as answers.
      expect(ld.map((x: { "@type": string }) => x["@type"])).toEqual(["Article", "BreadcrumbList"]);
      const crumb = ld.find((x: { "@type": string }) => x["@type"] === "BreadcrumbList");
      expect(crumb.itemListElement.map((i: { name: string }) => i.name)).toEqual(["브랜드", FIELDS[fieldOf(REGISTRY_BY_ID[id])].ko, name]);
      expect(crumb.itemListElement[2].item).toBe(`https://oh-my-design.kr/ko/design-systems/${id}`);
    }
  });

  it("says under the h1 what our notes say, else only what the recorded colours say", async () => {
    const sub = async (id: string) => /<\/h1><p>([^<]+)<\/p>/.exec(await render(id))?.[1] ?? null;
    expect(await sub("karrot")).toBe("흰 바탕과 차분한 회색 위에서, 눌러야 할 곳만 주황입니다.");
    expect(await sub("goorm")).toBe("대표색은 파랑입니다. 흰 바탕에 검은 글자를 씁니다.");
    // danawa records no single text colour, so the sentence about text is left out.
    expect(await sub("danawa")).toBe("대표색은 파랑입니다.");
    // Values written from prose are not drawn, and not put into words here either.
    expect(await sub(KO_DETAIL_IDS.find((id) => REGISTRY_BY_ID[id]?.tokens?.source === "prose-derived")!)).toBeNull();
  });

  it("speaks Korean around the reference's own values", async () => {
    const html = await render("pixiv");
    for (const heading of ["타이포그래피", "버튼과 부품", "이렇게 부탁해 보세요", "쓰던 에이전트에 연결하세요", "비슷한 기업"]) expect(html, heading).toContain(`>${heading}</h2>`);
    expect(html).toContain("#0096fa");
  });

  it("keeps related links among Korean pages", async () => {
    const html = await render("toss");
    const related = (html.split('id="related-heading"')[1] ?? "").split("</section>")[0];
    const hrefs = [...related.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(0);
    for (const h of hrefs) expect(h.startsWith("/ko/design-systems/")).toBe(true);
  });

  it("names each related brand's field in Korean", async () => {
    const related = (await render("toss")).split('id="related-heading"')[1].split("</section>")[0];
    expect(related.match(/금융/g)!.length).toBeGreaterThanOrEqual(4);
  });
});
