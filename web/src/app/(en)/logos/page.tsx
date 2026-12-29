import { LogosPage } from "@/components/logos/logos-page";
import { logosMetadata } from "@/components/logos/metadata";
import { getInstallCounts } from "@/lib/install-counts.server";
import { logoRows } from "@/lib/logo-page.server";
import { getViewCounts } from "@/lib/view-counts.server";

/** /logos, in English (x-default). Its Korean twin is /ko/logos. The order comes from the same hourly counts as the brands. */
export const revalidate = 3600;
export const metadata = logosMetadata("en");

export default async function Logos() {
  const [installs, views] = await Promise.all([getInstallCounts(), getViewCounts()]);
  return <LogosPage locale="en" rows={logoRows("en", { installs, views })} />;
}
