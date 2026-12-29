import { LogosPage } from "@/components/logos/logos-page";
import { logosMetadata } from "@/components/logos/metadata";
import { getInstallCounts } from "@/lib/install-counts.server";
import { logoRows } from "@/lib/logo-page.server";
import { getViewCounts } from "@/lib/view-counts.server";

/** /ko/logos, in Korean. Its English twin is /logos. The order comes from the same hourly counts as the brands. */
export const revalidate = 3600;
export const metadata = logosMetadata("ko");

export default async function KoreanLogos() {
  const [installs, views] = await Promise.all([getInstallCounts(), getViewCounts()]);
  return <LogosPage locale="ko" rows={logoRows("ko", { installs, views })} />;
}
