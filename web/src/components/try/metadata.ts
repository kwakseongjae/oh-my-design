import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { SHEET_COPY, SHEET_PATH, TRY_COPY, TRY_PATH } from "./copy";

/** No other language to name: the page is in Korean only. */
export const tryMetadata = (): Metadata => pageMetadata({ ...TRY_COPY.meta, path: TRY_PATH, locale: "ko", image: shareImage("try", "ko") });

/** The same words on paper: for whoever opens it from the page, not for a search result. */
export const sheetMetadata = (): Metadata => ({
  ...pageMetadata({ title: SHEET_COPY.title, description: TRY_COPY.meta.description, path: SHEET_PATH, locale: "ko", image: shareImage("try", "ko") }),
  robots: { index: false },
});
