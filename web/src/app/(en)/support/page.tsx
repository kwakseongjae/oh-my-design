import type { Metadata } from "next";
import { SupportPage } from "@/components/support/support-page";
import { supportMetadata } from "@/components/support/metadata";

/** /support: contact and support, in English (x-default). Its Korean twin is /ko/support. */
export const metadata: Metadata = supportMetadata("en");

export default function Support() {
  return <SupportPage locale="en" />;
}
