/**
 * What a filled reference may say, and where it says it is from (scripts/fill). Each case is a fault that was found once: a
 * value nobody published, a claim that cites another file, a page that was never read. The screens and packages are made up.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import * as carry from "../../scripts/fill/carry.mjs";
import * as compiler from "../../scripts/fill/compile.mjs";
import * as fetching from "../../scripts/fill/fetch.mjs";
import { landingChanges, readFile_ } from "../../scripts/fill/file.mjs";
import { insideOf, toLines } from "../../scripts/fill/inside.mjs";
import { partWas, hashOf, lookOf, pagesOf, screensOf, write8 } from "../../scripts/fill/look.mjs";
import * as official from "../../scripts/fill/official.mjs";
import { elementsOf, findParts, paintPage, pictureOf, plateOf, readPictures, readTexts, STYLES, treeOf } from "../../scripts/fill/page-read.mjs";
import { publishedOf } from "../../scripts/fill/published.mjs";
import * as sweeping from "../../scripts/fill/sweep.mjs";
import { unseen } from "../../scripts/fill/unseen.mjs";
import { refuse } from "../../scripts/fill/visits.mjs";
import { fromText, prepare, recordOf, sameFile, sourceOf, stackFor, stackRead, stacksOf, textOf, wordless } from "../../scripts/fill/write.mjs";
import { parseV3 } from "../scripts/lib/design-md-v3.mjs";
import { drawing } from "../src/lib/parts/drawing.mjs";
import { fromLines, linesOf, marksOf } from "../src/lib/parts/list.mjs";
import { partsOf } from "../src/lib/parts";
import { drawPart } from "../src/lib/parts/draw";

// The refusals of this machine are no matter of a test.
const REFUSED = process.env.OMD_FILL_REFUSED = join(tmpdir(), `omd-refused-${process.pid}-b.jsonl`); afterAll(() => rmSync(REFUSED, { force: true }));

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the tools are plain JavaScript and hand over plain objects
const ko = (en: string) => ({ en, ko: "말" }), CHIP = "rootage:made-up.example/rootage@2.0.0/components/chip.json#", TYPE = "rootage:made-up.example/rootage@2.0.0/components/typography.json#", FACE = "npm:@made-up/css@1.2.3/base.css#--family";
const row = (at: string, value: string) => ({ component: "x", prop: "x", value, at });
const published = [
  { ref: "npm:@made-up/css@1.2.3", rows: [{ name: "--family", value: "-apple-system, Made Up Sans, sans-serif", theme: "", at: FACE }], parts: [] },
  { ref: "rootage:made-up.example/rootage@2.0.0", rows: [], parts: [row(CHIP + "/rest/bg", "#eeeeee"), row(CHIP + "/pressed/bg", "#123456"), row(CHIP + "/chosen/bg", "#222222"), row(CHIP + "/chosen/fg", "#ffffff"), row(CHIP + "/y", "12px"), row(CHIP + "/x", "16px"), row(CHIP + "/height", "36px"), row(TYPE + "/size", "18px"), row(TYPE + "/weight", "700"), row(TYPE + "/line", "1.5")] },
];
const text = (box: number[], words: string) => ({ box, z: 2, text: { family: "Pretendard, sans-serif", size: 16, weight: 600, line: 21, track: 0, color: "#111111", on: "#ffffff", own: true, runs: [[...box, words, 3]] } });
const card = (id: number, w: number, h: number, radius: number, words: string, y = 100, kind = "card") => ({ id, kind, n: 1, x: 10, y, w, h, on: "#ffffff", tree: { box: [0, 0, w, h], z: 1, fill: "#fafafa", radius, children: [text([12, 12, 40, 21], words)] } });
const reading = { look: { line: ko("One line."), paragraph: ko("One paragraph."), points: [ko("One point.")] }, colors: [] as Any[], type: [] as Any[], parts: [{ at: "p1", name: "made-up-card", title: ko("Made-up card"), use: ko("A card.") }] as Any[] };
const chip = (at: object) => ({ name: "made-up-chip", type: "toggle", use: ko("A choice."), at });

let home: string;
const url = "https://made-up.example/form", surface = { id: "form", url, viewport: "phone" };
/** The folder of a brand as the sweep and the look leave it; `page` and `plan` change what was swept and what is asked now. */
function folder({ page = {}, plan = {}, parts = [card(1, 200, 100, 12, "Go")] as Any[], surfaces = [{ ...surface, ...plan }] as Any[] } = {}) {
  rmSync(home, { recursive: true, force: true }); for (const d of ["sweep/form", "read"]) mkdirSync(join(home, d), { recursive: true });
  writeFileSync(join(home, "plan.sweep.json"), JSON.stringify({ id: "karrot", surfaces })); writeFileSync(join(home, "official.json"), JSON.stringify(published.map((ref) => ({ ...ref, read: "2026-12-30" }))));
  const file = join(home, "sweep/form/sweep.json"); writeFileSync(file, JSON.stringify({ asked: url, url, viewport: "phone", kind: "product", stacks: "whole", read: "2026-12-30T00:00:00.000Z", page: { width: 390, height: 844 }, surfaces: [{ fill: "#0a7f3f", on: "#ffffff" }], texts: [], pictures: { share: 0 }, layout: { centred: [], left: [], between: [] }, states: {}, vars: {}, parts, ...page }));
  writeFileSync(join(home, "read/look.json"), JSON.stringify({ sweeps: { form: hashOf(file) }, pages: { form: { asked: url, url, viewport: "phone", kind: "product", ...((page as Any).url ? { url: (page as Any).url } : {}) } }, colours: [{ at: "c1", value: "#0a7f3f", area: 0.1, letters: 0, on: ["form"] }], steps: [], parts: parts.map((p, i) => ({ p: `p${i + 1}`, at: `form/${p.id}`, screen: "form", id: p.id, n: p.n, w: p.w, h: p.h, inside: insideOf(p) })) }));
}
const compile = (change: object = {}, had = {}): Any => { writeFileSync(join(home, "reading.json"), JSON.stringify({ ...structuredClone(reading), ...change })); return compiler.compile(home, had); };
/** What would be written into Karrot's file, joined: every claim with the addresses of its surface and its source. */
const written = (change: object) => { const c = compile(change), made = prepare("karrot", c) as Any; expect(made.problems).toEqual([]); const side = JSON.parse(made.made.sidecarJson).verification_v2; return (path: string) => { const claim = side.claims[path], at = (list: string, id: string) => side[list].find((x: Any) => x.id === id); return { ...claim, surface: at("surfaces", claim.surface_id), source: at("sources", claim.source_id) }; }; };
beforeAll(() => { home = mkdtempSync(join(tmpdir(), "omd-fill-evidence-")); folder(); });
afterAll(() => { rmSync(home, { recursive: true, force: true }); vi.unstubAllGlobals(); });

it("takes as the opening only a part of the first page of the plan", () => {
  expect(compile()).toMatchObject({ wrong: [], opening: undefined }); expect(compile({ opening: "made-up-card" })).toMatchObject({ wrong: [], opening: "Made-up card" }); expect(compile({ opening: "another" }).wrong).toEqual(["opening: another is no part of form, the first page of the plan"]);
  // The same part, read on a page that comes second in the plan.
  folder({ surfaces: [{ ...surface, id: "home" }, surface] }); mkdirSync(join(home, "sweep/home")); const sweep = join(home, "sweep/home/sweep.json"), at = join(home, "read/look.json"), look = JSON.parse(readFileSync(at, "utf8")); writeFileSync(sweep, readFileSync(join(home, "sweep/form/sweep.json"))); writeFileSync(at, JSON.stringify({ ...look, sweeps: { ...look.sweeps, home: hashOf(sweep) }, pages: { home: look.pages.form, ...look.pages } }));
  const { wrong } = compile({ opening: "made-up-card" }); folder(); expect(wrong).toEqual(["opening: made-up-card is no part of home, the first page of the plan"]);
});

describe("a control has only values that were published", () => {
  it.each([
    ["a colour written into the name of a field", { pressed: { "fg #987654, bg": CHIP + "/pressed/bg" } }], ["a colour in place of a pointer", { pressed: { bg: "#987654" } }], ["no name for a value of a state", { pressed: CHIP + "/pressed/bg" }],
    ["names where a field has one value", { bg: { "#987654": CHIP + "/rest/bg" } }], ["a number", { pressed: { bg: 7 } }], ["a list outside padding", { height: [CHIP + "/height", CHIP + "/y"] }],
    ["values of one field from two files", { selected: { bg: CHIP + "/chosen/bg", fg: FACE } }],
  ])("refuses %s", (_, at) => { const c = compile({ controls: [chip(at)] }); expect(c.wrong.length).toBeGreaterThan(0); expect(JSON.stringify(c.controls)).not.toContain("987654"); });
  it("refuses a value written into a row of a scale", () => { const rows = (name: string, what: string) => compile({ scales: [{ title: ko("Levels"), use: ko("Ten."), rows: [{ name, at: { [what]: CHIP + "/rest/bg" } }] }] }).wrong; expect(rows("Level 1", "fill")).toEqual([]); expect(rows("Level 1", "letters #987654, fill")).toHaveLength(1); expect(rows("Level `#987654`", "fill")).toHaveLength(1); });
  it("takes them by name", () => { const c = compile({ controls: [chip({ bg: CHIP + "/rest/bg", padding: [CHIP + "/y", CHIP + "/x"], selected: { bg: CHIP + "/chosen/bg", fg: CHIP + "/chosen/fg" } })] }); expect(c.wrong).toEqual([]); expect(c.controls[0].values).toMatchObject({ bg: "#eeeeee", padding: "12px 16px", selected: "bg #222222, fg #ffffff" }); });
});

describe("a sentence, a title and a name hold no colour somebody typed", () => {
  const rows = [{ name: "Level 1", at: { fill: CHIP + "/rest/bg" } }], at = { bg: CHIP + "/rest/bg" }, look = reading.look;
  it.each([
    ["the name of a control", { controls: [{ ...chip(at), name: "chip-#987654" }] }], ["the use of a control", { controls: [{ ...chip(at), use: ko("filled #987654") }] }], ["the title of a scale", { scales: [{ title: ko("Levels #987654"), use: ko("Ten."), rows }] }], ["the use of a scale", { scales: [{ title: ko("Levels"), use: ko("from rgb(1, 2, 3)"), rows }] }],
    ["the use of a colour", { colors: [{ at: "c1", name: "made-up-green", role: "accent", use: ko("like #987654") }] }], ["the opening", { look: { ...look, line: ko("All #987654.") } }], ["the Korean of the opening", { look: { ...look, line: { en: "One line.", ko: "바탕은 #987654" } } }], ["the scope", { look: { ...look, scope: ko("read #987654") } }],
    ["the title of a part", { parts: [{ ...reading.parts[0], title: ko("Card #987654") }] }], ["the use of a part", { parts: [{ ...reading.parts[0], use: ko("on #987654") }] }],
  ])("in %s", (_, change) => expect(compile(change).wrong.length).toBeGreaterThan(0));
  it("under a product shot only when it was read", () => {
    const shot = { id: 1, kind: "card", n: 1, x: 0, y: 0, w: 100, h: 100, on: "#ffffff", tree: { box: [0, 0, 100, 100], z: 1, fill: "#fafafa", children: [{ box: [10, 10, 80, 80], z: 2, picture: "photo" }] } }; folder({ parts: [shot] });
    const wrong = (by: string) => compile({ parts: [{ ...reading.parts[0], marks: { 1: { shows: ko("shoes on grey"), by } } }] }).wrong.join(); const [bad, good] = [wrong("product shot on #987654"), wrong("product shot on #0a7f3f")]; folder(); expect(bad).toContain("#987654"); expect(good).toBe("");
  });
  it("and a size that was typed is told, to be held against the page", () => { const c = compile({ parts: [{ ...reading.parts[0], use: ko("Stands 8px apart.") }] }); expect(c.wrong).toEqual([]); expect(c.wide).toEqual(["Stands 8px apart."]); });
});

