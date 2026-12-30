/**
 * The faces of the posters. Each is cut into slices (scripts/newyear/build-fonts.py) and only the slices a text needs are
 * fetched. The table says what a face can draw, so a syllable it lacks is known before anything is drawn and no face the
 * browser picked by itself gets onto a poster.
 */
import { COMMON, FACES } from "./faces.generated";
import { within } from "./within";

export type Face = keyof typeof FACES;

const FIRST = 0xac00, LAST = 0xd7a3;
const COMMON_SLICE = 100, RARE_SLICE = 400;
const isHangul = (char: string) => char >= "가" && char <= "힣";

let slices: Map<string, number> | undefined;
/** Which slice each syllable is in: the common ones by the table, the others counted in code order. */
function sliceOf(char: string): number {
  if (!isHangul(char)) return 0;
  if (!slices) {
    slices = new Map([...COMMON].map((c, at) => [c, 1 + Math.floor(at / COMMON_SLICE)]));
    const before = Math.ceil(COMMON.length / COMMON_SLICE) + 1;
    for (let code = FIRST, rare = 0; code <= LAST; code++) {
      const c = String.fromCharCode(code);
      if (!slices.has(c)) slices.set(c, before + Math.floor(rare++ / RARE_SLICE));
    }
  }
  return slices.get(char)!;
}

const bits = new Map<Face, string>();
export function canDraw(face: Face, char: string): boolean {
  if (!isHangul(char)) return FACES[face].other.includes(char);
  const { hangul } = FACES[face];
  if (hangul === "all" || hangul === "none") return hangul === "all";
  if (!bits.has(face)) bits.set(face, atob(hangul));
  const at = char.charCodeAt(0) - FIRST;
  return Boolean((bits.get(face)!.charCodeAt(at >> 3) >> (at & 7)) & 1);
}

/** What phones type by themselves, for the faces that have only the plain form. */
const PLAIN: Readonly<Record<string, string>> = { "‘": "'", "’": "'", "“": '"', "”": '"', "…": "...", "–": "-", "—": "-", "〜": "~", "～": "~", "❤": "♥", "！": "!", "？": "?", "，": ",", "．": ".", "（": "(", "）": ")", "：": ":", "\u00a0": " ", "\u3000": " ", "￦": "₩" };

export interface Settable {
  text: string;
  /** The faces to set it in, by name. */
  faces: readonly Face[];
  /** Set in Pretendard because the look's own face lacks these syllables. */
  lacking: string[];
  /** Left out: no face here has them (emoji, hanja). */
  dropped: string[];
}

/** One character to the person who typed it can be several code points. */
const characters = (text: string): string[] =>
  typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter("ko", { granularity: "grapheme" }).segment(text)].map(({ segment }) => segment) : [...text];

/** A text as it can be set in `faces`: plain forms where needed, the whole line in Pretendard when a syllable is lacking. */
export function settable(typed: string, faces: readonly Face[]): Settable {
  const has = (char: string) => char === "\n" || faces.some((face) => canDraw(face, char));
  const kept: string[] = [], dropped: string[] = [], lacking = new Set<string>();
  for (const typedChar of characters(typed.normalize("NFC"))) {
    const one = typedChar.replace(/\ufe0f/g, ""), char = has(one) ? one : PLAIN[one] ?? one;
    if (isHangul(char) && !has(char)) lacking.add(char);
    if (isHangul(char) || [...char].every(has)) kept.push(char);
    else if (one.trim() && !dropped.includes(typedChar)) dropped.push(typedChar);
  }
  if (lacking.size) return { ...settable(typed, ["pretendard"]), lacking: [...lacking] };
  return { text: kept.join("").replace(/ {2,}/g, " ").replace(/ ?\n ?/g, "\n").trim(), faces, lacking: [], dropped };
}

/** The name a face has on this page. A canvas is told these names only, never one that could be a face of the system. */
export const familyOf = (face: Face): string => `ny-${face}`;
const WEIGHTS: Partial<Record<Face, string>> = { pretendard: "500 800", inter: "500 600" };

const SLICE_MS = 20_000;
const fetched = new Map<string, Promise<void>>();
function fetchSlice(face: Face, slice: number, chars: readonly string[]): Promise<void> {
  const name = `${face}-${slice}`;
  let done = fetched.get(name);
  if (!done) {
    const unicodeRange = chars.map((char) => `U+${char.codePointAt(0)!.toString(16)}`).join(",");
    const font = new FontFace(familyOf(face), `url(/fonts/newyear/${name}.woff2) format("woff2")`, { weight: WEIGHTS[face] ?? "400", unicodeRange });
    done = within(SLICE_MS, font.load()).then((loaded) => { document.fonts.add(loaded); });
    // The next try asks again.
    done.catch(() => fetched.delete(name));
    fetched.set(name, done);
  }
  return done;
}

/** All of a slice: the browser must know what else it holds, or a later text would not find it. */
function charsIn(face: Face, slice: number): string[] {
  if (slice === 0) return [...FACES[face].other];
  sliceOf("가");
  return [...slices!].filter(([char, number]) => number === slice && canDraw(face, char)).map(([char]) => char);
}

/** Fetches what `text` needs of the first of `faces` that has each character. Rejects when a slice does not come: then nothing is drawn. */
export async function loadFaces(text: string, faces: readonly Face[]): Promise<void> {
  const needed = new Map<string, [Face, number]>();
  for (const char of new Set(text.replace(/\n/g, ""))) {
    const face = faces.find((one) => canDraw(one, char));
    if (!face) throw new Error("newyear: a character no face has");
    needed.set(`${face}-${sliceOf(char)}`, [face, sliceOf(char)]);
  }
  await Promise.all([...needed.values()].map(([face, slice]) => fetchSlice(face, slice, charsIn(face, slice))));
}
