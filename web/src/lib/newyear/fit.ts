/** Breaking a line of Korean, and the largest size at which it fits its box. */

/** Width of a text at size 1. */
export type Measure = (text: string) => number;
export interface Fitted { lines: string[]; size: number; width: number }

/** A closing mark never starts a line. */
const CLINGS = /^[,.!?~…'")」》♡♥]/;

function pieces(text: string, anywhere: boolean): string[] {
  const words = text.split(" ").map((word, at) => (at ? ` ${word}` : word));
  if (!anywhere) return words;
  return words.flatMap((word) => [...word].reduce<string[]>((parts, char) => {
    const last = parts.length - 1;
    if (last >= 0 && (CLINGS.test(char) || parts[last] === " " || (/[A-Za-z0-9]$/.test(parts[last]) && /[A-Za-z0-9]/.test(char)))) parts[last] += char;
    else parts.push(char);
    return parts;
  }, []));
}

/** `parts` in `count` lines of which the widest is as narrow as can be. */
function inLines(parts: readonly string[], count: number, measure: Measure): { lines: string[]; width: number } {
  const line = (from: number, to: number) => parts.slice(from, to).join("").trim();
  // best[i]: the first i parts, in the number of lines the round is at.
  let best = parts.map((_, at) => ({ width: measure(line(0, at + 1)), cuts: [] as number[] }));
  for (let round = 1; round < count; round++) {
    best = best.map((whole, end) => {
      let found = whole;
      for (let cut = round; cut <= end; cut++) {
        const width = Math.max(best[cut - 1].width, measure(line(cut, end + 1)));
        if (best[cut - 1].cuts.length === round - 1 && width < found.width) found = { width, cuts: [...best[cut - 1].cuts, cut] };
      }
      return found;
    });
  }
  const { width, cuts } = best[parts.length - 1];
  const edges = [0, ...cuts, parts.length];
  return { width, lines: edges.slice(1).map((to, at) => line(edges[at], to)) };
}

export interface Box {
  w: number;
  h: number;
  /** Largest size, by the number of lines; the last one counts for all further lines. */
  max: readonly number[];
  lineHeight: number;
  lines: number;
}

/** The arrangement that comes out largest. Words are broken only when that makes the text much larger. */
export function fit(text: string, box: Box, measure: Measure): Fitted {
  // Nothing is left of a greeting of emoji alone.
  if (!text.trim()) return { lines: [""], size: 0, width: 0 };
  const sized = (lines: string[], width: number): Fitted => {
    const max = box.max[Math.min(lines.length, box.max.length) - 1];
    return { lines, width, size: Math.min(max, box.w / Math.max(width, 0.01), box.h / (lines.length * box.lineHeight)) };
  };
  const given = text.split("\n");
  if (given.length > 1) return sized(given, Math.max(...given.map(measure)));
  const best = (anywhere: boolean) => {
    const parts = pieces(text, anywhere);
    let found: Fitted | undefined;
    for (let count = 1; count <= Math.min(box.lines, parts.length); count++) {
      const { lines, width } = inLines(parts, count, measure), next = sized(lines, width);
      if (lines.length === count && (!found || next.size > found.size * 1.02)) found = next;
    }
    return found!;
  };
  const byWord = best(false), anywhere = best(true);
  return anywhere.size > byWord.size * 1.3 ? anywhere : byWord;
}
