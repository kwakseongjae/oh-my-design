/**
 * Design-system detail route — /design-systems/<id>.
 *
 * Server component, built ahead for every reference (generateStaticParams). What the page shows is decided in
 * lib/brand-page/page.server.ts and laid out in components/brand-page; metadata and JSON-LD are here.
 */

import { serializeJsonLd } from "@/lib/json-ld";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { BrandPage } from "@/components/brand-page/brand-page";
import { BRAND_PAGE_COPY } from "@/components/brand-page/copy";
import { TopBar } from "@/components/kit/top-bar";
import { brandPage } from "@/lib/brand-page/page.server";
import { getPopularity } from "@/lib/popularity.server";
import { firstSentence } from "../archive-rows.server";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { getReferenceEnglishEditorial } from "@/lib/references/editorial";
import { loadDetail, type LoadedDetail } from "@/lib/references/detail-loader.server";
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
 * The suffix steps down so the title stays within 60 characters where it can.
 */
function detailTitle(name: string): string {
  const head = `${name} DESIGN.md`;
  for (const tail of [" — Colors, Typography, Components", " — Colors & Typography"]) {
    if ((head + tail).length <= 60) return head + tail;
  }
  return head;
}

/**
 * Answer-first extract — the 2-3 sentence summary Claude/Brave lift and cite.
 * Built from values the page shows (or the reviewed editorial summary), and used
 * as the meta / OG description and the JSON-LD `description`. The line under the h1 is
 * another one: from our notes on the brand, else from its recorded colours (lib/brand-page).
 */
function buildSummary(
  name: string,
  detail: LoadedDetail | null,
): string {
  if (!detail) return "";
  const editorial = getReferenceEnglishEditorial(detail.id);
  if (editorial) return editorial.canonicalSummary;
  const facts = [
    detail.primary ? `${detail.primary} as a documented primary color` : null,
    detail.fontFamily ? `${detail.fontFamily} for typography${detail.mono ? ` and ${detail.mono} for code` : ""}` : null,
    detail.radius ? `${detail.radius} corner radius` : null,
  ].filter(Boolean);
  const factsSentence = facts.length > 0
    ? `${name}'s reference documents ${facts.join(", ")}.`
    : "";
  const moodSentence = firstSentence(detail.mood).slice(0, 220).trim();
  return [factsSentence, moodSentence].filter(Boolean).join(" ");
}

export async function generateStaticParams() {
  return REGISTRY.map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const detail = loadDetail(id);
  if (!detail) return { title: "Reference not found" };
  const name = refName(id);
  const path = `/design-systems/${id}`;
  const editorial = getReferenceEnglishEditorial(id);
  // "{Name} DESIGN.md" + a short suffix; no site suffix, as before — the brand
  // and the file name are the part a result needs to show. The answer-first
  // summary is the description (extractable, and identical to the JSON-LD
  // description).
  const title = detailTitle(name);
  const desc =
    buildSummary(name, detail) ||
    `${name} DESIGN.md — colors, typography and components for your coding agent.`;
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
  const detail = loadDetail(id);
  if (!detail) notFound();
  const name = refName(id);
  const page = brandPage(detail, name, "en", await getPopularity());
  const summary = buildSummary(name, detail);
  const pageUrl = `${SITE_URL}/design-systems/${id}`;

  // Article (dateModified feeds freshness; the day is at the foot of the page) and
  // BreadcrumbList: brands, the field, the brand. The page itself shows no trail
  // (approved mock-up, 2026-12-29); its links lead to the same places.
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      inLanguage: "en",
      headline: BRAND_PAGE_COPY.en.h1(name),
      description: summary,
      mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
      about: { "@type": "Brand", name },
      ...(detail.referenceQuality.tokensExtractedAt || detail.referenceQuality.verifiedAt
        ? {
            dateModified:
              detail.referenceQuality.tokensExtractedAt
              ?? detail.referenceQuality.verifiedAt
              ?? undefined,
          }
        : {}),
      additionalProperty: [
        {
          "@type": "PropertyValue",
          name: "referenceQualityStatus",
          value: detail.referenceQuality.status,
        },
      ],
      ...(detail.referenceAst?.evidence?.sources.length
        ? { citation: detail.referenceAst.evidence.sources.map((source) => source.url) }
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
