/**
 * Shared blog header — since rebrand round 2 (2026-10-14) the concept-A site
 * header, so the blog reads as the same site. Links into the main site go
 * through siteHref's origin, which turns absolute once the blog has its own
 * host — a bare "/design-systems" there would resolve against
 * blog.oh-my-design.kr and 404.
 *
 * The site header's own Blog link (the last nav item) is marked as the current
 * section here (`section="blog"`), so the blog needs no Blog link of its own.
 *
 * Language: the blog has its own editions (ko, en, ja), so the landing-locale
 * switch is off here (`locales={false}`) and this page's links to its other
 * editions take its place: one per edition that exists, each written in the
 * language it leads to.
 */

import Link from "next/link";
import { SiteHeaderA } from "@/components/brand-a/site-header";
import { siteHref } from "@/lib/site";
import { BLOG_CHROME } from "@/lib/blog/i18n";
import { HTML_LANG, type PostLocale } from "@/lib/blog/locales";

/** This same page in another locale. */
export interface BlogSwitch {
  locale: PostLocale;
  href: string;
}

export function BlogHeader({
  locale,
  switchTo = [],
}: {
  locale: PostLocale;
  /** This same page in each other locale it exists in, in POST_LOCALES order. */
  switchTo?: readonly BlogSwitch[];
}) {
  return (
    <SiteHeaderA
      locale={locale}
      origin={siteHref("")}
      locales={false}
      section="blog"
      blogLocale={locale}
      extra={
        switchTo.length > 0
          ? switchTo.map((to) => (
              <Link
                key={to.locale}
                href={to.href}
                className="sq-xlink"
                hrefLang={HTML_LANG[to.locale]}
                aria-label={BLOG_CHROME[to.locale].readInThisLocale}
              >
                {BLOG_CHROME[to.locale].localeShort}
              </Link>
            ))
          : null
      }
    />
  );
}
