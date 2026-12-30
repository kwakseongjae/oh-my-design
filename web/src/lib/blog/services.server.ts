import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { detailHrefFor } from "@/lib/i18n/ko-detail";
import { hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { SITE_ORIGIN, siteHref } from "@/lib/site";
import type { PostLocale } from "./locales";

/** Only links to real item pages count. Locale, query and fragment don't identify a service. */
export function articleServices(links: string[], locale: PostLocale) {
  const ids = new Set<string>();
  for (const href of links) {
    if (!/^(?:https?:\/\/|\/)/i.test(href) || !URL.canParse(href, SITE_ORIGIN)) continue;
    const url = new URL(href, SITE_ORIGIN);
    if (url.origin !== SITE_ORIGIN) continue;
    const id = /^\/(?:ko\/)?design-systems\/([^/]+)\/?$/.exec(url.pathname)?.[1];
    if (id && Object.hasOwn(REGISTRY_BY_ID, id)) ids.add(id);
  }
  return Array.from(ids, (id) => ({
    name: locale === "ko" ? koName(id) : REGISTRY_BY_ID[id].name,
    href: siteHref(detailHrefFor(locale, id, hasKoDetailId(id))),
  }));
}
