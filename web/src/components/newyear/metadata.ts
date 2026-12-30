import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import type { ShareImage } from "@/lib/share-card/section";
import { COPY, NEWYEAR_PATH, NOTICE_PATH } from "./copy";

/** The first screen itself, its question over its cards. Not one of the site's drawn cards (lib/share-card): the posters are what is shared. */
const CARD: ShareImage = { url: "/newyear/og.jpg?v=1", width: 1200, height: 630, alt: COPY.meta.ogAlt };

export const newyearMetadata = (): Metadata =>
  pageMetadata({ title: COPY.meta.title, description: COPY.meta.description, path: NEWYEAR_PATH, locale: "ko", image: CARD });

export const noticeMetadata = (): Metadata => ({
  ...pageMetadata({ title: `${COPY.notice.title} | oh-my-design`, description: COPY.notice.items[4][1], path: NOTICE_PATH, locale: "ko", image: CARD }),
  robots: { index: false },
});
