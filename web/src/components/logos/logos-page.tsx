import { SiteFooterA } from "@/components/brand-a/site-footer";
import { LOGOS_PATH, type PageLocale } from "@/components/kit/paths";
import { RightsNote } from "@/components/kit/rights-note";
import { TopBar } from "@/components/kit/top-bar";
import type { LogoRow } from "@/lib/logo-page.server";
import { LogosView } from "./logos-view";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./logos.css";

/** Every logo and site icon this site holds: /logos and /ko/logos (owner-approved mock-up, 2026-12-29). */
export function LogosPage({ locale, rows }: { locale: PageLocale; rows: readonly LogoRow[] }) {
  return (
    <>
      <TopBar locale={locale} section="logos" hrefs={LOGOS_PATH} />
      <main id="main" className="kit" lang={locale}><LogosView locale={locale} rows={rows} /></main>
      <RightsNote locale={locale} />
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}
