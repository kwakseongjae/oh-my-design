import type { Metadata } from "next";
import { SUPPORT_PATH, type PageLocale } from "@/components/kit/paths";
import { SITE_LOCALE_META } from "@/lib/i18n/site-locales";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { SUPPORT_COPY } from "./copy";

/** The pair each page names as hreflang alternates; x-default is the English page. */
export const SUPPORT_LANGUAGES: Readonly<Record<string, string>> = { ...SUPPORT_PATH, "x-default": SUPPORT_PATH.en };

export function supportMetadata(locale: PageLocale): Metadata {
  const { title, description } = SUPPORT_COPY[locale].meta;
  const url = SUPPORT_PATH[locale];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { ...SUPPORT_LANGUAGES } },
    openGraph: { type: "website", locale: SITE_LOCALE_META[locale].ogLocale, title, description, url, siteName: "oh-my-design", images: [DEFAULT_OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_OG_IMAGE.url] },
  };
}
