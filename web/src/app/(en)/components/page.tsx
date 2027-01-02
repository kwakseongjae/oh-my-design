import { ComponentsPage } from "@/components/components-page/components-page";
import { componentsMetadata } from "@/components/components-page/metadata";
import { componentsPage } from "@/lib/components-page.server";

/** /components, in English (x-default). Its Korean twin is /ko/components. Made of files of this repository only, so it is built once. */
export const dynamic = "force-static";
export const metadata = componentsMetadata("en");

export default function Components() {
  return <ComponentsPage page={componentsPage("en")} />;
}
