/**
 * Everything the brand page shows, for one reference and one language, built on the server from the canonical file.
 * The view (components/brand-page) only lays it out: a part that is null here has no section there.
 */
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { domainLabel, ARCHIVE_COPY } from "@/components/brand-a/copy/r11-archive";
import type { BrandCardData } from "@/components/kit/brand-card";
import type { PageLocale } from "@/components/kit/paths";
import { buttonValues, mainButtonsOf } from "@/lib/brief/brief";
import type { Surface } from "@/lib/brief/main-button";
import { guidelineOf, ICON_BY_ID, LOGO_BY_ID, refusedBy } from "@/lib/brand-logos";
import { brandCard } from "@/lib/brand-card.server";
import { bestTextOn } from "@/lib/contrast";
import { getDesignSystem, getRelatedReferences } from "@/lib/design-systems";
import { NO_COUNTS, type Popularity } from "@/lib/popularity";
import { catalogPathFor } from "@/lib/i18n/ko-detail";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { logoPicture, shapeOf, variantPicture, type LogoPicture } from "@/lib/logo-picture.server";
import { briefOf, sectionsOf } from "@/lib/mcp/catalog";
import type { LoadedDetail } from "@/lib/references/detail-loader.server";
import { stillOn, type ScreenCard } from "@/lib/screens/model";
import { screensOf } from "@/lib/screens/source.server";
import { parseV3 } from "../../../scripts/lib/design-md-v3.mjs";
import { isSystemFace, type ColorModel, type ComponentSample, type FontFace, type Swatch, type TypeStep } from "./recorded";
import { editionOf, recordedOf } from "./recorded.server";
import { colourLabel } from "./colour-words";
import { agentMessage, colourLine, isRound, sourceLine, type ButtonWords } from "./words";

const SITE = "https://oh-my-design.kr";
type Data = Record<string, unknown>;
const map = (value: unknown): Data => (value && typeof value === "object" && !Array.isArray(value) ? (value as Data) : {});

/* ─────────── model ─────────── */

/** `label`: the key in plain words, or null when it has none; the page then shows the value alone. */
export interface StripColor { name: string; label: string | null; hex: string; on: string; lead: boolean }
export type FactKind = "lead" | "height" | "radius" | "face" | "heading" | "colors" | "sizes" | "components" | "screens";
export interface Fact { kind: FactKind; value: string; /** Where the button stands, when the file has two main ones. */ place?: string }
/** `download`: the file type, for a file whose licence and terms are on record (brand-logos.json); a site's icon has neither. */
export interface LogoCard { key: string; picture: LogoPicture; download: "SVG" | null; onDark: boolean }
export type LogoSection =
  /** `by`: the company whose guideline it is (kintone's is Cybozu's). */
  | { refused: true; by: string; guideline: string | null }
  /** `from`: the site a file was taken from; for an icon, the page that names it, not the server that sends it. */
  | { refused: false; from: string; icon: boolean; cards: LogoCard[] };
export type PartKind = "main" | "secondary" | "danger" | "button" | "input" | "badge" | "tab";
export interface Part { kind: PartKind; sample: ComponentSample }
export interface ScreenShot { key: string; title: string; src: string; masked: boolean }
export interface ScreensSection { count: number; wide: ScreenShot | null; phones: ScreenShot[]; shot: string | null; signedOut: boolean; masked: boolean; published: boolean }
export interface TypeRow extends TypeStep { /** Share of the largest size, for the bar of a role whose face does not load. */ share: number }
export interface TypeSection { rows: TypeRow[]; faces: FontFace[]; more: number }

export interface BrandPageModel {
  id: string;
  locale: PageLocale;
  name: string;
  /** Archive, kind, brand: the visible trail and the BreadcrumbList are this one list. */
  crumbs: { label: string; href: string }[];
  picture: LogoPicture | null;
  color: string | null;
  line: string | null;
  strip: StripColor[];
  facts: Fact[];
  source: string | null;
  official: string | null;
  message: string;
  logos: LogoSection | null;
  parts: { shown: Part[]; total: number } | null;
  screens: ScreensSection | null;
  type: TypeSection | null;
  stylesheets: readonly string[];
  /** Size of the file in KB, as the page says it. */
  kb: number;
  near: BrandCardData[];
}

/* ─────────── colours ─────────── */

const STRIP = 10;
const GROUND = /^(?:canvas|background)$/i, TEXT = /^(?:foreground|ink|text|text-primary)$/i;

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

