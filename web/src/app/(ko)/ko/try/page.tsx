import type { Metadata } from "next";
import { tryMetadata } from "@/components/try/metadata";
import { TryPage } from "@/components/try/try-page";

/** /ko/try: first requests to copy, for people who do not write code. In Korean only. */
export const metadata: Metadata = tryMetadata();

export default function KoreanTry() {
  return <TryPage />;
}
