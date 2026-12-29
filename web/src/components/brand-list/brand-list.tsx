import { serializeJsonLd } from "@/lib/json-ld";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import type { PageLocale } from "@/components/kit/paths";
import { RightsNote } from "@/components/kit/rights-note";
import { TopBar } from "@/components/kit/top-bar";
import type { BrandListModel } from "@/lib/brand-list.server";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { catalogPathFor } from "@/lib/i18n/ko-detail";
import { ListView } from "./list-view";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./brand-list.css";

/** The page of all brands: /design-systems and /ko/design-systems (owner-approved mock-up, 2026-12-29). */
export function BrandList({ locale, list, jsonLd }: { locale: PageLocale; list: BrandListModel; jsonLd: object }) {
  return (
    <>
      <TopBar locale={locale} section="brands" hrefs={{ en: catalogPathFor("en"), ko: catalogPathFor("ko") }} />
      <main id="main" className="kit" lang={locale}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
        <ListView list={list} count={REFERENCE_COUNT} />
      </main>
      <RightsNote locale={locale} />
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}
