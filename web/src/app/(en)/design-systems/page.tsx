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
import { collectionLd } from "@/lib/collection-ld";
import { getInstallCounts } from "@/lib/install-counts.server";
import { pageMetadata } from "@/lib/page-metadata";
import { DEFAULT_OG_IMAGE } from "@/lib/site";
import { getViewCounts } from "@/lib/view-counts.server";

export const revalidate = 3600;

const COPY = ARCHIVE_COPY.en;

// The count is the generated literal, never typed by hand.
const TITLE = COPY.meta.title(REFERENCE_COUNT);
const DESCRIPTION = COPY.meta.description(REFERENCE_COUNT);

export const metadata: Metadata = pageMetadata({
  title: TITLE, description: DESCRIPTION, path: "/design-systems", locale: "en",
  languages: { en: "/design-systems", ko: "/ko/design-systems", "x-default": "/design-systems" }, image: DEFAULT_OG_IMAGE,
});

export default async function DesignSystemsPage() {
  const [installs, views] = await Promise.all([getInstallCounts(), getViewCounts()]);
  const list = brandList("en", { installs, views });
  // Every reference the page links to, the most used first, named as its item page names it.
  const jsonLd = collectionLd({ name: COPY.h1, description: DESCRIPTION, path: "/design-systems", locale: "en", items: list.rows.map((r) => ({ name: r.name, path: r.href })) });
  return <BrandList locale="en" list={list} jsonLd={jsonLd} />;
}
