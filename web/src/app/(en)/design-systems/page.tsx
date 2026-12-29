/**
 * The list of brands (/design-systems). Static with ISR: the order comes from counts in KV that refresh hourly; a build
 * without them falls back to a fixed order. The rows are read on the server (lib/brand-list.server.ts), so the client
 * bundle carries only what a card shows and the search needs.
 */
import type { Metadata } from "next";
import { ARCHIVE_COPY } from "@/components/brand-a/copy/r11-archive";
import { BrandList } from "@/components/brand-list/brand-list";
import { brandList } from "@/lib/brand-list.server";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { getInstallCounts } from "@/lib/install-counts.server";
import { DEFAULT_OG_IMAGE, SITE_ORIGIN } from "@/lib/site";
import { getViewCounts } from "@/lib/view-counts.server";

export const revalidate = 3600;

const COPY = ARCHIVE_COPY.en;

// The count is the generated literal, never typed by hand.
const TITLE = COPY.meta.title(REFERENCE_COUNT);
const DESCRIPTION = COPY.meta.description(REFERENCE_COUNT);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/design-systems",
    languages: { en: "/design-systems", ko: "/ko/design-systems", "x-default": "/design-systems" },
  },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/design-systems", type: "website", images: [DEFAULT_OG_IMAGE] },
};

export default async function DesignSystemsPage() {
  const [installs, views] = await Promise.all([getInstallCounts(), getViewCounts()]);
  const list = brandList("en", { installs, views });
  // CollectionPage + ItemList: every reference the page links to, the most used first, named as its item page names it.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: COPY.h1,
    url: `${SITE_ORIGIN}/design-systems`,
    isPartOf: { "@type": "WebSite", name: "oh-my-design", url: SITE_ORIGIN },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: list.rows.length,
      itemListElement: list.rows.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.name, url: `${SITE_ORIGIN}${r.href}` })),
    },
  };
  return <BrandList locale="en" list={list} jsonLd={jsonLd} />;
}
