import { describe, expect, it } from "vitest";
import type { ComponentVariant } from "@/lib/extract-tokens";
import {
  buildColorModel,
  buildShape,
  buildTypeScale,
  cssGradient,
  cssShadow,
  cssValue,
  inAuthorOrder,
  isColorLiteral,
  lineHeightOf,
  paintOf,
  parseFontShorthand,
  recordedPadding,
  recordedRadius,
  sampleOf,
  trackingOf,
} from "./recorded";

const none = () => undefined;
const v = (name: string, fields: Partial<ComponentVariant>): ComponentVariant => ({ name, extras: {}, ...fields });

describe("distances, corners and shadows", () => {
  it("are what the file records, from small to large, once each", () => {
    const shape = buildShape({
      spacing: [16, "4px", 16, 0], rounded: ["9999px", "8px", 4, "8px", "0 8px 8px 0", "50%", "var(--r)"],
      shadows: [{ name: "flat", value: "none" }, { name: "card", value: "0 2px 8px rgba(0,0,0,.1)" }, { name: "again", value: "0 2px 8px rgba(0,0,0,.1)" }, { name: "sheet", value: "soft top shadow over rgba(0,0,0,0.5) scrim" }],
    });
    expect(shape).toEqual({ spacing: [4, 16], corners: ["4px", "8px", "9999px", "50%"], shadows: [{ name: "card", css: "0 2px 8px rgba(0,0,0,.1)" }] });
  });
});

describe("colours", () => {
  it("keeps the author's order, draws the primary large and groups the rest by what their keys say", () => {
    const m = buildColorModel([
      { name: "primary", hex: "#0096fa" },
      { name: "primary-hover", hex: "#0086e0" },
      { name: "canvas", hex: "#ffffff" },
      { name: "text-muted", hex: "#474747" },
      { name: "on-primary", hex: "#ffffff" },
      { name: "engagement-red", hex: "#ff4060" },
      { name: "success", hex: "#b1cc29" },
      { name: "link", hex: "#3d7699" },
    ])!;
    expect(m.lead).toEqual({ name: "primary", hex: "#0096fa" });
    expect(m.groups.map((g) => [g.key, g.swatches.map((s) => s.name)])).toEqual([
      ["brand", ["primary-hover"]],
      ["surface", ["canvas", "text-muted", "on-primary"]],
      ["status", ["success"]],
      ["other", ["engagement-red", "link"]],
    ]);
    expect(m.ramps).toEqual([]);
  });

  it("draws a numbered hue as one ramp in numeric order, whatever order the keys arrive in", () => {
    const m = buildColorModel([
      { name: "blue100", hex: "#c9e2ff" },
      { name: "blue50", hex: "#e8f3ff" },
      { name: "blue900", hex: "#194aa6" },
      { name: "blue500", hex: "#3182f6" },
      { name: "red1", hex: "#ff0000" },
      { name: "red2", hex: "#ee0000" },
    ])!;
    expect(m.ramps).toEqual([
      {
        hue: "blue",
        steps: [
          { step: "50", name: "blue50", hex: "#e8f3ff" },
          { step: "100", name: "blue100", hex: "#c9e2ff" },
          { step: "500", name: "blue500", hex: "#3182f6" },
          { step: "900", name: "blue900", hex: "#194aa6" },
        ],
      },
    ]);
    // Two steps are not a scale: they stay ordinary swatches.
    expect(m.groups.flatMap((g) => g.swatches.map((s) => s.name))).toEqual(["red1", "red2"]);
  });

  it("takes the main colour only where a name says so: primary or brand, else the one brand colour named after its hue", () => {
    expect(buildColorModel([{ name: "brand-red", hex: "#ff0038" }, { name: "on-brand", hex: "#ffffff" }])!.lead?.name).toBe("brand-red");
    expect(buildColorModel([{ name: "primary-hover", hex: "#111111" }, { name: "accent", hex: "#533afd" }])!.lead).toBeNull();
    // A link is a link, and of two brand hues neither is called the main one.
    expect(buildColorModel([{ name: "brand-link", hex: "#055393" }])!.lead).toBeNull();
    expect(buildColorModel([{ name: "brand-red", hex: "#ff0038" }, { name: "brand-blue", hex: "#0067ac" }])!.lead).toBeNull();
    const silent = buildColorModel([{ name: "canvas", hex: "#ffffff" }, { name: "ink", hex: "#000000" }])!;
    expect(silent.lead).toBeNull();
    expect(silent.groups.map((g) => g.key)).toEqual(["surface"]);
  });

  it("is absent when nothing is recorded", () => {
    expect(buildColorModel([])).toBeNull();
    expect(buildColorModel([{ name: "x", hex: "rebeccapurple" }])).toBeNull();
  });
});

