/**
 * The DESIGN.md archive (/design-systems) — server half. Reads the registry, the
 * quality table, the collection filters and the install counters here and hands
 * the client view only the rows it renders.
 *
 * Until 2026-10-01 this whole page was a client component that imported the
 * registry directly. Each client entry that did so (this page, the detail
 * view, the builder) got its own ~530 KB gz copy of the 521-reference
 * registry, so browsing directory → detail → builder downloaded it up to
 * three times. Keep registry / quality imports on this side of the boundary.
 *
 * Static with ISR (round 11): the install counts on the cards come from KV and
 * refresh hourly. A build without KV credentials renders no counts.
 */

import type { Metadata } from "next";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { SiteHeaderA } from "@/components/brand-a/site-header";
import { getAllDesignSystems } from "@/lib/design-systems";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { DEFAULT_OG_IMAGE, SITE_ORIGIN } from "@/lib/site";
import { COLLECTIONS, getCollectionEntries } from "@/lib/collections";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { getInstallCounts } from "@/lib/install-counts.server";
import { getViewCounts } from "@/lib/view-counts.server";
import { ARCHIVE_COPY } from "@/components/brand-a/copy/r11-archive";
import { archiveRow, defaultOrder, enName } from "./archive-rows.server";
import { CatalogView, type CatalogCollection } from "./catalog-view";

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
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/design-systems",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function DesignSystemsPage() {
  const [installs, views] = await Promise.all([getInstallCounts(), getViewCounts()]);
  // Default order: installs, then 30-day page views; ties keep the old grid order
  // (official systems, then brand guides, then the rest, by name).
  const rows = defaultOrder(
    getAllDesignSystems()
      .map((ds) => REGISTRY_BY_ID[ds.refId])
      .filter((r) => !!r)
      .map((r) => archiveRow(r, "en", installs, views)),
  );
  const collections: CatalogCollection[] = COLLECTIONS.map((c) => ({
    slug: c.slug,
    titleEn: c.titleEn,
    introEn0: c.introEn[0],
    ...(c.colorFamily ? { colorFamily: c.colorFamily } : {}),
    ids: getCollectionEntries(c.slug).map((entry) => entry.id),
  }));

  // CollectionPage + ItemList mirroring the grid the server renders: every
  // reference, in grid order, named as its card and its item page name it.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: COPY.h1,
    url: `${SITE_ORIGIN}/design-systems`,
    isPartOf: { "@type": "WebSite", name: "oh-my-design", url: SITE_ORIGIN },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: rows.length,
      itemListElement: rows.map((r, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: enName(REGISTRY_BY_ID[r.id]),
        url: `${SITE_ORIGIN}/design-systems/${r.id}`,
      })),
    },
  };

  return (
    <>
      <SiteHeaderA localeHrefs={{ en: "/design-systems", ko: "/ko/design-systems" }} current="en" />
      <div id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <CatalogView
          locale="en"
          rows={rows}
          collections={collections}
          intro={
            <section className="sq-wrap sq-arch-hero">
              <h1>{COPY.h1}</h1>
              <p className="sq-arch-lede">{COPY.lede(REFERENCE_COUNT)}</p>
            </section>
          }
        />
      </div>
      <SiteFooterA />
    </>
  );
}
