import type { Metadata } from "next";
import { landingMetadata } from "@/components/brand-a/metadata";
import { Home } from "@/components/home/home";
import { homeModel } from "@/lib/home.server";
import { getPopularity } from "@/lib/popularity.server";

/**
 * Home (English, x-default). Its twins are /ko, /ja and /zh-tw; all four name each other as hreflang alternates
 * (src/lib/i18n/site-locales.ts). Static: it reads Karrot's file, which only a build has, so
 * the order of the most used is the one of the deployment, as on the brand pages.
 */
export const metadata: Metadata = landingMetadata("en");

export default async function HomePage() {
  return <Home home={homeModel("en", await getPopularity())} />;
}
