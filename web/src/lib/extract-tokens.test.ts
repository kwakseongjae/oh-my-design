import { describe, it, expect } from "vitest";
import {
  applyOverrides,
  buildStructuredHierarchy,
  extractTokens,
  type ParsedTokens,
  type PreviewOverrides,
} from "./extract-tokens";
import type { ReferenceAstTokens } from "./references/schema";

// Minimal synthetic token set used for preview fidelity matrix. Keeps the
// tests independent from reference DESIGN.md changes.
function makeTokens(): ParsedTokens {
  return {
    identity: {
      name: "Test",
      primary: "#6366f1",
      background: "#ffffff",
      foreground: "#0a0a0a",
      accent: "#ef4444",
      border: "#e5e7eb",
      mood: "calm",
    },
    typography: {
      family: "Inter",
      mono: undefined,
      headingWeight: "600",
      weights: [400, 500, 600, 700],
      sizes: [12, 14, 16, 20, 24, 32, 48],
      hierarchy: [
        { role: "Display",   label: "Display XXL",  sampleText: "x", fontSize: 48, fontWeight: 600, lineHeight: 1.25, letterSpacing: "0" },
        { role: "Heading 1", label: "Heading XL",   sampleText: "x", fontSize: 32, fontWeight: 600, lineHeight: 1.25, letterSpacing: "0" },
        { role: "Heading 2", label: "Heading L",    sampleText: "x", fontSize: 24, fontWeight: 600, lineHeight: 1.4,  letterSpacing: "0" },
        { role: "Body",      label: "Body M",       sampleText: "x", fontSize: 16, fontWeight: 400, lineHeight: 1.5,  letterSpacing: "0" },
        { role: "Small",     label: "Small S",      sampleText: "x", fontSize: 14, fontWeight: 400, lineHeight: 1.5,  letterSpacing: "0", muted: true },
        { role: "Caption",   label: "Caption XS",   sampleText: "x", fontSize: 12, fontWeight: 400, lineHeight: 1.5,  letterSpacing: "0", muted: true },
        { role: "Smallest",  label: "Smallest XXS", sampleText: "x", fontSize: 10, fontWeight: 500, lineHeight: 1.5,  letterSpacing: "0.06em", muted: true },
      ],
      fonts: [],
    },
    radii: { button: "8px", input: "8px", card: "8px", dialog: "8px", badge: "8px" },
    radiusScale: [
      { element: "buttons", value: "8px" },
      { element: "inputs",  value: "8px" },
      { element: "cards",   value: "8px" },
      { element: "dialogs", value: "8px" },
      { element: "badges",  value: "8px" },
    ],
    palette: ["#6366f1"],
    paletteRoles: [
      { hex: "#6366f1", name: "Indigo", category: "brand", description: "Primary." },
    ],
    spacing: [4, 8, 12, 16, 24, 32],
    spacingScale: [4, 8, 12, 16, 24, 32].map((v) => ({ value: v })),
    functionalSpacing: { density: "comfortable", baseUnit: 4, sectionGap: 24, cardPadding: 16, elementGap: 8 },
    borders: [],
    components: [],
    shadows: [
      { name: "Subtle",  value: "0 1px 2px rgba(0,0,0,0.05)" },
      { name: "Default", value: "0 1px 3px rgba(0,0,0,0.1)" },
    ],
    guidelines: [],
  };
}