/** Up to three parts that show most of a look: the main button, one unlike it, a field; then whatever else is drawable. */
export function partsOf(components: readonly ComponentSample[], mainIds: readonly string[]): Part[] {
  const kindOf = (s: ComponentSample): PartKind | null =>
    s.type === "button" ? (mainIds.includes(s.name) ? "main" : DANGER.test(s.name) ? "danger" : SECONDARY.test(s.name) ? "secondary" : "button")
      : s.type === "input" || s.type === "badge" || s.type === "tab" ? s.type : null;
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
      if (next && out.length < 3) return void out.push(next);
    }
  };
  take("main", "button");
  take("secondary", "button", "danger");
  take("input");
  while (out.length < 3) {
    const before = out.length;
    take("danger", "button", "secondary", "main", "badge", "tab", "input");
    if (out.length === before) break;
  }
  return out;
}

/* ─────────── type ─────────── */

const BODY = /^(?:body|base)(?:[-_ ]?(?:1|m|md|medium|default))?$/i;

/** Four sizes from the largest down, the body text among them. */
export function typeRows(scale: readonly TypeStep[]): TypeRow[] {
  const drawn = scale.filter((s) => s.specimen);
  const from = drawn.length ? drawn : scale;
  const last = from.length - 1;
  const at = from.length <= 4 ? from.map((_, i) => i) : [0, Math.round(last / 3), Math.round((2 * last) / 3), last];
  const body = from.findIndex((s) => BODY.test(s.name));
  if (body >= 0 && !at.includes(body)) at[at.findLastIndex((i) => i > at[0])] = body;
  const max = scale[0]?.size ?? 1;
  return [...new Set(at)].sort((a, b) => a - b).map((i) => ({ ...from[i], share: from[i].size / max }));
}

/* ─────────── logo ─────────── */

const hostOf = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return null; }
};

