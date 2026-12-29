import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LOGO_REMOVAL_URL } from "@/lib/brand-logos";
import { tileFor } from "@/lib/logo-picture.server";
import { BrandCard, type BrandCardData } from "./brand-card";
import { Mark } from "./mark";
import { RightsNote } from "./rights-note";
import { TopBar } from "./top-bar";

const brand = (id: string): BrandCardData => ({ id, name: id, kind: "쇼핑", href: `/ko/design-systems/${id}`, tile: tileFor(id) });

describe("the kit", () => {
  it("a brand card is one link that names the brand once, and its logo is a file as delivered", () => {
    const html = renderToStaticMarkup(createElement(BrandCard, { brand: brand("karrot") }));
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('src="/brand-svg/karrot/symbol.svg"');
    expect(html).not.toMatch(/alt="[^"]/);
  });

  it("a company that has only a wordmark shows it whole, on a tile that grows with it", () => {
    const html = renderToStaticMarkup(createElement(BrandCard, { brand: brand("samsung") }));
    expect(html).toContain('src="/brand-svg/samsung/wordmark.svg"');
    expect(html).toMatch(/data-wide="true" style="--span:[\d.]+"/);
  });

  it("a company without a logo here gets its recorded colours", () => {
    const html = renderToStaticMarkup(createElement(BrandCard, { brand: brand("kintone") }));
    expect(html).not.toContain("<img");
    expect(html).toMatch(/kit-lt"><u><i style="background:#/);
  });

  it("a logo that allows no effect has no glow, no rings and says so to the styles", () => {
    const logo = { src: "/x.svg", shape: "plain" as const, flat: true as const };
    const card = renderToStaticMarkup(createElement(BrandCard, { brand: { ...brand("karrot"), tile: { logo } } }));
    expect(card.match(/<img/g)).toHaveLength(1);
    expect(card).toContain('data-flat="true"');
    const mark = renderToStaticMarkup(createElement(Mark, { logo }));
    expect(mark).not.toContain("<i>");
    expect(mark).toContain('data-flat="true"');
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
});