// ── Preview fidelity matrix ───────────────────────────────────────
//
// Every wizard input that is expected to alter the builder step-3 preview
// must be observable in the ParsedTokens that applyOverrides returns. The
// preview renderer (removed 2026-12-28; the brand page draws components now)
// consumes these fields directly, so asserting them covers the user-visible
// result without booting a DOM. If a future change silently drops one of
// these dimensions, the matching case fails.
describe("applyOverrides (preview) – wizard fidelity matrix", () => {
  const base = makeTokens();

  it("returns tokens unchanged when overrides is undefined", () => {
    const out = applyOverrides(base, undefined);
    expect(out).toBe(base);
  });

  it("primaryColor override flows into identity.primary", () => {
    const out = applyOverrides(base, { primaryColor: "#22c55e" });
    expect(out.identity.primary).toBe("#22c55e");
  });

  it("empty-string primaryColor keeps the reference default (skip-wizard / as-is)", () => {
    const out = applyOverrides(base, { primaryColor: "" } as PreviewOverrides);
    expect(out.identity.primary).toBe("#6366f1");
  });

  it("borderRadius override cascades to button + input + card + dialog + badge", () => {
    const out = applyOverrides(base, { borderRadius: "4px" });
    expect(out.radii.button).toBe("4px");
    expect(out.radii.input).toBe("4px");
    expect(out.radii.card).toBe("4px");
    expect(out.radii.dialog).toBe("4px");
    expect(out.radii.badge).toBe("4px");
  });

  it("borderRadius caps card/dialog at 16px and badge at 8px on pill systems", () => {
    const out = applyOverrides(base, { borderRadius: "9999px" });
    expect(out.radii.button).toBe("9999px");
    expect(out.radii.card).toBe("16px");
    expect(out.radii.dialog).toBe("16px");
    expect(out.radii.badge).toBe("8px");
  });

  it("fontFamily override flows into typography.family", () => {
    const out = applyOverrides(base, { fontFamily: "Geist" });
    expect(out.typography.family).toBe("Geist");
    expect(out.typography.fonts).toEqual([{ raw: "Geist", role: "builder override" }]);
    expect(out.typography.hierarchy.every((tier) => tier.fontFamily === "Geist")).toBe(true);
  });

  it("headingWeight override applies to Display / Heading 1 / Heading 2 tiers only", () => {
    const out = applyOverrides(base, { headingWeight: "800" });
    const weights = Object.fromEntries(out.typography.hierarchy.map((t) => [t.role, t.fontWeight]));
    expect(weights["Display"]).toBe(800);
    expect(weights["Heading 1"]).toBe(800);
    expect(weights["Heading 2"]).toBe(800);
    // Body and below must NOT be rewritten by headingWeight.
    expect(weights["Body"]).toBe(400);
    expect(weights["Small"]).toBe(400);
  });

  it("buttonStyle=rounded forces pill button radius regardless of borderRadius", () => {
    const out = applyOverrides(base, {
      borderRadius: "4px",
      stylePreferences: { buttonStyle: "rounded" },
    });
    expect(out.radii.button).toBe("9999px");
  });

  it("buttonStyle=sharp clamps button radius to <=4px even with a large borderRadius", () => {
    const out = applyOverrides(base, {
      borderRadius: "16px",
      stylePreferences: { buttonStyle: "sharp" },
    });
    expect(out.radii.button).toBe("4px");
  });

  it("inputStyle=underline zeroes the input radius (decouples from button system)", () => {
    const out = applyOverrides(base, {
      borderRadius: "12px",
      stylePreferences: { inputStyle: "underline" },
    });
    expect(out.radii.input).toBe("0px");
    expect(out.radii.button).toBe("12px");
  });

  it("inputStyle=bordered keeps input radius aligned with buttons", () => {
    const out = applyOverrides(base, {
      borderRadius: "12px",
      stylePreferences: { inputStyle: "bordered" },
    });
    expect(out.radii.input).toBe("12px");
  });

  it("cardStyle=bordered replaces shadows[0] with a flat 'none' recipe", () => {
    const out = applyOverrides(base, { stylePreferences: { cardStyle: "bordered" } });
    expect(out.shadows[0]).toEqual({ name: "Flat", value: "none" });
  });

  it("cardStyle=elevated leaves the reference's original shadows intact", () => {
    const out = applyOverrides(base, { stylePreferences: { cardStyle: "elevated" } });
    expect(out.shadows).toEqual(base.shadows);
  });

  // density is consumed by the renderer (resolveDensity → cardPad, fieldGap),
  // not by applyOverrides itself. It still must survive the token merge so the
  // preview component can read it from the same stylePreferences object.
  // This test locks in the contract that we don't accidentally strip it.
  it("density preference is preserved (renderer reads stylePreferences directly)", () => {
    const prefs = { density: "compact" } as const;
    const out = applyOverrides(base, { stylePreferences: prefs });
    // applyOverrides does not attach prefs to the returned tokens; the caller
    // passes `preferences` straight to the section components. Guard that at
    // least the identity of the input object is stable for the caller.
    expect(prefs.density).toBe("compact");
    // And that applyOverrides didn't mutate it as a side-effect.
    expect(Object.isFrozen(prefs) || prefs.density === "compact").toBe(true);
    void out;
  });

  // Full stack combination — mirrors the "all dimensions at once" case in
  // the DESIGN.md matrix. Ensures preview and DESIGN.md agree on conflict
  // resolution (rounded wins over borderRadius, underline wins over
  // borderRadius for input radius).
  it("all wizard dimensions combined produce a coherent preview token set", () => {
    const out = applyOverrides(base, {
      primaryColor: "#22c55e",
      fontFamily: "Geist",
      headingWeight: "700",
      borderRadius: "10px",
      stylePreferences: {
        buttonStyle: "rounded",
        inputStyle: "underline",
        cardStyle: "bordered",
        density: "compact",
      },
    });
    expect(out.identity.primary).toBe("#22c55e");
    expect(out.typography.family).toBe("Geist");
    expect(out.radii.button).toBe("9999px");       // rounded wins over 10px
    expect(out.radii.input).toBe("0px");           // underline zeros it
    expect(out.radii.card).toBe("16px");           // pill cap for cards
    expect(out.shadows[0]).toEqual({ name: "Flat", value: "none" }); // bordered
    expect(out.typography.hierarchy[0].fontWeight).toBe(700);
  });
});

