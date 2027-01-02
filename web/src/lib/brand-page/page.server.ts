/**
 * Everything the brand page shows, for one reference and one language, built on the server from the canonical file.
 * The view (components/brand-page) only lays it out: a part that is empty here has no section there, and partsPresent()
 * is the one list of which those are (scripts/brand-gaps.mjs counts with it).
 */
import { FIELDS, fieldOf } from "@/data/brand-fields";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import type { BrandCardData } from "@/components/kit/brand-card";
import { BRAND_PAGE_COPY, valueLine } from "@/components/brand-page/copy";
import type { PageLocale } from "@/components/kit/paths";
import { mainButtonsOf, SURFACE_WORDS } from "@/lib/brief/brief";
import type { MainButton } from "@/lib/brief/main-button";
import { leadOf, LOGO_BY_ID, refusedBy } from "@/lib/brand-logos";
import { brandCard, shortName } from "@/lib/brand-card.server";
import { bestTextOn, contrastRatio } from "@/lib/contrast";
import { getDesignSystem, getRelatedReferences } from "@/lib/design-systems";
import { lookupFont } from "@/lib/font-registry";
import { webFace } from "@/lib/fonts/runtime-family";
import { getSubstitutes, type FontScript, type FontSubstitute } from "@/lib/fonts/substitutes";
import { NO_COUNTS, type Popularity } from "@/lib/popularity";
import { catalogPathFor } from "@/lib/i18n/ko-detail";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { logoNote, type LogoNote } from "@/lib/logo-page.server";
import { logoPicture, partLogos, variantPicture, type LogoPicture } from "@/lib/logo-picture.server";
import { briefOf, sectionsOf } from "@/lib/mcp/catalog";
import type { LoadedDetail } from "@/lib/references/detail-loader.server";
import { pagesRead } from "@/lib/references/pages-read";
import { spanOf, type ReadDays } from "@/lib/references/read-days.server";
import { refusalSeen, shutPlaces, type ShutPlaces } from "@/lib/refusing-sites";
import { stillOn, type ScreenCard } from "@/lib/screens/model";
import { screensOf } from "@/lib/screens/source.server";
import { parseV3 } from "../../../scripts/lib/design-md-v3.mjs";
import { placeOf, say, type NoteSource, type NoteValue } from "./notes";
import { brandNotes, partWords } from "./notes.server";
import { namesIn, partsOf as partsOfFile } from "@/lib/parts";
import { drawnOf, hasOwnSizes, rolesOf, standInsOf, trayOf, type DrawnPart, type PartWords, type RoleGroup } from "./record";
import { SCRIPT_LANG } from "./faces.server";
import { faceFor, firstFamily, glyphsFor, isSystemFace, labelOf, lineFor, plainName, sampleFor, type ColorModel, type ComponentSample, type Face, type FontFace, type Recorded, type Swatch, type ToldButton, type TypeStep } from "./recorded";
import { editionOf, recordedOf } from "./recorded.server";
import { colourLabel } from "./colour-words";
import { colourLine } from "./words";

type Data = Record<string, unknown>;
const map = (value: unknown): Data => (value && typeof value === "object" && !Array.isArray(value) ? (value as Data) : {});

/* ─────────── model ─────────── */

/** `label`: the key in plain words, or null when it has none; the page then shows the key itself. */
export interface StripColor { name: string; label: string | null; hex: string; on: string }
export type Fact = { kind: "lead"; hex: string } | { kind: "faces"; names: string[] } | { kind: "body"; size: string; line: string | null };

/** This site's own faces, for words of ours that no recorded face sets. */
const OWN_FACE: Record<PageLocale, string> = { en: "var(--sq-f-en)", ko: "var(--sq-f-ko)" };

export interface About { lede: string; body: string[]; points: { title: string; text: string; value: NoteValue }[] }

/** What a person may do with a face. Null: nobody has found out. */
export type FaceTerms = "open" | "device" | "apple" | "paid" | "own" | "mixed" | null;
export interface ShownFace extends FontFace { roles: string[]; /** The systems its file places it on: "ios", "android", "web". */ platforms: string[]; terms: FaceTerms; /** Its file says only where it is used, not that it is the main face: the page says where. */ placed?: true; /** Glyphs in its script, when it loads. */ glyphs?: string }
/** Another face that can stand in for the brand's own. It is one everywhere it is named: the group it stands in says so. */
export interface Alternative extends Face { family: string; /** The faces it stands in for, as the page names them. */ instead: string[]; sample: string; /** The weight the sample is set in, where its file says which it needs. */ weight?: number; lang: string; scripts: FontScript[]; free: boolean; reason: string | null; /** How far its letters are from the brand's, in percent. */ off: { height: number; width: number } | null; code: string | null }
export interface TypeRow { size: number; line: string | null; name: string; weight?: number; /** Where it stands, in a file that says so. */ use?: string; /** `weight`: the one a stand-in needs to look like the recorded one. */ specimen?: Face & { text: string; lang: string; weight?: number } }
export interface TypeSection {
  lead: ShownFace | null;
  others: ShownFace[];
  rows: TypeRow[];
  /**
   * In which faces the rows are set. `web`: those every visitor sees ("" for the device's own); `device`: faces that some
   * devices show in place of those, `partly` when not in every drawn row; `standins`: per face that is not drawn here, what
   * its rows are set in; `left`: how many rows show their size alone.
   */
  set: { web: string[]; device: { names: string[]; on: "apple" | "some"; partly: boolean }[]; standins: { face: string; names: string[] }[]; left: number };
  alternatives: Alternative[];
}

export interface ShapeSection {
  spacing: { shown: number[]; from: number; to: number } | null;
  corners: { shown: string[]; from: string; to: string; round: boolean } | null;
  shadows: string[];
  /** The brand's colour for the drawings, and whether it would vanish on a white or on a dark cell. */
  color: string | null; pale: boolean; deep: boolean;
}

