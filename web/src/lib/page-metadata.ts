/**
 * What a page tells a search result, a share card and its other language versions. One place, because an `openGraph` object
 * replaces the root layout's whole: a page that sets only a title was shared under the site's title, with the site's words.
 */
import type { Metadata } from "next";
import { SITE_LOCALE_META, type SiteLocale } from "@/lib/i18n/site-locales";
import type { ShareImage } from "@/lib/share-card/section";

export function pageMetadata({ title, description, path, locale, languages, image, type = "website" }: {
  title: string;
  description: string;
  path: string;
  locale: SiteLocale;
  /** hreflang to path; left out where the page has no other version. */
  languages?: Readonly<Record<string, string>>;
  image: ShareImage | string;
  type?: "website" | "article";
}): Metadata {
  const others = languages ? Object.values(SITE_LOCALE_META).filter((m) => m.hreflang in languages && m.hreflang !== SITE_LOCALE_META[locale].hreflang).map((m) => m.ogLocale) : [];
  return {
    title,
    description,
    alternates: { canonical: path, ...(languages ? { languages: { ...languages } } : {}) },
    openGraph: { type, locale: SITE_LOCALE_META[locale].ogLocale, ...(others.length ? { alternateLocale: others } : {}), title, description, url: path, siteName: "oh-my-design", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [typeof image === "string" ? image : image.url] },
  };
}
