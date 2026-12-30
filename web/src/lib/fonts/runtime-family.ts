import { lookupFont } from "@/lib/font-registry";

export const SYSTEM_FONT_STACK =
  "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

export type RuntimeFontMode = "real" | "system" | "unavailable";

export interface RuntimeFontResolution {
  readonly requestedFamily: string;
  readonly cssFamily: string;
  readonly mode: RuntimeFontMode;
  readonly stylesheetHref: string | null;
  readonly label: string;
}

function firstFamily(family: string): string {
  return family.split(",")[0]?.replace(/['"]/g, "").trim() || "System";
}

function quotedFamily(family: string): string {
  if (/^(?:var\(|ui-|system-ui|sans-serif|serif|monospace|-apple-system)/i.test(family)) return family;
  return `"${family.replace(/"/g, "")}"`;
}

/** Turn the semantic DESIGN.md family into valid browser CSS. */
export function cssFontFamily(family?: string): string | undefined {
  if (!family) return undefined;
  const normalized = family.trim();
  if (/^(?:system|system ui|system-ui)$/i.test(normalized)) return SYSTEM_FONT_STACK;
  if (normalized.includes(",")) return normalized;
  return `${quotedFamily(normalized)}, ${SYSTEM_FONT_STACK}`;
}

/**
 * The weights Google Fonts serves for each face this site draws in, checked one by one on 2026-12-28. A request outside a
 * face's own range is refused whole, and the browser then sets the text in the next face without saying so. So a face
 * that is not in this list counts as one that does not load.
 */
const GOOGLE_WEIGHTS: Readonly<Record<string, string>> = {
  "DM Mono": "300;400;500",
  "DM Sans": "100..900",
  "IBM Plex Sans": "100..700",
  Inconsolata: "200..900",
  Inter: "100..900",
  "JetBrains Mono": "100..800",
  "LINE Seed JP": "100;400;700;800",
  Manrope: "200..800",
  "Noto Sans": "100..900",
  "Noto Sans JP": "100..900",
  "Noto Sans KR": "100..900",
  "Noto Sans SC": "100..900",
  "Noto Sans TC": "100..900",
  "Noto Sans Thai": "100..900",
  "Open Sans": "300..800",
  Outfit: "100..900",
  "Plus Jakarta Sans": "200..800",
  Poppins: "100;200;300;400;500;600;700;800;900",
  Roboto: "100..900",
  "Roboto Mono": "100..700",
  "Source Code Pro": "200..900",
  "Space Mono": "400;700",
  "Work Sans": "100..900",
};

/** The one stylesheet a face is loaded from, and the family name inside it, which is what CSS has to ask for. */
export function webFace(name: string): { href: string; family: string } | null {
  if (/^Pretendard(?: Variable)?$/i.test(name)) {
    return { href: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css", family: "Pretendard Variable" };
  }
  const family = lookupFont(name).name;
  const weights = GOOGLE_WEIGHTS[family];
  return weights ? { href: `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weights}&display=swap`, family } : null;
}

/** San Francisco is not served to anybody, but it is the interface face of every Apple device, which shows it by this name. */
const APPLE_FACE = /^(?:SF Pro(?: Display| Text)?|San Francisco)$/i;

/**
 * Resolve what the builder can honestly render. Proprietary/unhosted faces are
 * marked unavailable; the preview never substitutes a different typeface.
 */
export function resolveRuntimeFont(family: string): RuntimeFontResolution {
  const requestedFamily = firstFamily(family);
  const info = lookupFont(requestedFamily);
  if (APPLE_FACE.test(requestedFamily)) {
    return { requestedFamily, cssFamily: `"${requestedFamily}", -apple-system, BlinkMacSystemFont, sans-serif`, mode: "system", stylesheetHref: null, label: "Rendered with the device's own San Francisco" };
  }
  if (/^(?:system|system ui(?: stack)?|system-ui)$/i.test(requestedFamily) || info.license === "System") {
    const isSemanticSystem = /^(?:system|system ui(?: stack)?|system-ui)$/i.test(requestedFamily);
    return {
      requestedFamily,
      cssFamily: isSemanticSystem ? SYSTEM_FONT_STACK : cssFontFamily(requestedFamily)!,
      mode: "system",
      stylesheetHref: null,
      label: "Rendered with the OS-native System UI stack",
    };
  }

  const face = webFace(requestedFamily);
  if (face) {
    return {
      requestedFamily,
      cssFamily: cssFontFamily(face.family)!,
      mode: "real",
      stylesheetHref: face.href,
      label: "Live webfont loaded in preview",
    };
  }

  const reason = info.license === "Brand-proprietary"
    ? "brand font is not publicly distributed"
    : info.license === "Proprietary"
      ? "commercial font is not publicly licensed"
      : "a verified browser-loadable source is unavailable";
  return {
    requestedFamily,
    cssFamily: "inherit",
    mode: "unavailable",
    stylesheetHref: null,
    // G3 (owner, 2026-10-13): whatever renders in its place is labelled. The
    // specimen inherits the page font, which is neither the brand face nor a
    // measured substitute.
    label: `Live preview unavailable (${reason}). Shown in the page font, which is not the brand face; no measured substitute is chosen.`,
  };
}
