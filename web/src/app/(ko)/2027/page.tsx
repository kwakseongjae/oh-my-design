import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { newyearMetadata } from "@/components/newyear/metadata";
import { NewYearPage } from "@/components/newyear/newyear-page";
import { isOpen } from "@/lib/newyear/open.server";

/** /2027: the New Year poster, in Korean only. Not there unless the event is open when the site is built. */
export function generateMetadata(): Metadata {
  return isOpen() ? newyearMetadata() : {};
}

export default function Page() {
  if (!isOpen()) notFound();
  return <NewYearPage />;
}
