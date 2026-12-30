import { SiteFooterA } from "@/components/brand-a/site-footer";
import { JsonLd } from "@/components/kit/json-ld";
import { LOGOS_PATH, type PageLocale } from "@/components/kit/paths";
import { TopBar } from "@/components/kit/top-bar";
import { collectionLd } from "@/lib/collection-ld";
import type { LogoRow } from "@/lib/logo-page.server";
import { LOGOS_COPY } from "./copy";
import { LogosView } from "./logos-view";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./logos.css";

/** Every logo and site icon this site holds: /logos and /ko/logos (owner-approved mock-up, 2026-12-29). */
export function LogosPage({ locale, rows }: { locale: PageLocale; rows: readonly LogoRow[] }) {
  return (
    <>
      <TopBar locale={locale} section="logos" hrefs={LOGOS_PATH} />
      <main id="main" className="kit" lang={locale}>
        <JsonLd data={collectionLd({ name: LOGOS_COPY[locale].h1, description: LOGOS_COPY[locale].meta.description, path: LOGOS_PATH[locale], locale, items: rows.map((r) => ({ name: r.name, path: r.href })) })} />
        <LogosView locale={locale} rows={rows} />
      </main>
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}
