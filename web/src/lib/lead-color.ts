/**
 * Which of a file's colours is the company's own main one: for the page, the descriptions, the Article, the share card, the
 * cards and the brief alike. The file has to say so by the colour's name: "primary", "brand", or the only "brand-" colour
 * named after its hue ("brand-red"). An accent, a link or a hover is what its name says and never the main colour, and a
 * file that names none has none: nothing is chosen by looks.
 */
const SAID = /^(?:primary|brand|brand[-_]primary|primary[-_]brand|brand[-_]srgb[-_]approx)$/i;
const OF_A_HUE = /^brand[-_](?:(?:light|bright|vivid|dark|deep)[-_])?(?:red|coral|orange|amber|gold|yellow|lime|green|mint|teal|turquoise|cyan|sky|blue|navy|indigo|violet|purple|magenta|pink|rose|brown|black)$/i;

export function leadColor<T extends { readonly name: string }>(colors: readonly T[]): T | null {
  const hues = colors.filter((c) => OF_A_HUE.test(c.name));
  return colors.find((c) => SAID.test(c.name)) ?? (hues.length === 1 ? hues[0] : null);
}
