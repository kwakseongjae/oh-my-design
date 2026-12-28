import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LOGO_REMOVAL_URL } from "@/lib/brand-logos";
import { tileFor } from "@/lib/logo-picture.server";
import { BrandCard, ColourCard, type BrandCardData } from "./brand-card";
import { RightsNote } from "./rights-note";
import { SectionHead } from "./section-head";
import { TopBar } from "./top-bar";

const brand = (id: string): BrandCardData => ({ id, name: id, kind: "생활 서비스", href: `/ko/design-systems/${id}`, color: "#06c755", palette: ["#06c755", "#000000"], tile: tileFor(id) });

describe("the kit", () => {
  it("a brand card is one link that names the brand once, and its mark is decoration", () => {
    const html = renderToStaticMarkup(createElement(BrandCard, { brand: brand("karrot") }));
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('src="/brand-svg/karrot/symbol.svg"');
    expect(html).toMatch(/class="kit-mark"[^>]*aria-hidden="true"/);
  });

  it("a company that has only a wordmark shows it, whole, on either card", () => {
    for (const card of [BrandCard, ColourCard]) {
      const html = renderToStaticMarkup(createElement(card, { brand: brand("samsung") }));
      expect(html).toContain('src="/brand-svg/samsung/wordmark.svg"');
      expect(html).toMatch(/class="kit-mark" data-wide="true" style="--span:[\d.]+;--ratio:6\.\d+"/);
      expect(html).not.toContain("kit-colors");
    }
  });

  it("a company whose mark may not be shown gets its colours on the tile, on either card", () => {
    for (const card of [BrandCard, ColourCard]) {
      const html = renderToStaticMarkup(createElement(card, { brand: brand("line") }));
      expect(html).not.toContain("<img");
      expect(html).toContain('class="kit-colors"');
    }
  });

  it("the header leads to the connect page and to this page in the other language, and marks its section", () => {
    const html = renderToStaticMarkup(createElement(TopBar, { locale: "ko", section: "brands", hrefs: { ko: "/ko/x", en: "/x" } }));
    expect(html).toContain('href="/ko/connect"');
    expect(html).toMatch(/<a [^>]*data-on="true"[^>]*>브랜드<\/a>/);
    expect(html).toMatch(/<a href="\/x" hrefLang="en" lang="en">English<\/a>/);
    expect(html).toContain('href="#main"');
  });

  it("the rights note leads to the removal form", () => {
    expect(renderToStaticMarkup(createElement(RightsNote, { locale: "en" }))).toContain(LOGO_REMOVAL_URL.replaceAll("&", "&amp;"));
  });

  it("a section head without a line has none", () => {
    expect(renderToStaticMarkup(createElement(SectionHead, { id: "a", title: "A" }))).not.toContain("<p>");
  });
});
