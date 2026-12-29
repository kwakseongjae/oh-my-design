import { describe, expect, it } from "vitest";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { brandCard } from "@/lib/brand-card.server";
import { brandList } from "@/lib/brand-list.server";
import { NO_COUNTS } from "@/lib/popularity";
import { refMatchesQuery, searchHaystack } from "@/lib/search-aliases";
import { companiesNamed } from "@/lib/logo-index.server";
import { koName } from "@/lib/i18n/ko-detail.server";
import { capData, getLandingData } from "@/lib/landing-a/data.server";
import { getAllDesignSystems, getRelatedReferences } from "@/lib/design-systems";
import { toCardInfo } from "@/lib/collections";
import { keycapFace } from "@/lib/references/detail-loader.server";
import { HANGUL_RE, koPageName, nonKoName, siteName } from "@/lib/i18n/display-name";

/**
 * Round 10 (owner, 2026-10-16): Hangul display names (토스, 배달의민족 …, the registry
 * `displayName` from catalog.display_name_kr) show on Korean pages only. `/`, `/ja`, `/zh-tw`
 * and every English page name brands in English; a kana/hanzi native name is still allowed.
 */
const HANGUL_IDS = REGISTRY.filter((r) => HANGUL_RE.test(r.displayName)).map((r) => r.id);

describe("Korean display names are scoped to Korean pages", () => {
  it("the registry has Hangul display names to scope (the ko-detail merge)", () => {
    expect(HANGUL_IDS.length).toBeGreaterThan(100);
    expect(REGISTRY_BY_ID.toss.displayName).toBe("토스");
  });

  it("non-Korean names never contain Hangul; Korean names keep it", () => {
    for (const id of HANGUL_IDS) {
      const r = REGISTRY_BY_ID[id];
      expect(HANGUL_RE.test(nonKoName(r)), `${id}: ${nonKoName(r)}`).toBe(false);
      expect(nonKoName(r).length, id).toBeGreaterThan(0);
      expect(koPageName(r), id).toBe(r.displayName);
    }
    expect(siteName(REGISTRY_BY_ID.toss, "en")).toBe("Toss");
    expect(siteName(REGISTRY_BY_ID.baemin, "ja")).toBe("Baemin");
    expect(siteName(REGISTRY_BY_ID.toss, "ko")).toBe("토스");
    // a Hangul gloss in parentheses is dropped, the Latin name kept
    expect(nonKoName(REGISTRY_BY_ID.ably)).toBe("Ably");
    // kana / hanzi native names are not Hangul and stay where the registry records them
    expect(siteName(REGISTRY_BY_ID.thsr, "en")).toBe(REGISTRY_BY_ID.thsr.displayName);
  });

  it("landing keycaps and journey picks: English on /, /ja, /zh-tw; Hangul on /ko", () => {
    for (const locale of ["en", "ja", "zh-tw"] as const) {
      const d = getLandingData(locale);
      for (const c of d.hero) expect(HANGUL_RE.test(c.n), `${locale} cap ${c.id}: ${c.n}`).toBe(false);
      for (const g of d.gen) expect(HANGUL_RE.test(g.name), `${locale} pick ${g.id}: ${g.name}`).toBe(false);
    }
    const ko = getLandingData("ko");
    expect(ko.hero.find((c) => c.id === "toss")?.n).toBe("토스");
    expect(ko.gen.find((g) => g.id === "toss")?.name).toBe("토스");
    expect(getLandingData("en").hero.find((c) => c.id === "toss")?.n).toBe("Toss");
  });

  it("English archive, cards, related lists and item keycaps carry no Hangul name", () => {
    // an official system's own published name ("여기어때 Design Library") is its name, not a display name
    for (const ds of getAllDesignSystems().filter((d) => !REGISTRY_BY_ID[d.refId].ds)) expect(HANGUL_RE.test(ds.name), `${ds.refId}: ${ds.name}`).toBe(false);
    for (const id of HANGUL_IDS) {
      if (!REGISTRY_BY_ID[id].ds) expect(HANGUL_RE.test(toCardInfo(REGISTRY_BY_ID[id]).name), id).toBe(false);
      expect(HANGUL_RE.test(capData(id)?.n ?? ""), id).toBe(false);
      const face = keycapFace(id);
      if (face) expect(HANGUL_RE.test(face.g), `${id} glyph ${face.g}`).toBe(false);
    }
    for (const r of getRelatedReferences("toss", 24)) expect(HANGUL_RE.test(r.name), r.id).toBe(false);
    // the Korean page asks for Hangul and gets it
    expect(getRelatedReferences("toss", 24, "ko").some((r) => HANGUL_RE.test(r.name))).toBe(true);
    expect(capData("toss", "ko")?.n).toBe("토스");
  });
});

