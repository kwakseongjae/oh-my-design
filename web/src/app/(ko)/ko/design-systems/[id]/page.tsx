/**
 * Korean item page — /ko/design-systems/<id> (growth plan P2, IA-PLAN Phase 3).
 *
 * Under the (ko) root layout, so the document is <html lang="ko">. It renders the
 * same BrandPage as /design-systems/<id> with Korean words: what its button copies
 * is the canonical English file, byte for byte (shared loader), and the summary
 * (the meta / OG / JSON-LD description) is a Korean sentence over values the page
 * shows (ko-summary.ts), never a translation of the English body or editorial.
 *
 * Scope: every Korean reference plus every verified one (lib/i18n/ko-detail.ts).
 * Anything else 404s here (dynamicParams = false) and its English page declares
 * no Korean twin.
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
import { ARCHIVE_COPY } from "@/components/brand-a/copy/r11-archive";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { KO_DETAIL_IDS, hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { KO_CATALOG_PATH, enDetailPath, koDetailPath } from "@/lib/i18n/ko-detail";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { koDescription, koDetailTitle, koSummary } from "./ko-summary";

const SITE_URL = "https://oh-my-design.kr";

export const dynamicParams = false;

export async function generateStaticParams() {
  return KO_DETAIL_IDS.map((id) => ({ id }));
}

function load(id: string) {
  if (!hasKoDetailId(id)) return null;
  const detail = loadDetail(id);
  if (!detail) return null;
  const name = koName(id);
  const summary = koSummary(name, {
    primary: detail.primary,
    fontFamily: detail.fontFamily,
    mono: detail.mono,
    radius: detail.radius,
  });
  return { detail, name, summary };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const page = load(id);
  if (!page) return { title: "레퍼런스를 찾을 수 없어요" };
  const { name, summary } = page;
  const path = koDetailPath(id);
  const en = enDetailPath(id);
  const title = koDetailTitle(name);
  const description = koDescription(name, summary);
  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: { ko: path, en, "x-default": en },
      types: { "text/markdown": `/${id}/design.md` },
    },
    openGraph: {
      title,
      description,
      url: path,
      type: "article",
      locale: "ko_KR",
      // The reference card is language-neutral (name, colour, tokens); there is no Korean variant.
      images: [`/og/reference?id=${id}&lang=ko`],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/og/reference?id=${id}&lang=ko`],
    },
  };
}

export default async function KoreanDesignSystemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const loaded = load(id);
  if (!loaded) notFound();
  const { detail, name, summary } = loaded;
  const page = brandPage(detail, name, "ko", await getPopularity());
  const pageUrl = `${SITE_URL}${koDetailPath(id)}`;
  const enName = REGISTRY_BY_ID[id]?.name;

  // Article + BreadcrumbList, as on the English page.
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      inLanguage: "ko",
      headline: BRAND_PAGE_COPY.ko.h1(name),
      description: summary,
      mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
      about: { "@type": "Brand", name, ...(enName && enName !== name ? { alternateName: enName } : {}) },
      ...(detail.referenceQuality.tokensExtractedAt || detail.referenceQuality.verifiedAt
        ? { dateModified: detail.referenceQuality.tokensExtractedAt ?? detail.referenceQuality.verifiedAt ?? undefined }
        : {}),
      ...(detail.referenceAst?.evidence?.sources.length
        ? { citation: detail.referenceAst.evidence.sources.map((source) => source.url) }
        : {}),
      author: { "@type": "Organization", name: "oh-my-design", url: SITE_URL },
      publisher: { "@type": "Organization", name: "oh-my-design", url: SITE_URL },
      isPartOf: { "@type": "Collection", name: `oh-my-design ${ARCHIVE_COPY.ko.h1}`, url: `${SITE_URL}${KO_CATALOG_PATH}` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: page.crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${SITE_URL}${c.href}` })),
    },
  ];

  return (
    <>
      <TopBar locale="ko" section="brands" hrefs={{ en: enDetailPath(id), ko: koDetailPath(id) }} />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
        <BrandPage page={page} designMd={detail.designMd} />
      </main>
      <SiteFooterA locale="ko" current="ko" />
    </>
  );
}