describe("a claim cites the file it is from", () => {
  const change = { controls: [chip({ bg: CHIP + "/rest/bg", height: CHIP + "/height", padding: [CHIP + "/y", CHIP + "/x"], selected: { bg: CHIP + "/chosen/bg", fg: CHIP + "/chosen/fg" } })], type: [{ at: { size: TYPE + "/size", weight: TYPE + "/weight", line: TYPE + "/line", family: FACE }, name: "madeUp7", use: ko("a title") }] };
  it("with a surface and a source of its own for every published file", () => {
    const of = written(change); for (const [path, file] of [["components.made-up-chip.height", "components/chip.json"], ["components.made-up-chip.backgroundColor", "components/chip.json"], ["typography.madeUp7.fontSize", "components/typography.json"], ["typography.madeUp7.fontFamily", "base.css"]]) { const claim = of(path); expect([path, claim.surface.url.endsWith(file), claim.source.url]).toEqual([path, true, claim.surface.url]); }
  });
  it("with every pointer a value was put together from", () => {
    const of = written(change); expect(of("components.made-up-chip.selected").selector).toBe(`${CHIP}/chosen/bg; ${CHIP}/chosen/fg`); expect(of("components.made-up-chip.padding").selector).toBe(`${CHIP}/y; ${CHIP}/x`); expect(of("typography.madeUp7.lineHeight").selector).toBe(`${TYPE}/line; ${TYPE}/size`);
  });
  it("and says that a kind and a use are our words, not a measurement", () => { const of = written(change); for (const path of ["components.made-up-chip.type", "components.made-up-chip.use", "typography.madeUp7.use"]) { const { method, selector } = of(path); expect([path, method, selector]).toEqual([path, "editorial", undefined]); } });
  it("again when it is written a second time, and leaves nothing of the first behind", () => {
    const again = (prepare("karrot", compile()) as Any); expect(again.problems).toEqual([]); // the file as it stands is a second run already for what this branch wrote
    const side = JSON.parse(readFileSync(resolve(__dirname, "../references/karrot/reference.json"), "utf8")).verification_v2;
    for (const [path, claim] of Object.entries(side.claims) as [string, Any][]) { if (!/^(?:npm|gh|rootage):/.test(claim.selector ?? "")) continue; const file = /@[^/]+(\/[^#]+)#/.exec(claim.selector)![1], surface = side.surfaces.find((s: Any) => s.id === claim.surface_id), source = side.sources.find((s: Any) => s.id === claim.source_id); expect([path, surface.url.endsWith(file), source.url.endsWith(file)]).toEqual([path, true, true]); }
  });
});

describe("a second reading of published values", () => {
  const side = () => JSON.parse(readFileSync(resolve(__dirname, "../references/karrot/reference.json"), "utf8")).verification_v2, front = (text: string) => (parseV3(text) as Any).frontmatter, had = front(readFileSync(resolve(__dirname, "../references/karrot/DESIGN.md"), "utf8")), old = side(), at = (path: string) => old.claims[path].selector.split("; ") as string[];
  /** Karrot's published files again, as its evidence names them: read on `day`, with their values as the file has them. */
  const publish = (day: string, values: [string, string][]) => writeFileSync(join(home, "official.json"), JSON.stringify([{ ref: "karrot", read: day, rows: [], parts: values.map(([pointer, value]) => row(pointer, value)) }]));
  const step = had.typography.t5Bold, STEP: [string, string][] = [[at("typography.t5Bold.fontSize")[0], step.fontSize], [at("typography.t5Bold.fontWeight")[0], String(step.fontWeight)], [at("typography.t5Bold.lineHeight")[0], step.lineHeight]];
  const chip = had.components["seed-chip"], [chosenBg, chosenFg] = chip.selected.split(", ").map((s: string) => s.split(" ")[1]), of = (k: string) => at(`components.seed-chip.${k}`), CONTROL: [string, string][] = [[of("backgroundColor")[0], chip.backgroundColor], [of("textColor")[0], chip.textColor], [of("rounded")[0], chip.rounded], [of("height")[0], chip.height], [of("pressed")[0], chip.pressed.replace("bg ", "")], [of("selected")[0], chosenBg], [of("selected")[1], chosenFg]];
  const control = (name = "seed-chip") => ({ controls: [{ name, type: chip.type, use: { en: chip.use, ko: "말" }, at: { bg: of("backgroundColor")[0], fg: of("textColor")[0], radius: of("rounded")[0], height: of("height")[0], pressed: { bg: of("pressed")[0] }, selected: { bg: of("selected")[0], fg: of("selected")[1] } } }] });
  const again = (day: string, values: [string, string][], change: object) => { publish(day, values); const made = prepare("karrot", compile(change)) as Any; folder(); return { ...made, side: made.made && JSON.parse(made.made.sidecarJson).verification_v2, front: made.made && front(made.made.designMd) }; };
  it("touches the fields it gives, and leaves a face from another file where it stands", () => {
    const made = again("2026-12-30", STEP, { type: [{ at: { size: STEP[0][0], weight: STEP[1][0], line: STEP[2][0] }, name: "t5Bold", use: { en: step.use, ko: "말" } }] }); expect(made.problems).toEqual([]); expect(made.front.typography.t5Bold).toEqual(step); expect(made.side.claims).toEqual(old.claims);
  });
  it("reads a weight that is published by its name as the number CSS gives that name", () => {
    const as = (weight: string) => { publish("2026-12-30", STEP.map(([p, v], i) => [p, i === 1 ? weight : v] as [string, string])); const c = compile({ type: [{ at: { size: STEP[0][0], weight: STEP[1][0], line: STEP[2][0] }, name: "t5Bold", use: { en: step.use, ko: "말" } }] }); folder(); return c.wrong.length ? c.wrong : c.type[0].weight; };
    expect(["Regular", "Bold", "Semi Bold", "ExtraLight", "medium", "700"].map(as)).toEqual([400, 700, 600, 200, 500, 700]); expect(as("Poster")).toHaveLength(1);
  });
  it("takes a tracking away that was measured to be none", () => {
    const name = "brand-phone-title", claim = old.claims[`typography.${name}.fontSize`], from = { kind: "screen", screen: "company-phone", surface: "corporate", url: old.sources.find((s: Any) => s.id === claim.source_id).url, date: claim.captured, viewport: "phone" }, t = had.typography[name]; expect(t.letterSpacing).toBeTruthy();
    const made = prepare("karrot", { ...compile(), type: [{ name, size: parseFloat(t.fontSize), weight: t.fontWeight, line: parseFloat(t.lineHeight), track: 0, family: t.fontFamily, use: { en: t.use, ko: "말" }, from }] }) as Any; expect(made.problems).toEqual([]); expect(front(made.made.designMd).typography[name]).toEqual({ ...t, letterSpacing: undefined }); expect(Object.keys(JSON.parse(made.made.sidecarJson).verification_v2.claims)).not.toContain(`typography.${name}.letterSpacing`);
  });
  it("on a later day is the same control, with the new day on its evidence", () => {
    for (const day of ["2026-12-30", "2026-12-31"]) { const made = again(day, CONTROL, control()); expect([day, made.problems]).toEqual([day, []]); expect(made.front.components["seed-chip"]).toEqual(chip); const file = made.side.surfaces.filter((s: Any) => s.url.endsWith("/components/chip.json")); expect(file).toHaveLength(1); expect(file[0].inspected).toBe(day); for (const [path, claim] of Object.entries(made.side.claims) as [string, Any][]) if (path.startsWith("components.seed-chip.")) expect([path, claim.captured, claim.surface_id]).toEqual([path, day, file[0].id]); }
  });
  it("of a newer version is of the same file, and another file is not", () => { const npm = (v: string, f = "base.css") => `https://cdn.jsdelivr.net/npm/@made-up/css@${v}/${f}`, gh = (v: string) => `https://github.com/made-up/kit/blob/${v}/tokens.json`; expect([sameFile(npm("1.2.3"), npm("2.0.0-rc.1")), sameFile(gh("44db1e4"), gh("91aa0c2")), sameFile(npm("1.2.3"), npm("1.2.3", "chip.css")), sameFile("https://made-up.example/a", "https://made-up.example/b")]).toEqual([true, true, false, false]); });
  it("is refused under a name that something else has", () => { expect(again("2026-12-31", CONTROL, control("seed-list-item")).problems.join()).toContain("seed-list-item is in the file already"); const theirs = Object.keys(had.components).find((k) => old.claims[`components.${k}.type`]?.method === "computed-style")!; expect(again("2026-12-30", CONTROL, control(theirs)).problems.join()).toContain(`${theirs} is in the file already`); });
});

describe("a stack of faces", () => {
  const family = (value: string) => { const at = "npm:@made-up/css@1.2.3/other.css#--stack"; writeFileSync(join(home, "official.json"), JSON.stringify([...published, { ref: "npm:@made-up/css@1.2.3", rows: [{ name: "--stack", value, theme: "", at }] }].map((ref) => ({ ...ref, read: "2026-12-30" })))); const c = compile({ type: [{ at: { size: TYPE + "/size", weight: TYPE + "/weight", line: TYPE + "/line", family: at }, name: "madeUp7", use: ko("a title") }] }), made = prepare("karrot", c) as Any; folder(); expect(made.problems).toEqual([]); return made.text.match(/madeUp7:[\s\S]*?family: (.+)/)[1].replace(/^['"]|['"]$/g, ""); };
  const had = Object.values(sourceOf("karrot").fm.tokens.typography as Record<string, Any>).map((t) => t?.family).find((f) => typeof f === "string" && f.includes(",")) as string;
  it("is the one that was read, also when one with the same first face is there", () => { const first = had.split(",")[0]; expect(family(`${first}, Another Face, serif`)).toBe(`${first}, Another Face, serif`); });
  it("read off a page is written with the substitutes that were chosen for the company's faces, and only for those", () => {
    const known = { "Brand Sans": { substitutes: { latin: { family: "Poppins" } } }, "Brand Text": { substitutes: { hangul: { family: "Asta Sans" } }, alternatives: { hangul: [{ family: "Pretendard Variable" }] } } }, stacks = ["Brand Sans, Brand Text, Poppins, Asta Sans, sans-serif", "Brand Text, Asta Sans, sans-serif", "Old Face, Device Face, sans-serif"], of = (family: string) => stackFor(family, { kind: "screen" }, stacks, known);
    expect(of("Brand Text, Dotum, sans-serif")).toBe(stacks[1]); expect(of('"Brand Sans", "Brand Text", Dotum, sans-serif')).toBe(stacks[0]);
    expect(of("Brand Sans, sans-serif")).toBe("Brand Sans, sans-serif"); expect(of("Brand Text, Brand Sans, sans-serif")).toBe("Brand Text, Brand Sans, sans-serif"); // another face of theirs, or another order, is another stack
    expect(stackFor("Brand Text, Windows Face, sans-serif", { kind: "screen" }, stacks, { ...known, "Windows Face": { evidence: ["declared-only"] } })).toBe(stacks[1]);
    expect(of("Old Face, New Face, serif")).toBe("Old Face, New Face, serif"); expect(of("Brand Sans, Brand Text, Dotum, Gulim")).toBe(stacks[0]); expect(of("New Face, Dotum, Gulim, Batang")).toBeNull(); // older sweeps kept four faces
  });
  it("read off a page has the substitutes that were measured for its weight, as the file has them or put together from its faces", () => {
    const known = { "Brand Sans": { substitutes: { latin: { family: "Light Latin", forWeights: "300–500" }, hangul: { family: "Light Hangul", forWeights: "300–500" } }, alternatives: { hangul: [{ family: "Heavy Hangul", forWeights: "700–800", setAt: { 800: 700 } }, { family: "Another" }] } } }, stacks = ["Brand Sans, Heavy Hangul, sans-serif", "Brand Sans, Light Latin, Light Hangul, sans-serif"], at = (weight?: number, have = stacks) => stackFor("Brand Sans, Dotum, sans-serif", { kind: "screen" }, have, known, weight);
    expect([at(400), at(500), at(700)]).toEqual([stacks[1], stacks[1], stacks[0]]); expect(at(400, [stacks[0]])).toBe(stacks[1]); for (const none of [200, 600, 800]) expect(at(none)).toBe("Brand Sans, sans-serif"); expect(at()).toBe(stacks[0]);
    expect(stackFor("Brand Text, sans-serif", { kind: "screen" }, ["Brand Text, Poppins, sans-serif"], { "Brand Text": { substitutes: { latin: { family: "Poppins" } } } }, 900)).toBe("Brand Text, Poppins, sans-serif");
    // no stack of the file begins as the page's does: its faces that the file knows, their substitutes, and what is no face
    const mono = { "Brand Mono": { substitutes: { latin: { family: "Fira Code" } } }, "Brand Poster": {} }; expect(stackFor("Brand Mono, ui-monospace, Menlo, monospace, serif", { kind: "screen", whole: true }, [], mono, 400)).toBe("Brand Mono, Fira Code, ui-monospace, monospace, serif"); expect(stackFor("Brand Poster, Brand Mono, Arial, sans-serif", { kind: "screen", whole: true }, ["Brand Poster, sans-serif"], mono, 500)).toBe("Brand Poster, Brand Mono, Fira Code, sans-serif"); expect(stackFor("Brand Poster, Arial, sans-serif", { kind: "screen", whole: true }, [], mono, 500)).toBe("Brand Poster, Arial, sans-serif");
  });
  it("has a claim that says what the page had, and which faces beside it are ours", () => {
    const known = { "Brand Sans": { substitutes: { latin: { family: "Poppins" } }, alternatives: { hangul: [{ family: "Asta Sans" }] } } }, say = (page: string, file: string, whole = true) => stackRead(page, { whole }, file, known);
    expect(say("'Brand Sans', Dotum, sans-serif", "Brand Sans, Poppins, sans-serif")).toBe("read there: Brand Sans, Dotum, sans-serif; ours beside it, as substitutes: Poppins"); expect(say("Brand Sans, Poppins, sans-serif", "Brand Sans, Poppins, sans-serif")).toBeUndefined(); expect(say("Brand Sans, Dotum, Gulim, Batang", "Brand Sans, sans-serif", false)).toBe("read there, the first four: Brand Sans, Dotum, Gulim, Batang");
    const step = { family: "Karrot Sans, Dotum, sans-serif", size: 18, weight: 700, line: 31, track: 0 }; folder({ page: { texts: [{ ...step, inks: { "#111111 on #ffffff": 5 } }] } }); const made = prepare("karrot", compile({ type: [{ at: "form:18/700/31", name: "madeUp9", use: ko("a title") }] })) as Any; folder(); expect(made.problems).toEqual([]);
    const claim = JSON.parse(made.made.sidecarJson).verification_v2.claims["typography.madeUp9.fontFamily"]; expect(claim).toMatchObject({ method: "computed-style", selector: "read there: Karrot Sans, Dotum, sans-serif; ours beside it, as substitutes: Noto Sans KR" }); expect(Object.keys(claim).sort()).toEqual(["captured", "method", "selector", "source_id", "surface_id"]);
  });
  it("that an earlier run wrote for one page is not given to another", () => {
    const LIVE = "new sans, new sans Fallback, system-ui, sans-serif", SIGN_IN = "New Sans, New Sans Fallback", OLD = "Old Sans, sans-serif", claim = (method: string, source_id = "live-live") => ({ method, source_id, surface_id: "live", captured: "2026-12-31" }), claims = { "tokens.typography.tab.size": claim("computed-style"), "tokens.typography.tab.use": claim("editorial"), "tokens.typography.body.size": claim("computed-style", "home-july"), "tokens.typography.body.use": claim("editorial") };
    const file = { tokens: { typography: { tab: { family: LIVE }, body: { family: OLD }, note: {} } }, verification_v2: { claims } }, stacks = stacksOf(file); expect(stacks).toEqual([OLD]); // of "body" only the words are ours
    expect(stackFor(SIGN_IN, { kind: "screen", whole: true }, stacks, {})).toBe(SIGN_IN); expect(stackFor(SIGN_IN, { kind: "screen", whole: true }, [OLD, LIVE], {})).toBe(LIVE); // what the second run said
  });
  it("of four faces is whole when the page was read whole, and is asked for again when nobody says so", () => {
    const step = { family: "Example Sans, Helvetica, Arial, Verdana", size: 19, weight: 600, line: 27, track: 0 }, made = (page: object) => { folder({ page }); const file = join(home, "read/look.json"), look = JSON.parse(readFileSync(file, "utf8")); writeFileSync(file, JSON.stringify({ ...look, steps: [{ at: "t1", ...step, share: 1, on: ["form"] }] })); const c = compile({ type: [{ at: "t1", name: "madeUp8", use: ko("a title") }] }); expect(c.wrong).toEqual([]); const out = prepare("karrot", c) as Any; folder(); return out; };
    const whole = made({}); expect(whole.problems).toEqual([]); expect(whole.text).toContain(step.family); expect(made({ stacks: undefined }).problems.join()).toContain("cut short");
  });
  it("is the one that is there when they differ in quotes and spaces alone", () => expect(family(had.split(",").map((f) => `"${f.replace(/["']/g, "").trim()}"`).join(" ,"))).toBe(had));
});

describe("a colour is from a page that was read", () => {
  const colour = { colors: [{ at: "c1", name: "made-up-green", role: "accent", use: ko("the button") }] };
  it("cites the address the page had in the end", () => { folder({ page: { url: "https://made-up.example/final" } }); expect(compile(colour)).toMatchObject({ wrong: [], colors: [{ from: { url: "https://made-up.example/final" } }] }); folder(); });
  it("also when only a bar that stays in place has it", () => {
    const bar = { ...card(2, 390, 74, 0, "Choose"), tree: { box: [0, 0, 390, 74], z: 1, fill: "#1e3932", children: [{ box: [16, 24, 100, 21], z: 2, text: { family: "Pretendard", size: 14, weight: 400, line: 21, track: 0, color: "rgba(255, 255, 255, 0.7)", on: "#1e3932", runs: [[16, 24, 100, 21, "Choose", 2]] } }] } }; folder({ parts: [bar] });
    const at = (value: string) => compile({ colors: [{ at: `form:${value}`, name: "bar-green", role: "surface", use: ko("the bar") }] }); expect(at("#1e3932")).toMatchObject({ wrong: [], colors: [{ value: "#1e3932", from: { url } }] }); expect(at("rgba(255, 255, 255, 0.7)").wrong).toEqual([]); expect(at("#1e3933").wrong.join()).toContain("was not read there"); folder();
  });
  it.each([
    ["another address", { plan: { url: "https://new.example/" } }], ["another width", { plan: { viewport: "desktop" } }], ["another kind of page", { plan: { kind: "corporate" }, page: { kind: "product" } }], ["what another button opens", { plan: { press: "Open" } }], ["an address that was not read then", { page: { asked: "https://old.example/" } }],
  ])("refuses a sweep of %s under the same name", (_, how) => { folder(how); expect(compile(colour).wrong.join("\n")).toMatch(/^form/m); folder(); });
  it("refuses a sweep that does not say what kind of page it is, also when the look is made again", () => {
    folder({ page: { kind: undefined, surfaces: [{ fill: "#0a7f3f", on: "#ffffff", tags: { div: 1 }, near: [], share: 0.1, n: 1 }], texts: [{ family: "Pretendard", size: 16, weight: 400, line: 24, track: 0, chars: 9, n: 1, sample: "Some text", tags: { p: 1 }, inks: { "#0a7f3f on #ffffff": 9 } }] }, plan: { kind: "corporate" } }); const { screens } = screensOf(home) as Any, look = lookOf(screens) as Any; expect(screens[0].problem).toMatch(/^form.*kind.*sweep it again/);
    writeFileSync(join(home, "read/look.json"), JSON.stringify({ ...look, sweeps: { form: screens[0].hash }, pages: pagesOf(screens) })); expect(compile(colour).wrong.join("\n")).toMatch(/^form/m); folder();
  });
  it("refuses a look that was made of other pages", () => { const file = join(home, "read/look.json"), look = JSON.parse(readFileSync(file, "utf8")); look.pages.form.url = "https://made-up.example/before"; writeFileSync(file, JSON.stringify(look)); expect(compile(colour).wrong.join()).toContain("form"); folder(); });
  /** What an earlier visit left: the reading, its still in another width as well, and the record of both. */
  const earlier = () => { folder(); for (const [file, body] of [["sweep/form/view.png", "old"], ["screens/390/form.png", "old"], ["screens/1440/form.png", "old"], ["screens/390/form.elements.json", "[]"], ["screens/walk.json", JSON.stringify({ records: [{ key: "form", width: 390 }, { key: "other", width: 390 }] })]]) { mkdirSync(join(home, file, ".."), { recursive: true }); writeFileSync(join(home, file), body); } for (const f of ["tried.json"]) rmSync(join(home, "sweep/form", f), { force: true }); }, planOf = () => JSON.parse(readFileSync(join(home, "plan.sweep.json"), "utf8")), there = () => readdirSync(join(home, "sweep/form")).sort(), visit = (read: Any) => (sweeping as Any).visit(null, home, planOf(), planOf().surfaces[0], read);
  it.each([["refused", 3], ["failed", 1]])("takes nothing away when the page is %s", async (how, code) => {
    earlier(); const was = readFileSync(join(home, "sweep/form/sweep.json"), "utf8"); let during: string[] = []; const said = await visit(async (_: Any, __: Any, out: string) => { during = there(); mkdirSync(join(out, "parts"), { recursive: true }); writeFileSync(join(out, "view.png"), "half"); return { [how]: "a reason" }; });
    expect(said).toMatchObject({ code, line: expect.stringContaining("a reason") }); expect(during).toEqual(["sweep.json", "view.png"]); expect(readFileSync(join(home, "sweep/form/sweep.json"), "utf8")).toBe(was); expect(readFileSync(join(home, "sweep/form/view.png"), "utf8")).toBe("old"); expect(existsSync(join(home, "screens/390/form.png"))).toBe(true); expect(existsSync(join(home, "sweep.new/form"))).toBe(false);
    // A visit that only failed leaves the reading of its day, and says so beside it; a refusal is on record for every folder, below.
    if (how === "refused") expect(there()).toEqual(["sweep.json", "view.png"]); else { expect(said.line).toContain("is still there"); expect(JSON.parse(readFileSync(join(home, "sweep/form/tried.json"), "utf8"))).toMatchObject({ asked: url, failed: "a reason" }); expect(compile(colour)).toMatchObject({ wrong: [], again: [expect.stringContaining("that failed: a reason")] }); rmSync(join(home, "sweep/form/tried.json")); } folder();
  });
  it("also when the browser dies on the way", async () => { earlier(); const said = await visit(async (_: Any, __: Any, out: string) => { mkdirSync(out, { recursive: true }); writeFileSync(join(out, "sweep.json"), "{"); throw new Error("gone"); }); expect(said.code).toBe(1); expect(there()).toEqual(["sweep.json", "tried.json", "view.png"]); expect(compile(colour).wrong).toEqual([]); rmSync(join(home, "sweep/form/tried.json")); folder(); });
  it("and is not used once its address, or the one it led to, is on record as one that refused", () => {
    const ends = "https://made-up.example/final"; folder({ page: { url: ends } }); for (const at of ["made-up.example", "made-up.example/final", new URL(url).host + new URL(url).pathname]) { refuse([at], "a reason"); expect(() => compile(colour), at).toThrow("a reason"); rmSync(REFUSED); } refuse(["made-up.example/elsewhere", "sub.made-up.example"], "a reason"); expect(compile(colour).wrong).toEqual([]); rmSync(REFUSED); folder();
  });
  it("and of two runs in one folder the second opens nothing, and takes nothing of the first away", async () => {
    earlier(); let on = () => {}; const open = new Promise<void>((go) => { on = go; }), fresh = { ...JSON.parse(readFileSync(join(home, "sweep/form/sweep.json"), "utf8")), url, seconds: 1, vars: {}, read: "2027-01-03T00:00:00.000Z" }, surface = { ...planOf().surfaces[0], kind: "design-system" }; let opened = 0;
    const first = (sweeping as Any).visit(null, home, planOf(), surface, async (_: Any, __: Any, out: string) => { mkdirSync(join(out, "parts"), { recursive: true }); writeFileSync(join(out, "parts/1.png"), "first"); await open; writeFileSync(join(out, "sweep.json"), JSON.stringify(fresh)); return fresh; });
    for (const id of ["form", "other"]) expect(await (sweeping as Any).visit(null, home, planOf(), { ...surface, id }, async () => { opened++; return { failed: "x" }; })).toMatchObject({ code: 1, line: expect.stringContaining("another sweep is at work") }); expect(opened).toBe(0);
    on(); expect((await first).code).toBe(0); expect(readFileSync(join(home, "sweep/form/parts/1.png"), "utf8")).toBe("first"); expect(readdirSync(home).filter((f) => /^sweep\./.test(f))).toEqual([]);
    // The same from the command line, and a run that was killed does not hold the folder for ever.
    const run = () => spawnSync(process.execPath, [resolve(process.cwd(), "../scripts/fill/sweep.mjs"), join(home, "plan.sweep.json")], { encoding: "utf8", timeout: 20_000 }); writeFileSync(join(home, "sweep.lock"), String(process.pid)); const { status, stderr, stdout } = run(); expect([status, stdout]).toEqual([1, ""]); expect(stderr).toContain("another sweep is at work"); expect(readFileSync(join(home, "sweep.lock"), "utf8")).toBe(String(process.pid));
    const { pid } = spawnSync(process.execPath, ["-e", ""]); writeFileSync(join(home, "sweep.lock"), String(pid)); expect((await visit(async () => { opened++; return { failed: "x" }; })).line).toContain("failed: x"); expect(opened).toBe(1); expect(existsSync(join(home, "sweep.lock"))).toBe(false); rmSync(join(home, "sweep/form"), { recursive: true }); mkdirSync(join(home, "sweep/form")); folder();
  }, 30_000);
  it("writes the reason in its place when nothing was read before", async () => { folder(); rmSync(join(home, "sweep/form"), { recursive: true }); expect((await visit(async () => ({ failed: "a reason" }))).code).toBe(1); expect(there()).toEqual(["sweep.json"]); expect(() => compile(colour)).toThrow("a reason"); rmSync(join(home, "sweep/form"), { recursive: true }); mkdirSync(join(home, "sweep/form")); folder(); });
  it("puts a reading in the place of the one before when it is whole, and nothing of that one stays", async () => {
    earlier(); const fresh = { ...JSON.parse(readFileSync(join(home, "sweep/form/sweep.json"), "utf8")), url, kind: "design-system", seconds: 1, vars: {}, read: "2027-01-03T00:00:00.000Z" }, said = await (sweeping as Any).visit(null, home, planOf(), { ...planOf().surfaces[0], kind: "design-system" }, async (_: Any, __: Any, out: string) => { mkdirSync(out, { recursive: true }); writeFileSync(join(out, "sweep.json"), JSON.stringify(fresh)); return fresh; });
    expect(said.code).toBe(0); expect(there()).toEqual(["sweep.json"]); expect(JSON.parse(readFileSync(join(home, "sweep/form/sweep.json"), "utf8")).read).toBe(fresh.read); for (const gone of ["sweep.old/form", "sweep.new/form", "screens/390/form.png", "screens/1440/form.png"]) expect(existsSync(join(home, gone)), gone).toBe(false); expect(JSON.parse(readFileSync(join(home, "screens/walk.json"), "utf8")).records.map((r: Any) => r.key)).toEqual(["other"]); folder();
  });
});

describe("an opening", () => {
  it("with a claim about everything is held against the pictures again", () => { const look = { ...reading.look, points: [ko("The button is never blue."), ko("The button is black at rest.")] }; expect(compile({ look }).wide).toEqual(["The button is never blue."]); });
});

describe("a published name", () => {
  const css = (text: string, file: string) => official.readCss(text, `npm:ui@1/${file}`), end = (rows: Any[], name: string, theme = "") => { const r = (official.resolve(rows).rows as Any[]).filter((x) => x.name === name && x.theme === theme).at(-1); return r.end ?? r.value; };
  it("means what its own file says", () => expect(end([...css(":root{--ink:#111111}", "a.css"), ...css(":root{--ink:#222222;--text:var(--ink)}", "b.css")], "--text")).toBe("#222222"));
  it("means what other files say only when they agree", () => { const text = css(":root{--text:var(--ink)}", "c.css"), a = css(":root{--ink:#111111}", "a.css"); expect(end([...a, ...text], "--text")).toBe("#111111"); expect(end([...a, ...css(":root{--ink:#111111}", "b.css"), ...text], "--text")).toBe("#111111"); expect(end([...a, ...css(":root{--ink:#222222}", "b.css"), ...text], "--text")).toBe("var(--ink)"); });
  it("keeps to its theme before it falls back", () => { const rows = [...css(":root{--ink:#111111;--text:var(--ink)} .dark{--ink:#eeeeee;--text:var(--ink)} .dark{--edge:var(--line)} :root{--line:#cccccc}", "a.css")]; expect([end(rows, "--text"), end(rows, "--text", "dark"), end(rows, "--edge", "dark")]).toEqual(["#111111", "#eeeeee", "#cccccc"]); });
  it("keeps its theme on the way down, over a name that has none and into another file", () => {
    const one = css(":root{--ink:#111111;--alias:var(--ink)} :root.dark{--ink:#222222;--text:var(--alias)}", "a.css"); expect([end(one, "--text", "dark"), end(one, "--alias")]).toEqual(["#222222", "#111111"]);
    const two = [...css(":root{--ink:#111111;--alias:var(--ink)} .dark{--ink:#222222}", "a.css"), ...css(":root{--ink:#333333;--text:var(--alias)} .dark{--text:var(--alias)}", "b.css")]; expect([end(two, "--text"), end(two, "--text", "dark")]).toEqual(["#111111", "#222222"]);
  });
  it("that leads in a circle is left as it is written", () => expect(end(css(":root{--a:var(--b);--b:var(--a)}", "a.css"), "--a")).toContain("var("));
  it("was read on the day its file says", () => { folder(); expect(publishedOf(home, "karrot").at(FACE)).toMatchObject({ read: "2026-12-30" }); });
});

describe("a page that was read again", () => {
  const was = (parts: Any[]) => ({ form: Object.fromEntries(parts.map((p) => [p.id, { kind: p.kind, w: p.w, h: p.h, y: p.y, fill: p.tree.fill, line: p.tree.line }])) }), look = (parts: Any[]) => ({ colours: [], steps: [], parts: parts.map((p, i) => ({ p: `p${i + 1}`, at: `form/${p.id}` })) });
  const over = (before: Any[], after: Any[], given: object) => (carry as Any).carryOver({ reading: { colors: [], type: [], parts: [], ...structuredClone(given) }, old: look(before), was: was(before), now: look(after), screens: [{ id: "form", d: { parts: after } }] });
  const before = [card(1, 200, 100, 12, "Card")], after = [card(1, 300, 48, 4, "Field", 20, "field"), card(2, 200, 100, 12, "Card")];
  it("carries a corner to the place its part went to", () => { const { reading: r, lost } = over(before, after, { parts: [{ name: "card", at: "p1" }], rounded: [{ name: "card", at: "p1" }, { name: "again", at: "form/1" }, { name: "seed", at: CHIP + "/x" }] }); expect(lost).toEqual([]); expect([r.parts[0].at, ...r.rounded.map((x: Any) => x.at)]).toEqual(["form/2", "form/2", "form/2", CHIP + "/x"]); });
  it("marks what is gone, so that nothing is written from it", () => { const { reading: r, lost } = over(before, [after[0]], { rounded: [{ name: "card", at: "p1" }] }); expect(lost).toHaveLength(1); folder(); expect(compile({ rounded: r.rounded }).wrong).toHaveLength(1); });
  it("marks what could be either of two", () => { const twins = [card(1, 200, 100, 12, "Card", 400), card(2, 200, 100, 12, "Card", 460)], { lost } = over([card(1, 200, 100, 12, "Card", 430)], twins, { parts: [{ name: "card", at: "p1" }] }); expect(lost).toHaveLength(1); });
});

describe("a site is asked before every request", () => {
  /** A made-up net: `shut` hosts refuse every robot; an address can lead to another. */
  const net = (leads: Record<string, string>, shut: string[], status = 200) => { const asked: string[] = []; vi.stubGlobal("fetch", async (at: string) => { const { host, pathname, href } = new URL(at); asked.push(host + pathname); if (pathname === "/robots.txt") return new Response(shut.includes(host) ? "User-agent: *\nDisallow: /" : "", { status: 200 }); return leads[href] ? new Response(null, { status: 302, headers: { location: leads[href] } }) : Object.defineProperty(new Response("{}", { status }), "url", { value: at }); }); return asked; };
  it("also when an open address leads to a shut one", async () => { const asked = net({ "https://open-a.example/kit.json": "https://shut-a.example/kit.json" }, ["shut-a.example"]); await expect((fetching as Any).ask("https://open-a.example/kit.json")).rejects.toThrow(/robots\.txt/); expect(asked).toContain("shut-a.example/robots.txt"); expect(asked).not.toContain("shut-a.example/kit.json"); });
  it("also for the services that programs use, and when one of them leads elsewhere", async () => {
    const asked = net({ "https://registry.npmjs.org/kit": "https://shut-d.example/kit" }, ["itunes.apple.com", "shut-d.example"]); await expect(fetching.ask("https://itunes.apple.com/search?term=x")).rejects.toThrow(/robots\.txt/); await expect(fetching.ask("https://registry.npmjs.org/kit")).rejects.toThrow(/robots\.txt/); expect(asked).toEqual(["itunes.apple.com/robots.txt", "registry.npmjs.org/robots.txt", "registry.npmjs.org/kit", "shut-d.example/robots.txt"]);
  });
  it("also for the files of a design system", async () => { const asked = net({}, ["shut-b.example"]); expect(await (official as Any).read("rootage:https://shut-b.example/rootage")).toMatchObject({ files: 0 }); expect(asked).toEqual(["shut-b.example/robots.txt"]); });
  it("before a page is opened", async () => { net({}, ["shut-c.example"]); expect(await sweeping.sweep(unopened, { url: "https://shut-c.example/", viewport: "phone" } as Any, home)).toMatchObject({ refused: expect.stringContaining("robots.txt") }); });
  const unopened = { newContext: () => { throw new Error("opened"); } } as Any, ONCE = "before a person has taken that line out";
  it("and never again at an address that refused, whichever folder, name or width it is for, nor at the one that led there", async () => {
    net({ "https://from-e.example/a": "https://shut-e.example/b" }, ["shut-e.example"]); rmSync(REFUSED, { force: true }); await expect(fetching.ask("https://from-e.example/a")).rejects.toThrow(/robots\.txt/); expect(JSON.parse(readFileSync(REFUSED, "utf8"))).toMatchObject({ at: ["from-e.example/a", "shut-e.example/b"], why: expect.stringContaining("shut-e.example refuses") });
    const was = readFileSync(REFUSED, "utf8"), asked = net({}, []); for (const at of ["https://from-e.example/a", "https://from-e.example/a/#top", "http://shut-e.example/b"]) { await expect(fetching.ask(at), at).rejects.toThrow(ONCE); for (const viewport of ["phone", "desktop"]) expect(await sweeping.sweep(unopened, { id: "another", url: at, viewport } as Any, join(home, "another"))).toMatchObject({ refused: expect.stringContaining(ONCE) }); }
    /* where a page led before */ expect(await sweeping.sweep(unopened, { url: "https://other-e.example/", led: "https://shut-e.example/b" } as Any, home)).toMatchObject({ refused: expect.stringContaining(ONCE) }); expect(asked).toEqual([]); expect(readFileSync(REFUSED, "utf8")).toBe(was); await fetching.ask("https://from-e.example/other"); expect(asked).toContain("from-e.example/other");
  });
  it("and the page that leads to one that refused is put down, and not used", async () => {
    net({}, []); refuse(["ends-f.example/b"], "HTTP 403"); const page = { goto: async () => null, url: () => "https://ends-f.example/b", evaluate: async () => ({}), waitForTimeout: async () => {} }, on = { newContext: async () => ({ newPage: async () => page, close: async () => {} }) }; let used = 0;
    for (let k = 0; k < 2; k++) expect(await sweeping.arrive(on as Any, { url: "https://leads-f.example/", viewport: "desktop" } as Any, async () => { used++; })).toMatchObject({ refused: expect.stringContaining("HTTP 403") }); expect(used).toBe(0); expect(readFileSync(REFUSED, "utf8").trim().split("\n").map((l) => JSON.parse(l).at).slice(-2)).toEqual([["ends-f.example/b"], ["leads-f.example/", "ends-f.example/b"]]);
    net({ "https://file-f.example/kit.json": "https://ends-f.example/b" }, []); await expect(fetching.ask("https://file-f.example/kit.json")).rejects.toThrow("HTTP 403"); net({}, []);
    /* a host is all of that host, and no other */ refuse(["whole-f.example"], "HTTP 403"); await expect(fetching.ask("https://whole-f.example/any?x=1")).rejects.toThrow(ONCE); await fetching.ask("https://sub.whole-f.example/");
  });
  it("and a file that was not given is not asked for again, and the others of that host are", async () => {
    for (const status of [403, 429]) { rmSync(REFUSED, { force: true }); net({ "https://led-i.example/a": "https://file-i.example/a" }, [], status); expect((await fetching.ask("https://led-i.example/a")).status).toBe(status); expect(JSON.parse(readFileSync(REFUSED, "utf8"))).toMatchObject({ at: ["led-i.example/a", "file-i.example/a"], why: `HTTP ${status}` }); const asked = net({}, []); await expect(fetching.ask("https://led-i.example/a")).rejects.toThrow(ONCE); expect(asked).toEqual([]); expect((await fetching.ask("https://led-i.example/b")).status).toBe(200); } rmSync(REFUSED);
  });
  it("and nowhere while a line of the refusals cannot be read: it may be about any address", async () => { const asked = net({}, []); for (const line of ['{ "at": ["cut-g', "{}", "null"]) { writeFileSync(REFUSED, `${line}\n`); await expect(fetching.ask("https://open-g.example/"), line).rejects.toThrow("line 1 of"); expect(() => screensOf(home), line).toThrow("line 1 of"); expect(readFileSync(REFUSED, "utf8")).toBe(`${line}\n`); } expect(asked).toEqual([]); rmSync(REFUSED); });
  it("and a button is pressed on a company's documentation only", async () => { for (const kind of ["product", "corporate", undefined]) await expect(sweeping.sweep(null as Any, { url: "https://open-a.example/", kind, parts: ["sheet"], press: "Open" } as Any, home)).rejects.toThrow("only on a page of kind design-system"); await expect(sweeping.sweep(null as Any, { url: "https://open-a.example/", kind: "design-system", press: "Open" } as Any, home)).rejects.toThrow("for the parts it names"); });
  it("by scripts that do not wait for each other: one that imports another in a circle stands still when it is run", () => {
    const dir = resolve(__dirname, "../../scripts/fill"), to = (file: string) => [...readFileSync(join(dir, file), "utf8").matchAll(/(?:from|import\()\s*"\.\/([\w-]+\.mjs)"/g)].map((m) => m[1]), walk = (file: string, above: string[]): string[] => (above.includes(file) ? [[...above, file].join(" → ")] : to(file).flatMap((next) => walk(next, [...above, file])));
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".mjs"))) expect(walk(file, [])).toEqual([]);
  });
  it("by one set of rules", () => { const dir = resolve(__dirname, "../../scripts/fill"); expect(existsSync(join(dir, "robots.mjs"))).toBe(false); for (const f of readdirSync(dir).filter((f) => /\.mjs$/.test(f))) expect([f, /(?<![\w.])fetch\(/.test(readFileSync(join(dir, f), "utf8"))]).toEqual([f, false]); });
});

describe("a field that was measured on something else", () => {
  const before = sourceOf("karrot").fm, claims = before.verification_v2.claims as Record<string, Any>, [name, k] = Object.entries(before.tokens.components as Record<string, Any>).flatMap(([n, x]) => Object.keys(x).filter((f) => !["type", "use", "states"].includes(f) && claims[`tokens.components.${n}.${f}`]?.selector).map((f) => [n, f]))[0], at = `components.${name}.${k}`, old = claims[`tokens.${at}`];
  const drop = (drops: object[], record?: string) => prepare("karrot", compile({ drops }), { record }) as Any;
  it("goes to the record with its place and the reason, and the rest of the control stays", () => {
    const made = drop([{ at, why: "It was read on an empty box." }]); expect(made.problems).toEqual([]); const now = sourceOf("karrot").fm.tokens.components[name], left = (parseV3(made.made.designMd) as Any).frontmatter.components[name], was = (parseV3(readFileSync(resolve(__dirname, "../references/karrot/DESIGN.md"), "utf8")) as Any).frontmatter.components[name];
    expect(Object.keys(was).length - Object.keys(left).length).toBe(1); for (const [f, v] of Object.entries(left)) expect(was[f]).toEqual(v); expect(Object.keys(JSON.parse(made.made.sidecarJson).verification_v2.claims).filter((p) => p.startsWith(`components.${name}.`))).toHaveLength(Object.keys(claims).filter((p) => p.startsWith(`tokens.components.${name}.`)).length - 1);
    const { what, text } = made.moved.find((m: Any) => m.what.endsWith(", taken out")); expect(what).toBe(`\`${name}\`, ${k}, taken out`); expect(text).toContain(`- ${k}: ${now[k]} (${old.captured}, `); expect(text).toContain(`\`${old.selector}\``); expect(text).toContain("It was read on an empty box.");
  });
  it("needs a reason, is a value of a control, and has to be there or in the record", () => {
    expect(drop([{ at }]).problems.join()).toContain("needs the reason"); for (const other of [`components.${name}.use`, "components.nobody.height", "colors.primary"]) expect(drop([{ at: other, why: "x" }]).problems.join()).toContain("is no value of a control");
    const gone = `components.${name}.nothing`; expect(drop([{ at: gone, why: "x" }]).problems.join()).toContain("to take out"); const record = readFileSync(resolve(__dirname, "../references/karrot/.verification.md"), "utf8"); expect(drop([{ at: gone, why: "x" }], `${record}\n### From: \`${name}\`, nothing, taken out\n`).problems).toEqual([]);
  });
});

describe("a state in words", () => {
  const say = (...list: [string, string, string?][]) => compiler.stateWords(list.map(([what, to, on = "itself"]) => ({ on, what, from: "0px", to })));
  it("is no change only when nothing was measured", () => { expect(say()).toBe("no change"); expect(say(["border-top-width", "2px"])).toBe("line 2px wide at the top"); expect(say(["something-new", "1"])).toBeNull(); });
  it("that there are no words for is left out of the file and told", () => { folder({ page: { states: { button: { words: "Go", w: 10, h: 10, pressed: [{ on: "itself", what: "something-new", from: "0", to: "1" }], focus: [] } } } }); const c = compile({ states: { button: ["form"] } }); expect(c.unsaid.join()).toContain("something-new"); expect(JSON.stringify(c.states)).not.toContain("something-new"); expect(JSON.stringify(c.states)).toContain("no change"); folder(); });
  it("names the one it was read on, where another has the same words", () => {
    folder({ page: { states: { button: { words: "Go", w: 10, h: 10, pressed: [], focus: [] } } } }); const line = (button: Any) => { const c = compile({ states: { button: [button] } }); expect(c.wrong).toEqual([]); return (prepare("karrot", c) as Any).text.split("\n").find((l: string) => l.startsWith('- Button "Go"')); }, [plain, named] = [line("form"), line({ at: "form", is: "the black button of a plan" })];
    expect(plain).toContain('- Button "Go", 10 × 10px'); expect(named).toContain('- Button "Go", the black button of a plan, 10 × 10px'); expect(compile({ states: { button: [{ at: "form", is: "the #123456 button" }] } }).wrong.join()).toContain("somebody typed"); folder();
  });
  it("says all of it", () => {
    expect(say(["border-top-width", "2px"], ["border-bottom-width", "2px"], ["border-top-color", "rgb(0, 0, 0)"], ["border-bottom-color", "rgb(0, 0, 0)"])).toBe("line 2px wide, line #000000"); expect(say(["border-top-color", "rgb(0, 0, 0)"], ["border-bottom-color", "rgb(255, 255, 255)"])).toBe("line #000000 at the top, line #ffffff at the foot");
    expect(say(["outline-color", "rgb(0, 0, 0)"])).toBe("ring #000000"); expect(say(["background-color", "rgb(0, 0, 0)", "around 1"])).toBe("fill of its box #000000"); expect(say(["border-bottom-color", "rgb(0, 0, 0)", "around 2"])).toBe("line of its box #000000 at the foot");
  });
  it("says who moves, by how much it shrinks, what comes in over it, and a line under the words once", () => {
    const from = (what: string, was: string, to: string, on = "itself", more = {}) => compiler.stateWords([{ on, what, from: was, to, ...more }]), up = "matrix(1, 0, 0, 1, 0, -28)"; expect(from("transform", "none", up)).toBe("moves 28px up"); expect(from("transform", "none", up, "label")).toBe("its words move 28px up"); expect(from("transform", "none", up, "after")).toBe("a layer over it moves 28px up");
    expect(from("transform", "none", "matrix(0.95, 0, 0, 0.95, 0, 0)")).toBe("shrinks to 0.95"); expect(from("transform", "none", "matrix(1.005, 0, 0, 1.015, 0, 0)")).toContain("matrix"); expect(from("text-decoration-line", "none", "underline")).toBe("underlined"); expect(from("text-decoration-line", "underline", "none")).toBe("no underline");
    expect(from("opacity", "0", "1", "after", { of: "rgba(6, 11, 17, 0.06)" })).toBe("a layer over it comes in, rgba(6, 11, 17, 0.06)"); expect(from("opacity", "0", "1", "after")).toContain("its colour was not read"); expect(from("opacity", "1", "0", "after")).toBe("the layer over it goes"); expect(from("opacity", "1", "0.5")).toBe("opacity 0.5");
  });
  it("is said of the one it was measured on, as far as it was measured, and never with the address of a file", () => {
    const list = (...changes: Any[]) => (changes.map(([on, what, was, to]) => ({ on, what, from: was, to }))), say = (face: string | undefined, ...changes: Any[]) => (compiler as Any).stateWords(list(...changes), undefined, face), up = ["transform", "none", "matrix(1, 0, 0, 1, 0, -2.25)"];
    expect(say("before", ["before", ...up])).toBe("its face moves 2.25px up"); expect(say("before", ["before", "box-shadow", "none", "rgb(0, 0, 0) 0px 1px 0px 0px"])).toBe("shadow #000000 0px 1px 0px 0px"); expect(say("before", ["before", "opacity", "1", "0.5"])).toBe("opacity of its face 0.5");
    expect(say(undefined, ["label", "opacity", "1", "0.5"])).toBe("opacity of its words 0.5"); expect(say(undefined, ["after", "box-shadow", "none", "rgb(0, 0, 0) 0px 1px 0px 0px"])).toBe("shadow of a layer over it #000000 0px 1px 0px 0px"); expect(say(undefined, ["around 1", "outline-style", "none", "solid"], ["around 1", "outline-width", "3px", "1px"])).toBe("ring of its box 1px solid");
    /* a layer has the colour of the letters without showing any */ expect(say(undefined, ["itself", "color", "rgb(0, 0, 0)", "rgb(255, 0, 0)"], ["after", "color", "rgb(0, 0, 0)", "rgb(255, 0, 0)"])).toBe("letters #ff0000"); expect(say("before", ["itself", "color", "rgb(0, 0, 0)", "rgb(255, 0, 0)"], ["before", "color", "rgb(0, 0, 0)", "rgb(255, 0, 0)"])).toBe("letters #ff0000"); /* one that had another colour changed by itself */ expect(say(undefined, ["itself", "color", "rgb(0, 0, 0)", "rgb(255, 0, 0)"], ["after", "color", "rgb(0, 128, 0)", "rgb(255, 0, 0)"])).toBe("letters #ff0000, letters of a layer over it #ff0000");
    const FILE = 'url("https://made-up.example/img?session=DEMO")'; expect(say(undefined, ["itself", "background-image", "none", FILE])).toBe("its picture changes"); expect(say(undefined, ["around 1", "background-image", FILE, "none"], ["after", "background-image", "none", FILE])).toBe("the picture of its box changes, the picture of a layer over it changes"); /* what was measured beside it is not lost with it */ expect(say(undefined, ["itself", "filter", "none", "url(#a)"], ["itself", "opacity", "1", "0.5"])).toBe("filter changes, opacity 0.5");
    /* the same photo under another gradient is no other photo */ const over = (top: string) => `linear-gradient(${top}, ${top}), ${FILE}`, RED = "rgb(255, 0, 0)"; expect(say(undefined, ["itself", "background-image", over("rgb(0, 0, 0)"), over(RED)])).toBe("fill linear-gradient(#ff0000, #ff0000)"); expect(say(undefined, ["itself", "background-image", over(RED), FILE])).toBe("the gradient goes"); expect(say(undefined, ["itself", "background-image", FILE, over(RED).replace("DEMO", "2")])).toBe("its picture changes, fill linear-gradient(#ff0000, #ff0000)");
    // The fields of a control take only what is so of the control.
    const go = card(1, 200, 48, 12, "Go", 100, "button"); folder({ parts: [go], page: { states: { button: { words: "Go", w: 200, h: 48, nodes: [7], face: "before", pressed: list(["label", "opacity", "1", "0.5"], ["before", "opacity", "1", "0.4"], ["before", "background-color", "rgb(0, 0, 0)", "rgb(255, 0, 0)"], ["before", ...up], ["itself", "filter", "none", FILE]), focus: [] } } } }); const file = join(home, "sweep/form/sweep.json"), d = JSON.parse(readFileSync(file, "utf8")); d.parts[0].nodes = [7]; writeFileSync(file, JSON.stringify(d));
    expect(compile({ parts: [{ ...reading.parts[0], type: "button" }] }).parts[0].recipe.pressed).toBe("bg #ff0000"); folder();
    // Whatever way one came, a file is not written with an address in it, and the refusal does not repeat it.
    const c = compile(); c.parts[0].lines[0] += ` · fill ${FILE}`; const { problems } = prepare("karrot", c) as Any; expect(problems.join()).toContain("the address of a file got into the text"); expect(problems.join()).not.toContain("DEMO"); const clean = compile(), made = prepare("karrot", clean) as Any; clean.sweeps[0].system = { shared: 2, differ: [{ name: "--picture", page: FILE, published: ["none"] }] }; expect(recordOf(clean, made).proof).toContain("`--picture` is a file, published none");
  });
});

describe("a sentence in the front matter", () => {
  const components = () => sourceOf("karrot").fm.tokens.components as Record<string, Any>, name = Object.keys(components()).find((k) => components()[k].use?.length > 60 && components()[k].states)!, NEW = "The button of the made-up form.", move = (at: string, more: object = { on: "form", put: NEW }) => prepare("karrot", compile({ moves: [{ at, ...more }] })) as Any;
  it("is moved to the evidence, word for word, and the new one says where it was seen", () => {
    const old = components()[name].use, made = move(`components.${name}.use`); expect(made.problems).toEqual([]); expect(made.moved).toContainEqual({ what: `\`${name}\`, use`, text: old }); expect((parseV3(made.made.designMd) as Any).frontmatter.components[name].use).toBe(NEW);
    const side = JSON.parse(made.made.sidecarJson).verification_v2, claim = side.claims[`components.${name}.use`]; expect(claim).toMatchObject({ method: "editorial", captured: "2026-12-30" }); expect(claim.selector).toBeUndefined(); expect(side.surfaces.find((s: Any) => s.id === claim.surface_id).url).toBe(url);
  });
  it("is done when it stands there already", () => { const kept = components()[name].use; expect(move(`components.${name}.use`, { on: "form", put: kept }).moved).toEqual([]); });
  it.each([["a value", "components.NAME.textColor"], ["a part that is not there", "components.nobody.use"], ["something that is no field", "components.NAME.colour"], ["another corner of the file", "tokens.note"]])("is a sentence, not %s", (_, at) => expect(move(at.replace("NAME", name)).problems.length).toBeGreaterThan(0));
  it("does not go without a new one, without a page, or for a colour nobody read", () => { const at = `components.${name}.use`; for (const more of [{ on: "form" }, { put: NEW }, { on: "nowhere", put: NEW }, { on: "form", put: "It is #987654." }]) expect([more, move(at, more).problems.length > 0]).toEqual([more, true]); });
});

const cutOf = (body: string, heading: string) => body.slice(body.indexOf(heading)).split(/\n(?=##? )|\n(?=### )/)[0];
describe("a section of the file", () => {
  const kream = sourceOf("kream").body, first = (title: string, more: object[] = []) => prepare("kream", { ...compile({ parts: [{ ...reading.parts[0], title: ko(title) }, ...more] }), id: "kream" }) as Any;
  it("that somebody else wrote is not replaced by a part of the same title", () => { expect(kream).toContain("\n### Header\n"); expect(first("Header").problems.join("\n")).toContain('"### Header" stands'); });
  it("is ours by the list in the record alone, not by a sentence in it", () => { const own = cutOf(sourceOf("karrot").body, "### Visual Theme & Atmosphere"); expect(own).toContain("This is our reading of the screens"); const made = prepare("karrot", compile(), { record: "" }) as Any; expect(made.moved.map((m: Any) => m.what)).toContain("Visual Theme & Atmosphere"); });
  it("does not stand there twice", () => expect(first("One card", [{ ...reading.parts[0], name: "another", title: ko("One card") }]).problems.join("\n")).toContain("One card"));
  it("is new where no other has its title", () => { const made = first("One card"); expect(made.problems.filter((p: string) => /stands|twice/.test(p))).toEqual([]); });
});

describe("what lies where, in a part", () => {
  type Box = [number, number, number, number]; const tree = (w: number, h: number, children: object[]) => ({ id: 1, kind: "panel", n: 1, x: 0, y: 0, w, h, on: "#ffffff", tree: { box: [0, 0, w, h], z: 1, fill: "#f4f5f6", radius: 5, children } }), box = (b: Box, z: number, fill: string, children: object[] = []) => ({ box: b, z, fill, children }), say = (b: Box, z: number, words: string, own = true) => ({ box: b, z, text: { family: "Pretendard, sans-serif", size: 14, weight: 500, line: b[3], track: 0, color: "#111111", on: "#ffffff", own, runs: [[...b, words, z]] } }), icon = (b: Box, shape: Box, z: number) => ({ box: b, z, picture: "icon", ink: "#111111", shape, sketch: (z % 2 ? "0f" : "f0").repeat(32) }), said = (part: object) => { const lines = toLines(insideOf(part as Any)), { root, strange } = fromLines(lines); expect(strange).toEqual([]); expect(linesOf(root)).toEqual(lines); return lines; }, draw = (lines: string[]) => drawing(lines.filter((l) => !/ icon: /.test(l)).join("\n"), { brand: "x", part: "Card", colors: {}, typography: {}, face: "sans-serif", ko: true, logo: {}, slots: {} }, { icons: {}, stock: [] })!;
  it("reads a row on a picture, bars that cross as one sign, columns over a full line as columns, and the widest of centred rows in the middle", () => {
    const at = (list: string[], words: string) => list.find((l) => l.includes(words))!;
    // A picture has a height of its own for its signs; it was taken for the place at which the row parts.
    expect(said(tree(300, 200, [say([10, 4, 60, 20], 2, "Above"), { box: [0, 40, 300, 120], z: 3, picture: "photo", tone: "#888888", children: [box([200, 60, 6, 6], 4, "#ffffff"), box([210, 60, 6, 6], 5, "#ffffff"), box([220, 60, 6, 6], 6, "#ffffff")] }])).join("\n")).toMatch(/picture \(photo\): .* · row/);
    const bar = (b: Box, turn?: string) => ({ ...box(b, 3, "#5e5d59"), ...(turn ? { turn } : {}) }), sign = (...bars: object[]) => at(said(tree(200, 60, [say([10, 20, 60, 20], 2, "Question"), ...bars])), "icon"); expect(sign(bar([170, 29, 12, 2]), bar([175, 24, 2, 12]))).toContain("icon: 12px × 12px"); expect(sign(bar([170, 29, 14, 2], "0.707 0.707 -0.707 0.707"), bar([170, 29, 14, 2], "0.707 -0.707 0.707 0.707"))).toContain("icon: 11.3px × 11.3px"); /* turned by another angle it takes up more room, and one that is stretched is no cross whose size is known */ expect(sign(bar([170, 29, 14, 2], "0.866 0.5 -0.5 0.866"), bar([170, 29, 14, 2], "0.5 -0.866 0.866 0.5"))).toContain("icon: 13.1px × 13.1px"); expect(said(tree(200, 60, [say([10, 20, 60, 20], 2, "Question"), bar([170, 29, 14, 2], "1.4 1.4 -0.7 0.7"), bar([175, 24, 2, 14])])).join()).not.toContain("icon"); expect(said(tree(200, 60, [say([10, 20, 60, 20], 2, "Menu"), bar([170, 24, 12, 2]), bar([170, 30, 12, 2])])).join()).not.toContain("icon");
    const links = (x: number, n: number, high = 20) => ({ box: [x, 10, 120, 100], z: 2, children: Array.from({ length: n }, (_, k) => say([x, 10 + k * (high + 4), 50 + k * 9, high], 3, `${"ABC"[Math.floor(x / 150)]}${k}`)) }), foot = said(tree(480, 180, [{ box: [0, 0, 480, 120], z: 1, children: [links(10, 4), links(160, 3, 24), links(310, 4)] }, box([0, 140, 480, 1], 4, "#dddddd"), say([10, 150, 300, 20], 5, "The last line")])); expect(at(foot, "A0")).toContain('4 × text "A0 | A1 | A2 | A3"'); expect(at(foot, "B0")).toContain('3 × text "B0 | B1 | B2"');
    const rows = said(tree(300, 80, [{ box: [20, 10, 260, 20], z: 1, children: [say([20, 10, 120, 20], 2, "One of these"), say([160, 10, 120, 20], 2, "and another")] }, { box: [70, 50, 160, 20], z: 1, children: [say([70, 50, 70, 20], 2, "A third"), say([160, 50, 70, 20], 2, "a fourth")] }])); expect(rows[0]).toContain("content in the middle"); expect(rows.filter((l) => /^ {2}- row/.test(l)).map((l) => [l.includes("centre"), l.includes("full")])).toEqual([[true, false], [true, false]]);
  });
  const PAIR = [box([11, 235, 338, 60], 2, "#ffffff", [say([30, 250, 100, 20], 3, "Wheel")]), box([11, 308, 338, 173], 4, "#ffffff", [say([30, 330, 100, 20], 5, "Roof")])], ARROWS = [box([0, 275, 44, 44], 8, "#1f2d3d"), box([316, 275, 44, 44], 9, "#1f2d3d")];
  it("keeps the place of a thing laid over others, from the nearest corner of the box it lies in", () => {
    const lines = said(tree(360, 594, [...PAIR, ...ARROWS])); expect(lines.filter((l) => l.includes("44px × 44px"))).toEqual(["  - box: 44px × 44px · fill #1f2d3d · laid over at middle left 0px", "  - box: 44px × 44px · fill #1f2d3d · laid over at middle right 0px"]); expect(lines[0]).toContain("gap 13px");
    const bubble = said(tree(350, 621, [box([21, 175, 308, 362], 2, "#f1f2f5", [say([40, 190, 100, 20], 3, "Bill")]), box([230, 525, 99, 30], 9, "#000000", [say([240, 530, 79, 20], 10, "Sold out")]), box([21, 551, 308, 42], 4, "#ffffff", [say([140, 561, 70, 21], 5, "Tell me")])])); expect(bubble.find((l) => l.includes("#000000"))).toMatch(/^ {2}- box: 99px × 30px .*laid over at bottom 66px right 21px$/);
  });
  it("in the middle of it, and under it", () => { const seal = said(tree(300, 200, [box([20, 20, 260, 80], 2, "#ffffff"), box([20, 100, 260, 80], 3, "#eeeeee"), box([130, 80, 40, 40], 8, "#ff0000")])); expect(seal.at(-1)).toBe("  - box: 40px × 40px · fill #ff0000 · laid over in the middle"); const low = said(tree(300, 200, [box([100, 60, 180, 90], 2, "#ff0000"), say([20, 80, 200, 20], 5, "One line"), say([20, 110, 200, 20], 6, "Another")])); expect(low.at(-1)).toBe("  - box: 180px × 90px · fill #ff0000 · laid under at bottom 50px right 20px"); });
  it("and is drawn there, out of the row", () => { const html = draw(said(tree(360, 594, [...PAIR, ...ARROWS]))).html; for (const side of ["left", "right"]) expect(html.match(new RegExp(`position:absolute;height:44px;top:0;bottom:0;margin-top:auto;margin-bottom:auto;${side}:0px`, "g"))).toHaveLength(1); expect(html).toMatch(/^<div style="[^"]*position:relative/); });
  it("gives a sign the distances of its ink, not of the room for a finger", () => { const bar = said(tree(390, 56, [say([20, 18, 60, 20], 2, "Home"), icon([262, 8, 40, 40], [270, 18, 24, 20], 3), icon([302, 8, 40, 40], [312, 18, 20, 20], 4), icon([342, 8, 40, 40], [353, 21, 18, 14], 5)])); expect(bar[0]).toContain("gap 18px"); expect(bar.join()).toContain("21px after the one before"); });
  it("writes no padding when there is none to name", () => { const lines = said({ ...tree(360, 60, []), tree: { box: [0, 0, 360, 60], z: 1, fill: "#f4f5f6", children: [say([0, 0, 120, 20], 2, "Name"), say([0, 40, 80, 20], 3, "Place")] } }); expect(lines[0]).not.toMatch(/pad\s*(?:·|$)/); });
  it("gives a line its length where the column around it has none", () => { const menu = said(tree(390, 55, [say([20, 18, 60, 20], 2, "Model"), { box: [350, 19, 20, 18], z: 3, children: [0, 8, 16].map((y) => ({ box: [350, 19 + y, 20, 2], z: 4, fill: "#000000" })) }])); expect(menu.at(-1)).toMatch(/3 × rule: 20px × 2px/); });
  it("says how far a leaf is turned, and draws it so", () => { const check = said(tree(100, 60, [{ box: [40, 20, 9, 6], z: 2, line: "0 | 0 | 1px solid #111111 | 1px solid #111111", turn: "0.707 -0.707 0.707 0.707" }, { box: [40, 40, 12, 1], z: 3, fill: "#999999", turn: "0.707 0.707 -0.707 0.707" }, { box: [60, 40, 12, 1], z: 3, fill: "#999999", turn: "2 0 0 2" }])); expect(check.join("\n")).toMatch(/box: 9px × 6px .*turned -45°/); expect(check.filter((l) => /rule/.test(l)).map((l) => /turned 45°/.test(l))).toEqual([true, false]); expect(draw(check).html.match(/transform:rotate\((?:-45|45)deg\)/g)).toHaveLength(2); });
  it("does not call a row centred that begins where the rows around it begin", () => {
    const row = (y: number, w: number, z: number) => [icon([20, y, 24, 24], [20, y, 24, 24], z), { ...say([60, y, w, 20], z + 1, "A line of words"), text: { ...say([60, y, w, 20], z + 1, "A line of words").text, runs: [[60, y, w, 20, "A line of words", z + 1], [60, y + 20, w - 30, 20, "in two rows", z + 1]] } }], rows = said(tree(300, 200, [box([0, 0, 300, 2], 1, "#111111"), ...row(10, 220, 2), ...row(70, 180, 4), ...row(130, 235, 6)])); expect(rows.filter((l) => /^ {2}- (?:\d × )?row/.test(l)).join("\n")).not.toContain("centre"); expect(rows.join("\n")).toContain("set in 20px");
    expect(said(tree(300, 100, [...[icon([80, 10, 24, 24], [80, 10, 24, 24], 2), say([112, 12, 108, 20], 3, "Alone")]])).join("\n")).toContain("content in the middle");
  });
  it("gives cells beside each other the width in which their words turn over", () => {
    const cell = (x: number, z: number, words: string[]) => ({ box: [x, 20, 84, 76], z, children: [box([x + 20, 20, 44, 22], z, "#eff2f7"), { box: [x, 60, 84, 18 * words.length], z: z + 1, text: { ...say([0, 0, 1, 18], z, "").text, align: "center", runs: words.map((w, i) => [x + 42 - w.length * 3, 62 + 18 * i, w.length * 6, 14, w, z + 1]) } }] }), lines = said(tree(252, 130, [cell(0, 2, ["Roof"]), cell(84, 4, ["Sound of the", "engine"]), cell(168, 6, ["Camera"])]));
    expect(lines.filter((l) => /^ {2}- box: 84px × 76px/.test(l))).toHaveLength(3); expect(lines.join("\n")).not.toMatch(/column/); expect(said(tree(252, 130, [cell(0, 2, ["Roof"]), cell(84, 4, ["Sound"]), cell(168, 6, ["Camera"])])).join("\n")).not.toContain("box: 84px");
  });
  it("sets what follows a text after the room of the text, not after its letters, and alike in rows that are alike", () => {
    // A picture, a name in a room 200 wide, and a sign after it: the name of the second row ends early, those of the others fill their room.
    const name = (y: number, w: number, z: number) => ({ box: [80, y, 200, 20], z, text: { ...say([80, y, w, 20], z, "A name", false).text, runs: [[80, y, w, 20, "A name", z]] } }), row = (y: number, w: number, z: number) => [box([10, y, 60, 60], z, "#cccccc"), name(y + 20, w, z + 1), icon([290, y + 20, 20, 20], [290, y + 20, 20, 20], z + 2)], around = (y: number, w: number, z: number) => ({ box: [0, y - 5, 330, 70], z, line: "1px solid #dddddd | 0 | 0 | 0", children: row(y, w, z + 1) });
    const rows = (list: string[]) => list.filter((l) => /^ {2}- (?:\d × )?box: (?:330px|full)/.test(l)), goods = said(tree(330, 240, [around(5, 199, 2), around(85, 180, 12), around(165, 199, 22)])); expect(rows(goods).length).toBeGreaterThan(0); for (const l of rows(goods)) expect(l).toContain("pushed apart after 2"); expect(goods.join("\n")).not.toContain("after the one before"); expect(rows(goods).join()).toMatch(/pad [\d.]+px 20px/);
    // Nothing says so where every name fills its room, and rows of another kind say nothing about it.
    for (const l of rows(said(tree(330, 240, [around(5, 199, 2), around(85, 199, 12), around(165, 199, 22)])))) expect(l).not.toContain("pushed apart"); expect(rows(said(tree(330, 160, [around(5, 199, 2), { ...around(85, 180, 12), children: row(85, 180, 13).slice(1) }]))).map((l) => l.includes("pushed apart"))).toEqual([false, true]);
    // More than one such place in a row, as in cells of a table: nothing is pushed.
    const cells = said(tree(330, 40, [name(10, 180, 2), { ...name(10, 20, 3), box: [290, 10, 30, 20], text: { ...name(10, 20, 3).text, runs: [[290, 10, 20, 20, "12", 3]] } }, icon([322, 10, 8, 8], [322, 10, 8, 8], 4)].map((x) => x))); expect(cells[0]).not.toContain("pushed apart");
  });
  it("draws a line height without a unit as so many times the size, on the page and in the sheet", () => {
    const step = (lineHeight: unknown) => drawing("- part: 200px × 60px · fill #ffffff\n  - text \"Go\": body · #111111", { brand: "x", part: "Card", colors: {}, typography: { body: { fontFamily: "Inter", fontSize: "16px", fontWeight: 400, lineHeight } }, face: "sans-serif", ko: true, logo: {}, slots: {} }, { icons: {}, stock: [] })!.html; for (const line of [1.5, "1.5", "24px"]) expect(step(line)).toContain("16px/24px");
    const file = readFile_("---\nname: X\ntypography:\n  body:\n    fontSize: 16px\n    fontWeight: 400\n    lineHeight: 1.5\n  title:\n    fontSize: 20px\n    fontWeight: 700\n    lineHeight: 28px\n---\n\n# X\n") as Any; expect(file.type.map((t: Any) => t.line)).toEqual([24, 28]);
  });
  it("leaves a hair of room in a row, or a text in another cut of its face ends in dots", () => {
    const row = (more: string, kids = "  - text \"Rate\": 16px/700 line 26px · #111111\n  - text \"Limit\": 16px/700 line 26px · #888888") => draw([`- part: 118px × 26px · ${more}row`, ...kids.split("\n")]).html, end = /<i style="flex:none;margin-left:-13px"><\/i><\/div>$/; expect(row("gap 11px · ")).toMatch(end); expect(row("content in the middle · gap 11px · ")).toMatch(/^<div[^>]*><i style="flex:none;margin-right:-12px"><\/i>.*<i style="flex:none;margin-left:-12px"><\/i><\/div>$/);
    expect(row("gap 11px · pushed apart · ")).not.toMatch(/flex:none;margin-(?:left|right):-/); expect(row("gap 11px · ", "  - box: 20px × 20px · fill #111111\n  - box: 20px × 20px · fill #222222")).not.toMatch(/margin-(?:left|right):-/);
  });
  it("draws no room for a line that lies inside", () => { const of = (shadow: string) => draw([`- part: 100px × 40px · fill #ffffff · shadow ${shadow}`]); expect(of("rgb(50, 131, 253) 0px 0px 0px 1px inset").width).toBe(100); expect(of("rgb(50, 131, 253) 0px 0px 0px 1px").width).toBe(102); });
});

describe("a sign and the room it stands in", () => {
  const INK = "#111111", part = (w: number, h: number, children: object[]) => ({ id: 1, kind: "panel", n: 1, x: 0, y: 0, w, h, on: "#ffffff", tree: { box: [0, 0, w, h], z: 1, fill: "#f5f5f5", children } }), say = (b: number[], z: number, words: string, more = {}) => ({ box: b, z, text: { family: "Pretendard, sans-serif", size: 14, weight: 500, line: b[3], track: 0, color: INK, on: "#f5f5f5", runs: [[...b, words, z]], ...more } }), sign = (b: number[], shape: number[], z: number, more = {}) => ({ box: b, z, picture: "icon", ink: INK, shape, sketch: (z % 4 ? "0f" : "f0").repeat(32), ...more });
  /** The list of a part whose signs are all called the company's own, and its drawing with a star for each. */
  const own = (p: object) => { const inside = insideOf(p as Any), marks = marksOf(inside) as Any[]; for (const m of marks) m.mark = { own: true, ink: INK }; const lines = toLines(inside), { root, strange } = fromLines(lines); expect(strange).toEqual([]); expect(linesOf(root)).toEqual(lines); return { lines, html: drawing(lines.join("\n"), { brand: "x", part: "Card", colors: {}, typography: {}, face: "sans-serif", ko: true, logo: {}, slots: {}, ours: Object.fromEntries(marks.map((_, i) => [i + 1, { icon: "plus" }])) }, { icons: { plus: { box: [5, 5, 14, 14], shapes: [{ as: "line", svg: "<path/>" }] } }, stock: [] })!.html }; };
  /** A picture of a page, 60 by 60 at twice the size. */
  const shot = (svg: string) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 60 60"><rect width="60" height="60" fill="#f5f5f5"/>${svg}</svg>`)).png().toBuffer(), PLUS = `<path d="M30 24v12M24 30h12" stroke="#000" stroke-width="2"/>`, max = { w: 60, h: 60 };
  it("is as large as its ink on a round button, not as the button", async () => {
    const plus = { box: [16.5, 16.5, 27, 27], z: 3, picture: "icon" }, disc = { box: [16, 16, 28, 28], z: 2, fill: "#cccccc", radius: 14, children: [plus] }, page = { box: [0, 0, 60, 60], z: 1, fill: "#f5f5f5", children: [disc] }, image = await shot(`<circle cx="30" cy="30" r="14" fill="#ccc"/>${PLUS}`), { ink, shape } = (await sweeping.sign(image, plus.box, max, [], plateOf(plus, page)))!; expect(ink).toBe("#000000"); for (const side of shape.slice(2)) expect(Math.abs(side - 12)).toBeLessThanOrEqual(1);
    // One that stands free on the page, and one on a picture, is read against what is beside it, as before.
    expect(plateOf({ ...plus, box: [20, 20, 20, 20] }, { ...page, children: [] })).toBeUndefined(); expect(plateOf(plus, { ...page, children: [{ ...disc, picture: "photo" }] })).toBeUndefined(); expect((await sweeping.sign(await shot(PLUS), plus.box, max))!.shape).toEqual(shape);
  });
  it("and where the pale disc is drawn into its own picture, the disc is a box in the colour that is seen", async () => {
    const box = [9, 9, 42, 42], of = async (under: string, b = box, over = PLUS) => (await sweeping.sign(await shot(`${under}${over}`), b, max)) as Any, round = await of('<circle cx="30" cy="30" r="21" fill="#e6e6e6"/>'); expect(round.disc).toEqual({ box: [0, 0, 42, 42], fill: "#e6e6e6", radius: 21 }); expect(round.ink).toBe("#000000"); for (const side of round.shape.slice(2)) expect(Math.abs(side - 12)).toBeLessThanOrEqual(1);
    // Half clear it is as pale as one sees it; a tile keeps its own corner.
    expect((await of('<circle cx="30" cy="30" r="21" fill="#d7d7d7" opacity="0.5"/>')).disc.fill).toBe("#e6e6e6"); const tile = (await of('<rect x="9" y="9" width="42" height="42" rx="8" fill="#e6e6e6"/>')).disc; expect(tile.box).toEqual([0, 0, 42, 42]); expect(Math.abs(tile.radius - 8)).toBeLessThan(1); expect((await of('<rect x="9" y="9" width="42" height="42" fill="#e6e6e6"/>')).disc.radius).toBe(0);
    // No disc: nothing under the sign, a small spot of a pale colour, a sign that fills it, two colours.
    for (const [under, over] of [[""], ['<circle cx="30" cy="30" r="9" fill="#e6e6e6"/>'], ['<circle cx="30" cy="30" r="21" fill="#e6e6e6"/>', '<path d="M9 30h42" stroke="#000" stroke-width="2"/>'], ['<circle cx="30" cy="30" r="21" fill="#e6e6e6"/><path d="M9 30a21 21 0 0 0 42 0z" fill="#ffe9e0"/>']]) expect((await of(under, box, over)).disc, under + over).toBeUndefined();
    const arrow = { ...sign([20, 9, 42, 42], [37.5, 23, 6.5, 13], 2, { opacity: 0.5 }), disc: { box: [20, 9, 42, 42], fill: "#e6e6e6", radius: 21 } }; expect(own(part(100, 60, [arrow])).lines.slice(1)).toEqual(["  - box: 42px × 42px · content in the middle · row · fill #e6e6e6 · corner round", "    - icon (own shape): 6.5px × 13px · #111111"]);
  });
  it("and where the button is a ground of its own element, it keeps that ground", () => expect(own(part(100, 60, [sign([20, 20, 20, 20], [26, 26, 8, 8], 2, { fill: "#007fa8", radius: 10 })])).lines.slice(1)).toEqual(["  - box: 20px × 20px · content in the middle · row · fill #007fa8 · corner round", "    - icon (own shape): 8px × 8px · #111111"]));
  const cell = (x: number, y: number, z: number, shape: number[], words: string) => ({ box: [x, y, 163, 48], z, children: [sign([x, y, 48, 48], [x + shape[0], y + shape[1], shape[2], shape[3]], z), { ...say([x + 60, y + 14, words.length * 6, 20], z + 1, words), box: [x + 60, y + 14, 103, 20] }] }), DISC = { box: [328, 120, 28, 28], z: 30, fill: "#cccccc", radius: 14, children: [sign([328.5, 120.5, 27, 27], [335, 127, 14, 14], 31)] };
  const rows = part(374, 166, [cell(24, 20, 4, [14, 9.5, 20, 29], "Coffee and cakes"), cell(187, 20, 8, [15, 9.5, 18, 29], "Food"), cell(24, 86, 13, [9, 15, 30, 18], "Films"), cell(187, 86, 17, [9.5, 16, 29, 16], "Cars and more")]);
  it("keeps the room of its tile in the list and in the drawing, so that rows do not close up", () => {
    const { lines, html } = own(rows); expect(lines.filter((l) => l.includes("box: 48px × 48px"))).toHaveLength(4); expect(lines.filter((l) => l.includes("icon (own shape)")).map((l) => /: (\S+ × \S+)/.exec(l)![1])).toEqual(["20px × 29px", "18px × 29px", "30px × 18px", "29px × 16px"]); expect(html.match(/width:48px;flex:none;min-height:48px/g)).toHaveLength(4);
  });
  it("stands in a cell as wide as the next one, whatever its words are", () => expect(own(rows).lines.filter((l) => l.includes("- box: 163px × 48px · gap 12px · row"))).toHaveLength(4));
  it("but not in a room of its own where that moves nothing: words drawn as signs in a bar that has its height", () => expect(own(part(200, 44, [sign([20, 0, 30, 44], [21, 17, 28, 9], 2), sign([80, 0, 40, 44], [80, 17, 39, 9], 3)])).lines.join("\n")).not.toContain("box:"));
  it("lies over the corner it covers, and does not push what stands beside it", () => { const { lines } = own(part(374, 166, [{ box: [24, 0, 326, 134], z: 2, children: [say([24, 0, 240, 16], 3, "A line above the rows"), ...rows.tree.children] }, DISC])); expect(lines.find((l) => l.includes("28px × 28px"))).toBe("  - box: 28px × 28px · content in the middle · row · fill #cccccc · corner round · laid over at bottom 18px right 18px"); expect(lines.at(-1)).toBe("    - icon (own shape): 14px × 14px · #111111"); });
  it("keeps the fade it lies on, which hides the end of a row", () => { const FADE = "linear-gradient(to right, rgba(255, 255, 255, 0), rgb(255, 255, 255) 30%)"; expect(own(part(390, 56, [say([16, 18, 340, 20], 2, "All"), { box: [334, 0, 56, 56], z: 4, gradient: FADE, children: [sign([334, 0, 56, 56], [354, 24, 15, 9], 5)] }])).lines.slice(-2)).toEqual([`  - box: 56px × 56px · content in the middle · row · fill ${FADE} · laid over at middle right 0px`, "    - icon (own shape): 15px × 9px · #111111"]); });
  const named = { ...say([78, 24, 138, 22], 3, "Name of a service", { align: "center" }), box: [78, 24, 154, 22], pad: "0 16 0 0", picture: "drawing", ink: INK };
  it("stands beside the letters of its own element, and both are in the middle", () => expect(own(part(310, 96, [{ ...named, shape: [222, 30, 5, 9] }, { ...say([109, 50, 92, 20], 5, "When it helps", { align: "center" }), box: [24, 50, 262, 20] }])).lines.slice(1, 4)).toEqual(["  - row: gap 6px · centre", "    - text (title): 14px/500 line 22px · #111111", "    - icon (own shape): 5px × 9px · #111111"]));
  it("is no app icon on a button that the list has as a box: the sign alone is named", () => { const disc = (more: object[]) => { folder({ parts: [{ ...part(100, 60, [{ box: [20, 20, 20, 20], z: 2, fill: "#007fa8", radius: 10, children: [sign([20, 20, 20, 20], [26, 26, 8, 8], 3)] }, ...more]), x: 10, y: 100 }] }); const { wrong } = compile({ parts: [{ ...reading.parts[0], marks: { 1: { app: "check" } } }] }); folder(); return wrong.join(); }; expect(disc([])).toContain('is a box in the list already; say "icon"'); });
  it("is refused where it would take letters with it", () => { folder({ parts: [{ ...part(310, 96, [{ ...named, shape: [78, 27, 149, 16] }]), x: 10, y: 100 }] }); expect(compile({ parts: [{ ...reading.parts[0], marks: { 1: { own: true } } }] }).wrong.join()).toContain("letters stand in what this calls a sign"); folder(); });
});

describe("what the edge of the window cuts off", () => {
  const chip = (x: number, w: number, z: number, words: string) => ({ box: [x, 8, w, 32], z, line: "1px solid #dddddd", radius: 16, children: [{ box: [x + 12, 16, w - 24, 16], z: z + 1, text: { family: "Pretendard", size: 12, weight: 700, line: 16, track: 0, color: "#111111", on: "#ffffff", own: true, runs: [[x + 12, 16, w - 24, 16, words, z + 1]] } }] }), lines = (children: object[]) => toLines(insideOf({ id: 1, kind: "stays in place", n: 1, x: 0, y: 0, w: 390, h: 48, on: "#ffffff", tree: { box: [0, 0, 390, 48], z: 1, fill: "#ffffff", children } } as Any));
  it("keeps its own width and its words, and the row runs past the edge", () => {
    const list = lines([chip(16, 120, 2, "First"), chip(140, 190, 4, "Second and long"), chip(334, 98, 6, "Third one")]); expect(list[0]).toContain("runs past the edge"); expect(list.at(-2)).toMatch(/^ {2}- box: 98px × 32px .*corner round$/); expect(list.at(-1)).toMatch(/^ {4}- text "Third one"/);
    // One of which hardly anything is seen is not there, and a wrapper that is wider than the window is not a thing in it.
    expect(lines([chip(16, 120, 2, "First"), chip(370, 98, 6, "Third one")]).join()).not.toContain("Third one"); expect(lines([{ box: [16, 0, 900, 48], z: 2, children: [chip(16, 120, 3, "First"), chip(600, 98, 6, "Far away")] }]).join()).not.toContain("Far away");
  });
  it("is read against what stands beside it, not against a bar's own colour, which would be laid over itself", async () => {
    const page = await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="120"><rect width="200" height="120" fill="#bcc6d6"/><rect width="200" height="40" fill="#45484f"/></svg>')).png().toBuffer(), bar = [0, 0, 100, 20], beside = (but?: object) => sweeping.tones(page, [-4, -4, 108, 28], { w: 100, h: 60 }, 0, but as Any); expect(await beside()).toBe("#45484f"); expect(await beside({ box: bar })).toBe("#bcc6d6"); expect(await sweeping.tones(page, [-4, -4, 108, 68], { w: 100, h: 60 }, 0, { box: [0, 0, 100, 60] } as Any)).toBeNull();
  });
});

describe("a title above a full row", () => {
  it("that stands left is not in the middle, though the row leaves as much room on both sides", () => {
    const title = { box: [24, 25, 157, 28], z: 2, text: { family: "Pretendard", size: 22, weight: 700, line: 31, track: 0, color: "#333d4b", on: "#ffffff", runs: [[24, 25, 157, 28, "A title", 3]] } }, button = (x: number, z: number) => ({ box: [x, 71, 126, 48], z, fill: "#3182f6", radius: 14 }), lines = (words: object) => toLines(insideOf({ id: 1, kind: "x", n: 1, x: 0, y: 0, w: 300, h: 143, on: "#ffffff", tree: { box: [0, 0, 300, 143], z: 1, children: [words, button(20, 4), button(154, 5)] } } as Any));
    const left = lines(title); expect(left[0]).not.toContain("content in the middle"); expect(left[0]).toContain("20px"); expect(left[1]).toMatch(/text \(title\).*set in 4px$/); expect(lines({ ...title, box: [72, 25, 156, 28], text: { ...title.text, runs: [[72, 25, 156, 28, "A title", 3]] } })[0]).toContain("content in the middle");
  });
});

describe("a sentence about a screen that nobody saw", () => {
  const told = (lines: string[], seen = "home https://made-up.example/") => unseen(["---", "name: x", "---", "## Voice", "", ...lines].join("\n"), seen).map(({ kinds, sentence }: Any) => `${kinds.join()} ${sentence.slice(0, 24)}`);
  it("is told when it is a rule or quotes the words of such a screen", () => expect(told([
    "| Empty states | One warm line on why it is empty. Never `데이터가 없습니다`. |", "| Success toasts | One sentence (`거래가 완료되었어요`), quiet. |", '| 성공 메시지 | "신청이 완료되었습니다." 과거형, 한 문장. |', "", "Words are short. Error messages never blame the reader. Buttons say what they do.",
  ])).toEqual(["empty | Empty states | One war", "success,toast | Success toasts | One s", "success | 성공 메시지 | \"신청이 완료되었습니다.", "error Error messages never bla"]));
  it("is not when it cites its page, when a page that was read is one, when it says so itself, or when it gives a value that has its claim", () => {
    expect(told(["| Empty states | Say what to do next, never why ([SEED, Result](https://seed-design.io/result), read 2027-01-01). |", "", "Empty, loading, error and success states were not seen on the pages that were read, and are never told.", "", "- Error: the line becomes 2px `#fa342c`, and must stay so.", "- `error` (`#fa342c`): what cannot be undone", "- States: never an error", "  - text \"다시 시도해주세요\": body · ink"])).toEqual([]);
    const sign = ["The sign-in page never asks for two things at once."]; expect(told(sign)).toEqual(["sign-in The sign-in page never a"]); expect(told(sign, "login-phone https://made-up.example/login")).toEqual([]);
  });
});

describe("the components of a file that need a few words", () => {
  const LONG = "Read at rest only; captured 2026-07-01 on the home page, where no hover, no focus and no pressed look could be probed by the tool.", components = { link: { states: LONG }, button: { states: LONG, hover: "bg #111111" }, chip: { states: "read at rest only" } };
  it("stand in the look, all at once", () => {
    expect(wordless(components)).toEqual(["link"]); const ofPage = (page: object) => lookOf([{ id: "home", viewport: "phone", kind: "product", d: { page: { height: 844, ground: "#f6f7f9", ...page }, surfaces: [{ fill: "#f4f5f8", on: "#f6f7f9", share: 1, n: 1, tags: { div: 1 }, near: [] }], texts: [], vars: {}, parts: [], layout: { centred: [], left: [], between: [] }, pictures: { share: 0, kinds: {} } } }] as Any).colours.map((c: Any) => c.value); /* a ground that other things hide all over is not one that is seen */ expect(ofPage({ bare: 0 })).toEqual(["#f4f5f8"]); expect(ofPage({ bare: 0.3 })).toContain("#f6f7f9"); const screens = [{ id: "home", viewport: "phone", kind: "product", d: { page: { height: 844, ground: "#ffffff" }, surfaces: [], texts: [], vars: {}, parts: [], layout: { centred: [], left: [], between: [] }, pictures: { share: 0, kinds: {} } } }] as Any, look = lookOf(screens); expect(write8(screens, look as Any, ["link", "bar"] as Any).out).toMatch(/under "short"\nlink, bar\n/); expect(write8(screens, look as Any).out).not.toContain("short");
  });
});

describe("the record of a page on which a button was pressed", () => {
  it("says so, and which", () => { folder({ plan: { kind: "design-system", press: "Open" }, page: { kind: "design-system", press: "Open" } }); const look = join(home, "read/look.json"), was = JSON.parse(readFileSync(look, "utf8")); writeFileSync(look, JSON.stringify({ ...was, pages: pagesOf(screensOf(home).screens) })); const c = compile(); expect(c.wrong).toEqual([]); const proof = (sweeps: Any[]) => recordOf({ ...c, sweeps } as Any, { moved: [], ours: () => false, titles: [] } as Any).proof; expect(proof(c.sweeps)).toContain('after a press on "Open"'); expect(proof(c.sweeps)).not.toContain("nothing pressed or sent"); expect(proof(c.sweeps.map(({ press, ...s }: Any) => s))).toContain("nothing pressed or sent"); folder(); });
  it("says how the states of a control were read: nobody pressed it, the browser was told to show it so", () => { folder(); const c = compile(), proof = (states: object[]) => recordOf({ ...c, states } as Any, { moved: [], ours: () => false, titles: [] } as Any).proof, button = { kind: "button" }; expect(proof([])).not.toContain("telling the browser"); expect(proof([button])).toMatch(/nothing pressed or sent\. How a control looks under a pointer, pressed and in keyboard focus was read by telling the browser to show it in that state\. A value/); expect(proof([button, { kind: "field" }])).toContain("a field was given the focus itself"); });
});

describe("a part that the plan names on a page of documentation", () => {
  it("is looked at first, however full the other pages are, and leaves them some places", () => {
    const filled = (id: number, kind: string, w = 300) => ({ ...card(id, w, 90 + id * 9, id, `Word ${id}`, 100 + id * 900, kind) }), many = Array.from({ length: 9 }, (_, i) => filled(i + 1, "panel")).concat(Array.from({ length: 6 }, (_, i) => filled(i + 10, "card")), ["header", "navigation", "tabs", "hero", "search", "footer", "stays in place", "row"].flatMap((kind, k) => [filled(20 + 2 * k, kind), filled(21 + 2 * k, kind)])), names = Array.from({ length: 16 }, (_, i) => `kit-${i}`), d = { page: { ground: "#ffffff" }, surfaces: [], texts: [], vars: {} };
    const kinds = (parts: string[]) => { const { parts: seen } = lookOf([{ id: "home", kind: "product", d: { ...d, parts: many } }, { id: "kit", kind: "design-system", parts, d: { ...d, parts: parts.flatMap((kind, i) => [filled(2 * i + 1, kind, 60), filled(2 * i + 2, kind, 50)]) } }] as Any) as Any; return seen; }, of = (parts: string[]) => kinds(parts).map((p: Any) => p.screen);
    expect(of(names)).toEqual([...Array(32).fill("kit"), ...Array(12).fill("home")]); expect(new Set(kinds(names).slice(32).map((p: Any) => p.kind)).size).toBe(10); // one of each kind before the second of any expect(of(names.slice(0, 2)).slice(0, 5)).toEqual(["kit", "kit", "kit", "kit", "home"]); expect(of([])).toHaveLength(31);
  });
});

describe("a part that does not fill its frame", () => {
  const words = (x: number, y: number) => ({ box: [x, y, 60, 18], z: 3, text: { family: "Pretendard, sans-serif", size: 14, weight: 700, line: 18, track: 0, color: "#111111", on: "#ffffff", own: true, runs: [[x, y, 60, 18, "Book now", 3]] } }), SHADE = "rgba(0, 120, 255, 0.2) 0px 4px 12px 0px";
  const said = (w: number, h: number, tree: object) => toLines(insideOf({ id: 1, kind: "stays in place", n: 1, x: 0, y: 0, w, h, on: "#ffffff", tree: { z: 1, ...tree } }));
  it("keeps its ground, its corner and its shadow", () => { const bar = said(760, 54, { box: [24, 0, 712, 54], fill: "#ffffff", radius: 999, shadow: SHADE, children: [words(330, 18)] }); expect(bar[0]).toMatch(/^- part: 760px × 54px/); expect(bar[0]).not.toMatch(/fill|shadow|corner/); expect(bar[1]).toContain("712px × 54px"); for (const field of ["fill #ffffff", "corner round", `shadow ${SHADE}`]) expect(bar[1]).toContain(field); });
  it("does not lend them to the room around it", () => { const sheet = said(390, 844, { box: [0, 544, 390, 300], fill: "#fcfcfc", radius: "12 12 0 0", children: [words(20, 560)] }); expect(sheet[0]).not.toContain("fill"); expect(sheet[1]).toContain("× 300px"); expect(sheet[1]).toContain("fill #fcfcfc"); expect(said(390, 72, { box: [20, 4, 350, 48], fill: "rgba(51, 55, 63, 0.9)", radius: 16, children: [words(40, 20)] }).join()).toContain("fill rgba(51, 55, 63, 0.9)"); });
  it("and one that does has them as before", () => { const card = said(200, 60, { box: [0, 0, 200, 60], fill: "#eeeeee", radius: 8, children: [words(20, 20)] }); expect(card).toHaveLength(2); expect(card[0]).toContain("fill #eeeeee · corner 8px"); });
});

describe("places the script names by their form", () => {
  it("can be named apart when a part has two of one", () => {
    const n = (y: number, words: string, size = 14) => ({ box: [10, y, 60, 20], z: y, text: { family: "Pretendard, sans-serif", size, weight: 400, line: 20, track: 0, color: "#111111", on: "#ffffff", runs: [[10, y, 60, 20, words, y]] } }), steps = { id: 1, kind: "card", n: 1, x: 0, y: 0, w: 200, h: 120, on: "#ffffff", tree: { box: [0, 0, 200, 120], z: 1, fill: "#fafafa", children: [n(10, "01"), n(50, "02"), n(90, "38,000원", 16)] } };
    folder({ parts: [steps] }); const of = (words: object) => compile({ parts: [{ ...reading.parts[0], words }] }), two = of({ "number 1": { en: "first step", ko: "01" }, "number 2": { en: "second step", ko: "02" }, price: { en: "price of it", ko: "12,000원" } }); expect(two.wrong).toEqual([]); expect(two.parts[0].lines.join()).toMatch(/text \(first step\).*text \(second step\).*text \(price of it\)/); expect(of({ number: { en: "step", ko: "01" } }).wrong.join()).toContain("number 1"); expect(of({ "number 3": { en: "step", ko: "03" } }).wrong).toHaveLength(1); const page = compile({ parts: [{ ...reading.parts[0], words: { price: { en: "price of it", ko: "12,000원" } }, say: ["number 1", "number 2"] }] }); expect(page.wrong).toEqual([]); expect(page.parts[0].lines.join()).toMatch(/text "01".*text "02"/); folder();
  });
});

describe("a sign without a file", () => {
  /** One element in a bar: `own` are its styles, `words` what its font draws. */
  const sign = (box: number[], own: Record<string, string>, words = "") => {
    const strings = [""], at = (s: string) => { const i = strings.indexOf(s); return i < 0 ? strings.push(s) - 1 : i; }, style = (more: Record<string, string> = {}) => STYLES.map((name: string) => at(({ display: "block", position: "static", visibility: "visible", opacity: "1", "overflow-x": "visible", "overflow-y": "visible", transform: "none", "font-size": "18px", "font-family": "Signs", "font-weight": "400", "line-height": "18px", color: "rgb(17, 17, 17)", ...more } as Record<string, string>)[name] ?? "")), none = { index: [], value: [] }, text = words ? [3] : [];
    const doc = { nodes: { parentIndex: [-1, 0, 1, ...text.map(() => 2)], nodeType: [1, 1, 1, ...text], nodeName: ["html", "body", "i", "#text"].slice(0, 3 + text.length).map(at), backendNodeId: [1, 2, 3, 4], attributes: [[], [], [], []], pseudoType: none, currentSourceURL: none }, layout: { nodeIndex: [0, 1, 2, ...text], bounds: [[0, 0, 390, 60], [0, 0, 390, 60], box, box], text: [-1, -1, -1, at(words)], paintOrders: [0, 1, 2, 3], styles: [style(), style({ "background-color": "rgb(255, 255, 255)" }), style(own), []] }, textBoxes: { layoutIndex: text, bounds: text.map(() => box), start: text.map(() => 0), length: text.map(() => words.length) } }, page = { width: 390, height: 60, fold: 60 }, els = elementsOf({ strings, documents: [doc] }, page), el = els.find((e: Any) => e.name === "i");
    return { kind: pictureOf(el), ink: treeOf(el, [0, 0, 390, 60]) as Any, texts: readTexts(els) };
  };
  it("is one all the same: a letter of an icon font, a triangle made of borders", () => {
    const glyph = sign([13, 12, 18, 18], {}, "\ue600"); expect(glyph.kind).toBe("icon"); expect(glyph.ink).toMatchObject({ picture: "icon", ink: "#111111" }); expect(glyph.ink.text).toBeUndefined(); expect(glyph.texts).toEqual([]); expect(sign([13, 12, 18, 18], {}, "A").kind).toBeNull();
    const side = (name: string, w: string, c: string) => ({ [`border-${name}-width`]: w, [`border-${name}-style`]: "solid", [`border-${name}-color`]: c }), none = "rgba(0, 0, 0, 0)", black = "rgb(0, 0, 0)", arrow = sign([20, 20, 8, 5], { ...side("top", "5px", black), ...side("left", "4px", none), ...side("right", "4px", none) }); expect(arrow.kind).toBe("icon"); expect(arrow.ink).toMatchObject({ picture: "icon", ink: "#000000" }); expect(arrow.ink.line).toBeUndefined();
    expect(sign([20, 20, 80, 5], { ...side("top", "5px", black) }).kind).toBeNull();
  });
});

describe("the account of a control's states", () => {
  it("does not go away for a chosen look alone: whoever asks what was seen in use finds a few words", () => {
    const c = { ...compile(), short: {} }, of = (short: object) => prepare("3o3", { ...c, short }) as Any; expect(of({}).problems.join()).toContain("topic-filter: its states stand only in a long account");
    const made = of({ "topic-filter": "read at rest and chosen" }); expect(made.problems.filter((p: string) => p.includes("topic-filter"))).toEqual([]); if (made.made) expect(parseV3(made.made.designMd)!.frontmatter.components["topic-filter"]).toMatchObject({ states: "read at rest and chosen" });
  });
});

describe("what is said once stands for each of them", () => {
  type Box = [number, number, number, number]; const FACE = { family: "Pretendard, sans-serif", size: 14, weight: 400, line: 20, track: 0, color: "#111111", on: "#ffffff" };
  const link = (x: number, y: number, words: string, more: object = {}, w = words.length * 8) => ({ box: [x, y, w, 20] as Box, z: 5, text: { ...FACE, own: true, ...more, runs: [[x, y, w, 20, words, 5]] } }), row = (y: number, words: string[]) => ({ box: [10, y, 380, 20] as Box, z: 3, flow: "row", children: words.map((v, i) => link(10 + i * 90, y, v)) });
  const part = (w: number, h: number, children: object[], more: object = {}) => ({ id: 1, kind: "panel", n: 1, x: 0, y: 0, w, h, on: "#ffffff", tree: { box: [0, 0, w, h], z: 1, fill: "#f4f5f6", children, ...more } }), said = (p: object) => toLines(insideOf(p as Any));
  const drawn = (p: object) => [...drawing(said(p).join("\n"), { brand: "x", part: "Foot", colors: {}, typography: {}, face: "sans-serif", ko: true, logo: {}, slots: {} }, { icons: {}, stock: [] })!.html.matchAll(/>([^<>]+)<\/span>/g)].map((m) => m[1]);
  const LINKS = Array.from({ length: 13 }, (_, i) => `Link ${"ABCDEFGHIJKLM"[i]}`);
  it("in full, however many there are, and in their order", () => {
    const of = (words: string[]) => part(400, words.length * 30 + 10, words.map((v, i) => link(10, 10 + i * 30, v))); expect(said(of(LINKS)).join()).toContain(`13 × text "${LINKS.join(" | ")}"`); expect(drawn(of(LINKS))).toEqual(LINKS);
    const twice = ["Buy", "More", "Buy", "Buy"]; expect(drawn(of(twice))).toEqual(twice); expect(said(of(["Buy", "More", "Buy", "More"])).join()).toContain('4 × text "Buy | More"'); expect(said(of(["Buy", "Buy", "Buy"])).join()).toContain('3 × text "Buy"');
  });
  it("in rows of rows as well, and only when as many stand in each", () => {
    const even = [["One", "Two", "Three"], ["Four", "Five", "Six"], ["Seven", "Eight", "Nine"]], of = (rows: string[][]) => part(400, 160, rows.map((r, i) => row(10 + i * 50, r))); expect(drawn(of(even))).toEqual(even.flat()); expect(said(of(even)).join("\n")).toMatch(/3 × row.*\n.*3 × text "One \| Two \| Three \| Four/);
    const ragged = [["One", "Two", "Three"], ["Four", "Five", "Six", "Ten"], ["Seven", "Eight", "Nine"]]; expect(drawn(of(ragged))).toEqual(ragged.flat());
  });
  it("and what only one of them has keeps them apart: a sign, its colour, a thing laid over it, an underline", () => {
    const CHECK = { picture: "icon", ink: "#8a949e", shape: [0, 0, 10, 9], sketch: "000000170000008c000004f441001d90c9108d202db5e50002dfa00000271000" }, item = (y: number, words: string, sign: object, more: object = {}) => ({ box: [10, y, 200, 20], z: 3, flow: "row", children: [{ box: [10, y, 20, 20], z: 4, fill: "#cdd1d5", radius: 4, children: [{ box: [14, y + 4, 12, 12], z: 6, picture: "icon", ...sign, ...("shape" in sign ? { shape: [15, y + 5, 10, 9] } : {}) }] }, link(40, y, words, more)] });
    const of = (sign: object, more: object = {}) => said(part(220, 110, [item(10, "First", { ...CHECK }), item(45, "Second", { ...CHECK }), item(80, "Third", sign, more)])).join("\n"); expect(of({ ...CHECK })).toContain("3 × row"); for (const other of [of({}), of({ ...CHECK, ink: "#256ef4" }), of({ ...CHECK }, { deco: "underline" })]) expect(other).not.toContain("3 × row");
    const tile = (x: number, badge: boolean) => ({ box: [x, 10, 80, 80], z: 3, fill: "#ffffff", radius: 8, children: [link(x + 10, 20, "Name"), link(x + 10, 50, "Text"), ...(badge ? [{ box: [x + 20, 30, 40, 30], z: 9, fill: "#ff0000" }] : [])] }); expect(said(part(300, 100, [tile(10, false), tile(100, false), tile(190, true)])).join("\n")).not.toContain("3 × box"); expect(said(part(300, 100, [tile(10, true), tile(100, true), tile(190, true)])).join("\n")).toContain("3 × box");
  });
  it("two links beside each other are two, and a small gap between words is a space", () => {
    const two = (gap: number) => { const big = { size: 40, line: 48 }; return part(600, 80, [link(10, 20, "Showcase", big, 180), link(190 + gap, 20, "PT", { ...big, weight: 700 }, 50)]); }; expect(drawn(two(19))).toEqual(["Showcase", "PT"]); expect(said(two(11)).join()).toContain('text "Showcase PT"'); expect(said(two(1)).join()).toContain('text "ShowcasePT"');
  });
  it("centred words that fill their box are centred, and words that fill a padded one keep its padding", () => {
    const text = (box: Box, runs: [Box, string][], more: object = {}) => ({ box, z: 5, text: { ...FACE, ...more, runs: runs.map(([b, w]) => [...b, w, 5]) } });
    const middle = said(part(300, 90, [text([50, 10, 200, 20], [[[50, 10, 200, 20], "A line as wide as its box"]], { align: "center" }), text([50, 50, 200, 20], [[[110, 50, 80, 20], "Short one"]], { align: "center" })])); expect(middle.filter((l) => / centre\b/.test(l))).toHaveLength(2);
    // As wide as its column by chance: what stands beside it at the left says that nothing is centred there.
    const leans = said(part(300, 90, [text([50, 10, 60, 20], [[[50, 10, 60, 20], "10 GB"]]), text([50, 50, 200, 20], [[[50, 50, 200, 20], "A price that is the widest"]], { align: "center" })])); expect(leans.join("\n")).not.toContain("centre");
    // A dot that hangs out of the room of its words is where the text begins.
    const note = said(part(300, 90, [text([20, 10, 200, 40], [[[12, 10, 205, 20], "· A note over two lines that hangs"], [[20, 30, 90, 20], "a dot out"]]), { box: [12, 60, 208, 20], z: 4, fill: "#111111" }])); expect(note.join("\n")).not.toContain("set in"); expect(note.join("\n")).toContain("box: full × 20px");
    const answer = said(part(370, 70, [text([0, 0, 370, 70], [[[16, 14, 337, 20], "An answer over two lines that fills"], [[16, 34, 117, 20], "its own box"]])], {})), padded = { ...part(370, 70, []), tree: { box: [0, 0, 370, 70], z: 1, fill: "#eef2f7", pad: "14 16 16 16", text: { ...FACE, runs: [[16, 14, 337, 20, "An answer over two lines that fills", 5], [16, 34, 117, 20, "its own box", 5]] } } }; expect(answer[0]).not.toContain("content in the middle"); expect(said(padded)[0]).toMatch(/pad 14px 16px 16px/); expect(said(padded)[0]).not.toContain("content in the middle");
  });
  it("a sign on a picture that is not at its top, middle or foot says how far from it it is", () => {
    const shot = { box: [0, 0, 124, 124] as Box, z: 2, picture: "photo", radius: 4 }, rank = { box: [0, 0, 24, 24] as Box, z: 4, fill: "#000000", children: [{ ...link(8, 2, "4", { size: 12, color: "#ffffff" }), z: 5 }] }, tag = { box: [8, 100, 42, 16] as Box, z: 4, fill: "#1f1f1f", children: [link(12, 100, "New", { size: 10, line: 16, color: "#ffffff" })] }, heart = { box: [95, 7, 22, 22] as Box, z: 6, picture: "icon", ink: "#3b3a35", shape: [97, 10, 19, 19] };
    const list = said({ ...part(124, 124, []), tree: { box: [0, 0, 124, 160], z: 1, children: [{ box: [0, 0, 124, 124], z: 2, children: [{ box: [0, 0, 124, 124], z: 2, children: [shot, rank, tag] }, heart] }, link(8, 136, "Name")] }, h: 160 }).join("\n"); expect(list).toContain("icon: 19px × 19px · laid over at top 10px right 8px"); expect(list).toContain("fill #1f1f1f");
  });
  it("a product shot has the ground it was read on, also a black one", () => { const shot = (by: string) => drawing(`- part: 90px × 90px\n  - picture (photo: phone on black, square, product shot on ${by}): 60px × 60px`, { brand: "x", part: "Card", colors: {}, typography: {}, face: "sans-serif", ko: true, logo: {}, slots: {} }, { icons: {}, stock: [{ name: "phone", words: ["phone"], plain: true }] })!.html; expect(shot("#000000")).toContain("background:#000000"); expect(shot("#000000")).not.toContain("#6d7480"); });
});

describe("things of one look and another size", () => {
  const chip = (x: number, w: number, words: string) => ({ box: [x, 10, w, 36], z: 3, fill: "#262626", radius: 18, children: [{ box: [x + 16, 18, w - 32, 20], z: 5, text: { family: "Pretendard, sans-serif", size: 14, weight: 400, line: 20, track: 0, color: "#ffffff", on: "#262626", own: true, runs: [[x + 16, 18, w - 32, 20, words, 5]] } }] });
  const said = (...wide: number[]) => { let x = 10; const children = wide.map((w, i) => { const c = chip(x, w, ["Again", "Highlights", "Scenes"][i]); x += w + 6; return c; }); return toLines(insideOf({ id: 1, kind: "panel", n: 1, x: 0, y: 0, w: 390, h: 56, on: "#000000", tree: { box: [0, 0, 390, 56], z: 1, children } } as Any)).join("\n"); };
  it("are written one by one, each with its own", () => { const list = said(85.8, 98.8, 89.6); for (const w of [85.8, 98.8, 89.6]) expect(list).toContain(`box: ${w}px × 36px`); expect(list).not.toContain("3 × "); });
  it("and once when they differ by less than a line", () => expect(said(85.8, 86.4, 85.8)).toContain("3 × box: 85.8px × 36px"));
});

describe("what the front page of a dark site showed", () => {
  const word = (box: number[], words: string, more: object = {}, own = true) => ({ box, z: 20, text: { family: "Inter, sans-serif", size: 14, weight: 400, line: 20, track: 0, color: "#f7f8f8", on: "#08090a", own, runs: [[...box, words, 20]], ...more } }), part = (w: number, h: number, tree: object) => ({ id: 1, kind: "panel", n: 1, x: 0, y: 0, w, h, on: "#08090a", tree: { box: [0, 0, w, h], z: 1, ...tree } }) as Any;
  const back = (p: Any) => { const lines = toLines(insideOf(p)), read = fromLines(lines); expect(read.strange).toEqual([]); expect(linesOf(read.root)).toEqual(lines); return lines.join("\n"); }, look = { brand: "x", part: "Card", colors: {}, typography: {}, face: "sans-serif", ko: false, logo: {}, slots: {} }, kept = { icons: {}, stock: [{ name: "scene", words: ["scene"], plain: false }, { name: "lane", words: ["lane"], plain: false }] };
  /** A picture in a box a hair larger, with a drawing over it, words at its head and at its foot. */
  const cell = part(600, 400, { children: [{ box: [100, 1, 440, 398], z: 2, fill: "#101213", children: [{ box: [100, 1, 440, 396.6], z: 3, picture: "photo", ground: "#08090a" }, { box: [99, 0, 442, 398.6], z: 4, picture: "drawing", ink: "#000000", ground: "#08090a" }, word([120, 20, 40, 20], "Beta"), word([120, 350, 200, 20], "What it is")] }, word([10, 10, 40, 20], "Side")] });
  it("reads back when words are pushed to the foot of a picture that lies on a box, and is drawn with the words at the foot", () => {
    const list = back(cell); expect(list).toContain("pushed apart"); expect(list.match(/picture \(/g)).toHaveLength(1); expect(list).not.toContain("laid over");
    const { html } = drawing(list, look, kept)!; expect(html).toMatch(/position:absolute;inset:0;z-index:-2[^>]*><\/div>/);
  });
  it("reads back when a word hangs out to the left of its column", () => { const list = back(part(342, 200, { children: [{ box: [0, 80, 342, 40], z: 2, children: [word([-4, 80, 94, 40], "Now", { size: 40, line: 40 }), { box: [300, 90, 18, 18], z: 9, picture: "icon", ink: "#8a8f98", shape: [300, 90, 18, 18] }] }, word([0, 150, 340, 20], "All of the news")] })); expect(list).toContain("set in -4px 22px"); });
  it("leaves out words that run down the side: which way they are turned was not read", () => { const list = back(part(440, 600, { children: [{ box: [0, 0, 440, 540], z: 2, picture: "photo" }, word([409, 24, 13, 121.7], "A name, Sprinter", {}, false), word([0, 560, 74, 20], "Clothing", {}, false)] })); expect(list).toContain("text (title)"); expect(list.match(/text/g)).toHaveLength(1); expect(list).not.toContain("pad 75"); expect(back(part(200, 80, { children: [word([10, 10, 9, 20], "A", {}, false), word([10, 40, 60, 20], "Clothing")] })).match(/text/g)).toHaveLength(2); });
  it("shows the site's own words whole in a row that is too narrow, and only shortens samples", () => {
    const draw = (lines: string[]) => drawing(["- part: 200px × 40px · gap 16px · row", ...lines].join("\n"), look, kept)!.html, own = draw(['  - text "Featured": 14px/400 · #111111', '  - 3 × text "SaaS | AI | Fintech": 14px/400 · #111111', "  - text (name): 14px/400 · #111111"]);
    for (const w of ["Featured", "SaaS", "AI", "Fintech"]) expect(new RegExp(`<span style="([^"]*)">${w}<`).exec(own)![1]).toContain("flex:none"); expect(/<span style="([^"]*)">Name</.exec(own)![1]).not.toContain("flex:none");
  });
  it("does not end a centred name in dots for a hair", () => { const html = drawing(["- part: 100px × 100px · pad 25px", "  - text (name): 15px/500 line 15px · #111111 · centre"].join("\n"), look, kept)!.html; expect(html).toContain("max-width:calc(100% + 4px);text-align:center"); });
  it("shows a plain tile where none of our pictures fits, never another subject", () => {
    const at = (more: string) => drawing(["- part: 300px × 200px", `  - picture (photo: shoe being made, wide, by the company): 300px × 100px${more}`].join("\n"), look, kept)!; for (const more of ["", " · ground #ececec"]) { expect(at(more).html).not.toContain("<img"); expect(at(more).without.join()).toContain("shoe being made"); } expect(at(" · ground #ececec").html).toContain("background:#ececec");
  });
  it("keeps the space between things that repeat: that of a unit is not that between the units", () => {
    const items = (at: number[][], y = 20) => at.map(([x, w], i) => (w === 13 ? { box: [x, y + 4, 13, 8], z: 9, picture: "icon", ink: "#444444", shape: [x, y + 4, 13, 8] } : word([x, y, w, 20], ["Start", "Style", "Parts", "News", "More"][i] ?? "End"))), row = (at: number[][]) => part(600, 60, { children: items(at) });
    const menu = back(row([[20, 60], [92, 13], [156, 60], [228, 13], [292, 60], [364, 13]])); expect(menu).toMatch(/- part: .*gap 51px/); expect(menu).toMatch(/3 × row: gap 12px/);
    const pages = back(row([[20, 30], [81, 10], [129, 10], [177, 10], [210, 30], [263, 30], [316, 30]])); expect(pages).toMatch(/- part: .*gap 23px/); expect(pages).toMatch(/row: gap 38px · 31px after the one before\n {4}- 3 × text/);
  });
  it("lays things over each other in the order they were painted, and a veil with a sign in it over the words it covers", () => {
    const disc = { box: [100, 10, 20, 20], z: 5, fill: "#666666", radius: 10 }, check = { box: [100, 10, 20, 20], z: 7, picture: "icon", ink: "#ffffff", shape: [100, 10, 20, 20] }, list = back(part(300, 60, { children: [{ box: [0, 18, 300, 3], z: 3, fill: "#444444" }, disc, check, word([0, 36, 60, 20], "Step")] })); expect(list).toMatch(/fill #666666[^]*icon/);
    const tabs = back(part(300, 40, { children: [word([10, 10, 80, 20], "All of it"), word([124, 10, 80, 20], "A guide"), word([238, 10, 90, 20], "Ways to do"), { box: [240, 0, 60, 40], z: 30, gradient: "linear-gradient(90deg, rgba(0, 0, 0, 0), rgb(8, 9, 10) 22px)", children: [{ box: [270, 13, 8, 14], z: 31, picture: "icon", ink: "#cccccc", shape: [270, 13, 8, 14] }] }] })); expect(tabs).toMatch(/box: 60px × 40px .*laid over at middle right 0px/); expect(tabs).toMatch(/gap 34px/);
  });
  it("keeps the room that was measured before words that begin with a space: how wide the space is was not", () => {
    const at = (words: string) => back(part(200, 40, { children: [{ box: [20, 12, 16, 16], z: 9, picture: "icon", ink: "#cccccc", shape: [20, 12, 16, 16] }, word([56, 10, 60, 20], words, { size: 16 })] })); expect(at(" English")).toContain("gap 20px"); expect(at(" English")).toBe(at("English"));
  });
  it("keeps a cut-out clear of the letters above it, a head in the picture, and tall letters whole", () => {
    const stock = [{ name: "device", words: ["phone"], plain: true, width: 800, height: 800 }, { name: "runner", words: ["runner"], plain: false, keep: "top", width: 800, height: 1200 }], draw = (lines: string[], more = {}) => drawing(["- part: 300px × 400px", ...lines].join("\n"), { ...look, ...more }, { icons: {}, stock })!.html;
    const over = draw(["  - picture (photo: phone on white, tall, product shot on #ffffff): full × 400px · pad 30px 16px 16px 28px · gap 6px · pushed apart after 2", "    - text (name): 20px/600 line 24px · #111111", "    - text (text): 14px/400 line 20px · #111111 · 3 lines", "    - box: 24px × 24px · fill #dddddd · corner round · right"]); expect(+/top:([\d.]+)px;left:0;z-index:-1/.exec(over)![1]).toBeCloseTo(120, 0);
    const beside = draw(["  - picture (photo: phone on white, tall, product shot on #ffffff): full × 400px · pad 28px 16px 16px 28px · pushed apart · row", "    - text (name): 20px/600 line 24px · #111111 · top", "    - box: 24px × 24px · fill #dddddd · corner round · bottom"]); expect(+/top:([\d.]+)px;left:0;z-index:-1/.exec(beside)![1]).toBeCloseTo(52, 0);
    expect(draw(["  - picture (photo: runner on a road, wide, by the company): full × 100px"])).toContain("object-position:50% 0");
    const tight = draw(["  - text (name): 40px/700 line 36px · #111111 · 2 lines · 10px after the one before"]); expect(tight).toContain("padding:8px 0 2.4px"); expect(tight).toContain("margin-top:2px;margin-bottom:-2.4px"); expect(draw(["  - text (name): 40px/700 line 52px · #111111 · 2 lines"])).not.toContain("padding:");
    const own = draw(["  - icon (own shape): 40px × 10px · #111111"], { ours: { 1: { word: { ko: "상점", en: "Shop" } } } }); expect(+/font:700 ([\d.]+)px/.exec(own)![1]).toBeCloseTo(12.5, 1);
  });
  it("turns a text over where the site did, when it does not fill its column", () => {
    const at = (line: string, words: string) => +(/max-width:([\d.]+)px/.exec(drawing(["- part: 900px × 300px", `  - text (name): ${line}`].join("\n"), { ...look, samples: { name: [{ en: words, ko: words }] } }, kept)!.html)?.[1] ?? 0);
    const wide = at("40px/700 line 44px · #111111 · 2 lines", "Running in the early cold"); expect(wide).toBeGreaterThan(250); expect(wide).toBeLessThan(500); expect(at("40px/700 line 44px · #111111 · 2 lines", "Unbelievable")).toBe(0); expect(drawing(["- part: 900px × 300px · pushed apart · row", "  - text (name): 18px/400 line 28px · #111111 · 2 lines", "  - icon: 20px × 20px"].join("\n"), { ...look, samples: { name: [{ en: "One sentence that stands beside a button", ko: "" }] } }, kept)!.html).toMatch(/max-width:2\d\dpx/); expect(at("40px/700 line 44px · #111111 · 2 lines", "Running in the early cold when nobody else is out on the track yet")).toBe(0); expect(at("40px/700 line 44px · #111111", "Running in the early cold")).toBe(0);
  });
  it("keeps the place of the rest when a place is empty, and takes a ground from the picture itself", () => {
    const field = { id: 1, kind: "card", n: 1, x: 0, y: 0, w: 342, h: 56, on: "#ffffff", tree: { box: [0, 0, 342, 56], z: 1, line: "1px solid #dddddd", children: [{ box: [25, 16, 22, 24], z: 3, picture: "icon" }, { box: [63, 18, 161, 20], z: 4, text: { family: "Pretendard, sans-serif", size: 16, weight: 400, line: 20, track: 0, color: "#111111", on: "#ffffff", own: true, runs: [[63, 18, 161, 20, "Search for anything", 4]] } }] } };
    folder({ parts: [field] }); const empty = compile({ parts: [{ ...reading.parts[0], words: undefined, marks: { 1: { none: true } } }] }); expect(empty.wrong).toEqual([]); expect(empty.parts[0].lines.join("\n")).toMatch(/pad left 63px/);
    const shoe = { ...field, h: 200, tree: { box: [0, 0, 342, 200], z: 1, children: [{ box: [0, 0, 342, 180], z: 3, picture: "photo", ground: "#ececec" }] } }; folder({ parts: [shoe] }); const of = (on: string) => compile({ parts: [{ ...reading.parts[0], words: undefined, marks: { 1: { shows: { en: "shoe from the side", ko: "신발 옆모습" }, by: `product shot on ${on}` } } }] }).wrong; expect(of("#ececec")).toEqual([]); expect(of("#ececed")).toHaveLength(1); folder();
  });
});

describe("what we put where the page had something of its own", () => {
  const list = (more: string[]) => ["- part: 300px × 200px · fill #ffffff", ...more.map((l) => `  - ${l}`)].join("\n"), kept = { icons: { gift: { box: [0, 0, 24, 24], shapes: [{ as: "line", svg: "<path d=\"M1 1\"/>" }] }, coins: { box: [0, 0, 24, 24], shapes: [{ as: "line", svg: "<path d=\"M2 2\"/>" }] } }, stock: [{ name: "scene", words: ["scene"], plain: false }, { name: "stars", words: ["stars"], plain: true, kind: "drawing" }, { name: "leaves", words: ["leaves"], plain: false, kind: "drawing" }] };
  const draw = (lines: string[], more: object = {}) => drawing(list(lines), { brand: "x", part: "Card", colors: { ink: "#112233" }, typography: {}, face: "sans-serif", ko: true, logo: {}, slots: { benefit: "혜택" }, ...more }, kept)!;
  const LONG = "text (benefit): 14px/400 line 20px · #111111 · 2 lines", samples = { benefit: [{ ko: "첫 문장입니다.", en: "A first line." }, { ko: "둘째 문장입니다.", en: "A second one." }] };
  it("a text of several lines is a sample in turn, in the page's language, or else its name and nothing else", () => {
    const { html } = draw([LONG, LONG, "2 × " + LONG], { samples }); expect([...html.matchAll(/>([^<>]+)<\/span>/g)].map((m) => m[1])).toEqual(["첫 문장입니다.", "둘째 문장입니다.", "첫 문장입니다.", "둘째 문장입니다."]); expect(draw([LONG], { samples, ko: false }).html).toContain(">A first line.<");
    expect(draw([LONG]).html).toContain(">혜택<"); expect(draw([LONG], { ko: false }).html).toContain(">Benefit<");
  });
  it("a sign of their own shape is the icon that is nearest, in the ink that was read, a word, or nothing", () => {
    const SIGN = "icon (own shape): 20px × 18px · #0a7f3f", icon = draw([SIGN], { ours: { 1: { icon: "gift" } } }); expect(icon.html).toMatch(/width:20px;flex:none;height:18px;color:#0a7f3f[^>]*><svg/); expect(icon.html).toContain("M1 1"); expect(icon.without).toEqual([]);
    const tag = draw([SIGN], { ours: { 1: { word: { ko: "무료", en: "Free" }, tag: true } } }).html; expect(tag).toMatch(/background:#0a7f3f[^>]*><b[^>]*>무료</); const word = draw([SIGN], { ours: { 1: { word: { ko: "1", en: "1" } } } }).html; expect(word).toMatch(/color:#0a7f3f[^>]*>1</);
    for (const none of [draw([SIGN], { ours: { 1: { skip: true } } }), draw([SIGN])]) { expect(none.html).toMatch(/width:20px;flex:none;height:18px;display:block"><\/i>/); expect(none.html).not.toContain("scale(.5)"); } expect(draw([SIGN]).without.join()).toContain("own shape");
  });
  it("a picture may be one of ours, an icon on a pale tile for another's mark, or a title set as text", () => {
    const MARK = "picture (logo: bank emblem, square, by advertisers): 40px × 40px", TITLE = "picture (logo: drawn show title, wide, by the company): 200px × 50px", bank = draw([MARK, MARK], { ours: { 2: { icon: "gift" } } }); expect(bank.html.match(/<svg/g)).toHaveLength(1); expect(bank.without).toHaveLength(1);
    expect(draw([TITLE], { ours: { 1: { picture: "scene" } } }).html).toContain('src="/stock/scene.webp"'); const title = draw([TITLE], { ours: { 1: { word: { ko: "작품 제목", en: "Show title" }, ink: "ink" } } }).html; expect(title).toMatch(/color:#112233[^>]*>작품 제목</); expect(+/font:\d+ ([\d.]+)px/.exec(title.slice(title.indexOf("<b")))![1]).toBeGreaterThan(30);
    // It lies under what stands on it, and starts where its place starts; in the middle only where the place's own line is.
    expect(title).toMatch(/<i style="position:absolute;inset:0;[^"]*justify-content:flex-start[^"]*"><b/); expect(drawing(["- part: 300px × 200px · content in the middle · row", `  - ${TITLE}`].join("\n"), { brand: "x", part: "Card", colors: { ink: "#112233" }, typography: {}, face: "sans-serif", ko: true, logo: {}, slots: {}, ours: { 1: { word: { ko: "작품 제목", en: "Show title" }, ink: "ink" } } }, kept)!.html).toMatch(/inset:0;[^"]*justify-content:center[^"]*"><b/);
    const ROW = "3 × picture (drawing: car in grey lines, square, by the company): 42px × 42px", three = draw([ROW], { ours: { 1: { icon: ["gift", "coins"] } } }).html; expect([three.split("M1 1").length - 1, three.split("M2 2").length - 1]).toEqual([2, 1]);
  });
  it("a picture that is clear around its shape has no ground that was not read", () => { const stars = (more: string) => draw([`picture (drawing: stars, square, by the company): 40px × 40px${more}`]).html; expect(stars("")).toContain("background:transparent"); expect(stars("")).not.toContain("#c9ced8"); expect(stars(" · ground #fafafa")).toContain("background:#fafafa"); expect(draw(["picture (drawing: leaves, wide, by the company): 100px × 40px · corner 32px"]).html).not.toContain("#c9ced8"); });
  it("is told by the reading, and a place of several lines without a sample is reported", () => {
    const text2 = { box: [12, 12, 160, 40], z: 2, text: { family: "Pretendard, sans-serif", size: 14, weight: 400, line: 20, track: 0, color: "#111111", on: "#ffffff", runs: [[12, 12, 160, 20, "Their own words of", 3], [12, 32, 100, 20, "the day", 3]] } }, sign = { box: [12, 70, 20, 20], z: 4, picture: "icon", ink: "#0a7f3f", shape: [12, 70, 20, 20] };
    const part = { id: 1, kind: "card", n: 1, x: 0, y: 0, w: 200, h: 120, on: "#ffffff", tree: { box: [0, 0, 200, 120], z: 1, fill: "#fafafa", children: [text2, sign] } }; folder({ parts: [part] });
    const of = (more: object, ours?: object) => compile({ parts: [{ ...reading.parts[0], words: { 1: { en: "benefit", ko: "혜택" } }, marks: { 1: { own: true, ...(ours && { ours }) } }, ...more }] }), one = { en: "A quiet corner.", ko: "조용한 자리입니다." };
    expect(of({}).bare).toEqual(["made-up-card: benefit"]); const good = of({ samples: { benefit: one } }, { icon: "gift" }); expect([good.wrong, good.bare]).toEqual([[], []]); expect(good.parts[0]).toMatchObject({ samples: { benefit: [one] }, ours: { 1: { icon: "gift" } } }); const words = (prepare("karrot", good) as Any).words; expect(words.samples["Made-up card"]).toEqual({ benefit: [one] }); expect(words.ours["Made-up card"]).toEqual({ 1: { icon: "gift" } });
    for (const [what, samples] of [["a number", { benefit: { ...one, en: "Only 3 left." } }], ["no Korean", { benefit: { en: "A corner." } }], ["their words", { benefit: { ...one, en: "Their own words of the day" } }], ["another place", { offer: one }]] as const) expect([what, of({ samples }).wrong.length]).toEqual([what, 1]);
    for (const ours of [{ icon: "no-such-icon" }, { picture: "no-such-picture" }, { word: "1" }, { word: one, ink: "#123456" }, {}]) expect([ours, of({ samples: { benefit: one } }, ours).wrong.length]).toEqual([ours, 1]); folder();
  });
});

describe("a step the file has", () => {
  it("is found again when its line height has no unit", () => {
    const at = join(home, "read/look.json"), step = { family: "Made Up Sans", size: 16, weight: 400, line: 24, track: 0 }; folder(); writeFileSync(at, JSON.stringify({ ...JSON.parse(readFileSync(at, "utf8")), steps: [{ at: "t1", ...step, share: 1, on: ["form"] }] }));
    const had = (lineHeight: unknown) => ({ typography: { body: { fontSize: "16px", fontWeight: 400, lineHeight } } }), of = (name: string, lineHeight: unknown) => compile({ type: [{ at: "t1", name, use: ko("text") }] }, had(lineHeight)).wrong.join(); for (const line of [1.5, "1.5", "24px"]) { expect(of("home-text", line)).toContain("already called body"); expect(of("body", line)).toBe(""); } expect(of("home-text", 1.4)).toBe(""); folder();
  });
  it("also when that was rounded, and not when the letters stand closer", () => {
    const at = join(home, "read/look.json"), of = (step: object, had: object, name = "home-title") => { folder(); writeFileSync(at, JSON.stringify({ ...JSON.parse(readFileSync(at, "utf8")), steps: [{ at: "t1", family: "Made Up Sans", weight: 700, track: 0, ...step, share: 1, on: ["form"] }] })); const { wrong } = compile({ type: [{ at: "t1", name, use: ko("text") }] }, { typography: { h1: { fontWeight: 700, ...had } } }); folder(); return wrong.join(); };
    expect(of({ size: 26, line: 36 }, { fontSize: "26px", lineHeight: 1.38 })).toContain("already called h1"); expect(of({ size: 26, line: 36 }, { fontSize: "26px", lineHeight: "35.88px" })).toBe(""); // px were not rounded so
    const tight = { fontSize: "16px", lineHeight: 1.625, letterSpacing: "-0.08px" }; expect(of({ size: 16, line: 26, track: -0.08 }, tight)).toContain("already called h1"); expect(of({ size: 16, line: 26 }, tight)).toBe(""); expect(of({ size: 16, line: 26 }, tight, "h1")).toContain("h1 is already"); expect(of({ size: 16, line: 26, track: -0.08 }, { ...tight, letterSpacing: "-0.005em" })).toContain("already called h1");
  });
  it("gains what it did not say, from where that was read, and keeps the rest", () => {
    const { fm } = sourceOf("karrot") as Any, [name, was] = Object.entries(fm.tokens.typography as Record<string, Any>).find(([, t]) => t.size && t.use && t.family && t.tracking === undefined)!, from = { kind: "screen", screen: "form", surface: "product", url, date: "2026-12-31", viewport: "phone" };
    const made = prepare("karrot", { ...compile(), type: [{ name, size: parseFloat(was.size), weight: +was.weight, line: 7, track: -0.5, family: "Another Face", use: { en: "Our words.", ko: "말" }, from }] }) as Any; expect(made.problems).toEqual([]);
    const { claims, sources } = JSON.parse(made.made.sidecarJson).verification_v2, before = JSON.parse(readFileSync(join(__dirname, "../references/karrot/reference.json"), "utf8")).verification_v2.claims, step = parseV3(made.made.designMd)!.frontmatter.typography[name], old = parseV3(readFileSync(join(__dirname, "../references/karrot/DESIGN.md"), "utf8"))!.frontmatter.typography[name];
    expect(step).toEqual({ ...old, letterSpacing: "-0.5px" }); const added = claims[`typography.${name}.letterSpacing`]; expect(sources.find((s: Any) => s.id === added.source_id).url).toBe(url); expect(claims[`typography.${name}.fontSize`]).toEqual(before[`typography.${name}.fontSize`]);
  });
  it("may lose a name that misleads, take it for a step without a line height, and tell its Korean when its sentence is new", () => {
    folder({ page: { texts: [{ family: "Made Up Sans, sans-serif", size: 140, weight: 400, line: "normal", track: 0, chars: 12, n: 1, tags: { div: 12 }, inks: { "#ffffff on picture": 12 }, sample: "First" }] } });
    const before = sourceOf("karrot") as Any, steps = before.fm.tokens.typography, [name] = Object.entries(steps as Record<string, Any>).find(([, t]) => t.size && t.use)!, had = { typography: parseV3(readFileSync(join(__dirname, "../references/karrot/DESIGN.md"), "utf8"))!.frontmatter.typography }, first = { at: "form:140/400/normal", name, use: ko("the first headline") }, other = { from: name, to: "another-heading", why: "It is no first headline." };
    expect(compile({ type: [first] }, had).wrong.join()).toContain(`${name} is already`); expect(compile({ renames: [{ ...other, why: "" }] }, had).wrong.join()).toContain("needs the reason"); const move = (put: unknown) => ({ type: [first], renames: [other], moves: [{ at: "typography.another-heading.use", on: "form", put }] });
    expect((prepare("karrot", compile(move("a dark heading"), had)) as Any).problems.join()).toContain("has no Korean"); const c = compile(move({ en: "a dark heading", ko: "어두운 제목" }), had); expect(c.wrong).toEqual([]); const made = prepare("karrot", c) as Any; expect(made.problems).toEqual([]);
    const { typography } = parseV3(made.made.designMd)!.frontmatter, { claims } = JSON.parse(made.made.sidecarJson).verification_v2, was = JSON.parse(readFileSync(join(__dirname, "../references/karrot/reference.json"), "utf8")).verification_v2.claims; expect(typography[name]).toMatchObject({ fontSize: "140px", fontWeight: 400 }); expect(typography[name].lineHeight).toBeUndefined(); expect(typography["another-heading"]).toEqual({ ...had.typography[name], use: "a dark heading" }); expect(claims["typography.another-heading.fontSize"]).toEqual(was[`typography.${name}.fontSize`]); expect(made.words.type).toMatchObject({ [name]: "말", "another-heading": "어두운 제목" });
    // Written once more, it is the same.
    const again = prepare("karrot", compile(move({ en: "a dark heading", ko: "어두운 제목" }), { typography }), { before: fromText(made.text), record: Object.values(recordOf(c, made)).join("\n") }) as Any; folder(); expect(again.problems.filter((p: string) => !/nobody named it/.test(p))).toEqual([]); expect(again.made.designMd).toBe(made.made.designMd);
  });
  it("is the same in a list whatever comes after its first face", () => {
    const words = (family: string) => ({ id: 1, kind: "card", n: 1, x: 0, y: 0, w: 200, h: 60, on: "#ffffff", tree: { box: [0, 0, 200, 60], z: 1, fill: "#fafafa", children: [{ box: [10, 10, 60, 24], z: 2, text: { family, size: 16, weight: 400, line: 24, track: 0, color: "#111111", on: "#fafafa", own: true, runs: [[10, 10, 60, 24, "Go", 3]] } }] } }), at = join(home, "read/look.json");
    const of = (family: string) => { folder({ parts: [words(family)] }); writeFileSync(at, JSON.stringify({ ...JSON.parse(readFileSync(at, "utf8")), steps: [{ at: "t1", family: "Made Up Sans, sans-serif", size: 16, weight: 400, line: 24, track: 0, share: 1, on: ["form"] }] })); const c = compile({ type: [{ at: "t1", name: "body", use: ko("text") }] }); folder(); return c.parts[0].lines.join(); }; expect(of("made up sans, made up sans Fallback")).toContain(": body"); expect(of("Another, sans-serif")).toContain("16px/400");
  });
});

describe("what a reader of the sheet has to know", () => {
  it("is that letters are bolder than their style says, where a logo's file stands, and which part could not be read", () => {
    for (const [has, asked, seen] of [[["700"], 400, 700], [["400", "700"], 400, undefined], [["100 900"], 550, undefined], [["300", "bold"], 500, 300], [[], 400, undefined]] as [string[], number, number | undefined][]) expect(compiler.drawnWeight(has, asked), has.join()).toBe(seen);
    const FILE = "https://made-up.example/logo.svg", part = { ...card(1, 200, 100, 12, "Go"), tree: { ...card(1, 200, 100, 12, "Go").tree, children: [{ box: [12, 60, 60, 20], z: 3, picture: "drawing", ink: "#111111", shape: [12, 60, 60, 20], src: FILE }, text([12, 12, 40, 21], "Go")] } }; folder({ parts: [part], page: { faces: [{ family: "Pretendard", weight: "200", files: [], inside: ["Pretendard"] }], texts: [{ family: "Pretendard, sans-serif", size: 16, weight: 600, line: 21, track: 0, chars: 2, n: 1, sample: "Go", tags: {}, inks: { "#111111 on #ffffff": 2 }, worn: [{ face: "Pretendard", n: 2 }] }], surfaces: [] } });
    const c = compile({ parts: [{ ...reading.parts[0], marks: { 1: { logo: "wordmark" } } }] }); expect(c.wrong).toEqual([]); expect(c.logos).toEqual([{ part: "Made-up card", kind: "wordmark", size: [60, 20], page: expect.objectContaining({ url, viewport: "phone" }), src: FILE }]); expect(c.heavy).toEqual(["made-up-card, 16px asks for 600 of Pretendard, and form has loaded 200: the letters one sees are 200"]);
    const { screens } = screensOf(home), broken = { ...card(2, 300, 80, 4, "No"), tree: { box: [0, 0, 300, 80], z: 1, fill: "#eeeeee", children: [{ z: 2, fill: "#123456" }] } }; screens[0].d.parts.push(broken); const look = lookOf(screens) as Any; folder(); expect(look.parts).toHaveLength(1); expect(look.unread).toEqual([expect.stringMatching(/^form\/2, card, 300 × 80px: /)]);
    /* what stands in it is read by itself then, and is not gone with it */ const around = (tree: object) => ({ ...card(3, 300, 120, 4, "No", 300, "header"), tree }), field = { ...card(4, 200, 40, 20, "Find", 310, "search"), x: 20 }, kinds = (tree: object) => { const [screen] = structuredClone(screens); screen.d.parts = [around(tree), field]; return (lookOf([screen]) as Any).parts.map((p: Any) => p.kind); }; expect(kinds(around(card(3, 300, 120, 4, "No").tree).tree)).toEqual(["header"]); expect(kinds(broken.tree)).toEqual(["search"]);
    // Read again, the others are found where they stand; the one nobody could read is lost, and stops nothing.
    const was = { form: Object.fromEntries(screens[0].d.parts.map((p: Any) => [p.id, partWas(p)])) }; expect(was.form[2]).toBeNull(); const carried = (carry as Any).carryOver({ reading: { parts: [{ name: "one", at: "form/1" }, { name: "two", at: "form/2" }] }, old: look, was, now: look, screens }); expect(carried.reading.parts.map((p: Any) => p.at)).toEqual(["form/1", "lost: form/2"]); expect(carried.lost).toEqual(["part two (form/2)"]);
  });
  it("is what the cards of the front page would take from the file now", async () => {
    /* as file.mjs has them: a whole source, and the text that would be written */ const was = sourceOf("line") as Any, { fm } = was, { fm: now, body } = fromText(textOf(was)) as Any, name = "a-page-title"; expect(await landingChanges("line", was, { fm: now, body } as Any)).toEqual([]); const at = Object.keys(fm.verification_v2.claims).find((k) => k.startsWith("tokens.typography."))!;
    now.tokens.typography = { [name]: { size: 39, weight: 700, lineHeight: "47px" }, ...Object.fromEntries(Object.entries(now.tokens.typography).filter(([k]) => !/heading|title|headline|section/.test(k))) }; for (const k of ["size", "weight"]) now.verification_v2.claims[`tokens.typography.${name}.${k}`] = fm.verification_v2.claims[at];
    expect((await landingChanges("line", was, fromText(textOf({ fm: now, body })))).join()).toMatch(/^head: typography\.a-page-title|head: a-page-title/); expect(await landingChanges("karrot-of-nobody", was, was)).toEqual([]); await expect(landingChanges("line", fm, now)).rejects.toThrow();
  }, 60_000);
});

it("is told when the same screen is read another way than when it was looked at", () => {
  folder(); expect(compile().reread).toEqual([]); const at = join(home, "read/look.json"), look = JSON.parse(readFileSync(at, "utf8")); look.parts[0].inside = insideOf({ ...card(1, 200, 100, 12, "Go"), tree: { ...card(1, 200, 100, 12, "Go").tree, radius: 20 } }); writeFileSync(at, JSON.stringify(look)); const c = compile(); folder(); expect(c.wrong).toEqual([]); expect(c.reread).toEqual([{ title: "Made-up card", said: expect.stringMatching(/^form\/1: "- part: .*corner 12px.*", then "- part: .*corner 20px.*"$/) }]);
});

describe("the day of a reading", () => {
  it("is the one in Seoul, in every claim and in the words of the page", () => { folder({ page: { read: "2026-12-30T19:20:37.777Z" } }); const c = compile({ colors: [{ at: "c1", name: "made-up-green", role: "accent", use: ko("the button") }] }); folder(); expect([c.read, c.colors[0].from.date, c.sweeps[0].date, c.layout[0].date]).toEqual(Array(4).fill("2026-12-31")); });
  it("and a sentence with another one is told, to be held against it", () => {
    folder({ page: { read: "2026-12-30T19:20:37.777Z" } }); const of = (en: string, ko_ = "2026년 12월 31일에 읽었습니다.") => compile({ look: { ...reading.look, scope: { en, ko: ko_ } } }).wide; expect(of("Read on 31 December 2026.")).toEqual([]); expect(of("Read in July 2026.")).toEqual([]); expect(of("Read on 30 December 2026.")).toEqual(["Read on 30 December 2026."]); expect(of("Read on 31 December 2026.", "2026년 12월 30일에 읽었습니다.")).toEqual(["2026년 12월 30일에 읽었습니다."]);
    const moved = compile({ moves: [{ at: "- Old", put: "It was not there on December 30, 2026." }] }).wide; folder(); expect(moved).toEqual(["It was not there on December 30, 2026."]);
  });
});

describe("the Korean of what a picture shows", () => {
  it("goes with a logo of others, whose name is drawn, and with no photo", () => {
    const shot = { id: 1, kind: "card", n: 1, x: 0, y: 0, w: 100, h: 200, on: "#ffffff", tree: { box: [0, 0, 100, 200], z: 1, fill: "#fafafa", children: [{ box: [10, 10, 80, 80], z: 2, picture: "photo" }, { box: [10, 110, 80, 80], z: 3, picture: "photo" }] } }; folder({ parts: [shot] });
    const c = compile({ parts: [{ ...reading.parts[0], marks: { 1: { shows: { en: "shoes on grey", ko: "신발" }, by: "users" }, 2: { shows: { en: "bank emblem", ko: "은행 문장" }, kind: "logo", by: "the press" } } }] }); folder(); expect(c.wrong).toEqual([]); expect(c.parts[0].slots).toEqual({ "bank emblem": "은행 문장" });
  });
});

describe("a gradient over a colour", () => {
  const box = (more: object, over: object[] = []) => toLines(insideOf({ id: 1, kind: "button", n: 1, x: 0, y: 0, w: 294, h: 52, on: "#ffffff", tree: { box: [0, 0, 294, 52], z: 1, ...more, children: [...over, { box: [110, 16, 70, 20], z: 9, text: { family: "Pretendard, sans-serif", size: 16, weight: 700, line: 20, track: 0, color: "#ffffff", on: "#ff2487", own: true, runs: [[110, 16, 70, 20, "Join now", 9]] } }] } })), fills = (lines: string[]) => lines.join(" · ").match(/fill (?:[^·]+)/g)!.map((f) => f.trim());
  const RED = "linear-gradient(to right, rgb(255, 36, 135), rgb(255, 21, 60))";
  it("is the one ground that is seen when it hides the colour", () => { const lines = box({ fill: "#f8fafc", gradient: RED }); expect(fills(lines)).toEqual([`fill ${RED}`]); expect(linesOf(fromLines(lines).root)).toEqual(lines); });
  it("has the colour in it where it lets it through", () => { expect(fills(box({ fill: "#191919", gradient: "linear-gradient(rgb(38, 38, 38) 0px, rgba(38, 38, 38, 0) 52px, rgba(38, 38, 38, 0) 100%)" }))).toEqual(["fill linear-gradient(rgb(38, 38, 38) 0px, rgb(25, 25, 25) 52px, rgb(25, 25, 25) 100%)"]); expect(fills(box({ fill: "#000000", gradient: "linear-gradient(rgba(255, 255, 255, 0.5), transparent)" }))).toEqual(["fill linear-gradient(rgb(128, 128, 128), rgb(0, 0, 0))"]); });
  it("of several layers lets the colour through the lowest alone, and is left as it is where the mixing is not known", () => {
    const top = "radial-gradient(rgba(255, 255, 255, 0.2), rgba(0, 0, 0, 0))"; expect(fills(box({ fill: "#000000", gradient: `${top}, linear-gradient(90deg, rgba(255, 255, 255, 0.5) 10%, rgb(1, 2, 3))` }))).toEqual([`fill ${top}, linear-gradient(90deg, rgb(128, 128, 128) 10%, rgb(1, 2, 3))`]); expect(fills(box({ fill: "rgba(0, 0, 0, 0.5)", gradient: "linear-gradient(rgba(0, 0, 0, 0.5), rgb(9, 9, 9))" }))).toEqual(["fill linear-gradient(rgba(0, 0, 0, 0.75), rgb(9, 9, 9))"]);
    expect(fills(box({ fill: "#000000", gradient: "linear-gradient(to right in oklab, rgb(1, 2, 3), rgb(4, 5, 6))" }))).toHaveLength(1); expect(fills(box({ fill: "#000000", gradient: "linear-gradient(to right in oklab, rgba(1, 2, 3, 0.5), rgb(4, 5, 6))" }))).toHaveLength(2); // both stand, and the file is refused
  });
  it("is not seen under a box as large that hides it", () => expect(fills(box({ gradient: RED }, [{ box: [0, 0, 294, 52], z: 2, fill: "#0a7f3f" }]))).toEqual(["fill #0a7f3f"]));
});

describe("a list that says something the file does not have", () => {
  const LOOK = { brand: "x", part: "Card", colors: { ink: "#1a1a1a", ground: "#f4f5f6" } as Record<string, unknown>, typography: { body: { fontFamily: "Inter", fontSize: "16px", fontWeight: 400, lineHeight: "24px" } } as Record<string, unknown>, face: "sans-serif", ko: true, logo: {}, slots: {} }, draw = (lines: string[], more = {}) => drawing(["- part: 200px × 60px · pad 4px 8px · gap 6px · fill ground", ...lines.map((l) => `  ${l}`)].join("\n"), { ...LOOK, ...more } as Any, { icons: {}, stock: [] })!, wordsIn = (html: string) => [...html.matchAll(/>([^<>]+)<\/span>/g)].map((m) => m[1]);
  it("refuses a distance from the one before where there is none before", () => { const list = ["- part: 200px × 60px · 3px after the one before", "  - text (name): body · ink"]; expect(fromLines(list).strange).toHaveLength(1); expect(drawing(list.join("\n"), LOOK, { icons: {}, stock: [] })).toBeNull(); });
  it("takes a name that every object has for a name, and only words for words", () => {
    for (const name of ["constructor", "toString", "hasOwnProperty", "__proto__", "valueOf", "0", "12"]) { const drawn = draw([`- text (${name}): body · ink`]); expect(wordsIn(drawn.html), name).toEqual([name]); const { html } = draw([`- text (name): ${name} · ${name} · first words ${name}`, `- box: 20px × 20px · fill ${name} · line 1px solid ${name}`]); expect(html, name).not.toMatch(/function|native|object Object|undefined|NaN/); }
    expect(draw(["- icon (constructor, regular): 12px × 12px · ink"]).without).toEqual(["icon (constructor), 12px × 12px"]);
    for (const given of [{ slots: { name: 36, 0: 12 } }, { samples: { name: [{ ko: 36, en: 36 }], 0: [{ ko: 7 }] } }, { samples: { name: 5 } }, { slots: { name: null, 0: {} } }]) expect(wordsIn(draw(["- text (name): body · ink", "- text (0): body · ink"], given).html), JSON.stringify(given)).toEqual(["이름", "0"]);
  });
  it("leaves out the look that is not known, and nothing else", () => {
    const { html, without } = draw(["- text (name): headline-xl · brandless · 2 lines", "- text (text): headline-xl line 30px · ink", "- box: 20px × 20px · fill brandless · line 1px solid brandless · corner 4px"]); expect(html).not.toMatch(/14px|undefined|NaN|brandless|headline/); expect(html).toMatch(/padding:4px 8px;gap:6px/); expect(html).toContain("background:#f4f5f6"); expect(html).toContain("line-height:30px"); expect(html).toContain("color:#1a1a1a"); expect(html).toContain("width:20px;flex:none;min-height:20px;border-radius:4px"); expect(html).toContain("-webkit-line-clamp:2");
    expect(without).toEqual(["the type step headline-xl", "the colour brandless"]); expect(draw(["- text (name): body · ink"])).toMatchObject({ html: expect.stringContaining("font:400 16px/24px Inter"), without: [] });
  });
  it("and of a step that is there in part, only what is not there", () => { const { html } = draw(["- text (name): part · ink"], { typography: { part: { fontSize: "18px" } } }); expect(html).toContain("font-size:18px"); expect(html).not.toMatch(/undefined|NaN|font-weight|font-family/); });
});

describe("a text with words of another look", () => {
  /** Pieces of one line, each written in an element of its own: [words, weight, ink]. */
  const line = (...pieces: [string, number, string][]) => { let x = 10; const children = pieces.map(([words, weight, color], i) => { const w = words.length * 7, box = [x, 10, w, 16]; x += w + 2; return { box, z: i + 2, text: { family: "Pretendard, sans-serif", size: 13, weight, line: 20, track: 0, color, on: "#ffffff", runs: [[...box, words, i + 2]] } }; }); return toLines(insideOf({ id: 1, kind: "card", n: 1, x: 0, y: 0, w: 300, h: 40, on: "#ffffff", tree: { box: [0, 0, 300, 40], z: 1, fill: "#fafafa", children } })).find((l: string) => l.includes("text ("))!; };
  const INK = "#111111", TEAL = "#00838f", GREY = "#c9c9c9";
  it("says whether they begin or end it, and where neither, that some do", () => {
    expect(line(["2,661,680원", 700, INK], ["5%", 700, TEAL])).toMatch(/ · #111111 · last words #00838f(?: ·|$)/); expect(line(["언론사", 600, "#406cdc"], ["더보기 1", 600, INK], ["/4", 600, GREY])).toContain("#111111 · first words #406cdc · last words #c9c9c9"); expect(line(["하나 둘 셋", 400, INK], ["넷", 700, INK], ["다섯 여섯", 400, INK])).toContain("some words 700");
  });
  it("has the look of most of its letters, in whatever order they were painted", () => { const said = line(["4.9", 700, INK], ["/5", 400, INK], ["(", 400, INK], ["2,148", 400, INK], [")", 400, INK]); expect(said).toContain("13px/400"); expect(said).toContain("first words 700"); expect(said).not.toContain("some words"); });
  it("is said once with others only when these words agree: in their colour, their weight, their place and how many they are", () => {
    const RED = "#d0021b", first = (words: string, weight: number, color: string): [string, number, string][] => [[words, weight, color], ["Coats of this week".slice(words.length - 3), 400, INK]], last = (color: string): [string, number, string][] => [["Coats of this", 400, INK], ["week", 700, color]];
    const three = (rows: [string, number, string][][], own = true) => toLines(insideOf({ id: 1, kind: "card", n: 1, x: 0, y: 0, w: 300, h: 130, on: "#ffffff", tree: { box: [0, 0, 300, 130], z: 1, fill: "#fafafa", children: rows.flatMap((pieces, r) => { let x = 10; return pieces.map(([words, weight, color], i) => { const w = words.length * 7, box = [x, 10 + r * 40, w, 16]; x += w + 2; return { box, z: r * 9 + i + 2, text: { family: "Pretendard, sans-serif", size: 13, weight, line: 20, track: 0, color, on: "#ffffff", own, runs: [[...box, words, r * 9 + i + 2]] } }; }); }) } })).join("\n");
    const NEW = first("New", 700, RED); expect(three([NEW, NEW, NEW])).toMatch(/3 × text .* · first words 700 #d0021b/);
    const blue = three([NEW, NEW, first("New", 700, TEAL)]); expect(blue).not.toContain("3 ×"); expect(blue.match(/first words 700 #d0021b/g)).toHaveLength(2); expect(blue.match(/first words 700 #00838f/g)).toHaveLength(1);
    for (const other of [first("New", 600, RED), [NEW[0]], last(RED), first("New coats", 700, RED)]) expect(three([NEW, NEW, other as typeof NEW]), JSON.stringify(other)).not.toContain("3 ×");
    // What somebody wrote that day is as long as it is: the look of its words is one kind, however many have it.
    expect(three([NEW, NEW, first("New coats", 700, RED)], false)).toContain("3 × text (");
  });
  const list = (...texts: string[]) => ["- part: 300px × 90px", ...texts.map((t) => `  - ${t}`)], draw = (lines: string[], slots = {}, ko = true) => drawing(lines.join("\n"), { brand: "x", part: "Card", colors: { discount: TEAL }, typography: {}, face: "sans-serif", ko, logo: {}, slots }, { icons: {}, stock: [] })!;
  it("reads back to the letter", () => { const lines = list("text (price): 13px/700 line 20px · #111111 · first words 400 · last words 400 rgba(0, 0, 0, 0.5) · some words #c9c9c9 · some words 900 · 2 lines"), { root, strange } = fromLines(lines); expect(strange).toEqual([]); expect(linesOf(root)).toEqual(lines); expect(fromLines(list("rule: 10px × 1px · #111111 · last words 400")).strange).toHaveLength(1); });
  it("is drawn with that look on its first or its last word", () => {
    const { html, without } = draw(list("text (price): 13px/700 line 20px · #111111 · last words discount", "text (rating): 13px/400 line 20px · #111111 · first words 700"), { price: "38,000원 12%", rating: "4.8 /5 (312)" }); expect(without).toEqual([]);
    expect(html).toContain('38,000원 <span style="color:#00838f">12%</span></span>'); expect(html).toContain('<span style="font-weight:700">4.8</span> /5 (312)</span>');
  });
  it("has any weight a face can have, beside its colour", () => {
    const said = line(["하나", 650, INK], ["둘 셋 넷 다섯", 400, INK], ["여섯", 550, TEAL]); expect(said).toContain("first words 650 · last words 550 #00838f"); const { html } = draw(["- part: 300px × 90px", said], { name: "하나 둘 여섯", text: "하나 둘 여섯", title: "하나 둘 여섯" });
    expect(html).toContain('<span style="font-weight:650">하나</span> 둘 <span style="font-weight:550;color:#00838f">여섯</span>'); expect(draw(list("text (name): 13px/400 line 20px · #111111 · last words 1000 discount · first words 1"), { name: "하나 둘 셋" }).html).toMatch(/font-weight:1".*font-weight:1000;color:#00838f"/);
  });
  it("is drawn plain where nobody knows which words, or where its sample has too few, and that is told", () => { const { html, without } = draw(list("text (note): 13px/400 line 20px · #111111 · some words discount", "text (name): 13px/400 line 20px · #111111 · last words discount")); expect(html).not.toContain(TEAL); expect(without).toEqual(["some words discount of (note): which ones is not known", "last words discount of (name): its sample has too few words"]); });
  it("keeps the discount and the points of Samsung's product card, and copies their colours with it", () => {
    const { fm, body } = sourceOf("samsung"), card = partsOf(body.split("\n## Components\n")[1].split(/\n## /)[0]).find((p) => p.name === "Product card, phone list")!, { slots } = JSON.parse(readFileSync(resolve(__dirname, "../src/data/brand-parts/samsung.json"), "utf8")), colors = fm.tokens.colors as Record<string, string>;
    for (const ko of [true, false]) { const { html } = drawPart(card, { brand: "samsung", colors, typography: {}, face: "sans-serif", ko, logo: {}, slots })!; for (const name of ["discount", "points"]) { expect(card.inside).toContain(`last words ${name}`); expect(html).toMatch(new RegExp(`<span style="color:${colors[name]}">[^<]*\\d[^<]*</span>`)); } expect(html).toMatch(/<span style="font-weight:700">[\d.]+<\/span>/); }
  });
  it("lets nothing out of its style", () => expect(draw(list("text (note): 13px/400 line 20px · #111111 · last words red;background:url(//x.example)"))).toBeNull());
});

describe("what a second reader found in six brands", () => {
  type Box = [number, number, number, number];
  /** A page out of plain elements: [name, parent, box, style, words]. */
  const pageOf = (nodes: [string, number, Box, Record<string, string>?, string?][], size = { width: 1440, height: 900, fold: 900 }) => {
    const all = [["html", -1, [0, 0, size.width, size.height]], ["body", 0, [0, 0, size.width, size.height]], ...nodes] as [string, number, Box, Record<string, string>?, string?][], strings = [""], at = (s: string) => { const i = strings.indexOf(s); return i < 0 ? strings.push(s) - 1 : i; }, rows: Any[] = [];
    for (const [name, parent, box, style, words] of all) { const i = rows.length; rows.push({ name, parent, box, style: style ?? {}, words, i }); }
    const flat = rows.flatMap((r) => [r, ...(r.words ? [{ name: "#text", of: r, box: [r.box[0] + 40, r.box[1] + 10, r.words.length * 8, 20], text: r.words }] : [])]), index = (r: Any) => flat.indexOf(r), usual: Record<string, string> = { display: "block", position: "static", visibility: "visible", opacity: "1", "overflow-x": "visible", "overflow-y": "visible", transform: "none", "font-size": "16px", "font-weight": "400", "line-height": "24px", color: "rgb(17, 17, 17)", "background-image": "none", "box-shadow": "none", "mix-blend-mode": "normal" }, none = { index: [], value: [] };
    const layout = { nodeIndex: flat.map((_, i) => i), bounds: flat.map((r) => r.box), text: flat.map((r) => (r.text ? at(r.text) : -1)), paintOrders: flat.map((_, i) => i), styles: flat.map((r) => (r.text ? [] : STYLES.map((n: string) => at(r.style[n] ?? usual[n] ?? "")))) }, letters = flat.flatMap((r, i) => (r.text ? [{ i, box: r.box, n: r.text.length }] : []));
    const doc = { nodes: { parentIndex: flat.map((r) => (r.of ? index(r.of) : r.parent < 0 ? -1 : index(rows[r.parent]))), nodeType: flat.map((r) => (r.text ? 3 : 1)), nodeName: flat.map((r) => at(r.name)), backendNodeId: flat.map((_, i) => i + 1), attributes: flat.map(() => []), pseudoType: none, currentSourceURL: none }, layout, textBoxes: { layoutIndex: letters.map((l) => l.i), bounds: letters.map((l) => l.box), start: letters.map(() => 0), length: letters.map((l) => l.n) } };
    return elementsOf({ strings, documents: [doc] }, size) as Any[];
  };
  const wide = { width: 1440, height: 4000 }, panel = (id: number, x: number, w: number, more: object = {}) => ({ ...card(id, w, 200, 12, "Go", 100 + id * 300), x, ...more });
  const columnOf = (centred: object[], parts: object[], page = wide) => { folder({ page: { page, layout: { centred, left: [], between: [] } }, parts }); const c = compile(); folder(); return [c.layout[0].column, c.layout[0].side]; };
  it("the content of a page is as wide as something one sees, not as the wrapper with a padding around it", () => {
    const both = [{ px: 1200, n: 11 }, { px: 1248, n: 9 }]; expect(columnOf(both, [panel(1, 120, 1200)])).toEqual([1200, 120]); expect(columnOf(both, [panel(1, 120, 384, { stands: { beside: 3, across: 24 } })])).toEqual([1200, 120]); expect(columnOf(both, [panel(1, 200, 300)])).toEqual([1248, 96]);
    // A pair of cards whose distance nobody measured, over a narrower foot.
    expect(columnOf([{ px: 342, n: 10 }, { px: 370, n: 7 }], [panel(1, 10, 177, { stands: { beside: 2 } }), panel(2, 24, 342)], { width: 390, height: 3800 })).toEqual([370, 10]);
  });
  const PHOTO = { box: [10, 10, 80, 80], z: 2, picture: "photo" }, shot = (over: object[]) => ({ id: 1, kind: "card", n: 1, x: 0, y: 0, w: 100, h: 100, on: "#ffffff", tree: { box: [0, 0, 100, 100], z: 1, fill: "#fafafa", children: [PHOTO, ...over] } });
  const layoutLine = (share: number, kinds: object, over: object[] = [], centred: object[] = []) => { folder({ page: { pictures: { share, kinds }, layout: { centred, left: [], between: [] } }, parts: [shot(over)] }); const made = prepare("karrot", compile({ parts: [{ ...reading.parts[0], marks: { 1: { shows: ko("shoes on grey"), by: "users" } } }] })) as Any; folder(); expect(made.problems).toEqual([]); return made.text.split("\n").find((l: string) => l.startsWith("- made-up.example/form")) as string | undefined; };
  it("a share of pictures that were seen and not counted is left out, and a line that says nothing with it", () => {
    const COLUMN = [{ px: 350, n: 9 }], veil = { box: [10, 10, 80, 80], z: 3, fill: "#f7f7f7" }; expect(layoutLine(0.3, { photo: 9 }, [], COLUMN)).toContain("pictures covered 30%");
    expect(layoutLine(0.3, { photo: 9 }, [veil], COLUMN)).toMatch(/content 350px; 20px from the edge$/); expect(layoutLine(0, { photo: 9 }, [], COLUMN)).toMatch(/from the edge$/); expect(layoutLine(0, { photo: 9 })).toBeUndefined();
    expect(layoutLine(0.3, { photo: 9 }, [{ ...veil, fill: "rgba(0, 0, 0, 0.04)" }], COLUMN)).toContain("pictures covered 30%"); expect(layoutLine(0.001, { drawing: 3 }, [], COLUMN)).toContain("pictures covered less than 1%");
  });
  it("a colour that is mixed into the photo under it does not hide it", () => {
    const share = (mode: string) => { const size = { width: 400, height: 400, fold: 400 }, els = pageOf([["div", 1, [0, 0, 200, 200]], ["img", 2, [0, 0, 200, 200]], ["div", 2, [0, 0, 200, 200], { "background-color": "rgb(247, 247, 247)", "mix-blend-mode": mode }]], size); paintPage(els, size); return readPictures(els).reduce((n: number, p: Any) => n + p.share, 0); }; expect(share("multiply")).toBeCloseTo(0.25, 1); expect(share("normal")).toBe(0);
  });
  it("keeps the rows of a list though lower ones stand somewhere else on the page, and not where those are in it", () => {
    const size = { width: 390, height: 900, fold: 844 }, rowsOf = (inList: boolean) => {
      const nodes: Parameters<typeof pageOf>[0] = [["ul", 1, [20, 100, 350, 480]]], list = nodes.length + 1, rows: number[] = []; for (let i = 0; i < 4; i++) { nodes.push(["li", list, [20, 100 + i * 120, 350, 120]]); const li = nodes.length + 1; rows.push(li); nodes.push(["b", li, [20, 110 + i * 120, 240, 48], {}, "The news of a day"], ["img", li, [274, 130 + i * 120, 96, 54]]); }
      // Short links as wide as the rows: three in each row, or three in a footer.
      const holders = inList ? rows.map((li, i) => [li, 160 + i * 120, 18] as const) : [[1, 700, 30] as const]; for (const [holder, top, step] of holders) for (let i = 0; i < 3; i++) { nodes.push(["a", holder, [20, top + i * step, 350, 18]]); nodes.push(["span", nodes.length + 1, [20, top + i * step, 120, 18], {}, "A link"]); }
      const els = pageOf(nodes, size); paintPage(els, size); return (findParts(els, size) as Any[]).filter((p) => p.kind === "row").map((p) => [p.n, Math.round(p.f[3])]).sort((a, b) => a[0] - b[0]);
    }; expect(rowsOf(false)).toEqual([[3, 18], [4, 120]]); expect(rowsOf(true)).toEqual([[12, 18]]);
  });
  it("counts in a row also the one that is built otherwise and looks the same", () => {
    const LINE = { "border-top-width": "1px", "border-right-width": "1px", "border-bottom-width": "1px", "border-left-width": "1px", ...Object.fromEntries(["top", "right", "bottom", "left"].flatMap((s) => [[`border-${s}-style`, "solid"], [`border-${s}-color`, "rgb(40, 40, 40)"]])) }, WORDS = ["Intake", "Plan", "Build", "Review"];
    const nodes: Parameters<typeof pageOf>[0] = [["section", 1, [0, 300, 1440, 64]]]; WORDS.forEach((w, i) => { nodes.push(["div", 2, [48 + i * 352, 300, 288, 64], LINE]); const at = nodes.length + 1; nodes.push(["span", at, [80 + i * 352, 320, 100, 24], {}, w]); if (!i) nodes.push(["img", at, [60 + i * 352, 320, 20, 20]]); });
    const size = { width: 1440, height: 900, fold: 900 }, els = pageOf(nodes, size); paintPage(els, size); const [step] = findParts(els, size).filter((p: Any) => p.n === 3) as Any[]; expect(step.stands.beside).toBe(4);
  });
  it("a number of things in a row that the words and the sweep do not agree on is looked at again", () => {
    const of = (use: string, more: object = {}) => { folder({ parts: [{ ...card(1, 200, 100, 12, "Go"), stands: { beside: 3, across: 64 } }] }); const c = compile({ parts: [{ ...reading.parts[0], use: ko(use), ...more }] }); folder(); return c; };
    expect(of("One of four in a row.").wrong.join()).toContain("say 4 in a row, the sweep counted 3"); expect(of("One of three beside each other.").wrong).toEqual([]); expect(of("A card.").wrong).toEqual([]);
    // Where the picture shows that the words are right, they say it alone; the distance was measured and stays.
    const told = of("One of four in a row.", { stands: "told" }); expect(told.wrong).toEqual([]); expect(told.parts[0].stands).toEqual({ across: 64 });
  });
  const line = (y: number, words: string, more: object = {}, own = true) => ({ box: [10, y, 200, 20], z: 5, text: { family: "Inter, sans-serif", size: 14, weight: 400, line: 20, track: 0, color: "#111111", on: "#ffffff", ...(own ? { own } : {}), runs: [[10, y, 60, 20, words, 5]], ...more } }), listOf = (children: object[]) => { const lines = toLines(insideOf({ id: 1, kind: "panel", n: 1, x: 0, y: 0, w: 300, h: 140, on: "#ffffff", tree: { box: [0, 0, 300, 140], z: 1, children } } as Any)), back = fromLines(lines); expect(back.strange).toEqual([]); expect(linesOf(back.root)).toEqual(lines); return lines as string[]; };
  it("texts are said once only when all of their type is one, and as words of the interface only when all of them are", () => {
    const three = (more: object, own = true) => listOf([line(10, "One"), line(45, "Two"), line(80, "Three", more, own)]).join("\n"); expect(three({})).toContain("3 × text");
    for (const more of [{ line: 24 }, { track: 2 }, { family: "Georgia, serif" }]) expect(three(more), JSON.stringify(more)).not.toContain("3 ×"); // One of them is content: they are one kind all the same, and none of the words is copied.
    expect(three({}, false)).toMatch(/3 × text \((?:title|name)\)/); expect(listOf([line(10, "One", {}, false), line(45, "Two"), line(80, "Three")]).join()).toMatch(/3 × text \((?:title|name)\)/);
  });
  it("words with an upright line in them stay whole, alone and among others", () => {
    const look = { brand: "x", part: "Card", colors: {}, typography: {}, face: "sans-serif", ko: true, logo: {}, slots: {} }, drawn = (words: string[]) => [...drawing(listOf(words.map((w, i) => line(10 + i * 35, w))).join("\n"), look, { icons: {}, stock: [] })!.html.matchAll(/>([^<>]+)<\/span>/g)].map((m) => m[1]);
    for (const words of [["Buy | Compare"], ["Buy | Compare", "Contact", "Other"], ["One", "Two", "Three"], ["A | B", "A | B", "A | B"], ["A | | B", "Contact", "Other"], ["| A", "B |", "C||D"], ["C:\\", "\\| E", "a\\\\b | \\"], ["A | | | B"]]) expect(drawn(words), words.join(" , ")).toEqual(words);
  });
  it("a sign in the colour of what it lies on is refused, and one on a disc is drawn in its own", () => {
    const disc = [{ box: [10, 10, 20, 20], z: 2, fill: "#0a7f3f", radius: 10 }, { box: [10, 10, 20, 20], z: 3, radius: 10, picture: "icon", ink: "#0a7f3f", shape: [10, 10, 20, 20] }], had = { ...reading.parts[0] }, colors = [{ at: "c1", name: "made-up-green", role: "accent", use: ko("a finished step") }];
    folder({ parts: [{ id: 1, kind: "card", n: 1, x: 0, y: 0, w: 100, h: 40, on: "#ffffff", tree: { box: [0, 0, 100, 40], z: 1, fill: "#fafafa", children: disc } }] }); const of = (mark: object) => compile({ colors, parts: [{ ...had, marks: { 1: mark } }] }); const same = of({ icon: "circle-check", filled: true }), app = of({ app: "check" }), curve = of({ own: true, ours: { skip: true } }); folder(); expect(curve.wrong).toEqual([]); // the curve of a tab, which nobody draws
    // On a photo nobody knows the colour under it, whatever lies below the photo.
    folder({ parts: [{ id: 1, kind: "card", n: 1, x: 0, y: 0, w: 100, h: 100, on: "#ffffff", tree: { box: [0, 0, 100, 100], z: 1, fill: "#0a7f3f", children: [{ box: [0, 0, 100, 80], z: 2, picture: "photo" }, { ...disc[1], z: 5 }] } }] }); const heart = compile({ colors, parts: [{ ...had, marks: { 1: { shows: ko("coat on a rail"), by: "users" }, 2: { icon: "heart" } } }] }); folder(); expect(heart.wrong).toEqual([]);
    expect(same.wrong.join()).toContain("has the colour of what it lies on"); expect(app.parts[0].lines.join("\n")).toContain("on made-up-green");
  });
});
