import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { getCopy } from "@/components/brand-a/copy";
import { HOME_COPY } from "@/components/home/copy";
import data from "@/data/share-cards.json";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { brandPage } from "@/lib/brand-page/page.server";
import { KO_DETAIL_IDS, koName } from "@/lib/i18n/ko-detail.server";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { shareCard, shareCardUrl } from "./brand.server";
import { fitName, NAME, unitsOf } from "./fit";
import { shareImage } from "./section";

const pageOf = (id: string, locale: "en" | "ko") => brandPage(loadDetail(id)!, locale === "ko" ? koName(id) : REGISTRY_BY_ID[id].name, locale);

describe("the share pictures that are files", () => {
  it("are all there, 1200 by 630, and the home's say what the home says", async () => {
    for (const [card, locales] of Object.entries(data.cards)) for (const locale of Object.keys(locales)) {
      const file = join(process.cwd(), "public/og", `${card}-${locale}.jpg`);
      expect(existsSync(file), file).toBe(true);
      const { width, height } = await sharp(readFileSync(file)).metadata();
      expect([width, height], file).toEqual([1200, 630]);
    }
    for (const locale of ["en", "ko"] as const) expect(data.cards.home[locale]).toEqual([...HOME_COPY[locale].h1]);
    const plain = (text: string) => text.replace(/<[^>]+>|\s/g, "");
    for (const locale of ["ja", "zh-tw"] as const) expect(plain(getCopy(locale).title), locale).toContain(data.cards.home[locale].join(""));
  });

  it("fall back to the home's, in the page's language where there is one", () => {
    expect(shareImage("connect", "ko").url).toMatch(/\/og\/connect-ko\.jpg\?v=\d+$/);
    expect(shareImage("connect", "ja").url).toContain("/og/home-ja.jpg");
    expect(shareImage("home").alt).toBe("oh-my-design: The design of real products, for your agent");
  });
});

describe("a brand's share card", () => {
  it("shows its logo, its button and three of its colours", () => {
    const card = shareCard(pageOf("toss", "ko"));
    expect(card).toMatchObject({ name: "토스", caption: "버튼 56px, 모서리 16px", glow: "#3182f6", button: { label: "계속하기", sample: { fill: "#3182f6", height: "56px" } } });
    expect(card.colors.map((c) => c.hex)).toEqual(["#3182f6", "#2272eb", "#191f28"]);
    expect(shareCard(pageOf("apple", "en")).caption).toBe("Button 44px, pill");
  });

  it("leaves out what the file does not have", () => {
    expect(shareCard(pageOf("discord", "en"))).toMatchObject({ button: null, caption: null, colors: [] });
  });

  it("has an address that changes with the language and with what is on it", () => {
    const page = pageOf("toss", "ko"), url = shareCardUrl(page);
    expect(url).toMatch(/^\/og\/brand\?id=toss&lang=ko&v=[0-9a-f]{10}$/);
    expect(shareCardUrl(pageOf("toss", "ko"))).toBe(url);
    expect(shareCardUrl({ ...page, strip: page.strip.slice(1) })).not.toBe(url);
  });

  it("can set every name: each letter is in the card's typeface, and each name fits", () => {
    // What scripts/build-og-fonts.py puts in: Latin with its accents, KS X 1001, a little punctuation and three Chinese characters.
    const korean = new TextDecoder("euc-kr"), letters = new Set<string>("–—‘’“”…·•×購物網");
    for (let c = 0x20; c < 0x180; c++) letters.add(String.fromCodePoint(c));
    for (let a = 0xb0; a < 0xc9; a++) for (let b = 0xa1; b < 0xff; b++) letters.add(korean.decode(new Uint8Array([a, b])));
    const names = [...REGISTRY.map((r) => [r.id, "en"] as const), ...KO_DETAIL_IDS.map((id) => [id, "ko"] as const)].map(([id, locale]) => shareCard(pageOf(id, locale)).name);
    for (const name of names) {
      expect([...name].filter((ch) => !letters.has(ch)), name).toEqual([]);
      const { lines, size } = fitName(name, NAME.beside, 112);
      expect(Math.max(...lines.map(unitsOf)) * size, name).toBeLessThanOrEqual(NAME.beside);
      expect(size, name).toBeGreaterThanOrEqual(34);
    }
  }, 120_000);
});