/**
 * The web faces a page draws in, each with its one stylesheet, and every text it sets in them, at its weight. A face comes in
 * many files, one for each weight and each few hundred letters, so only the texts tell which of them have to arrive; faces
 * that share a text (one for Latin, one for Hangul) are asked together.
 */
export interface WebFaces { sheets: { family: string; href: string }[]; asks: { needs: readonly string[]; weight: number; text: string }[] }

export interface LogoCard { key: string; picture: LogoPicture; onDark: boolean }
export type PartKind = "main" | "secondary" | "danger" | "button" | "input" | "badge" | "tab";
export interface Part { kind: PartKind; sample: ComponentSample; /** Of two main buttons: what the file keeps this one for, or where. */ use?: string }
/** A button that cannot be drawn for one of its values: given in numbers. */
export interface ToldPart { kind: PartKind; button: ToldButton }
export interface ScreenShot { key: string; title: string; src: string; masked: boolean }
export interface ScreensSection { count: number; wide: ScreenShot | null; phones: ScreenShot[]; shot: string | null; signedOut: boolean; masked: boolean; published: boolean }
export type AskKind = "screen" | "cards" | "slides";

export interface BrandPageModel {
  id: string;
  locale: PageLocale;
  name: string;
  /** Archive, field, brand: the BreadcrumbList. The page itself shows no trail. */
  crumbs: { label: string; href: string }[];
  picture: LogoPicture | null;
  line: string | null;
  strip: StripColor[];
  /** The colours by what they are for, where the file says it. */
  roles: RoleGroup[];
  facts: Fact[];
  about: About | null;
  type: TypeSection | null;
  shape: ShapeSection | null;
  /** What the brand's screens are made of, drawn from the file's own lists, in six columns. */
  drawn: { part: DrawnPart; span: number }[];
  /** The type steps those parts name, and in which faces they are set here. */
  partType: TypeSection | null;
  /** Some of their texts have a size of their own and name no step: they are set in this site's face, and the page says so. */
  ownSizes: boolean;
  parts: Part[];
  /** In the places the drawn parts leave free. */
  told: ToldPart[];
  logos: LogoCard[];
  /** Who drew them, and the rule of a company that asks first; null when neither is owed. */
  logoNote: LogoNote | null;
  screens: ScreensSection | null;
  asks: { kind: AskKind; text: string }[];
  /** Where and when the values on this page were read, from their own claims: a site that is only on file, for a licence or the company's story, is not one. */
  source: { hosts: { name: string; url: string }[]; more: number; days: ReadDays | null } | null;
  /** The day the company's own site was seen to refuse automated reading; the page says so where it says when the values were read. */
  refuses: string | null;
  /** Or the places among them that robots.txt closes. */
  shut: ShutPlaces | null;
  official: string | null;
  faces: WebFaces;
  near: BrandCardData[];
}

/** Which parts of a brand's page have something to show. The hero's words, the ask, the agents and the like are always there. */
export const PAGE_PARTS = ["mark", "colours", "lead colour", "body size", "about", "a named face", "sizes", "lines", "alternatives", "spacing", "corners", "shadows", "parts", "states", "logo files", "screens"] as const;
export type PagePart = (typeof PAGE_PARTS)[number];
export function partsPresent(page: BrandPageModel): Record<PagePart, boolean> {
  const { type, shape } = page, named = [type?.lead, ...(type?.others ?? [])].filter((f): f is ShownFace => Boolean(f?.name));
  return {
    mark: page.picture !== null, colours: page.strip.length > 0, "lead colour": page.facts.some((f) => f.kind === "lead"), "body size": page.facts.some((f) => f.kind === "body"), about: page.about !== null,
    "a named face": named.length > 0, sizes: Boolean(type?.rows.length),
    // Lines set in the brand's own face or in a labelled stand-in, not sizes alone.
    lines: Boolean(type?.rows.some((r) => r.specimen)),
    // Nothing is owed where every face is free to use or comes with the device.
    alternatives: named.length > 0 && (named.every((f) => f.terms === "open" || f.terms === "device") || Boolean(type?.alternatives.length)),
    spacing: Boolean(shape?.spacing), corners: Boolean(shape?.corners), shadows: Boolean(shape?.shadows.length),
    // Drawn ones: a button given in numbers still waits for a value.
    parts: page.parts.length > 0, states: page.parts.some((p) => p.sample.states.length), "logo files": page.logos.length > 0, screens: page.screens !== null,
  };
}

/* ─────────── colours ─────────── */

const STRIP = 10;
const GROUND = /^(?:canvas|background)$/i;
/** The names a file gives its text colour. */
export const TEXT = /^(?:foreground|ink|text|text-primary)$/i;

/**
 * At most ten colours, no value twice: the main one first, then a few of each group, so that a file with thirty greys
 * still shows its text colour and its error colour. The file has the rest.
 */
export function stripOf(colors: ColorModel): Swatch[] {
  const seen = new Set<string>();
  const fresh = (list: readonly Swatch[]) => list.filter((s) => {
    const hex = s.hex.toLowerCase();
    return /^#[0-9a-f]{6}$/.test(hex) && !seen.has(hex) && seen.add(hex);
  });
  const lead = colors.lead ? fresh([colors.lead]) : [];
  const group = (key: string) => fresh(colors.groups.find((g) => g.key === key)?.swatches ?? []);
  const brand = group("brand"), other = group("other"), surface = group("surface"), status = group("status");
  const ramp = lead.length + brand.length + other.length + surface.length + status.length ? [] : fresh(colors.ramps[0]?.steps ?? []);
  const known = [...surface.filter((s) => GROUND.test(s.name)), ...surface.filter((s) => TEXT.test(s.name))];
  const first = [...lead, ...brand.slice(0, 2), ...other.slice(0, 2), ...[...known, ...surface.filter((s) => !known.includes(s))].slice(0, 4), ...status.slice(0, 1)];
  const all = [...lead, ...brand, ...other, ...surface, ...status, ...ramp];
  const taken = new Set([...first, ...all.filter((s) => !first.includes(s)).slice(0, STRIP - first.length)]);
  return all.filter((s) => taken.has(s));
}

