import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Page, { generateMetadata } from "./page";
import { REGISTRY } from "@/data/registry.generated";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { makeScreensFixture } from "@/lib/screens/test-fixture";

const params = (id: string) => ({ params: Promise.resolve({ id }) });

// Hermetic: a local screens folder exported in the shell must not change what these assertions see.
beforeEach(() => vi.stubEnv("OMD_SCREENS_DIR", ""));
afterEach(() => vi.unstubAllEnvs());

describe("English canonical reference metadata", () => {
  it("publishes the reviewed Toss summary, hreflang, and verified OG card", async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ id: "toss" }) });
    expect(metadata.description).toContain("Toss Product Sans");
    expect(metadata.alternates?.canonical).toBe("/design-systems/toss");
    // Toss has a Korean page, so the pair is declared here and on /ko/design-systems/toss.
    expect(metadata.alternates?.languages).toEqual({
      en: "/design-systems/toss",
      ko: "/ko/design-systems/toss",
      "x-default": "/design-systems/toss",
    });
    expect(metadata.openGraph && "images" in metadata.openGraph ? metadata.openGraph.images : []).toBeTruthy();
  });

  it("declares no Korean twin for a reference without a Korean page", async () => {
    const solo = REGISTRY.find((r) => !hasKoDetailId(r.id))!;
    const metadata = await generateMetadata({ params: Promise.resolve({ id: solo.id }) });
    expect(metadata.alternates?.languages).toEqual({
      en: `/design-systems/${solo.id}`,
      "x-default": `/design-systems/${solo.id}`,
    });
  });

  it("titles the page '{Name} DESIGN.md' with a short suffix (owner decision 3, 2026-10-20)", async () => {
    const metadata = await generateMetadata(params("toss"));
    expect(metadata.title).toBe("Toss DESIGN.md — Colors, Typography, Components");
    expect(metadata.openGraph && "title" in metadata.openGraph ? metadata.openGraph.title : null).toBe(metadata.title);
  });

  it("names the brand by its registry name, not a native-script display name", async () => {
    // tossbank: name "Toss Bank", displayName "토스뱅크".
    const metadata = await generateMetadata(params("tossbank"));
    expect(metadata.title).toBe("Toss Bank DESIGN.md — Colors, Typography, Components");
  });

  it("keeps every title within 60 characters where the name allows it", async () => {
    for (const r of REGISTRY) {
      const title = String((await generateMetadata(params(r.id))).title);
      expect(title.startsWith(`${r.name || r.displayName} DESIGN.md`), r.id).toBe(true);
      if (title.length > 60) expect(title, r.id).toBe(`${r.name || r.displayName} DESIGN.md`);
    }
  });
});

const render = async (id: string) => renderToStaticMarkup(await Page(params(id)));
const structured = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((b) => JSON.parse(b[1]));

describe("English brand page body", () => {
  it("server-renders one h1 '{Name} DESIGN.md', the #use actions, and truthful JSON-LD", async () => {
    const html = await render("toss");
    const h1s = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/g) ?? [];
    expect(h1s).toHaveLength(1);
    expect(h1s[0]!.replace(/<[^>]+>/g, "")).toBe("Toss DESIGN.md");
    expect(html.match(/id="use"/g)).toHaveLength(1);
    const use = html.split('id="use"')[1].split("</div>")[0];
    expect(use).toContain("Copy DESIGN.md");
    expect(use).toContain("Download");
    expect(use).toContain('href="#give"');
    const ld = structured(html);
    expect(ld.map((x: { "@type": string }) => x["@type"])).toEqual(["Article", "BreadcrumbList"]);
    expect(ld[0].headline).toBe("Toss DESIGN.md");
    expect(ld[0].description).toBe((await generateMetadata(params("toss"))).description);
  });

  it("shows the same trail to a reader and to a search engine", async () => {
    const html = await render("toss");
    const trail = html.split('class="bp-crumb"')[1].split("</nav>")[0];
    const crumbs = structured(html)[1].itemListElement as { name: string; item: string }[];
    expect(crumbs.map((c) => c.name)).toEqual(["Brands", "Fintech", "Toss"]);
    expect([...trail.matchAll(/<li>(?:<a[^>]*>|<span[^>]*>)([^<]+)/g)].map((m) => m[1])).toEqual(crumbs.map((c) => c.name));
    for (const c of crumbs.slice(0, 2)) expect(trail).toContain(`href="${c.item.replace("https://oh-my-design.kr", "")}"`);
    expect(crumbs[2].item).toBe("https://oh-my-design.kr/design-systems/toss");
  });

  it("keeps the whole DESIGN.md in the HTML, character for character", async () => {
    for (const id of ["toss", "discord"]) {
      const html = await render(id);
      const text = html.split('id="design-md"')[1].split(">").slice(1).join(">").split("</div>")[0]
        .replace(/<[^>]+>/g, "").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
      expect(text, id).toBe(loadDetail(id)!.designMd);
    }
  });

  it("has no section for what a reference does not record", async () => {
    const html = await render("discord");
    for (const id of ["parts-heading", "type-heading", "screens-heading"]) expect(html).not.toContain(`id="${id}"`);
    expect(html).not.toContain("bp-strip");
    expect(html).toContain('id="md-heading"');
    // Its values come from prose nobody re-checked, and the text for an agent says so.
    expect(html).toContain("These values have not been re-checked.");
  });

  it("shows only marks the company allows, and says why another is missing", async () => {
    expect(await render("11st")).toContain('src="/brand-svg/11st/symbol.svg"');
    const stripe = await render("stripe");
    expect(stripe).not.toMatch(/simpleicons/);
    expect(stripe).toContain('src="/logos/icons/stripe.svg"');
    for (const id of ["line", "cybozu", "kintone", "loglass"]) {
      const html = (await render(id)).split('id="related-heading"')[0];
      const pictures = [...html.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => m[1]);
      expect(pictures.filter((src) => /brand-svg|logos\/icons/.test(src)), id).toEqual([]);
      expect(html.includes("logo is not shown here."), id).toBe(true);
    }
  });

  it("offers four brands like it, each a card with a real link", async () => {
    const related = (await render("toss")).split('id="related-heading"')[1].split("</section>")[0];
    const hrefs = [...related.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toHaveLength(4);
    for (const h of hrefs) expect(h).toMatch(/^\/design-systems\/[a-z0-9.-]+$/);
    expect(related).toContain("Fintech");
  });
});

describe("the screens section", () => {
  it("is absent without screens, and a local folder never reaches production", async () => {
    expect(await render("toss")).not.toContain('id="screens"');
    const fx = makeScreensFixture("toss");
    try {
      vi.stubEnv("OMD_SCREENS_DIR", fx.root);
      vi.stubEnv("NODE_ENV", "production");
      expect(await render("toss")).not.toContain('id="screens"');
    } finally {
      fx.cleanup();
    }
  });

  it("shows a desktop window and phones, each linking to the service's own screens page", async () => {
    const fx = makeScreensFixture("toss");
    try {
      vi.stubEnv("OMD_SCREENS_DIR", fx.root);
      vi.stubEnv("NODE_ENV", "development");
      const html = await render("toss");
      const section = html.split('id="screens"')[1].split("</section>")[0];
      expect(section).toContain('href="/screens/toss"');
      expect(section).toContain("bp-window");
      expect(section).toContain("bp-phones");
      expect(section).toMatch(/<img[^>]*loading="lazy"/);
      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    } finally {
      fx.cleanup();
    }
  });
});
