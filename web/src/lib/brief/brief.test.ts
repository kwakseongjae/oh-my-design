import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REGISTRY } from "@/data/registry.generated";
import { hasKoDetail } from "@/lib/i18n/ko-detail";
import { briefOf } from "@/lib/mcp/catalog";
import { REFERENCE_QUALITY_BY_ID } from "@/data/reference-quality.generated";
import { parseV3 } from "../../../scripts/lib/design-md-v3.mjs";
import { BRIEF_LIMIT, BRIEF_PURPOSES, buildBrief, contrast, DO_NOT_INVENT, mainButton, rulesOf, type BriefSource } from "./brief";

const fileOf = (id: string) => readFileSync(join(process.cwd(), "references", id, "DESIGN.md"), "utf8");
const frontmatterOf = (id: string) => (parseV3(fileOf(id)) as { frontmatter: Record<string, unknown> }).frontmatter;
/** The value a path names in a file's frontmatter. Token names may contain dots, so keys are matched longest first. */
function at(data: unknown, path: string): unknown {
  if (!path) return data;
  if (!data || typeof data !== "object") return undefined;
  for (const [key, value] of Object.entries(data)) if (path === key || path.startsWith(`${key}.`)) { const found = at(value, path.slice(key.length + 1)); if (found !== undefined) return found; }
  return undefined;
}
const value = (id: string, role: string) => briefOf(id).values.find((v) => v.role === role)?.value;

const source = (frontmatter: Record<string, unknown>, extra: Partial<BriefSource> = {}): BriefSource => ({
  id: "example", name: "Example", status: "verified_v2", urls: { page: "https://oh-my-design.kr/design-systems/example", raw: "https://oh-my-design.kr/example/design.md" },
  frontmatter, sections: [], ...extra,
});
const button = (over: Record<string, unknown> = {}) => ({ type: "button", backgroundColor: "#112233", textColor: "#ffffff", height: "40px", rounded: "8px", typography: "16px / 600", ...over });

