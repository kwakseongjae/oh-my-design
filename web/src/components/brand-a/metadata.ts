import type { Metadata } from "next";
import { getFacts } from "@/lib/landing-a/data.server";
import { LANDING_LANGUAGE_ALTERNATES, SITE_LOCALE_META, type SiteLocale } from "@/lib/i18n/site-locales";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { fmt, getCopy } from "./copy";
import { plain } from "./rich";

/** The home in each language. */
export function landingMetadata(locale: SiteLocale): Metadata {
  const copy = getCopy(locale), { total, cjk } = getFacts();
  return pageMetadata({ title: plain(copy.title), description: fmt(copy.desc, { total, cjk }), path: SITE_LOCALE_META[locale].path, locale, languages: LANDING_LANGUAGE_ALTERNATES, image: shareImage("home", locale) });
}
