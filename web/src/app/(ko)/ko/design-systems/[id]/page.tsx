/**
 * Korean item page — /ko/design-systems/<id> (growth plan P2, IA-PLAN Phase 3).
 *
 * Under the (ko) root layout, so the document is <html lang="ko">. It renders the
 * same BrandPage as /design-systems/<id> with Korean words: what its button copies
 * is the canonical English file, byte for byte (shared loader), and the meta, OG and
 * Article description is a Korean sentence over values the page shows
 * (lib/brand-page/description.ts), never a translation of the English body or editorial.
 *
 * Scope: every Korean reference plus every verified one (lib/i18n/ko-detail.ts).
 * Anything else 404s here (dynamicParams = false) and its English page declares
 * no Korean twin.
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
import { ARCHIVE_COPY } from "@/components/brand-a/copy/r11-archive";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { lastRead } from "@/lib/references/read-days.server";
import { pagesRead } from "@/lib/references/pages-read";
import { KO_DETAIL_IDS, hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { KO_CATALOG_PATH, enDetailPath, koDetailPath } from "@/lib/i18n/ko-detail";
import { REGISTRY_BY_ID } from "@/data/registry.generated";

const SITE_URL = "https://oh-my-design.kr";

export const dynamicParams = false;

/** "{표시명} DESIGN.md — 색상·타이포그래피·컴포넌트" (owner decision 3, 2026-10-20), without the rest where the file holds no values. */
const koDetailTitle = (id: string, name: string) => `${name} DESIGN.md${REGISTRY_BY_ID[id].tokens ? " — 색상·타이포그래피·컴포넌트" : ""}`;

export async function generateStaticParams() {
  return KO_DETAIL_IDS.map((id) => ({ id }));
}

/** The page's model, asked for by the metadata and by the page; React keeps it for the request. */
const load = cache(async (id: string) => {
  const detail = hasKoDetailId(id) ? loadDetail(id) : null;
  if (!detail) return null;
  const name = koName(id), page = brandPage(detail, name, "ko", await getPopularity());
  return { detail, name, page, description: pageDescription(page) };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const loaded = await load(id);
  if (!loaded) return { title: "레퍼런스를 찾을 수 없습니다" };
  const { name, description } = loaded;
  const path = koDetailPath(id);
  const en = enDetailPath(id);
  const title = koDetailTitle(id, name);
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
  const loaded = await load(id);
  if (!loaded) notFound();
  const { detail, name, page, description } = loaded;
  const pageUrl = `${SITE_URL}${koDetailPath(id)}`;
  const enName = REGISTRY_BY_ID[id]?.name;

  // Article + BreadcrumbList, as on the English page.
  const modified = lastRead(id);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      inLanguage: "ko",
      headline: BRAND_PAGE_COPY.ko.h1(name),
      description,
      mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
      about: { "@type": "Brand", name, ...(enName && enName !== name ? { alternateName: enName } : {}) },
      ...(modified ? { dateModified: modified } : {}),
      ...(detail.referenceAst?.evidence?.sources.length
        ? { citation: pagesRead(detail.referenceAst.evidence.sources) }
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
