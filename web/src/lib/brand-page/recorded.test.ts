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

  it("reads every added state form from real recorded values", () => {
    const rest = { fill: "#091723", text: "#ffffff", border: "1px solid #091723" };
    // Shadows, box-shadows, multi-layer comma lists, shadow none, inset and ring beside other clauses.
    expect(paintOf("hover", "bg rgba(0, 0, 0, 0.06), shadow 0 2px 4px rgba(0, 0, 0, 0.12)", rest)).toEqual({ fill: "rgba(0, 0, 0, 0.06)", shadow: "0 2px 4px rgba(0, 0, 0, 0.12)" });
    expect(paintOf("hover", "border-color: #c4919a; box-shadow: rgba(0, 0, 0, 0.2) 0px 2px 3px -1px", rest)).toEqual({ border: "1px solid #c4919a", shadow: "rgba(0, 0, 0, 0.2) 0px 2px 3px -1px" });
    expect(paintOf("hover", "bg #1c44b2; shadow rgba(0, 0, 0, 0.2) 0px 2px 4px -1px, rgba(0, 0, 0, 0.14) 0px 4px 5px 0px, rgba(0, 0, 0, 0.12) 0px 1px 10px 0px", rest)).toEqual({
      fill: "#1c44b2",
      shadow: "rgba(0, 0, 0, 0.2) 0px 2px 4px -1px, rgba(0, 0, 0, 0.14) 0px 4px 5px 0px, rgba(0, 0, 0, 0.12) 0px 1px 10px 0px",
    });
    expect(paintOf("pressed", "bg #ffffff, label #000000, shadow #ffffff 0px 0px 0px 1.76px, #076bc9 0px 0px 0px 2.88px, rgba(7, 107, 201, 0.1) 0px 0px 0px 4.8px (:hover + :active)", rest)).toEqual({
      fill: "#ffffff",
      text: "#000000",
      shadow: "#ffffff 0px 0px 0px 1.76px, #076bc9 0px 0px 0px 2.88px, rgba(7, 107, 201, 0.1) 0px 0px 0px 4.8px",
    });
    expect(paintOf("focus", "bg #404823, shadow rgba(66, 153, 225, 0.5) 0px 0px 0px 3px, outline #1c1a18 solid 4px offset 3px on :focus-visible", rest)).toEqual({
      fill: "#404823",
      shadow: "rgba(66, 153, 225, 0.5) 0px 0px 0px 3px",
      outline: "4px solid #1c1a18",
      outlineOffset: "3px",
    });
    expect(paintOf("pressed", "bg #2272eb, shadow none (:hover + :active)", rest)).toEqual({ fill: "#2272eb", shadow: "none" });
    expect(paintOf("hover", "inset 0 0 0 1000px rgba(0,0,0,0.2)", rest)).toEqual({ shadow: "inset 0 0 0 1000px rgba(0,0,0,0.2)" });
    expect(paintOf("pressed", "bg #0062cc, border #005cbf, ring rgba(38, 143, 255, 0.5) 0px 0px 0px 3.2px", rest)).toEqual({
      fill: "#0062cc",
      border: "1px solid #005cbf",
      shadow: "rgba(38, 143, 255, 0.5) 0px 0px 0px 3.2px",
    });
    // Overlays laid over the fill.
    expect(paintOf("hover", "shadow 0 2px 4px rgba(3, 199, 90, 0.24); overlay rgba(0, 0, 0, 0.06) via ::before", { fill: "#03a94d" })).toEqual({
      shadow: "0 2px 4px rgba(3, 199, 90, 0.24)",
      fill: "color-mix(in srgb, rgb(0, 0, 0) 6%, #03a94d)",
    });
    expect(paintOf("hover", "overlay ::after behind label #000000 opacity 0→0.04; bg stays #06a96c", { fill: "#06a96c" })).toEqual({
      fill: "color-mix(in srgb, #000000 4%, #06a96c)",
    });
    expect(paintOf("hover", "::before overlay (black) at opacity 0.1", { fill: "#ef7014" })).toEqual({
      fill: "color-mix(in srgb, #000000 10%, #ef7014)",
    });
    expect(paintOf("hover", "White ::before overlay opacity 0.2; base background unchanged.", { fill: "#da3734" })).toEqual({
      fill: "color-mix(in srgb, #ffffff 20%, #da3734)",
    });
    expect(paintOf("hover", "overlay layer #171719 opacity 0 → 0.075", { fill: "#0066ff" })).toEqual({
      fill: "color-mix(in srgb, #171719 7.5%, #0066ff)",
    });
    // Words for bg, fg, combined clauses and `+` separators.
    expect(paintOf("hover", "background #f4f8fb", rest)).toEqual({ fill: "#f4f8fb" });
    expect(paintOf("hover", "background-color: #7700ff; color: #ffffff", rest)).toEqual({ fill: "#7700ff", text: "#ffffff" });
    expect(paintOf("hover", "foreground #111111", rest)).toEqual({ text: "#111111" });
    expect(paintOf("active", "bg #fb355e + text #fafafa", rest)).toEqual({ fill: "#fb355e", text: "#fafafa" });
    expect(paintOf("hover", "bg #f4f4f5, label #0f0f0f", rest)).toEqual({ fill: "#f4f4f5", text: "#0f0f0f" });
    expect(paintOf("pressed", "#f4f7fa background with #3c4f69 text and #d4dee9 border", rest)).toEqual({
      fill: "#f4f7fa",
      text: "#3c4f69",
      border: "1px solid #d4dee9",
    });
    expect(paintOf("hover", "bg and border #2c3a43", rest)).toEqual({ fill: "#2c3a43", border: "1px solid #2c3a43" });
    expect(paintOf("hover", "bg #eef6ff; fg and border #102654; transform translateY(-2px)", rest)).toEqual({
      fill: "#eef6ff",
      text: "#102654",
      border: "1px solid #102654",
      transform: "translateY(-2px)",
    });
    // Before and after (`->` / `→`) — last value wins.
    expect(paintOf("pressed", "self bg: rgb(0, 104, 255) -> rgb(0, 83, 204); self border: 1px solid rgb(0, 104, 255) -> 1px solid rgb(0, 83, 204)", rest)).toEqual({
      fill: "rgb(0, 83, 204)",
      border: "1px solid rgb(0, 83, 204)",
    });
    expect(paintOf("pressed", "self bg: rgb(44, 105, 255) -> rgb(234, 240, 255); fg: rgb(255, 255, 255) -> rgb(15, 30, 210) (self, label); self border: 1px solid rgb(44, 105, 255) -> 1px solid rgb(234, 240, 255)", rest)).toEqual({
      fill: "rgb(234, 240, 255)",
      text: "rgb(15, 30, 210)",
      border: "1px solid rgb(234, 240, 255)",
    });
    expect(paintOf("hover", "opacity 1 → 0.85 (bg unchanged)", rest)).toEqual({ opacity: 0.85 });
    // Border recolour (with recorded border), explicit width, and none.
    expect(paintOf("focus", "border #00512a", { fill: "#ffffff", border: "1px solid #eeeeee" })).toEqual({ border: "1px solid #00512a" });
    expect(paintOf("focus", "#0A449B border", { fill: "#f8f8f8", border: "1px solid transparent" })).toEqual({ border: "1px solid #0A449B" });
    expect(paintOf("focus", "border 2px #1a1c20", { border: "1px solid #cccccc" })).toEqual({ border: "2px solid #1a1c20" });
    expect(paintOf("focus", "1px solid #ffffff border and box-shadow 0px 0px 0px 3px #ff5000.", { fill: "#ff5000" })).toEqual({
      border: "1px solid #ffffff",
      shadow: "0px 0px 0px 3px #ff5000",
    });
    expect(paintOf("hover", "bg #ff0600, fg #ffffff, border none", rest)).toEqual({ fill: "#ff0600", text: "#ffffff", border: "none" });
    // Outlines in all recorded word orders and offsets.
    expect(paintOf("focus", "self outline: none -> rgb(36, 89, 230) solid 2px off 2px", rest)).toEqual({ outline: "2px solid rgb(36, 89, 230)", outlineOffset: "2px" });
    expect(paintOf("focus", "outline: rgb(0, 102, 245) solid 1px off 0px", rest)).toEqual({ outline: "1px solid rgb(0, 102, 245)", outlineOffset: "0px" });
    expect(paintOf("focus", "2px solid #0066f5 outline, offset 2px", rest)).toEqual({ outline: "2px solid #0066f5", outlineOffset: "2px" });
    expect(paintOf("focus", "border #ffffff, outline #435ee5 solid 2px on :focus-visible", { fill: "#e60023", border: "2px solid transparent" })).toEqual({
      border: "2px solid #ffffff",
      outline: "2px solid #435ee5",
    });
    expect(paintOf("focus", "2px solid #6e49da outline at 2px offset", rest)).toEqual({ outline: "2px solid #6e49da", outlineOffset: "2px" });
    expect(paintOf("focus", "3px dashed #e76454 outline with 0px offset.", rest)).toEqual({ outline: "3px dashed #e76454", outlineOffset: "0px" });
    expect(paintOf("focus", "3px solid #ffdd00 outline, offset 0; inset 0 0 0 4px #0b0c0c; rest colours retained", rest)).toEqual({
      outline: "3px solid #ffdd00",
      outlineOffset: "0px",
      shadow: "inset 0 0 0 4px #0b0c0c",
    });
    // Underlines.
    expect(paintOf("hover", "text-decoration: underline solid #ffffff", rest)).toEqual({ underline: "underline solid #ffffff" });
    expect(paintOf("hover", "self deco: none -> underline solid rgb(242, 223, 207)", rest)).toEqual({ underline: "underline solid rgb(242, 223, 207)" });
    expect(paintOf("hover", "bg #badbfa, fg #0a2864, underline", rest)).toEqual({ fill: "#badbfa", text: "#0a2864", underline: "underline" });
    expect(paintOf("hover", "underline #0066cc", rest)).toEqual({ underline: "underline #0066cc" });
    // Transforms of the control itself.
    expect(paintOf("hover", "translateY(-8px)", rest)).toEqual({ transform: "translateY(-8px)" });
    expect(paintOf("pressed", "scale(0.96)", rest)).toEqual({ transform: "scale(0.96)" });
    expect(paintOf("pressed", "scale 0.97", rest)).toEqual({ transform: "scale(0.97)" });
    expect(paintOf("pressed", "shadow none, translateY(4px), filter brightness(1.1)", { ...rest, shadow: "0 4px 0 #58a700" })).toEqual({ shadow: "none", transform: "translateY(4px)", filter: "brightness(1.1)" });
    for (const no of ["scale 1.5", "filter brightness(3)", "filter blur(2px)", "the image scales to 1.05"]) expect(paintOf("pressed", no, rest), no).toBeNull();
    expect(paintOf("pressed", "bg #b2001b, transform matrix(0.944444, 0, 0, 0.944444, 0, 0) (:hover + :active)", rest)).toEqual({
      fill: "#b2001b",
      transform: "matrix(0.944444, 0, 0, 0.944444, 0, 0)",
    });
    expect(paintOf("hover", "transform: matrix(1, 0, 0, 1, 0, -5.625); box-shadow: rgb(35, 30, 21) 0px 0px 0px 1px, rgb(35, 30, 21) 0px 5.625px 0px 0px", rest)).toEqual({
      transform: "matrix(1, 0, 0, 1, 0, -5.625)",
      shadow: "rgb(35, 30, 21) 0px 0px 0px 1px, rgb(35, 30, 21) 0px 5.625px 0px 0px",
    });
    // Opacity, unchanged notes, trailing remarks and browser-default ring beside a real change.
    expect(paintOf("pressed", "opacity 0.7; no additional change versus hover", rest)).toEqual({ opacity: 0.7 });
    expect(paintOf("hover", "opacity 0.6; computed background and foreground unchanged", rest)).toEqual({ opacity: 0.6 });
    expect(paintOf("focus", "translateY(-2px) (Tab #49)", rest)).toEqual({ transform: "translateY(-2px)" });
    expect(paintOf("focus", "bg #4d4d4d, browser default focus ring (outline auto) on :focus-visible", rest)).toEqual({ fill: "#4d4d4d" });
    expect(paintOf("focus", "shadow #ddf3ff 0 0 0 3px (authored ring, no outline); bg #0497ef — measured 2026-09-29", rest)).toEqual({
      shadow: "#ddf3ff 0 0 0 3px",
      fill: "#0497ef",
    });
  });

  it("leaves unread any half-read prose, missing place/side/border, non-self element change, or bare browser ring", () => {
    const filled = { fill: "#3182f6", text: "#ffffff" };
    const bordered = { ...filled, border: "1px solid #3182f6" };
    // Never half read: one unparsed clause aborts the whole state.
    expect(paintOf("pressed", "scale(0.96); 56px renders 54px, fill unchanged", filled)).toBeNull();
    expect(paintOf("focus", "outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it", bordered)).toBeNull();
    // "Adds nothing to see" alone draws nothing, and "same as hover" alone is not a value.
    expect(paintOf("pressed", "same as hover", bordered)).toBeNull();
    expect(paintOf("pressed", "no visible change (measured 2026-10-16) (:hover + :active)", bordered)).toBeNull();
    expect(paintOf("hover", "fg unchanged", bordered)).toBeNull();
    // Never guess a missing border, colour, side, or incomplete shadow.
    expect(paintOf("pressed", "border #f5f8fe", filled)).toBeNull();
    expect(paintOf("hover", "border-color: #c4919a", filled)).toBeNull();
    expect(paintOf("hover", "bg and border #2c3a43", filled)).toBeNull();
    expect(paintOf("pressed", "::before overlay at opacity 0.2", filled)).toBeNull();
    expect(paintOf("hover", "border-bottom: 4px solid #cc0033", bordered)).toBeNull();
    expect(paintOf("selected", "border 1px #0c0c0c (bottom side), fg #0c0c0c", bordered)).toBeNull();
    expect(paintOf("focus", "outline 2px solid #335d7d + inset 2px #ffffff", filled)).toBeNull();
    expect(paintOf("hover", "overlay rgba(0, 0, 0, 0.06) via ::before", { fill: "linear-gradient(90deg, #111111, #222222)" })).toBeNull();
    // Changes of a parent, descendant, arrow, icon, image, ancestor, wrapper, span or nested layer stay unread.
    expect(paintOf("hover", "background rgba(255, 255, 255, 0.17); arrow translateX(3px)", bordered)).toBeNull();
    expect(paintOf("pressed", "self bg: rgb(44, 105, 255) -> rgb(234, 240, 255); fg: rgb(255, 255, 255) -> rgb(15, 30, 210) (self, label, 1 descendant)", bordered)).toBeNull();
    expect(paintOf("hover", "self bg: rgb(243, 243, 250) -> rgb(233, 233, 244); ancestor ::after border: 3px solid rgb(255, 255, 255) -> 3px solid rgb(35, 108, 246)", bordered)).toBeNull();
    expect(paintOf("hover", "wrapper opacity 0.7", filled)).toBeNull();
    expect(paintOf("hover", "border 1px #525866; shadow rgba(0,0,0,0.09) 0px 4px 6px 0px (on the card wrapper while its title link is hovered)", bordered)).toBeNull();
    expect(paintOf("pressed", "bg #b51100 (+2 nested-layer changes) (:hover + :active)", bordered)).toBeNull();
    expect(paintOf("hover", "background span #ac000d, 1px matching border, matrix(1.05, 0, 0, 1.05, 0, 0)", bordered)).toBeNull();
    expect(paintOf("hover", "self bg: rgb(6, 58, 116) -> rgb(2, 26, 53); label label.tf: none -> matrix(1, 0, 0, 1, 0, -2)", filled)).toBeNull();
    expect(paintOf("hover", "parent matrix(1.05, 0, 0, 1.05, 0, 0) and shadow rgba(75, 88, 105, 0.18) 0px 18px 36px 0px", filled)).toBeNull();
    expect(paintOf("hover", "bg #42425a; fg and external-window icon #ffffff", bordered)).toBeNull();
    expect(paintOf("hover", "Arrow image transform matrix(1, 0, 0, 1, 0, 0) → matrix(1, 0, 0, 1, 2, -2); fill and visible label unchanged", filled)).toBeNull();
    // Browser default ring (`outline auto`) alone is not a brand state.
    expect(paintOf("focus", "outline browser default ring (outline-style auto), not brand — measured 2026-09-29", filled)).toBeNull();
    expect(paintOf("focus", "outline auto 1px #005fcc, offset 1px (consistent with the browser default; not a brand token)", filled)).toBeNull();
    expect(paintOf("focus", "outline auto 1px #005fcc", filled)).toBeNull();
    // `outline none` or `opacity 1` alone produces no visible change from rest.
    expect(sampleOf("button", v("noop", { bg: "#f3ede9", fg: "#000000", radius: "8px", focus: "opacity 1 (Tab #18)", extras: { pressed: "outline none" } }), none)?.states).toEqual([]);
  });

  it("classifies press as read, unread or unrecorded in the component data (points 1 & 2)", () => {
    const base = { bg: "#df0011", fg: "#ffffff", radius: "8px", hover: "bg #b3000e" };
    expect(sampleOf("button", v("read", { ...base, extras: { pressed: "bg #8f000b" } }), none)?.press).toBe("read");
    expect(sampleOf("button", v("unread-hncb", { ...base, extras: { pressed: "bg #b3000e; border #df0011; hover shadow and transform retained" } }), none)?.press).toBe("unread");
    expect(sampleOf("button", v("unread-idus", { ...base, extras: { pressed: "::before overlay at opacity 0.2" } }), none)?.press).toBe("unread");
    expect(sampleOf("button", v("unread-same-as-rest", { ...base, extras: { pressed: "bg #df0011" } }), none)?.press).toBe("unread");
    expect(sampleOf("button", v("unrecorded-absent", base), none)?.press).toBe("unrecorded");
    expect(sampleOf("button", v("unrecorded-explicit", { ...base, extras: { pressed: "unmeasured" } }), none)?.press).toBe("unrecorded");
  });

  it("allowlists only whole harmless notes in brackets and rejects contradicting or unknown notes (point 4)", () => {
    const rest = { fill: "#091723", text: "#ffffff", border: "1px solid #091723" };
    // Allowlisted whole notes.
    expect(paintOf("pressed", "bg #444444 (same as hover)", rest)).toEqual({ fill: "#444444" });
    expect(paintOf("pressed", "bg #444444 (:active)", rest)).toEqual({ fill: "#444444" });
    expect(paintOf("pressed", "bg #444444 (measured 2026-09-29)", rest)).toEqual({ fill: "#444444" });
    expect(paintOf("pressed", "bg #444444 (self)", rest)).toEqual({ fill: "#444444" });
    expect(paintOf("pressed", "fg #8a8a8a (label)", rest)).toEqual({ text: "#8a8a8a" });
    expect(paintOf("focus", "outline 2px solid #007bff, offset 2px (authored ring)", rest)).toEqual({ outline: "2px solid #007bff", outlineOffset: "2px" });
    expect(paintOf("focus", "bg #f7f9fa (background tint only, no ring or outline) — measured 2026-09-29", rest)).toEqual({ fill: "#f7f9fa" });
    // Review counterexamples and contradictions stay unread.
    expect(paintOf("hover", "#abc (ink)", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff (svg)", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff (text #000)", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff (authored, plus fg #000)", rest)).toBeNull();
    expect(paintOf("pressed", "bg #fff (same as hover, plus border #000)", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff (same as hover)", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff (bg unchanged)", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff (colors unchanged)", { fill: "#123" })).toBeNull();
    expect(paintOf("hover", "fg #fff (colours unchanged)", rest)).toBeNull();
    expect(paintOf("hover", "border 1px solid #fff (color unchanged)", rest)).toBeNull();
    expect(paintOf("hover", "shadow 0 2px 4px #000 (colors unchanged)", rest)).toEqual({ shadow: "0 2px 4px #000" });
    expect(paintOf("hover", "fg #fff (background-color unchanged)", rest)).toEqual({ text: "#fff" });
    expect(paintOf("hover", "bg #fff (label)", rest)).toBeNull();
    expect(paintOf("hover", "#abc (label)", rest)).toBeNull();
    expect(paintOf("focus", "bg #fff (authored ring)", rest)).toBeNull();
    expect(paintOf("hover", "ring 0 0 0 2px #1a1c20 (unchanged)", rest)).toBeNull();
    expect(paintOf("hover", "bg #e6e6e6 (field wrapper)", rest)).toBeNull();
  });

  it("rejects duplicate property writes except one overlay over a new fill (point 5)", () => {
    const rest = { fill: "#112233", text: "#ffffff", shadow: "0 1px 2px rgba(0,0,0,0.1)" };
    expect(paintOf("hover", "bg #000000; overlay #ffffff at 0.5", rest)).toEqual({
      fill: "color-mix(in srgb, #ffffff 50%, #000000)",
    });
    expect(paintOf("hover", "overlay #ffffff at 0.5; bg #000000", rest)).toBeNull();
    expect(paintOf("hover", "overlay #ffffff at 0.5; overlay #000000 at 0.5", rest)).toBeNull();
    expect(paintOf("hover", "bg #000000; overlay #ffffff at 0.5; overlay #000000 at 0.5", rest)).toBeNull();
    expect(paintOf("hover", "bg #000000; bg #111111", rest)).toBeNull();
    expect(paintOf("focus", "shadow 0 2px 4px #000000; ring 0 0 0 2px #ffffff", rest)).toBeNull();
    expect(paintOf("focus", "ring 0 0 0 2px #ffffff; shadow 0 2px 4px #000000", rest)).toBeNull();
    expect(paintOf("focus", "outline 2px solid #0066cc offset 2px, offset 4px", rest)).toBeNull();
  });

  it("folds overlay colour alpha into opacity over opaque fills and rejects translucent or gradient fills (point 6)", () => {
    expect(paintOf("hover", "overlay #0008 at 0.5", { fill: "#ffffff" })).toEqual({
      fill: "color-mix(in srgb, #000000 26.7%, #ffffff)",
    });
    expect(paintOf("hover", "overlay rgba(0, 0, 0, 0.5) at 0.5", { fill: "#ffffff" })).toEqual({
      fill: "color-mix(in srgb, rgb(0, 0, 0) 25%, #ffffff)",
    });
    expect(paintOf("hover", "overlay #ffffff at 0.2", { fill: "LINEAR-GRADIENT(90deg, #111111, #222222)" })).toBeNull();
    expect(paintOf("hover", "overlay #eeeff1 at 0.24 via ::before", { fill: "transparent" })).toBeNull();
    expect(paintOf("hover", "overlay #000000 at 0.1 via ::before", { fill: "rgba(0, 0, 0, 0.5)" })).toBeNull();
    expect(paintOf("hover", "overlay #000000 at 0.1 via ::before", { fill: "#ffffff80" })).toBeNull();
  });

  it("rejects invalid CSS, unvalidated arrow ends, wrong arities and bare none (point 7)", () => {
    const rest = { fill: "#112233", text: "#ffffff", border: "1px solid #112233" };
    expect(paintOf("hover", "bg 1→#fff", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff -> 2px solid #000", rest)).toBeNull();
    expect(paintOf("hover", "opacity 2 -> 0.5", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff; shadow 1 1", rest)).toBeNull();
    expect(paintOf("hover", "shadow 0px 2px", rest)).toBeNull();
    expect(paintOf("hover", "shadow 0px 2px -4px #000", rest)).toBeNull();
    expect(paintOf("hover", "shadow 0px #000 2px", rest)).toBeNull();
    expect(paintOf("hover", "shadow 0px 2px #000 #fff", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff; translateY(1px, 2px)", rest)).toBeNull();
    expect(paintOf("hover", "scaleX(0.9, 1.0)", rest)).toBeNull();
    expect(paintOf("hover", "translateY(2)", rest)).toBeNull();
    expect(paintOf("hover", "border 2 solid #fff", rest)).toBeNull();
    expect(paintOf("hover", "none", rest)).toBeNull();
    expect(paintOf("hover", "bg #12345", rest)).toBeNull();
    expect(paintOf("hover", "bg rgba(1, 2, 3, 4, 5)", rest)).toBeNull();
    expect(paintOf("hover", "bg #fff; shadow 0 0 rgb(100%, 0, 0)", rest)).toBeNull();
    expect(paintOf("hover", "bg rgb(100%, 0, 0)", rest)).toBeNull();
    expect(paintOf("hover", "bg rgba(100%, 0, 0, 0.5)", rest)).toBeNull();
    expect(paintOf("hover", "bg rgb(100%, 0%, 0%)", rest)).toEqual({ fill: "rgb(100%, 0%, 0%)" });
    expect(paintOf("hover", "bg rgb(100% 0 0)", rest)).toEqual({ fill: "rgb(100% 0 0)" });
    expect(paintOf("hover", "transform none", rest)).toEqual({ transform: "none" });
    expect(paintOf("hover", "deco: none", rest)).toEqual({ underline: "none" });
  });

  it("refuses bg paint on gradient controls and ambiguous ::after or full-box overlays (point 12)", () => {
    expect(paintOf("hover", "bg #604058", { fill: "LINEAR-GRADIENT(145deg, #111, #222)" })).toBeNull();
    expect(paintOf("focus", "box-shadow 0 0 0 4px #ffffff + outline 2px solid #016ae7 offset 4px", { fill: "linear-gradient(145deg, #111, #222)" })).toEqual({
      shadow: "0 0 0 4px #ffffff",
      outline: "2px solid #016ae7",
      outlineOffset: "4px",
    });
    // Odoo-style gradient named in `use` drops every state that paints the background.
    const odoo = sampleOf("button", v("hero-cta", {
      bg: "#714b67", fg: "#ffffff", border: "1px solid #714b67", radius: "6.4px",
      hover: "bg #604058; border 1px solid #5a3c52",
      focus: "bg #604058; box-shadow 0 0 0 4px rgba(134,102,126,0.5)",
      use: "All states retain linear-gradient(145deg, rgba(255,255,255,0.2), rgba(255,255,255,0)) over the background.",
    }), none)!;
    expect(odoo.states).toEqual([]);
    // A control merely sitting on a hero gradient keeps its own bg states.
    const onHero = sampleOf("button", v("cta-hero", {
      bg: "#00b7ff", fg: "#ffffff", radius: "8px",
      hover: "bg rgba(0, 183, 255, 0.9)",
      use: "Hero Contact us link, 192px wide on the dark gradient.",
    }), none)!;
    expect(onHero.states).toEqual([{ key: "hover", paint: { fill: "rgba(0, 183, 255, 0.9)" } }]);
    // SOCAR and Banksalad overlays with ::after or "over the full box" stay unread unless placement is stated.
    expect(paintOf("pressed", "transform scale(0.92); overlay ::after rgba(242,243,248,0.66) over the full box; bg stays #0078ff", { fill: "#0078ff" })).toBeNull();
    expect(paintOf("pressed", "overlay ::after rgba(20,26,36,0.06); transform scale(0.95)", { fill: "#ffffff" })).toBeNull();
    expect(paintOf("hover", "overlay ::after #000000 opacity 0→0.04; bg stays #06a96c", { fill: "#06a96c" })).toBeNull();
    expect(paintOf("hover", "overlay ::after behind the label #000000 opacity 0→0.04", { fill: "#06a96c" })).toEqual({
      fill: "color-mix(in srgb, #000000 4%, #06a96c)",
    });
  });

  it("drops states whose record names an arrow/icon rotation and leaves prose-only notes alone (point 13)", () => {
    const shiftee = sampleOf("button", v("features-expander", {
      bg: "#dcedfd", fg: "#004dc1", radius: "5px",
      hover: "bg #badbfa, fg #0a2864, underline",
      focus: "fg #0a2864 (Tab #23)",
      extras: {
        pressed: "bg #badbfa, fg #0a2864, underline",
        states: "probe on /ko/pricing: hover and pressed fill #badbfa, turn the label #0a2864 and rotate its arrow icon; transition all 0.3s ease",
      },
    }), none)!;
    expect(shiftee.states).toEqual([{ key: "focus", paint: { text: "#0a2864" } }]);
    expect(shiftee.press).toBe("unread");
    const moin = sampleOf("button", v("button-carousel", {
      bg: "#ffffff", fg: "#555555", border: "1px solid #e0e0e0", radius: "8px",
      hover: "bg #e6f2ff; fg #007bff; border #e6f2ff",
      use: "Next-review button; The arrow is a PNG; computed text color changes do not prove recoloring its pixels.",
    }), none)!;
    expect(moin.states).toHaveLength(1);
  });

  it("rejects values over 300 chars and finishes long near misses within 50ms (point 14)", () => {
    const rest = { fill: "#091723", text: "#ffffff" };
    expect(paintOf("hover", "bg #ffffff" + " ".repeat(300), rest)).toBeNull();
    const cases = [
      "bg x" + " ".repeat(20_000) + "x",
      "translateY(" + "1".repeat(20_000) + "x)",
      "bg x" + " ".repeat(270) + "x",
      "translateY(" + "1".repeat(260) + "x)",
      "self bg: " + " ".repeat(260) + "x",
      "bg #ffffff " + "(".repeat(120) + "note" + ")".repeat(120),
    ];
    const start = performance.now();
    for (const c of cases) expect(paintOf("hover", c, rest)).toBeNull();
    expect(performance.now() - start).toBeLessThan(50);
  });

  it("bounds transform movement to 12px and scale to [0.8, 1.2] (point 15)", () => {
    const rest = { fill: "#091723", text: "#ffffff" };
    expect(paintOf("hover", "translateY(-12px)", rest)).toEqual({ transform: "translateY(-12px)" });
    expect(paintOf("hover", "translateX(12px)", rest)).toEqual({ transform: "translateX(12px)" });
    expect(paintOf("pressed", "scale(0.8)", rest)).toEqual({ transform: "scale(0.8)" });
    expect(paintOf("hover", "scale(1.2)", rest)).toEqual({ transform: "scale(1.2)" });
    expect(paintOf("hover", "matrix(0.95, 0, 0, 0.95, 0, -12)", rest)).toEqual({ transform: "matrix(0.95, 0, 0, 0.95, 0, -12)" });
    expect(paintOf("hover", "scale(9)", rest)).toBeNull();
    expect(paintOf("hover", "scale(0.79)", rest)).toBeNull();
    expect(paintOf("hover", "scale(1.21)", rest)).toBeNull();
    expect(paintOf("hover", "translateY(100px)", rest)).toBeNull();
    expect(paintOf("hover", "translateY(-13px)", rest)).toBeNull();
    expect(paintOf("hover", "translateY(50%)", rest)).toBeNull();
    expect(paintOf("hover", "matrix(1, 0, 0, 1, 0, -20)", rest)).toBeNull();
    expect(paintOf("hover", "matrix(1.5, 0, 0, 1.5, 0, 0)", rest)).toBeNull();
    expect(paintOf("hover", "matrix(0, 1, -1, 0, 0, 0)", rest)).toBeNull();
  });

  it("judges visual change on the control's real fill and plate ground, not white (point 16)", () => {
    // Dark plate: translucent white hover doubles alpha and IS visible over #131318.
    const pill = sampleOf("button", v("pill-city", { bg: "rgba(255,255,255,0.1)", fg: "#ffffff", radius: "64px", hover: "rgba(255,255,255,0.2)" }), none)!;
    expect(pill.states).toEqual([{ key: "hover", paint: { fill: "rgba(255,255,255,0.2)" } }]);
    // Dark fill: white to 50% white text IS visible over #111111 (would vanish on white).
    const darkText = sampleOf("button", v("dark-btn", { bg: "#111111", fg: "#ffffff", radius: "8px", hover: "fg rgba(255, 255, 255, 0.5)" }), none)!;
    expect(darkText.states).toEqual([{ key: "hover", paint: { text: "rgba(255, 255, 255, 0.5)" } }]);
    // Hahow chip: black at 0.65 over #eff2f6 is within 6 channels of #595959, so still looks like rest.
    const chip = sampleOf("button", v("category-chip", { bg: "#eff2f6", fg: "#595959", radius: "4px", focus: "fg rgba(0, 0, 0, 0.65)" }), none)!;
    expect(chip.states).toEqual([]);
  });

  it("resolves whole-record hover references on press when hover is read, and keeps them unread when hover is unread", () => {
    for (const phrase of ["same as hover", "the same values as hover (probe)", "no additional change from hover", "Same measured appearance as hover.", "same as hover; no further measured change"]) {
      const s = sampleOf("button", v("btn", { bg: "#ffffff", fg: "#333333", radius: "8px", hover: "bg #eeeeee", extras: { pressed: phrase } }), none)!;
      expect(s.press, phrase).toBe("read");
      expect(s.states.find((st) => st.key === "pressed")?.paint, phrase).toEqual({ fill: "#eeeeee" });
    }
    const unreadHover = sampleOf("button", v("cta", { bg: "#52f756", fg: "#24292e", radius: "0px", hover: "bg #000000, label #f6f8fa, arrow icon swaps (0.3s ease)", extras: { pressed: "same as hover" } }), none)!;
    expect(unreadHover.press).toBe("unread");
    expect(unreadHover.states).toEqual([]);
  });

  it("marks press unread when prose names a pressed fill that the press value omits, and leaves unpositioned focus ring+outline unread", () => {
    const halfPress = sampleOf("button", v("button-primary", {
      bg: "#615cff", fg: "#ffffff", radius: "8px",
      hover: "#412dee",
      extras: { pressed: "shadow 0 0 0 3px #412dee" },
      use: "Hover and pressed both deepen to Secondary-600 #412dee; focus adds a white inset ring plus a 2px solid #412dee outline.",
    }), none)!;
    expect(halfPress.press).toBe("unread");
    expect(halfPress.states.map((st) => st.key)).toEqual(["hover"]);

    const fullPress = sampleOf("button", v("button-primary", {
      bg: "#615cff", fg: "#ffffff", radius: "8px",
      hover: "#412dee",
      extras: { pressed: "bg #412dee; shadow 0 0 0 3px #412dee" },
      use: "Hover and pressed both deepen to Secondary-600 #412dee.",
    }), none)!;
    expect(fullPress.press).toBe("read");
    expect(fullPress.states.find((st) => st.key === "pressed")?.paint).toEqual({ fill: "#412dee", shadow: "0 0 0 3px #412dee" });

    // Outward spread-only shadow ring + outline without recorded offset has unknown stacking order -> unread.
    expect(paintOf("focus", "box-shadow 0 0 0 4px #ffffff + outline 2px solid #016ae7", { fill: "#97d700" })).toBeNull();
    expect(paintOf("focus", "bg #404823, shadow rgba(66, 153, 225, 0.5) 0px 0px 0px 3px, outline #1c1a18 solid 4px on :focus-visible", { fill: "#4f6814" })).toBeNull();
    // Explicit offset or inset shadow ring keeps its order clear -> read.
    expect(paintOf("focus", "box-shadow 0 0 0 4px #ffffff + outline 2px solid #016ae7 offset 4px", { fill: "#97d700" })).toEqual({
      shadow: "0 0 0 4px #ffffff",
      outline: "2px solid #016ae7",
      outlineOffset: "4px",
    });
    expect(paintOf("focus", "ring inset 0 0 0 1px #ffffff, outline 2px solid #412dee", { fill: "#615cff" })).toEqual({
      shadow: "inset 0 0 0 1px #ffffff",
      outline: "2px solid #412dee",
    });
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