/**
 * Owner, 2026-12-29: a company whose record had only its kana or Han name gets its own English name, from its own site
 * (catalog.name_source), on the English and Korean pages. The local one stays in catalog.name_local: search finds it, and
 * the Japanese and Taiwanese landing pages still show it.
 */
describe("a company that writes its name in kana or Han is shown by its English name", () => {
  const LOCAL = REGISTRY.filter((r) => r.localName);

  const LISTS = (["en", "ko"] as const).map((locale) => brandList(locale, NO_COUNTS));

  it("no name is left in kana or Han alone", () => {
    expect(LOCAL).toHaveLength(17);
    expect(REGISTRY.filter((r) => /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(r.name) && !/[a-z]/i.test(r.name)).map((r) => r.id)).toEqual([]);
  });

  it.each(LOCAL.map((r) => [r.id, r.name, r.localName!]))("%s is %s, and %s finds it", (id, name, local) => {
    const r = REGISTRY_BY_ID[id];
    for (const page of [siteName(r, "en"), siteName(r, "ko"), koName(id)]) expect(page).toBe(name);
    for (const page of [siteName(r, "ja"), siteName(r, "zh-tw")]) expect(page).toBe(local);
    for (const query of [name, local]) expect(refMatchesQuery(r, query), query).toBe(true);
    for (const { rows } of LISTS) expect(rows.find((row) => row.id === id)).toMatchObject({ name, terms: expect.arrayContaining([local]) });
  });

  it("ソニー and 宏碁 lead to Sony and Acer in the search box and in the logo search", () => {
    for (const [query, id] of [["ソニー", "sony"], ["宏碁", "acer"]]) {
      expect(REGISTRY.filter((r) => searchHaystack(r).includes(query)).map((r) => r.id)).toEqual([id]);
      expect(companiesNamed(query).exact.map((e) => e.id)).toEqual([id]);
    }
  });
});

/**
 * Owner, 2026-12-29: every Korean company has the Hangul name it writes itself on the Korean pages, with the page it was
 * read on (catalog.display_name_kr_source); the English pages keep the English one, and either spelling finds it.
 */
describe("a Korean company carries its own Hangul name", () => {
  const KR = REGISTRY.filter((r) => r.country === "KR");

  it("only companies that write themselves in Latin letters have none", () => {
    expect(KR.filter((r) => !HANGUL_RE.test(r.displayName)).map((r) => r.id).sort()).toEqual(["29cm", "cgv", "flex", "kbs", "krds", "kream", "nhn", "nhncloud"]);
  });

  it("two are known by their Hangul name alone: no English one was found on a page of theirs", () => {
    expect(KR.filter((r) => HANGUL_RE.test(r.name) && !/[a-z]/i.test(r.name)).map((r) => r.id).sort()).toEqual(["dabang", "peterpanz"]);
  });

  it.each([["upbit", "Upbit", "업비트"], ["banksalad", "Banksalad", "뱅크샐러드"], ["hyundaicard", "Hyundai Card", "현대카드"], ["gov24", "Government24", "정부24"], ["riiid", "Riiid", "뤼이드"], ["soop", "SOOP", "숲"], ["kakaogames", "Kakao Games", "카카오게임즈"], ["onestore", "ONEstore", "원스토어"], ["gangnamunni", "Unni", "강남언니"], ["yeogiotte", "YEOGIEOTTAE", "여기어때"]])("%s: %s in English, %s in Korean, both found", (id, english, hangul) => {
    const r = REGISTRY_BY_ID[id];
    for (const locale of ["en", "ja", "zh-tw"] as const) expect(siteName(r, locale)).toBe(english);
    expect(siteName(r, "ko")).toBe(hangul);
    for (const query of [english, hangul]) {
      expect(refMatchesQuery(r, query), query).toBe(true);
      expect(companiesNamed(query).exact.map((e) => e.id), query).toContain(id);
    }
    expect(brandCard(id, "en").name).toBe(english);
    expect(brandCard(id, "ko").name).toBe(hangul);
  });

  it("KRDS keeps its short name and is found by its full one", () => {
    expect(siteName(REGISTRY_BY_ID.krds, "ko")).toBe("KRDS");
    expect(refMatchesQuery(REGISTRY_BY_ID.krds, "대한민국 정부 디자인 시스템")).toBe(true);
  });
});