describe("buildStructuredHierarchy", () => {
  it("renders exact frontmatter roles instead of a generic fallback scale", () => {
    const value = (claimPath: string, scalar: string | number) => ({
      value: scalar,
      claimPath,
      origin: "frontmatter" as const,
      confidence: "high" as const,
    });
    const tiers = {
      "marketing-hero": {
        size: value("tokens.typography.marketing-hero.size", 70),
        weight: value("tokens.typography.marketing-hero.weight", 700),
        family: value("tokens.typography.marketing-hero.family", "Pretendard Variable"),
        use: value("tokens.typography.marketing-hero.use", "Life on LINE"),
      },
      "body-1": {
        size: value("tokens.typography.body-1.size", 16),
        weight: value("tokens.typography.body-1.weight", 400),
        use: value("tokens.typography.body-1.use", "Messenger body"),
      },
    } as ReferenceAstTokens["typography"]["tiers"];

    expect(buildStructuredHierarchy(tiers)[0].fontFamily).toBe("Pretendard Variable");

    expect(buildStructuredHierarchy(tiers)).toEqual([
      expect.objectContaining({ role: "Marketing Hero", fontSize: 70, fontWeight: 700, sampleText: "Life on LINE" }),
      expect.objectContaining({ role: "Body 1", fontSize: 16, fontWeight: 400, sampleText: "Messenger body", muted: false }),
    ]);
  });
});

describe("canonical preview absence policy", () => {
  it("does not resurrect missing AST groups from persuasive prose", () => {
    const tokens = extractTokens({
      id: "unknown-brand",
      designMd: `## 2. Color Palette\n- Primary \`#ff0000\`\n## 3. Typography Rules\n- **Primary**: \`Made Up Sans\`\n## 4. Component Stylings\n### Button\n**Primary**\n- Background: #ff0000`,
      primary: "#ff0000",
      background: "#ffffff",
      foreground: "#111111",
      fontFamily: "Made Up Sans",
      headingWeight: "700",
      radius: "8px",
      mood: "",
      referenceAst: {
        tokens: {
          colors: {},
          typography: { families: {}, tiers: {} },
          spacing: {},
          rounded: {},
          shadows: {},
          components: {},
        },
      } as never,
    });

    expect(tokens.paletteRoles).toEqual([]);
    expect(tokens.typography.fonts).toEqual([]);
    expect(tokens.typography.hierarchy).toEqual([]);
    expect(tokens.spacingScale).toEqual([]);
    expect(tokens.radiusScale).toEqual([]);
    expect(tokens.shadows).toEqual([]);
    expect(tokens.components).toEqual([]);
  });
});
