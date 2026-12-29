import { describe, expect, it } from "vitest";
import { checkV3, contrastOnKnownGround, PLATFORMS } from "../scripts/lib/design-md-v3-check.mjs";
import { parseV3 } from "../scripts/lib/design-md-v3.mjs";
import { buildBrief } from "@/lib/brief/brief";

/** spec/design-md-v3.md §6.2–6.3: `platforms` and `alternatives` are optional, so an old file and an old reader both stay valid. */
const LABEL = "substitute — not the brand face";
const lint = { summary: { errors: 0, warnings: 0, infos: 0 }, findings: [] };
const choice = { family: "Noto Sans KR", provider: "google", label: LABEL };
const more = { family: "Asta Sans", provider: "google", label: LABEL, licence: "OFL-1.1", why: "The nearest in width." };
const metrics = { xHeightRatio: 0.9, avgAdvance: 0.8, weightRange: "100–900", classification: "grotesk", delta: { record: "r.json" } };
const file = (face: object) => `---\n${JSON.stringify({ name: "Acme", colors: { primary: "#112233" }, fonts: { roles: { ui: "Acme Sans" }, faces: { "Acme Sans": face } } })}\n---\n\n## Overview\n\nAcme.\n`;
const sidecar = (alternatives?: object) => ({ claimPaths: "design-md-v3", verification_v2: { claims: {} }, fonts: { substitutes: { "Acme Sans": { hangul: { ...choice, metrics } } }, ...(alternatives ? { alternatives: { "Acme Sans": alternatives } } : {}) } });
const measured = { hangul: [{ ...more, reason: { en: more.why, ko: "너비가 가장 가깝습니다." }, metrics }] };
const check = (face: object, side: object) => checkV3({ text: file(face), sidecar: side, lint });

describe("optional font fields", () => {
  it("accepts a file without them, as every file was before", () => {
    expect(check({ scripts: ["hangul"], substitutes: { hangul: choice } }, sidecar())).toEqual([]);
  });

  it("accepts them when each face is labelled, licensed, explained and measured", () => {
    expect(check({ platforms: ["ios", "web"], substitutes: { hangul: choice }, alternatives: { hangul: [more] } }, sidecar(measured))).toEqual([]);
  });

  it("changes nothing for a reader that does not know them", () => {
    const read = (face: object) => {
      const { frontmatter } = parseV3(file(face)) as { frontmatter: Record<string, unknown> };
      return buildBrief({ id: "acme", country: "US", name: "Acme", status: "verified_v2", verifiedAt: "2026-12-29", urls: { page: "p", raw: "r" }, frontmatter, sections: [], substituteMeasurements: sidecar().fonts.substitutes }).text;
    };
    expect(read({ substitutes: { hangul: choice }, alternatives: { hangul: [more] } })).toBe(read({ substitutes: { hangul: choice } }));
  });

  it("refuses an alternative that is unlabelled, unexplained or unmeasured, or has no choice before it", () => {
    const wrong = (face: object, side: object) => check(face, side).join("; ");
    expect(wrong({ substitutes: { hangul: choice }, alternatives: { hangul: [{ ...more, label: "nice" }] } }, sidecar(measured))).toContain("missing label");
    expect(wrong({ substitutes: { hangul: choice }, alternatives: { hangul: [{ ...more, why: "" }] } }, sidecar(measured))).toContain("no why");
    expect(wrong({ substitutes: { hangul: choice }, alternatives: { hangul: [more] } }, sidecar())).toContain("no measurement of Asta Sans");
    expect(wrong({ substitutes: { hangul: choice }, alternatives: { latin: [more] } }, sidecar({ latin: measured.hangul }))).toContain("no choice in substitutes");
  });

  it("knows only the platforms of the spec", () => {
    expect(check({ platforms: ["phone"] }, sidecar()).join()).toContain(PLATFORMS.join(", "));
  });
});

describe("contrast warnings", () => {
  const pair = (fg: string, bg: string) => ({ rule: "contrast-ratio", path: "components.chip", message: `textColor (${fg}) on backgroundColor (${bg}) has contrast ratio 1.27:1, below WCAG AA minimum of 4.5:1.` });
  const report = (...findings: object[]) => ({ summary: { errors: 0, warnings: findings.length, infos: 0 }, findings });

  it("asks a file to state a pair of two opaque colours, and says nothing of one it can see through", () => {
    expect(contrastOnKnownGround(report(pair("#1f1f1f", "#00000000"), pair("#00000080", "#ffffff"), pair("#ffffff", "#ff6600")))).toEqual([pair("#ffffff", "#ff6600")]);
    expect(checkV3({ text: file({}), sidecar: undefined, lint: report(pair("#1f1f1f", "#00000000")) })).toEqual([]);
    expect(checkV3({ text: file({}), sidecar: undefined, lint: report(pair("#ffffff", "#ff6600")) }).join()).toContain("contrast");
  });
});
