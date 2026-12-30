import { readFileSync } from "node:fs";
import { parseFragment } from "parse5";
import * as switcher from "@/components/brand-a/locale-switch";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { SITE_LOCALES } from "@/lib/i18n/site-locales";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FAQ_PATH } from "@/components/kit/paths";
import { FIELDS } from "@/data/brand-fields";
import { GO_LINKS } from "@/data/go-links";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { brandList } from "@/lib/brand-list.server";
import { COLLECTIONS } from "@/lib/collections";
import { detailHrefFor } from "@/lib/i18n/ko-detail";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import mostUsed from "@/data/most-used.json";
import { NO_COUNTS } from "@/lib/popularity";
import { BrandList } from "./brand-list";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }), usePathname: () => "/design-systems" }));

const counts = { installs: { toss: 9, karrot: 5, apple: 5 }, views: { apple: 7, karrot: 3, kakao: 1 } };
const html = { en: renderToStaticMarkup(<BrandList locale="en" list={brandList("en", counts)} jsonLd={{}} />), ko: renderToStaticMarkup(<BrandList locale="ko" list={brandList("ko", counts)} jsonLd={{}} />) };

describe("the list of brands", () => {
  it.each(["en", "ko"] as const)("%s: every reference is a link in the HTML, in the section of its one field", (locale) => {
    const main = html[locale];
    const wanted = REGISTRY.map((r) => detailHrefFor(locale, r.id, hasKoDetailId(r.id)));
    const sections = Object.keys(FIELDS).map((key) => main.split(`<section id="${key}"`)[1]?.split("</section>")[0] ?? "");
    const linked = sections.flatMap((s) => [...s.matchAll(/<a class="kit-card kit-brand" [^>]*href="([^"]+)"|<a [^>]*href="([^"]+)"[^>]*class="kit-card kit-brand"/g)].map((m) => m[1] ?? m[2]));
    expect(linked.slice().sort()).toEqual(wanted.slice().sort());
    for (const key of Object.keys(FIELDS)) expect(main, key).toContain(`href="#${key}"`);
    expect(main.match(/<h1[ >]/g)).toHaveLength(1);
  });

  it("puts the most used first: installs, then views, and the same list when nothing is counted", () => {
    expect(brandList("ko", counts).popular.slice(0, 4)).toEqual(["toss", "apple", "karrot", "kakao"]);
    expect(brandList("ko", counts).popular).toHaveLength(8);
    // Nothing counted: the order last seen on the live list, not an alphabet under "most used".
    for (const locale of ["ko", "en"] as const) expect(brandList(locale, NO_COUNTS).popular).toEqual(mostUsed.ids.slice(0, 8));
    expect(mostUsed.ids.filter((id) => !REGISTRY.some((r) => r.id === id))).toEqual([]);
    const still = brandList("ko", NO_COUNTS).rows.map((r) => r.id);
    expect(still).toEqual(brandList("ko", NO_COUNTS).rows.map((r) => r.id));
    // Korean companies come first on the Korean page then.
    expect(REGISTRY_BY_ID[still[0]].country).toBe("KR");
  });

  it("knows a company by its other names", () => {
    const toss = brandList("en", NO_COUNTS).rows.find((r) => r.id === "toss")!;
    expect(toss.name).toBe("Toss");
    expect(toss.terms).toContain("토스");
  });

  it("still opens the addresses from before the fields", () => {
    const { groups } = brandList("en", NO_COUNTS), ko = brandList("ko", NO_COUNTS).groups;
    for (const c of COLLECTIONS) expect(groups.find((g) => g.param === "collection" && g.value === c.slug)?.ids.length, c.slug).toBeGreaterThan(0);
    for (const c of new Set(REGISTRY.map((r) => r.category))) expect(ko.find((g) => g.param === "domain" && g.value === c)?.ids.length, c).toBeGreaterThan(0);
    expect(ko.filter((g) => g.param === "region").flatMap((g) => g.ids)).toHaveLength(REGISTRY.length);
    // Links the owner has posted (data/go-links.ts) name a region.
    const posted = Object.values(GO_LINKS).filter((l) => l.to.startsWith("/ko/design-systems?")).map((l) => new URL(l.to, "https://x").searchParams);
    expect(posted.length).toBeGreaterThan(0);
    for (const params of posted) for (const [param, value] of params) if (param !== "utm_source" && !param.startsWith("utm")) expect(ko.some((g) => g.param === param && g.value === value), `${param}=${value}`).toBe(true);
  });
});

describe("kit navigation", () => {
  it("S10: each kit skip link lands on a main landmark and keeps its contrasting text", () => {
    for (const page of Object.values(html)) expect(page.match(/<main id="main"/g)).toHaveLength(1);
    const src = (path: string) => readFileSync(`src/${path}`, "utf8");
    for (const path of ["components/home/home", "components/connect/connect-page", "components/logos/logos-page",
      "app/(en)/design-systems/[id]/page", "app/(ko)/ko/design-systems/[id]/page"]) {
      expect(src(path + ".tsx").match(/<main id="main"/g), path).toHaveLength(1);
    }
    expect(src("components/kit/kit.css")).toMatch(/\.kit \.sq-skip\s*\{[^}]*color:\s*var\(--sq-paper\)/);
  });

  it("S11: a closed combobox has no dangling references", () => {
    for (const page of Object.values(html)) {
      const input = page.match(/<input [^>]*role="combobox"[^>]*>/)?.[0];
      expect(input).toContain('aria-expanded="false"');
      expect(input).not.toMatch(/aria-controls|aria-activedescendant/);
    }
  });

  it("S13: JSON-LD survives HTML parsing even with a closing tag in a company name", () => {
    const jsonLd = { name: "A </script> <b>B</b> & C" };
    const page = renderToStaticMarkup(<BrandList locale="en" list={brandList("en", NO_COUNTS)} jsonLd={jsonLd} />);
    const script = parseFragment(page).childNodes.find((n) => n.nodeName === "main" || n.nodeName === "div");
    if (!script || !("childNodes" in script)) throw new Error("Missing page body");
    const data = script.childNodes.find((n) => n.nodeName === "script");
    if (!data || !("childNodes" in data)) throw new Error("Missing JSON-LD");
    const text = data.childNodes[0];
    if (!("value" in text)) throw new Error("Missing JSON-LD text");
    expect(text.value).not.toContain("<");
    expect(JSON.parse(text.value)).toEqual(jsonLd);
  });

  it("brief 13.6: the footer links to the FAQ, introduction and localized docs", () => {
    for (const locale of ["en", "ko"] as const) {
      const footer = html[locale].split("<footer")[1];
      for (const href of [FAQ_PATH[locale], "/what-is-design-md", `/docs/${locale}`]) expect(footer).toContain(`href="${href}"`);
    }
  });

  it("L1: every footer choice uses the same remembering link as the mobile menu", () => {
    const link = vi.spyOn(switcher, "LocaleLink");
    try {
      renderToStaticMarkup(<SiteFooterA locale="ko" current="ko" />);
      expect(link.mock.calls.map(([props]) => props.to)).toEqual(SITE_LOCALES);
    } finally {
      link.mockRestore();
    }
  });
});