/* ─────────── components ─────────── */

const SECONDARY = /secondary|outline|ghost|tertiary|neutral|subtle|weak/i, DANGER = /danger|destructive|delete/i;
const buttonKind = (name: string, mainIds: readonly string[]): PartKind => (mainIds.includes(name) ? "main" : DANGER.test(name) ? "danger" : SECONDARY.test(name) ? "secondary" : "button");

const PARTS = 4;
/** Up to four parts that show most of a look: the main button, one unlike it, a field; then whatever else is drawable. */
export function partsOf(components: readonly ComponentSample[], mainIds: readonly string[]): Part[] {
  const kindOf = (s: ComponentSample): PartKind | null =>
    s.type === "button" ? buttonKind(s.name, mainIds) : s.type === "input" || s.type === "badge" || s.type === "tab" ? s.type : null;
  // A control with neither a height nor a padding has no recorded size to draw.
  const parts = components.flatMap((sample) => {
    const kind = kindOf(sample);
    return kind && (sample.height || sample.padding) ? [{ kind, sample }] : [];
  });
  const out: Part[] = [];
  const looks = (p: Part) => [p.sample.type, p.sample.fill, p.sample.text, p.sample.border, p.sample.radius].join("|").toLowerCase();
  const take = (...kinds: PartKind[]) => {
    for (const kind of kinds) {
      const next = parts.find((p) => p.kind === kind && !out.some((o) => looks(o) === looks(p)));
      if (next && out.length < PARTS) return void out.push(next);
    }
  };
  take("main", "button");
  take("main"); // a file that keeps two for different work shows both
  take("secondary", "button", "danger");
  take("input");
  while (out.length < PARTS) {
    const before = out.length;
    take("danger", "button", "secondary", "main", "badge", "tab", "input");
    if (out.length === before) break;
  }
  return out;
}

/** The buttons told in numbers, as many as there is room for beside the drawn ones, none twice. */
const toldBeside = (told: readonly ToldButton[], drawn: number, mainIds: readonly string[]): ToldPart[] => {
  const said = (b: ToldButton) => JSON.stringify({ ...b, name: "", site: "" });
  return told.filter((b, i) => told.findIndex((o) => said(o) === said(b)) === i).slice(0, PARTS - drawn).map((button) => ({ kind: buttonKind(button.name, mainIds), button }));
};

/* ─────────── type ─────────── */

const BODY = /^(?:(?:article)?[-_ ]?body|base)(?:[-_ ]?(?:1|m|md|medium|default))?$/i;
const BODIES = (scale: readonly TypeStep[]) => scale.filter((s) => BODY.test(s.name));
const ROWS = 6;
/** "18.0008px" was computed by a browser; nobody chose the last digits. */
const tidy = (length: string) => length.replace(/\d+\.\d+/, (n) => String(Math.round(Number(n) * 10) / 10));

/**
 * Six sizes from the largest down, each once, the body text among them. Of two steps of one size the one that records more
 * is shown. Whether a size can be drawn does not matter here: one that cannot be keeps its place, and shows its numbers.
 */
export function typeRows(scale: readonly TypeStep[]): TypeStep[] {
  const said = (s: TypeStep) => Number(Boolean(s.weight)) * 3 + Number(Boolean(s.lineHeight)) * 2 + Number(Boolean(s.specimen));
  const from = scale.filter((s, _, all) => all.filter((o) => o.size === s.size).reduce((best, o) => (said(o) > said(best) ? o : best)) === s);
  const last = from.length - 1;
  const at = from.length <= ROWS ? from.map((_, i) => i) : Array.from({ length: ROWS }, (_, i) => Math.round((i * last) / (ROWS - 1)));
  const bodySize = BODIES(scale)[0]?.size;
  const body = from.findIndex((s) => s.size === bodySize);
  if (body > 0 && !at.includes(body)) at[at.findLastIndex((i) => i > at[0] && i < last)] = body;
  return [...new Set(at)].sort((a, b) => a - b).map((i) => from[i]);
}

/** Roles that say where a face is used, not what for: never the large specimen while another is recorded. */
const PLACE_ROLE = /^(?:ios|macos|android|windows|web|app|brand|corporate|campaign|docs|login|owners|fallback|mono|code|korean|japanese|chinese|traditional-chinese|simplified-chinese|latin)(?:-|$)/i;
/** The part of a role that names a device, or a language: "ios-japanese" is both. */
const DEVICE_ROLE = /^(?:ios|macos|android|windows)(?:-|$)/i, LANGUAGE_ROLE = /(?:^|-)(?:korean|japanese|chinese|thai|latin)$/i;
/** Faces that come with a device: nobody installs or licenses them for a page. */
const DEVICE_FACE = /^(?:Apple SD Gothic Neo|PingFang|Hiragino|Thonburi|Heiti|Malgun Gothic|Microsoft (?:JhengHei|YaHei)|Yu Gothic|Meiryo|Segoe UI|Arial)\b/i;
const TERMS: Record<string, FaceTerms> = { OFL: "open", "Apache 2.0": "open", System: "device", "Own terms": "open", Proprietary: "paid", "Brand-proprietary": "own", Mixed: "mixed" };
const sameFace = (a: string, b: string) => { const plain = (s: string) => s.toLowerCase().replace(/variable|[\s_-]+/g, ""); return plain(a) === plain(b); };

