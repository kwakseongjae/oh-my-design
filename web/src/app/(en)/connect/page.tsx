import type { Metadata } from "next";
import { ConnectPage } from "@/components/connect/connect-page";
import { connectMetadata } from "@/components/connect/metadata";

/** /connect: how to connect an agent, in English (x-default). Its Korean twin is /ko/connect. */
export const metadata: Metadata = connectMetadata("en");

export default function Connect() {
  return <ConnectPage locale="en" />;
}
