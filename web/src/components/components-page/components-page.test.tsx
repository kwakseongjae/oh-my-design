import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { componentsPage } from "@/lib/components-page.server";
import { PRESSES } from "@/lib/parts/kinds";
import { brandPage } from "@/lib/brand-page/page.server";
import { BrandPage } from "@/components/brand-page/brand-page";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { ComponentsPage } from "./components-page";
import { COMPONENTS_COPY } from "./copy";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }), usePathname: () => "/components" }));

describe.each(["en", "ko"] as const)("the page of components, %s", (locale) => {
  const page = componentsPage(locale), html = renderToStaticMarkup(<ComponentsPage page={page} />), t = COMPONENTS_COPY[locale];

  it("counts what one sees, on a wide window and on a phone", () => {
    for (const view of ["wide", "phone"] as const) {
      const other = view === "wide" ? "phone" : "wide";
      for (const { kind, count } of page.sections) {
        const section = html.split('<section id="').find((s) => s.startsWith(`kind-${kind}"`))!.split("</section>")[0], cells = section.match(/<li class="cp-cell"[^>]*>/g)!;
        expect(cells.filter((c) => !c.includes(`data-on="${other}"`)), `${kind} ${view}`).toHaveLength(count[view]);
        expect(section.split("</h2>")[0]).toContain(`>${count[view]}</small>`);
      }
      const companies = new Set(page.sections.flatMap((s) => s.parts.filter((p) => !p.view || p.view === view).map((p) => p.company.id)));
      expect(companies.size, view).toBe(page.companies.length);
    }
    expect(html).toContain(t.sub(page.companies.length));
  });

  it("stacks the bars from light to dark and has one heading for each kind", () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect([...html.matchAll(/<h2 id="kind-([a-z]+)-heading"/g)].map((m) => m[1])).toEqual(["bar", "button", "open", "card", "field", "tab", "row"]);
    const dark = page.sections[0].parts.filter((p) => p.view === "wide").map((p) => p.dark);
    expect(dark).toEqual([...dark].sort((a, b) => Number(a) - Number(b)));
  });

  it("names each part once, leads to the components of its company, and keeps its drawing from being read", () => {
    const links = [...html.matchAll(/<a class="cp-go" href="([^"]+)">(.*?)<\/a>/g)];
    expect(links).toHaveLength(page.sections.reduce((sum, s) => sum + s.parts.length, 0));
    for (const [, href, inside] of links) { expect(href).toMatch(/^(?:\/ko)?\/design-systems\/[a-z0-9.-]+#components$/); expect(inside).toContain("sr-only"); }
    expect(html.match(/class="bp-fit" aria-hidden="true"/g)!.length + PRESSES.length).toBe(links.length);
    const toss = loadDetail("toss")!;
    expect(renderToStaticMarkup(<BrandPage page={brandPage(toss, "Toss", locale)} designMd={toss.designMd} />)).toContain('<section id="components"');
  });

  it("lets a button be pressed only where its press was read, outside its link", () => {
    expect(html.match(/<button type="button" class="bp-fit cp-live"/g)).toHaveLength(PRESSES.length);
    for (const cell of html.split('<li class="cp-cell"').filter((c) => c.includes("cp-live"))) expect(cell.indexOf("</button>")).toBeLessThan(cell.indexOf("<a "));
  });

  it("says that the drawings are ours, and that a stand-in is not the company's typeface", () => {
    const words = html.replaceAll("&#x27;", "'"); expect(words).toContain(t.note); expect(words).toContain(t.faces);
    expect(t.faces).toMatch(/substitute|대체 서체/);
  });
});
