import type { Metadata } from "next";
import { SUPPORT_PATH, type PageLocale } from "@/components/kit/paths";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { SUPPORT_COPY } from "./copy";

/** The pair each page names as hreflang alternates; x-default is the English page. */
export const SUPPORT_LANGUAGES: Readonly<Record<string, string>> = { ...SUPPORT_PATH, "x-default": SUPPORT_PATH.en };

export const supportMetadata = (locale: PageLocale): Metadata =>
  pageMetadata({ ...SUPPORT_COPY[locale].meta, path: SUPPORT_PATH[locale], locale, languages: SUPPORT_LANGUAGES, image: shareImage("home", locale) });
