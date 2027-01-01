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

  it("titles the page in the words people look for it with (owner, 2026-12-30)", async () => {
    const metadata = await generateMetadata(params("toss"));
    expect(metadata.title).toBe("Toss design system — colors, fonts, buttons (DESIGN.md)");
    expect(metadata.openGraph && "title" in metadata.openGraph ? metadata.openGraph.title : null).toBe(metadata.title);
  });

  it("names the brand by its registry name, not a native-script display name", async () => {
    // tossbank: name "Toss Bank", displayName "토스뱅크".
    const metadata = await generateMetadata(params("tossbank"));
    expect(metadata.title).toBe("Toss Bank design system — colors, fonts (DESIGN.md)");
  });

  it("keeps every title within 60 characters where the name allows it", async () => {
    for (const r of REGISTRY) {
      const title = String((await generateMetadata(params(r.id))).title), head = `${r.name || r.displayName} design system`;
      expect(title.startsWith(head), r.id).toBe(true);
      if (title.length > 60) expect(title, r.id).toBe(`${head} (DESIGN.md)`);
    }
    // Only what the page has: this one's file has no values that were read.
    expect(String((await generateMetadata(params("discord"))).title)).toBe("Discord design system (DESIGN.md)");
  }, 120_000);
});

const render = async (id: string) => renderToStaticMarkup(await Page(params(id)));
const structured = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((b) => JSON.parse(b[1]));

describe("English brand page body", () => {
  it("links the company's own design site whenever it is not one of the pages named before it", async () => {
    const link = (html: string) => [...html.split("bp-source")[1].split("</p>")[0].matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]);
    // On a site the values were read on, but another page of it.
    expect(link(await render("baemin"))).toEqual(expect.arrayContaining([["https://www.woowahan.com/", "woowahan.com"], ["https://www.woowahan.com/fonts", "Official design site"]]));
    expect(link(await render("coupang")).at(-1)).toEqual(["https://news.coupang.com/coupang-media-assets-brand-guidelines-eng/", "Official design site"]);
    // The very page that was read, with or without its last slash: named once.
    expect(link(await render("ing")).map(([, name]) => name)).toEqual(["ing.nl"]);
    expect(link(await render("line")).map(([, name]) => name)).toEqual(["line.me", "designsystem.line.me", "lycorp.co.jp"]);
    // A made-up address that only tested the site is never the link, nor cited; the site's own front is.
    expect(JSON.stringify(structured(await render("otto"))[0].citation)).toMatch(/designsystem\.otto\.de\/"/);
    expect(JSON.stringify(structured(await render("otto")))).not.toContain("does-not-exist");
    expect(link(await render("otto"))).toEqual([["https://www.otto.de/", "otto.de"], ["https://designsystem.otto.de", "Official design site"]]);
  });

  it("says nothing of a face before its file has come, and gives in numbers what it cannot draw", async () => {
    const qraft = await render("qraft"), doda = await render("doda");
    expect(qraft).toContain("bp-part");
    expect(qraft).not.toContain("Noto Sans elsewhere");
    const told = doda.split('class="bp-told"');
    expect(told).toHaveLength(2);
    expect(told[1].split("</dl>")[0].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).toBe(" Label #ffffff Padding 0px Hovered, Pressed #ff8340 ".replace(/^ /, "> "));
    expect(doda).toContain("a value needed to draw it is not on record");
  });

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

  it("has no section for what a reference does not record, and still ends in three", async () => {
    const html = await render("discord");
    expect([...html.matchAll(/<h2 id="([a-z]+)-heading"/g)].map((m) => m[1])).toEqual(["ask", "connect", "related"]);
    expect(html).not.toContain("bp-strip");
    expect(html).not.toContain("bp-facts");
  });

  it("keeps the order of the approved page when everything is there", async () => {
    const html = await render("apple");
    expect([...html.matchAll(/<h2 id="([a-z]+)-heading"/g)].map((m) => m[1])).toEqual(["about", "colours", "drawn", "type", "shape", "parts", "logo", "ask", "connect", "related"]);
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
    for (const name of ["Claude", "Codex", "ChatGPT", "dots", "Muse", "Grok Build", "Grok Bot", "Pickle"]) expect(connect, name).toContain(`<span>${name}</span></button>`);
    expect(connect).toContain("claude mcp add");
  });

  it("names the device's own face where a stand-in is for that", async () => {
    expect(await render("notion")).toContain("<small>for System font, Hangul, free</small>");
  });

  it("offers four brands like it, each a card with a real link", async () => {
    const related = (await render("toss")).split('id="related-heading"')[1].split("</section>")[0];
    const hrefs = [...related.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toHaveLength(4);
    for (const h of hrefs) expect(h).toMatch(/^\/design-systems\/[a-z0-9.-]+$/);
    expect(related.match(/<small>Finance<\/small>/g)).toHaveLength(4);
  });

  it("says under the values where and when they were read", async () => {
    const foot = (await render("toss")).split("bp-source")[1];
    expect(foot).toMatch(/Read on [\s\S]*toss\.im[\s\S]*, from July 11, 2026 to January 1, 2027\./);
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
