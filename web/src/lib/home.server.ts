/**
 * What the English and Korean home pages show, read on the server from the same models the other pages use: the list of
 * brands, Karrot's own page as the example, and the screens gallery. Nothing here is typed by hand but which companies
 * and which screens are drawn.
 */
import { HOME_COPY } from "@/components/home/copy";
import type { PageLocale } from "@/components/kit/paths";
import { screenTypeName } from "@/components/screens/copy";
import { FIELDS } from "@/data/brand-fields";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { enName } from "@/app/(en)/design-systems/archive-rows.server";
import { shortName } from "@/lib/brand-card.server";
import { brandList, type ListField, type ListRow } from "@/lib/brand-list.server";
import { brandPage, labelled, webFaces, type BrandPageModel, type WebFaces } from "@/lib/brand-page/page.server";
import type { ComponentSample } from "@/lib/brand-page/recorded";
import { leadColor } from "@/lib/lead-color";
import { koName } from "@/lib/i18n/ko-detail.server";
import { logoPicture, type LogoPicture } from "@/lib/logo-picture.server";
import type { Popularity } from "@/lib/popularity";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { screensPageHref, stillOn } from "@/lib/screens/gallery";
import { readGallery } from "@/lib/screens/gallery.server";

/** The logos around the headline, as drawn: size, left in percent, top; `phone`: left in percent on a phone, where six stand in a row. */
const AROUND = [
  ["toss", 104, 6, 64, 4], ["spotify", 64, 17.5, 40, null], ["muji", 72, 3.5, 262, null], ["karrot", 92, 13.5, 372, 20.5], ["pinkoi", 56, 20.5, 226, null],
  ["airbnb", 100, 87, 74, 36.5], ["baemin", 74, 77.5, 46, 52.5], ["notion", 68, 92, 288, null], ["29cm", 90, 81, 366, 68.5], ["mercari", 56, 75.5, 236, 84.5],
] as const;
/** One phone screen each of five services of the gallery; a test holds them against the published list. */
export const SCREENS = [["29cm", "home"], ["starbucks", "menu"], ["hyundai", "detail"], ["banksalad", "home"], ["nike", "detail"]] as const;
/** The brand taken apart on the home. */
export const EXAMPLE = "karrot";

export interface HomeModel {
  locale: PageLocale;
  count: number;
  countries: { KR: number; JP: number; TW: number };
  around: { id: string; logo: LogoPicture; size: number; x: number; y: number; phone: number | null; glow: string }[];
  /** The three the sentence names. */
  named: { name: string; logo: LogoPicture }[];
  popular: ListRow[];
  fields: ListField[];
  fieldCount: number;
  example: BrandPageModel;
  /** The control the example shows in its states and the talk makes: the first button of its page. */
  button: ComponentSample | null;
  /** The web faces those two are drawn in. */
  faces: WebFaces;
  /** The first lines of its file, as they are. */
  file: string;
  screens: { services: number; shots: number; korean: boolean; tiles: { name: string; type: string; src: string; href: string }[] } | null;
}

/** The company's own main colour, as its page shows it; a file that names none casts a plain shade. */
const glowOf = (id: string) => {
  const colors = Object.entries(REGISTRY_BY_ID[id].tokens?.colors ?? {}).map(([name, hex]) => ({ name, hex }));
  return (REGISTRY_BY_ID[id].tokens?.source === "prose-derived" ? null : leadColor(colors)?.hex) ?? "#13131a";
};

export function homeModel(locale: PageLocale, popularity: Popularity): HomeModel {
  const list = brandList(locale, popularity);
  const nameOf = (id: string) => shortName(locale === "ko" ? koName(id) : enName(REGISTRY_BY_ID[id]), locale);
  const detail = loadDetail(EXAMPLE)!;
  const example = brandPage(detail, nameOf(EXAMPLE), locale, popularity), button = example.parts.map((p) => p.sample).find((s) => s.type === "button") ?? null;
  const inCountry = (code: string) => REGISTRY.filter((r) => r.country === code).length;
  return {
    locale,
    count: REGISTRY.length,
    countries: { KR: inCountry("KR"), JP: inCountry("JP"), TW: inCountry("TW") },
    around: AROUND.flatMap(([id, size, x, y, phone]) => {
      const logo = logoPicture(id);
      return logo ? [{ id, logo, size, x, y, phone, glow: glowOf(id) }] : [];
    }),
    named: ["toss", "karrot", "spotify"].map((id) => ({ name: nameOf(id), logo: logoPicture(id)! })),
    popular: list.popular.map((id) => list.rows.find((r) => r.id === id)!),
    fields: list.fields.slice(0, 8),
    fieldCount: Object.keys(FIELDS).length,
    example, button,
    faces: webFaces(EXAMPLE, [{ face: example.type?.lead?.live, weight: 700, text: example.type?.lead?.glyphs ?? "" }, ...(button ? [labelled(button, HOME_COPY[locale].agents.made.button)] : [])]),
    file: detail.designMd.split("\n").slice(0, 5).join("\n"),
    screens: screensOf(locale, nameOf),
  };
}

function screensOf(locale: PageLocale, nameOf: (id: string) => string): HomeModel["screens"] {
  const gallery = readGallery(locale);
  if (!gallery) return null;
  const tiles = SCREENS.flatMap(([slug, key]) => {
    const service = gallery.services.find((s) => s.slug === slug), shot = gallery.shots.find((s) => s.slug === slug && s.key === key);
    const still = shot && stillOn(shot, "mobile");
    return service && still ? [{ name: nameOf(slug), type: screenTypeName(locale, shot.type), src: still.thumb ?? still.still, href: screensPageHref(service, "mobile", key) }] : [];
  });
  return tiles.length ? { services: gallery.services.length, shots: gallery.shots.length, korean: gallery.services.every((s) => s.country === "KR"), tiles } : null;
}
