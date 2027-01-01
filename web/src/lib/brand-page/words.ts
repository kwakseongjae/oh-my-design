/**
 * What the brand page says from values alone, in English and Korean: what the colours are, and when a corner is round. A
 * value that is not recorded leaves its words out. The Korean avoids a particle right after a name or a value, because
 * the right one depends on how it is read.
 */
import type { PageLocale } from "@/components/kit/paths";
import { colorFamilyForHex, type ColorFamily } from "@/lib/color-family";

/* ─────────── colours in words ─────────── */

type Tone = "white" | "cream" | "lightGrey" | "grey" | "darkGrey" | "black";
type Hue = Exclude<ColorFamily, "neutral"> | "indigo";
interface Shade { tone?: Tone; family?: Hue; depth?: "light" | "dark" }

/** A colour as a person would name it at a glance. Almost no colour in it: a grey, by lightness. */
export function shadeOf(hex: string): Shade {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), light = (max + min) / 2;
  const family = colorFamilyForHex(hex);
  if (max - min < 0.1 || !family || family === "neutral") {
    // Paper with a little warmth in it is neither white nor grey to the eye (#faf9f5, #f5f4ed).
    if (light >= 0.92 && r >= g && g > b && r - b >= 0.018) return { tone: "cream" };
    return { tone: light >= 0.97 ? "white" : light >= 0.85 ? "lightGrey" : light >= 0.42 ? "grey" : light >= 0.2 ? "darkGrey" : "black" };
  }
  // The catalog's colour filter has no word between blue and purple; a sentence next to the swatch needs one (#533afd).
  const hue = max === b ? 240 + (60 * (r - g)) / (max - min) : 0;
  return { family: hue >= 243 && hue <= 262 ? "indigo" : family, ...(light >= 0.85 ? { depth: "light" as const } : light <= 0.3 ? { depth: "dark" as const } : {}) };
}

const KO_NOUN = { red: "빨강", orange: "주황", yellow: "노랑", green: "초록", teal: "청록", blue: "파랑", indigo: "남보라", purple: "보라", pink: "분홍", white: "흰색", cream: "미색", lightGrey: "옅은 회색", grey: "회색", darkGrey: "짙은 회색", black: "검정" } as const;
const KO_BEFORE = { red: "빨간", orange: "주황", yellow: "노란", green: "초록", teal: "청록", blue: "파란", indigo: "남보라", purple: "보라", pink: "분홍", white: "흰", cream: "미색", lightGrey: "옅은 회색", grey: "회색", darkGrey: "짙은 회색", black: "검은" } as const;
const EN_NAME = { red: "red", orange: "orange", yellow: "yellow", green: "green", teal: "teal", blue: "blue", indigo: "indigo", purple: "purple", pink: "pink", white: "white", cream: "off-white", lightGrey: "light gray", grey: "gray", darkGrey: "dark gray", black: "black" } as const;

function named(hex: string, words: Record<keyof typeof EN_NAME, string>, depth: { light: string; dark: string }): string {
  const s = shadeOf(hex);
  return [s.depth ? depth[s.depth] : "", words[(s.tone ?? s.family)!]].filter(Boolean).join(" ");
}
const KO_DEPTH = { light: "옅은", dark: "짙은" };
const EN_DEPTH = { light: "light", dark: "dark" };

/** One line about the colours: the main one, then text on ground. Null when neither is recorded. */
export function colourLine(locale: PageLocale, c: { lead?: string; canvas?: string; text?: string }): string | null {
  const ground = c.canvas && c.text ? { canvas: c.canvas, text: c.text } : null;
  if (!c.lead && !ground) return null;
  if (locale === "ko") {
    return [
      c.lead ? `대표색은 ${named(c.lead, KO_NOUN, KO_DEPTH)}입니다.` : null,
      ground ? `${named(ground.canvas, KO_BEFORE, KO_DEPTH)} 바탕에 ${named(ground.text, KO_BEFORE, KO_DEPTH)} 글자를 씁니다.` : null,
    ].filter(Boolean).join(" ");
  }
  const lead = c.lead ? `The main color is ${named(c.lead, EN_NAME, EN_DEPTH)}` : null;
  const page = ground ? `${named(ground.text, EN_NAME, EN_DEPTH)} text on a ${named(ground.canvas, EN_NAME, EN_DEPTH)} page` : null;
  return lead && page ? `${lead}, with ${page}.` : lead ? `${lead}.` : `${page![0].toUpperCase()}${page!.slice(1)}.`;
}

/* ─────────── a shape in words ─────────── */

/** Ends that are fully round, however the file writes them: a pill's radius is any number past half its height. */
export const isRound = (radius: string, height?: string) => radius === "50%" || parseFloat(radius) >= (height && /px$/.test(height) ? Math.min(100, parseFloat(height) / 2) : 100);
