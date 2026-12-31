import type { Metadata } from "next";
import { sheetMetadata } from "@/components/try/metadata";
import { Sheet } from "@/components/try/sheet";

/** /ko/try/print: the same requests on one A4, for a class. */
export const metadata: Metadata = sheetMetadata();

export default function KoreanTrySheet() {
  return <Sheet />;
}
