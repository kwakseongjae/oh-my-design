/**
 * What the brand page may draw, built on the server from the reference's own tokens.
 *
 * Source of every value: the canonical Reference AST (`detail.referenceAst.tokens`), read behind the same gate
 * `extractTokens()` uses: a value counts only when it comes from the frontmatter with high confidence. A legacy snapshot
 * whose frontmatter was written from prose fails that gate, so its page shows the DESIGN.md and nothing drawn from it.
 *
 * The AST stores each token map with its keys sorted; the registry keeps the author's order (`primary` before
 * `primary-hover` before `canvas`), so the registry supplies the order and the AST the values. Component variants come
 * through `extractTokens()`, which maps the recorded component fields. The type scale is read from the tiers directly:
 * `extractTokens()` keeps only tiers with a numeric weight and at most ten of them, and synthesizes fallbacks.
 */

import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { extractTokens } from "@/lib/extract-tokens";
import { lookupFont } from "@/lib/font-registry";
import { resolveRuntimeFont } from "@/lib/fonts/runtime-family";
import type { LoadedDetail } from "@/lib/references/detail-loader.server";
import type { ReferenceAstNode } from "@/lib/references/schema";
import { faceOf } from "./faces.server";
import {
  NOTHING_RECORDED,
  buildColorModel,
  buildShape,
  buildTypeScale,
  firstFamily,
  inAuthorOrder,
  sampleFor,
  sampleOf,
  toldOf,
  type Face,
  type FontFace,
  type Recorded,
  type RecordedTier,
  type Specimen,
} from "./recorded";

type Scalar = string | number | boolean | null;

/** A frontmatter value with high confidence, unwrapped; anything else is absent. */
function canonical(node: ReferenceAstNode | undefined): Scalar | undefined {
  if (!node || Array.isArray(node) || typeof node !== "object" || !("value" in node)) return undefined;
  const v = node as { value: Scalar; origin: string; confidence: string };
  return v.origin === "frontmatter" && v.confidence === "high" ? v.value : undefined;
}

/** The face that loads for a recorded family, when its name is neither the recorded one nor the one the page shows. */
export function editionOf(family: string, shown: string): FontFace["edition"] {
  const { mode, cssFamily, stylesheetHref } = resolveRuntimeFont(family);
  if (mode !== "real" || !stylesheetHref) return undefined;
  const plain = (s: string) => firstFamily(s).toLowerCase().replace(/variable$/, "").replace(/[\s_-]+/g, "");
  if ([family, shown].some((s) => plain(s) === plain(cssFamily))) return undefined;
  const { host } = new URL(stylesheetHref);
  return { name: firstFamily(cssFamily), from: host === "fonts.googleapis.com" ? "Google Fonts" : host };
}

type Detail = Pick<LoadedDetail, "id" | "referenceAst"> & Parameters<typeof extractTokens>[0];