/** The recorded faces, each once with every role it has: the one the product is set in first. */
function facesOf(fonts: readonly FontFace[], records: Data, locale: PageLocale): { lead: ShownFace | null; others: ShownFace[] } {
  const faces: ShownFace[] = [];
  for (const f of fonts) {
    const record = map(records[f.family]);
    let name = isSystemFace(f.family) ? "" : shortName(String(record.name ?? firstFamily(f.name)), locale);
    // The registry knows "SF Pro KR" as SF Pro; a file that records both means two faces.
    if (name && faces.some((o) => o.name === name && !sameFace(o.family, f.family)) && !record.name) name = firstFamily(f.family);
    const same = faces.find((o) => o.name === name);
    if (same) { same.roles.push(f.role); continue; }
    const licence = String(record.licence ?? "");
    const terms = /^(?:OFL|Apache|MIT)/i.test(licence) ? "open" : /^proprietary/i.test(licence) ? "paid" : /^SF (?:Pro|Compact|Mono)|^San Francisco/i.test(f.family) ? "apple"
      : isSystemFace(f.family) || DEVICE_FACE.test(f.family) ? "device" : f.license ? TERMS[f.license] : record.distribution === "none-asserted" ? "own" : null;
    const edition = name ? editionOf(f.family, name) : undefined;
    faces.push({ ...f, name, roles: [f.role], platforms: Array.isArray(record.platforms) ? record.platforms.map(String) : [], terms, ...(edition ? { edition } : {}), ...(f.live ? { glyphs: glyphsFor(sampleFor(f.family, locale).lang) } : {}) });
  }
  // "The system's face" says nothing once the file names the face of each device.
  const told = faces.some((f) => f.name && f.roles.some((r) => DEVICE_ROLE.test(r)));
  const shown = told ? faces.filter((f) => f.name) : faces, named = shown.filter((f) => f.name);
  const main = named.find((f) => f.roles.some((r) => !PLACE_ROLE.test(r))), lead = main ?? named.find((f) => f.live && f.roles.includes("web")) ?? named[0] ?? shown[0] ?? null;
  if (lead?.name && !main) lead.placed = true;
  // There is room for six: a face for one language comes after those for all.
  const oneLanguage = (f: ShownFace) => Number(f.roles.every((r) => LANGUAGE_ROLE.test(r)));
  return { lead, others: shown.filter((f) => f !== lead).sort((a, b) => oneLanguage(a) - oneLanguage(b)) };
}


/** How far a stand-in's letters are from the brand's own, in percent, as measured; the worst of its scripts. */
function offOf(entries: readonly FontSubstitute[]): Alternative["off"] {
  const part = (s: FontSubstitute, rel: string, abs: string, brand: string) => {
    const d = s.metrics?.delta ?? {};
    if (typeof d[rel] === "number") return Math.abs(d[rel]);
    return typeof d[abs] === "number" && typeof d[brand] === "number" && d[brand] ? Math.abs(d[abs] / d[brand]) : null;
  };
  const worst = (list: (number | null)[]) => (list.some((v) => v === null) ? null : Math.round(Math.max(...(list as number[])) * 1000) / 10);
  const height = worst(entries.map((s) => part(s, "xHeightRatioRelMean", "xHeightRatio", "brandXHeightRatio")));
  const width = worst(entries.map((s) => part(s, "avgAdvanceRelMean", "avgAdvance", "brandAvgAdvance")));
  return height === null || width === null ? null : { height, width };
}

/** The weights of the brand's face a stand-in is for, and the one to set it at instead, as its file says (design-md-v3, `forWeights` and `setAt`). */
function weightsOf(records: Data, s: FontSubstitute) {
  const record = map(records[s.brandFamily]), further = map(record.alternatives)[s.script];
  const entry = [map(record.substitutes)[s.script], ...(Array.isArray(further) ? further : [])].map(map).find((e) => e.family === s.family) ?? {};
  const [from, to] = String(entry.forWeights ?? "").split("–").map(Number), at = map(entry.setAt), needed = [...new Set(Object.values(at).map(Number))];
  return {
    some: to > 0,
    fits: (weight: number) => !(to > 0) || (weight >= from && weight <= to),
    at: (weight: number) => Number(at[weight] ?? weight),
    /** "400 -> 900": what to write instead of the weights of the brand's face. */
    instead: Object.entries(at).map(([own, its]) => `${own} -> ${its}`),
    /** For a sample on its own, of 600 where nothing else is asked for. */
    sample: Number(at[600] ?? (needed.length === 1 ? needed[0] : to > 0 ? Math.min(to, Math.max(from, 600)) : 600)),
  };
}

/** NAVER's stylesheets name every weight as a family of its own; asked for by weight, the browser would only smear the regular one. */
const CUTS: Readonly<Record<string, Readonly<Record<number, string>>>> = {
  NanumSquareNeo: { 400: "NanumSquareNeo", 700: "NanumSquareNeoBold", 800: "NanumSquareNeoExtraBold", 900: "NanumSquareNeoHeavy" },
  NanumHuman: { 400: "NanumHuman", 700: "NanumHumanBold", 800: "NanumHumanEB", 900: "NanumHumanHeavy" },
};
const cutOf = (family: string, weight: number) => { const cuts = CUTS[family]; return cuts?.[Number(Object.keys(cuts).find((w) => Number(w) >= weight) ?? 900)]; };

/**
 * Stand-ins for the faces on the page that a visitor cannot use, each once with every script it covers: the first choices
 * for the large face, then those in the page's own script, four in all.
 */
