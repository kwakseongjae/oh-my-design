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
  readonly underline?: string;
}

export interface DrawnState {
  readonly key: StateKey;
  readonly paint: Paint;
}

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

const COLOR_LITERAL =
  /^(?:#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|rgba?\(\s*[\d.\s,%/]+\)|hsla?\(\s*[\d.\s,%/deg]+\)|transparent)$/i;

/** True only when the whole value is one colour literal ("#0090f0", "rgba(0,0,0,0.08)"). */
export function isColorLiteral(raw?: string): boolean {
  if (!raw) return false;
  return COLOR_LITERAL.test(raw.replace(/[`'"]/g, "").trim());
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

/** True when one comma-separated box-shadow layer is plain CSS (2–4 lengths, optional `inset`, optional colour). */
function isShadowLayer(layer: string): boolean {
  const rest = layer.replace(/#[0-9a-f]{3,8}\b/gi, " ").replace(/(?:rgba?|hsla?)\([^)]*\)/gi, " ");
  const tokens = rest.trim().split(/\s+/).filter(Boolean);
  let lengths = 0;
  for (const tok of tokens) {
    if (/^(?:inset|transparent)$/i.test(tok)) continue;
    if (/^-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em)?$/i.test(tok)) { lengths++; continue; }
    return false;
  }
  return lengths >= 2 && lengths <= 4;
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

const COLOR = "#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})|(?:rgba?|hsla?)\\([\\d.\\s,%/]+\\)";
const RGBA = "rgba?\\(\\s*([\\d.]+)[\\s,]+([\\d.]+)[\\s,]+([\\d.]+)[\\s,/]+([\\d.]+)(%?)\\s*\\)";
const LENGTH = "-?\\d*\\.?\\d+px";
const OFFSET = `${LENGTH}|0`;
const LINE_STYLE = "solid|dashed|dotted|double";
const UNCHANGED_PROP = "(?:(?:base|computed) )?(?:bg|background(?:-color)?|fill|fg|foreground|text|label|border|colours?|colors?)";
const SHADOW_HEAD = /^(?:(?:self|authored)\s+)?(?:box[- ]?shadow|shadow|ring):?\s+/i;

const namedColor = (c: string) => (/^black$/i.test(c) ? "#000000" : /^white$/i.test(c) ? "#ffffff" : c);

/** Replaces the colour of a control's recorded border, keeping its width and style; null when none is recorded. */
function recolorBorder(color: string, rest: Paint): Paint | null {
  const head = rest.border?.match(/^(\S+\s+(?:solid|dashed|dotted|double))\b/i)?.[1];
  return head ? { border: `${head} ${color}` } : null;
}

/** A colour laid over the resting fill as `color-mix()`; null on a gradient, where CSS cannot mix. */
function mixOverlay(color: string, alpha: number, rest: Paint): Paint | null {
  if (/gradient/.test(rest.fill ?? "")) return null;
  const pct = Math.round(alpha * 1000) / 10;
  return { fill: `color-mix(in srgb, ${namedColor(color)} ${pct}%, ${rest.fill ?? "transparent"})` };
}

/** A translucent `rgba(...)` laid over the resting fill; null when opaque or over a gradient. */
function mixRgbaOverlay(m: RegExpMatchArray, rest: Paint): Paint | null {
  const a = Number(m[4]) / (m[5] ? 100 : 1);
  if (!Number.isFinite(a) || a <= 0 || a > 1) return null;
  return mixOverlay(`rgb(${m[1]}, ${m[2]}, ${m[3]})`, a, rest);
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

/** The layers of a shadow, and those that are a plain ring (no offset, no blur). */
const layersOf = (shadow: string) => splitOutsideParens(shadow.replaceAll(";", " "), ",");
const isRing = (layer: string) => /^0(?:px)? 0(?:px)? 0(?:px)? \d*\.?\d+px$/.test(layer.replace(new RegExp(COLOR, "gi"), "").replace(/\s+/g, " ").trim());

function ringShadow(raw: string, rest: Paint): Paint | null {
  const css = cssShadow(raw);
  if (!css || css === "none") return null;
  const kept = layersOf(rest.shadow ?? "").filter((layer) => layer && !isRing(layer));
  return { shadow: [css, ...kept].join(", ") };
}

const normOffset = (raw: string) => (raw === "0" ? "0px" : raw);

const CLAUSES: readonly [RegExp, (m: RegExpMatchArray, rest: Paint) => Paint | null][] = [
  // Unchanged / adds nothing to see (only when the words explicitly say so).
  [new RegExp(`^(?:the )?${UNCHANGED_PROP}(?: and ${UNCHANGED_PROP})* (?:stays|remains) (?:(?:${LENGTH} (?:${LINE_STYLE}) )?(?:${COLOR}|transparent))$`, "i"), () => ({})],
  [new RegExp(`^(?:the )?(?:rest )?${UNCHANGED_PROP}(?:(?:, | and )${UNCHANGED_PROP})* (?:unchanged|retained)$`, "i"), () => ({})],
  [/^no (?:additional|further)(?: measured)? change (?:from|versus) hover$/i, () => ({})],
  [new RegExp(`^(?:outline:? (?:(?:${COLOR}) )?auto(?: ${LENGTH})?|(?:outline )?browser default (?:focus )?ring(?: \\(outline(?:-style)? auto\\))?)$`, "i"), () => ({})],
  // Fill and text.
  [new RegExp(`^(?:bg|background(?:-color)?):? (${COLOR}|transparent)$`, "i"), (m) => ({ fill: m[1] })],
  [new RegExp(`^(${COLOR}|transparent) (?:bg|background)$`, "i"), (m) => ({ fill: m[1] })],
  [new RegExp(`^(?:fg|foreground|color|text|label):? (${COLOR})$`, "i"), (m) => ({ text: m[1] })],
  [new RegExp(`^(${COLOR}) (?:fg|foreground|text|label)$`, "i"), (m) => ({ text: m[1] })],
  [new RegExp(`^(?:(bg|background)|(fg|foreground|text|label)) and border (${COLOR})$`, "i"), (m, rest) => {
    const border = recolorBorder(m[3], rest);
    return border ? { ...(m[1] ? { fill: m[3] } : { text: m[3] }), ...border } : null;
  }],
  // Border (full width+colour, colour-only when resting border is known, or none).
  [new RegExp(`^border:? (${LENGTH}) (?:(${LINE_STYLE}) )?(${COLOR}|transparent)$`, "i"), (m) => ({ border: `${m[1]} ${m[2] ?? "solid"} ${m[3]}` })],
  [new RegExp(`^(${LENGTH}) (${LINE_STYLE}) (${COLOR}|transparent) border$`, "i"), (m) => ({ border: `${m[1]} ${m[2]} ${m[3]}` })],
  [new RegExp(`^(?:border(?:-color)?:? (${COLOR}|transparent)|(${COLOR}|transparent) border)$`, "i"), (m, rest) => recolorBorder(m[1] ?? m[2], rest)],
  [/^border:? none$/i, () => ({ border: "none" })],
  // Shadow and ring.
  [/^ring:? (.+)$/i, (m, rest) => ringShadow(m[1], rest)],
  [/^(?:authored )?(?:box[- ]?shadow|shadow):? (.+)$/i, (m) => { const css = cssShadow(m[1]); return css ? { shadow: css } : null; }],
  [/^(inset .+)$/i, (m) => { const css = cssShadow(m[1]); return css ? { shadow: css } : null; }],
  // Overlays laid over the fill.
  [new RegExp(`^overlay (?:(?:layer|::(?:before|after)) )?(${COLOR}|black|white) (?:at |opacity )(?:(?:0?\\.\\d+|1|0)\\s*(?:->|→)\\s*)?(0?\\.\\d+|1)(?: via ::(?:before|after))?$`, "i"), (m, rest) => mixOverlay(m[1], Number(m[2]), rest)],
  [new RegExp(`^(?:(black|white) )?::(?:before|after) overlay (?:\\((${COLOR}|black|white)\\) )?(?:at )?opacity (?:(?:0?\\.\\d+|1|0)\\s*(?:->|→)\\s*)?(0?\\.\\d+|1)$`, "i"), (m, rest) => (m[1] || m[2] ? mixOverlay(m[1] ?? m[2], Number(m[3]), rest) : null)],
  [new RegExp(`^(?:(?:black|white|::(?:before|after)) )?overlay (?:(?:::(?:before|after)) )?${RGBA}(?: via ::(?:before|after)| over the full box)?$`, "i"), (m, rest) => mixRgbaOverlay(m, rest)],
  // Outline and offset.
  [new RegExp(`^outline:? (${LENGTH}) (${LINE_STYLE}) (${COLOR})(?: (?:at|with) (${OFFSET}) offset| off(?:set)? (${OFFSET}))?$`, "i"), (m) => ({ outline: `${m[1]} ${m[2]} ${m[3]}`, ...(m[4] || m[5] ? { outlineOffset: normOffset(m[4] ?? m[5]) } : {}) })],
  [new RegExp(`^outline:? (${COLOR}) (${LINE_STYLE}) (${LENGTH})(?: off(?:set)? (${OFFSET}))?$`, "i"), (m) => ({ outline: `${m[3]} ${m[2]} ${m[1]}`, ...(m[4] ? { outlineOffset: normOffset(m[4]) } : {}) })],
  [new RegExp(`^(?:authored )?(${LENGTH}) (${LINE_STYLE}) (${COLOR}) outline(?: (?:at|with) (${OFFSET}) offset| off(?:set)? (${OFFSET}))?$`, "i"), (m) => ({ outline: `${m[1]} ${m[2]} ${m[3]}`, ...(m[4] || m[5] ? { outlineOffset: normOffset(m[4] ?? m[5]) } : {}) })],
  [/^outline:? none$/i, () => ({ outline: "none" })],
  [new RegExp(`^(?:(?:outline-)?offset:? (${OFFSET})|(${OFFSET}) offset)$`, "i"), (m) => ({ outlineOffset: normOffset(m[1] ?? m[2]) })],
  // Opacity, underline and transform of the control itself.
  [/^opacity:? (0?\.\d+|1)$/i, (m) => ({ opacity: Number(m[1]) })],
  [new RegExp(`^(?:(?:computed )?(?:text-decoration|deco):? )?underline(?: (solid|dashed|dotted|double|wavy))?(?: (${COLOR}))?$`, "i"), (m) => ({ underline: ["underline", m[1], m[2]].filter(Boolean).join(" ") })],
  [/^(?:transform:? )?(none|translate[XY]?\(\s*-?\d*\.?\d+(?:px|%)(?:\s*,\s*-?\d*\.?\d+(?:px|%))?\s*\)|scale[XY]?\(\s*\d*\.?\d+(?:\s*,\s*\d*\.?\d+)?\s*\)|matrix\(\s*-?\d*\.?\d+(?:\s*,\s*-?\d*\.?\d+){5}\s*\))$/i, (m) => ({ transform: m[1] })],
];

/** Remarks that name another element, a side, or an extra change must never be stripped as harmless notes. */
const NON_SELF_REMARK =
  /\+\d+\s+nested-layer|wrapper|parent|ancestor|descendant|child|arrow|icon|image|sprite|label\s+span|\bspan\b|bottom|top|left|right|side|edge|title\s+link|::(?:before|after)|->|→|\bwhile\b|\bwhen\b/i;
const CSS_IN_REMARK = /\b(?:bg|background|fg|foreground|color|border|shadow|outline|opacity|transform|scale|translate|matrix)\b/i;
const HARMLESS_CSS_REMARK = /\b(?:unchanged|stays|remains|no outline|no ring|not the browser ring|authored|same as)\b/i;

function isHarmlessRemark(inside: string): boolean {
  if (NON_SELF_REMARK.test(inside)) return false;
  return !CSS_IN_REMARK.test(inside) || HARMLESS_CSS_REMARK.test(inside);
}

/** Removes trailing qualifier notes (`on :focus-visible`, `— measured YYYY-MM-DD`, harmless bracketed remarks). */
function stripTrailingRemarks(raw: string): string {
  let v = raw.replace(/[`'"]/g, "").trim();
  for (;;) {
    const prev = v;
    v = v.replace(/(?<!\.)\.$/, "").trim();
    v = v.replace(/\s+on :focus-visible$/i, "").trim();
    v = v.replace(/\s+[—–-]\s*measured \d{4}-\d{2}-\d{2}$/i, "").trim();
    const paren = /\s+\(([^()]+)\)$/.exec(v);
    if (paren && isHarmlessRemark(paren[1])) v = v.slice(0, paren.index).trim();
    if (v === prev) return v;
  }
}

const CONJ_SPLIT = new RegExp(
  `(?<=(?:${COLOR}|transparent|px|(?:${COLOR})\\s+(?:bg|background|fg|foreground|text|label|border)))\\s+(?:with|and)\\s+(?=(?:${COLOR}|\\d|bg\\b|background|fg\\b|foreground|text\\b|label\\b|border|outline|box[- ]?shadow|shadow|ring|inset|underline|transform|translate|scale|matrix|opacity))`,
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
    const arrowLayer = prev && !/->|→/.test(prev) && /^(.+?)\s*(?:->|→)\s*(.+)$/.exec(text);
    const continuesShadow = s === "," && prev && SHADOW_HEAD.test(prev) && (
      isShadowLayer(text) || (arrowLayer && isShadowLayer(arrowLayer[1]) && (/^none$/i.test(arrowLayer[2]) || isShadowLayer(arrowLayer[2])))
    );
    if (continuesShadow) merged[merged.length - 1] = `${prev}, ${text}`;
    else merged.push(text);
  }
  return merged.flatMap((part) => (part ? part.split(CONJ_SPLIT).map((c) => c.trim()) : []));
}

const BEFORE_WORDS = /^(?:none|transparent|solid|dashed|dotted|double|inset|underline|off|matrix|translate[xy]?|scale[xy]?|px|rem|em)$/i;
const TRANSITION_CLAUSE =
  /^(?:self\s+)?(bg|background(?:-color)?|fg|foreground|color|text|label|border(?:-color)?|box[- ]?shadow|shadow|outline|deco|text-decoration|transform|opacity):?\s+(.+?)\s*(?:->|→)\s*(.+)$/i;

/** Rewrites `self prop: before -> after` to `prop: after` when `before` is a plain CSS value; drops harmless bracket notes. */
function unwrapClause(clause: string): string {
  let c = clause.replace(/\s+\((?:self,\s*)?label\)$/i, "").trim();
  const paren = /\s+\(([^()]+)\)$/.exec(c);
  if (paren && isHarmlessRemark(paren[1])) c = c.slice(0, paren.index).trim();
  const tr = !/^overlay\b/i.test(c) ? TRANSITION_CLAUSE.exec(c) : null;
  if (tr) {
    const [, prop, before, after] = tr;
    if (!/->|→/.test(before) && !/->|→/.test(after)) {
      const words = before.replace(new RegExp(COLOR, "gi"), " ").match(/[a-z]+/gi) ?? [];
      if (words.every((w) => BEFORE_WORDS.test(w))) return `${prop}: ${after.trim()}`;
    }
  }
  return c.replace(/^self\s+/i, "");
}

/**
 * A recorded state as CSS, or null. The whole value has to read as one of a closed list: a colour, or clauses such as
 * `bg #f3f4f5`, `overlay #ffffff at 0.08 via ::before`, `outline 2px solid #06c`, `ring 0 0 0 2px #fff`. One clause that
 * does not, and nothing is drawn: a description is never half read. A bare colour is the fill of a filled control; on
 * focus, or on a control with no fill, it could be a ring, a border or the label, so it is not drawn there.
 */
export function paintOf(key: StateKey, recorded: string, rest: Paint): Paint | null {
  const value = stripTrailingRemarks(recorded);
  if (!value) return null;
  const filled = Boolean(rest.fill) && rest.fill !== "transparent";
  if (isColorLiteral(value)) return key === "focus" || !filled ? null : { fill: value };
  let paint: Paint = {};
  for (const rawClause of clausesOf(value)) {
    const clause = unwrapClause(rawClause);
    let delta: Paint | null | undefined;
    for (const [re, make] of CLAUSES) {
      const m = clause.match(re);
      if (m) { delta = make(m, rest); break; }
    }
    if (!delta) return null;
    paint = { ...paint, ...delta };
  }
  return Object.keys(paint).length ? paint : null;
}

/** A colour over white as 0-255 channels; the two forms paintOf() writes. */
function onWhite(color: string | undefined): readonly number[] | null {
  if (!color || color === "transparent") return [255, 255, 255];
  const mix = /^color-mix\(in srgb, (.+) ([\d.]+)%, (.+)\)$/.exec(color);
  if (mix) {
    const top = onWhite(mix[1]), under = onWhite(mix[3]), a = Number(mix[2]) / 100;
    return top && under ? top.map((c, i) => c * a + under[i] * (1 - a)) : null;
  }
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)?.[1];
  if (hex) return (hex.length === 3 ? [...hex].map((d) => d + d) : hex.match(/../g)!).map((h) => parseInt(h, 16));
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+)(%?))?\s*\)$/i.exec(color);
  if (!rgb) return null;
  const alpha = rgb[4] === undefined ? 1 : Number(rgb[4]) / (rgb[5] ? 100 : 1);
  return [rgb[1], rgb[2], rgb[3]].map((c) => Number(c) * alpha + 255 * (1 - alpha));
}

