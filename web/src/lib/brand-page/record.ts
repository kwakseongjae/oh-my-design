/**
 * What a filled reference records of a brand's screens, read from its DESIGN.md: the colours by what they are for, the type
 * steps with where they stand, and the parts with their inside. A file without them gives empty lists, and the page has no
 * such section. The Korean words are kept beside the file (data/brand-parts/<id>.json), one for each that the file has.
 */
import { namesIn, partsOf, type Part } from "@/lib/parts";
import { fromLines } from "@/lib/parts/list.mjs";
import { SUBSTITUTE_LABEL } from "@/lib/mcp/substitutes";
import { drawPart, type PartLook } from "@/lib/parts/draw";

export type RoleKey = "grounds" | "text" | "lines" | "accents" | "status";
export interface RoleColor { value: string; use: string }
export interface RoleGroup { key: RoleKey; colors: RoleColor[] }
/** data/brand-parts/<id>.json, written by scripts/fill: that a file is there says that the reference was filled this way. `on`: the ground a part stands on, as its file names it. `slots`: the words in round brackets, which say what stands there. */
export interface PartWords { read: string; /** The part that opens the company's page, by its English title; absent when none was read. The brief takes its first line from it. */ opening?: string; colors: Record<string, string>; type: Record<string, string>; parts: Record<string, { title: string; use: string; on?: string }>; slots: Record<string, string>; /** By the part's name: samples for texts of several lines, and what we draw where the page has a sign of its own. */ samples?: Record<string, NonNullable<PartLook["samples"]>>; ours?: Record<string, NonNullable<PartLook["ours"]>> }
export interface DrawnPart { /** Its heading in the file, in English: the same in every language of the page. */ name: string; /** What its outermost box is painted with, as CSS. */ fill: string | null; title: string; use: string; html: string; width: number; height: number; /** Its height in the file: without the room that the drawing has for a ring around it. */ tall: number; ground: string | null; copy: string; noLogo: boolean }

const COLOR = /^(?:#[0-9a-f]{3,8}|(?:rgb|hsl|oklch|oklab)a?\([\d.,%/ a-z-]+\))$/i;
const GROUPS: Record<string, RoleKey> = { Grounds: "grounds", Text: "text", Lines: "lines", Accents: "accents", Status: "status" };
const sectionUnder = (markdown: string, heading: string) => new RegExp(`^### ${heading}\\n([\\s\\S]*?)(?=^### |^## |(?![\\s\\S]))`, "m").exec(markdown)?.[1] ?? "";

/** "### By role" under Colors: **Grounds**, then a line for each, "- `canvas` (`#ffffff`): ground of the pages". */
export function rolesOf(colors: string, ko?: PartWords["colors"]): RoleGroup[] {
  const groups: RoleGroup[] = [];
  for (const line of sectionUnder(colors, "By role").split("\n")) {
    const head = /^\*\*(\w+)\*\*$/.exec(line.trim());
    if (head) { if (GROUPS[head[1]]) groups.push({ key: GROUPS[head[1]], colors: [] }); continue; }
    const row = /^- `([^`]+)`(?: \(`([^`]+)`\))?: (.+)$/.exec(line.trim());
    if (!row || !groups.length) continue;
    const [, name, hex, said] = row, use = ko ? ko[name] : said;
    // The page puts it into a style: only what is a colour goes there.
    if (use && COLOR.test(hex ?? name)) groups.at(-1)!.colors.push({ value: hex ?? name, use });
  }
  return groups.filter((g) => g.colors.length);
}

/** "rgba(0, 0, 0, 0.04)" as "#000000 4%": short enough for a column, and what a design tool takes. */
export function shownColor(value: string): string {
  const m = /^rgba\((\d+), ?(\d+), ?(\d+), ?([\d.]+)\)$/.exec(value);
  return m ? `#${m.slice(1, 4).map((n) => (+n).toString(16).padStart(2, "0")).join("")} ${Math.round(+m[4] * 100)}%` : value;
}

