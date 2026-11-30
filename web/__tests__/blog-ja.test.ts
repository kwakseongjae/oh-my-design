import { afterEach, describe, expect, it, vi } from "vitest";
import { join } from "path";

/**
 * The Japanese edition of the blog. The first block checks the published tree: one post with a Japanese
 * edition (POST, ja + ko) puts ja on every surface the gate (getBlogLocales) decides. The second loads the
 * fixture post in __tests__/fixtures/blog (a ja.md with no Korean or English twin) through
 * BLOG_FIXTURE_DIR and checks every surface that names a Japanese-only post.
 */

const FIXTURES = join(process.cwd(), "__tests__", "fixtures", "blog");
const SLUG = "ja-edition-fixture";
/** The first published post with a Japanese edition (2026-11-30), with a Korean one beside it. */
const POST = "ai-japanese-ui-nine-pages-checked";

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

describe("blog, Japanese edition, published", () => {
  it("is published everywhere the gate decides: indexes, hreflang, sitemap, robots, feed", async () => {
    const { posts, metadata, sitemap, robots, jaFeed, index } = await load(false);
    expect(posts.getBlogLocales()).toEqual(["ko", "en", "ja"]);
    expect(posts.getAllPosts("ja").map((p) => p.slug)).toEqual([POST]);
    expect(Object.keys(metadata.blogIndexMetadata("ko").alternates?.languages ?? {})).toEqual(["ko", "en", "ja", "x-default"]);
    const xml = await sitemap.GET().text();
    expect(xml).toContain('hreflang="ja" href="https://oh-my-design.kr/blog/ja/' + POST + '"');
    expect(await robots.GET().text()).toContain("# https://oh-my-design.kr/blog/ja/feed.xml");
    expect(jaFeed.GET().status).toBe(200);
    for (const locale of ["ko", "en"] as const) {
      expect(index(locale), locale).toMatch(/href="\/blog\/ja"[^>]*>JA<\/a>/);
    }
  });

  it("pairs the Korean and Japanese editions, each its own canonical, x-default on the Japanese one", async () => {
    const { posts, metadata } = await load(false);
    expect(posts.getPostLocales(POST)).toEqual(["ko", "ja"]);
    const pair = {
      ko: "https://oh-my-design.kr/blog/" + POST,
      ja: "https://oh-my-design.kr/blog/ja/" + POST,
      // both editions say `primary: ja` (owner, 2026-11-30): it was written for Japanese readers first
      "x-default": "https://oh-my-design.kr/blog/ja/" + POST,
    };
    for (const locale of ["ko", "ja"] as const) {
      const meta = metadata.blogPostMetadata(POST, locale);
      expect(meta.alternates?.canonical, locale).toBe(pair[locale]);
      expect(meta.alternates?.languages, locale).toEqual(pair);
    }
    expect((metadata.blogPostMetadata(POST, "ja").openGraph as Record<string, unknown>).locale).toBe("ja_JP");
  });
});

describe("blog, Japanese edition, with a ja-only post (fixture)", () => {
  it("publishes ja and lists the fixture as a Japanese-only post", async () => {
    const { posts } = await load(true);
    expect(posts.getBlogLocales()).toEqual(["ko", "en", "ja"]);
    expect(posts.getPostLocales(SLUG)).toEqual(["ja"]);
    expect(posts.getPost(SLUG)?.locale).toBe("ja");
    expect(posts.getAllPosts("ja").map((p) => p.slug).sort()).toEqual([POST, SLUG].sort());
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
    // the Japanese posts first, then every ko+en post in English
    expect(jaCards.slice(0, 2).map(([l, href]) => [l, href]).sort()).toEqual([["ja", "/blog/ja/" + POST], ["ja", "/blog/ja/" + SLUG]]);
    expect(jaCards.slice(2).every(([l]) => l === "en")).toBe(true);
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
    expect(xml.match(/<item>/g)?.length).toBe(2);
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
    expect(posts.getAllPosts("ja").map((p) => p.slug)).toEqual([POST]);
  });
});

describe("blog, a post's primary edition", () => {
  const OLDER = ["baemin-typography-decisions", "korean-brand-colors-measured", "v2-a-design-system-your-agent-can-hold"];
  const url = (slug: string, locale = "") => "https://oh-my-design.kr/blog" + (locale ? "/" + locale : "") + "/" + slug;

  it("resolves the published post to its Japanese edition, the Korean one still served at the root", async () => {
    const { posts, index } = await load(false);
    expect(posts.getPost(POST)?.locale).toBe("ja");
    expect(posts.getPost(POST, "ko")?.primary).toBe("ja");
    expect(posts.getPost(POST, "ko")?.locale).toBe("ko");
    // the Korean index card still opens the Korean edition at the root URL
    expect(index("ko")).toMatch(new RegExp('lang="ko" href="/blog/' + POST + '"|href="/blog/' + POST + '" class="bh-card" lang="ko"'));
  });

  it("fails the build when editions name different primaries, naming the slug and the files", async () => {
    vi.resetModules();
    vi.stubEnv("BLOG_FIXTURE_DIR", join(process.cwd(), "__tests__", "fixtures", "blog-primary", "disagree"));
    const posts = await import("@/lib/blog/posts");
    expect(() => posts.getPost("primary-disagree")).toThrow(
      "blog: primary-disagree — editions disagree on primary: primary-disagree/ja.md says ja, primary-disagree/ko.md says ko",
    );
  });

  it("fails the build when primary names an edition the post does not have", async () => {
    vi.resetModules();
    vi.stubEnv("BLOG_FIXTURE_DIR", join(process.cwd(), "__tests__", "fixtures", "blog-primary", "missing"));
    const posts = await import("@/lib/blog/posts");
    expect(() => posts.getPost("primary-missing")).toThrow(
      "blog: primary-missing — primary-missing/en.md, primary-missing/ko.md names primary: ja, but primary-missing/ja.md does not exist",
    );
  });

  it("lists the post once in the main sitemap at its Japanese URL, both editions in the blog sitemap", async () => {
    const { sitemap: blogSitemap } = await load(false);
    const map = await blogSitemap.GET().text();
    for (const loc of [url(POST), url(POST, "ja")]) {
      const entry = map.split("<url>").find((chunk) => chunk.includes("<loc>" + loc + "</loc>"));
      expect(entry, loc).toContain('hreflang="ko" href="' + url(POST) + '"');
      expect(entry, loc).toContain('hreflang="ja" href="' + url(POST, "ja") + '"');
    }
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((entry) => entry.url).filter((u) => u.endsWith("/" + POST));
    expect(urls).toEqual([url(POST, "ja")]);
  });

  it("leaves the three older posts on their Korean x-default and their Korean sitemap URL", async () => {
    const { metadata, sitemap: blogSitemap } = await load(false);
    const map = await blogSitemap.GET().text();
    const { default: sitemap } = await import("@/app/sitemap");
    const main = (await sitemap()).map((entry) => entry.url);
    for (const slug of OLDER) {
      for (const locale of ["ko", "en"] as const) {
        expect(metadata.blogPostMetadata(slug, locale).alternates?.languages, slug + " " + locale).toEqual({
          ko: url(slug),
          en: url(slug, "en"),
          "x-default": url(slug),
        });
      }
      expect(main.filter((u) => u.endsWith("/" + slug)), slug).toEqual([url(slug)]);
      expect(map, slug).toContain("<loc>" + url(slug) + "</loc>");
      expect(map, slug).toContain("<loc>" + url(slug, "en") + "</loc>");
    }
  });
});
