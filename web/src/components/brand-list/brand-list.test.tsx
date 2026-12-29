import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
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
