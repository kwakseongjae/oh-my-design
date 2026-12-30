import type { Metadata } from "next";
import { FaqPage } from "@/components/faq/faq-page";
import { faqMetadata } from "@/components/faq/metadata";

/** /ko/faq: what people ask, in Korean. Its English twin is /faq, which was in Korean until 2026-12-30. */
export const metadata: Metadata = faqMetadata("ko");

export default function KoreanFaq() {
  return <FaqPage locale="ko" />;
}