/** `lang`: a face that covers it is shown with a sample in the page's language; a face for one script keeps that script. */
export function recordedOf(detail: Detail, lang: "en" | "ko" = "en"): Recorded {
  const ast = detail.referenceAst?.tokens;
  if (!ast) return NOTHING_RECORDED;
  const authored = (REGISTRY_BY_ID[detail.id]?.tokens ?? {}) as Readonly<Record<string, unknown>>;
  const keysOf = (group: string) => {
    const g = authored[group];
    return g && typeof g === "object" && !Array.isArray(g) ? Object.keys(g) : [];
  };
  const values = <T extends ReferenceAstNode>(record: Readonly<Record<string, T>>, group: string) =>
    inAuthorOrder(Object.entries(record), keysOf(group)).flatMap(([name, node]) => {
      const value = canonical(node);
      return value === undefined || value === null ? [] : [{ name, value }];
    });

  const drawn = (stack: string): (Face & { lang: string }) | undefined => faceOf(detail.id, stack, lang);
  const plain = ({ css, needs, device, another }: Face): Face => ({ css, needs, ...(device ? { device } : {}), ...(another ? { another } : {}) });

  /* colours */
  const colors = buildColorModel(
    values(ast.colors, "colors").flatMap(({ name, value }) => (typeof value === "string" ? [{ name, hex: value }] : [])),
  );

  /* faces: the recorded family roles, in the author's order (registry `typography.family`) */
  const familyOrder = (() => {
    const fam = (authored.typography as Record<string, unknown> | undefined)?.family;
    return fam && typeof fam === "object" ? Object.keys(fam) : [];
  })();
  const fonts: FontFace[] = inAuthorOrder(Object.entries(ast.typography.families), familyOrder).flatMap(([role, node]) => {
    const family = canonical(node);
    if (typeof family !== "string" || !family.trim()) return [];
    const info = lookupFont(family);
    // lookupFont() guesses "Brand-proprietary" for a face it has no record of; that guess is not shown.
    const known = !info.notes?.startsWith("Not in the OMD font registry");
    const live = drawn(family);
    return [{
      role,
      family,
      name: known ? info.name || family : family,
      ...(known ? { license: info.license } : {}),
      ...(known && info.source ? { source: { ...info.source, installable: info.installable } } : {}),
      ...(live && !live.another ? { live: plain(live) } : {}),
    } satisfies FontFace];
  });

  /*
   * A role is drawn in its own recorded face. A role that names no face takes the reference's face
   * only when the reference records exactly one for text; with several, which one it uses is unknown.
   * A face for code or icons is not one of them, and a size for code takes only that of code.
   */
  const FOR_CODE = /(?:^|-)(?:mono|code)(?:-|$)/i, oneOf = (list: readonly FontFace[]) => (new Set(list.map((f) => f.family)).size === 1 ? list[0].family : undefined);
  const code = fonts.filter((f) => FOR_CODE.test(f.role));
  const only = fonts.length === 1 ? fonts[0].family : oneOf(fonts.filter((f) => !code.includes(f) && !/(?:^|-)(?:icons?|emoji|numerals?|numeric)(?:-|$)/i.test(f.role)));
  const ofCode = fonts.length > 1 ? oneOf(code) : undefined;
  const specimenFor = (stack: string): Specimen | undefined => {
    const face = drawn(stack);
    return face ? { ...plain(face), ...sampleFor(firstFamily(stack), lang) } : undefined;
  };

  /* type scale */
  const tierOrder = keysOf("typography").filter((k) => k !== "family");
  const tiers: RecordedTier[] = inAuthorOrder(Object.entries(ast.typography.tiers), tierOrder).flatMap(([key, node]) => {
    if (!node || Array.isArray(node) || typeof node !== "object" || "value" in node) return [];
    const t = node as Readonly<Record<string, ReferenceAstNode>>;
    return [{
      key,
      size: canonical(t.size),
      weight: canonical(t.weight),
      lineHeight: canonical(t.lineHeight),
      tracking: canonical(t.tracking),
      use: canonical(t.use),
      family: canonical(t.family) ?? (FOR_CODE.test(key) && fonts.length > 1 ? ofCode : only),
    }];
  });
  const scale = buildTypeScale(tiers, specimenFor);

  /* distances, corners, shadows */
  const shape = buildShape({
    spacing: values(ast.spacing, "spacing").map((v) => v.value),
    rounded: values(ast.rounded, "rounded").map((v) => v.value),
    shadows: values(ast.shadows, "shadow"),
  });

  /* components: variants as extractTokens() maps them, in the author's order */
  const componentOrder = keysOf("components");
  const variants = extractTokens(detail).components.flatMap((block) =>
    block.variants.map((variant) => ({ type: block.type, variant })),
  );
  const rank = new Map(componentOrder.map((k, i) => [k, i]));
  variants.sort((a, b) => (rank.get(a.variant.name) ?? 1e6) - (rank.get(b.variant.name) ?? 1e6));
  /* the site a part was read on, from the claim of its own values */
  const { claims = [], surfaces = [] } = detail.referenceAst?.evidence ?? {};
  const siteOf = (name: string) => {
    const at = claims.filter((c) => c.claimPath.startsWith(`tokens.components.${name}.`)), claim = at.find((c) => /\.(?:bg|height)$/.test(c.claimPath)) ?? at[0];
    const url = surfaces.find((s) => s.id === claim?.surfaceId)?.url;
    return url && URL.canParse(url) ? new URL(url).hostname.replace(/^www\./, "") : undefined;
  };
  const components = variants.flatMap(({ type, variant }) => {
    const sample = sampleOf(type, variant, (stack) => {
      const face = stack || only ? drawn((stack || only)!) : undefined;
      return face && !face.another ? plain(face) : undefined;
    });
    const site = siteOf(variant.name);
    return sample ? [{ ...sample, ...(site ? { site } : {}) }] : [];
  });

  const told = variants.flatMap(({ type, variant }) => {
    const drawable = components.some((c) => c.name === variant.name && (c.height || c.padding)), button = type === "button" && !drawable ? toldOf(variant) : null, site = siteOf(variant.name);
    return button ? [{ ...button, ...(site ? { site } : {}) }] : [];
  });

  return { colors, fonts, scale, shape, components, told };
}
