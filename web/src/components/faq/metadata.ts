import type { Metadata } from "next";
import { FAQ_PATH, type PageLocale } from "@/components/kit/paths";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { FAQ_COPY } from "./copy";

/** The pair each page names as hreflang alternates; x-default is the English page. */
export const FAQ_LANGUAGES: Readonly<Record<string, string>> = { ...FAQ_PATH, "x-default": FAQ_PATH.en };

export const faqMetadata = (locale: PageLocale): Metadata =>
  pageMetadata({ ...FAQ_COPY[locale].meta, path: FAQ_PATH[locale], locale, languages: FAQ_LANGUAGES, image: shareImage("home", locale) });
