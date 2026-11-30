/**
 * Blog locales — a leaf module with no filesystem or React imports.
 *
 * Both the post loader (which reads files) and lib/site.ts (which the edge
 * proxy pulls in) need these. Keeping them here is what stops `fs` from being
 * dragged into the edge bundle through the URL helpers.
 *
 * Two ideas used to share the name "canonical locale", and they are kept apart here:
 *
 *  - ROOT_LOCALE is the locale that owns the blog's unprefixed URLs (/, /<slug>). Every other
 *    locale sits under its own segment (/en, /ja). It is a fact about URLs only.
 *  - A post's primary edition decides when no reader locale does: x-default, the one URL per
 *    post in the main sitemap, the locale-less lookup. A post names it in its frontmatter
 *    (`primary: ja`); one that names none takes its first existing edition in POST_LOCALES
 *    order. The loader (lib/blog/posts.ts) resolves it once and carries it on every edition
 *    as BlogPost.primary. Every edition is its own rel=canonical.
 */

export const POST_LOCALES = ["ko", "en", "ja"] as const;
export type PostLocale = (typeof POST_LOCALES)[number];

/** The locale that owns the blog root: no URL segment of its own. */
export const ROOT_LOCALE: PostLocale = "ko";

/**
 * Which edition a reader of each locale is shown when a post has none in their language:
 * their own, then the next most likely to be read. A Japanese reader gets the English edition
 * of a ko+en post before the Korean one.
 */
export const READER_FALLBACK: Readonly<Record<PostLocale, readonly PostLocale[]>> = {
  ko: ["ko", "en", "ja"],
  en: ["en", "ko", "ja"],
  ja: ["ja", "en", "ko"],
};

/**
 * The first of `locales` in POST_LOCALES order: the primary edition of a post that names
 * none, and the x-default of the blog indexes.
 */
export function primaryLocale(locales: readonly PostLocale[]): PostLocale | undefined {
  return POST_LOCALES.find((locale) => locales.includes(locale));
}

/** URL segment a locale occupies under the blog root. The root locale owns the root. */
export function localeSegment(locale: PostLocale): string {
  return locale === ROOT_LOCALE ? "" : `/${locale}`;
}

export function isPostLocale(value: string): value is PostLocale {
  return (POST_LOCALES as readonly string[]).includes(value);
}

/** hreflang value for <link rel=alternate> and OpenGraph. */
export const HTML_LANG: Record<PostLocale, string> = { ko: "ko", en: "en", ja: "ja" };
export const OG_LOCALE: Record<PostLocale, string> = { ko: "ko_KR", en: "en_US", ja: "ja_JP" };
