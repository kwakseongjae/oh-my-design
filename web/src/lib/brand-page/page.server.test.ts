import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { REGISTRY } from "@/data/registry.generated";
import { refusedBy } from "@/lib/brand-logos";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { brandPage, partsOf, typeRows } from "./page.server";
import type { ComponentSample } from "./recorded";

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
      expect(new Set(page.strip.map((c) => c.label)).size, page.id).toBe(page.strip.length);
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
