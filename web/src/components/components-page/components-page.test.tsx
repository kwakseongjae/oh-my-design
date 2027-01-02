import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { componentsPage } from "@/lib/components-page.server";
import { PRESSES } from "@/lib/parts/kinds";
import { brandPage } from "@/lib/brand-page/page.server";
import { BrandPage } from "@/components/brand-page/brand-page";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { ComponentsPage } from "./components-page";
import { COMPONENTS_COPY } from "./copy";
import { Drawing } from "./drawing";
import { keptDrawing } from "./kept-drawings";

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
      expect(page.seen[view], view).toBe(companies.size);
      expect(html).toContain(t.sub(companies.size));
    }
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
    for (const { part, company } of page.sections.flatMap((s) => s.parts)) expect(html, `${company.id} ${part.name}`).toContain(`<small>${t.height(part.tall)}</small>`);
    expect(html.match(/class="bp-fit" aria-hidden="true"/g)!.length + PRESSES.length).toBe(links.length);
    const toss = loadDetail("toss")!;
    expect(renderToStaticMarkup(<BrandPage page={brandPage(toss, "Toss", locale)} designMd={toss.designMd} />)).toContain('<section id="components"');
  });

  it("has each drawing in the HTML under a name of its own, and only the name in React's data", () => {
    const names = [...html.matchAll(/data-drawing="([^"]+)"/g)].map((m) => m[1]), parts = page.sections.flatMap((s) => s.parts);
    expect(new Set(names).size).toBe(parts.length); expect(names).toHaveLength(parts.length);
    for (const { part } of parts) expect(html).toContain(part.html);
    expect(Drawing({ id: `${locale}/one`, html: "<b>drawn</b>" }).props).toEqual({ id: `${locale}/one` });
    expect(keptDrawing(`${locale}/one`)).toBe("<b>drawn</b>"); expect(() => keptDrawing("nobody")).toThrow();
  });

  it("lets a button be pressed only where its press was read, outside its link", () => {
    expect(html.match(/<button type="button" class="bp-fit cp-live"/g)).toHaveLength(PRESSES.length);
    for (const cell of html.split('<li class="cp-cell"').filter((c) => c.includes("cp-live"))) {
      expect(cell.indexOf("</button>")).toBeLessThan(cell.indexOf("<a "));
      // who speaks to the page says the words one sees
      const seen = cell.split("<button")[1].split("</button>")[0].replace(/^[^>]*>/, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      expect(seen).not.toBe(""); expect(cell.match(/aria-label="([^"]+)"/)![1].startsWith(seen)).toBe(true);
    }
  });

  it("says that the drawings are ours, and that a stand-in is not the company's typeface", () => {
    const words = html.replaceAll("&#x27;", "'"); expect(words).toContain(t.note); expect(words).toContain(t.faces);
    expect(t.faces).toMatch(/substitute|대체 서체/);
  });
});
