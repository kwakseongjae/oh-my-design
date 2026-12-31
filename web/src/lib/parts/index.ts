/**
 * The parts a brand's screens are made of. In DESIGN.md a part is a "### " heading under Components, a line about where it
 * stands, and one nested list from the outside in that starts with "- part:". Written by scripts/fill; read here as it stands.
 */
export interface Part { name: string; about: string; inside: string }

const LIST = /^- part:.*(?:\n[ \t]+- .*)*/m;

export function partsOf(components: string): Part[] {
  return components.split(/^### /m).slice(1).flatMap((block) => {
    const inside = LIST.exec(block)?.[0], end = block.indexOf("\n");
    return inside ? [{ name: block.slice(0, end).trim(), about: block.slice(end, block.indexOf(inside)).trim(), inside }] : [];
  });
}

const IN_BRACKETS = /\((?:[^()]|\([^()]*\))*\)/g, APP_ICON = /\bapp icon \([^(),]+, [a-z]+, ((?:[^()]|\([^()]*\))+?) on ((?:[^()]|\([^()]*\))+)\)/g;
/**
 * The words of a list that may name a colour or a type step. Words on the screen are left out, and so are words in round
 * brackets, which say what stands there; only an app icon has its two colours in them: "(mail, fill, brand on canvas)".
 */
export const namesIn = (inside: string) => new Set(inside.replace(/"[^"]*"/g, " ").replace(APP_ICON, " $1 $2 ").replace(IN_BRACKETS, " ").match(/[a-z][a-z0-9-]*/gi) ?? []);
