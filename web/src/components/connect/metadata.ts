import type { Metadata } from "next";
import { CONNECT_PATH, type PageLocale } from "@/components/kit/paths";
import { SITE_LOCALE_META } from "@/lib/i18n/site-locales";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { CONNECT_COPY } from "./copy";

/** The pair each page names as hreflang alternates; x-default is the English page. */
export const CONNECT_LANGUAGES: Readonly<Record<string, string>> = { ...CONNECT_PATH, "x-default": CONNECT_PATH.en };

export function connectMetadata(locale: PageLocale): Metadata {
  const { title, description } = CONNECT_COPY[locale].meta;
  const url = CONNECT_PATH[locale];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { ...CONNECT_LANGUAGES } },
    openGraph: { type: "website", locale: SITE_LOCALE_META[locale].ogLocale, title, description, url, siteName: "oh-my-design", images: [DEFAULT_OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [DEFAULT_OG_IMAGE.url] },
  };
}
