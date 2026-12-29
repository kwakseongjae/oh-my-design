/**
 * /ko/design-systems: the list of brands in Korean. It has the whole catalog (owner, 2026-11-02): a reference with a
 * Korean item page (lib/i18n/ko-detail.ts) links there, the rest to their English page. Every count is computed.
 */
import type { Metadata } from "next";
import { ARCHIVE_COPY } from "@/components/brand-a/copy/r11-archive";
import { BrandList } from "@/components/brand-list/brand-list";
import { brandList } from "@/lib/brand-list.server";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { KO_CATALOG_PATH } from "@/lib/i18n/ko-detail";
import { getInstallCounts } from "@/lib/install-counts.server";
import { DEFAULT_OG_IMAGE, SITE_ORIGIN } from "@/lib/site";
import { getViewCounts } from "@/lib/view-counts.server";

export const revalidate = 3600;

const COPY = ARCHIVE_COPY.ko;
const TITLE = COPY.meta.title(REFERENCE_COUNT);
const DESCRIPTION = COPY.meta.description(REFERENCE_COUNT);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: KO_CATALOG_PATH,
    languages: { ko: KO_CATALOG_PATH, en: "/design-systems", "x-default": "/design-systems" },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, url: KO_CATALOG_PATH, type: "website", locale: "ko_KR", images: [DEFAULT_OG_IMAGE] },
};

export default async function KoreanDesignSystemsPage() {
  const [installs, views] = await Promise.all([getInstallCounts(), getViewCounts()]);
  const list = brandList("ko", { installs, views });
  const url = `${SITE_ORIGIN}${KO_CATALOG_PATH}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      inLanguage: "ko",
      name: COPY.h1,
      url,
      isPartOf: { "@type": "WebSite", name: "oh-my-design", url: SITE_ORIGIN },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: list.rows.length,
        itemListElement: list.rows.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.name, url: `${SITE_ORIGIN}${r.href}` })),
      },
    },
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