function alternativesOf(id: string, faces: readonly ShownFace[], records: Data, locale: PageLocale): Alternative[] {
  const wanted = new Set(faces.filter((f) => f.terms !== "open").map((f) => f.family));
  const found = getSubstitutes(id).filter((s) => wanted.has(s.brandFamily) && s.cssUrl);
  const chosen = firstChoices(id, faces[0]), own = locale === "ko" ? "hangul" : "latin";
  const rank = (family: string) => (chosen.includes(family) ? 0 : 2) + Number(!found.some((s) => s.family === family && s.script === own));
  return [...new Set(found.map((s) => s.family))].sort((a, b) => rank(a) - rank(b)).slice(0, 4).map((family) => {
    const entries = found.filter((s) => s.family === family);
    const scripts = [...new Set(entries.map((s) => s.script))];
    const lang = SCRIPT_LANG[scripts.find((s) => s !== "latin") ?? "latin"];
    const reasons = [...new Set(entries.flatMap((s) => (s.reason ? [s.reason[locale]] : [])))];
    const { sample, instead } = weightsOf(records, entries[0]), cut = cutOf(family, sample);
    const drawn = cut ?? family;
    // The code is for all the text, so it sets no weight; what the weights turn into stands beside it.
    const said = [...(instead.length ? [`its weights for the brand's: ${instead.join(", ")}`] : []), ...(cut ? [`each weight is a family of its own: ${Object.entries(CUTS[family]).map(([w, name]) => `${name} (${w})`).join(", ")}`] : [])];
    return {
      family: plainName(family), css: `"${drawn}"`, needs: [drawn], instead: [...new Set(entries.map((s) => faces.find((f) => f.family === s.brandFamily)!.name))], sample: { ko: "가격 1,284", ja: "価格 1,284", "zh-Hant": "價格 1,284", "zh-Hans": "价格 1,284" }[lang] ?? "Price 1,284", lang, scripts,
      ...(cut ? { weight: 400 } : sample === 600 ? {} : { weight: sample }),
      free: entries.every((s) => s.provider === "google" || /^(?:OFL|Apache|MIT)|\bfree\b/i.test(s.licence ?? "") || TERMS[lookupFont(s.family).license] === "open"),
      reason: reasons.length ? reasons.join(" ") : null, off: offOf(entries),
      code: `/* a stand-in for ${entries[0].brandFamily}, not the brand face */\n@import url("${entries[0].cssUrl}");\n\nfont-family: "${family}", sans-serif;${said.map((s) => `\n/* ${s} */`).join("")}`,
    };
  });
}

/** The first stand-in for each script of one face. */
const firstChoices = (id: string, face: ShownFace | undefined): string[] => {
  const all = getSubstitutes(id).filter((s) => s.brandFamily === face?.family && s.cssUrl);
  return all.filter((s, i) => all.findIndex((o) => o.script === s.script) === i).map((s) => s.family);
};

/** Names of faces, each once: files spell the same family "Pretendard" and "pretendard"; the one written with a capital stays. */
const facesOnce = (names: Iterable<string>) => { const seen = new Map<string, string>(); for (const n of names) { const key = n.toLowerCase(); if (!seen.has(key) || seen.get(key) === key) seen.set(key, n); } return [...seen.values()]; };

function typeOf(id: string, recorded: ReturnType<typeof recordedOf>, records: Data, locale: PageLocale, words: PartWords | null, only?: ReadonlySet<string>): TypeSection | null {
  if (!recorded.fonts.length && !recorded.scale.length) return null;
  const { lead, others } = facesOf(recorded.fonts, records, locale);
  const named = lead ? [lead, ...others] : [], alternatives = alternativesOf(id, named, records, locale);
  const nameOf = (family: string) => (isSystemFace(family) ? "" : named.find((f) => f.family === family)?.name ?? plainName(family));

  /** What stands in for a face that is not drawn here, at one weight: of those offered under the sizes, the ones meant for it. */
  const standing = (face: string, weight: number) => {
    const offered = getSubstitutes(id).filter((s) => s.brandFamily === face && alternatives.some((a) => a.family === plainName(s.family)));
    // For each script the first choice that is meant for this weight; one that needs another weight than the rest is left out.
    const fit = [...new Set(offered.map((s) => s.script))].flatMap((script) => offered.filter((s) => s.script === script).filter((s, i) => i === 0 || weightsOf(records, s).some).find((s) => weightsOf(records, s).fits(weight)) ?? []);
    const used = alternatives.filter((a) => fit.some((s) => plainName(s.family) === a.family)), own = used.find((a) => a.lang === locale) ?? used[0];
    if (!own) return null;
    const at = (a: Alternative) => weightsOf(records, fit.find((s) => plainName(s.family) === a.family)!).at(weight), drawn = used.filter((a) => at(a) === at(own)).sort((a, b) => Number(a.lang !== "en") - Number(b.lang !== "en"));
    return { names: used.filter((a) => drawn.includes(a)).map((a) => a.family), face: { css: drawn.map((a) => a.css).join(", "), needs: drawn.flatMap((a) => a.needs), lang: own.lang, ...(at(own) === weight ? {} : { weight: at(own) }) } };
  };

  // A file that says where each step stands shows those; another its sizes.
  const inParts = only && recorded.scale.filter((s) => only.has(s.name));
  const placed = words ? recorded.scale.filter((s, i, all) => words.type[s.name] && all.findIndex((o) => o.size === s.size && o.weight === s.weight && words.type[o.name]) === i).slice(0, 12) : [], steps = inParts ?? (placed.length ? placed : typeRows(recorded.scale)), web = new Set<string>(), standins = new Map<string, Set<string>>(), devices = new Map<"apple" | "some", { names: Set<string>; rows: number }>();
  const rows = steps.map((s, i): TypeRow => {
    const stood = !s.specimen && s.face && s.weight ? standing(s.face, s.weight) : null, set = s.specimen ?? stood?.face;
    if (stood) for (const name of stood.names) standins.set(s.face!, (standins.get(s.face!) ?? new Set()).add(name));
    if (s.specimen) web.add(s.specimen.another ?? s.specimen.device?.instead ?? nameOf(s.face!));
    const device = s.specimen?.device;
    if (device) {
      const kind = devices.get(device.on) ?? { names: new Set<string>(), rows: 0 };
      devices.set(device.on, { names: kind.names.add(device.name), rows: kind.rows + 1 });
    }
    return {
      size: s.size, line: s.lineHeight ? tidy(s.lineHeight.label).replace(/px$/, "") : null, name: s.name, ...(s.weight ? { weight: s.weight } : {}), ...(placed.length ? { use: locale === "ko" ? words!.type[s.name] : s.use } : {}),
      ...(set ? { specimen: { css: set.css, needs: set.needs, ...(device ? { device } : {}), lang: set.lang, ...(stood?.face.weight ? { weight: stood.face.weight } : {}), text: lineFor(set.lang, steps.length < ROWS ? Math.round((i * 5) / Math.max(1, steps.length - 1)) : i % ROWS) } } : {}),
    };
  });
  const drawn = rows.filter((r) => r.specimen).length;
  return {
    lead, others: others.slice(0, 6), rows, alternatives,
    set: {
      web: facesOnce(web), device: [...devices].map(([on, { names, rows: n }]) => ({ names: facesOnce(names), on, partly: n < drawn })),
      standins: [...standins].map(([face, names]) => ({ face: nameOf(face), names: alternatives.map((a) => a.family).filter((n) => names.has(n)) })), left: rows.length - drawn,
    },
  };
}

