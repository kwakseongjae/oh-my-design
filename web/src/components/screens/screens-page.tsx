import { notFound } from "next/navigation";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { JsonLd } from "@/components/kit/json-ld";
import { TopBar } from "@/components/kit/top-bar";
import { collectionLd } from "@/lib/collection-ld";
import { readGallery } from "@/lib/screens/gallery.server";
import { GALLERY_COPY, SCREENS_PATH, type ScreensLocale } from "./copy";
import { ScreensGallery } from "./screens-gallery";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./screens-gallery.css";

/**
 * The page behind /screens and /ko/screens. Not found while there are no screens to read: nothing published
 * (lib/screens/public.server.ts) and no local folder configured. lib/screens/source.server.ts decides.
 */
export function ScreensPage({ locale }: { locale: ScreensLocale }) {
  const model = readGallery(locale);
  if (!model) notFound();
  return (
    <>
      <TopBar locale={locale} section="screens" hrefs={SCREENS_PATH} />
      <main id="main" className="kit" lang={locale}>
        <JsonLd data={collectionLd({ name: GALLERY_COPY[locale].h1, description: GALLERY_COPY[locale].meta.description, path: SCREENS_PATH[locale], locale, items: model.services.map((s) => ({ name: s.name, path: s.screensHref })) })} />
        <ScreensGallery model={model} locale={locale} />
      </main>
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}
