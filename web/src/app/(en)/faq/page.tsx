import type { Metadata } from "next";
import { FaqPage } from "@/components/faq/faq-page";
import { faqMetadata } from "@/components/faq/metadata";

/** /faq: what people ask, in English (x-default). Its Korean twin is /ko/faq. */
export const metadata: Metadata = faqMetadata("en");

export default function Faq() {
  return <FaqPage locale="en" />;
}
