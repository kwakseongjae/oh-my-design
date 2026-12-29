import { FIELDS, fieldOf } from "@/data/brand-fields";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { enName, nameLang } from "@/app/(en)/design-systems/archive-rows.server";
import type { BrandCardData } from "@/components/kit/brand-card";
import { detailHrefFor } from "@/lib/i18n/ko-detail";
import { hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { tileFor } from "@/lib/logo-picture.server";

/**
 * What a card calls a company, where there is room for one name: "Olive Young (올리브영)" is 올리브영 on a Korean page, and
 * "Claude (Anthropic)" is Claude. Its own page says the whole of it.
 */
export function shortName(name: string, locale: "en" | "ko"): string {
  const [, outside, inside] = /^(.+?)\s*\(([^)]+)\)$/.exec(name) ?? [];
  if (!outside) return name;
  return locale === "ko" && /[가-힣]/.test(inside) && !/[가-힣]/.test(outside) ? inside : outside;
}

/** One reference as a card, in the page's language. */
export function brandCard(id: string, locale: "en" | "ko"): BrandCardData {
  const entry = REGISTRY_BY_ID[id];
  const name = shortName(locale === "ko" ? koName(id) : enName(entry), locale);
  const lang = nameLang(name, entry.country);
  return {
    id, name, ...(lang === locale ? {} : { nameLang: lang }),
    kind: FIELDS[fieldOf(entry)][locale],
    href: detailHrefFor(locale, id, hasKoDetailId(id)),
    tile: tileFor(id),
  };
}
