/**
 * What a reference records, as data the brand page can draw (/design-systems/<id>, /ko/design-systems/<id>).
 *
 * This module arranges recorded values and never fills a gap:
 *   - a group with no recorded values is absent: no default colour, size, radius or face;
 *   - groups are named from the token's own key ("primary-hover" sits with the brand colours);
 *   - a component is drawn only from its own recorded values, and one state of it only when the whole recorded value
 *     reads as CSS (paintOf below). Anything else stays in the DESIGN.md as written, never interpreted
 *     (spec/design-md-v3.md §3.3);
 *   - a type specimen is set only in a face the browser can load. The server decides that and hands over the CSS
 *     family; this module never names a fallback face.
 *
 * Pure and serialisable: recorded.server.ts builds the model from the reference, page.server.ts the page.
 */

import type { ComponentType, ComponentVariant } from "@/lib/extract-tokens";
import type { FontLicense } from "@/lib/font-registry";
import { leadColor } from "@/lib/lead-color";
import { groundRgb } from "./ground";

/* ─────────── model ─────────── */

export interface Swatch {
  readonly name: string;
  readonly hex: string;
}

export interface RampStep {
  readonly step: string;
  readonly name: string;
  readonly hex: string;
}

export interface Ramp {
  readonly hue: string;
  readonly steps: readonly RampStep[];
}

export type ColorGroupKey = "brand" | "surface" | "status" | "other";

export interface ColorGroup {
  readonly key: ColorGroupKey;
  readonly swatches: readonly Swatch[];
}

export interface ColorModel {
  /** The main colour, when the file names one (lib/lead-color.ts). */
  readonly lead: Swatch | null;
  readonly groups: readonly ColorGroup[];
  readonly ramps: readonly Ramp[];
}

/** How a sample asks for its face. It is shown once every web face it needs is here (components/brand-page/faces.tsx). */
export interface Face {
  readonly css: string;
  /** The web faces in it, by the name their stylesheet gives them. */
  readonly needs: readonly string[];
  /** Set when the face comes with a device: which face, on what, and the web face every other device shows. */
  readonly device?: { readonly name: string; readonly on: "apple" | "some"; readonly instead: string };
  /** Set when it is not the recorded face at all but this one, which the page has to name. */
  readonly another?: string;
}

export interface FontFace {
  /** The role key as the reference records it ("sans", "ui", "brand"). */
  readonly role: string;
  /** The family as recorded. */
  readonly family: string;
  /** The registry's display name when the registry knows the face, else the family. */
  readonly name: string;
  /** Only when the font registry has a record of the face; an unknown face claims no licence. */
  readonly license?: FontLicense;
  readonly source?: { readonly name: string; readonly url: string; readonly installable: boolean };
  /** How it is drawn here; absent when it is not. */
  readonly live?: Face;
  /** Set when what loads goes by another name than the recorded face ("LINE Seed" loads as LINE Seed JP): which, and from where. */
  readonly edition?: { readonly name: string; readonly from: string };
}

export interface Specimen extends Face {
  readonly text: string;
  readonly lang: string;
}

export interface TypeStep {
  /** The role key as recorded ("heading-xxxl", "h1", "st11"). */
  readonly name: string;
  readonly size: number;
  readonly weight?: number;
  readonly lineHeight?: { readonly css: string; readonly label: string };
  /** Letter-spacing; `css` only when the reference records a unit. */
  readonly tracking?: { readonly css?: string; readonly label: string };
  readonly use?: string;
  /** The family it is set in, when the file says which. */
  readonly face?: string;
  /** Present only when that face is drawn here. */
  readonly specimen?: Specimen;
}

export type StateKey = "hover" | "pressed" | "active" | "focus" | "disabled" | "selected" | "checked" | "error";

/** What a state changes, as CSS. Only what its recorded value says. */
export interface Paint {
  readonly fill?: string;
  readonly text?: string;
  readonly border?: string;
  readonly shadow?: string;
  readonly outline?: string;
  readonly outlineOffset?: string;
  readonly opacity?: number;
  readonly transform?: string;
  readonly filter?: string;
  readonly underline?: string;
}

export interface DrawnState {
  readonly key: StateKey;
  readonly paint: Paint;
}

/** Whether press is read in `states`, recorded but unread (show rest), or unrecorded/unmeasured (keep hover). */
export type PressState = "read" | "unread" | "unrecorded";

export interface ComponentSample {
  readonly type: ComponentType;
  readonly name: string;
  readonly use?: string;
  readonly fill?: string;
  readonly text?: string;
  /** The outline as recorded (shown in the caption). */
  readonly border?: string;
  /** The same outline as CSS: "1px #eee" needs a style keyword to draw. */
  readonly borderCss?: string;
  readonly radius: string;
  readonly height?: string;
  readonly padding?: string;
  readonly shadow?: string;
  /** The recorded type shorthand ("14px / 700"). */
  readonly font?: string;
  readonly fontSize?: number;
  readonly fontWeight?: number;
  /** For the label: the face the component records, or the reference's one face, when it is drawn here. */
  readonly family?: Face;
  /** The site it was read on. */
  readonly site?: string;
  /** The states whose recorded value can be drawn and looks different from rest. */
  readonly states: readonly DrawnState[];
  /** How a press is recorded on this control, carried explicitly instead of inferred from CSS custom properties. */
  readonly press?: PressState;
}

/**
 * A button that is not drawn because one of the values a drawing needs (its background, its label colour, its corners or
 * its size) is not recorded, or is one this page cannot draw: the values that are there, to be read instead of seen.
 */
export interface ToldButton {
  readonly name: string;
  readonly fill?: string;
  readonly text?: string;
  /** Its line as recorded: a width with its colour, or the colour alone. */
  readonly border?: string;
  readonly radius?: string;
  readonly height?: string;
  readonly padding?: string;
  readonly site?: string;
  /** Each state as its parts, or as the one colour recorded for it, whose place the file does not say. */
  readonly states: readonly { readonly key: StateKey; readonly paint: Paint | string }[];
}

/** Distances, corners and shadows, each list from small to large and without a repeat. */
export interface ShapeModel {
  /** In px. */
  readonly spacing: readonly number[];
  /** As CSS ("8px", "9999px"). */
  readonly corners: readonly string[];
  readonly shadows: readonly { readonly name: string; readonly css: string }[];
}

export interface Recorded {
  readonly colors: ColorModel | null;
  readonly fonts: readonly FontFace[];
  readonly scale: readonly TypeStep[];
  readonly shape: ShapeModel;
  /** Every component that can be drawn, in the author's order. */
  readonly components: readonly ComponentSample[];
  /** The buttons that cannot be drawn for want of one value, in the same order. */
  readonly told: readonly ToldButton[];
}

export const NOTHING_RECORDED: Recorded = { colors: null, fonts: [], scale: [], shape: { spacing: [], corners: [], shadows: [] }, components: [], told: [] };

