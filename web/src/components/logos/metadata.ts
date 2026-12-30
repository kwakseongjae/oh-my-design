import type { Metadata } from "next";
import { LOGOS_PATH, type PageLocale } from "@/components/kit/paths";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { LOGOS_COPY } from "./copy";

/** The pair each page names as hreflang alternates; x-default is the English page. */
export const LOGOS_LANGUAGES: Readonly<Record<string, string>> = { ...LOGOS_PATH, "x-default": LOGOS_PATH.en };

export const logosMetadata = (locale: PageLocale): Metadata =>
  pageMetadata({ ...LOGOS_COPY[locale].meta, path: LOGOS_PATH[locale], locale, languages: LOGOS_LANGUAGES, image: shareImage("logos", locale) });
