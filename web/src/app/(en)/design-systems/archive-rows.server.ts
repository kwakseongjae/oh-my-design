/**
 * What the site says of a reference beside its file, read on the server: a small logo (the screens gallery), its name, one
 * sentence, its region and its colours. The list of brands is lib/brand-list.server.ts, whose cards take their pictures
 * from lib/logo-picture.server.ts.
 *
 * Logos are genuine or absent (owner rule, round 11 #16):
 *   1. the official SVG in data/brand-logos.json (every variant cites its source);
 *   2. else the brand's own icon in data/brand-icons.json (2026-11-04): the file its
 *      homepage itself declares (link rel=icon / apple-touch-icon, its web app manifest,
 *      or /apple-touch-icon.png and /favicon.ico on that origin), stored under
 *      public/logos/icons/ by scripts/harvest-brand-icons.mjs. Each record cites
 *      page_url, source_url and host; an SVG or a raster of at least 64px, near-square,
 *      visible on the white tile, checked by eye on a contact sheet;
 *   3. else the registry logo, only when it is the brand's own favicon
 *      (`type: "favicon"`, an absolute URL) and the 2026-10-20 probe found a real image;
 *   4. else nothing: logoFor returns null. A card then shows the oh-my-design mark as a
 *      muted stand-in (BrandLogo `fallback`, owner 2026-11-04); the item hero stays text only.
 * Never Simple Icons (`type: "simpleicons"` is community-redrawn), never a GitHub org
 * avatar (`type: "github"`: nothing records that the org is the brand's own), never a
 * favicon service or a platform's default icon as a stored file, never a keycap glyph or
 * an initial. A record whose guideline forbids gallery or decorated use
 * (`risk_tier: "high"`: LINE, Cybozu, Loglass, Google) shows no logo at all, as landing-a/caps.ts
 * already refuses it; its favicon and icon are the same protected mark, so neither is shown.
 * A product whose mark falls under such a company's guideline (lib/brand-logos.ts: kintone) is
 * treated the same.
 */

import { REGISTRY, REGISTRY_BY_ID, type RefEntry } from "@/data/registry.generated";
import { asksFirst, ICON_BY_ID, ICON_RECORDS, leadOf, LOGO_BY_ID, LOGO_RECORDS, type LogoRecord } from "@/lib/brand-logos";
import { CJK_RE } from "@/lib/landing-a/resolve";
import { leadColor } from "@/lib/lead-color";
import { loadDetail } from "@/lib/references/detail-loader.server";

/* ─────────── logos ─────────── */

export interface ArchiveLogo {
  /** Same-origin `/brand-svg/…` or `/logos/icons/…` path, or the registry's favicon URL. */
  src: string;
  /** `icon`: the brand's own declared icon (rule 2); drawn like a favicon, on the square tile. */
  kind: "svg" | "icon" | "favicon";
  /** White artwork published for dark grounds (`dark_bg`): shown on an ink tile, as delivered. */
  dark?: boolean;
}

export { ICON_RECORDS };

/**
 * Registry favicons that are not a usable brand image, from a probe of all 396
 * favicon URLs on 2026-10-20: Google's favicon proxy answered 404 with its 16×16
 * globe (which a browser renders without firing onError), or the brand's icon was
 * under 32px. The client also hides any raster under 32px it receives, for drift.
 */
const FAVICON_UNUSABLE = new Set([
  "autopedia", "banksalad", "cashapp", "china-airlines", "ecosia", "evaair", "jal", "kakaopage",
  "megabox", "melon", "poya", "sainsburys", "serendie", "soomgo", "taishinbank", "thsr",
  "trenbe", "wconcept", "wired", "yogiyo",
]);

function svgLogo(rec: LogoRecord): ArchiveLogo | null {
  // A symbol reads at card size and does not repeat the name printed beside it; a company's guide may ask for another.
  const order = [leadOf(rec), rec.default_variant, ...Object.keys(rec.variants)]
    .filter((v, i, all): v is string => !!v && !!rec.variants[v] && all.indexOf(v) === i)
    .filter((v) => !!rec.variants[v].source && !!rec.variants[v].license);
  const pick = order.find((v) => !rec.variants[v].dark_bg) ?? order[0];
  if (!pick) return null;
  const v = rec.variants[pick];
  return { src: "/" + v.ref, kind: "svg", ...(v.dark_bg ? { dark: true } : {}) };
}

