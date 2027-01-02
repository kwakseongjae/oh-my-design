import type { Metadata } from "next";
import { COMPONENTS_PATH, type PageLocale } from "@/components/kit/paths";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { COMPONENTS_COPY } from "./copy";

/** The pair each page names as hreflang alternates; x-default is the English page. */
export const COMPONENTS_LANGUAGES: Readonly<Record<string, string>> = { ...COMPONENTS_PATH, "x-default": COMPONENTS_PATH.en };

export const componentsMetadata = (locale: PageLocale): Metadata =>
  pageMetadata({ ...COMPONENTS_COPY[locale].meta, path: COMPONENTS_PATH[locale], locale, languages: COMPONENTS_LANGUAGES, image: shareImage("home", locale) });