describe("type scale", () => {
  it("keeps every role with a size, largest first, and shows weight only when recorded", () => {
    const steps = buildTypeScale(
      [
        { key: "body", size: 16, weight: 400, lineHeight: "24px" },
        { key: "t1", size: "30px", lineHeight: "40px" },
        { key: "h1", size: 36, weight: 700, lineHeight: "54px" },
        { key: "caption", size: 12, weight: 400 },
        { key: "broken", size: "clamp(1rem, 2vw, 2rem)" },
      ],
      none,
    );
    expect(steps.map((s) => s.name)).toEqual(["h1", "t1", "body", "caption"]);
    expect(steps[1]).toEqual({ name: "t1", size: 30, lineHeight: { css: "40px", label: "40px" } });
  });

  it("reads a bare line height above 4 as pixels and a smaller one as a ratio", () => {
    expect(lineHeightOf(40)).toEqual({ css: "40px", label: "40px" });
    expect(lineHeightOf(1.25)).toEqual({ css: "1.25", label: "1.25" });
    expect(lineHeightOf("150%")).toEqual({ css: "150%", label: "150%" });
    expect(lineHeightOf("tall")).toBeUndefined();
  });

  it("applies letter-spacing only when the reference gives a unit", () => {
    expect(trackingOf("-0.02em")).toEqual({ css: "-0.02em", label: "-0.02em" });
    expect(trackingOf(0.13)).toEqual({ label: "0.13" });
    expect(trackingOf("0")).toBeUndefined();
    expect(trackingOf(0)).toBeUndefined();
  });

  it("sets a specimen only in a face that loads, and only for a role with a recorded weight", () => {
    const face = (stack: string) => (stack === "Inter" ? { css: '"Inter"', needs: ["Inter"], text: "Aa", lang: "en" } : undefined);
    const steps = buildTypeScale(
      [
        { key: "a", size: 20, weight: 600, family: "Inter" },
        { key: "b", size: 18, family: "Inter" },
        { key: "c", size: 16, weight: 400, family: "Brand Sans" },
      ],
      face,
    );
    expect(steps.map((s) => Boolean(s.specimen))).toEqual([true, false, false]);
  });
});

describe("recorded values as CSS", () => {
  it("reads a radius as written and never invents one", () => {
    expect(["full", "9999px", "16", 4, "50%", "6px 6px 0 0"].map((v) => recordedRadius(v))).toEqual(["9999px", "9999px", "16px", "4px", "50%", "6px 6px 0px 0px"]);
    expect(recordedRadius("soft")).toBeUndefined();
    expect(recordedRadius(undefined)).toBeUndefined();
  });

  it("drops a trailing note but keeps the brackets of a colour", () => {
    expect(cssValue("1px solid #eee (cards)")).toBe("1px solid #eee");
    expect(cssValue("1px solid rgba(26, 28, 32, 0.118)")).toBe("1px solid rgba(26, 28, 32, 0.118)");
  });

  it("draws a shadow only when it is plain CSS", () => {
    expect(cssShadow("0 2px 16px rgba(0,0,0,.2)")).toBe("0 2px 16px rgba(0,0,0,.2)");
    expect(cssShadow("rgba(0, 0, 0, 0.4) 0px 2px 4px 0px, inset 0 0 0 1px #23252a")).toBeDefined();
    expect(cssShadow("none")).toBe("none");
    expect(cssShadow("soft drop under cards")).toBeUndefined();
  });
});

