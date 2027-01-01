import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { REGISTRY } from "@/data/registry.generated";
import { hasKoDetail } from "@/lib/i18n/ko-detail";
import { recordedOf } from "@/lib/brand-page/recorded.server";
import { briefOf } from "@/lib/mcp/catalog";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { REFERENCE_QUALITY_BY_ID } from "@/data/reference-quality.generated";
import { parseV3 } from "../../../scripts/lib/design-md-v3.mjs";
import { sectionsOf } from "@/lib/mcp/search-data.mjs";
import { mainButtons } from "./main-button";
import { BRIEF_LIMIT, BRIEF_PURPOSES, buildBrief, DO_NOT_INVENT, FILE_DISAGREES, rulesOf, type BriefSource } from "./brief";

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
  id: "example", country: "US", name: "Example", status: "verified_v2", urls: { page: "https://oh-my-design.kr/design-systems/example", raw: "https://oh-my-design.kr/example/design.md" },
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

  it("gives Korean word wrapping advice only for Korean references, in either brief language", () => {
    const css = "(word-break: keep-all; overflow-wrap: break-word).";
    expect(briefOf("toss").text).toContain(`break Korean lines only between words ${css}`);
    expect(briefOf("toss", { lang: "ko" }).text).toContain(`한글은 띄어쓰기에서만 줄을 바꾸세요 ${css}`);
    for (const id of ["abema", "airbnb"]) for (const lang of ["en", "ko"] as const) {
      expect(briefOf(id, { lang }).text).not.toContain("word-break: keep-all");
    }
  });

  it("names as the brand's colour only the one the brand page shows as its main one", () => {
    let named = 0;
    for (const { id } of REGISTRY) {
      const lead = recordedOf(loadDetail(id)!).colors?.lead?.hex, brand = value(id, "brand");
      if (brand) { named++; expect(brand.toLowerCase(), id).toBe(lead?.toLowerCase()); }
    }
    expect(named).toBeGreaterThan(50);
    // Written down from prose: no brand colour, and the rest of the brief as it was.
    expect(value("openai", "brand")).toBeUndefined();
    expect(briefOf("openai").text).not.toMatch(/Brand colour/i);
    expect(briefOf("openai").values.length).toBeGreaterThan(0);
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

  it("names the days its own values were read, not the day of the last look at another part of the file", () => {
    const dated = (days: Record<string, string>) => buildBrief(source({ colors: { canvas: "#ffffff", foreground: "#111111" } }, { verifiedAt: "2026-01-01", readOn: (path) => days[path] })).text;
    expect(dated({ "colors.canvas": "2026-07-12", "colors.foreground": "2026-07-12", "fonts.roles.ui": "2026-12-29" })).toContain("Values checked 2026-07-12 by");
    expect(dated({ "colors.canvas": "2026-07-12", "colors.foreground": "2026-12-29" })).toContain("Values checked 2026-07-12 to 2026-12-29 by");
    expect(dated({})).toContain("Values checked 2026-01-01 by");
    expect(briefOf("wanted").text).toMatch(/Values checked 2026-07-12 (?:to \S+ )?by/);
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
  /** The files an independent review and a full read of docs/agent-doors/main-buttons.md turned on. "" = no main button. */
  it.each([
    ["snapchat", "button-primary #FFFC00 on the marketing site"], // yellow on white is pale, and still the button
    ["ramp", "button-primary #e5fe54"],
    ["satispay", ""], // the rules give orange to primary actions; the only filled button is the sign-up in aubergine
    ["cybozu", ""], // the primary CTA measured is kintone's; the company's own is teal
    ["wrtn", ""], // the primary action of the recording panel
    ["zepeto", ""], // Studio's primary button; the web lobby's main action is another colour
    ["netflix", "primary-action #e50914"],
    ["notion", "marketing-primary-action #000000 on the marketing site + docs-primary-action #0075de in the documentation"],
    ["adyen", ""], // a header CTA in green; nothing in the file says primary or main but a variable's name
    ["drdiary", ""], // "the only filled action captured" is not a claim about the company
    ["dealicious", "recruit-pill #222222"], // "Primary action: #222222", and one button has it
    ["omnichat", "button-primary #006aff"],
    ["megazone", ""], // white on white
    ["paypay", ""], // named main, but a link to other ways to pay
    ["ocado", "button-primary #4d216d"], // seen only as the chat launcher, but the file calls it "the purple primary button"
    ["toss", "tds-button #3182f6"],
    ["linear.app", "primary-action #e5e5e6"],
    // SEED allows each once a screen. The orange alone, as the brief had it until 2026-12-29, was painted on every action.
    ["karrot", "action-button-neutral #2a3038 for most screens + action-button #ff6600 for connecting neighbours, such as chat, and core actions, such as posting"],
    ["gov24", ""], ["samsungfire", ""], // signing in
    ["plaid", ""], ["maicoin", ""], ["renault", ""], ["mustit", ""], // two colours claim it, and the file does not settle it
    ["smarthr", ""], // the rules give another colour to the primary action
    ["banksalad", "primary-action #06a96c"], // its rules named a withdrawn green until 2026-12-29
    ["airbnb", ""], ["stripe", ""],
    ["monzo", ""], ["note", ""], ["epidemicsound", ""], // signing up, and only the name says primary
    ["studio", "button-primary #222222"], // "Start For Free"; signup is only in its address
    ["cakeresume", "button-primary #13AB67"], // a sign-up the file calls "the single most important action"
    // FILE_DISAGREES: the name or the description says primary, and the file's text says something else or narrows it.
    ["bbva", ""], ["cookpad", ""], ["greeting", ""], ["nulab", ""], ["reddit", ""], ["skyscanner", ""], ["twilio", ""], ["wired", ""],
    ["salesforce", ""], ["freee", ""], ["ibm", ""], ["mikan", ""], ["neosapience", ""], ["rakuten", ""],
    // How the rules are read. Each of these comes out wrong when one part of the reading is taken away.
    ["github", "button-primary #1f883d"], // "blue for links, not for primary buttons" gives them no colour
    ["voltagent", "button-primary #101010"], // near-black on near-black, with a mint outline
    ["bbc", "button-register #000000"], // "only #000000 and #ffffff for primary buttons": white is the page
    ["ringle", "start-button #3e00d9"], // "the one action" is weaker than "the primary action"
    ["taiwanmobile", "button-primary #ff6700"], // a "don't" about replacing the colour does not forbid it
    ["friendliai", "button-primary #2a62db"], // "#a for the primary CTA and #b for links"
    ["cathay", "button-primary #00512a"], // a paragraph about the record is not a rule
  ])("%s: %s", (id, expected) => {
    const lines = briefOf(id).text.split("\n").filter((line) => line.startsWith("- Main button"));
    expect(lines.map((line) => line.replace(/^- Main button(.*) \(([^)]+)\): fill (#\w{6}).*$/, "$2 $3$1")).join(" + ")).toBe(expected);
  });

  /** The rule alone, on the file as it is: these two briefs give no button (FILE_DISAGREES), but the reading still holds. */
  it.each([
    ["rakuten", "button-primary #bf0000"], // example prompts name colours for one component only
    ["neosapience", "cta-primary #f97316"], // a line with two colours does not say which one its surface is about
  ])("%s, by the rule alone: %s", (id, expected) => {
    expect(mainButtons(frontmatterOf(id), sectionsOf(fileOf(id)), "#ffffff").map((b) => `${b.id} ${b.fill}${b.surface ? ` on ${b.surface}` : ""}`)).toEqual([expected]);
  });

  const pick = (components: Record<string, unknown>, rules = "", canvas = "#ffffff") =>
    mainButtons({ components }, [{ title: "Do's and Don'ts", markdown: `## Do's and Don'ts\n\n### Do\n${rules}\n` }], canvas).map((b) => b.id + (b.surface ? `@${b.surface}` : "")).join(" ");
  const red = { backgroundColor: "#cc0000" };

  it("needs the file's words: its description, its name, or a rule that gives the primary action its colour", () => {
    expect(pick({ "story-tile": button({ use: "A tile on /main, --button-primary-bg" }) })).toBe("");
    expect(pick({ "header-cta": button({ use: "Contact us" }) })).toBe("");
    expect(pick({ "header-cta": button({ use: "The primary action of the site" }) })).toBe("header-cta");
    expect(pick({ "header-cta": button({ states: "the main button at rest" }) })).toBe("header-cta");
    expect(pick({ "button-primary": button() })).toBe("button-primary");
    expect(pick({ "header-cta": button() }, "- Use #112233 for the primary action.")).toBe("header-cta");
    expect(pick({ "header-cta": button(), "buy-cta": button() }, "- Use #112233 for the primary action.")).toBe("");
  });

  it("leaves out other kinds of button, and signing in, recording and chat unless the file calls them primary", () => {
    expect(pick({ "button-secondary": button({ use: "Primary CTA" }) })).toBe("");
    expect(pick({ "primary-login": button() })).toBe("");
    expect(pick({ "primary-login": button({ use: "The primary action" }) })).toBe("primary-login");
    expect(pick({ "button-primary": button({ use: "ログイン in the header" }) })).toBe("");
    expect(pick({ "button-primary": button({ use: "ログイン in the header" }) }, "- Use #112233 for the primary action.")).toBe("button-primary");
    expect(pick({ "button-primary": button({ use: "Sign up, in the header" }) })).toBe("");
    expect(pick({ "button-primary": button({ use: "Start, a link to app.example.com/signup" }) })).toBe("button-primary");
    expect(pick({ "careers-primary": button({ use: "Open roles" }) })).toBe("");
    expect(pick({ "round-action": button({ use: "Primary action in the recording panel" }) })).toBe("");
    expect(pick({ "round-action": button({ use: "Contact, beside the primary action" }) })).toBe("");
    expect(pick({ "main-cta": button({ use: "Link: other ways to pay" }) })).toBe("");
    expect(pick({ "main-cta": button({ use: "Link: start your free trial" }) })).toBe("main-cta");
    expect(pick({ "sheet-cta": button({ use: "Install, in the app sheet" }) }, "- Use #112233 for the primary action.")).toBe("");
    expect(pick({ "cta-primary": button({ use: "Gradient CTA" }) })).toBe("");
  });

  it("follows the rules over the name", () => {
    expect(pick({ "button-primary": button() }, "- Use #cc0000 for the primary action.")).toBe("");
    expect(pick({ "button-primary": button(), "buy-cta": button(red) }, "- Use #cc0000 for the primary action.")).toBe("");
    expect(pick({ "header-primary": button(), "buy-cta": button(red) }, "- Use #cc0000 for the primary action.")).toBe("buy-cta");
    expect(pick({ "button-primary": button() }, "- Never use #112233 on the primary action.")).toBe("");
    expect(pick({ "button-primary": button() }, "- Keep corners square.\n\n### Don't\n- Use #cc0000 for the primary action.")).toBe("button-primary");
    expect(pick({ "button-primary": button() }, "- Keep #112233 for the primary action.\n- Darken the primary action to #cc0000 on hover.")).toBe("button-primary");
    expect(pick({ "button-primary": button() }, "- Primary action: #112233 with #ffffff text.")).toBe("button-primary");
  });

  it("leaves out only the page's own colour, not a pale one", () => {
    expect(pick({ "button-primary": button({ backgroundColor: "#ffffff" }) })).toBe("");
    expect(pick({ "button-primary": button({ backgroundColor: "#fafafa" }) })).toBe("");
    expect(pick({ "button-primary": button({ backgroundColor: "#fffc00" }) })).toBe("button-primary");
    expect(pick({ "button-primary": button({ backgroundColor: "#ffffff" }) }, "", "#111111")).toBe("button-primary");
    expect(pick({ "button-primary": button({ backgroundColor: "transparent" }) })).toBe("");
  });

  it("gives two surfaces both, by name, and otherwise only a plainly named one", () => {
    expect(pick({ "marketing-primary": button(), "app-primary": button(red) })).toBe("app-primary@app marketing-primary@marketing");
    expect(pick({ "hero-primary": button(), "footer-band-primary-cta": button(red), "header-primary": button(red) })).toBe("");
    expect(pick({ "hero-primary": button(), "button-primary": button(red) })).toBe("button-primary");
    expect(pick({ "hero-cta": button({ use: "Highest-emphasis CTA" }), "button-primary": button(red) })).toBe("");
  });

  it("gives both buttons of one screen, each with what it is for, and the everyday one first", () => {
    const brand = button({ use: "Brand Solid: for what connects people; one per screen" });
    const neutral = button({ ...red, use: "Neutral Solid: for most screens; one per screen advised" });
    expect(pick({ "action-button": brand, "action-button-neutral": neutral })).toBe("action-button-neutral action-button");
    expect(pick({ "action-button": brand, "action-button-neutral": { ...neutral, use: "Neutral Solid" } })).toBe("");
    const both = buildBrief(source({ components: { "action-button": brand, "action-button-neutral": neutral } }));
    expect(both.values).toContainEqual({ role: "button_use", path: "components.action-button.use", value: "for what connects people" });
    expect(both.text).toContain("- Main button for what connects people (action-button): fill #112233");
    expect(buildBrief(source({ components: { "action-button": brand, "action-button-neutral": neutral } }), { lang: "ko" }).text).toContain("- 대표 버튼(action-button, for what connects people): 배경 #112233");
  });

  it("gives Karrot's two buttons in every form: a longer brief would drop both", () => {
    for (const lang of ["en", "ko"] as const) for (const purpose of [undefined, ...BRIEF_PURPOSES])
      expect(briefOf("karrot", { lang, for: purpose }).values.filter((v) => v.role === "button_use").map((v) => v.path)).toEqual(["components.action-button-neutral.use", "components.action-button.use"]);
  });

  it("gives two buttons together or not at all", () => {
    const components = { "marketing-primary": button(), "app-primary": button(red) };
    expect(buildBrief(source({ components })).text.match(/^- Main button/gm)).toHaveLength(2);
    const crowded = buildBrief(source({ components, colors: { canvas: "#ffffff", ink: "#111111", primary: "#123456" } }, { urls: { page: `https://oh-my-design.kr/${"a".repeat(520)}`, raw: "https://oh-my-design.kr/example/design.md" } }));
    expect(crowded.text).not.toContain("Main button");
    expect(crowded.text.length).toBeLessThanOrEqual(BRIEF_LIMIT);
    expect(crowded.values.some((v) => v.role === "button_fill")).toBe(false);
  });

  it("stays silent where the file disagrees with itself in its text, for as long as the file says so", () => {
    for (const [id, quote] of Object.entries(FILE_DISAGREES)) {
      expect(fileOf(id).replace(/\s+/g, " "), id).toContain(quote);
      expect(briefOf(id).notInBrief, id).toContain("main_button");
    }
  });

  it("never says that no button was measured: it only points at the ones in the file", () => {
    for (const { id } of REGISTRY) for (const lang of ["en", "ko"] as const) expect(briefOf(id, { lang }).text, id).not.toMatch(/no main button|was measured|잰 것이 없/);
    expect(briefOf("airbnb").notInBrief).toContain("main_button");
    expect(briefOf("satispay").text).toContain("- Buttons: see components in the full file");
    expect(briefOf("satispay", { lang: "ko" }).text).toContain("- 버튼: 전문의 components에 있음");
    expect(buildBrief(source({ components: { card: { type: "card", backgroundColor: "#112233" } } })).text).not.toContain("Buttons");
    expect(buildBrief(source({ components: { quiet: button({ backgroundColor: "transparent" }) } })).text).toContain("- Buttons: see components in the full file");
  });

  it("names another button that carries the brand colour only when that was read no earlier than the main one", () => {
    const of = (days: Record<string, string>, lang: "en" | "ko" = "en") => buildBrief(source({ colors: { primary: "#242428", canvas: "#ffffff", foreground: "#111111" }, components: { "button-primary": button({ backgroundColor: "#000000" }), "header-cta": button({ backgroundColor: "#242428" }) } }, { readOn: (path) => days[path.replace(/^components\.|\.backgroundColor$/g, "")] }), { lang }).text, line = (text: string) => /^- (?:Brand colour|브랜드 색): (.*)$/m.exec(text)![1];
    const day = "2027-01-01", before = "2026-07-12"; expect(line(of({ "button-primary": day, "header-cta": before }))).toBe("#242428 (primary); not the main button's colour"); expect(line(of({ "button-primary": day, "header-cta": before }, "ko"))).toBe("#242428 (primary); 대표 버튼 색이 아님");
    for (const days of [{ "button-primary": day, "header-cta": day }, { "button-primary": before, "header-cta": day }, { "button-primary": day }, { "header-cta": before }, {}]) { expect(line(of(days as Record<string, string>))).toBe("#242428 (primary); the fill of header-cta"); expect(line(of(days as Record<string, string>, "ko"))).toBe("#242428 (primary); header-cta의 배경"); }
    // Channel Talk's header button was read in July 2026, its main button in January 2027.
    expect(briefOf("channeltalk").text).toContain("Brand colour: #242428 (primary); not the main button's colour\n"); expect(briefOf("channeltalk", { lang: "ko" }).text).toContain("브랜드 색: #242428 (primary); 대표 버튼 색이 아님\n");
  });

  it("takes every value of a button from that one component, and says when the brand colour is not its colour", () => {
    expect(value("toss", "button_height")).toBe("56px");
    expect(briefOf("linear.app").text).toContain("Brand colour: #5e6ad2 (primary); not the main button's colour");
    for (const { id } of REGISTRY) {
      const brief = briefOf(id);
      const buttons = new Set(brief.values.filter((v) => v.role.startsWith("button_")).map((v) => v.path.slice("components.".length, v.path.lastIndexOf("."))));
      expect(buttons.size, id).toBe(brief.text.match(/^- Main button/gm)?.length ?? 0);
    }
  });
});

describe("the first screen", () => {
  const LINE = /^- (?:First screen \(|첫 화면\().*\n/m;
  const without = { colors: { canvas: "#ffffff", foreground: "#111111" } };
  const sections = [{ title: "Components", markdown: "### Opening, desktop\n\nA photo from edge to edge.\n\n- part: 1440 × 700px\n" }];
  const words = { opening: "Opening, desktop", parts: { "Opening, desktop": { use: "화면을 채운 사진입니다." } } };

  it("comes right after the head, in the words of the file, by the name it has there", () => {
    expect(briefOf("tving").text).toMatch(/Not made or approved by the company\.\n\n- First screen \(Opening picture, desktop\): One show at a time, with the next one showing at the right edge\. .*\n- Canvas: /);
    expect(fileOf("tving")).toContain(`### Opening picture, desktop\n\n${/^- First screen \([^)]*\): (.*)$/m.exec(briefOf("tving").text)![1]}\n`);
    expect(briefOf("tving", { lang: "ko" }).text).toMatch(/승인한 자료가 아니에요\.\n\n- 첫 화면\(Opening picture, desktop\): 한 번에 작품 하나를 보여 주고 오른쪽 끝에 다음 작품이 살짝 보입니다\. .*\n- 바탕: /);
    for (const id of ["naver", "samsung", "starbucks", "tving"]) expect(briefOf(id, { lang: "ko" }).text, id).toMatch(LINE);
  });

  it("is there only where someone wrote down which part it is, and nothing else changes by it", () => {
    for (const id of ["karrot", "hyundai", "toss"]) for (const lang of ["en", "ko"] as const) expect(briefOf(id, { lang }).text, id).not.toMatch(LINE);
    for (const lang of ["en", "ko"] as const) for (const purpose of [undefined, ...BRIEF_PURPOSES]) {
      const of = (extra: Partial<BriefSource>) => buildBrief(source(without, extra), { lang, for: purpose }), before = of({ sections });
      expect(of({ sections, words: { parts: words.parts } })).toEqual(before);
      expect(of({ sections, words: { ...words, opening: "Another part" } })).toEqual(before);
      const after = of({ sections, words });
      expect(after.text).toMatch(LINE);
      expect({ ...after, text: after.text.replace(LINE, "") }).toEqual(before);
    }
  });

  it("gives way to all the rest where the brief is full", () => {
    const rules = { title: "Do's and Don'ts", markdown: `### Do\n\n- Use ${"wide ".repeat(20)}margins.\n- Use ${"calm ".repeat(20)}pictures.\n\n### Don't\n\n- Use ${"loud ".repeat(20)}colours.\n` };
    const before = buildBrief(source(without, { sections: [...sections, rules] })), after = buildBrief(source(without, { sections: [{ title: "Components", markdown: sections[0].markdown.replace("edge to edge", `edge ${"to edge ".repeat(40)}`) }, rules], words }));
    expect(before.text).toContain("- Don't: Use loud");
    expect(after).toEqual(before);
    // Naver's English brief is full of rules; the Korean one has the room.
    expect(briefOf("naver").text).not.toMatch(LINE);
  });
});

describe("colours, faces and rules", () => {
  it("does not call a colour the text when it cannot be read on the canvas", () => {
    expect(value("sixt", "text")).toBe("#1a1a1a"); // foreground is #ffffff there, for dark photos
    const { values, notInBrief } = buildBrief(source({ colors: { canvas: "#ffffff", foreground: "#fefefe" } }));
    expect(values.map((v) => v.role)).toEqual(["canvas"]);
    expect(notInBrief).toContain("text");
  });

  it("names a substitute only when it was measured, and only with its label", () => {
    const { text } = briefOf("toss");
    expect(text).toContain("Toss Product Sans (no open licence found)");
    expect(text).toMatch(/IBM Plex Sans \(latin\), Pretendard Variable \(hangul\): substitute, not the brand face/);
    const unmeasured = buildBrief(source({ fonts: { roles: { ui: "Brand" }, faces: { Brand: { distribution: "none-asserted", substitutes: { latin: { family: "Inter" } } } } } }));
    expect(unmeasured.text).toContain("Brand (no open licence found)");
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

  it("drops lines about citing the record and lines that send the reader to a section of the file", () => {
    const markdown = "## Do's and Don'ts\n\n### Do\n- Cite the rebrand of 2020.\n- Follow the rebrand case study.\n- Set titles in the display face (§3).\n- Read the renderer's button type.\n- Keep corners at 8px.\n";
    expect(rulesOf(source({}, { sections: [{ title: "Do's and Don'ts", markdown }] })).map((r) => r.text)).toEqual(["Keep corners at 8px."]);
    for (const { id } of REGISTRY) expect(briefOf(id).text, id).not.toMatch(/^- (?:Do|Don't): .*(?:§|\bcite\b)/im);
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
