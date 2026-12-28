/**
 * The picture a page puts on a logo tile (components/kit/mark.tsx) and on the brand page's logo cards.
 *
 * Only what the two collections hold (data/brand-logos.json, data/brand-icons.json), as delivered. A company whose
 * guideline forbids showing its mark here gets none (lib/brand-logos.ts refusedBy). Where there is no picture the
 * company's own recorded colours stand in: never our logo, never an initial, never a favicon from another host.
 */
import shapes from "@/data/logo-shapes.json";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { ICON_BY_ID, LOGO_BY_ID, refusedBy, type LogoVariant } from "@/lib/brand-logos";
import { luminance } from "@/lib/contrast";
import { paletteOf } from "@/app/(en)/design-systems/archive-rows.server";

/** scripts/build-logo-shapes.mjs says what each means. */
export type LogoShape = "fill" | "dark" | "plain" | "blank";
export interface LogoPicture {
  src: string;
  shape: LogoShape;
  /** White artwork the company published for dark grounds: it stands on an ink tile in both schemes. */
  onInk?: true;
  /** A wordmark or a lockup: the tile grows sideways with it. */
  wide?: true;
}
export type TilePicture = { logo: LogoPicture } | { colors: readonly string[] };

export const shapeOf = (file: string): LogoShape => (shapes as Record<string, LogoShape>)[file] ?? "plain";

export function variantPicture(name: string, variant: LogoVariant): LogoPicture {
  return { src: "/" + variant.ref, shape: shapeOf(variant.ref), ...(variant.dark_bg ? { onInk: true } : {}), ...(name === "symbol" ? {} : { wide: true }) };
}

/** A square picture for a card: the symbol, else the icon the company's own site declares, else null. */
function squarePicture(id: string): LogoPicture | null {
  const symbol = LOGO_BY_ID.get(id)?.variants.symbol;
  if (symbol) return variantPicture("symbol", symbol);
  const icon = ICON_BY_ID.get(id);
  return icon ? { src: "/" + icon.file, shape: shapeOf(icon.file) } : null;
}

/** The recorded colours that show on a light tile, at most four. */
function tileColors(id: string): string[] {
  const entry = REGISTRY_BY_ID[id];
  return entry ? paletteOf(entry).filter((hex) => luminance(hex) < 0.85).slice(0, 4) : [];
}

/** What a card's tile shows, or null when the reference has neither a picture nor a colour. */
export function tileFor(id: string): TilePicture | null {
  const logo = refusedBy(id) ? null : squarePicture(id);
  if (logo) return { logo };
  const colors = tileColors(id);
  return colors.length ? { colors } : null;
}

/** The brand page's first screen: a square picture, else the company's wordmark on a wide tile, else nothing. */
export function heroPicture(id: string): LogoPicture | null {
  if (refusedBy(id)) return null;
  const square = squarePicture(id);
  if (square) return square;
  const record = LOGO_BY_ID.get(id);
  if (!record) return null;
  const names = Object.keys(record.variants);
  const name = names.find((n) => !record.variants[n].dark_bg) ?? names[0];
  return name ? variantPicture(name, record.variants[name]) : null;
}
