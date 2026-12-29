import { event } from "@/lib/gtag";

/** A logo file taken, on the brand's page or in the collection (web/docs/funnel-analytics.md). */
export function trackLogoDownload(args: { reference: string; variant: string; how: "copy" | "file"; location: "ref_detail" | "logos" }) {
  event("ds_logo_download", args);
}