/** Where a face is loaded from: one address for each, whoever names it. */
function hrefOf(id: string, family: string): string {
  const href = webFace(family)?.href ?? getSubstitutes(id).find((s) => s.family === family || Object.values(CUTS[s.family] ?? {}).includes(family))?.cssUrl;
  if (!href) throw new Error(`${id}: nothing loads ${family}`);
  return href;
}

/** What a control's label asks its face for (sample.css says the weights of one that records none). */
export const labelled = (s: ComponentSample, word: string) => ({ face: s.family, weight: s.fontWeight ?? (s.type === "input" ? 400 : 600), text: labelOf(s, word) });
/** A control whose label its face cannot set is drawn in the page's own, and the page says so. */
const legible = (s: ComponentSample, word: string): ComponentSample => (faceFor(s.family, labelOf(s, word)) ? s : { ...s, family: undefined });

export function webFaces(id: string, drawn: readonly { face?: Face; weight?: number; text: string }[]): WebFaces {
  const asks = new Map<string, WebFaces["asks"][number]>();
  for (const { face, weight = 400, text } of drawn) if (face?.needs.length) asks.set([weight, text, ...face.needs].join("|"), { needs: face.needs, weight, text });
  const families = new Set([...asks.values()].flatMap((a) => a.needs));
  return { sheets: [...families].map((family) => ({ family, href: hrefOf(id, family) })), asks: [...asks.values()] };
}

/* ─────────── shape ─────────── */

const ROOM = 270;
const isPill = (css: string) => css !== "50%" && parseFloat(css) > 40;

function shapeOf(shape: ReturnType<typeof recordedOf>["shape"], lead: string | null): ShapeSection | null {
  const { spacing, corners, shadows } = shape;
  if (!spacing.length && !corners.length && !shadows.length) return null;
  // As many squares as stand in the cell side by side, from the smallest; the words give the whole range.
  let used = 0;
  const shown = spacing.filter((v) => v <= 72 && (used += v + 7) <= ROOM);
  const plain = corners.filter((c) => !isPill(c) && c !== "50%"), round = corners.length > plain.length;
  const some = plain.length <= 6 ? plain : Array.from({ length: 6 }, (_, i) => plain[Math.round((i * (plain.length - 1)) / 5)]);
  return {
    spacing: shown.length ? { shown, from: spacing[0], to: spacing[spacing.length - 1] } : null,
    corners: corners.length ? { shown: [...some.slice(0, round ? 5 : 6), ...(round ? [corners[corners.length - 1]] : [])], from: plain[0] ?? "", to: plain[plain.length - 1] ?? "", round } : null,
    shadows: shadows.slice(0, 3).map((s) => s.css),
    color: lead, pale: lead !== null && contrastRatio(lead, "#ffffff") < 1.5, deep: lead !== null && contrastRatio(lead, "#0e0e12") < 1.5,
  };
}

/* ─────────── logo ─────────── */

const hostOf = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return null; }
};

/** The logo files a person can take: those whose source and licence are on record. A site's own icon is not one of them. */
function logosOf(id: string): LogoCard[] {
  if (refusedBy(id)) return [];
  const record = LOGO_BY_ID.get(id), order = [...new Set([leadOf(record) ?? "symbol", "symbol", "combined", "wordmark"])];
  const cards: LogoCard[] = Object.entries(record?.variants ?? {}).filter(([, v]) => v.source && v.license)
    .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b)).map(([key, v]) => ({ key, picture: variantPicture(key, v, record!.as_is), onDark: Boolean(v.dark_bg) }));
  // On a dark ground too, but only a mark that shows there as it is, and not where the company asks to be asked.
  const plain = logoPicture(id)?.flat ? undefined : cards.find((c) => c.picture.shape === "plain");
  if (plain && cards.length < 3 && !cards.some((c) => c.onDark)) cards.push({ ...plain, onDark: true });
  return cards;
}

function duesOf(id: string, locale: PageLocale): LogoNote | null {
  const note = logosOf(id).length ? logoNote(id, locale) : null;
  return note && (note.rule || note.credits.length) ? note : null;
}

/* ─────────── screens ─────────── */

function screensSection(id: string): ScreensSection | null {
  const model = screensOf(id);
  const cards = model?.cards.filter((c) => !c.blocked && c.stills.length) ?? [];
  if (!model || !cards.length) return null;
  const shot = (c: ScreenCard, device: "mobile" | "desktop"): ScreenShot | null => {
    const still = stillOn(c, device);
    return still ? { key: c.key, title: c.title, src: still.still, masked: c.masked } : null;
  };
  const homeFirst = [...cards.filter((c) => c.type === "홈"), ...cards.filter((c) => c.type !== "홈")];
  const wide = homeFirst.map((c) => shot(c, "desktop")).find(Boolean) ?? null;
  const types = new Set<string>();
  const mobile = homeFirst.filter((c) => stillOn(c, "mobile"));
  const varied = [...mobile.filter((c) => !types.has(c.type) && types.add(c.type)), ...mobile];
  const phones = [...new Set(varied)].slice(0, 4).map((c) => shot(c, "mobile")!);
  return { count: cards.length, wide, phones, shot: model.shot, signedOut: model.signedOut, published: model.published, masked: [wide, ...phones].some((s) => s?.masked) };
}

