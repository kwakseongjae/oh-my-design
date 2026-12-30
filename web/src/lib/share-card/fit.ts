/** Sizes for the card's one line of name: by the widths of Wanted Sans Bold, near enough to choose a size. */
const widthOf = (ch: string) => (/[\u1100-\uffff]/.test(ch) ? 0.9 : /[A-Z&@%WM]/.test(ch) ? 0.7 : /[ijl.,'’:;!|]/.test(ch) ? 0.28 : ch === " " ? 0.25 : /[frt()-]/.test(ch) ? 0.38 : 0.57);
export const unitsOf = (text: string) => [...text].reduce((sum, ch) => sum + widthOf(ch), 0);

/** The width a name has beside the panel, with air before it, and alone on the card. */
export const NAME = { beside: 484, alone: 1000 };

/** The name on one line while that is large enough to read in a feed, else on the two most even lines. */
export function fitName(name: string, width: number, most: number): { lines: string[]; size: number } {
  const one = width / unitsOf(name);
  if (one >= 74 || !name.includes(" ")) return { lines: [name], size: Math.floor(Math.min(most, one)) };
  const words = name.split(" ");
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const longest = (lines: string[]) => Math.max(...lines.map(unitsOf));
  const lines = splits.reduce((best, next) => (longest(next) < longest(best) ? next : best));
  return { lines, size: Math.floor(Math.min(82, width / longest(lines))) };
}
