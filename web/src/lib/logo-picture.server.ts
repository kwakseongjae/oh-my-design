/**
 * The picture a page puts on a logo tile (components/kit/mark.tsx) and on the brand page's logo cards.
 *
 * Only what the two collections hold (data/brand-logos.json, data/brand-icons.json), as delivered. A company whose
 * guideline forbids showing its mark here gets none (lib/brand-logos.ts refusedBy). Where there is no picture the
 * company's own recorded colours stand in: never our logo, never an initial, never a favicon from another host.
 */
import files from "@/data/logo-shapes.json";
import forParts from "@/data/part-logos.json";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { asksFirst, ICON_BY_ID, leadOf, LOGO_BY_ID, refusedBy, type LogoRecord, type LogoVariant } from "@/lib/brand-logos";
import type { PartLook } from "@/lib/parts/draw";
import { logoFiles } from "@/lib/parts/drawing.mjs";
import { luminance } from "@/lib/contrast";
import { paletteOf } from "@/app/(en)/design-systems/archive-rows.server";

/** scripts/build-logo-shapes.mjs says what each means. */
export type LogoShape = "fill" | "dark" | "plain" | "blank";
export interface LogoPicture {
  src: string;
  shape: LogoShape;
  /** White artwork the company published for dark grounds: it stands on an ink tile in both schemes. */
  onInk?: true;
  /** The company allows no effect on its logo, or asks to be asked: flat on white, no shadow, no grey, no movement. */
  flat?: true;
  /**
   * A wordmark or a lockup, on a tile that grows sideways with it. `ratio`: the file's width over its height. `span`: how
   * wide the file is drawn, in tile heights, so that every company's drawing covers the same area whatever its shape.
   */
  wide?: { ratio: number; span: number };
  /** How far right of its middle the file's drawing stands, as a share of its width: some files keep an empty side. */
  shift?: number;
}
export type TilePicture = { logo: LogoPicture } | { colors: readonly string[] };

export const shapeOf = (file: string): LogoShape => (files.shapes as Record<string, LogoShape>)[file] ?? "plain";

/** A wordmark's drawing: its area as a share of the square of its tile's height, and the most of that height it takes. */
const AREA = 0.47, TALLEST = 0.62;
/** The room a tile leaves at each end of a wordmark, in tile heights (.kit-mark[data-wide] in kit.css). */
const END = 0.3;
function wideOf(file: string, asIs?: LogoRecord["as_is"]): LogoPicture["wide"] {
  const measured = (files.proportions as Record<string, number[]>)[file];
  if (!measured) return undefined;
  const [ratio, across, down] = measured;
  const height = Math.min(Math.sqrt((AREA * down) / (ratio * across)), TALLEST, ...(asIs?.room ? [1 / (1 + 2 * asIs.room), END / asIs.room] : []));
  return { ratio, span: Number(((height * ratio) / down).toFixed(3)) };
}

export const shiftOf = (file: string): number | undefined => (files.proportions as Record<string, number[]>)[file]?.[3];

export function variantPicture(name: string, variant: LogoVariant, asIs?: LogoRecord["as_is"]): LogoPicture {
  const wide = name === "symbol" ? undefined : wideOf(variant.ref, asIs);
  const shift = shiftOf(variant.ref);
  return { src: "/" + variant.ref, shape: shapeOf(variant.ref), ...(variant.dark_bg ? { onInk: true } : {}), ...(wide ? { wide } : {}), ...(shift ? { shift } : {}) };
}

/**
 * A company's picture, on a card and on its page's first screen: the symbol, or what its guide asks for instead, else the icon its own site declares, else its
 * wordmark or lockup (the one for light grounds first), else null. Null too where the company forbids it.
 * In a tile the symbol stands as an app's icon does, whatever the guide asks for elsewhere: a name cannot be read there.
 */
export function logoPicture(id: string, { tile = false } = {}): LogoPicture | null {
  if (refusedBy(id)) return null;
  const picture = pictureOf(id, tile);
  return picture && (asksFirst(id) || LOGO_BY_ID.get(id)?.as_is) ? { ...picture, flat: true } : picture;
}

function pictureOf(id: string, tile: boolean): LogoPicture | null {
  const record = LOGO_BY_ID.get(id), variants = record?.variants ?? {}, lead = tile && variants.symbol ? "symbol" : leadOf(record);
  if (lead) return variantPicture(lead, variants[lead], record!.as_is);
  const icon = ICON_BY_ID.get(id);
  if (icon) return { src: "/" + icon.file, shape: shapeOf(icon.file) };
  const names = Object.keys(variants);
  const name = names.find((n) => !variants[n].dark_bg) ?? names[0];
  return name ? variantPicture(name, variants[name], record!.as_is) : null;
}

/** Each cut of a company's logo by its kind, for the places in its parts where that kind stands; none where the company forbids it. */
export function partLogos(id: string): PartLook["logo"] {
  if (refusedBy(id)) return {};
  return logoFiles(LOGO_BY_ID.get(id)?.variants, (forParts.files as Record<string, object>)[id]) as PartLook["logo"];
}

/** The recorded colours that show on a light tile, at most four. */
function tileColors(id: string): string[] {
  const entry = REGISTRY_BY_ID[id];
  return entry ? paletteOf(entry).filter((hex) => luminance(hex) < 0.85).slice(0, 4) : [];
}

/** What a card's tile shows: the company's picture, else its colours, or null when the reference has neither. */
export function tileFor(id: string): TilePicture | null {
  const logo = logoPicture(id, { tile: true });
  if (logo) return { logo };
  const colors = tileColors(id);
  return colors.length ? { colors } : null;
}
