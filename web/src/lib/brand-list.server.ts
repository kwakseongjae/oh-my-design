/**
 * The list of brands (/design-systems, /ko/design-systems), read on the server: every reference as a row, the most used
 * first, and the fields people look in. The rows cross into the client view, so the registry itself never does
 * (lib/client-registry-boundary.test.ts).
 */
import { ARCHIVE_COPY } from "@/components/brand-a/copy/r11-archive";
import type { BrandCardData } from "@/components/kit/brand-card";
import type { PageLocale } from "@/components/kit/paths";
import { FIELD_FACES, FIELDS, fieldOf, type Field } from "@/data/brand-fields";
import mostUsed from "@/data/most-used.json";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { REFERENCE_QUALITY_BY_ID } from "@/data/reference-quality.generated";
import { archiveRegion, summaryOf } from "@/app/(en)/design-systems/archive-rows.server";
import { brandCard } from "@/lib/brand-card.server";
import { COLLECTIONS, getCollectionEntries } from "@/lib/collections";
import { getAllDesignSystems } from "@/lib/design-systems";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { tileFor, type TilePicture } from "@/lib/logo-picture.server";
import { byPopularity, type Popularity } from "@/lib/popularity";
import { otherNames } from "@/lib/search-aliases";

export interface ListRow extends BrandCardData {
  field: Field;
  /** Other names the search knows it by, and what its file says it is. Never shown. */
  terms: string[];
}
export interface ListField { key: Field; name: string; ids: string[]; faces: TilePicture[] }
/** What an address from before the fields asks for: /design-systems?collection=…, ?region=…, ?domain=… */
export interface ListGroup { param: "collection" | "region" | "domain"; value: string; title: string; intro?: string; ids: string[] }
export interface BrandListModel { locale: PageLocale; rows: ListRow[]; popular: string[]; fields: ListField[]; groups: ListGroup[] }

/** With nothing counted: English, the official systems first; Korean, the Korean companies, then those with a Korean page. */
function baseOrder(locale: PageLocale): string[] {
  if (locale === "en") return getAllDesignSystems().map((ds) => ds.refId);
  const rank = (id: string) => Number(REGISTRY_BY_ID[id].country !== "KR") * 4 + Number(!hasKoDetailId(id)) * 2 + Number(REFERENCE_QUALITY_BY_ID[id]?.status !== "verified_v2");
  return REGISTRY.map((r) => r.id).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, "en"));
}

const LAST_SEEN = new Map(mostUsed.ids.map((id, i) => [id, i]));
const lastSeen = (id: string) => LAST_SEEN.get(id) ?? mostUsed.ids.length;

/**
 * Every reference, the most used first. When nothing can be counted (a preview without the store, or the store is down)
 * the first hundred stand as the live list showed them on the day in data/most-used.json: the page calls them the most
 * used, and an alphabet is not that. Only their order is kept, never a number.
 */
export function rankedIds(locale: PageLocale, popularity: Popularity): string[] {
  const counted = Object.keys(popularity.installs).length + Object.keys(popularity.views).length > 0;
  return baseOrder(locale).sort(counted ? byPopularity(popularity) : (a, b) => lastSeen(a) - lastSeen(b)); // a stable sort: ties keep the base order
}

export function brandList(locale: PageLocale, popularity: Popularity): BrandListModel {
  const ids = rankedIds(locale, popularity);
  const rows = ids.map((id): ListRow => {
    const entry = REGISTRY_BY_ID[id], card = brandCard(id, locale);
    return { ...card, field: fieldOf(entry), terms: [...new Set([id, entry.name, entry.displayName, ...otherNames(entry), summaryOf(id)])].filter((t) => t && t !== card.name) };
  });
  const fields = (Object.keys(FIELDS) as Field[]).map((key): ListField => ({
    key, name: FIELDS[key][locale], ids: rows.filter((r) => r.field === key).map((r) => r.id),
    faces: FIELD_FACES[key].flatMap((id) => tileFor(id) ?? []),
  })).sort((a, b) => Number(a.key === "rest") - Number(b.key === "rest") || b.ids.length - a.ids.length);

  const copy = ARCHIVE_COPY[locale];
  const of = (test: (id: string) => boolean) => ids.filter(test);
  const groups: ListGroup[] = [
    ...(["KR", "JP", "TW", "CN", "other"] as const).map((value) => ({ param: "region" as const, value, title: copy.regions[value], ids: of((id) => archiveRegion(REGISTRY_BY_ID[id].country) === value) })),
    ...[...new Set(REGISTRY.map((r) => r.category))].map((value) => ({ param: "domain" as const, value, title: copy.domains[value] ?? value, ids: of((id) => REGISTRY_BY_ID[id].category === value) })),
    // The former /collections pages exist in English only; their addresses lead here (next.config.ts).
    ...(locale === "en" ? COLLECTIONS.map((c) => { const has = new Set(getCollectionEntries(c.slug).map((e) => e.id)); return { param: "collection" as const, value: c.slug, title: c.titleEn, intro: c.introEn[0], ids: of((id) => has.has(id)) }; }) : []),
  ];
  return { locale, rows, popular: ids.slice(0, 8), fields, groups };
}
