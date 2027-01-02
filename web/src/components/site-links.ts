/**
 * The site's own links, for every header: where each goes, and in which order. SiteHeaderA and the header of the pages of
 * cards (kit/top-bar.tsx) both read this list, so a page moves from one to the other by changing the component only.
 */
import { COMPONENTS_PATH, LOGOS_PATH } from "@/components/kit/paths";
import { SCREENS_PATH } from "@/components/screens/copy";
import type { PostLocale } from "@/lib/blog/locales";
import { docsHref, type DocsLocale } from "@/lib/docs/locales";
import { catalogPathFor } from "@/lib/i18n/ko-detail";
import type { SiteLocale } from "@/lib/i18n/site-locales";
import { screensPublished } from "@/lib/screens/source.server";
import { BLOG_ON_SUBDOMAIN, blogIndexHref, blogIndexUrl } from "@/lib/site";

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

/** The blog's language for a site locale: the blog is ko + en, so Korean pages read the Korean blog and the others the English one. */
export function blogLocaleOf(locale: SiteLocale): PostLocale {
  return locale === "ko" ? "ko" : "en";
}

/**
 * Where the header's and footer's "Blog" link goes: the blog's home in that language. Absolute once the
 * blog has its own host, so the link works from the main site; a path on this host until then.
 */
export function blogHrefFor(locale: SiteLocale): string {
  const l = blogLocaleOf(locale);
  return BLOG_ON_SUBDOMAIN ? blogIndexUrl(l) : blogIndexHref(l);
}

export type SiteLinkKey = "brands" | "components" | "logos" | "screens" | "skills" | "docs" | "blog";
export interface SiteLink {
  key: SiteLinkKey;
  href: string;
  /** Another host once the blog has its own, so it is a plain link, not a client-side one. */
  external?: true;
}

export function siteLinks(locale: SiteLocale, { origin = "", docsLocale }: { origin?: string; docsLocale?: DocsLocale } = {}): SiteLink[] {
  const docs = docsLocale ?? DOCS_LOCALE_OF[locale];
  return [
    { key: "brands", href: `${origin}${catalogPathFor(locale)}` },
    // The components, the logos and the screens gallery (once published): English and Korean only, they have no Japanese or Chinese page.
    ...(locale === "en" || locale === "ko" ? [{ key: "components" as const, href: `${origin}${COMPONENTS_PATH[locale]}` }, { key: "logos" as const, href: `${origin}${LOGOS_PATH[locale]}` }] : []),
    ...((locale === "en" || locale === "ko") && screensPublished() ? [{ key: "screens" as const, href: `${origin}${SCREENS_PATH[locale]}` }] : []),
    { key: "skills", href: `${origin}${skillsHrefFor(locale, docs)}` },
    { key: "docs", href: `${origin}${docsHref(docs)}` },
    // Owner, 2026-11-23: the blog was hard to reach from the site.
    { key: "blog", href: blogHrefFor(locale), external: true },
  ];
}