describe("components", () => {
  it("draws a state only when its whole recorded value reads as CSS", () => {
    expect(isColorLiteral("rgba(0,0,0,0.08)")).toBe(true);
    expect(isColorLiteral("fg #ff0038")).toBe(false);
    const rest = { fill: "#ff6600", text: "#ffffff" };
    expect(paintOf("hover", "#0090f0", rest)).toEqual({ fill: "#0090f0" });
    expect(paintOf("hover", "bg #f3f4f5; fg #1a1c20", rest)).toEqual({ fill: "#f3f4f5", text: "#1a1c20" });
    expect(paintOf("pressed", "overlay #ffffff at 0.08 via ::before", rest)).toEqual({ fill: "color-mix(in srgb, #ffffff 8%, #ff6600)" });
    expect(paintOf("focus", "outline 2px solid #0066cc; offset 2px", rest)).toEqual({ outline: "2px solid #0066cc", outlineOffset: "2px" });
    expect(paintOf("disabled", "bg #f3f4f5 fg #d1d3d8", rest)).toEqual({ fill: "#f3f4f5", text: "#d1d3d8" });
    // One part that does not read as CSS, and nothing is drawn: a description is never half read.
    expect(paintOf("hover", "bg #f3f4f5; lifts slightly", rest)).toBeNull();
    expect(paintOf("hover", "#273951 text with #95a4ba border", rest)).toBeNull();
  });

  it("does not guess what a bare colour changes: not on focus, not on a control with no fill", () => {
    expect(paintOf("focus", "#0096fa", { fill: "#ffffff" })).toBeNull();
    expect(paintOf("hover", "#0096fa", { fill: "transparent" })).toBeNull();
    expect(paintOf("hover", "#0096fa", {})).toBeNull();
  });

  it("keeps the states in one order and leaves out one that looks like rest", () => {
    const s = sampleOf(
      "button",
      v("button-primary", { bg: "#0096fa", fg: "#ffffff", radius: "9999", hover: "#0090f0", focus: "0 0 0 1px #8ac0ff ring on :focus-visible", disabled: "#0096fa", extras: { pressed: "#007ed2" } }),
      none,
    )!;
    expect(s.states).toEqual([
      { key: "hover", paint: { fill: "#0090f0" } },
      { key: "pressed", paint: { fill: "#007ed2" } },
    ]);
    expect(s.radius).toBe("9999px");
  });

  it("draws a variant only from its own recorded values", () => {
    // no radius
    expect(sampleOf("button", v("a", { bg: "#000000", fg: "#ffffff" }), none)).toBeNull();
    // a clear control with no outline draws nothing
    expect(sampleOf("button", v("b", { bg: "transparent", fg: "#111111", radius: "0px" }), none)).toBeNull();
    // an outline with no width draws nothing
    expect(sampleOf("button", v("c", { bg: "#ffffff", border: "0px #d4dee9", radius: "8" }), none)).toBeNull();
    // a clear control with a real outline is drawn
    expect(sampleOf("button", v("d", { bg: "transparent", fg: "#111111", border: "1px #cccccc", radius: "0px" }), none)?.borderCss).toBe("1px solid #cccccc");
  });

  it("sets a label in the face the component records only when it loads", () => {
    expect(parseFontShorthand("17px / 400 Noto Sans KR")).toEqual({ size: 17, weight: 400, family: "Noto Sans KR" });
    expect(parseFontShorthand("14px/400/20px operating-system stack")).toEqual({ size: 14, weight: 400, family: "operating-system stack" });
    const loads = (f: string | undefined) => (f === "Noto Sans KR" ? { css: '"Noto Sans KR"', needs: ["Noto Sans KR"] } : undefined);
    const a = sampleOf("button", v("kr", { bg: "#ffffff", fg: "#999999", border: "1px solid #eeeeee", radius: "50px", font: "17px / 400 Noto Sans KR" }), loads)!;
    const b = sampleOf("button", v("os", { bg: "#ff9100", fg: "#ffffff", radius: "4", font: "18px/700/42px operating-system stack" }), loads)!;
    expect(a.family?.css).toBe('"Noto Sans KR"');
    expect(b.family).toBeUndefined();
    expect(b.fontSize).toBe(18);
  });
});

it("keeps a recorded padding as it is, zero too, and takes no description for one", () => {
  expect(["0px 16px", "0", "10px", "3px 11px", "0px 4px (label)"].map((p) => recordedPadding(p))).toEqual(["0px 16px", "0px", "10px", "3px 11px", "0px 4px"]);
  expect(["48px height", "16x24", "16-24px", undefined].map((p) => recordedPadding(p))).toEqual([undefined, undefined, undefined, undefined]);
});

it("reads a gradient only when the whole value is one", () => {
  expect(cssGradient("linear-gradient(140deg, #ff5a00 30%, #fd7931 70%)")).toBe("linear-gradient(140deg, #ff5a00 30%, #fd7931 70%)");
  expect(cssGradient("linear-gradient(89deg, rgb(0, 161, 248) 0.78%, rgb(127, 56, 253) 99.22%)")).toContain("89deg");
  for (const prose of ["radial gradient #64cedb to #15a6b7", "linear-gradient #3e97d3 → #1074cc", "linear-gradient(90deg, #111111, #222222) on hover", undefined]) expect(cssGradient(prose)).toBeUndefined();
});

it("orders entries by the author's keys and keeps unlisted ones after them", () => {
  expect(inAuthorOrder([["b", 1], ["z", 2], ["a", 3]], ["a", "b"]).map(([k]) => k)).toEqual(["a", "b", "z"]);
});