const IDENTITY_MATRIX = /^matrix\(\s*1\s*,\s*0\s*,\s*0\s*,\s*1\s*,\s*0\s*,\s*0\s*\)$/i;

/** False when a state would look the same as rest on the page: a picture of no change says nothing. */
function showsChange(paint: Paint, rest: Paint): boolean {
  const same = (k: keyof Paint): boolean => {
    const a = paint[k], b = rest[k];
    if (a === b) return true;
    if ((k === "shadow" || k === "outline" || k === "transform" || k === "underline") && a === "none" && !b) return true;
    if (k === "opacity" && a === 1 && b === undefined) return true;
    if (k === "transform" && typeof a === "string" && IDENTITY_MATRIX.test(a) && !b) return true;
    return false;
  };
  const changed = (Object.keys(paint) as (keyof Paint)[]).filter((k) => !same(k));
  if (changed.length !== 1 || (changed[0] !== "fill" && changed[0] !== "text")) return changed.length > 0;
  const a = onWhite(paint[changed[0]]), b = onWhite(rest[changed[0]]);
  return !a || !b || a.some((c, i) => Math.abs(c - b[i]) >= 6);
}

const recordedStates = (v: ComponentVariant): [StateKey, string][] => {
  const bag: Record<string, string | undefined> = { ...v.extras, hover: v.hover, active: v.active, focus: v.focus, disabled: v.disabled };
  return STATE_KEYS.flatMap((key) => (bag[key] ? [[key, bag[key]]] : []));
};

