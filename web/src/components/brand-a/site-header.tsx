import Link from "next/link";
import type { ReactNode } from "react";
import { SITE_LOCALE_META, type SiteLocale } from "@/lib/i18n/site-locales";
import { catalogPathFor } from "@/lib/i18n/ko-detail";
import { docsHref, type DocsLocale } from "@/lib/docs/locales";
import { screensPublished } from "@/lib/screens/source.server";
import { SCREENS_NAV_LABEL, SCREENS_PATH } from "@/components/screens/copy";
import { BLOG_ON_SUBDOMAIN, blogIndexHref, blogIndexUrl } from "@/lib/site";
import type { PostLocale } from "@/lib/blog/locales";
import { getBlogLocales } from "@/lib/blog/posts";
import { getCopy } from "./copy";
import { getChromeCopy } from "./copy/r11-chrome";
import { LocaleSwitch } from "./locale-switch";
import { Logo } from "./logo";
import { StarPill } from "./star-pill";
import "./chrome.css";

export const GITHUB_URL = "https://github.com/kwakseongjae/oh-my-design";

/**
 * The docs locale each site locale reads (round 11 #29). The docs have five locales
 * (lib/docs/locales.ts) and every site locale is one of them; zh-cn has no site locale.
 */
export const DOCS_LOCALE_OF: Readonly<Record<SiteLocale, DocsLocale>> = {
  en: "en",
  ko: "ko",
  ja: "ja",
  "zh-tw": "zh-tw",
};

/** Where the header's and footer's "Skills" link goes: the docs skills page in that locale. */
export function skillsHrefFor(locale: SiteLocale, docsLocale?: DocsLocale): string {
  return docsHref(docsLocale ?? DOCS_LOCALE_OF[locale], "skills");
}

/**
 * The blog's language for a site locale: Korean pages read the Korean blog, Japanese pages the Japanese
 * blog once it has a post (getBlogLocales, the one gate for that), and the others the English one.
 */
export function blogLocaleOf(locale: SiteLocale): PostLocale {
  if (locale === "ko") return "ko";
  if (locale === "ja" && getBlogLocales().includes("ja")) return "ja";
  return "en";
}

/**
 * Where the header's and footer's "Blog" link goes: the blog's home in that language. Absolute once the
 * blog has its own host, so the link works from the main site; a path on this host until then.
 */
export function blogHrefFor(locale: SiteLocale, l: PostLocale = blogLocaleOf(locale)): string {
  return BLOG_ON_SUBDOMAIN ? blogIndexUrl(l) : blogIndexHref(l);
}

/**
 * Site-wide header (concept A). `locale` picks the nav copy and docs link;
 * `current` marks the active language in the switcher and is null on pages
 * that exist only in English (catalog, docs, blog), so no language claims
 * to be "this page" there.
 *
 * Round 7 (after Taste Skill's nav): wordmark, three links, the language control and one
 * dark GitHub star pill — the pill replaces the GitHub text link (one link to the repo per
 * header). Light only: no theme control. `stars` is the server-fetched count (the landing
 * passes it); undefined lets the pill read it on the client.
 *
 * Round 11 (#29): "Skills" opens the docs skills page (/docs/<docs locale>/skills) on every
 * page, the landing included, instead of a landing anchor. `docsLocale` lets a docs page in a
 * locale the site has no landing for (zh-cn) point Skills and Docs at its own locale.
 *
 * `origin` prefixes every internal link — "" on the main site; the blog passes
 * the site origin once it serves from its own host (lib/site.ts siteHref).
 * `extra` sits before the language switcher (the blog's own ko/en switch, the
 * docs' 5-locale switch, with `locales={false}`).
 *
 * The last link is the blog (owner, 2026-11-23: the blog was hard to reach from the site), labelled
 * with the footer's word for it in each locale. `section="blog"` marks it as the current section
 * (the blog's own header).
 */
export function SiteHeaderA({
  locale = "en",
  current = null,
  origin = "",
  extra,
  locales = true,
  skipTo = "#main",
  stars,
  localeHrefs,
  twins = false,
  docsLocale,
  section,
  blogLocale = blogLocaleOf(locale),
}: {
  /** The site section this page belongs to, marked in the nav (the blog's pages). */
  section?: "blog";
  /**
   * The blog edition the Blog link opens; blogLocaleOf(locale) unless given. The blog's own pages pass
   * the edition they belong to.
   */
  blogLocale?: PostLocale;
  /** Language-switch targets read from the page's hreflang alternates (a shared layout's header). */
  twins?: boolean;
  /** Language-switch targets when this page has translated twins (the item page). */
  localeHrefs?: Partial<Record<SiteLocale, string>>;
  /** Skip-link target; the docs' main region is #docs-content. */
  skipTo?: string;
  locale?: SiteLocale;
  current?: SiteLocale | null;
  /** Accepted for the landing's call; since round 11 no link depends on it. */
  onLanding?: boolean;
  origin?: string;
  extra?: ReactNode;
  /** false on docs and blog: their own language switch (in `extra`) replaces
   *  the landing-locale switch, so a page never shows two language controls. */
  locales?: boolean;
  /** GitHub stars fetched on the server; null = unavailable (pill without a number). */
  stars?: number | null;
  /** The docs locale for Skills and Docs when it is not the site locale's own (docs zh-cn). */
  docsLocale?: DocsLocale;
}) {
  const t = getCopy(locale).nav;
  const blogLabel = getChromeCopy(locale).foot.blog;
  const meta = SITE_LOCALE_META[locale];
  const docs = docsLocale ?? DOCS_LOCALE_OF[locale];
  // The screens gallery, once published: English and Korean only (it has no Japanese or Chinese page).
  const screens = (locale === "en" || locale === "ko") && screensPublished() ? locale : null;
  const links = (
    <>
      <Link href={`${origin}${catalogPathFor(locale)}`} prefetch={false}>{t.archive}</Link>
      {screens ? (
        <Link href={`${origin}${SCREENS_PATH[screens]}`} prefetch={false}>
          {SCREENS_NAV_LABEL[screens]}
        </Link>
      ) : null}
      <Link href={`${origin}${skillsHrefFor(locale, docs)}`} prefetch={false}>{t.skills}</Link>
      <Link href={`${origin}${docsHref(docs)}`} prefetch={false}>{t.docs}</Link>
      {section === "blog" ? (
        // on the blog itself the link stays relative, so it never leaves the host the blog is served from
        <a href={blogIndexHref(blogLocale)} aria-current="page">{blogLabel}</a>
      ) : (
        <a href={blogHrefFor(locale, blogLocale)}>{blogLabel}</a>
      )}
    </>
  );
  return (
    <header className="sq-root sq-top" lang={meta.htmlLang}>
      <a className="sq-skip" href={skipTo}>{t.skip}</a>
      <div className="sq-wrap sq-bar">
        <Link className="sq-brand" href={`${origin}${meta.path}`} prefetch={false} aria-label="oh-my-design">
          <Logo />
        </Link>
        <nav className="sq-menu" aria-label="Main">{links}</nav>
        <div className="sq-tools">
          {extra}
          {locales ? <LocaleSwitch current={current} t={t} origin={origin} hrefs={localeHrefs} twins={twins} /> : null}
          <StarPill stars={stars} label={t.github} />
        </div>
      </div>
      <nav className="sq-wrap sq-menu-m" aria-label="Main">{links}</nav>
    </header>
  );
}
