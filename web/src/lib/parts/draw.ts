/**
 * A part of a brand's screens as HTML, from the text of its DESIGN.md. Drawn on the server, without a script in it and without
 * anything from a company's own server.
 */
import icons from "@/data/part-icons.generated.json";
import stock from "@/data/stock.json";
import type { Part } from "@/lib/parts";
import { drawing } from "./drawing.mjs";

/** A company's own file, with the size of its drawing: it stands only where a logo of its proportions was measured. */
export interface LogoFile { src: string; width: number; height: number }
export interface PartLook {
  /** The reference's id. With the part's name and the place in it, it chooses among pictures that fit alike. */
  brand: string;
  colors: Record<string, unknown>;
  /** The file's steps, each with a `fontFamily` that is a ready CSS list. */
  typography: Record<string, unknown>;
  /** For a text whose size is not one of the steps: a ready CSS list too. */
  face: string;
  ko: boolean;
  logo: Partial<Record<"wordmark" | "symbol" | "combined", LogoFile[]>>;
  /** The Korean of the words in round brackets. One with a digit in it is a value ("36.5°C") and stands in English too. */
  slots?: Record<string, string>;
}

/** Null when the list has no size, or says something the drawing does not know. */
export function drawPart(part: Part, look: PartLook): { html: string; width: number; height: number; /** A logo stands in it that no kept file has. */ noLogo: boolean } | null {
  const drawn = drawing(part.inside, { ...look, part: part.name }, { icons: icons.icons, stock: stock.pictures });
  return drawn && { html: drawn.html, width: drawn.width, height: drawn.height, noLogo: drawn.without.some((w: string) => w.startsWith("logo (")) };
}
