import { FIELDS, fieldOf } from "@/data/brand-fields";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { enName, nameLang } from "@/app/(en)/design-systems/archive-rows.server";
import type { BrandCardData } from "@/components/kit/brand-card";
import { detailHrefFor } from "@/lib/i18n/ko-detail";
import { hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { tileFor } from "@/lib/logo-picture.server";

/** One reference as a card, in the page's language. */
export function brandCard(id: string, locale: "en" | "ko"): BrandCardData {
  const entry = REGISTRY_BY_ID[id];
  const name = locale === "ko" ? koName(id) : enName(entry);
  const lang = nameLang(name, entry.country);
  return {
    id, name, ...(lang === locale ? {} : { nameLang: lang }),
    kind: FIELDS[fieldOf(entry)][locale],
    href: detailHrefFor(locale, id, hasKoDetailId(id)),
    tile: tileFor(id),
  };
}
