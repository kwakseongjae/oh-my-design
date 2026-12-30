/**
 * Design-system detail route — /design-systems/<id>.
 *
 * Server component, built ahead for every reference (generateStaticParams). What the page shows is decided in
 * lib/brand-page/page.server.ts and laid out in components/brand-page; metadata and JSON-LD are here.
 */

import { serializeJsonLd } from "@/lib/json-ld";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { BrandPage } from "@/components/brand-page/brand-page";
import { BRAND_PAGE_COPY } from "@/components/brand-page/copy";
import { TopBar } from "@/components/kit/top-bar";
import { pageDescription } from "@/lib/brand-page/description";
import { brandPage } from "@/lib/brand-page/page.server";
import { getPopularity } from "@/lib/popularity.server";
import { firstSentence } from "../archive-rows.server";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { getReferenceEnglishEditorial } from "@/lib/references/editorial";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { lastRead } from "@/lib/references/read-days.server";
import { pagesRead } from "@/lib/references/pages-read";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { koDetailPath } from "@/lib/i18n/ko-detail";
import { ARCHIVE_COPY } from "@/components/brand-a/copy/r11-archive";

const SITE_URL = "https://oh-my-design.kr";

/**
 * Display name for a reference id on this English page — the registry `name`
 * first, then `displayName`, then a title-cased id.
 *
 * `name` leads because 170 references carry a native-script `displayName`
 * ("토스뱅크", "삼쩜삼") that read as mixed script inside an English title and
 * H1. The title, H1, breadcrumb and JSON-LD all read this one function so they
 * cannot name the brand differently.
 */
function refName(id: string): string {
  return (
    REGISTRY_BY_ID[id]?.name ||
    REGISTRY_BY_ID[id]?.displayName ||
    id.replace(".app", "").replace(/^./, (c) => c.toUpperCase())
  );
}

/**
 * "{Name} DESIGN.md — Colors, Typography, Components" (owner decision 3,
 * 2026-10-20: the title and the h1 both say "{Name} DESIGN.md"; URLs unchanged).
 * The suffix steps down so the title stays within 60 characters where it can, and
 * is left out where the file holds no values.
 */
function detailTitle(id: string, name: string): string {
  const head = `${name} DESIGN.md`;
  if (!REGISTRY_BY_ID[id].tokens) return head;
  for (const tail of [" — Colors, Typography, Components", " — Colors & Typography"]) {
    if ((head + tail).length <= 60) return head + tail;
  }
  return head;
}

/** The page's model, asked for by the metadata and by the page; React keeps it for the request. */
const load = cache(async (id: string) => {
  const detail = loadDetail(id);
  if (!detail) return null;
  const page = brandPage(detail, refName(id), "en", await getPopularity());
  // The meta, OG and Article description: values the page shows, then what the company is.
  return { detail, page, description: pageDescription(page, firstSentence(detail.mood)) };
});

export async function generateStaticParams() {
  return REGISTRY.map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const loaded = await load(id);
  if (!loaded) return { title: "Reference not found" };
  const name = refName(id), desc = loaded.description;
  const path = `/design-systems/${id}`;
  const editorial = getReferenceEnglishEditorial(id);
  // "{Name} DESIGN.md" + a short suffix; no site suffix, as before: the brand
  // and the file name are the part a result needs to show.
  const title = detailTitle(id, name);
  return {
    title,
    description: desc,
    // canonical = HTML page; expose the raw-markdown twin as an alternate so
    // agents/crawlers can discover /<id>/design.md (handler: /r/[id]).
    alternates: {
      canonical: path,
      // The Korean twin is named only where it exists (lib/i18n/ko-detail.ts);
      // the Korean page names this one back, with x-default here.
      languages: hasKoDetailId(id)
        ? { en: path, ko: koDetailPath(id), "x-default": path }
        : { en: path, "x-default": path },
      types: { "text/markdown": `/${id}/design.md` },
    },
    ...(editorial ? { keywords: [...editorial.keywords] } : {}),
    openGraph: {
      title,
      description: desc,
      url: path,
      type: "article",
      locale: "en_US",
      images: [`/og/reference?id=${id}`],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [`/og/reference?id=${id}`],
    },
  };
}

export default async function DesignSystemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const loaded = await load(id);
  if (!loaded) notFound();
  const { detail, page, description } = loaded, name = refName(id);
  const pageUrl = `${SITE_URL}/design-systems/${id}`;

  // Article (dateModified feeds freshness; the days are under the parts of the page) and
  // BreadcrumbList: brands, the field, the brand. The page itself shows no trail
  // (approved mock-up, 2026-12-29); its links lead to the same places.
  const modified = lastRead(id);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      inLanguage: "en",
      headline: BRAND_PAGE_COPY.en.h1(name),
      description,
      mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
      about: { "@type": "Brand", name },
      ...(modified ? { dateModified: modified } : {}),
      additionalProperty: [
        {
          "@type": "PropertyValue",
          name: "referenceQualityStatus",
          value: detail.referenceQuality.status,
        },
      ],
      ...(detail.referenceAst?.evidence?.sources.length
        ? { citation: pagesRead(detail.referenceAst.evidence.sources) }
        : {}),
      author: { "@type": "Organization", name: "oh-my-design", url: SITE_URL },
      publisher: { "@type": "Organization", name: "oh-my-design", url: SITE_URL },
      isPartOf: {
        "@type": "Collection",
        name: `oh-my-design ${ARCHIVE_COPY.en.h1}`,
        url: `${SITE_URL}/design-systems`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: page.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${SITE_URL}${c.href}` })),
    },
  ];

  return (
    <>
      <TopBar locale="en" section="brands" hrefs={{ en: `/design-systems/${id}`, ...(hasKoDetailId(id) ? { ko: koDetailPath(id) } : {}) }} />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
        <BrandPage page={page} designMd={detail.designMd} />
      </main>
      <SiteFooterA />
    </>
  );
}