/* ─────────── page ─────────── */

/** Without our name an agent has no reason to call this server (Muse, 2026-12-29), so every request ends with it. */
const FROM_US: Record<PageLocale, string> = { en: "Take the values from oh-my-design.", ko: "oh-my-design에서 값을 가져와서 써 줘." };
/** Card news and slides are asked for once their recipes have passed (owner, 2026-12-29). */
const ASKS: readonly AskKind[] = ["screen"];
const ASK: Record<PageLocale, Record<AskKind, (name: string, thing: string) => string>> = {
  en: { screen: (n, thing) => `Make ${thing} in the style of ${n}`, cards: (n) => `Make a six-page card post with ${n}'s colors and typeface`, slides: (n) => `Make slides that follow ${n}'s DESIGN.md` },
  ko: { screen: (n, thing) => `${n} 느낌으로 ${thing} 만들어 줘`, cards: (n) => `${n} 색과 서체로 카드뉴스 여섯 장을 만들어 줘`, slides: (n) => `${n} DESIGN.md로 발표 자료를 만들어 줘` },
};

/** What a file of notes is checked and printed against. */
export function noteSourceOf(detail: LoadedDetail, recorded = recordedOf(detail)): NoteSource {
  const structured = Boolean(recorded.colors || recorded.scale.length || recorded.components.length || recorded.fonts.length);
  return {
    frontmatter: structured ? map((parseV3(detail.designMd) as { frontmatter: Data } | null)?.frontmatter) : {},
    headings: new Set(detail.designMd.split("\n").filter((l) => /^#{2,3} /.test(l)).map((l) => l.trim())),
    recorded,
  };
}

/** What a point shows of its place: of several faces the first two, called as the page calls them. */
const shownValue = (value: NoteValue | null, locale: PageLocale): NoteValue =>
  value?.kind === "part" ? { ...value, sample: legible(value.sample, BRAND_PAGE_COPY[locale].parts.sample.main) } : value?.kind === "names" ? { ...value, names: value.names.slice(0, 2).map((n) => shortName(n, locale)) } : value ?? { kind: "section" };

/**
 * The parts, and the faces their words are set in: as everywhere, the brand's own where it can be drawn, else one that is
 * named as standing in. `components`: that section of the file. Nothing for a reference that has not been filled yet.
 */
function componentsOf(id: string, recorded: Recorded, frontmatter: Data, components: string, locale: PageLocale): { parts: DrawnPart[]; type: TypeSection | null } {
  const words = partWords(id), records = map(map(frontmatter.fonts).faces); if (!words) return { parts: [], type: null };
  const type = typeOf(id, recorded, records, locale, words, new Set(partsOfFile(components).flatMap((p) => [...namesIn(p.inside)])));
  const setIn = new Map((type?.rows ?? []).flatMap((r) => (r.specimen ? [[r.name, `${r.specimen.css}, ${OWN_FACE[locale]}`] as const] : [])));
  return { type, parts: drawnOf({ id, brand: REGISTRY_BY_ID[id].name, components, colors: map(frontmatter.colors), typography: map(frontmatter.typography), words, ko: locale === "ko", logo: partLogos(id), faces: { of: (step) => setIn.get(step) ?? OWN_FACE[locale], other: OWN_FACE[locale] }, standIns: standInsOf(records) }) };
}

const askedOf = (type: TypeSection | null) => (type?.rows ?? []).flatMap((r) => (r.specimen ? [{ face: r.specimen, weight: r.specimen.weight ?? r.weight, text: r.specimen.text }] : []));

/** The parts of one reference by themselves, as its own page draws them: with the controls its file records and the stylesheets of their faces. */
export function brandComponents(detail: LoadedDetail, locale: PageLocale): { parts: DrawnPart[]; controls: readonly ComponentSample[]; sheets: string[] } {
  const recorded = recordedOf(detail, locale), { parts, type } = componentsOf(detail.id, recorded, noteSourceOf(detail, recorded).frontmatter, sectionsOf(detail.designMd).find((s) => s.title === "Components")?.markdown ?? "", locale);
  return { parts, controls: recorded.components, sheets: webFaces(detail.id, askedOf(type)).sheets.map((s) => s.href) };
}

export function brandPage(detail: LoadedDetail, name: string, locale: PageLocale, popularity: Popularity = NO_COUNTS): BrandPageModel {
  const { id, designMd } = detail;
  const entry = REGISTRY_BY_ID[id], field = FIELDS[fieldOf(entry)], copy = BRAND_PAGE_COPY[locale];
  /* Nothing is drawn from a file whose values were written from prose: recordedOf() is empty for it, and so is the page. */
  const recorded = recordedOf(detail, locale);
  const source = noteSourceOf(detail, recorded), { frontmatter } = source;
  const values = briefOf(id, { lang: locale }).values;
  const value = (role: string) => (recorded.colors ? values.find((v) => v.role === role)?.value : undefined);
  const lead = recorded.colors?.lead ?? null, canvas = value("canvas");
  const strip = recorded.colors ? stripOf(recorded.colors) : [];

  const words = partWords(id), sections = sectionsOf(designMd), under = (title: string) => sections.find((s) => s.title === title)?.markdown ?? "";
  const type = typeOf(id, recorded, map(map(frontmatter.fonts).faces), locale, words);
  const faces = type?.lead ? [type.lead, ...type.others].map((f) => f.name) : [];
  const bodies = BODIES(recorded.scale), body = bodies.find((s) => s.lineHeight) ?? bodies[0];
  const facts: Fact[] = [
    ...(lead ? [{ kind: "lead" as const, hex: lead.hex }] : []),
    ...(faces.length ? [{ kind: "faces" as const, names: faces.slice(0, 2) }] : []),
    ...(body ? [{ kind: "body" as const, size: `${body.size}px`, line: body.lineHeight ? tidy(body.lineHeight.label) : null }] : []),
  ];

  const notes = brandNotes(id);
  const near = getRelatedReferences(id, REGISTRY.length, locale, popularity).filter((r) => locale === "en" || hasKoDetailId(r.id)).slice(0, 4).map((r) => brandCard(r.id, locale));
  const archive = catalogPathFor(locale);

  const components = under("Components"), { type: partType, parts: drawnParts } = componentsOf(id, recorded, frontmatter, components, locale), drawn = trayOf(drawnParts);

  const about: About | null = notes ? {
    lede: say(notes.lede[locale], source), body: notes.body.map((p) => say(p[locale], source)),
    points: notes.points.map((p) => ({ title: say(p.title[locale], source), text: say(p.text[locale], source), value: shownValue(placeOf(p.on, source), locale) })),
  } : null;
  const mains = mainButtonsOf({ id, frontmatter, sections }), mainIds = mains.map((b) => b.id);
  const useOf = ({ id, purpose, surface }: MainButton) => (purpose ? (locale === "ko" ? notes?.uses?.[id] : purpose) : surface && SURFACE_WORDS[locale][surface]);
  const parts = partsOf(recorded.components, mainIds).map((p): Part => {
    const main = mains.length > 1 && mains.find((b) => b.id === p.sample.name), use = main && useOf(main);
    return { ...p, sample: legible(p.sample, copy.parts.sample[p.kind]), ...(use ? { use: use[0].toUpperCase() + use.slice(1) } : {}) };
  });
  const told = toldBeside(recorded.told, parts.length, mainIds);

  const shape = shapeOf(recorded.shape, lead?.hex ?? null);
  /** What this page shows, as the claims name it. */
  const shown = [
    ...strip.map((s) => `colors.${s.name}`), ...(type?.rows ?? []).map((r) => `typography.${r.name}`), ...(body ? [`typography.${body.name}`] : []),
    ...[type?.lead, ...(type?.others ?? [])].flatMap((f) => f?.roles ?? []).map((role) => `typography.family.${role}`),
    ...(shape ? ["spacing", "rounded", "shadow"] : []), ...[...parts.map((p) => p.sample), ...told.map((p) => p.button)].map(({ name }) => `components.${name}`),
  ].map((path) => `tokens.${path}`);
  const evidence = detail.referenceAst?.evidence;
  const claims = (evidence?.claims ?? []).filter((c) => shown.some((path) => c.claimPath === path || c.claimPath.startsWith(`${path}.`)));
  // A computed style was read on the page it was drawn on; its source can be a file that page loads.
  const readAt = new Set(claims.map((c) => (c.method.startsWith("computed-style") ? evidence!.surfaces.find((s) => s.id === c.surfaceId) : evidence!.sources.find((s) => s.id === c.sourceId))?.url));
  // Each site once, in the order they were read, with the first page of it.
  const read = new Map<string, string>();
  for (const url of pagesRead([...(evidence?.surfaces ?? []), ...(evidence?.sources ?? [])].filter(({ url }) => readAt.has(url)))) { const name = hostOf(url); if (name && !read.has(name)) read.set(name, url); }
  const hosts = [...read].map(([name, url]) => ({ name, url })), days = spanOf(claims.map((c) => c.capturedAt));

  return {
    id, locale, name,
    crumbs: [
      { label: locale === "ko" ? "브랜드" : "Brands", href: archive },
      { label: field[locale], href: `${archive}#${fieldOf(entry)}` },
      { label: name, href: locale === "ko" ? `/ko/design-systems/${id}` : `/design-systems/${id}` },
    ],
    picture: logoPicture(id),
    line: notes?.line ? say(notes.line[locale], source) : colourLine(locale, { lead: lead?.hex, canvas, text: value("text") }),
    strip: strip.map((s, i) => {
      const label = colourLabel(locale, s.name, s.hex, canvas);
      // Two keys can come to the same words; only the first is named, so that no two colours share a name.
      const taken = strip.slice(0, i).some((c) => colourLabel(locale, c.name, c.hex, canvas) === label);
      return { name: s.name, label: taken ? null : label, hex: s.hex.toLowerCase(), on: bestTextOn(s.hex) };
    }),
    roles: words ? rolesOf(under("Colors"), locale === "ko" ? words.colors : undefined) : [],
    facts,
    about,
    type,
    shape,
    drawn, partType: drawn.length ? partType : null, ownSizes: drawn.length > 0 && partsOfFile(components).some((p) => hasOwnSizes(p.inside)),
    parts,
    told,
    logos: logosOf(id),
    logoNote: duesOf(id, locale),
    screens: screensSection(id),
    asks: ASKS.map((kind) => ({ kind, text: `${kind === "screen" && notes?.ask ? say(notes.ask[locale], source) : ASK[locale][kind](name, field.make[locale])}. ${FROM_US[locale]}` })),
    source: hosts.length || days ? { hosts: hosts.slice(0, 3), more: Math.max(0, hosts.length - 3), days } : null,
    refuses: refusalSeen(id),
    shut: shutPlaces(id),
    official: getDesignSystem(id)?.url ?? null,
    faces: webFaces(id, [
      ...(type?.lead ? [type.lead.glyphs ?? "", type.lead.name].flatMap((text) => (text ? [{ face: faceFor(type.lead!.live, text), weight: 700, text }] : [])) : []),
      ...askedOf(type), ...askedOf(partType),
      ...(type?.alternatives ?? []).map((a) => ({ face: a, weight: a.weight ?? 600, text: a.sample })),
      ...parts.map((p) => labelled(p.sample, copy.parts.sample[p.kind])),
      ...(about?.points ?? []).flatMap(({ value: v }) => {
        const line = v.kind === "names" ? valueLine(copy, v) : null;
        return v.kind === "part" ? [labelled(v.sample, copy.parts.sample.main)] : v.kind === "names" && line ? [{ face: faceFor(v.face, line), weight: 600, text: line }] : [];
      }),
    ]),
    near,
  };
}
