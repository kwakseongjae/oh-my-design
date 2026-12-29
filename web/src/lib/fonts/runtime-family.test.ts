import { describe, expect, it } from "vitest";
import { cssFontFamily, resolveRuntimeFont, SYSTEM_FONT_STACK } from "./runtime-family";

describe("which face a sample can be set in", () => {
  it("maps semantic System to a deterministic OS stack", () => {
    expect(cssFontFamily("System")).toBe(SYSTEM_FONT_STACK);
    expect(resolveRuntimeFont("System")).toMatchObject({ mode: "system", cssFamily: SYSTEM_FONT_STACK });
    expect(resolveRuntimeFont("System UI stack").mode).toBe("system");
    expect(resolveRuntimeFont("Arial").mode).toBe("system");
  });

  it("loads Pretendard as a real webfont", () => {
    const font = resolveRuntimeFont("Pretendard Variable");
    expect(font.mode).toBe("real");
    expect(font.stylesheetHref).toContain("pretendardvariable-dynamic-subset.css");
    expect(font.cssFamily).toContain('"Pretendard Variable"');
  });

  it("asks for the family the stylesheet carries, whatever the file calls it", () => {
    expect(resolveRuntimeFont("Pretendard").cssFamily).toMatch(/^"Pretendard Variable"/);
    const seed = resolveRuntimeFont("LINESeed");
    expect(seed).toMatchObject({ mode: "real", requestedFamily: "LINESeed" });
    expect(seed.cssFamily).toMatch(/^"LINE Seed JP"/);
  });

  it("asks only for weights the face has: a wider request is refused whole", () => {
    expect(resolveRuntimeFont("Poppins").stylesheetHref).toContain("Poppins:wght@100;200;300;400;500;600;700;800;900");
    expect(resolveRuntimeFont("JetBrains Mono").stylesheetHref).toContain("wght@100..800");
  });

  it("takes San Francisco from the device, never from another host", () => {
    for (const name of ["SF Pro", "SF Pro Display", "SF Pro Text"]) expect(resolveRuntimeFont(name)).toMatchObject({ mode: "system", stylesheetHref: null, cssFamily: expect.stringContaining("-apple-system") });
    // The rounded and the fixed-width cuts are not the interface face.
    expect(resolveRuntimeFont("SF Mono").mode).toBe("unavailable");
    expect(resolveRuntimeFont("SF Pro Rounded").mode).toBe("unavailable");
  });

  it("does not load a modified face as if it were the public one", () => {
    expect(resolveRuntimeFont("NotionInter").mode).toBe("unavailable");
  });

  it("keeps an explicit stack as it is", () => {
    expect(cssFontFamily("Pretendard, sans-serif")).toBe("Pretendard, sans-serif");
    expect(cssFontFamily("LINESeed")).toContain('"LINESeed"');
    expect(cssFontFamily("system-ui")).toBe(SYSTEM_FONT_STACK);
  });

  it("marks a proprietary Toss face unavailable instead of substituting it", () => {
    const font = resolveRuntimeFont("Toss Product Sans");
    expect(font.mode).toBe("unavailable");
    expect(font.cssFamily).toBe("inherit");
    expect(font.stylesheetHref).toBeNull();
    expect(font.label).toContain("not publicly distributed");
  });
});
