/**
 * What a filled reference may say, and where it says it is from (scripts/fill). Each case is a fault that was found once: a
 * value nobody published, a claim that cites another file, a page that was never read. The screens and packages are made up.
 */
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import * as carry from "../../scripts/fill/carry.mjs";
import * as compiler from "../../scripts/fill/compile.mjs";
import * as fetching from "../../scripts/fill/fetch.mjs";
import { insideOf, toLines } from "../../scripts/fill/inside.mjs";
import { hashOf, lookOf, pagesOf, screensOf } from "../../scripts/fill/look.mjs";
import * as official from "../../scripts/fill/official.mjs";
import { publishedOf } from "../../scripts/fill/published.mjs";
import * as sweeping from "../../scripts/fill/sweep.mjs";
import { prepare, sameFile, sourceOf, stackFor, stacksOf } from "../../scripts/fill/write.mjs";
import { parseV3 } from "../scripts/lib/design-md-v3.mjs";
import { drawing } from "../src/lib/parts/drawing.mjs";
import { fromLines, linesOf } from "../src/lib/parts/list.mjs";
import { partsOf } from "../src/lib/parts";
import { drawPart } from "../src/lib/parts/draw";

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
    ["another address", { plan: { url: "https://new.example/" } }], ["another width", { plan: { viewport: "desktop" } }], ["another kind of page", { plan: { kind: "corporate" }, page: { kind: "product" } }], ["an address that was not read then", { page: { asked: "https://old.example/" } }],
  ])("refuses a sweep of %s under the same name", (_, how) => { folder(how); expect(compile(colour).wrong.join("\n")).toMatch(/^form/m); folder(); });
  it("refuses a sweep that does not say what kind of page it is, also when the look is made again", () => {
    folder({ page: { kind: undefined, surfaces: [{ fill: "#0a7f3f", on: "#ffffff", tags: { div: 1 }, near: [], share: 0.1, n: 1 }], texts: [{ family: "Pretendard", size: 16, weight: 400, line: 24, track: 0, chars: 9, n: 1, sample: "Some text", tags: { p: 1 }, inks: { "#0a7f3f on #ffffff": 9 } }] }, plan: { kind: "corporate" } }); const { screens } = screensOf(home) as Any, look = lookOf(screens) as Any; expect(screens[0].problem).toMatch(/^form.*kind.*sweep it again/);
    writeFileSync(join(home, "read/look.json"), JSON.stringify({ ...look, sweeps: { form: screens[0].hash }, pages: pagesOf(screens) })); expect(compile(colour).wrong.join("\n")).toMatch(/^form/m); folder();
  });
  it("refuses a look that was made of other pages", () => { const file = join(home, "read/look.json"), look = JSON.parse(readFileSync(file, "utf8")); look.pages.form.url = "https://made-up.example/before"; writeFileSync(file, JSON.stringify(look)); expect(compile(colour).wrong.join()).toContain("form"); folder(); });
  it.each([["refused", 3], ["failed", 1]])("keeps nothing of an earlier visit when the page is %s, and says so", async (how, code) => {
    folder(); const plan = JSON.parse(readFileSync(join(home, "plan.sweep.json"), "utf8")); for (const [file, body] of [["sweep/form/view.png", "old"], ["screens/390/form.png", "old"], ["screens/390/form.elements.json", "[]"], ["screens/walk.json", JSON.stringify({ records: [{ key: "form", width: 390 }, { key: "other", width: 390 }] })]]) { mkdirSync(join(home, file, ".."), { recursive: true }); writeFileSync(join(home, file), body); }
    const said = await (sweeping as Any).visit(null, home, plan, plan.surfaces[0], async () => ({ [how]: "a reason" })); expect(said.code).toBe(code); expect(readdirSync(join(home, "sweep/form"))).toEqual(["sweep.json"]); expect(JSON.parse(readFileSync(join(home, "sweep/form/sweep.json"), "utf8"))).toMatchObject({ asked: url, [how]: "a reason" });
    expect(existsSync(join(home, "screens/390/form.png"))).toBe(false); expect(JSON.parse(readFileSync(join(home, "screens/walk.json"), "utf8")).records.map((r: Any) => r.key)).toEqual(["other"]); expect(() => compile(colour)).toThrow("a reason"); folder();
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
  const net = (leads: Record<string, string>, shut: string[]) => { const asked: string[] = []; vi.stubGlobal("fetch", async (at: string) => { const { host, pathname, href } = new URL(at); asked.push(host + pathname); if (pathname === "/robots.txt") return new Response(shut.includes(host) ? "User-agent: *\nDisallow: /" : "", { status: 200 }); return leads[href] ? new Response(null, { status: 302, headers: { location: leads[href] } }) : new Response("{}", { status: 200 }); }); return asked; };
  it("also when an open address leads to a shut one", async () => { const asked = net({ "https://open-a.example/kit.json": "https://shut-a.example/kit.json" }, ["shut-a.example"]); await expect((fetching as Any).ask("https://open-a.example/kit.json")).rejects.toThrow(/robots\.txt/); expect(asked).toContain("shut-a.example/robots.txt"); expect(asked).not.toContain("shut-a.example/kit.json"); });
  it("also for the services that programs use, and when one of them leads elsewhere", async () => {
    const asked = net({ "https://registry.npmjs.org/kit": "https://shut-d.example/kit" }, ["itunes.apple.com", "shut-d.example"]); await expect(fetching.ask("https://itunes.apple.com/search?term=x")).rejects.toThrow(/robots\.txt/); await expect(fetching.ask("https://registry.npmjs.org/kit")).rejects.toThrow(/robots\.txt/); expect(asked).toEqual(["itunes.apple.com/robots.txt", "registry.npmjs.org/robots.txt", "registry.npmjs.org/kit", "shut-d.example/robots.txt"]);
  });
  it("also for the files of a design system", async () => { const asked = net({}, ["shut-b.example"]); expect(await (official as Any).read("rootage:https://shut-b.example/rootage")).toMatchObject({ files: 0 }); expect(asked).toEqual(["shut-b.example/robots.txt"]); });
  it("before a page is opened", async () => { net({}, ["shut-c.example"]); const browser = { newContext: () => { throw new Error("opened"); } }; expect(await sweeping.sweep(browser as Any, { url: "https://shut-c.example/", viewport: "phone" } as Any, home)).toMatchObject({ refused: expect.stringContaining("robots.txt") }); });
  it("by one set of rules", () => { const dir = resolve(__dirname, "../../scripts/fill"); expect(existsSync(join(dir, "robots.mjs"))).toBe(false); for (const f of readdirSync(dir).filter((f) => /\.mjs$/.test(f))) expect([f, /(?<![\w.])fetch\(/.test(readFileSync(join(dir, f), "utf8"))]).toEqual([f, false]); });
});

describe("a state in words", () => {
  const say = (...list: [string, string, string?][]) => compiler.stateWords(list.map(([what, to, on = "itself"]) => ({ on, what, from: "0px", to })));
  it("is no change only when nothing was measured", () => { expect(say()).toBe("no change"); expect(say(["border-top-width", "2px"])).toBe("line 2px wide at the top"); expect(say(["something-new", "1"])).toBeNull(); });
  it("that there are no words for is left out of the file and told", () => { folder({ page: { states: { button: { words: "Go", w: 10, h: 10, pressed: [{ on: "itself", what: "something-new", from: "0", to: "1" }], focus: [] } } } }); const c = compile({ states: { button: ["form"] } }); expect(c.unsaid.join()).toContain("something-new"); expect(JSON.stringify(c.states)).not.toContain("something-new"); expect(JSON.stringify(c.states)).toContain("no change"); folder(); });
  it("says all of it", () => {
    expect(say(["border-top-width", "2px"], ["border-bottom-width", "2px"], ["border-top-color", "rgb(0, 0, 0)"], ["border-bottom-color", "rgb(0, 0, 0)"])).toBe("line 2px wide, line #000000"); expect(say(["border-top-color", "rgb(0, 0, 0)"], ["border-bottom-color", "rgb(255, 255, 255)"])).toBe("line #000000 at the top, line #ffffff at the foot");
    expect(say(["outline-color", "rgb(0, 0, 0)"])).toBe("ring #000000"); expect(say(["background-color", "rgb(0, 0, 0)", "around 1"])).toBe("fill of its box #000000"); expect(say(["border-bottom-color", "rgb(0, 0, 0)", "around 2"])).toBe("line of its box #000000 at the foot");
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

describe("a part that does not fill its frame", () => {
  const words = (x: number, y: number) => ({ box: [x, y, 60, 18], z: 3, text: { family: "Pretendard, sans-serif", size: 14, weight: 700, line: 18, track: 0, color: "#111111", on: "#ffffff", own: true, runs: [[x, y, 60, 18, "Book now", 3]] } }), SHADE = "rgba(0, 120, 255, 0.2) 0px 4px 12px 0px";
  const said = (w: number, h: number, tree: object) => toLines(insideOf({ id: 1, kind: "stays in place", n: 1, x: 0, y: 0, w, h, on: "#ffffff", tree: { z: 1, ...tree } }));
  it("keeps its ground, its corner and its shadow", () => { const bar = said(760, 54, { box: [24, 0, 712, 54], fill: "#ffffff", radius: 999, shadow: SHADE, children: [words(330, 18)] }); expect(bar[0]).toMatch(/^- part: 760px × 54px/); expect(bar[0]).not.toMatch(/fill|shadow|corner/); expect(bar[1]).toContain("712px × 54px"); for (const field of ["fill #ffffff", "corner round", `shadow ${SHADE}`]) expect(bar[1]).toContain(field); });
  it("does not lend them to the room around it", () => { const sheet = said(390, 844, { box: [0, 544, 390, 300], fill: "#fcfcfc", radius: "12 12 0 0", children: [words(20, 560)] }); expect(sheet[0]).not.toContain("fill"); expect(sheet[1]).toContain("× 300px"); expect(sheet[1]).toContain("fill #fcfcfc"); expect(said(390, 72, { box: [20, 4, 350, 48], fill: "rgba(51, 55, 63, 0.9)", radius: 16, children: [words(40, 20)] }).join()).toContain("fill rgba(51, 55, 63, 0.9)"); });
  it("and one that does has them as before", () => { const card = said(200, 60, { box: [0, 0, 200, 60], fill: "#eeeeee", radius: 8, children: [words(20, 20)] }); expect(card).toHaveLength(2); expect(card[0]).toContain("fill #eeeeee · corner 8px"); });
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

describe("a text with words of another look", () => {
  /** Pieces of one line, each written in an element of its own: [words, weight, ink]. */
  const line = (...pieces: [string, number, string][]) => { let x = 10; const children = pieces.map(([words, weight, color], i) => { const w = words.length * 7, box = [x, 10, w, 16]; x += w + 2; return { box, z: i + 2, text: { family: "Pretendard, sans-serif", size: 13, weight, line: 20, track: 0, color, on: "#ffffff", runs: [[...box, words, i + 2]] } }; }); return toLines(insideOf({ id: 1, kind: "card", n: 1, x: 0, y: 0, w: 300, h: 40, on: "#ffffff", tree: { box: [0, 0, 300, 40], z: 1, fill: "#fafafa", children } })).find((l: string) => l.includes("text ("))!; };
  const INK = "#111111", TEAL = "#00838f", GREY = "#c9c9c9";
  it("says whether they begin or end it, and where neither, that some do", () => {
    expect(line(["2,661,680원", 700, INK], ["5%", 700, TEAL])).toMatch(/ · #111111 · last words #00838f(?: ·|$)/); expect(line(["언론사", 600, "#406cdc"], ["더보기 1", 600, INK], ["/4", 600, GREY])).toContain("#111111 · first words #406cdc · last words #c9c9c9"); expect(line(["하나 둘 셋", 400, INK], ["넷", 700, INK], ["다섯 여섯", 400, INK])).toContain("some words 700");
  });
  it("has the look of most of its letters, in whatever order they were painted", () => { const said = line(["4.9", 700, INK], ["/5", 400, INK], ["(", 400, INK], ["2,148", 400, INK], [")", 400, INK]); expect(said).toContain("13px/400"); expect(said).toContain("first words 700"); expect(said).not.toContain("some words"); });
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
