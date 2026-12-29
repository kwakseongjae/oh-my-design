import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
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
  it("publishes what the page shows of Toss, hreflang, and verified OG card", async () => {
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
  }, 120_000);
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
    expect(use).toContain('href="#connect"');
    expect(html.match(/id="connect"/g)).toHaveLength(1);
    const ld = structured(html);
    expect(ld.map((x: { "@type": string }) => x["@type"])).toEqual(["Article", "BreadcrumbList"]);
    expect(ld[0].headline).toBe("Toss DESIGN.md");
    expect(ld[0].description).toBe((await generateMetadata(params("toss"))).description);
  });

  it("tells a search engine where the page stands: brands, its field, the brand", async () => {
    const crumbs = structured(await render("toss"))[1].itemListElement as { name: string; item: string }[];
    expect(crumbs.map((c) => [c.name, c.item])).toEqual([
      ["Brands", "https://oh-my-design.kr/design-systems"], ["Finance", "https://oh-my-design.kr/design-systems#fintech"], ["Toss", "https://oh-my-design.kr/design-systems/toss"],
    ]);
  });

  it("hands over the whole DESIGN.md, character for character, and does not print it", async () => {
    for (const id of ["toss", "discord"]) {
      const element = (await Page(params(id))) as ReactElement<{ children: ReactElement<{ children: ReactElement<{ designMd?: string }>[] }>[] }>;
      const page = element.props.children[1].props.children[1];
      expect(page.props.designMd, id).toBe(loadDetail(id)!.designMd);
      expect(await render(id), id).not.toContain("## Overview");
    }
  });

  it("has no section for what a reference does not record, and still ends as every page does", async () => {
    const html = await render("discord");
    expect([...html.matchAll(/<h2 id="([a-z]+)-heading"/g)].map((m) => m[1])).toEqual(["ask", "connect", "related", "full"]);
    expect(html).not.toContain("bp-strip");
    expect(html).not.toContain("bp-facts");
  });

  it("keeps the order of the approved page when everything is there", async () => {
    const html = await render("apple");
    expect([...html.matchAll(/<h2 id="([a-z]+)-heading"/g)].map((m) => m[1])).toEqual(["about", "type", "shape", "parts", "logo", "ask", "connect", "related", "full"]);
    expect(html).toContain("This is our reading of the file, not the company&#x27;s own words.");
  });

  it("shows the company's own files, and no community redrawing", async () => {
    expect(await render("11st")).toContain('src="/brand-svg/11st/symbol.svg"');
    const stripe = await render("stripe");
    expect(stripe).not.toMatch(/simpleicons/);
    expect(stripe).toContain('src="/logos/icons/stripe.svg"');
    // A site's icon is not a logo file to take away.
    expect(stripe).not.toContain('id="logo-heading"');
  });

  it("offers all nine agents, and says of one nobody here has connected that it is so", async () => {
    const connect = (await render("toss")).split('id="connect"')[1].split("</section>")[0];
    expect(connect.match(/role="radio"/g)).toHaveLength(9);
    expect(connect.split('aria-checked="true"')[1].split("</button>")[0]).toContain("<span>Claude Code</span>");
    for (const name of ["Claude", "Codex", "ChatGPT", "dots", "Muse", "Cursor", "Grok Bot", "Pickle"]) expect(connect, name).toContain(`<span>${name}</span></button>`);
    expect(connect).toContain("claude mcp add");
  });

  it("names the device's own face where a stand-in is for that", async () => {
    expect(await render("notion")).toContain("<small>for System font, Hangul, free</small>");
  });

  it("holds the whole file behind a closed line at its foot, with its links", async () => {
    const html = await render("toss"), foot = html.slice(html.indexOf('id="full-heading"'));
    expect(html).toMatch(/<details class="bp-full"><summary>/);
    expect(foot).toMatch(/^id="full-heading">Full DESIGN\.md</);
    expect(foot.match(/<a href="https:/g)!.length).toBeGreaterThan(3);
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it("offers four brands like it, each a card with a real link", async () => {
    const related = (await render("toss")).split('id="related-heading"')[1].split("</section>")[0];
    const hrefs = [...related.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toHaveLength(4);
    for (const h of hrefs) expect(h).toMatch(/^\/design-systems\/[a-z0-9.-]+$/);
    expect(related.match(/<small>Finance<\/small>/g)).toHaveLength(4);
  });

  it("says at the foot where the values were read", async () => {
    const foot = (await render("toss")).split("kit-rights")[1];
    expect(foot).toMatch(/Read on [\s\S]*toss\.im[\s\S]*, last on \d{4}-\d{2}-\d{2}\./);
    expect(foot).toContain("Ask for a removal");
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

  it("shows phones, each linking to the service's own screens page", async () => {
    const fx = makeScreensFixture("toss");
    try {
      vi.stubEnv("OMD_SCREENS_DIR", fx.root);
      vi.stubEnv("NODE_ENV", "development");
      const html = await render("toss");
      const section = html.split('id="screens"')[1].split("</section>")[0];
      expect(section).toMatch(/href="\/screens\/toss#[^"]+"/);
      expect(section).toContain("bp-shots");
      expect(section).toMatch(/<img[^>]*loading="lazy"/);
      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    } finally {
      fx.cleanup();
    }
  });
});
