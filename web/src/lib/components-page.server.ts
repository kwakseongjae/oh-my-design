/**
 * The page of components (/components, /ko/components): every drawn part of every filled reference under its kind, as the
 * brand's own page draws it. Nothing here asks a server anything, so the page is built once.
 */
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { enName, nameLang } from "@/app/(en)/design-systems/archive-rows.server";
import type { PageLocale } from "@/components/kit/paths";
import { shortName } from "@/lib/brand-card.server";
import { brandComponents } from "@/lib/brand-page/page.server";
import type { DrawnPart } from "@/lib/brand-page/record";
import { compositeOver, type ComponentSample } from "@/lib/brand-page/recorded";
import { bestTextOn, luminance } from "@/lib/contrast";
import { detailHrefFor } from "@/lib/i18n/ko-detail";
import { hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import { logoPicture, type LogoPicture } from "@/lib/logo-picture.server";
import { KINDS, PART_BRANDS, PART_KINDS, pressOf, viewOf, type PartKindKey, type View } from "@/lib/parts/kinds";
import { loadDetail } from "@/lib/references/detail-loader.server";

export interface Company { id: string; name: string; /** `lang` of the name when it is not the page's. */ nameLang?: string; /** That brand's page, at its components. */ href: string; icon: LogoPicture | null }
export interface ShownPart {
  company: Company;
  part: Pick<DrawnPart, "name" | "title" | "html" | "width" | "height" | "tall">;
  /** What its cell is painted with, and what lies over that at the sides of a bar which lets its ground through. */
  ground: string;
  over?: string;
  /** It has no ground of its own: what it is made of stands on the page's. */
  bare?: true;
  /** Whether what one sees of it is dark, and whether the name under it has to be light: that stands on the ground, not on the bar. */
  dark: boolean;
  lightName: boolean;
  view?: View;
  /** The control whose states it has: only one whose press was read. `inner`: the painted box stands inside the part, not around it. */
  live?: { control: ComponentSample; inner: boolean };
}
export interface KindSection { kind: PartKindKey; parts: ShownPart[]; count: Record<View, number> }
export interface ComponentsPageModel { locale: PageLocale; /** Those of which something is shown, and how many one sees on each window. */ companies: Company[]; seen: Record<View, number>; sections: KindSection[]; /** The stylesheets of each company's faces. */ sheets: Record<string, string[]> }

const hexOf = (rgb: readonly number[]) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

function companyOf(id: string, locale: PageLocale): Company {
  const entry = REGISTRY_BY_ID[id], name = shortName(locale === "ko" ? koName(id) : enName(entry), locale), lang = nameLang(name, entry.country), icon = logoPicture(id, { tile: true });
  return { id, name, ...(lang === locale ? {} : { nameLang: lang }), href: `${detailHrefFor(locale, id, hasKoDetailId(id))}#components`, /* a wordmark cannot be read at this size, and the name stands beside it */ icon: icon?.wide ? null : icon };
}

function shownPart(kind: PartKindKey, company: Company, part: DrawnPart, controls: readonly ComponentSample[]): { shown: ShownPart; light: number } {
  const ground = part.ground ?? "#ffffff", under = compositeOver(ground, [255, 255, 255]) ?? [255, 255, 255];
  // A bar is a stripe of its own colour from edge to edge; the other parts stand on their page's ground.
  const seen = kind === "bar" && part.fill ? compositeOver(part.fill, under) : null, own = seen && part.fill, solid = own && /^#[0-9a-f]{6}$/i.test(own);
  const hex = hexOf(seen ?? under), named = pressOf(company.id, part.name), control = named ? controls.find((c) => c.name === named) : undefined;
  const { name, title, html, width, height, tall } = part, view = viewOf(kind, width);
  const shown: ShownPart = {
    company, part: { name, title, html, width, height, tall }, ground: solid ? own : ground, ...(own && !solid ? { over: own } : {}), ...(part.fill ? {} : { bare: true as const }), dark: bestTextOn(hex) === "#ffffff", lightName: bestTextOn(solid ? hex : hexOf(under)) === "#ffffff",
    ...(view ? { view } : {}), ...(control?.press === "read" ? { live: { control, inner: (part.fill ?? "transparent") !== control.fill } } : {}),
  };
  return { shown, light: luminance(hex) };
}

export function componentsPage(locale: PageLocale): ComponentsPageModel {
  const brands = new Map(PART_BRANDS.map((id) => [id, { company: companyOf(id, locale), ...brandComponents(loadDetail(id)!, locale) }]));
  const sections = KINDS.map((kind): KindSection => {
    const found = PART_KINDS[kind].flatMap(([id, name]) => { const { company, parts, controls } = brands.get(id)!, part = parts.find((p) => p.name === name); return part ? [shownPart(kind, company, part, controls)] : []; });
    // Bars from light to dark. Fields, tabs and rows by their height, so that those side by side fill their row alike.
    if (kind === "bar") found.sort((a, b) => b.light - a.light); else if (kind === "field" || kind === "tab" || kind === "row") found.sort((a, b) => a.shown.part.height - b.shown.part.height);
    const parts = found.map((f) => f.shown), on = (view: View) => parts.filter((p) => !p.view || p.view === view).length;
    return { kind, parts, count: { wide: on("wide"), phone: on("phone") } };
  });
  const shown = sections.flatMap((s) => s.parts), seenOn = (view: View) => new Set(shown.filter((p) => !p.view || p.view === view).map((p) => p.company.id)).size;
  return { locale, companies: [...new Set(shown.map((p) => p.company))], seen: { wide: seenOn("wide"), phone: seenOn("phone") }, sections, sheets: Object.fromEntries([...brands].map(([id, b]) => [id, b.sheets])) };
}