describe("over the whole catalogue", () => {
  it("fits the limit in both languages and every purpose, and always keeps the addresses and the last sentence", () => {
    for (const { id } of REGISTRY) for (const lang of ["en", "ko"] as const) for (const purpose of [undefined, ...BRIEF_PURPOSES]) {
      const { text } = briefOf(id, { lang, for: purpose });
      expect(text.length, id).toBeLessThanOrEqual(BRIEF_LIMIT);
      expect(text).toContain(`https://oh-my-design.kr/${id}/design.md`);
      expect(text).toContain(`/design-systems/${id}\n`);
      expect(text.trimEnd().endsWith(DO_NOT_INVENT[lang])).toBe(true);
    }
  });

  it("copies every value from the file, at the path it names", () => {
    for (const { id } of REGISTRY) {
      const frontmatter = frontmatterOf(id);
      for (const v of briefOf(id).values) {
        const inFile = v.role === "face" || v.role === "heading_face" ? undefined : v.role.endsWith("_substitute") ? undefined : at(frontmatter, v.path);
        if (inFile !== undefined) expect(String(inFile), `${id} ${v.path}`).toContain(v.value);
        else expect(fileOf(id), `${id} ${v.path}`).toContain(v.value);
      }
    }
  });

  it("gives the same values in Korean and for every purpose", () => {
    for (const id of ["toss", "karrot", "linear.app", "airbnb"]) {
      const values = briefOf(id).values;
      for (const lang of ["en", "ko"] as const) for (const purpose of BRIEF_PURPOSES) expect(briefOf(id, { lang, for: purpose }).values).toEqual(values);
      const ko = briefOf(id, { lang: "ko" }).text;
      for (const v of values) expect(ko).toContain(v.value);
    }
  });

  it("marks every unverified reference, gives it no rules, and links the Korean page only where there is one", () => {
    for (const { id, country } of REGISTRY) {
      const quality = REFERENCE_QUALITY_BY_ID[id].status;
      const { text } = briefOf(id);
      expect(text.includes("UNVERIFIED"), id).toBe(quality !== "verified_v2");
      if (quality !== "verified_v2") expect(text).not.toMatch(/^- (?:Do|Don't): /m);
      expect(briefOf(id, { lang: "ko" }).text.includes(`/ko/design-systems/${id}`), id).toBe(hasKoDetail(country, quality));
    }
  });
});

describe("the main button", () => {
  it("comes from the measured button, not from colors.primary", () => {
    expect(value("linear.app", "button_fill")).toBe("#e5e5e6");
    expect(briefOf("linear.app").text).toContain("Brand colour: #5e6ad2 (primary); not the main button's colour");
    expect(value("toss", "button_fill")).toBe("#3182f6");
    expect(value("toss", "button_height")).toBe("56px");
  });

  it("is left out when none was measured, and the brand colour says so", () => {
    expect(briefOf("airbnb").absent).toContain("main_button");
    expect(briefOf("airbnb").text).toContain("Brand colour: #ff385c (primary); no main button was measured");
    expect(briefOf("stripe").absent).toContain("main_button"); // docs search prompt and a secondary action only
  });

  it("never mixes two components: Karrot's measured button keeps its own colour", () => {
    expect(briefOf("karrot").values.filter((v) => v.role.startsWith("button_")).every((v) => v.path.startsWith("components.marketing-primary."))).toBe(true);
    expect(value("karrot", "button_fill")).toBe("#ff6600");
    // The product button's colour is known and its size is not, so it is named beside the brand colour instead.
    expect(briefOf("karrot").text).toContain("Brand colour: #ff6f0f (primary); the fill of box-button");
  });

  it("skips secondary, unnamed, same-as-the-page and transparent buttons", () => {
    const pick = (components: Record<string, unknown>, colors = {}) => mainButton({ colors, components }, "#ffffff")?.id ?? null;
    expect(pick({ "button-secondary": button({ use: "Primary CTA" }) })).toBeNull();
    expect(pick({ "story-tile": button({ use: "A tile on /main" }) }, { primary: "#112233" })).toBeNull();
    expect(pick({ "button-primary": button({ backgroundColor: "#ffffff" }) })).toBeNull();
    expect(pick({ "button-primary": button({ backgroundColor: "transparent" }) })).toBeNull();
    expect(pick({ "marketing-primary": button(), "app-primary": button() })).toBe("app-primary");
    expect(pick({ "app-primary": button({ height: undefined, rounded: undefined }), "marketing-primary": button() })).toBe("marketing-primary");
  });
});

describe("colours, faces and rules", () => {
  it("does not call a colour the text when it cannot be read on the canvas", () => {
    expect(value("sixt", "text")).toBe("#1a1a1a"); // foreground is #ffffff there, for dark photos
    const { values, absent } = buildBrief(source({ colors: { canvas: "#ffffff", foreground: "#fefefe" } }));
    expect(values.map((v) => v.role)).toEqual(["canvas"]);
    expect(absent).toContain("text");
    expect(contrast("#000", "#ffffff")).toBeCloseTo(21, 0);
  });

  it("names a substitute only when it was measured, and only with its label", () => {
    const { text } = briefOf("toss");
    expect(text).toContain("Toss Product Sans (not installable)");
    expect(text).toMatch(/IBM Plex Sans \(latin\), Pretendard Variable \(hangul\): substitute, not the brand face/);
    const unmeasured = buildBrief(source({ fonts: { roles: { ui: "Brand" }, faces: { Brand: { distribution: "none-asserted", substitutes: { latin: { family: "Inter" } } } } } }));
    expect(unmeasured.text).toContain("Brand (not installable)");
    expect(unmeasured.text).not.toContain("Inter");
  });

  it("says nothing about installing a face when the file does not", () => {
    expect(buildBrief(source({ fonts: { roles: { sans: "Cereal" } } })).text).toMatch(/Face: Cereal\n/);
  });

  it("keeps whole rules for a maker and drops notes about evidence and colours the file does not list", () => {
    const markdown = "## Do's and Don'ts\n\n### Do\n- Use `#112233` for the one action.\n- Use #abcdef for links.\n- Preserve the captured evidence.\n- Keep corners at 8px,\n  cards included.\n\n### Don't\n- Don't add a second accent.\n- Hard-code shadows.\n";
    const rules = rulesOf(source({ colors: { primary: "#112233" } }, { sections: [{ title: "Do's and Don'ts", markdown }] }));
    expect(rules).toEqual([
      { kind: "do", text: "Use #112233 for the one action." }, { kind: "do", text: "Keep corners at 8px, cards included." }, { kind: "dont", text: "Add a second accent." },
    ]);
  });

  it("drops a line under Don't that already forbids, so the label never turns a rule round", () => {
    const markdown = "## Do's and Don'ts\n\n### Do\n- Keep corners at 8px.\n\n### Don't\n- 컬러 강조 금지\n- 그림자를 쓰지 말 것\n- Avoid hard shadows.\n- Don't tint shadows.\n";
    expect(rulesOf(source({}, { sections: [{ title: "Do's and Don'ts", markdown }] })).map((r) => r.text)).toEqual(["Keep corners at 8px.", "Tint shadows."]);
    for (const { id } of REGISTRY) expect(briefOf(id).text, id).not.toMatch(/^- Don't: .*(?:금지|말 것)/m);
  });

  it("orders values by purpose and adds one line on units, which names no value", () => {
    const slides = briefOf("toss", { for: "slides" }).text;
    expect(slides.indexOf("Face:")).toBeLessThan(slides.indexOf("Main button"));
    expect(slides).toContain("not points");
    expect(briefOf("toss", { for: "print" }).text).toContain("no CMYK or Pantone value is known");
    const message = briefOf("toss", { for: "message" }).text;
    expect(message.indexOf("- Don't:")).toBeLessThan(message.indexOf("- Text:"));
    expect(briefOf("toss").text).not.toContain("Units:");
  });
});
