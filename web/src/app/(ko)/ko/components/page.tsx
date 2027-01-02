import { ComponentsPage } from "@/components/components-page/components-page";
import { componentsMetadata } from "@/components/components-page/metadata";
import { componentsPage } from "@/lib/components-page.server";

/** /ko/components, in Korean. Its English twin is /components. Made of files of this repository only, so it is built once. */
export const dynamic = "force-static";
export const metadata = componentsMetadata("ko");

export default function KoreanComponents() {
  return <ComponentsPage page={componentsPage("ko")} />;
}
