import type { Metadata } from "next";
import { ConnectPage } from "@/components/connect/connect-page";
import { connectMetadata } from "@/components/connect/metadata";

/** /ko/connect: how to connect an agent, in Korean. Its English twin is /connect. */
export const metadata: Metadata = connectMetadata("ko");

export default function KoreanConnect() {
  return <ConnectPage locale="ko" />;
}
