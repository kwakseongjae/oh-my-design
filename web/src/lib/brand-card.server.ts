import type { BrandCardData } from "@/components/kit/brand-card";
import { ARCHIVE_COPY, domainLabel } from "@/components/brand-a/copy/r11-archive";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { enName, nameLang, paletteOf } from "@/app/(en)/design-systems/archive-rows.server";
import { colorFamilyForHex } from "@/lib/color-family";
import { detailHrefFor } from "@/lib/i18n/ko-detail";
import { hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { tileFor } from "@/lib/logo-picture.server";

/** One reference as a card, in the page's language. Its glow is the first of its colours that has a hue. */
export function brandCard(id: string, locale: "en" | "ko"): BrandCardData {
  const entry = REGISTRY_BY_ID[id];
  const name = locale === "ko" ? koName(id) : enName(entry);
  const palette = paletteOf(entry);
  const lang = nameLang(name, entry.country);
  return {
    id, name, ...(lang === locale ? {} : { nameLang: lang }),
    kind: domainLabel(ARCHIVE_COPY[locale], entry.category),
    href: detailHrefFor(locale, id, hasKoDetailId(id)),
    color: palette.find((hex) => colorFamilyForHex(hex) !== "neutral") ?? palette[0] ?? entry.primaryColor,
    palette,
    tile: tileFor(id),
  };
}
