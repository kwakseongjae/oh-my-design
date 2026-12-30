import type { Metadata } from "next";
import { CONNECT_PATH, type PageLocale } from "@/components/kit/paths";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { CONNECT_COPY } from "./copy";

/** The pair each page names as hreflang alternates; x-default is the English page. */
export const CONNECT_LANGUAGES: Readonly<Record<string, string>> = { ...CONNECT_PATH, "x-default": CONNECT_PATH.en };

export const connectMetadata = (locale: PageLocale): Metadata =>
  pageMetadata({ ...CONNECT_COPY[locale].meta, path: CONNECT_PATH[locale], locale, languages: CONNECT_LANGUAGES, image: shareImage("connect", locale) });