/** The device's own interface font, however a file writes it; not a face with a name. */
export const isSystemFace = (family: string) => /^["']?(?:system\b|system-ui|-apple-system|BlinkMacSystemFont|ui-[a-z-]+|(?:sans-serif|serif|monospace)\s*(?:,|$))/i.test(family.trim());

/** A face by its name, without what its variable file adds to it. */
export const plainName = (family: string) => family.replace(/ Variable$/, "");

/** The first family of a stack, bare. */
export const firstFamily = (stack: string) => stack.split(",")[0].replace(/['"]/g, "").trim();

/* ─────────── recorded values → CSS ─────────── */

/** A recorded CSS value with markdown ticks and trailing annotations removed; undefined when absent. */
export function cssValue(raw?: string): string | undefined {
  if (!raw) return undefined;
  let v = raw.replace(/`/g, "").trim();
  v = v.split(/\s+(?:or|\/)\s+/i)[0].trim();
  // A note stands apart from the value ("1px solid #eee (cards)"); the brackets of rgba() do not.
  v = v.replace(/\s+\([^)]*\)\s*$/, "").trim();
  if (!v || /^(none|n\/a|—|-)$/i.test(v)) return undefined;
  return v;
}

const NUM = "(?:\\d+(?:\\.\\d+)?|\\.\\d+)";
const SNUM = `-?${NUM}`;
const NUM_RE = new RegExp(`^${NUM}(%?)$`);
const SNUM_RE = new RegExp(`^${SNUM}$`);
const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const CSS_LEN_RE = new RegExp(`^(?:${SNUM}(?:px|rem|em)|-?0(?:\\.0+)?)$`, "i");
const PX_LEN_RE = new RegExp(`^(?:${SNUM}px|-?0(?:\\.0+)?)$`, "i");

interface ParsedColor {
  readonly opaqueCss: string;
  readonly alpha: number;
  readonly rgb: readonly [number, number, number];
}

function parseAlpha(raw: string): number | null {
  const m = NUM_RE.exec(raw.trim());
  if (!m) return null;
  const n = Number(m[0].slice(0, m[1] ? -1 : undefined)) / (m[1] ? 100 : 1);
  return Number.isFinite(n) && n >= 0 && n <= 1 ? n : null;
}

/** Splits rgb()/hsl() arguments in either comma or space/slash CSS syntax; returns [c1, c2, c3, alpha?]. */
function splitFuncColorArgs(body: string): [string, string, string, string?] | null {
  const trimmed = body.trim();
  if (!trimmed) return null;
  if (trimmed.includes(",")) {
    if (trimmed.includes("/")) return null;
    const parts = trimmed.split(",").map((p) => p.trim());
    return (parts.length === 3 || parts.length === 4) && parts.every(Boolean)
      ? [parts[0], parts[1], parts[2], parts[3]]
      : null;
  }
  const slash = trimmed.split("/");
  if (slash.length > 2) return null;
  const channels = slash[0].trim().split(/\s+/).filter(Boolean);
  if (channels.length !== 3) return null;
  const alpha = slash[1]?.trim();
  if (slash.length === 2 && !alpha) return null;
  return [channels[0], channels[1], channels[2], alpha];
}

function hslToRgb(h: number, sPct: number, lPct: number): [number, number, number] {
  const s = sPct / 100, l = lPct / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const [r1, g1, b1] = hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  const m = l - c / 2;
  return [(r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255];
}

/** Strict CSS colour parser (hex, rgb/rgba, hsl/hsla, transparent, and optional black/white for overlays). */
function parseColor(raw: string, allowNamed = false): ParsedColor | null {
  const v = raw.trim();
  if (!v || v.length > 64) return null;
  if (/^transparent$/i.test(v)) return { opaqueCss: "transparent", alpha: 0, rgb: [0, 0, 0] };
  if (allowNamed) {
    if (/^black$/i.test(v)) return { opaqueCss: "#000000", alpha: 1, rgb: [0, 0, 0] };
    if (/^white$/i.test(v)) return { opaqueCss: "#ffffff", alpha: 1, rgb: [255, 255, 255] };
  }
  const hm = HEX_COLOR.exec(v);
  if (hm) {
    const h = hm[1];
    if (h.length === 3 || h.length === 4) {
      const [r, g, b] = [h[0] + h[0], h[1] + h[1], h[2] + h[2]];
      const alpha = h.length === 4 ? parseInt(h[3] + h[3], 16) / 255 : 1;
      return { opaqueCss: h.length === 4 ? `#${r}${g}${b}` : v, alpha, rgb: [parseInt(r, 16), parseInt(g, 16), parseInt(b, 16)] };
    }
    const alpha = h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1;
    return { opaqueCss: h.length === 8 ? `#${h.slice(0, 6)}` : v, alpha, rgb: [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)] };
  }
  const open = v.indexOf("(");
  if (open < 3 || !v.endsWith(")")) return null;
  const fn = v.slice(0, open).toLowerCase();
  const body = v.slice(open + 1, -1);
  const args = splitFuncColorArgs(body);
  if (!args) return null;
  const alpha = args[3] === undefined ? 1 : parseAlpha(args[3]);
  if (alpha === null) return null;
  if (fn === "rgb" || fn === "rgba") {
    const legacy = body.includes(",");
    const rgb: number[] = [];
    let pctCount = 0;
    for (const ch of [args[0], args[1], args[2]]) {
      const m = NUM_RE.exec(ch);
      if (!m) return null;
      if (m[1]) pctCount++;
      const val = Number(m[0].slice(0, m[1] ? -1 : undefined));
      if (!Number.isFinite(val) || (m[1] ? val > 100 : val > 255)) return null;
      rgb.push(m[1] ? val * 2.55 : val);
    }
    if (legacy && pctCount > 0 && pctCount < 3) return null;
    const fmt = rgb.map((c) => Math.round(c * 100) / 100);
    return { opaqueCss: `rgb(${fmt[0]}, ${fmt[1]}, ${fmt[2]})`, alpha, rgb: [rgb[0], rgb[1], rgb[2]] };
  }
  if (fn === "hsl" || fn === "hsla") {
    const hm2 = new RegExp(`^(${SNUM})(?:deg)?$`, "i").exec(args[0]);
    const sm = NUM_RE.exec(args[1]), lm = NUM_RE.exec(args[2]);
    if (!hm2 || !sm?.[1] || !lm?.[1]) return null;
    const h = Number(hm2[1]), s = Number(sm[0].slice(0, -1)), l = Number(lm[0].slice(0, -1));
    if (!Number.isFinite(h) || s > 100 || l > 100) return null;
    return { opaqueCss: `hsl(${h}, ${s}%, ${l}%)`, alpha, rgb: hslToRgb(h, s, l) };
  }
  return null;
}

/** True only when the whole value is one valid CSS colour literal ("#0090f0", "rgba(0,0,0,0.08)"). */
export function isColorLiteral(raw?: string): boolean {
  if (!raw) return false;
  return parseColor(raw.replace(/[`'"]/g, "").trim()) !== null;
}

/** The first colour literal in a recorded fill or text value. */
export function firstColor(raw?: string): string | undefined {
  if (!raw) return undefined;
  const m = raw.match(/(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|hsla?\([^)]+\)|transparent)/);
  return m ? m[1] : undefined;
}

/** A recorded fill that is one whole CSS gradient, as it is recorded: its angle, every stop and every position. */
export function cssGradient(raw?: string): string | undefined {
  const v = raw?.replace(/`/g, "").trim() ?? "";
  if (!/^(?:repeating-)?(?:linear|radial|conic)-gradient\(.*\)$/i.test(v)) return undefined;
  const rest = v.slice(v.indexOf("(") + 1, -1).replace(new RegExp(COLOR, "gi"), " ");
  // Only the words of the syntax, and no bracket left open or shut: a description of a gradient is not one.
  return !/[()]/.test(rest) && (rest.match(/[a-z]+/gi) ?? []).every((word) => /^(?:to|top|right|bottom|left|center|at|from|in|circle|ellipse|closest|farthest|side|corner|deg|turn|rad|grad|px|transparent)$/i.test(word)) ? v : undefined;
}

/** What a control stands on at rest: only the value recorded for its background, never one read out of a state or a description. */
const restingFill = (raw?: string) => (/gradient/i.test(raw ?? "") ? cssGradient(raw) : firstColor(raw));

/** A recorded radius as CSS, or undefined. Never a default. */
export function recordedRadius(raw?: string | number): string | undefined {
  if (typeof raw === "number") return Number.isFinite(raw) && raw >= 0 ? `${raw}px` : undefined;
  const v = cssValue(raw);
  if (!v) return undefined;
  if (/^(full\s+pill|pill|full)$/i.test(v)) return "9999px";
  if (/^circle$/i.test(v)) return "50%";
  if (/var\s*\(/i.test(v)) {
    const m = String(raw).match(/(\d+(?:\.\d+)?)\s*(?:px|dp)/i);
    return m ? `${Math.round(parseFloat(m[1]))}px` : undefined;
  }
  const out = v
    .split(/\s+/)
    .map((tok) => (/^\d+(?:\.\d+)?$/.test(tok) ? `${tok}px` : tok))
    .join(" ");
  return /^[\d.]+(px|rem|em|%)?(\s+[\d.]+(px|rem|em|%)?){0,3}$/.test(out) ? out : undefined;
}

/** A recorded padding as CSS: one to four lengths. "0px 16px" keeps its zero: that is a value too. */
export function recordedPadding(raw?: string): string | undefined {
  const v = cssValue(raw)?.split(/\s+/).map((part) => (/^\d+(?:\.\d+)?$/.test(part) ? `${part}px` : part)).join(" ");
  return v && /^\d*\.?\d+(?:px|rem|em|%)(?:\s+\d*\.?\d+(?:px|rem|em|%)){0,3}$/.test(v) ? v : undefined;
}

export function recordedLength(raw?: string): string | undefined {
  const v = cssValue(raw);
  if (!v) return undefined;
  if (/^\d+(?:\.\d+)?$/.test(v)) return `${v}px`;
  return /^\d+(?:\.\d+)?(px|rem|em)$/.test(v) ? v : undefined;
}

/** Splits one shadow layer on whitespace outside parentheses in linear time; null on unbalanced brackets. */
function splitShadowTokens(layer: string): string[] | null {
  const out: string[] = [];
  let cur = "", depth = 0;
  for (const ch of layer) {
    if (ch === "(") { depth++; cur += ch; }
    else if (ch === ")") { if (--depth < 0) return null; cur += ch; }
    else if (depth === 0 && /\s/.test(ch)) { if (cur) { out.push(cur); cur = ""; } }
    else cur += ch;
  }
  if (cur) out.push(cur);
  return depth === 0 ? out : null;
}

/** True when one comma-separated box-shadow layer is valid CSS: 2–4 contiguous lengths (non-negative blur), one colour, optional `inset`. */
function isShadowLayer(layer: string): boolean {
  const tokens = splitShadowTokens(layer.trim());
  if (!tokens || tokens.length < 3) return false;
  let insets = 0, colors = 0, lengths = 0, inLengths = false, lengthsDone = false;
  for (const tok of tokens) {
    if (/^inset$/i.test(tok)) {
      if (insets++) return false;
      if (inLengths) lengthsDone = true;
    } else if (CSS_LEN_RE.test(tok)) {
      if (lengthsDone) return false;
      inLengths = true;
      lengths++;
      if (lengths === 3 && parseFloat(tok) < 0) return false;
    } else if (parseColor(tok) !== null) {
      if (colors++) return false;
      if (inLengths) lengthsDone = true;
    } else {
      return false;
    }
  }
  return lengths >= 2 && lengths <= 4 && colors === 1;
}

/** A recorded shadow as CSS when it is a plain box-shadow list (or `none`); prose stays text. */
export function cssShadow(raw?: string): string | undefined {
  if (!raw) return undefined;
  const v = raw.replace(/`/g, "").replace(/\.$/, "").trim();
  if (!v) return undefined;
  if (/^none$/i.test(v)) return "none";
  const layers = splitOutsideParens(v, ",");
  return layers.length > 0 && layers.every(isShadowLayer) ? v : undefined;
}

/** A recorded size in px (`14`, `"30px"`); other units are not converted. */
export function parsePx(v: unknown): number | undefined {
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? v : undefined;
  if (typeof v === "string") {
    const m = v.trim().match(/^(\d+(?:\.\d+)?)(?:px)?$/i);
    if (m) return parseFloat(m[1]) || undefined;
  }
  return undefined;
}

function parseWeight(v: unknown): number | undefined {
  const n = typeof v === "number" ? v : typeof v === "string" && /^\d{3}$/.test(v.trim()) ? Number(v.trim()) : NaN;
  return Number.isFinite(n) && n >= 1 && n <= 1000 ? n : undefined;
}

/**
 * Line height as recorded. A bare number above 4 is a pixel value (pixiv writes `lineHeight: 40`
 * for a 32px role); a number up to 4 is a ratio.
 */
export function lineHeightOf(v: unknown): { css: string; label: string } | undefined {
  const num = (n: number) => (n > 4 ? { css: `${n}px`, label: `${n}px` } : { css: String(n), label: String(n) });
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? num(v) : undefined;
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  if (/^\d+(?:\.\d+)?px$/i.test(s) || /^\d+(?:\.\d+)?%$/.test(s)) return { css: s, label: s };
  if (/^\d+(?:\.\d+)?$/.test(s)) return parseFloat(s) > 0 ? num(parseFloat(s)) : undefined;
  if (/^normal$/i.test(s)) return { css: "normal", label: "normal" };
  return undefined;
}

/** Letter-spacing as recorded. Applied to a specimen only when the reference gives a unit. */
export function trackingOf(v: unknown): { css?: string; label: string } | undefined {
  if (typeof v === "number") return Number.isFinite(v) && v !== 0 ? { label: String(v) } : undefined;
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  if (!s || /^normal$/i.test(s) || /^[-+]?0*\.?0+(?:px|em|rem)?$/i.test(s)) return undefined;
  return /^[-+]?\d*\.?\d+(?:px|em|rem)$/i.test(s) ? { css: s, label: s } : { label: s };
}

/* ─────────── colours ─────────── */

const STATUS_KEY =
  /(?:^|[-_])(?:success|positive|warning|caution|error|danger|negative|critical|info|informative|notice|alert|attention)(?:[-_]|$)/i;
const ON_KEY = /^on[-_]/i;
const BRAND_KEY = /^(?:primary|brand|accent)(?:[-_]|$)|(?:^|[-_])brand(?:[-_]|$)/i;
const SURFACE_KEY =
  /(?:^|[-_])(?:canvas|background|bg|backdrop|surface|elevated|layer|card|sheet|panel|foreground|fg|text|body|heading|title|label|muted|subtle|disabled|placeholder|border|hairline|divider|outline|stroke|line|separator|ink|paper|white|black|overlay|scrim|neutral|gray|grey)(?:[-_]|$)/i;
const RAMP_KEY = /^([a-z]+(?:[-_][a-z]+)*?)[-_]?(\d{1,4})$/i;
const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function groupOf(name: string): ColorGroupKey {
  if (STATUS_KEY.test(name)) return "status";
  if (ON_KEY.test(name)) return "surface";
  if (BRAND_KEY.test(name)) return "brand";
  if (SURFACE_KEY.test(name)) return "surface";
  return "other";
}

const GROUP_ORDER: readonly ColorGroupKey[] = ["brand", "surface", "status", "other"];

/**
 * Colours in the reference's own order, grouped by what their keys say. A hue with three or more
 * numbered steps ("grey50" … "grey900") is drawn as one ramp, its steps in numeric order.
 */
export function buildColorModel(colors: readonly Swatch[]): ColorModel | null {
  const valid = colors.filter((c) => c.name && HEX.test(c.hex));
  if (valid.length === 0) return null;

  const byHue = new Map<string, RampStep[]>();
  const hueOrder: string[] = [];
  for (const c of valid) {
    const m = c.name.match(RAMP_KEY);
    if (!m) continue;
    const hue = m[1].toLowerCase();
    if (!byHue.has(hue)) {
      byHue.set(hue, []);
      hueOrder.push(hue);
    }
    byHue.get(hue)!.push({ step: m[2], name: c.name, hex: c.hex });
  }
  const rampHues = new Set(hueOrder.filter((h) => byHue.get(h)!.length >= 3));
  const ramps: Ramp[] = hueOrder
    .filter((h) => rampHues.has(h))
    .map((hue) => ({ hue, steps: [...byHue.get(hue)!].sort((a, b) => Number(a.step) - Number(b.step)) }));
  const inRamp = new Set(ramps.flatMap((r) => r.steps.map((s) => s.name)));

  const grouped = new Map<ColorGroupKey, Swatch[]>();
  for (const c of valid) {
    if (inRamp.has(c.name)) continue;
    const key = groupOf(c.name);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push({ name: c.name, hex: c.hex });
  }
  const lead = leadColor(grouped.get("brand") ?? []);
  const groups = GROUP_ORDER.flatMap((key) => {
    const swatches = (grouped.get(key) ?? []).filter((s) => s !== lead);
    return swatches.length ? [{ key, swatches }] : [];
  });
  return { lead, groups, ramps };
}

/* ─────────── type scale ─────────── */

export interface RecordedTier {
  readonly key: string;
  readonly size?: unknown;
  readonly weight?: unknown;
  readonly lineHeight?: unknown;
  readonly tracking?: unknown;
  readonly use?: unknown;
  /** The recorded stack; absent when the file does not say which face it is set in. */
  readonly family?: unknown;
}

/**
 * Every recorded role with a size, largest first (ties keep the reference's order). Weight, line
 * height and tracking appear only when recorded. `specimenFor` returns a specimen only for a face
 * that is drawn here; a role without one keeps its metrics.
 */
export function buildTypeScale(
  tiers: readonly RecordedTier[],
  specimenFor: (stack: string) => Specimen | undefined,
): TypeStep[] {
  return tiers
    .flatMap((t) => {
      const size = parsePx(t.size);
      if (!size) return [];
      const weight = parseWeight(t.weight);
      const lineHeight = lineHeightOf(t.lineHeight);
      const tracking = trackingOf(t.tracking);
      const use = typeof t.use === "string" && t.use.trim() ? t.use.trim() : undefined;
      const stack = typeof t.family === "string" && t.family.trim() ? t.family : undefined;
      const specimen = stack ? specimenFor(stack) : undefined;
      return [{
        name: t.key,
        size,
        ...(weight ? { weight } : {}),
        ...(lineHeight ? { lineHeight } : {}),
        ...(tracking ? { tracking } : {}),
        ...(use ? { use } : {}),
        ...(stack ? { face: firstFamily(stack) } : {}),
        // A specimen needs a recorded weight: drawing a role at a weight it does not record would be a guess.
        ...(specimen && weight ? { specimen } : {}),
      } satisfies TypeStep];
    })
    .sort((a, b) => b.size - a.size);
}

const SAMPLE = {
  en: { text: "The quick brown fox jumps over the lazy dog", lang: "en" },
  ko: { text: "다람쥐 헌 쳇바퀴에 타고파", lang: "ko" },
} as const;

/** Sample copy matched to the face's script, so no glyph falls back to another face. The system face has every script. */
export function sampleFor(family: string, page: "en" | "ko" = "en"): { text: string; lang: string } {
  if (isSystemFace(family)) return SAMPLE[page];
  if (/\b(?:KR|Korean)\b|Pretendard|Nanum|Spoqa|SUIT|Apple SD Gothic|Malgun|Gothic A1|Asta Sans|Hahmlet|Wanted Sans/i.test(family)) {
    return SAMPLE.ko;
  }
  if (/\bJP\b|Japanese|Hiragino|Yu Gothic|Meiryo|M PLUS|Murecho|Kosugi|Sawarabi|Zen Kaku/i.test(family)) {
    return { text: "いろはにほへと ちりぬるを", lang: "ja" };
  }
  if (/\b(?:TC|HK)\b|PingFang TC|JhengHei/i.test(family)) return { text: "永和九年，歲在癸丑", lang: "zh-Hant" };
  if (/\bSC\b|PingFang SC|YaHei/i.test(family)) return { text: "永和九年，岁在癸丑", lang: "zh-Hans" };
  return SAMPLE.en;
}

/** Whether a face is known to hold the letters of a text. What it lacks the browser takes from another face, unsaid. */
export function holds(family: string, text: string): boolean {
  const { lang } = sampleFor(family, "ko");
  return /[ㄱ-ㆎ가-힣]/.test(text) ? lang === "ko" : /[ぁ-ヿ]/.test(text) ? lang === "ja" : /[一-鿿]/.test(text) ? lang !== "en" && lang !== "ko" : true;
}
/** The face, if it can set this text whole. */
export const faceFor = (face: Face | undefined, text: string): Face | undefined => (face?.needs.every((family) => holds(family, text)) ? face : undefined);

/** A control's label: the one the file quotes ("송금하기"), else a plain word. */
export const labelOf = (s: ComponentSample, word: string): string => /["'“”‘’「」]([^"'“”‘’「」]{1,18})["'“”‘’「」]/.exec(s.name)?.[1] ?? word;

/**
 * Lines to set a scale in, from the largest size to the smallest: words of this site, not of the company. A face for one
 * script gets lines in that script, so no glyph comes from another face.
 */
const LINES: Record<string, readonly string[]> = {
  en: ["Small things, clear", "Only what matters today", "Found when you need it", "You can change it at any time", "Long text stays easy to read when size and line height fit each other.", "Small text is for dates and notes."],
  ko: ["작아도 또렷하게", "오늘 볼 것만 골랐습니다", "필요할 때 바로 찾습니다", "고른 값은 언제든 바꿀 수 있습니다", "긴 글도 편하게 읽히도록 크기와 줄 사이를 함께 정합니다.", "작은 글자는 날짜와 설명에 씁니다."],
  ja: ["小さくても読める", "今日見るものだけ", "必要なときに見つかる", "設定はいつでも変えられます", "長い文章も読みやすいように、大きさと行間を合わせます。", "小さな文字は日付と説明に使います。"],
  "zh-Hant": ["字小也清楚", "只看今天需要的", "需要時馬上找到", "設定隨時可以更改", "大小與行距互相配合，長文也容易閱讀。", "小字用於日期與說明。"],
  "zh-Hans": ["字小也清楚", "只看今天需要的", "需要时马上找到", "设置随时可以更改", "大小与行距互相配合，长文也容易阅读。", "小字用于日期与说明。"],
};
export const lineFor = (lang: string, index: number): string => (LINES[lang] ?? LINES.en)[Math.min(index, 5)];
/** A few glyphs that show what a face is like, in its own script first. */
export const glyphsFor = (lang: string): string => ({ ko: "가나Aa", ja: "あアAa", "zh-Hant": "永字Aa", "zh-Hans": "永字Aa" })[lang] ?? "Aa";

/* ─────────── shape ─────────── */

const px = (css: string) => (css === "50%" ? 1e4 : parseFloat(css) * (/rem|em/.test(css) ? 16 : 1));

export function buildShape(raw: { spacing: readonly unknown[]; rounded: readonly unknown[]; shadows: readonly { name: string; value: unknown }[] }): ShapeModel {
  const spacing = [...new Set(raw.spacing.flatMap((v) => parsePx(v) ?? []))].sort((a, b) => a - b);
  // One length per corner: a shape with four different ones is a component's own.
  const corners = [...new Set(raw.rounded.flatMap((v) => (typeof v === "string" || typeof v === "number" ? recordedRadius(v) ?? [] : [])))].filter((css) => !css.includes(" ")).sort((a, b) => px(a) - px(b));
  const shadows = raw.shadows.flatMap(({ name, value }) => {
    const css = typeof value === "string" ? cssShadow(value) : undefined;
    return css && css !== "none" ? [{ name, css }] : [];
  });
  return { spacing, corners, shadows: shadows.filter((s, i) => shadows.findIndex((o) => o.css === s.css) === i) };
}

/* ─────────── components ─────────── */

const STATE_KEYS: readonly StateKey[] = ["hover", "pressed", "active", "focus", "disabled", "selected", "checked", "error"];

function withStyle(border: string): string {
  return /\b(solid|dashed|dotted|double)\b/i.test(border) ? border : border.replace(/^(\S+)/, "$1 solid");
}

/** "14px / 700", "17px / 400 Noto Sans KR", "14px/400/20px operating-system stack". */
export function parseFontShorthand(raw?: string): { size?: number; weight?: number; family?: string } {
  if (!raw) return {};
  const m = raw.replace(/`/g, "").trim().match(/^(\d+(?:\.\d+)?)px\s*\/\s*(\d{3})(?:\s*\/\s*\d+(?:\.\d+)?(?:px)?)?\s*(.*)$/i);
  if (!m) return {};
  return { size: parseFloat(m[1]), weight: Number(m[2]), ...(m[3].trim() ? { family: m[3].trim() } : {}) };
}

/* ─────────── states ─────────── */

const MAX_STATE_LEN = 300;
const COLOR = "#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})|(?:rgba?|hsla?)\\([^()]{1,64}\\)";
const POS_LEN = `(?:${NUM}px|0)`;
const OFFSET = `(?:${SNUM}px|-?0)`;
const LINE_STYLE = "solid|dashed|dotted|double";
const UNCHANGED_PROP = "(?:(?:base|computed) )?(?:bg|background(?:-color)?|fill|fg|foreground|text|label|border|shadow|outline|colours?|colors?)";
const SHADOW_HEAD = /^(?:(?:self|authored)\s+)?(?:box[- ]?shadow|shadow|ring):?\s+/i;
const OVERLAY_PLACE = "(?:layer|::before|::after behind (?:the )?label)";
const OVERLAY_VIA = "(?: via (?:::before|::after behind (?:the )?label))?";
const OVERLAY_ALPHA = `(?:(${NUM}) ?(?:->|→) ?)?(${NUM})`;

interface ClauseResult {
  readonly paint: Paint;
  readonly overlay?: boolean;
  readonly unchanged?: readonly (keyof Paint)[];
}

const okColor = (c: string, allowTransparent = false) => {
  const p = parseColor(c);
  return p && (allowTransparent || p.opaqueCss !== "transparent") ? c : null;
};

/** Maps a property word in an unchanged note to the Paint key(s) it claims stay put. */
function unchangedKeysOf(phrase: string): (keyof Paint)[] {
  const keys: (keyof Paint)[] = [];
  if (/(?<!-)\bcolou?rs?\b/i.test(phrase)) keys.push("fill", "text", "border");
  if (/\b(?:bg|background(?:-color)?|fill)\b/i.test(phrase)) keys.push("fill");
  if (/\b(?:fg|foreground|text|label)\b/i.test(phrase)) keys.push("text");
  if (/\bborder\b/i.test(phrase)) keys.push("border");
  if (/\bshadow\b/i.test(phrase)) keys.push("shadow");
  if (/\boutline\b/i.test(phrase)) keys.push("outline");
  return keys;
}

/** Replaces the colour of a control's recorded border, keeping its width and style; null when none is recorded. */
function recolorBorder(color: string, rest: Paint): ClauseResult | null {
  if (!okColor(color, true)) return null;
  const head = rest.border?.match(/^(\S+\s+(?:solid|dashed|dotted|double))\b/i)?.[1];
  return head ? { paint: { border: `${head} ${color}` } } : null;
}

/**
 * An overlay laid over the resolved fill as an opaque `color-mix()`.
 * Effective strength is the overlay colour's alpha times its opacity; gradient or translucent bases stay unread.
 */
function mixOverlay(color: string, opacity: number, baseFill: string | undefined): ClauseResult | null {
  if (!baseFill || /gradient/i.test(baseFill)) return null;
  const under = parseColor(baseFill);
  if (!under || under.alpha < 1) return null;
  const top = parseColor(color, true);
  if (!top || top.opaqueCss === "transparent") return null;
  const eff = top.alpha * opacity;
  if (!Number.isFinite(eff) || eff <= 0 || eff > 1) return null;
  const pct = Math.round(eff * 1000) / 10;
  return pct > 0 ? { paint: { fill: `color-mix(in srgb, ${top.opaqueCss} ${pct}%, ${under.opaqueCss})` }, overlay: true } : null;
}

function parseOverlayRange(color: string, fromRaw: string | undefined, toRaw: string, baseFill: string | undefined): ClauseResult | null {
  if (fromRaw !== undefined) {
    const a0 = Number(fromRaw);
    if (!Number.isFinite(a0) || a0 < 0 || a0 > 1) return null;
  }
  const a1 = Number(toRaw);
  if (!Number.isFinite(a1) || a1 <= 0 || a1 > 1) return null;
  return mixOverlay(color, a1, baseFill);
}

/** Splits `value` on any single-character separator in `seps` outside parentheses. */
function splitOutsideParens(value: string, seps: string): string[] {
  const out: string[] = [];
  let depth = 0, from = 0;
  for (let i = 0; i <= value.length; i++) {
    const ch = value[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (i === value.length || (depth === 0 && seps.includes(ch))) {
      out.push(value.slice(from, i).trim());
      from = i + 1;
    }
  }
  return out;
}

/** Splits on a single `->` or `→` in linear time; null when absent or repeated. */
function splitArrow(s: string): [string, string] | null {
  const a = s.indexOf("->"), b = s.indexOf("→");
  const idx = a < 0 ? b : b < 0 ? a : Math.min(a, b);
  if (idx < 0) return null;
  const after = s.slice(idx + (s[idx] === "→" ? 1 : 2));
  if (after.includes("->") || after.includes("→")) return null;
  const left = s.slice(0, idx).trim(), right = after.trim();
  return left && right ? [left, right] : null;
}

/** The layers of a shadow, and those that are a plain ring (no offset, no blur). */
const layersOf = (shadow: string) => splitOutsideParens(shadow.replaceAll(";", " "), ",");
const isRing = (layer: string) => /^0(?:px)? 0(?:px)? 0(?:px)? (?:\d+(?:\.\d+)?|\.\d+)px$/.test(layer.replace(new RegExp(COLOR, "gi"), "").replace(/\s+/g, " ").trim());

function ringShadow(raw: string, rest: Paint): ClauseResult | null {
  const css = cssShadow(raw);
  if (!css || css === "none") return null;
  const kept = layersOf(rest.shadow ?? "").filter((layer) => layer && !isRing(layer));
  return { paint: { shadow: [css, ...kept].join(", ") } };
}

/** Validates a CSS transform function (strict arity, px-or-0 units, movement <= 12px, scale in [0.8, 1.2]). */
function parseTransform(expr: string, namedProp: boolean): string | null {
  if (/^none$/i.test(expr)) return namedProp ? "none" : null;
  const m = /^(translate|translateX|translateY|scale|scaleX|scaleY|matrix)\(([^()]+)\)$/i.exec(expr);
  if (!m) return null;
  const fn = m[1].toLowerCase(), args = m[2].split(",").map((a) => a.trim());
  const inMove = (a: string) => PX_LEN_RE.test(a) && Math.abs(parseFloat(a)) <= 12;
  const inScale = (a: string) => SNUM_RE.test(a) && Number(a) >= 0.8 && Number(a) <= 1.2;
  if (fn === "translatex" || fn === "translatey") return args.length === 1 && inMove(args[0]) ? expr : null;
  if (fn === "translate") return (args.length === 1 || args.length === 2) && args.every(inMove) ? expr : null;
  if (fn === "scalex" || fn === "scaley") return args.length === 1 && inScale(args[0]) ? expr : null;
  if (fn === "scale") return (args.length === 1 || args.length === 2) && args.every(inScale) ? expr : null;
  if (fn === "matrix" && args.length === 6 && args.every((a) => SNUM_RE.test(a))) {
    const [a, b, c, d, e, f] = args.map(Number);
    return b === 0 && c === 0 && a >= 0.8 && a <= 1.2 && d >= 0.8 && d <= 1.2 && Math.abs(e) <= 12 && Math.abs(f) <= 12 ? expr : null;
  }
  return null;
}

const normOffset = (raw: string) => (raw === "0" || raw === "-0" ? "0px" : raw);
const normLen = (raw: string) => (raw === "0" ? "0px" : raw);

const CLAUSES: readonly [RegExp, (m: RegExpMatchArray, rest: Paint, baseFill: string | undefined) => ClauseResult | null][] = [
  // Unchanged / adds nothing to see (only when the words explicitly say so).
  [new RegExp(`^(?:the )?(${UNCHANGED_PROP}(?: and ${UNCHANGED_PROP})*) (?:stays|remains) (?:(?:${POS_LEN} (?:${LINE_STYLE}) )?(${COLOR}|transparent))$`, "i"), (m) => (okColor(m[2], true) ? { paint: {}, unchanged: unchangedKeysOf(m[1]) } : null)],
  [new RegExp(`^(?:the )?(?:rest )?(${UNCHANGED_PROP}(?:(?:, | and )${UNCHANGED_PROP})*) (?:unchanged|retained)$`, "i"), (m) => ({ paint: {}, unchanged: unchangedKeysOf(m[1]) })],
  [/^no (?:additional|further)(?: measured)? change (?:from|versus) hover$/i, () => ({ paint: {} })],
  [new RegExp(`^(?:outline:? (?:(${COLOR}) )?auto(?: ${POS_LEN})?|(?:outline )?browser default (?:focus )?ring(?: \\(outline(?:-style)? auto\\))?)$`, "i"), (m) => (!m[1] || okColor(m[1]) ? { paint: {} } : null)],
  // Fill and text.
  [new RegExp(`^(?:(?:bg|background(?:-color)?):? (${COLOR}|transparent)|(${COLOR}|transparent) (?:bg|background))$`, "i"), (m) => { const c = okColor(m[1] ?? m[2], true); return c ? { paint: { fill: c } } : null; }],
  [new RegExp(`^(?:(?:fg|foreground|color|text|label):? (${COLOR})|(${COLOR}) (?:fg|foreground|text|label))$`, "i"), (m) => { const c = okColor(m[1] ?? m[2]); return c ? { paint: { text: c } } : null; }],
  [new RegExp(`^(?:(bg|background)|(fg|foreground|text|label)) and border (${COLOR})$`, "i"), (m, rest) => {
    const c = okColor(m[3]), border = c ? recolorBorder(c, rest) : null;
    return border ? { paint: { ...(m[1] ? { fill: c! } : { text: c! }), ...border.paint } } : null;
  }],
  // Border (full width+colour, colour-only when resting border is known, or none).
  [new RegExp(`^(?:border:? (${POS_LEN}) (?:(${LINE_STYLE}) )?(${COLOR}|transparent)|(${POS_LEN}) (${LINE_STYLE}) (${COLOR}|transparent) border)$`, "i"), (m) => {
    const c = okColor(m[3] ?? m[6], true);
    return c ? { paint: { border: `${normLen(m[1] ?? m[4])} ${m[2] ?? m[5] ?? "solid"} ${c}` } } : null;
  }],
  [new RegExp(`^(?:border(?:-color)?:? (${COLOR}|transparent)|(${COLOR}|transparent) border)$`, "i"), (m, rest) => recolorBorder(m[1] ?? m[2], rest)],
  [/^border:? none$/i, () => ({ paint: { border: "none" } })],
  // Shadow and ring.
  [/^ring:? (.+)$/i, (m, rest) => ringShadow(m[1], rest)],
  [/^(?:authored )?(?:box[- ]?shadow|shadow):? (.+)$/i, (m) => { const css = cssShadow(m[1]); return css ? { paint: { shadow: css } } : null; }],
  [/^(inset .+)$/i, (m) => { const css = cssShadow(m[1]); return css ? { paint: { shadow: css } } : null; }],
  // Overlays laid over the resolved opaque fill (never bare `::after` or "over the full box").
  [new RegExp(`^overlay (?:${OVERLAY_PLACE} )?(${COLOR}|black|white) (?:at |opacity )${OVERLAY_ALPHA}${OVERLAY_VIA}$`, "i"), (m, _r, base) => parseOverlayRange(m[1], m[2], m[3], base)],
  [new RegExp(`^(?:(black|white) )?(?:::before|::after behind (?:the )?label) overlay (?:\\((${COLOR}|black|white)\\) )?(?:at )?opacity ${OVERLAY_ALPHA}$`, "i"), (m, _r, base) => (m[1] || m[2] ? parseOverlayRange(m[1] ?? m[2], m[3], m[4], base) : null)],
  [new RegExp(`^(?:(?:black|white|::before|::after behind (?:the )?label) )?overlay (?:(?:::before|::after behind (?:the )?label) )?(${COLOR})${OVERLAY_VIA}$`, "i"), (m, _r, base) => mixOverlay(m[1], 1, base)],
  // Outline and offset.
  [new RegExp(`^(outline:? |authored )?(${POS_LEN}) (${LINE_STYLE}) (${COLOR})( outline)?(?: (?:at|with) (${OFFSET}) offset| off(?:set)? (${OFFSET}))?$`, "i"), (m) => {
    const hasHead = Boolean(m[1] && /^outline/i.test(m[1])), hasTail = Boolean(m[5]);
    if (hasHead === hasTail) return null;
    const c = okColor(m[4]), off = m[6] ?? m[7];
    return c ? { paint: { outline: `${normLen(m[2])} ${m[3]} ${c}`, ...(off ? { outlineOffset: normOffset(off) } : {}) } } : null;
  }],
  [new RegExp(`^outline:? (${COLOR}) (${LINE_STYLE}) (${POS_LEN})(?: off(?:set)? (${OFFSET}))?$`, "i"), (m) => {
    const c = okColor(m[1]);
    return c ? { paint: { outline: `${normLen(m[3])} ${m[2]} ${c}`, ...(m[4] ? { outlineOffset: normOffset(m[4]) } : {}) } } : null;
  }],
  [/^outline:? none$/i, () => ({ paint: { outline: "none" } })],
  [new RegExp(`^(?:(?:outline-)?offset:? (${OFFSET})|(${OFFSET}) offset)$`, "i"), (m) => ({ paint: { outlineOffset: normOffset(m[1] ?? m[2]) } })],
  // Opacity, underline and transform of the control itself.
  [new RegExp(`^opacity:? (${NUM})$`, "i"), (m) => { const n = Number(m[1]); return Number.isFinite(n) && n >= 0 && n <= 1 ? { paint: { opacity: n } } : null; }],
  [new RegExp(`^(?:((?:computed )?(?:text-decoration|deco):? ))?(?:underline(?: (solid|dashed|dotted|double|wavy))?(?: (${COLOR}))?|(none))$`, "i"), (m) => {
    if (m[4]) return m[1] ? { paint: { underline: "none" } } : null;
    if (m[3] && !okColor(m[3])) return null;
    return { paint: { underline: ["underline", m[2], m[3]].filter(Boolean).join(" ") } };
  }],
  // The whole control lighter or darker; "scale 0.97" is scale(0.97) as scripts/fill writes it.
  [new RegExp(`^filter:? brightness\\((${NUM})\\)$`, "i"), (m) => (Number(m[1]) >= 0.5 && Number(m[1]) <= 1.5 ? { paint: { filter: `brightness(${m[1]})` } } : null)],
  [new RegExp(`^scale (${NUM})$`, "i"), (m) => { const tf = parseTransform(`scale(${m[1]})`, false); return tf ? { paint: { transform: tf } } : null; }],
  [/^(transform:? )?(.+)$/i, (m) => { const tf = parseTransform(m[2], Boolean(m[1])); return tf ? { paint: { transform: tf } } : null; }],
];

interface NoteInfo {
  readonly unchanged: readonly (keyof Paint)[];
  readonly needs?: "ring" | "fill";
}

/**
 * Whole-note allowlist for bracketed remarks: anything outside this list stays unread.
 * Returns the Paint keys the note asserts are unchanged (to reject contradictions), or null if the note is not harmless.
 */
function allowlistedNote(inside: string, opts: { allowLabel: boolean; allowSelf: boolean; allowSameAsHover: boolean }): NoteInfo | null {
  if (/^(?::hover \+ :active|:active|measured \d{4}-\d{2}-\d{2}|Tab #\d+)$/i.test(inside)) return { unchanged: [] };
  if (/^same as hover$/i.test(inside)) return opts.allowSameAsHover ? { unchanged: [] } : null;
  if (/^self(?:, label)?$/i.test(inside)) return opts.allowSelf ? { unchanged: [] } : null;
  if (/^label$/i.test(inside)) return opts.allowLabel ? { unchanged: [] } : null;
  const unch = new RegExp(`^(${UNCHANGED_PROP}(?:(?:, | and )${UNCHANGED_PROP})*) (?:unchanged|retained)$`, "i").exec(inside);
  if (unch) return { unchanged: unchangedKeysOf(unch[1]) };
  if (/^authored ring$/i.test(inside)) return { unchanged: [], needs: "ring" };
  if (/^authored ring, no outline$/i.test(inside)) return { unchanged: ["outline"], needs: "ring" };
  if (/^background tint only, no ring or outline$/i.test(inside)) return { unchanged: ["outline", "shadow"], needs: "fill" };
  if (/^(?:capture \d+(?:, (?:disabled at rest|aria-selected true))?|class active|settled probe frame(?: after a \d+ms transition)?|instant|(?:\d+(?:\.\d+)?|\.\d+)s ease|mouse-down focuses the field)$/i.test(inside)) return { unchanged: [] };
  return null;
}

const MEASURED_TAIL = /^(.+) [—–-] measured \d{4}-\d{2}-\d{2}$/i;
const TEXT_CLAUSE = /^(?:self )?(?:fg|foreground|color|text|label|deco|text-decoration|underline)\b/i;

/** Strips allowlisted trailing qualifiers from the right in linear time, returning any claimed-unchanged Paint keys. */
function stripTrailingNotes(raw: string, opts: { allowLabel: boolean; allowSelf: boolean; allowSameAsHover: boolean }): { text: string; unchanged: (keyof Paint)[]; needs: ("ring" | "fill")[] } {
  let v = raw.trim();
  const unchanged: (keyof Paint)[] = [];
  const needs: ("ring" | "fill")[] = [];
  for (;;) {
    const prev = v;
    if (v.endsWith(".") && !v.endsWith("..")) v = v.slice(0, -1).trim();
    if (v.toLowerCase().endsWith(" on :focus-visible")) v = v.slice(0, -" on :focus-visible".length).trim();
    if (v.length > 20 && /measured \d{4}-\d{2}-\d{2}$/i.test(v.slice(-20))) {
      const m = MEASURED_TAIL.exec(v);
      if (m) v = m[1].trim();
    }
    if (v.endsWith(")")) {
      const open = v.lastIndexOf("(");
      if (open > 0 && v[open - 1] === " ") {
        const before = v.slice(0, open).trim();
        const inside = v.slice(open + 1, -1).trim();
        const ok = before ? allowlistedNote(inside, { ...opts, allowSelf: opts.allowSelf && !isColorLiteral(before) }) : null;
        if (ok !== null) {
          unchanged.push(...ok.unchanged);
          if (ok.needs) needs.push(ok.needs);
          v = before;
        }
      }
    }
    if (v === prev) return { text: v, unchanged, needs };
  }
}

const CONJ_SPLIT = new RegExp(
  `(?<=(?:${COLOR}|transparent|px|(?:${COLOR}) (?:bg|background|fg|foreground|text|label|border))) (?:with|and) (?=(?:${COLOR}|\\d|bg\\b|background|fg\\b|foreground|text\\b|label\\b|border|outline|box[- ]?shadow|shadow|ring|inset|underline|transform|translate|scale|matrix|opacity))`,
  "gi",
);

/** Splits at `;`, `,`, and ` + ` outside brackets, keeping comma-separated shadow layers inside their shadow clause. */
function clausesOf(value: string): string[] {
  // "bg #f3f4f5 fg #d1d3d8 border #b1b8be" is separate clauses too.
  const spaced = value.replace(/(?<=#[0-9a-f]{3,8}|\)) (?=(?:fg|text|border):? (?:#|rgba?|hsla?))/gi, ", ");
  const pieces: { sep: string; text: string }[] = [];
  let depth = 0, from = 0, sep = "";
  for (let i = 0; i <= spaced.length; i++) {
    const ch = spaced[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (i === spaced.length || (depth === 0 && (ch === ";" || ch === ","))) {
      pieces.push({ sep, text: spaced.slice(from, i).trim() });
      sep = ch ?? "";
      from = i + 1;
    } else if (depth === 0 && spaced.slice(i, i + 3) === " + ") {
      pieces.push({ sep, text: spaced.slice(from, i).trim() });
      sep = "+";
      from = i + 3;
      i += 2;
    }
  }
  // Commas inside a shadow list do not separate clauses.
  const merged: string[] = [];
  for (const { sep: s, text } of pieces) {
    const prev = merged.at(-1);
    const arrowLayer = prev && !prev.includes("->") && !prev.includes("→") ? splitArrow(text) : null;
    const continuesShadow = s === "," && prev && SHADOW_HEAD.test(prev) && (
      isShadowLayer(text) || (arrowLayer !== null && isShadowLayer(arrowLayer[0]) && (/^none$/i.test(arrowLayer[1]) || isShadowLayer(arrowLayer[1])))
    );
    if (continuesShadow) merged[merged.length - 1] = `${prev}, ${text}`;
    else merged.push(text);
  }
  return merged.flatMap((part) => (part ? part.split(CONJ_SPLIT).map((c) => c.trim()) : []));
}

const TRANSITION_HEAD =
  /^(?:self )?(bg|background(?:-color)?|fg|foreground|color|text|label|border(?:-color)?|box[- ]?shadow|shadow|outline|deco|text-decoration|transform|opacity):? (.+)$/i;

function matchClause(clause: string, rest: Paint, baseFill: string | undefined): ClauseResult | null {
  for (const [re, make] of CLAUSES) {
    const m = clause.match(re);
    if (m) return make(m, rest, baseFill);
  }
  return null;
}

/** Parses one clause, validating both ends of any `before -> after` arrow against that property's own grammar. */
function parseClause(rawClause: string, rest: Paint, baseFill: string | undefined, allowSameAsHover: boolean): (ClauseResult & { needs?: readonly ("ring" | "fill")[] }) | null {
  const { text: stripped, unchanged, needs } = stripTrailingNotes(rawClause, { allowLabel: TEXT_CLAUSE.test(rawClause), allowSelf: true, allowSameAsHover });
  let res: ClauseResult | null = null;
  if (!/^(?:overlay|(?:::before|::after|(?:black|white) ::))/i.test(stripped) && (stripped.includes("->") || stripped.includes("→"))) {
    const head = TRANSITION_HEAD.exec(stripped);
    const ends = head ? splitArrow(head[2]) : null;
    if (!head || !ends) return null;
    const before = matchClause(`${head[1]}: ${ends[0]}`, rest, baseFill);
    const after = matchClause(`${head[1]}: ${ends[1]}`, rest, baseFill);
    if (!before || !after) return null;
    res = after;
  } else {
    res = matchClause(stripped.replace(/^self /i, ""), rest, baseFill);
  }
  if (!res) return null;
  return {
    ...res,
    ...(unchanged.length ? { unchanged: [...(res.unchanged ?? []), ...unchanged] } : {}),
    ...(needs.length ? { needs } : {}),
  };
}

/**
 * A recorded state as CSS, or null. The whole value has to read as one of a closed list: a colour, or clauses such as
 * `bg #f3f4f5`, `overlay #ffffff at 0.08 via ::before`, `outline 2px solid #06c`, `ring 0 0 0 2px #fff`. One clause that
 * does not, and nothing is drawn: a description is never half read. A bare colour is the fill of a filled control; on
 * focus, or on a control with no fill, it could be a ring, a border or the label, so it is not drawn there.
 */
export function paintOf(key: StateKey, recorded: string, rest: Paint): Paint | null {
  if (recorded.length > MAX_STATE_LEN) return null;
  const cleaned = recorded.replace(/[`'"]/g, "").replace(/\s+/g, " ").trim();
  const allowSameAsHover = key !== "hover";
  const { text: value, unchanged: topUnchanged, needs: topNeeds } = stripTrailingNotes(cleaned, { allowLabel: false, allowSelf: true, allowSameAsHover });
  if (!value) return null;
  const hasGradientRest = /gradient/i.test(rest.fill ?? "");
  const filled = Boolean(rest.fill) && rest.fill !== "transparent";
  if (isColorLiteral(value)) {
    if (key === "focus" || !filled || hasGradientRest || topUnchanged.includes("fill") || topNeeds.includes("ring")) return null;
    return { fill: value };
  }
  let paint: Paint = {};
  const written = new Set<keyof Paint>();
  const unchanged = new Set<keyof Paint>(topUnchanged);
  const needs = new Set<"ring" | "fill">(topNeeds);
  let directFill = false, overlayUsed = false;
  for (const rawClause of clausesOf(value)) {
    const res = parseClause(rawClause, rest, paint.fill ?? rest.fill, allowSameAsHover);
    if (!res) return null;
    if (res.unchanged) for (const k of res.unchanged) unchanged.add(k);
    if (res.needs) for (const n of res.needs) needs.add(n);
    if (res.overlay) {
      // One overlay is allowed over rest or over a preceding fill; a second overlay is rejected.
      if (overlayUsed) return null;
      overlayUsed = true;
      written.add("fill");
      paint = { ...paint, ...res.paint };
      continue;
    }
    for (const k of Object.keys(res.paint) as (keyof Paint)[]) {
      if (written.has(k)) return null;
      written.add(k);
      if (k === "fill") directFill = true;
    }
    paint = { ...paint, ...res.paint };
  }
  if (hasGradientRest && paint.fill !== undefined) return null;
  if (needs.has("ring") && paint.outline === undefined && paint.shadow === undefined) return null;
  if (needs.has("fill") && paint.fill === undefined) return null;
  for (const k of unchanged) if (k === "fill" ? directFill : written.has(k)) return null;
  // A focus with both an outward spread-only shadow ring and an outline without a recorded offset has unknown stacking order.
  if (key === "focus" && paint.outline && paint.outline !== "none" && paint.outlineOffset === undefined && paint.shadow && layersOf(paint.shadow).some(isRing)) return null;
  return Object.keys(paint).length ? paint : null;
}

/** Composites `color` over `under` RGB channels; null when the colour cannot be evaluated (e.g. a gradient). */
export function compositeOver(color: string | undefined, under: readonly [number, number, number]): readonly [number, number, number] | null {
  if (!color || color === "transparent") return under;
  const mix = /^color-mix\(in srgb, (.+) ([\d.]+)%, (.+)\)$/.exec(color);
  if (mix) {
    const top = compositeOver(mix[1], under), base = compositeOver(mix[3], under), a = Number(mix[2]) / 100;
    return top && base ? [top[0] * a + base[0] * (1 - a), top[1] * a + base[1] * (1 - a), top[2] * a + base[2] * (1 - a)] : null;
  }
  const p = parseColor(color);
  if (!p) return null;
  return [
    p.rgb[0] * p.alpha + under[0] * (1 - p.alpha),
    p.rgb[1] * p.alpha + under[1] * (1 - p.alpha),
    p.rgb[2] * p.alpha + under[2] * (1 - p.alpha),
  ];
}

const IDENTITY_MATRIX = /^matrix\(\s*1\s*,\s*0\s*,\s*0\s*,\s*1\s*,\s*0\s*,\s*0\s*\)$/i;

/** False when a state would look the same as rest on the control's real fill and plate ground. */
function showsChange(paint: Paint, rest: Paint, ground: readonly [number, number, number]): boolean {
  const same = (k: keyof Paint): boolean => {
    const a = paint[k], b = rest[k];
    if (a === b) return true;
    if ((k === "shadow" || k === "outline" || k === "transform" || k === "underline") && a === "none" && !b) return true;
    if (k === "opacity" && a === 1 && b === undefined) return true;
    if (k === "filter" && a === "brightness(1)" && !b) return true;
    if (k === "transform" && typeof a === "string" && IDENTITY_MATRIX.test(a) && !b) return true;
    return false;
  };
  const changed = (Object.keys(paint) as (keyof Paint)[]).filter((k) => !same(k));
  if (changed.length !== 1 || (changed[0] !== "fill" && changed[0] !== "text")) return changed.length > 0;
  const backdrop = changed[0] === "text" ? compositeOver(rest.fill, ground) : ground;
  if (!backdrop) return true;
  const a = compositeOver(paint[changed[0]], backdrop), b = compositeOver(rest[changed[0]], backdrop);
  return !a || !b || a.some((c, i) => Math.abs(c - b[i]) >= 6);
}

/** True when the control's own record names a gradient fill (excluding phrases about a gradient hero/section behind it). */
const SURROUNDING_GRADIENT = /\b(?:on|over|in) (?:the )?(?:[\w-]+ ){0,2}gradient(?: (?:section|band|hero|background|surface|banner))?\b/gi;
function hasGradientFill(v: ComponentVariant): boolean {
  if (/gradient/i.test(v.bg ?? "")) return true;
  const use = (v.use ?? "").replace(/\s+/g, " ").replace(SURROUNDING_GRADIENT, "");
  return /gradient/i.test(use);
}

const NON_SELF_ACTION = /\b(?:rotate|rotates|spin|spins|flip|flips|slide|slides|shift|shifts|swap|swaps|animate|animates)\b/i;
const NON_SELF_PART = /\b(?:arrow|icon|chevron|image|svg|child|descendant)\b/i;

/** True when the component's `states` record explicitly names a child/arrow/icon motion for `key`. */
function hasNonSelfStateChange(v: ComponentVariant, key: StateKey): boolean {
  const summary = v.extras.states;
  if (!summary) return false;
  const keyRe = key === "pressed" || key === "active" ? /\b(?:pressed|active)\b/i : new RegExp(`\\b${key}\\b`, "i");
  return summary.split(";").some((part) => keyRe.test(part) && NON_SELF_ACTION.test(part) && NON_SELF_PART.test(part));
}

const UNMEASURED_PRESS = /^(?:unmeasured|not\s+measured|n\/a|—|-)(?:\s*\([^()]*\))?$/i;

/** Whole-record press values that explicitly defer to the control's hover paint. */
const SAME_AS_HOVER_PRESS =
  /^(?:(?:the )?same(?: (?:values|measured (?:appearance|changes)))? as hover(?:(?: with the pointer down)?(?:; no (?:additional|further)(?: measured)? change(?: (?:from|versus) hover)?)?)?|no (?:additional|further)(?: measured)? change (?:from|versus) hover)(?: \(probe\))?\.?$/i;

const PROSE_PRESS_WORD = /\b(?:pressed|active)\b/i;
const PROSE_FILL_VERB = /\b(?:deepen|deepens|darken|darkens|lighten|lightens|fill|fills|background(?:-color)?|bg)\b/i;
const PROSE_NON_FILL = /\b(?:border|label|text|shadow|ring|outline|stays|remains|no fill)\b/i;

/** True when the component's prose describes a fill colour for press that its `pressed`/`active` value omits. */
function hasProseOnlyPressFill(v: ComponentVariant, rest: Paint, paint: Paint): boolean {
  if (paint.fill !== undefined || !rest.fill || rest.fill === "transparent") return false;
  const note = [v.use, v.extras.states].filter(Boolean).join("; ");
  if (!note) return false;
  return note.split(/[.;]/).some((part) => {
    if (!PROSE_PRESS_WORD.test(part) || !PROSE_FILL_VERB.test(part) || PROSE_NON_FILL.test(part)) return false;
    const color = firstColor(part);
    return Boolean(color) && color !== paint.text && color !== rest.fill;
  });
}

const recordedStates = (v: ComponentVariant): [StateKey, string][] => {
  const bag: Record<string, string | undefined> = { ...v.extras, hover: v.hover, active: v.active, focus: v.focus, disabled: v.disabled };
  return STATE_KEYS.flatMap((key) => (bag[key] ? [[key, bag[key]]] : []));
};

function statesOf(v: ComponentVariant, rest: Paint, ground: readonly [number, number, number]): DrawnState[] {
  const gradient = hasGradientFill(v);
  const out: DrawnState[] = [];
  for (const [key, recorded] of recordedStates(v)) {
    if (hasNonSelfStateChange(v, key)) continue;
    let paint = paintOf(key, recorded, rest);
    if (!paint && (key === "pressed" || key === "active") && SAME_AS_HOVER_PRESS.test(recorded.replace(/[`'"]/g, "").replace(/\s+/g, " ").trim())) {
      const hover = out.find((s) => s.key === "hover");
      if (hover) paint = hover.paint;
    }
    if (!paint || (gradient && paint.fill !== undefined)) continue;
    if ((key === "pressed" || key === "active") && hasProseOnlyPressFill(v, rest, paint)) continue;
    if (showsChange(paint, rest, ground)) out.push({ key, paint });
  }
  return out;
}

/* ─────────── drawing one component ─────────── */

/** An outline counts only when it has a width ("0px #d4dee9" draws nothing) and is plain CSS. */
function recordedLine(raw?: string): string | undefined {
  const line = cssValue(raw);
  return line && /^(?:\d*\.?\d+px|thin|medium|thick)(?:\s+(?:solid|dashed|dotted|double))?(?:\s+(?:[a-z]+\([^()]*\)|\S+))?$/i.test(line) && !/^0*\.?0+px/.test(line) ? line : undefined;
}

/** A variant is drawn only from its own recorded values: a radius, plus a fill or an outline to see. */
export function sampleOf(
  type: ComponentType,
  v: ComponentVariant,
  familyFor: (family: string | undefined) => Face | undefined,
): ComponentSample | null {
  const radius = recordedRadius(v.radius);
  if (!radius) return null;
  const fill = restingFill(v.bg);
  const text = firstColor(v.fg);
  const border = recordedLine(v.border);
  const recordedShadow = cssShadow(v.shadow);
  const shadow = recordedShadow === "none" ? undefined : recordedShadow;
  // A clear fill draws nothing: such a control is shown only when its outline is recorded.
  const solid = fill && fill !== "transparent" ? fill : undefined;
  if ((type === "button" || type === "badge" || type === "tab") && !(solid ? text : border && text)) return null;
  if (type === "input" && !solid && !border) return null;
  if (type === "card" && !solid && !border && !shadow) return null;
  const font = parseFontShorthand(v.font);
  const family = familyFor(font.family);
  const borderCss = border ? withStyle(border) : undefined;
  const rest: Paint = { ...(fill ? { fill } : {}), ...(text ? { text } : {}), ...(borderCss ? { border: borderCss } : {}), ...(shadow ? { shadow } : {}) };
  const ground = groundRgb({ fill, text, borderCss, shadow });
  const states = statesOf(v, rest, ground);
  const pressRaw = v.extras.pressed ?? v.active;
  const pressRecorded = Boolean(pressRaw?.trim()) && !UNMEASURED_PRESS.test(pressRaw!.trim());
  const press: PressState = states.some((s) => s.key === "pressed" || s.key === "active")
    ? "read"
    : pressRecorded
      ? "unread"
      : "unrecorded";
  return {
    type,
    name: v.name,
    ...(v.use?.trim() ? { use: v.use.trim() } : {}),
    ...(fill ? { fill } : {}),
    ...(text ? { text } : {}),
    ...(border ? { border, borderCss } : {}),
    radius,
    ...(recordedLength(v.height) ? { height: recordedLength(v.height) } : {}),
    ...(recordedPadding(v.padding) ? { padding: recordedPadding(v.padding) } : {}),
    ...(shadow ? { shadow } : {}),
    ...(v.font?.trim() ? { font: v.font.replace(/`/g, "").trim() } : {}),
    ...(font.size ? { fontSize: font.size } : {}),
    ...(font.weight ? { fontWeight: font.weight } : {}),
    ...(family ? { family } : {}),
    states,
    press,
  };
}

/** The files list as buttons, too, what a page is moved through with (its menu, links in the text, arrows, icons without a label) and one that is switched off. */
const NOT_ONE_TO_TELL = /(?:^|-)(?:nav|menu|link|tab|icon|arrow|carousel|slider?|pager|scroll|toggle|trigger|close|disabled)(?:-|$)/i;
const ANY_COLOR = /^(?:#[0-9a-f]{3,8}|(?:rgb|hsl|lab|lch|oklab|oklch)a?\([^()]+\))$/i;

/** What to say of a button that sampleOf() cannot draw, or that has no size; null when it lacks nothing or there is too little to say. */
export function toldOf(v: ComponentVariant): ToldButton | null {
  // "lab(0 0 0 / 0.88)" is one value, and "#fff / #000" is not.
  const colour = (raw?: string) => [raw?.replace(/`/g, "").trim(), cssValue(raw)].find((value) => value && ANY_COLOR.test(value));
  // Where a gradient lies over a clear background, the background recorded is not the one a visitor sees.
  const clear = /^transparent$/i.test(cssValue(v.bg) ?? ""), fill = clear ? (/gradient/i.test(v.use ?? "") ? undefined : "transparent") : cssGradient(v.bg) ?? colour(v.bg), text = colour(v.fg), radius = recordedRadius(v.radius);
  const height = recordedLength(v.height), padding = recordedPadding(v.padding), [top, right = top, , left = right] = padding?.split(" ").map(parseFloat) ?? [0];
  const readable = (value?: string) => value === "transparent" || /gradient/i.test(value ?? "") || isColorLiteral(value);
  if (readable(fill) && readable(text) && radius && (height || padding)) return null;
  // Something of its own to see: a background, round corners, or room at both sides. Without them, it is a word on the page.
  if (NOT_ONE_TO_TELL.test(v.name) || !((fill && !clear) || parseFloat(radius ?? "") > 0 || (left > 0 && right > 0))) return null;
  const states = recordedStates(v).flatMap(([key, recorded]) => {
    if (hasNonSelfStateChange(v, key)) return [];
    const value = recorded.replace(/[`'"]/g, "").trim(), paint = isColorLiteral(value) ? value : paintOf(key, value, {});
    return paint && paint !== fill && (typeof paint === "string" || (!/color-mix/.test(paint.fill ?? "") && showsChange(paint, {}, [255, 255, 255]))) ? [{ key, paint }] : [];
  });
  const border = recordedLine(v.border) ?? colour(v.border);
  const told = { ...(fill ? { fill } : {}), ...(text ? { text } : {}), ...(border ? { border } : {}), ...(radius ? { radius } : {}), ...(height ? { height } : {}), ...(padding ? { padding } : {}) };
  return Object.keys(told).length + states.length > 2 ? { name: v.name, ...told, states } : null;
}

/** Entries in the order of `keys` (the reference's authoring order); unlisted entries keep their place after them. */
export function inAuthorOrder<T>(entries: readonly [string, T][], keys: readonly string[]): [string, T][] {
  const rank = new Map(keys.map((k, i) => [k, i]));
  return entries
    .map((e, i) => ({ e, r: rank.get(e[0]) ?? keys.length + i }))
    .sort((a, b) => a.r - b.r)
    .map(({ e }) => e);
}