function logosOf(id: string): LogoSection | null {
  const refused = refusedBy(id);
  if (refused) return { refused: true, by: refused.id, guideline: guidelineOf(refused) ?? null };
  const record = LOGO_BY_ID.get(id), icon = ICON_BY_ID.get(id);
  if (record) {
    const order = ["symbol", "combined", "wordmark"];
    const variants = Object.entries(record.variants).filter(([, v]) => v.source && v.license).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
    // One company's files can come from two of its sites; the page names both.
    const from = [...new Set(variants.map(([, v]) => hostOf(v.source_url ?? "")).filter(Boolean))].join(", ");
    if (from) {
      const cards: LogoCard[] = variants.map(([key, v]) => ({ key, picture: variantPicture(key, v), download: "SVG", onDark: Boolean(v.dark_bg) }));
      // On a dark ground too, but only a mark that shows there as it is.
      const plain = cards.find((c) => c.picture.shape === "plain");
      if (plain && cards.length < 3 && !cards.some((c) => c.onDark)) cards.push({ ...plain, onDark: true });
      return { refused: false, from, icon: false, cards };
    }
  }
  if (!icon) return null;
  return { refused: false, from: hostOf(icon.page_url) ?? icon.host, icon: true, cards: [{ key: "icon", picture: { src: "/" + icon.file, shape: shapeOf(icon.file) }, download: null, onDark: false }] };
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

const PLACE: Record<PageLocale, Record<Surface, string>> = {
  en: { app: "product", careers: "careers pages", blog: "blog", marketing: "marketing site", corporate: "corporate site", studio: "studio", docs: "documentation", business: "business pages", consumer: "consumer site", game: "game" },
  ko: { app: "제품 화면", careers: "채용 화면", blog: "블로그", marketing: "홍보 화면", corporate: "회사 소개", studio: "스튜디오", docs: "문서", business: "기업용 화면", consumer: "소비자 화면", game: "게임 화면" },
};

export function brandPage(detail: LoadedDetail, name: string, locale: PageLocale, popularity: Popularity = NO_COUNTS): BrandPageModel {
  const { id, designMd } = detail;
  const entry = REGISTRY_BY_ID[id];
  const recorded = recordedOf(detail, locale);
  const frontmatter = map((parseV3(designMd) as { frontmatter: Data } | null)?.frontmatter);
  const brief = briefOf(id, { lang: locale });
  const value = (role: string) => brief.values.find((v) => v.role === role)?.value;
  const mains = mainButtonsOf({ id, frontmatter, sections: sectionsOf(designMd) });
  const buttons: ButtonWords[] = mains.map((b) => {
    const v = buttonValues(frontmatter, b);
    return { ...v, fill: b.fill, place: mains.length > 1 && b.surface ? PLACE[locale][b.surface] : null };
  });

  /* Nothing drawn from a file whose values were written from prose: recordedOf() is empty for it, and so are the facts. */
  const structured = Boolean(recorded.colors || recorded.scale.length || recorded.components.length || recorded.fonts.length);
  const lead = recorded.colors?.lead ?? null;
  const canvas = structured ? value("canvas") : undefined;
  const strip = recorded.colors ? stripOf(recorded.colors) : [];
  const screens = screensSection(id);
  const sized = buttons.find((b) => b.height || b.radius);
  const size = (group: string) => Object.keys(map(frontmatter[group])).length;
  const faceName = (family: string) => (isSystemFace(family) ? "system" : family);
  const heading = value("heading_face"), face = value("face");
  const place = sized?.place ? { place: sized.place } : {};
  const facts: Fact[] = structured
    ? [
        lead ? { kind: "lead" as const, value: lead.hex } : null,
        sized?.height ? { kind: "height" as const, value: sized.height, ...place } : null,
        sized?.radius ? { kind: "radius" as const, value: isRound(sized.radius) ? "round" : sized.radius, ...place } : null,
        // A named face says more than "the system font"; when both are recorded the named one is the heading face.
        heading && (!face || faceName(face) === "system") ? { kind: "heading" as const, value: heading } : face ? { kind: "face" as const, value: faceName(face) } : null,
        size("colors") ? { kind: "colors" as const, value: String(size("colors")) } : null,
        size("typography") ? { kind: "sizes" as const, value: String(size("typography")) } : null,
        size("components") ? { kind: "components" as const, value: String(size("components")) } : null,
        screens ? { kind: "screens" as const, value: String(screens.count) } : null,
      ].filter((f) => f !== null)
    : [];

  const evidence = detail.referenceAst?.evidence;
  const hosts = [...new Set([...(evidence?.surfaces ?? []), ...(evidence?.sources ?? [])].map((s) => hostOf(s.url)).filter((h) => h !== null))];
  const shown = partsOf(recorded.components, mains.map((b) => b.id));
  const faces = recorded.fonts.map((f) => {
    const name = String(map(map(map(frontmatter.fonts).faces)[f.family]).name ?? f.name);
    const edition = editionOf(f.family, name);
    return { ...f, name, ...(edition ? { edition } : {}) };
  });
  const near = getRelatedReferences(id, REGISTRY.length, locale, popularity).filter((r) => locale === "en" || hasKoDetailId(r.id)).slice(0, 4).map((r) => brandCard(r.id, locale));
  const archive = catalogPathFor(locale);
  const self = locale === "ko" ? `/ko/design-systems/${id}` : `/design-systems/${id}`;

  return {
    id, locale, name,
    crumbs: [
      { label: locale === "ko" ? "브랜드" : "Brands", href: archive },
      { label: domainLabel(ARCHIVE_COPY[locale], entry.category), href: `${archive}?domain=${encodeURIComponent(entry.category)}` },
      { label: name, href: self },
    ],
    picture: logoPicture(id),
    color: lead?.hex ?? null,
    line: structured ? colourLine(locale, { lead: lead?.hex, canvas, text: value("text") }) : null,
    strip: strip.map((s, i) => {
      const label = colourLabel(locale, s.name, s.hex, canvas);
      // Two keys can come to the same words; only the first is named, so that no two colours share a name.
      const taken = strip.slice(0, i).some((c) => colourLabel(locale, c.name, c.hex, canvas) === label);
      return { name: s.name, label: taken ? null : label, hex: s.hex.toLowerCase(), on: bestTextOn(s.hex), lead: s === lead };
    }),
    // Rows of four: eight facts, or the four that say most; fewer than four stand side by side.
    facts: facts.length >= 8 ? facts.slice(0, 8) : facts.slice(0, 4),
    source: structured ? sourceLine(locale, { hosts, checked: evidence?.checkedAt ?? null, screens: Boolean(screens) }) : null,
    official: getDesignSystem(id)?.url ?? null,
    message: agentMessage(locale, { name, brief, buttons, lead: lead?.hex, verified: brief.summary.status === "verified_v2", raw: `${SITE}/${id}/design.md` }),
    logos: logosOf(id),
    parts: shown.length ? { shown, total: size("components") } : null,
    screens,
    type: faces.length || recorded.scale.length ? { rows: typeRows(recorded.scale), faces, more: recorded.scale.length } : null,
    stylesheets: recorded.stylesheets,
    kb: Math.round(Buffer.byteLength(designMd) / 1024),
    near,
  };
}
