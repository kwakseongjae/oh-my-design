import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { noticeMetadata } from "@/components/newyear/metadata";
import { NewYearNotice } from "@/components/newyear/newyear-page";
import { isOpen } from "@/lib/newyear/open.server";

/** /2027/notice: what happens to a photo. */
export function generateMetadata(): Metadata {
  return isOpen() ? noticeMetadata() : {};
}

export default function Page() {
  if (!isOpen()) notFound();
  return <NewYearNotice />;
}
