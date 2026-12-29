import { existsSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AGENTS, untriedLine } from "@/data/agents";
import { FIELDS } from "@/data/brand-fields";
import { REGISTRY } from "@/data/registry.generated";
import { refusedBy } from "@/lib/brand-logos";
import { homeModel } from "@/lib/home.server";
import { NO_COUNTS } from "@/lib/popularity";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { Home } from "./home";

const pages = (["en", "ko"] as const).map((locale) => {
  const home = homeModel(locale, NO_COUNTS);
  return { locale, home, html: renderToStaticMarkup(<Home home={home} />) };
});

describe("the home page", () => {
  it("says what this is once, with counts from the catalog", () => {
    for (const { html, home } of pages) {
      expect(html.match(/<h1/g)).toHaveLength(1);
      expect(home.count).toBe(REGISTRY.length);
      expect(html).toContain(String(REGISTRY.length));
      expect(html).toContain(String(REGISTRY.length - 3));
      for (const n of Object.values(home.countries)) expect(html).toContain(String(n));
    }
    expect(pages[1].html).toContain("실제 서비스의 디자인을<br/>내 에이전트에게");
  });

  it("leads to the brands, a field, a search, every agent and the example, in the page's language", () => {
    for (const { locale, html, home } of pages) {
      const at = locale === "ko" ? "/ko" : "";
      expect(html).toContain(`<form class="hm-find" role="search" action="${at}/design-systems">`);
      expect(html).toContain('name="q"');
      expect(html).toContain(`href="${at}/design-systems#fields"`);
      expect(home.fields).toHaveLength(8);
      for (const f of home.fields) { expect(FIELDS).toHaveProperty(f.key); expect(html).toContain(`href="${at}/design-systems#${f.key}"`); }
      expect(home.popular).toHaveLength(8);
      for (const b of home.popular) expect(html).toContain(`href="${b.href}"`);
      for (const a of AGENTS) {
        const card = html.split(`href="${at}/connect#${a.id}"`)[1]?.split("</a>")[0] ?? "";
        expect(card, a.id).toContain(a.way[locale]);
        // The card of one that has not answered from this server says so; the others claim nothing.
        for (const said of ["Connected, no answer yet", "Not tried yet", "연결만 해 봄", "아직 연결해 보지 않음"]) expect(card.includes(said), `${a.id} ${said}`).toBe(said === untriedLine(a, locale, true));
      }
      expect(html).toContain(`href="${at}/design-systems/karrot"`);
    }
  });

  it("draws logos that are there, and none whose owner has said no", () => {
    for (const { home } of pages) {
      expect(home.around).toHaveLength(10);
      for (const { id, logo } of home.around) {
        expect(refusedBy(id), id).toBeFalsy();
        expect(existsSync(join(process.cwd(), "public", logo.src)), id).toBe(true);
      }
      expect(home.around.filter((l) => l.phone !== null)).toHaveLength(6);
    }
  });

  it("takes every value of the example from its file", () => {
    const { designMd } = loadDetail("karrot")!;
    for (const { html, home } of pages) {
      expect(designMd.startsWith(home.file)).toBe(true);
      const button = home.button!;
      // The states and the talk are one control, the company's own large button, not its marketing site's.
      expect([button.height, button.site]).toEqual(["52px", "seed-design.io"]);
      expect(html).not.toContain("height:36px");
      const said = /class="hm-it">([^<]+)</.exec(html)![1];
      expect(said).toContain(button.fill);
      expect(said).toContain(button.height);
      const shown = html.slice(html.indexOf('id="example-heading"'), html.indexOf("hm-shots"));
      const hexes = new Set([...shown.matchAll(/(?:--bg|--fg|background):(#[0-9a-f]{6})\b/gi)].map((m) => m[1].toLowerCase()));
      expect(hexes.size).toBeGreaterThan(4);
      for (const hex of hexes) expect(designMd.toLowerCase(), hex).toContain(hex);
    }
  });

  it("marks the talk as an example", () => {
    expect(pages[0].html).toMatch(/hm-made"><small>Example</);
    expect(pages[1].html).toMatch(/hm-made"><small>예시</);
  });
});
