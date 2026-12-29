import type { Metadata } from "next";
import { SupportPage } from "@/components/support/support-page";
import { supportMetadata } from "@/components/support/metadata";

/** /ko/support: contact and support, in Korean. Its English twin is /support. */
export const metadata: Metadata = supportMetadata("ko");

export default function KoreanSupport() {
  return <SupportPage locale="ko" />;
}