function statesOf(v: ComponentVariant, rest: Paint): DrawnState[] {
  return recordedStates(v).flatMap(([key, recorded]) => {
    const paint = paintOf(key, recorded, rest);
    return paint && showsChange(paint, rest) ? [{ key, paint }] : [];
  });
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
  return {
    type,
    name: v.name,
    ...(v.use?.trim() ? { use: v.use.trim() } : {}),
    ...(fill ? { fill } : {}),
    ...(text ? { text } : {}),
    ...(border ? { border, borderCss: withStyle(border) } : {}),
    radius,
    ...(recordedLength(v.height) ? { height: recordedLength(v.height) } : {}),
    ...(recordedPadding(v.padding) ? { padding: recordedPadding(v.padding) } : {}),
    ...(shadow ? { shadow } : {}),
    ...(v.font?.trim() ? { font: v.font.replace(/`/g, "").trim() } : {}),
    ...(font.size ? { fontSize: font.size } : {}),
    ...(font.weight ? { fontWeight: font.weight } : {}),
    ...(family ? { family } : {}),
    states: statesOf(v, { ...(fill ? { fill } : {}), ...(text ? { text } : {}), ...(border ? { border: withStyle(border) } : {}), ...(shadow ? { shadow } : {}) }),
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
  const readable = (value?: string) => value === "transparent" || /gradient/.test(value ?? "") || isColorLiteral(value);
  if (readable(fill) && readable(text) && radius && (height || padding)) return null;
  // Something of its own to see: a background, round corners, or room at both sides. Without them, it is a word on the page.
  if (NOT_ONE_TO_TELL.test(v.name) || !((fill && !clear) || parseFloat(radius ?? "") > 0 || (left > 0 && right > 0))) return null;
  const states = recordedStates(v).flatMap(([key, recorded]) => {
    const value = recorded.replace(/[`'"]/g, "").trim(), paint = isColorLiteral(value) ? value : paintOf(key, value, {});
    return paint && paint !== fill && (typeof paint === "string" || (!/color-mix/.test(paint.fill ?? "") && showsChange(paint, {}))) ? [{ key, paint }] : [];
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
