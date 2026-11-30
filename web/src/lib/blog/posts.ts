/**
 * Blog post loader.
 *
 * Posts live as markdown files on disk — `src/content/blog/<slug>/<locale>.md`
 * — rather than as string literals in this file. The writing pipeline
 * (omd:kr-writer → omd:humanize → omd:locale-adapter) emits markdown, so files
 * are the seam where a generated draft becomes a published post without anyone
 * re-escaping a template literal by hand.
 *
 * Read at build time (server only), the same shape as lib/changelog.ts. The
 * index, the detail page and the sitemap all call this one loader, so a post
 * cannot exist in one surface and not another. Like the changelog, the cache is
 * process-wide: a dev server needs a restart to pick up an edited post.
 *
 * A post folder holds any of ko.md, en.md and ja.md; none of them is required.
 * Most posts are Korean with an English adaptation, and a post written for
 * Japanese readers first may hold ja.md alone. Callers fall back to whatever
 * exists, in the order lib/blog/locales.ts sets out (POST_LOCALES for the
 * locale-less lookup, READER_FALLBACK for an index page).
 *
 * BLOG_FIXTURE_DIR adds the post folders of a second directory, outside a
 * production build only. Tests and render checks use it to exercise a locale
 * with no published post (web/__tests__/fixtures/blog) without adding a post
 * to src/content/blog.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";
import { parseFrontmatter } from "./frontmatter";
import {
  POST_LOCALES,
  READER_FALLBACK,
  ROOT_LOCALE,
  isPostLocale,
  primaryLocale,
  type PostLocale,
} from "./locales";

export { POST_LOCALES, ROOT_LOCALE, type PostLocale };

export interface BlogPost {
  slug: string;
  locale: PostLocale;
  title: string;
  description: string;
  /** ISO date, publication day. */
  date: string;
  /** ISO date of the last correction, if any. Never earlier than `date`. */
  updated?: string;
  tags: string[];
  /** Markdown body, frontmatter removed. */
  body: string;
  /**
   * Public path of the post's cover (1200x630 PNG, scripts/blog-covers), when one has been made for
   * this locale. The card image on the blog home and the post's og:image / twitter:image.
   */
  cover?: string;
}

const CONTENT_DIR = join(process.cwd(), "src", "content", "blog");

/** Post directories to read: the published tree, plus a fixture tree outside production builds. */
function contentDirs(): string[] {
  const fixtures = process.env.BLOG_FIXTURE_DIR;
  if (!fixtures || process.env.NODE_ENV === "production") return [CONTENT_DIR];
  return [CONTENT_DIR, fixtures];
}
const PUBLIC_DIR = join(process.cwd(), "public");

/** Where scripts/blog-covers writes a post's cover; the public path, or undefined when there is none. */
function coverOf(slug: string, locale: PostLocale): string | undefined {
  const path = `/blog-assets/${slug}/cover-${locale}.png`;
  return existsSync(join(PUBLIC_DIR, path)) ? path : undefined;
}
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type PostsBySlug = Map<string, Partial<Record<PostLocale, BlogPost>>>;

let _cache: PostsBySlug | null = null;

function loadPosts(): PostsBySlug {
  if (_cache) return _cache;

  const posts: PostsBySlug = new Map();

  const folders = contentDirs()
    .flatMap((root) => readdirSync(root).map((slug) => ({ slug, dir: join(root, slug) })))
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));

  for (const { slug, dir } of folders) {
    if (!statSync(dir).isDirectory()) continue;
    if (posts.has(slug)) throw new Error(`blog: "${slug}" exists twice`);
    if (!SLUG_RE.test(slug)) {
      throw new Error(`blog: "${slug}" is not a valid slug — lowercase kebab-case only`);
    }

    const byLocale: Partial<Record<PostLocale, BlogPost>> = {};
    for (const file of readdirSync(dir)) {
      if (!file.endsWith(".md")) continue;
      const locale = file.slice(0, -".md".length);
      if (!isPostLocale(locale)) {
        throw new Error(
          `blog: ${slug}/${file} — locale must be one of ${POST_LOCALES.join(", ")}`,
        );
      }
      const source = `blog/${slug}/${file}`;
      const { data, body } = parseFrontmatter(readFileSync(join(dir, file), "utf-8"), source);
      if (!body) throw new Error(`${source}: post has no body`);
      const cover = coverOf(slug, locale);
      byLocale[locale] = { slug, locale, ...data, body, ...(cover && { cover }) };
    }

    if (Object.keys(byLocale).length === 0) {
      throw new Error(`blog: ${slug}/ has no <locale>.md file`);
    }
    posts.set(slug, byLocale);
  }

  _cache = posts;
  return posts;
}

type Editions = Partial<Record<PostLocale, BlogPost>>;

function localesOf(byLocale: Editions): PostLocale[] {
  return POST_LOCALES.filter((locale) => byLocale[locale]);
}

/** That locale's edition; with no locale, the primary edition (lib/blog/locales.ts). */
function pick(byLocale: Editions, locale?: PostLocale): BlogPost | undefined {
  if (locale) return byLocale[locale];
  const primary = primaryLocale(localesOf(byLocale));
  return primary && byLocale[primary];
}

/**
 * Newest first. With no locale, returns one entry per post in its primary
 * edition; with a locale, only posts that exist in that locale.
 */
export function getAllPosts(locale?: PostLocale): BlogPost[] {
  return [...loadPosts().values()]
    .map((byLocale) => pick(byLocale, locale))
    .filter((post): post is BlogPost => Boolean(post))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * One entry per post for an index page: the reader's locale when it exists,
 * otherwise the next edition in READER_FALLBACK. A reader of the Korean index
 * still sees an English-only post — the card links to the version that
 * actually exists, which is better than hiding the post from part of the
 * audience. Posts in the reader's locale come first, each group newest first.
 */
export function listPosts(locale: PostLocale): BlogPost[] {
  const own = (post: BlogPost) => (post.locale === locale ? 0 : 1);
  return [...loadPosts().values()]
    .map((byLocale) => READER_FALLBACK[locale].map((l) => byLocale[l]).find(Boolean))
    .filter((post): post is BlogPost => Boolean(post))
    .sort((a, b) => own(a) - own(b) || b.date.localeCompare(a.date));
}

/**
 * The locales the blog is published in: the root locale always, any other once
 * at least one post exists in it. Every surface that names a locale's index —
 * hreflang, the language switch, the sitemap, robots.txt, the site header's
 * Blog link — goes through this, so a locale with no post appears nowhere.
 */
export function getBlogLocales(): PostLocale[] {
  const posts = [...loadPosts().values()];
  return POST_LOCALES.filter((locale) => locale === ROOT_LOCALE || posts.some((byLocale) => byLocale[locale]));
}

export function getPost(slug: string, locale?: PostLocale): BlogPost | undefined {
  const byLocale = loadPosts().get(slug);
  return byLocale ? pick(byLocale, locale) : undefined;
}

/**
 * The date a post last changed: its correction date, or its publication date.
 * The one source for dateModified, article:modified_time and sitemap lastmod.
 */
export function lastModified(post: BlogPost): string {
  return post.updated ?? post.date;
}

/** Which locales a post exists in — the input for hreflang links. */
export function getPostLocales(slug: string): PostLocale[] {
  const byLocale = loadPosts().get(slug);
  return byLocale ? localesOf(byLocale) : [];
}
