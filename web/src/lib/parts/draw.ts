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
  /** How heavy the letters of a face are that is registered at 400, by its name: for another that is drawn in its place. */
  weights?: Record<string, number>;
  /** For a text whose size is not one of the steps: a ready CSS list too. */
  face: string;
  ko: boolean;
  logo: Partial<Record<"wordmark" | "symbol" | "combined", LogoFile[]>>;
  /** The Korean of the words in round brackets. One with a digit in it is a value ("36.5°C") and stands in English too. */
  slots?: Record<string, string>;
  /** Our own sentences for the texts of several lines, by the word in round brackets, taken in turn. */
  samples?: Record<string, readonly { ko: string; en: string }[]>;
  /** What stands where the page has a sign or a picture that no file here is, by its number among the icons and pictures of the part. */
  ours?: Record<string, OurSign>;
}
/** An icon of Lucide (another for each repeat), one of our pictures, a word as text, or nothing. */
export interface OurSign { icon?: string | string[]; picture?: string; word?: { ko: string; en: string }; /** The word stands on a tag of the sign's ink. */ tag?: boolean; /** How much of the width of its place the word takes, where the page leaves room around its letters: 0.6. */ room?: number; /** A colour of the file. */ ink?: string; skip?: boolean }

/** Null when the list has no size, or says something the drawing does not know. */
export function drawPart(part: Part, look: PartLook): { html: string; width: number; height: number; /** A logo stands in it that no kept file has. */ noLogo: boolean } | null {
  const drawn = drawing(part.inside, { ...look, part: part.name }, { icons: icons.icons, stock: stock.pictures });
  return drawn && { html: drawn.html, width: drawn.width, height: drawn.height, noLogo: drawn.without.some((w: string) => w.startsWith("logo (")) };
}
