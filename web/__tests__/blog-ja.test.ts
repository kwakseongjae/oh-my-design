import { afterEach, describe, expect, it, vi } from "vitest";
import { join } from "path";

/**
 * The Japanese edition of the blog. No Japanese post is published yet, so the first block asserts
 * that it shows up nowhere; the second loads the fixture post in __tests__/fixtures/blog (a ja.md
 * with no Korean or English twin) through BLOG_FIXTURE_DIR and checks every surface that names it.
 */

const FIXTURES = join(process.cwd(), "__tests__", "fixtures", "blog");
const SLUG = "ja-edition-fixture";

async function load(withFixture: boolean) {
  vi.resetModules();
  if (withFixture) vi.stubEnv("BLOG_FIXTURE_DIR", FIXTURES);
  const [posts, metadata, feed, sitemap, robots, jaFeed, view, react, server] = await Promise.all([
    import("@/lib/blog/posts"),
    import("@/lib/blog/metadata"),
    import("@/lib/blog/feed"),
    import("@/app/(en)/blog/sitemap.xml/route"),
    import("@/app/(en)/blog/robots.txt/route"),
    import("@/app/(en)/blog/ja/feed.xml/route"),
    import("@/components/blog/index-view"),
    import("react"),
    import("react-dom/server"),
  ]);
  const index = (locale: "ko" | "en" | "ja") =>
    server.renderToStaticMarkup(react.createElement(view.BlogIndexView, { locale }));
  return { posts, metadata, feed, sitemap, robots, jaFeed, index };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("blog, Japanese edition, with no Japanese post", () => {
  it("is published nowhere: indexes, hreflang, sitemap, robots, feed", async () => {
    const { posts, metadata, sitemap, robots, jaFeed, index } = await load(false);
    expect(posts.getBlogLocales()).toEqual(["ko", "en"]);
    expect(Object.keys(metadata.blogIndexMetadata("ko").alternates?.languages ?? {})).toEqual(["ko", "en", "x-default"]);
    const xml = await sitemap.GET().text();
    expect(xml).not.toMatch(/\/ja[/<"]/);
    expect(xml).not.toContain('hreflang="ja"');
    expect(await robots.GET().text()).not.toContain("/ja/feed.xml");
    expect(jaFeed.GET().status).toBe(404);
    for (const locale of ["ko", "en"] as const) {
      const html = index(locale);
      expect(html, locale).not.toContain("/blog/ja");
      expect(html, locale).not.toContain('class="sq-xlink" hrefLang="ja"');
    }
  });
});

describe("blog, Japanese edition, with a ja-only post (fixture)", () => {
  it("publishes ja and lists the fixture as a Japanese-only post", async () => {
    const { posts } = await load(true);
    expect(posts.getBlogLocales()).toEqual(["ko", "en", "ja"]);
    expect(posts.getPostLocales(SLUG)).toEqual(["ja"]);
    expect(posts.getPost(SLUG)?.locale).toBe("ja");
    expect(posts.getAllPosts("ja").map((p) => p.slug)).toEqual([SLUG]);
  });

  it("gives the post hreflang for itself only, with x-default on itself", async () => {
    const { metadata } = await load(true);
    const meta = metadata.blogPostMetadata(SLUG, "ja");
    expect(meta.alternates?.canonical).toBe("https://oh-my-design.kr/blog/ja/" + SLUG);
    expect(meta.alternates?.languages).toEqual({
      ja: "https://oh-my-design.kr/blog/ja/" + SLUG,
      "x-default": "https://oh-my-design.kr/blog/ja/" + SLUG,
    });
    expect((meta.openGraph as Record<string, unknown>).locale).toBe("ja_JP");
    expect(metadata.blogPostJsonLd(SLUG, "ja")?.inLanguage).toBe("ja");
    // no cover yet, so the drawn card stands in
    expect(metadata.blogPostJsonLd(SLUG, "ja")?.image).toContain("/og/blog?slug=" + SLUG + "&locale=ja");
    // an existing post keeps its pair and its Korean x-default
    expect(Object.keys(metadata.blogPostMetadata("baemin-typography-decisions", "ko").alternates?.languages ?? {})).toEqual(["ko", "en", "x-default"]);
    // every index names the three indexes
    expect(Object.keys(metadata.blogIndexMetadata("ja").alternates?.languages ?? {})).toEqual(["ko", "en", "ja", "x-default"]);
  });

  it("lists the reader's own posts first and badges the rest with their language", async () => {
    const { index } = await load(true);
    const cards = (html: string) =>
      [...html.matchAll(/<a class="bh-card" lang="([a-z]+)" href="([^"]+)"|<a href="([^"]+)" class="bh-card" lang="([a-z]+)"/g)].map((m) => [m[1] ?? m[4], m[2] ?? m[3]]);
    const ja = index("ja");
    expect(ja).toContain('<main id="main" class="bh" lang="ja">');
    expect(ja).toContain('<h1 class="bh-title">oh-my-designブログ</h1>');
    const jaCards = cards(ja);
    expect(jaCards[0]).toEqual(["ja", "/blog/ja/" + SLUG]);
    // a ko+en post is shown to a Japanese reader in English
    expect(jaCards.slice(1).every(([l]) => l === "en")).toBe(true);
    expect(ja).toContain('<span class="bh-badge">EN</span>');
    const ko = index("ko");
    const koCards = cards(ko);
    expect(koCards.at(-1)).toEqual(["ja", "/blog/ja/" + SLUG]);
    expect(ko).toContain('<span class="bh-badge">JA</span>');
    // the language switch now offers both other indexes, each in its own language
    expect(ko).toMatch(/<a class="sq-xlink" hrefLang="en" aria-label="Read in English" href="\/blog\/en">EN<\/a>|<a href="\/blog\/en" class="sq-xlink" hrefLang="en" aria-label="Read in English">EN<\/a>/);
    expect(ko).toMatch(/href="\/blog\/ja"[^>]*>JA<\/a>/);
    expect(ko).toContain('aria-label="日本語版"');
  });

  it("puts the post in the Japanese feed, the blog sitemap and robots.txt", async () => {
    const { feed, sitemap, robots, jaFeed } = await load(true);
    const xml = feed.buildFeed("ja");
    expect(xml).toContain("<language>ja</language>");
    expect(xml.match(/<item>/g)?.length).toBe(1);
    expect(xml).toContain("<link>https://oh-my-design.kr/blog/ja/" + SLUG + "</link>");
    expect(jaFeed.GET().status).toBe(200);
    expect(feed.buildFeed("ko")).not.toContain(SLUG);

    const map = await sitemap.GET().text();
    const entry = (loc: string) => map.split("<url>").find((chunk) => chunk.includes("<loc>" + loc + "</loc>"));
    const jaIndex = entry("https://oh-my-design.kr/blog/ja");
    expect(jaIndex).toContain('hreflang="ja" href="https://oh-my-design.kr/blog/ja"');
    expect(jaIndex).toContain('hreflang="ko" href="https://oh-my-design.kr/blog"');
    const post = entry("https://oh-my-design.kr/blog/ja/" + SLUG);
    expect(post).toContain("<lastmod>2026-11-30</lastmod>");
    expect(post?.match(/hreflang=/g)?.length).toBe(1);
    expect(map).not.toContain("<loc>https://oh-my-design.kr/blog/" + SLUG + "</loc>");

    expect(await robots.GET().text()).toContain("# https://oh-my-design.kr/blog/ja/feed.xml");
  });

  it("lists the post once in the main sitemap, at its Japanese URL", async () => {
    vi.resetModules();
    vi.stubEnv("BLOG_FIXTURE_DIR", FIXTURES);
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((entry) => entry.url).filter((url) => url.includes(SLUG));
    expect(urls).toEqual(["https://oh-my-design.kr/blog/ja/" + SLUG]);
  });

  it("never reads the fixture tree in a production build", async () => {
    vi.resetModules();
    vi.stubEnv("BLOG_FIXTURE_DIR", FIXTURES);
    vi.stubEnv("NODE_ENV", "production");
    const posts = await import("@/lib/blog/posts");
    expect(posts.getPostLocales(SLUG)).toEqual([]);
    expect(posts.getBlogLocales()).toEqual(["ko", "en"]);
  });
});
