/**
 * What we read in a brand's file: data/brand-notes/<id>.json, written by hand in both languages. The words are ours, the
 * values are the reference's: each point names the place it rests on, and a value inside a sentence is a place in braces
 * ("본문은 {typography.body.fontSize}입니다."), so a page reads both from the file when it is built and cannot drift from
 * it. notes.test.ts fails on a place that is not in the file and on a value written out.
 *
 * Places: colors.x · typography.x.fontSize · rounded.x · spacing.x (a value) — typography · rounded · spacing (from the
 * smallest to the largest) — components.x (the part, drawn) · components.x.height (a value) — fonts.roles.x (a face) ·
 * fonts.roles (all of them) — shadow.x · shadow — "## Voice & Tone" (a section; nothing is shown) — any group with "#"
 * after it (how many).
 */
import type { PageLocale } from "@/components/kit/paths";
import type { ComponentSample, Face, Recorded } from "./recorded";

export type Said = Readonly<Record<PageLocale, string>>;
export interface BrandNotes {
  /** Under the name; without it the page says what the colours are. */
  line?: Said;
  lede: Said;
  body: readonly [Said, Said];
  points: readonly [NotePoint, NotePoint, NotePoint, NotePoint];
  /** What to ask an agent for, when the field's own example does not fit. */
  ask?: Said;
  /** By component: in Korean, what the file keeps each of its two main buttons for. The English is the file's own words. */
  uses?: Readonly<Record<string, string>>;
}
export interface NotePoint { title: Said; text: Said; on: string }

export type NoteValue =
  | { kind: "color"; hex: string }
  /** `of`: which field of a token it is ("letterSpacing"), when it is one. */
  | { kind: "value"; text: string; of?: string }
  | { kind: "range"; from: string; to: string }
  | { kind: "names"; names: readonly string[]; face?: Face }
  | { kind: "part"; sample: ComponentSample }
  | { kind: "section" };

export interface NoteSource {
  /** The file's own frontmatter. Empty when its values were written from prose: nothing may rest on those. */
  frontmatter: Readonly<Record<string, unknown>>;
  headings: ReadonlySet<string>;
  recorded: Recorded;
}

const map = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
const scalar = (value: unknown, unit = ""): string | null => (typeof value === "number" ? `${value}${unit}` : typeof value === "string" && value.trim() ? value.trim() : null);
const HEX = /^#[0-9a-f]{3,8}$/i;
const size = (value: string) => (/%$/.test(value) ? 1e4 : parseFloat(value));

function rangeOf(values: readonly (string | null)[]): NoteValue | null {
  const known = [...new Set(values.filter((v): v is string => v !== null && Number.isFinite(parseFloat(v))))].sort((a, b) => size(a) - size(b));
  if (!known.length) return null;
  return known.length === 1 ? { kind: "value", text: known[0] } : { kind: "range", from: known[0], to: known[known.length - 1] };
}

/** What stands at a place in the file, or null when nothing does. */
export function placeOf(on: string, { frontmatter, headings, recorded }: NoteSource): NoteValue | null {
  if (on.startsWith("#")) return headings.has(on) ? { kind: "section" } : null;
  const [group, ...rest] = on.replace(/#$/, "").split(".");
  const all = group === "shadow" ? Object.fromEntries(recorded.shape.shadows.map((s) => [s.name, s.css])) : map(frontmatter[group]);
  if (on.endsWith("#")) return Object.keys(all).length ? { kind: "value", text: String(Object.keys(all).length) } : null;
  if (group === "fonts") {
    const roles = map(all.roles), faces = map(all.faces);
    const called = (family: string) => scalar(map(faces[family]).name) ?? family;
    const chosen = rest[1] ? [roles[rest[1]]] : Object.values(roles);
    const names = [...new Set(chosen.filter((f): f is string => typeof f === "string"))];
    if (rest[0] !== "roles" || !names.length) return null;
    const face = names.length === 1 ? recorded.fonts.find((f) => f.family === names[0])?.live : undefined;
    return { kind: "names", names: names.map(called), ...(face ? { face } : {}) };
  }
  if (!rest.length) {
    if (group === "shadow") return Object.keys(all).length ? { kind: "names", names: Object.keys(all) } : null;
    if (group === "typography") return rangeOf(Object.values(all).map((t) => scalar(map(t).fontSize, "px")));
    return group === "rounded" || group === "spacing" ? rangeOf(Object.values(all).map((v) => scalar(v, "px"))) : null;
  }
  // A token's name may hold a dot, so the longest name that is there wins.
  for (let n = rest.length; n > 0; n--) {
    const name = rest.slice(0, n).join("."), fields = rest.slice(n);
    if (!(name in all)) continue;
    if (group === "shadow") return { kind: "section" };
    if (group === "components" && !fields.length) {
      const sample = recorded.components.find((c) => c.name === name);
      return sample ? { kind: "part", sample } : { kind: "section" };
    }
    const text = scalar(fields.reduce<unknown>((at, key) => map(at)[key], all[name]), group === "spacing" || group === "rounded" ? "px" : "");
    return text === null ? null : HEX.test(text) ? { kind: "color", hex: text.toLowerCase() } : { kind: "value", text, ...(fields.length ? { of: fields[fields.length - 1] } : {}) };
  }
  return null;
}

const PLACE = /\{([^{}]+)\}/g;
/** Every place a file of notes rests on: the points' own, and those inside its sentences. */
export function placesIn(notes: BrandNotes): string[] {
  const said = [notes.line, notes.lede, ...notes.body, ...notes.points.flatMap((p) => [p.title, p.text]), notes.ask].filter((s): s is Said => Boolean(s));
  return [...notes.points.map((p) => p.on), ...said.flatMap((s) => [s.en, s.ko]).flatMap((text) => [...text.matchAll(PLACE)].map((m) => m[1]))];
}

/** A sentence with the values put in. Throws where a value is not there: a page must not print an empty place. */
export function say(text: string, source: NoteSource): string {
  return text.replace(PLACE, (_, on: string) => {
    const value = placeOf(on, source);
    if (value?.kind === "color") return value.hex;
    if (value?.kind === "value") return value.text;
    throw new Error(`Brand notes: nothing to print at {${on}}`);
  });
}