type Map_ = Record<string, unknown>;
/** The faces in the file that stand in for another, each with the script it is chosen for: family → "latin". */
export function standInsOf(faces: Map_): Map<string, string> {
  // For each script the one that was chosen, and further ones for the same script.
  return new Map(Object.values(faces).flatMap((face) => ["substitutes", "alternatives"].flatMap((kind) => Object.entries(((face as Map_ | null)?.[kind] ?? {}) as Map_).flatMap(([script, given]) => [given].flat().flatMap((s) => { const family = (s as Map_ | null)?.family; return typeof family === "string" ? [[family, script] as const] : []; })))));
}
const labelled = (stack: unknown, standIns: ReadonlyMap<string, string>) => String(stack).split(",").map((name) => { const plain = name.trim().replace(/^["']|["']$/g, ""), script = standIns.get(plain); return script ? `${plain} (${script}: ${SUBSTITUTE_LABEL})` : name.trim(); }).join(", ");
const typeLine = (standIns: ReadonlyMap<string, string>) => (raw: unknown) => { const t = (raw ?? {}) as Map_; return [[t.fontSize, t.lineHeight].filter(Boolean).join(" / "), t.fontWeight && `weight ${t.fontWeight}`, t.letterSpacing && t.letterSpacing !== "0px" && `tracking ${t.letterSpacing}`, t.fontFamily && labelled(t.fontFamily, standIns)].filter(Boolean).join(", "); };
/** A part as something to hand to an agent: what it is, its list, and every value that the list calls by name. */
export function partText(brand: string, id: string, part: Part, colors: Map_, typography: Map_, standIns: ReadonlyMap<string, string> = new Map()): string {
  const names = namesIn(part.inside), called = (from: Map_, say: (v: unknown) => string) => Object.entries(from).filter(([n]) => names.has(n)).map(([n, v]) => `- ${n}: ${say(v)}`);
  const paints = called(colors, String), steps = called(typography, typeLine(standIns));
  return [`${brand}: ${part.name}`, part.about, "", part.inside, ...(paints.length ? ["", "Colours", ...paints] : []), ...(steps.length ? ["", "Type", ...steps] : []), "", `From https://oh-my-design.kr/${id}/design.md`].join("\n");
}

/** Whether a list has a text whose size is written out and not one of the file's steps: it names no face, so none of the brand's is shown for it. */
export const hasOwnSizes = (inside: string) => /^\s*- (?:\d+ × )?text .*?: [\d.]+px\/\d+/m.test(inside);

/** Every part of the file, drawn from its text alone. */
export function drawnOf({ id, brand, components, colors, typography, words, ko, logo, faces, standIns }: { id: string; brand: string; components: string; colors: Map_; typography: Map_; words: PartWords; ko: boolean; logo: PartLook["logo"]; /** The faces that a step, and a text without one, are set in here. */ faces: { of: (step: string) => string; other: string }; standIns: ReadonlyMap<string, string> }): DrawnPart[] {
  const set = Object.fromEntries(Object.entries(typography).map(([name, t]) => [name, t && typeof t === "object" ? { ...t, fontFamily: faces.of(name) } : t]));
  return partsOf(components).flatMap((part) => {
    const said = words.parts[part.name], drawn = drawPart(part, { brand: id, colors, typography: set, face: faces.other, logo, ko, slots: words.slots, samples: words.samples?.[part.name], ours: words.ours?.[part.name] });
    if (!said || !drawn) return [];
    const { fill, h } = fromLines(part.inside.split("\n")).root as unknown as { fill?: string; h: number };
    return [{ name: part.name, fill: fill ? String(colors[fill] ?? fill) : null, title: ko ? said.title : part.name, use: ko ? said.use : part.about, ...drawn, tall: h, ground: said.on ? String(colors[said.on] ?? said.on) : null, copy: partText(brand, id, part, colors, typography, standIns) }];
  });
}

/** Six columns. A wide part takes a row; the others stand two or three to a row, tall beside tall, and no row has a hole. */
export function trayOf<T extends { width: number; height: number }>(parts: readonly T[]): { part: T; span: number }[] {
  const wide = parts.filter((p) => p.width > 600), rest = parts.filter((p) => p.width <= 600).sort((a, b) => b.height - a.height), out: { part: T; span: number }[] = [];
  const rows: T[][] = [];
  for (let i = 0; i < rest.length;) { const left = rest.length - i, take = left === 4 || left === 2 ? 2 : Math.min(3, left); rows.push(rest.slice(i, i + take)); i += take; }
  // A wide one, then a row of the others, for as long as there are both.
  for (let i = 0; i < Math.max(wide.length, rows.length); i++) {
    if (wide[i]) out.push({ part: wide[i], span: 6 });
    if (rows[i]) out.push(...rows[i].map((part) => ({ part, span: 6 / rows[i].length })));
  }
  return out;
}
