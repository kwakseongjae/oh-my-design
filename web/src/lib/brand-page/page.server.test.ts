import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { BRAND_PAGE_COPY, ownLine, typeLines } from "@/components/brand-page/copy";
import { REGISTRY } from "@/data/registry.generated";
import { LOGO_BY_ID, refusedBy } from "@/lib/brand-logos";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { brandPage, partsOf, typeRows } from "./page.server";
import { isSystemFace, type ComponentSample } from "./recorded";

/** Every reference through both pages: what holds for all of them, not for a chosen few. */
describe("every brand page", () => {
  const pages = REGISTRY.flatMap((r) => {
    const detail = loadDetail(r.id)!;
    return (hasKoDetailId(r.id) ? (["en", "ko"] as const) : (["en"] as const)).map((locale) => ({ md: detail.designMd.toLowerCase(), page: brandPage(detail, r.name, locale) }));
  });

  it("shows no value its file does not have", () => {
    for (const { md, page } of pages) {
      for (const c of page.strip) expect(md, `${page.id} ${c.name}`).toContain(c.hex);
      for (const f of page.facts) {
        if (f.kind === "lead") expect(md, page.id).toContain(f.value.toLowerCase());
        if (f.kind === "height") expect(md, `${page.id} height`).toContain(String(parseFloat(f.value)));
      }
      for (const hex of page.message.match(/#[0-9a-f]{6}\b/gi) ?? []) expect(md, `${page.id} message ${hex}`).toContain(hex.toLowerCase());
    }
  });

  it("fits its places: ten colours without a repeat, facts in full rows, three parts, four sizes, four brands", () => {
    for (const { page } of pages) {
      expect(new Set(page.strip.map((c) => c.hex)).size, page.id).toBe(page.strip.length);
      const names = page.strip.flatMap((c) => (c.label ? [c.label] : []));
      expect(new Set(names).size, page.id).toBe(names.length);
      expect(page.strip.length, page.id).toBeLessThanOrEqual(10);
      expect([0, 1, 2, 3, 4, 8], page.id).toContain(page.facts.length);
      expect(page.parts?.shown.length ?? 1, page.id).toBeLessThanOrEqual(3);
      expect(page.type?.rows.length ?? 0, page.id).toBeLessThanOrEqual(4);
      expect(page.near, page.id).toHaveLength(4);
      expect(page.near.some((n) => n.id === page.id), page.id).toBe(false);
    }
  });

  it("draws only logo files that exist, and none where the company refuses", () => {
    for (const { page } of pages) {
      const cards = page.logos && !page.logos.refused ? page.logos.cards : [];
      for (const card of cards) expect(existsSync(join(process.cwd(), "public", card.picture.src)), card.picture.src).toBe(true);
      expect(page.logos?.refused ?? false, page.id).toBe(refusedBy(page.id) !== null);
      if (refusedBy(page.id)) expect(page.picture, page.id).toBeNull();
    }
  });

  it("offers a download only for a logo file whose licence is on record, never for a site's icon", () => {
    let icons = 0, files = 0;
    for (const { page } of pages) {
      if (!page.logos || page.logos.refused) continue;
      const recorded = Object.values(LOGO_BY_ID.get(page.id)?.variants ?? {});
      for (const card of page.logos.cards) {
        if (page.logos.icon) { icons++; expect(card.download, page.id).toBeNull(); continue; }
        files++;
        expect(card.download, page.id).toBe("SVG");
        expect(recorded.some((v) => v.license && card.picture.src === "/" + v.ref), card.picture.src).toBe(true);
      }
    }
    expect(Math.min(icons, files)).toBeGreaterThan(0);
  });

  it("says a sample is set in a face only when it is, and names the face that really loads", () => {
    for (const { page } of pages) {
      if (!page.type) continue;
      const { rows, faces } = page.type;
      const t = BRAND_PAGE_COPY[page.locale].type;
      const { rest = "" } = typeLines(t, page.type);
      const set = [...new Set(rows.flatMap((r) => (r.specimen ? [r.specimen.css] : [])))];
      const named = faces.filter((f) => !isSystemFace(f.family));
      if (rest.includes(t.drawn)) expect([set.length, named.every((f) => f.live === set[0])], page.id).toEqual([1, true]);
      if (rest.includes(t.bars(1)) || rest.includes(t.bars(2))) expect(named.some((f) => f.live) || set.length > 0, page.id).toBe(false);
      for (const f of faces) {
        if (f.edition) expect(page.stylesheets.some((href) => decodeURIComponent(href).includes(f.edition!.name)), `${page.id} ${f.name}`).toBe(true);
        // A recorded system font is never dropped beside a named face.
        if (isSystemFace(f.family) && named.length) expect(rest, page.id).toMatch(page.locale === "ko" ? /시스템 글꼴/ : /system font/);
      }
    }
  });

  it("tells LINE's product font from its brand face, and the edition of the brand face it draws", () => {
    const line = pages.find(({ page }) => page.id === "line" && page.locale === "ko")!.page;
    expect(typeLines(BRAND_PAGE_COPY.ko.type, line.type!)).toEqual({ lead: "LINE Seed.", rest: "기본 글꼴은 보는 기기의 시스템 글꼴입니다. LINE Seed의 견본은 Google Fonts에 있는 LINE Seed JP 판입니다." });
    // Pretendard comes from another host under its "Variable" name: the same face, so there is no edition to name.
    for (const { page } of pages) for (const f of page.type?.faces ?? []) if (/^Pretendard/.test(f.family)) expect(f.edition, page.id).toBeUndefined();
  });

  it("says when a control's label is set in this site's own face", () => {
    const toss = pages.find(({ page }) => page.id === "toss" && page.locale === "ko")!.page.parts!.shown.map((p) => p.sample);
    expect(toss.every((s) => !s.family)).toBe(true);
    expect(ownLine(BRAND_PAGE_COPY.ko.parts, toss)).toContain("이 사이트의 값입니다: 글꼴");
  });

  it("has somewhere to go for the link to the components", () => {
    for (const { md, page } of pages) if (page.parts?.total) expect(md, page.id).toMatch(/^## components[ \t]*$/m);
  });

  it("leaves no empty word in the text for an agent", () => {
    for (const { page } of pages) expect(page.message, page.id).not.toMatch(/undefined|null|NaN|, ,|\n\n|\[FILL IN\]/);
  });
});

describe("choosing what to show", () => {
  const part = (name: string, extra: Partial<ComponentSample> = {}): ComponentSample => ({ type: "button", name, fill: "#" + name.length.toString(16).padStart(6, "0"), text: "#ffffff", radius: "8px", height: "40px", states: [], ...extra });

  it("takes the main button, one unlike it, then a field; never the same look twice, never a size it does not know", () => {
    const field = part("search", { type: "input" });
    const twin = { ...part("cta"), name: "cta-copy" };
    const kinds = partsOf([part("cta"), twin, part("ghost-button"), part("floating", { height: undefined }), field], ["cta"]).map((p) => [p.kind, p.sample.name]);
    expect(kinds).toEqual([["main", "cta"], ["secondary", "ghost-button"], ["input", "search"]]);
  });

  it("spreads four sizes over the scale and keeps the body text among them", () => {
    const scale = [48, 34, 24, 20, 18, 16, 14, 12].map((size) => ({ name: size === 16 ? "body" : `t${size}`, size }));
    const rows = typeRows(scale);
    expect(rows).toHaveLength(4);
    expect(rows[0].size).toBe(48);
    expect(rows.map((r) => r.name)).toContain("body");
  });
});