/** The logo for a reference, or null (text only). */
export function logoFor(id: string): ArchiveLogo | null {
  const rec = LOGO_BY_ID.get(id);
  if (asksFirst(id)) return null;
  if (rec) {
    const svg = svgLogo(rec);
    if (svg) return svg;
  }
  return squareLogo(id);
}

/** Rules 2 and 3: the brand's own icon, else its own favicon, or null. */
function squareLogo(id: string): ArchiveLogo | null {
  const icon = ICON_BY_ID.get(id);
  if (icon) return { src: "/" + icon.file, kind: "icon" };
  const entry = REGISTRY_BY_ID[id];
  if (!entry || entry.logo.type !== "favicon") return null;
  if (!/^https:\/\//.test(entry.logo.slug) || FAVICON_UNUSABLE.has(id)) return null;
  return { src: entry.logo.slug, kind: "favicon" };
}

/**
 * The logo for a small square tile set beside the printed name (the /screens gallery's cards): logoFor's choice when
 * it is the collection's symbol or a square icon, else the brand's own icon or favicon (rules 2 and 3), else nothing.
 * A wordmark is left out there: at 28px it is unreadable, and it repeats the name printed next to it.
 */
export function markFor(id: string): ArchiveLogo | null {
  const logo = logoFor(id);
  if (!logo || logo.kind !== "svg") return logo;
  const symbol = LOGO_BY_ID.get(id)?.variants.symbol;
  if (symbol && logo.src === "/" + symbol.ref) return logo;
  return squareLogo(id);
}

/** Which bucket a reference's logo falls in — the coverage line in reports and tests. */
export function logoCoverage(): { svg: number; icon: number; favicon: number; none: number } {
  const out = { svg: 0, icon: 0, favicon: 0, none: 0 };
  for (const r of REGISTRY) {
    const l = logoFor(r.id);
    if (!l) out.none++;
    else out[l.kind]++;
  }
  return out;
}

/** Logo file paths the collection points at (tests check each exists under public/). */
export function logoFilePaths(): string[] {
  return LOGO_RECORDS.flatMap((r) => Object.values(r.variants).map((v) => v.ref));
}

/* ─────────── regions, names, summaries ─────────── */

export type ArchiveRegion = "KR" | "JP" | "TW" | "CN" | "other";

/** The region filter (owner decision 1, 2026-10-20): registry country = parent HQ. */
export function archiveRegion(country: string): ArchiveRegion {
  return country === "KR" || country === "JP" || country === "TW" || country === "CN" ? country : "other";
}

const CC_LANG: Record<string, string> = { KR: "ko", JP: "ja", TW: "zh-Hant", CN: "zh-Hans" };
const HANGUL = /[가-힣]/g;
const KANA = /[぀-ヿ]/g;
const HAN = /[㐀-鿿]/g;
const LATIN = /[A-Za-z]/g;

/** `lang` for a CJK name, from the brand's country; Latin names are English. */
export function nameLang(name: string, country: string): string {
  return CJK_RE.test(name) ? (CC_LANG[country] ?? "en") : "en";
}

/** Dominant script of a sentence → a `lang` value (krds writes its summary in Korean). */
export function textLang(s: string, country: string): string {
  const n = (re: RegExp) => s.match(re)?.length ?? 0;
  const latin = n(LATIN);
  if (n(HANGUL) > latin) return "ko";
  if (n(KANA) > latin / 2 && n(KANA) > 0) return "ja";
  if (n(HAN) > latin) return country === "CN" ? "zh-Hans" : country === "JP" ? "ja" : "zh-Hant";
  return "en";
}

function stripMd(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** The first sentence of the reference's own opening paragraph (the item page's lead), or "". */
export function firstSentence(mood: string): string {
  let flat = stripMd(mood);
  if (!flat) return "";
  // Ten references open on the brand's own quoted tagline ("Spend smarter with
  // Spendesk."). The sentence that says what the company is comes after it.
  const tagline = /^["“][^"”]{1,320}["”]\s+(?=[A-Z0-9぀-鿿가-힣])/.exec(flat);
  if (tagline && flat.length - tagline[0].length > 20) flat = flat.slice(tagline[0].length);
  const cjkStop = flat.search(/[。！？]/);
  const end = /[.!?]["'”’)]?\s+(?=\S)/g;
  for (let m = end.exec(flat); m; m = end.exec(flat)) {
    if (cjkStop >= 0 && cjkStop < m.index) break;
    const head = flat.slice(0, m.index + m[0].trimEnd().length);
    if (/[a-z]/.test(flat[m.index + m[0].length] ?? "") || ABBREVIATION.test(head)) continue;
    return head.trim();
  }
  return cjkStop >= 0 ? flat.slice(0, cjkStop + 1).trim() : flat;
}

/** "Corp." / "Inc." / "e.g." / "U.S." end a word, not a sentence. */
const ABBREVIATION = /(?:\b(?:Corp|Inc|Co|Ltd|Mr|Mrs|Ms|Dr|St|Jr|Sr|vs|etc|e\.g|i\.e|approx|Bros|Dept|Intl|Mt)|\b[A-Za-z])\.$/;

let SUMMARIES: Map<string, string> | null = null;

/**
 * One-line summary per reference: the first sentence the canonical DESIGN.md
 * opens with. Read once per server process (≈0.6s for all 521 on a laptop) — the
 * archive revalidates hourly, and the canonical files are traced into the route.
 */
export function summaryOf(id: string): string {
  if (!SUMMARIES) {
    SUMMARIES = new Map();
    for (const r of REGISTRY) SUMMARIES.set(r.id, firstSentence(loadDetail(r.id)?.mood ?? ""));
  }
  return SUMMARIES.get(id) ?? "";
}

/* ─────────── palette ─────────── */

const HEX6 = /^#[0-9a-f]{6}$/i;

function hsl(hex: string): { h: number; s: number; l: number; c: number } {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), c = max - min, l = (max + min) / 2;
  let h = 0;
  if (c) h = max === r ? ((g - b) / c) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return { h: (h * 60 + 360) % 360, s: c ? c / (1 - Math.abs(2 * l - 1)) : 0, l, c };
}

/**
 * The card swatches (owner, 2026-11-02: cards too plain): only the reference's
 * own colour tokens, never a derived or invented value, and none from a file whose
 * values were written from prose: its page shows none either. The main colour first,
 * then the most chromatic tokens whose hue differs from those already picked,
 * then the darkest and lightest neutrals if room is left. At most five.
 */
export function paletteOf(r: Pick<RefEntry, "tokens">): string[] {
  if (r.tokens?.source === "prose-derived") return [];
  const recorded = Object.entries(r.tokens?.colors ?? {}).flatMap(([name, value]) => (typeof value === "string" && HEX6.test(value) ? [{ name, hex: value.toLowerCase() }] : []));
  const all = recorded.map((c) => c.hex)
    .filter((v, i, list) => list.indexOf(v) === i);
  const picked: string[] = [];
  const near = (a: string, b: string) => {
    const x = hsl(a), y = hsl(b);
    const dh = Math.min(Math.abs(x.h - y.h), 360 - Math.abs(x.h - y.h));
    return dh < 20 && Math.abs(x.l - y.l) < 0.15;
  };
  const lead = leadColor(recorded);
  if (lead) picked.push(lead.hex);
  for (const v of [...all].sort((a, b) => hsl(b).c - hsl(a).c)) {
    if (picked.length >= 5) break;
    if (hsl(v).c < 0.12 || picked.includes(v) || picked.some((p) => hsl(p).c >= 0.12 && near(p, v))) continue;
    picked.push(v);
  }
  const neutrals = all.filter((v) => hsl(v).c < 0.12 && !picked.includes(v)).sort((a, b) => hsl(a).l - hsl(b).l);
  for (const v of [neutrals[0], neutrals[neutrals.length - 1]]) {
    if (picked.length < 5 && v && !picked.includes(v)) picked.push(v);
  }
  return picked;
}

/* ─────────── names ─────────── */

/** The English page's brand name — the same function as the item page's title and h1. */
export function enName(r: RefEntry): string {
  return r.name || r.displayName || r.id.replace(/\.(app|ai)$/, "").replace(/^./, (c) => c.toUpperCase());
}
