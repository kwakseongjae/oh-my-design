import type { Metadata } from "next";
import { landingMetadata } from "@/components/brand-a/metadata";
import { Home } from "@/components/home/home";
import { homeModel } from "@/lib/home.server";
import { getPopularity } from "@/lib/popularity.server";

/**
 * Korean home, under the (ko) root layout so the document says <html lang="ko">. Static: it reads Karrot's file, which only a build has, so
 * the order of the most used is the one of the deployment, as on the brand pages.
 */
export const metadata: Metadata = landingMetadata("ko");

export default async function KoreanHomePage() {
  return <Home home={homeModel("ko", await getPopularity())} />;
}
