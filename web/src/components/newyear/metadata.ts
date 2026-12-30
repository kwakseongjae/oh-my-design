import type { Metadata } from "next";
import { SITE_LOCALE_META } from "@/lib/i18n/site-locales";
import { COPY, NEWYEAR_PATH, NOTICE_PATH } from "./copy";

/** The first screen itself, its question over its cards, 1200 x 630. */
const CARD = { url: "/newyear/og.jpg", width: 1200, height: 630, alt: COPY.meta.ogAlt };

export function newyearMetadata(): Metadata {
  const { title, description } = COPY.meta;
  return {
    title,
    description,
    alternates: { canonical: NEWYEAR_PATH },
    openGraph: { type: "website", locale: SITE_LOCALE_META.ko.ogLocale, title, description, url: NEWYEAR_PATH, siteName: "oh-my-design", images: [CARD] },
    twitter: { card: "summary_large_image", title, description, images: [CARD.url] },
  };
}

export function noticeMetadata(): Metadata {
  return { ...newyearMetadata(), title: `${COPY.notice.title} | oh-my-design`, description: COPY.notice.items[4][1], alternates: { canonical: NOTICE_PATH }, robots: { index: false } };
}
