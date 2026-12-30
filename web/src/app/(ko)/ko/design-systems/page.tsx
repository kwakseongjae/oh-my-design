/**
 * /ko/design-systems: the list of brands in Korean. It has the whole catalog (owner, 2026-11-02): a reference with a
 * Korean item page (lib/i18n/ko-detail.ts) links there, the rest to their English page. Every count is computed.
 */
import type { Metadata } from "next";
import { ARCHIVE_COPY } from "@/components/brand-a/copy/r11-archive";
import { BrandList } from "@/components/brand-list/brand-list";
import { brandList } from "@/lib/brand-list.server";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { collectionLd } from "@/lib/collection-ld";
import { KO_CATALOG_PATH } from "@/lib/i18n/ko-detail";
import { getInstallCounts } from "@/lib/install-counts.server";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { SITE_ORIGIN } from "@/lib/site";
import { getViewCounts } from "@/lib/view-counts.server";

export const revalidate = 3600;

const COPY = ARCHIVE_COPY.ko;
const TITLE = COPY.meta.title(REFERENCE_COUNT);
const DESCRIPTION = COPY.meta.description(REFERENCE_COUNT);

export const metadata: Metadata = pageMetadata({
  title: TITLE, description: DESCRIPTION, path: KO_CATALOG_PATH, locale: "ko",
  languages: { ko: KO_CATALOG_PATH, en: "/design-systems", "x-default": "/design-systems" }, image: shareImage("home", "ko"),
});

export default async function KoreanDesignSystemsPage() {
  const [installs, views] = await Promise.all([getInstallCounts(), getViewCounts()]);
  const list = brandList("ko", { installs, views });
  const url = `${SITE_ORIGIN}${KO_CATALOG_PATH}`;
  const jsonLd = [
    collectionLd({ name: COPY.h1, description: DESCRIPTION, path: KO_CATALOG_PATH, locale: "ko", items: list.rows.map((r) => ({ name: r.name, path: r.href })) }),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: `${SITE_ORIGIN}/ko` },
        { "@type": "ListItem", position: 2, name: COPY.h1, item: url },
      ],
    },
  ];
  return <BrandList locale="ko" list={list} jsonLd={jsonLd} />;
}
