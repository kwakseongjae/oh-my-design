import type { Metadata } from "next";
import { LOGOS_PATH, type PageLocale } from "@/components/kit/paths";
import { SITE_LOCALE_META } from "@/lib/i18n/site-locales";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { LOGOS_COPY } from "./copy";

/** The pair each page names as hreflang alternates; x-default is the English page. */
export const LOGOS_LANGUAGES: Readonly<Record<string, string>> = { ...LOGOS_PATH, "x-default": LOGOS_PATH.en };

export function logosMetadata(locale: PageLocale): Metadata {
  const { title, description } = LOGOS_COPY[locale].meta;
  const url = LOGOS_PATH[locale];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { ...LOGOS_LANGUAGES } },
    openGraph: { type: "website", locale: SITE_LOCALE_META[locale].ogLocale, title, description, url, siteName: "oh-my-design", images: [DEFAULT_OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_OG_IMAGE.url] },
  };
}
