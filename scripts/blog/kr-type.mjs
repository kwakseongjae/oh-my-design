#!/usr/bin/env node
/**
 * Extract body typography metrics for all verified Korean (KR) references.
 *
 * Source:
 *   - web/src/data/registry.generated.ts (country === "KR")
 *   - web/src/data/reference-quality.generated.ts (status === "verified_v2")
 *   - web/references/<id>/DESIGN.md via web/scripts/lib/reference-source.mjs
 *
 * Outputs (deterministic):
 *   - docs/research/2026-12-29-kr-type/rows.csv
 *   - docs/research/2026-12-29-kr-type/tables.md
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { REGISTRY } from "../../web/src/data/registry.generated.ts";
import { REFERENCE_QUALITY_BY_ID } from "../../web/src/data/reference-quality.generated.ts";
import { readReferenceSource } from "../../web/scripts/lib/reference-source.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, "../..");
const REFS_DIR = join(REPO_ROOT, "web", "references");
const OUT_DIR = join(REPO_ROOT, "docs", "research", "2026-12-29-kr-type");

const SAMPLE_SEED = 20261229;
const SAMPLE_SIZE = 15;

// Primary body role selection order: paragraph reading roles first, then surface-qualified
// body roles (product/commerce before marketing/corporate; marketing-body before docs-body
// because channeltalk.docs-body is English docs while marketing-body is Korean), then
// numeric/base fallbacks actually used as body text in the corpus.
export const BODY_ROLE_ORDER = [
  "body",
  "body-medium",
  "body-md",
  "paragraph",
  "articleBody", // karrot: SEED's text of a post
  "product-body",
  "search-body", // naver: the text of a search result, the product's own page
  "consumer-body",
  "marketplace-body",
  "storefront-body",
  "banking-body",
  "seller-body",
  "marketing-body",
  "docs-body",
  "legacy-body",
  "corporate-body",
  "body-15",
  "body-16",
  "base",
  "text-m",
];

// Alternative 1 (strict): unprefixed standard body role names only.
export const ALT_ORDER_STRICT = [
  "body",
  "body-medium",
  "body-md",
  "paragraph",
];

// Alternative 2 (product/reading-variant first + broader prose fallbacks):
// prioritizes product-surface or long-reading body variants over bare `body`,
// and accepts adjacent prose roles (`body-emphasis`, `guide-lede`, `card-copy`, `hero-body`).
export const ALT_ORDER_BROAD = [
  "product-body",
  "articleBody",
  "search-body",
  "consumer-body",
  "marketplace-body",
  "storefront-body",
  "banking-body",
  "seller-body",
  "cloud-body",
  "demo-body",
  "edu-body",
  "web-body",
  "shop-body",
  "body-readable",
  "body-long",
  "body-medium",
  "body-md",
  "body",
  "docs-body",
  "marketing-body",
  "corporate-body",
  "legacy-body",
  "body-15",
  "body-16",
  "base",
  "text-m",
  "body-emphasis",
  "guide-lede",
  "card-copy",
  "hero-body",
];

// Primary heading role order for heading-to-body ratio.
export const HEADING_ROLE_ORDER = [
  "h1",
  "heading-xlarge",
  "heading-large",
  "heading",
  "page-title",
  "display-hero",
  "display-about",
  "display-product",
  "hero",
  "display-large",
  "display-xl",
  "display",
  "section-title",
  "section-heading",
  "section",
  "title-xxl",
  "title-xl",
  "title-large",
  "title",
  "headline",
  "marketing-heading",
  "marketing-title",
  "corporate-heading",
  "corporate-display",
  "corporate-hero",
  "baemin-hero",
  "baemin-heading",
  "product-display",
  "brand-display",
  "brand-hero",
  "h-32",
  "h-28",
  "h2",
  "display-h2",
  "home-heading",
  "games-heading",
  "public-home-title",
  "consumer-title",
  "category-heading",
  "editorial-title",
  "module-title",
  "form-heading",
  "featured-title",
  "card-title",
  "list-title",
  "nav-display",
  "section-compact",
];

const HERO_DISPLAY_ROLES = new Set([
  "display-hero",
  "display-about",
  "display-product",
  "hero",
  "display-large",
  "display-xl",
  "display",
  "corporate-display",
  "corporate-hero",
  "baemin-hero",
  "product-display",
  "brand-display",
  "brand-hero",
  "nav-display",
]);

const FIELD_LABELS_KO = {
  "consumer-tech": "컨슈머 테크",
  fintech: "핀테크",
  ecommerce: "이커머스",
  ai: "AI",
  education: "교육",
  saas: "SaaS",
  healthcare: "헬스케어",
  automotive: "모빌리티·자동차",
  marketing: "마케팅",
  productivity: "생산성",
  "backend-devops": "백엔드·인프라",
  "design-tools": "디자인 툴",
  government: "공공",
  "developer-tools": "개발자 도구",
};

const SURFACE_CLASS_LABELS_KO = {
  product: "제품·서비스 화면",
  marketing: "마케팅·소개 페이지",
  "marketing-product": "마케팅·제품 혼합",
  corporate: "기업·브랜드 사이트",
  "design-system": "공식 디자인 시스템 문서",
  documentation: "제품 문서·공시",
  unknown: "미상",
};

function parseFrontmatter(markdown, id) {
  if (!markdown.startsWith("---")) throw new Error(`${id}: missing frontmatter`);
  const end = markdown.indexOf("\n---", 4);
  if (end === -1) throw new Error(`${id}: unterminated frontmatter`);
  const fm = yaml.load(markdown.slice(4, end), { schema: yaml.JSON_SCHEMA });
  if (!fm || typeof fm !== "object" || Array.isArray(fm)) {
    throw new Error(`${id}: frontmatter is not a mapping`);
  }
  return fm;
}

function parsePx(raw) {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw === "string") {
    const m = /^(-?\d*\.?\d+)px$/i.exec(raw.trim());
    if (m) return Number(m[1]);
  }
  return null;
}

function parseLineHeight(raw, fontSizePx) {
  if (raw === undefined || raw === null || raw === "") {
    return { raw: "", ratio: null, conversion: "" };
  }
  const rawStr = String(raw).trim();
  if (/^normal$/i.test(rawStr)) {
    return { raw: rawStr, ratio: null, conversion: "normal_omitted" };
  }
  const pct = /^(-?\d*\.?\d+)%$/.exec(rawStr);
  if (pct) {
    return { raw: rawStr, ratio: Number(pct[1]) / 100, conversion: "pct_to_ratio" };
  }
  const px = /^(-?\d*\.?\d+)px$/i.exec(rawStr);
  if (px) {
    if (fontSizePx && fontSizePx > 0) {
      return { raw: rawStr, ratio: Number(px[1]) / fontSizePx, conversion: "px_to_ratio" };
    }
    return { raw: rawStr, ratio: null, conversion: "px_no_font_size" };
  }
  const em = /^(-?\d*\.?\d+)em$/i.exec(rawStr);
  if (em) {
    return { raw: rawStr, ratio: Number(em[1]), conversion: "em_ratio" };
  }
  if (/^-?\d*\.?\d+$/.test(rawStr)) {
    const num = Number(rawStr);
    // In this catalog, bare numbers >= 8 in lineHeight are pixel heights stored without "px"
    // (e.g. datarize 24, makinarocks 25.6, ohouse 15, oliveyoung 20, samsung 21.2798, sktelecom 27).
    if (num >= 8) {
      if (fontSizePx && fontSizePx > 0) {
        return { raw: rawStr, ratio: num / fontSizePx, conversion: "bare_px_to_ratio" };
      }
      return { raw: rawStr, ratio: null, conversion: "bare_px_no_font_size" };
    }
    if (num > 0) {
      return { raw: rawStr, ratio: num, conversion: "ratio" };
    }
  }
  return { raw: rawStr, ratio: null, conversion: "unparsed" };
}

function parseLetterSpacing(raw, fontSizePx) {
  if (raw === undefined || raw === null || raw === "") {
    return { raw: "", em: null, conversion: "" };
  }
  const rawStr = String(raw).trim();
  if (/^normal$/i.test(rawStr)) {
    return { raw: rawStr, em: null, conversion: "normal_omitted" };
  }
  const em = /^(-?\d*\.?\d+)em$/i.exec(rawStr);
  if (em) {
    return { raw: rawStr, em: Number(em[1]), conversion: "em" };
  }
  const pct = /^(-?\d*\.?\d+)%$/.exec(rawStr);
  if (pct) {
    return { raw: rawStr, em: Number(pct[1]) / 100, conversion: "pct_to_em" };
  }
  const px = /^(-?\d*\.?\d+)px$/i.exec(rawStr);
  if (px) {
    if (fontSizePx && fontSizePx > 0) {
      return { raw: rawStr, em: Number(px[1]) / fontSizePx, conversion: "px_to_em" };
    }
    return { raw: rawStr, em: null, conversion: "px_no_font_size" };
  }
  if (/^-?\d*\.?\d+$/.test(rawStr)) {
    // Legacy numeric tracking is always px (matches v3 `<n>px` conversion across all 392 roles).
    if (fontSizePx && fontSizePx > 0) {
      return { raw: `${rawStr}px`, em: Number(rawStr) / fontSizePx, conversion: "px_to_em" };
    }
    return { raw: `${rawStr}px`, em: null, conversion: "px_no_font_size" };
  }
  return { raw: rawStr, em: null, conversion: "unparsed" };
}

function classifySurfaceKind(kind) {
  if (!kind) return "unknown";
  const k = String(kind).toLowerCase();
  if (k === "design-system" || k === "official-design-system" || k === "design-guide") {
    return "design-system";
  }
  if (k === "documentation" || k === "product-doc" || k === "support-documentation" || k === "official-doc") {
    return "documentation";
  }
  if (k === "marketing-product" || k === "marketing-course-catalog" || k === "product-marketing") {
    return "marketing-product";
  }
  if (k.includes("marketing") || k === "editorial" || k === "blog" || k === "pricing") {
    return "marketing";
  }
  if (k.includes("corporate") || k.includes("brand")) {
    return "corporate";
  }
  if (
    k.includes("product") ||
    k.includes("storefront") ||
    k.includes("commerce") ||
    k.includes("marketplace") ||
    k.includes("seller") ||
    k.includes("service") ||
    k.includes("portal") ||
    k.includes("streaming") ||
    k.includes("trading")
  ) {
    return "product";
  }
  return "unknown";
}

function resolveTypeface(role, roleObj, famMap, surfaceId, surfaceKind) {
  if (roleObj?.family && typeof roleObj.family === "string" && roleObj.family.trim()) {
    return roleObj.family.trim();
  }
  if (!famMap || typeof famMap !== "object") return "";
  const use = String(roleObj?.use ?? "");
  if (/no brand face is claimed for it/i.test(use)) return "";

  const rolePrefix = role.endsWith("-body") ? role.slice(0, -5) : null;
  if (rolePrefix && famMap[rolePrefix]) return String(famMap[rolePrefix]).trim();
  if (rolePrefix === "corporate" && famMap["corporate-ui"]) return String(famMap["corporate-ui"]).trim();
  if (rolePrefix === "cloud" && famMap.product) return String(famMap.product).trim();
  if (rolePrefix === "app" && famMap.app) return String(famMap.app).trim();
  if (rolePrefix === "web" && famMap.web) return String(famMap.web).trim();

  if (surfaceId && famMap[surfaceId]) return String(famMap[surfaceId]).trim();
  if (/commerce|storefront/i.test(surfaceKind ?? "") && famMap.commerce) return String(famMap.commerce).trim();
  if (/product/i.test(surfaceKind ?? "") && famMap.product) return String(famMap.product).trim();
  if (/marketing/i.test(surfaceKind ?? "") && famMap.marketing) return String(famMap.marketing).trim();

  const priority = [
    "body-ko",
    "body",
    "korean",
    "hangul",
    "text",
    "ui",
    "sans",
    "primary",
    "product",
    "commerce",
    "home",
    "portal",
    "corporate",
    "corporate-ui",
    "marketing",
    "docs",
    "web",
  ];
  for (const key of priority) {
    if (famMap[key]) return String(famMap[key]).trim();
  }
  return "";
}

function extractRow(entry, fm, roleOrder) {
  const typo = fm.tokens?.typography ?? {};
  const claims = fm.verification_v2?.claims ?? {};
  const surfaces = new Map((fm.verification_v2?.surfaces ?? []).map((s) => [s.id, s]));
  const dateChecked = fm.verification_v2?.checked ?? entry.verified ?? "";

  // Smallest numeric text role across all declared typography roles.
  let smallestRole = "";
  let smallestPx = null;
  for (const [role, obj] of Object.entries(typo)) {
    if (role === "family" || !obj || typeof obj !== "object") continue;
    const px = parsePx(obj.size);
    if (px !== null) {
      if (smallestPx === null || px < smallestPx || (px === smallestPx && role.localeCompare(smallestRole) < 0)) {
        smallestPx = px;
        smallestRole = role;
      }
    }
  }

  const bodyRole = roleOrder.find((name) => name in typo && typo[name] && typeof typo[name] === "object") ?? "";
  const reasons = [];

  if (!bodyRole) {
    const availableRoles = Object.keys(typo).filter((k) => k !== "family");
    reasons.push(
      availableRoles.length === 0
        ? "no_typography_roles"
        : `no_body_role(roles:${availableRoles.slice(0, 6).join("|")}${availableRoles.length > 6 ? "|..." : ""})`,
    );
    return {
      id: entry.id,
      korean_name: entry.displayName,
      field: entry.category,
      surface_class: "",
      surface_raw: "",
      body_token_path: "",
      font_size_px: null,
      line_height_raw: "",
      line_height_ratio: null,
      line_height_conversion: "",
      letter_spacing_raw: "",
      letter_spacing_em: null,
      letter_spacing_conversion: "",
      weight: null,
      typeface: "",
      heading_token_path: "",
      heading_size_px: null,
      heading_is_hero: false,
      heading_to_body_ratio: null,
      smallest_token_path: smallestRole ? `typography.${smallestRole}` : "",
      smallest_size_px: smallestPx,
      date_checked: dateChecked,
      omission_reason: reasons.join("; "),
    };
  }

  const bodyObj = typo[bodyRole];
  const sizePx = parsePx(bodyObj.size);
  if (sizePx === null) reasons.push("body_size_unknown");

  const lh = parseLineHeight(bodyObj.lineHeight, sizePx);
  if (lh.ratio === null) {
    reasons.push(lh.conversion === "normal_omitted" ? "line_height_normal" : "line_height_unknown");
  }

  const trRaw = bodyObj.tracking !== undefined ? bodyObj.tracking : bodyObj.letterSpacing;
  const ls = parseLetterSpacing(trRaw, sizePx);
  if (ls.em === null) {
    reasons.push(ls.conversion === "normal_omitted" ? "letter_spacing_normal" : "letter_spacing_unknown");
  }

  const weight = typeof bodyObj.weight === "number" && Number.isFinite(bodyObj.weight) ? bodyObj.weight : null;
  if (weight === null) reasons.push("weight_unknown");

  const claim = claims[`tokens.typography.${bodyRole}.size`] ?? claims[`tokens.typography.${bodyRole}`];
  const surface = claim?.surface_id ? surfaces.get(claim.surface_id) : null;
  const surfaceRaw = surface?.kind ?? "";
  const surfaceClass = classifySurfaceKind(surfaceRaw);
  if (!surfaceRaw) reasons.push("surface_unknown");

  const typeface = resolveTypeface(bodyRole, bodyObj, typo.family, claim?.surface_id, surfaceRaw);
  if (!typeface) reasons.push("typeface_unknown");

  const headingCandidates = HEADING_ROLE_ORDER.filter(
    (name) => name !== bodyRole && name in typo && parsePx(typo[name]?.size) !== null,
  );
  const surfaceClassOfRole = (roleName) => {
    const c = claims[`tokens.typography.${roleName}.size`] ?? claims[`tokens.typography.${roleName}`];
    const s = c?.surface_id ? surfaces.get(c.surface_id) : null;
    return { surfaceId: c?.surface_id ?? "", surfaceClass: classifySurfaceKind(s?.kind ?? "") };
  };
  const sameIdHeading = headingCandidates.find(
    (name) => claim?.surface_id && surfaceClassOfRole(name).surfaceId === claim.surface_id,
  );
  const sameClassHeading = headingCandidates.find(
    (name) => surfaceClass !== "unknown" && surfaceClassOfRole(name).surfaceClass === surfaceClass,
  );
  const headingRole = sameIdHeading ?? sameClassHeading ?? "";
  const headingSizePx = headingRole ? parsePx(typo[headingRole].size) : null;
  const headingRatio = headingSizePx !== null && sizePx !== null && sizePx > 0 ? headingSizePx / sizePx : null;
  if (!headingRole) {
    reasons.push(headingCandidates.length > 0 ? "heading_different_surface_class" : "heading_unknown");
  }

  return {
    id: entry.id,
    korean_name: entry.displayName,
    field: entry.category,
    surface_class: surfaceClass,
    surface_raw: surfaceRaw,
    body_token_path: `typography.${bodyRole}`,
    font_size_px: sizePx,
    line_height_raw: lh.raw,
    line_height_ratio: lh.ratio,
    line_height_conversion: lh.conversion,
    letter_spacing_raw: ls.raw,
    letter_spacing_em: ls.em,
    letter_spacing_conversion: ls.conversion,
    weight,
    typeface,
    heading_token_path: headingRole ? `typography.${headingRole}` : "",
    heading_size_px: headingSizePx,
    heading_is_hero: HERO_DISPLAY_ROLES.has(headingRole),
    heading_to_body_ratio: headingRatio,
    smallest_token_path: smallestRole ? `typography.${smallestRole}` : "",
    smallest_size_px: smallestPx,
    date_checked: dateChecked,
    omission_reason: reasons.join("; "),
  };
}

function round(val, digits = 2) {
  if (val === null || val === undefined || !Number.isFinite(val)) return "";
  const f = 10 ** digits;
  return String(Math.round(val * f) / f);
}

function quantile(sorted, q) {
  if (sorted.length === 0) return null;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function summarizeNumeric(values) {
  const sorted = [...values].sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const counts = new Map();
  for (const v of sorted) {
    const k = Math.round(v * 10000) / 10000;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
  return {
    n: sorted.length,
    min: sorted[0],
    q1: quantile(sorted, 0.25),
    median: quantile(sorted, 0.5),
    q3: quantile(sorted, 0.75),
    max: sorted[sorted.length - 1],
    mode: top[0],
    modeCount: top[1],
  };
}

function fmtPct(count, denom) {
  if (!denom) return "0.0%";
  return `${((count / denom) * 100).toFixed(1)}%`;
}

function csvEscape(value) {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
  return s;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickSeededSample(rows, count, seed) {
  const rng = mulberry32(seed);
  const arr = [...rows];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count).sort((a, b) => a.id.localeCompare(b.id));
}

function buildRowsCsv(rows) {
  const header = [
    "id",
    "korean_name",
    "field",
    "surface_class",
    "surface_raw",
    "body_token_path",
    "font_size_px",
    "line_height_raw",
    "line_height_ratio",
    "line_height_conversion",
    "letter_spacing_raw",
    "letter_spacing_em",
    "weight",
    "typeface",
    "heading_token_path",
    "heading_size_px",
    "heading_to_body_ratio",
    "smallest_token_path",
    "smallest_size_px",
    "date_checked",
    "omission_reason",
  ];
  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.id,
        r.korean_name,
        r.field,
        r.surface_class,
        r.surface_raw,
        r.body_token_path,
        r.font_size_px === null ? "" : round(r.font_size_px, 2),
        r.line_height_raw,
        r.line_height_ratio === null ? "" : round(r.line_height_ratio, 4),
        r.line_height_conversion,
        r.letter_spacing_raw,
        r.letter_spacing_em === null ? "" : round(r.letter_spacing_em, 4),
        r.weight === null ? "" : String(r.weight),
        r.typeface,
        r.heading_token_path,
        r.heading_size_px === null ? "" : round(r.heading_size_px, 2),
        r.heading_to_body_ratio === null ? "" : round(r.heading_to_body_ratio, 3),
        r.smallest_token_path,
        r.smallest_size_px === null ? "" : round(r.smallest_size_px, 2),
        r.date_checked,
        r.omission_reason,
      ]
        .map(csvEscape)
        .join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}

function headlineStats(rows) {
  const sizes = rows.filter((r) => r.font_size_px !== null).map((r) => r.font_size_px);
  const lhs = rows.filter((r) => r.line_height_ratio !== null).map((r) => r.line_height_ratio);
  const lss = rows.filter((r) => r.letter_spacing_em !== null).map((r) => r.letter_spacing_em);
  return {
    total: rows.length,
    size: summarizeNumeric(sizes),
    lh: summarizeNumeric(lhs),
    ls: summarizeNumeric(lss),
  };
}

function buildTablesMd(krTotal, rows, altStrictRows, altBroadRows) {
  const total = rows.length;
  const withBody = rows.filter((r) => r.font_size_px !== null);
  const noBody = total - withBody.length;

  const sizeValues = withBody.map((r) => r.font_size_px);
  const sizeStats = summarizeNumeric(sizeValues);

  const lhRows = withBody.filter((r) => r.line_height_ratio !== null);
  const lhValues = lhRows.map((r) => r.line_height_ratio);
  const lhStats = summarizeNumeric(lhValues);
  const lhNormalCount = withBody.filter((r) => r.line_height_conversion === "normal_omitted").length;
  const lhMissingCount = withBody.length - lhRows.length - lhNormalCount;
  const lhPxExplicit = lhRows.filter((r) => r.line_height_conversion === "px_to_ratio").length;
  const lhPxBare = lhRows.filter((r) => r.line_height_conversion === "bare_px_to_ratio").length;
  const lhPct = lhRows.filter((r) => r.line_height_conversion === "pct_to_ratio").length;
  const lhDirect = lhRows.filter((r) => r.line_height_conversion === "ratio").length;

  const lsRows = withBody.filter((r) => r.letter_spacing_em !== null);
  const lsValues = lsRows.map((r) => r.letter_spacing_em);
  const lsStats = summarizeNumeric(lsValues);
  const lsPxConv = lsRows.filter((r) => r.letter_spacing_conversion === "px_to_em").length;
  const lsPctConv = lsRows.filter((r) => r.letter_spacing_conversion === "pct_to_em").length;
  const lsEmDirect = lsRows.filter((r) => r.letter_spacing_conversion === "em").length;
  const lsUnknown = withBody.length - lsRows.length;

  const weightRows = withBody.filter((r) => r.weight !== null);
  const typefaceRows = withBody.filter((r) => r.typeface !== "");

  // 1. Body size distribution
  const sizeBuckets = new Map();
  for (const v of sizeValues) {
    const label = Number.isInteger(v) ? `${v}px` : `${round(v, 2)}px`;
    sizeBuckets.set(label, (sizeBuckets.get(label) ?? 0) + 1);
  }
  const sortedSizeBuckets = [...sizeBuckets.entries()].sort((a, b) => parseFloat(a[0]) - parseFloat(b[0]));

  // 2. Line-height ratio bins
  const lhBins = [
    { label: "< 1.30", test: (v) => v < 1.3 },
    { label: "1.30–1.39", test: (v) => v >= 1.3 && v < 1.4 },
    { label: "1.40–1.49", test: (v) => v >= 1.4 && v < 1.5 },
    { label: "1.50 (정확히)", test: (v) => Math.abs(v - 1.5) < 0.005 },
    { label: "1.51–1.59", test: (v) => v >= 1.505 && v < 1.6 },
    { label: "1.60–1.69", test: (v) => v >= 1.6 && v < 1.7 },
    { label: ">= 1.70", test: (v) => v >= 1.7 },
  ];

  // 3. Letter-spacing (em) bins
  const lsBins = [
    { label: "<= -0.04em", test: (v) => v <= -0.0399 },
    { label: "-0.039 ~ -0.025em", test: (v) => v > -0.0399 && v <= -0.0249 },
    { label: "-0.024 ~ -0.015em", test: (v) => v > -0.0249 && v <= -0.0149 },
    { label: "-0.014 ~ -0.001em", test: (v) => v > -0.0149 && v < -0.0001 },
    { label: "0em", test: (v) => Math.abs(v) <= 0.0001 },
    { label: "> 0em", test: (v) => v > 0.0001 },
  ];

  // 4. By field (fields with >= 8 verified KR references)
  const fieldGroups = new Map();
  for (const r of rows) {
    if (!fieldGroups.has(r.field)) fieldGroups.set(r.field, []);
    fieldGroups.get(r.field).push(r);
  }
  const majorFields = [...fieldGroups.entries()]
    .filter(([, list]) => list.length >= 8)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

  // 5. By surface class
  const surfaceOrder = ["product", "marketing", "corporate", "marketing-product", "design-system", "documentation"];
  const surfaceGroups = new Map();
  for (const r of withBody) {
    const k = r.surface_class || "unknown";
    if (!surfaceGroups.has(k)) surfaceGroups.set(k, []);
    surfaceGroups.get(k).push(r);
  }

  // 6. Heading-to-body ratio
  const headingRows = withBody.filter((r) => r.heading_to_body_ratio !== null);
  const headingAllStats = summarizeNumeric(headingRows.map((r) => r.heading_to_body_ratio));
  const headingHeroRows = headingRows.filter((r) => r.heading_is_hero);
  const headingNonHeroRows = headingRows.filter((r) => !r.heading_is_hero);
  const headingHeroStats = summarizeNumeric(headingHeroRows.map((r) => r.heading_to_body_ratio));
  const headingNonHeroStats = summarizeNumeric(headingNonHeroRows.map((r) => r.heading_to_body_ratio));
  const headingBins = [
    { label: "< 1.50x", test: (v) => v < 1.5 },
    { label: "1.50–1.99x", test: (v) => v >= 1.5 && v < 2.0 },
    { label: "2.00–2.49x", test: (v) => v >= 2.0 && v < 2.5 },
    { label: "2.50–2.99x", test: (v) => v >= 2.5 && v < 3.0 },
    { label: "3.00–3.99x", test: (v) => v >= 3.0 && v < 4.0 },
    { label: ">= 4.00x", test: (v) => v >= 4.0 },
  ];

  // 7. Smallest text role in use (across all 187 verified KR refs)
  const smallestRows = rows.filter((r) => r.smallest_size_px !== null);
  const smallestStats = summarizeNumeric(smallestRows.map((r) => r.smallest_size_px));
  const smallestBins = [
    { label: "< 11px", test: (v) => v < 11 },
    { label: "11px대 (11–11.9px)", test: (v) => v >= 11 && v < 12 },
    { label: "12px", test: (v) => v >= 12 && v < 13 },
    { label: "13px대 (13–13.9px)", test: (v) => v >= 13 && v < 14 },
    { label: "14px대 (14–14.9px)", test: (v) => v >= 14 && v < 15 },
    { label: "15px", test: (v) => v >= 15 && v < 16 },
    { label: ">= 16px", test: (v) => v >= 16 },
  ];

  // 8. Sensitivity comparison
  const primaryH = headlineStats(rows);
  const strictH = headlineStats(altStrictRows);
  const broadH = headlineStats(altBroadRows);

  const lines = [
    "# 한국 서비스 본문 타이포그래피 집계표",
    "",
    "- **대상**: `registry.generated.ts`의 `country === \"KR\"` 전체 " +
      `${krTotal}개 중 ` +
      "`reference-quality.generated.ts` 기준 `verified_v2` **" +
      `${total}개**` +
      " (`partial`·`legacy_snapshot` 제외).",
    "- **읽기 경로**: `web/scripts/lib/reference-source.mjs`의 `readReferenceSource()`로 전수 로드 (현재 KR 검증 레퍼런스 187개는 모두 DESIGN.md v3 형식).",
    "- **원칙**: 파일에 없는 값·`normal`은 추정하지 않고 미상으로 제외. 관찰된 분포만 기록하며 권장값으로 해석하지 않음.",
    "",
    "## 1. 집계 개요",
    "",
    "| 항목 | 건수 | 분모 | 비율 | 미상·제외 |",
    "|---|---:|---:|---:|---:|",
    `| KR 검증 레퍼런스 | ${total} | ${krTotal} (KR 전체) | ${fmtPct(total, krTotal)} | ${krTotal - total} (partial/legacy) |`,
    `| 본문 크기 확인 | ${withBody.length} | ${total} | ${fmtPct(withBody.length, total)} | ${noBody} (본문 역할 없음) |`,
    `| 본문 행간(배수) 확인 | ${lhRows.length} | ${withBody.length} | ${fmtPct(lhRows.length, withBody.length)} | ${withBody.length - lhRows.length} (미기재 ${lhMissingCount}, \`normal\` ${lhNormalCount}) |`,
    `| 본문 자간(em) 확인 | ${lsRows.length} | ${withBody.length} | ${fmtPct(lsRows.length, withBody.length)} | ${lsUnknown} (미기재·\`normal\`) |`,
    `| 본문 굵기 확인 | ${weightRows.length} | ${withBody.length} | ${fmtPct(weightRows.length, withBody.length)} | ${withBody.length - weightRows.length} |`,
    `| 본문 서체 확인 | ${typefaceRows.length} | ${withBody.length} | ${fmtPct(typefaceRows.length, withBody.length)} | ${withBody.length - typefaceRows.length} |`,
    "",
    `- **핵심 요약 (중앙값 / IQR)**: 본문 크기 **${round(sizeStats.median, 1)}px** (${round(sizeStats.q1, 1)}–${round(sizeStats.q3, 1)}px, n=${sizeStats.n}), 행간 **${round(lhStats.median, 2)}** (${round(lhStats.q1, 2)}–${round(lhStats.q3, 2)}, n=${lhStats.n}), 자간 **${round(lsStats.median, 3)}em** (${round(lsStats.q1, 3)}–${round(lsStats.q3, 3)}em, n=${lsStats.n}).`,
    "",
    "## 2. 본문 역할 선택 순서 및 민감도",
    "",
    "### 기준 순서 (우선순위순)",
    "",
    `\`${BODY_ROLE_ORDER.join("` → `")}\``,
    "",
    "- **대안 1 (엄격 — 접두·접미 없는 표준 본문 역할만)**: " +
      `\`${ALT_ORDER_STRICT.join("` → `")}\``,
    "- **대안 2 (제품·장문 변형 우선 + 인접 서술 역할 확장)**: " +
      `\`${ALT_ORDER_BROAD.join("` → `")}\``,
    "",
    "### 선택 순서별 핵심 지표 변화",
    "",
    "| 순서 | 본문 확인 (분모=187) | 크기 중앙값 (IQR) | 16px 비중 | 14px 비중 | 행간 중앙값 (n) | 자간 중앙값 (n) |",
    "|---|---:|---|---:|---:|---|---|",
    ...[
      { name: "기준 순서", rows, h: primaryH },
      { name: "대안 1 (엄격)", rows: altStrictRows, h: strictH },
      { name: "대안 2 (제품·확장)", rows: altBroadRows, h: broadH },
    ].map(({ name, rows: rset, h }) => {
      const b = rset.filter((r) => r.font_size_px !== null);
      const c16 = b.filter((r) => r.font_size_px === 16).length;
      const c14 = b.filter((r) => r.font_size_px === 14).length;
      return `| ${name} | ${h.size.n} (${fmtPct(h.size.n, total)}) | ${round(h.size.median, 1)}px (${round(h.size.q1, 1)}–${round(h.size.q3, 1)}) | ${fmtPct(c16, h.size.n)} | ${fmtPct(c14, h.size.n)} | ${round(h.lh.median, 2)} (n=${h.lh.n}) | ${round(h.ls.median, 3)}em (n=${h.ls.n}) |`;
    }),
    "",
    "## 3. 본문 크기 분포 (분모: n=" + sizeStats.n + ", 미상 " + noBody + "개 제외)",
    "",
    "| 본문 크기 | 건수 | 비중 |",
    "|---|---:|---:|",
    ...sortedSizeBuckets.map(([label, count]) => `| ${label} | ${count} | ${fmtPct(count, sizeStats.n)} |`),
    "",
    `- 범위: ${round(sizeStats.min, 2)}px–${round(sizeStats.max, 2)}px / 최빈값: ${round(sizeStats.mode, 2)}px (${sizeStats.modeCount}개, ${fmtPct(sizeStats.modeCount, sizeStats.n)}).`,
    "",
    "## 4. 본문 행간(배수) 분포 (분모: n=" + lhStats.n + ", 미상·`normal` " + (withBody.length - lhStats.n) + "개 제외)",
    "",
    `- **단위 환산 내역 (n=${lhStats.n})**: 무단위 배수 원문 그대로 **${lhDirect}개**, \`px\` 표기 환산 **${lhPxExplicit}개**, 단위 없는 px 수치(예: \`24\`, \`25.6\`) 환산 **${lhPxBare}개** (px 환산 합계 **${lhPxExplicit + lhPxBare}개**), \`%\` 환산 **${lhPct}개** (\`karrot\` 150%).`,
    "",
    "| 행간 배수 구간 | 건수 | 비중 |",
    "|---|---:|---:|",
    ...lhBins.map((bin) => {
      const c = lhValues.filter(bin.test).length;
      return `| ${bin.label} | ${c} | ${fmtPct(c, lhStats.n)} |`;
    }),
    "",
    `- 범위: ${round(lhStats.min, 2)}–${round(lhStats.max, 2)} / 중앙값: ${round(lhStats.median, 2)} / IQR: ${round(lhStats.q1, 2)}–${round(lhStats.q3, 2)}.`,
    "",
    "## 5. 본문 자간(em) 분포 (분모: n=" + lsStats.n + ", 미기재·`normal` " + lsUnknown + "개 제외)",
    "",
    `- **단위 환산 내역 (n=${lsStats.n})**: \`px\` → \`em\` 환산 **${lsPxConv}개**, \`%\` → \`em\` 환산 **${lsPctConv}개**, \`em\` 원문 **${lsEmDirect}개**. (자간 토큰을 명시한 레퍼런스만 포함하며, 브라우저 기본 \`normal\`·미기재 ${lsUnknown}개는 미상으로 제외.)`,
    "",
    "| 자간(em) 구간 | 건수 | 비중 |",
    "|---|---:|---:|",
    ...lsBins.map((bin) => {
      const c = lsValues.filter(bin.test).length;
      return `| ${bin.label} | ${c} | ${fmtPct(c, lsStats.n)} |`;
    }),
    "",
    `- 범위: ${round(lsStats.min, 4)}em ~ ${round(lsStats.max, 4)}em / 중앙값: ${round(lsStats.median, 4)}em / IQR: ${round(lsStats.q1, 4)}em ~ ${round(lsStats.q3, 4)}em.`,
    "",
    "## 6. 표면 구분별 본문 값 (분모: 본문 확인 n=" + withBody.length + ")",
    "",
    "마케팅 페이지와 제품 화면은 같은 회사라도 타이포그래피 조건이 다르므로, 각 행의 본문 토큰이 채집된 `verification_v2.surfaces[].kind` 기준으로 구분함.",
    "",
    "| 표면 구분 | 본문 n | 크기 중앙값 (IQR) | 16px 비중 | 14px 비중 | 행간 중앙값 (n) | 자간 중앙값 (n) |",
    "|---|---:|---|---:|---:|---|---|",
    ...surfaceOrder
      .filter((k) => (surfaceGroups.get(k)?.length ?? 0) > 0)
      .map((k) => {
        const list = surfaceGroups.get(k);
        const s = summarizeNumeric(list.map((r) => r.font_size_px));
        const l = summarizeNumeric(list.filter((r) => r.line_height_ratio !== null).map((r) => r.line_height_ratio));
        const t = summarizeNumeric(list.filter((r) => r.letter_spacing_em !== null).map((r) => r.letter_spacing_em));
        const c16 = list.filter((r) => r.font_size_px === 16).length;
        const c14 = list.filter((r) => r.font_size_px === 14).length;
        return `| ${SURFACE_CLASS_LABELS_KO[k] ?? k} | ${s.n} | ${round(s.median, 1)}px (${round(s.q1, 1)}–${round(s.q3, 1)}) | ${fmtPct(c16, s.n)} | ${fmtPct(c14, s.n)} | ${l ? `${round(l.median, 2)} (n=${l.n})` : "— (n=0)"} | ${t ? `${round(t.median, 3)}em (n=${t.n})` : "— (n=0)"} |`;
      }),
    "",
    "## 7. 분야별 분포 (KR 검증 레퍼런스 8개 이상 분야)",
    "",
    "8개 미만 분야(`automotive` 6, `marketing` 4, `productivity` 3, `backend-devops` 3, `design-tools` 3, `government` 2, `developer-tools` 1)는 표본이 작아 개별 표에서 제외.",
    "",
    "| 분야 | 전체 KR 검증 | 본문 확인 (n) | 크기 중앙값 (IQR) | 16px / 14px 건수 | 행간 중앙값 (n) | 자간 중앙값 (n) |",
    "|---|---:|---:|---|---|---|",
    ...majorFields.map(([field, list]) => {
      const b = list.filter((r) => r.font_size_px !== null);
      const s = summarizeNumeric(b.map((r) => r.font_size_px));
      const l = summarizeNumeric(b.filter((r) => r.line_height_ratio !== null).map((r) => r.line_height_ratio));
      const t = summarizeNumeric(b.filter((r) => r.letter_spacing_em !== null).map((r) => r.letter_spacing_em));
      const c16 = b.filter((r) => r.font_size_px === 16).length;
      const c14 = b.filter((r) => r.font_size_px === 14).length;
      const label = `${FIELD_LABELS_KO[field] ?? field} (\`${field}\`)`;
      return `| ${label} | ${list.length} | ${b.length} | ${s ? `${round(s.median, 1)}px (${round(s.q1, 1)}–${round(s.q3, 1)})` : "—"} | ${c16} / ${c14} | ${l ? `${round(l.median, 2)} (n=${l.n})` : "— (n=0)"} | ${t ? `${round(t.median, 3)}em (n=${t.n})` : "— (n=0)"} |`;
    }),
    "",
    "## 8. 제목 대비 본문 배율 (분모: 동일 표면 구분 내 본문·제목 확인 n=" +
      headingRows.length +
      ", 제목 미기재·다른 표면 " +
      (withBody.length - headingRows.length) +
      "개 제외)",
    "",
    "마케팅 제목과 제품 본문처럼 서로 다른 표면 구분의 토큰은 혼합하지 않고, 본문과 같은 표면(`surface_id` 우선, 없으면 동일 표면 구분)의 제목 역할만 비교함.",
    "",
    `- **전체 (n=${headingAllStats.n})**: 중앙값 **${round(headingAllStats.median, 2)}x** (IQR ${round(headingAllStats.q1, 2)}–${round(headingAllStats.q3, 2)}x, 범위 ${round(headingAllStats.min, 2)}–${round(headingAllStats.max, 2)}x).`,
    `- **히어로·디스플레이 역할 매칭 (n=${headingHeroStats.n})**: 중앙값 **${round(headingHeroStats.median, 2)}x** (IQR ${round(headingHeroStats.q1, 2)}–${round(headingHeroStats.q3, 2)}x).`,
    `- **일반 헤딩·섹션·타이틀 역할 매칭 (n=${headingNonHeroStats.n})**: 중앙값 **${round(headingNonHeroStats.median, 2)}x** (IQR ${round(headingNonHeroStats.q1, 2)}–${round(headingNonHeroStats.q3, 2)}x).`,
    "",
    "| 제목/본문 배율 구간 | 건수 | 비중 |",
    "|---|---:|---:|",
    ...headingBins.map((bin) => {
      const c = headingRows.filter((r) => bin.test(r.heading_to_body_ratio)).length;
      return `| ${bin.label} | ${c} | ${fmtPct(c, headingAllStats.n)} |`;
    }),
    "",
    "## 9. 사용 중인 최소 텍스트 크기 (분모: KR 검증 전체 n=" + smallestStats.n + ")",
    "",
    "각 레퍼런스의 `typography.*` 역할 중 수치형 `fontSize`가 가장 작은 역할 기준.",
    "",
    "| 최소 텍스트 크기 구간 | 건수 | 비중 |",
    "|---|---:|---:|",
    ...smallestBins.map((bin) => {
      const c = smallestRows.filter((r) => bin.test(r.smallest_size_px)).length;
      return `| ${bin.label} | ${c} | ${fmtPct(c, smallestStats.n)} |`;
    }),
    "",
    `- 범위: ${round(smallestStats.min, 2)}px–${round(smallestStats.max, 2)}px / 중앙값: ${round(smallestStats.median, 1)}px (IQR ${round(smallestStats.q1, 1)}–${round(smallestStats.q3, 1)}px).`,
    "",
  ];

  return `${lines.join("\n")}`;
}

function main() {
  const krAll = REGISTRY.filter((r) => r.country === "KR");
  const krVerified = krAll
    .filter((r) => REFERENCE_QUALITY_BY_ID[r.id]?.status === "verified_v2")
    .sort((a, b) => a.id.localeCompare(b.id));

  const parsed = krVerified.map((entry) => {
    const src = readReferenceSource(join(REFS_DIR, entry.id));
    const fm = parseFrontmatter(src.markdown, entry.id);
    return { entry, fm };
  });

  const rows = parsed.map(({ entry, fm }) => extractRow(entry, fm, BODY_ROLE_ORDER));
  const altStrictRows = parsed.map(({ entry, fm }) => extractRow(entry, fm, ALT_ORDER_STRICT));
  const altBroadRows = parsed.map(({ entry, fm }) => extractRow(entry, fm, ALT_ORDER_BROAD));

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, "rows.csv"), buildRowsCsv(rows), "utf8");
  writeFileSync(join(OUT_DIR, "tables.md"), buildTablesMd(krAll.length, rows, altStrictRows, altBroadRows), "utf8");

  if (process.argv.includes("--print-sample")) {
    const sample = pickSeededSample(rows, SAMPLE_SIZE, SAMPLE_SEED);
    console.log(`Seed=${SAMPLE_SEED}, n=${sample.length}:`);
    for (const r of sample) {
      console.log(JSON.stringify(r));
    }
  }
}

main();
