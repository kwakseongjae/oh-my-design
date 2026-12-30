/**
 * Filling a reference (scripts/fill): what a reading may point at, what it is refused for, and that a part written into a file
 * can be read back out of it. The screens here are made up; nothing is opened.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { compile, stateWords } from "../../scripts/fill/compile.mjs";
import { fromLines, insideOf, toLines } from "../../scripts/fill/inside.mjs";
import { hashOf } from "../../scripts/fill/look.mjs";
import { agreement, partsOf, plainColour } from "../../scripts/fill/published.mjs";
import { refusalIn } from "../../scripts/fill/robots.mjs";
import { prepare } from "../../scripts/fill/write.mjs";

const type = { family: "Pretendard, sans-serif", size: 16, weight: 600, line: 21, track: 0 };
const text = (box: number[], words: string, more = {}) => ({ box, z: 2, text: { ...type, color: "#ffffff", on: "#0a7f3f", runs: [[...box, words, 3]], ...more } });
const button = { id: 1, kind: "button", n: 1, x: 20, y: 300, w: 350, h: 48, on: "#ffffff", tree: { box: [0, 0, 350, 48], z: 1, fill: "#0a7f3f", radius: 8, children: [text([155, 13.5, 40, 21], "Sign in", { own: true })] } };
const card = { id: 2, kind: "card", n: 6, x: 10, y: 400, w: 200, h: 260, on: "#ffffff", stands: { beside: 2, across: 10 }, tree: { box: [0, 0, 200, 260], z: 1, fill: "#ffffff", line: "1px solid #e5e5e5", radius: 12, children: [{ box: [0, 0, 200, 200], z: 2, picture: "photo", tone: "#888888" }, text([12, 212, 120, 21], "Today's news", { color: "#111111" })] } };
const POINTER = "npm:@made-up/css@1.2.3/vars.css#--accent", published = [{ ref: "npm:@made-up/css@1.2.3", rows: [{ name: "--accent", value: "var(--orange)", end: "#F60", theme: "", at: POINTER }, { name: "--accent", value: "#ffb080", theme: "dark", at: POINTER }, { name: "--lost", value: "var(--nowhere)", theme: "", at: "npm:@made-up/css@1.2.3/vars.css#--lost" }, { name: "--inset", value: "#123456", theme: ".card", at: "npm:@made-up/css@1.2.3/vars.css#--inset" }], parts: [{ component: "button", prop: "minHeight", value: "52px", at: "rootage:made-up.example/rootage@2.0.0/components/button.json#/data/0/root/minHeight" }] }];
const reading = { look: { line: "One line.", paragraph: "One paragraph.", points: ["One point."] }, colors: [{ at: "c1", name: "made-up-green", role: "accent", use: "the main button" }], type: [{ at: "t1", name: "made-up-button", use: "buttons" }], parts: [{ at: "p1", name: "sign-in", title: "Sign in", use: "Signs in." }, { at: "p2", name: "news-card", title: "News card", use: "One story.", words: { 1: "headline" } }] };

let home: string;
const read = (change: object = {}) => { writeFileSync(join(home, "reading.json"), JSON.stringify({ ...structuredClone(reading), ...change })); return compile(home); };
beforeAll(() => {
  home = mkdtempSync(join(tmpdir(), "omd-fill-test-")); mkdirSync(join(home, "sweep/form"), { recursive: true }); mkdirSync(join(home, "read"));
  writeFileSync(join(home, "plan.sweep.json"), JSON.stringify({ id: "karrot", surfaces: [{ id: "form", url: "https://made-up.example/form", viewport: "phone" }] })); writeFileSync(join(home, "official.json"), JSON.stringify(published));
  const file = join(home, "sweep/form/sweep.json"); writeFileSync(file, JSON.stringify({ read: "2026-12-30T00:00:00.000Z", page: { width: 390, height: 844 }, surfaces: [{ fill: "#0a7f3f", on: "#ffffff" }], texts: [{ ...type, inks: { "#ffffff on #0a7f3f": 7 } }, ...["Pretendard", "Serif"].map((family) => ({ family, size: 20, weight: 700, line: 30, track: 0, sample: "Twice", inks: {} }))], pictures: { share: 0.2 }, layout: { centred: [{ px: 350, n: 4 }], left: [], between: [] }, states: {}, parts: [button, card] }));
  writeFileSync(join(home, "read/look.json"), JSON.stringify({ sweeps: { form: hashOf(file) }, colours: [{ at: "c1", value: "#0a7f3f", area: 0.02, letters: 0, on: ["form"] }], steps: [{ at: "t1", ...type, share: 0.1, on: ["form"] }], parts: [button, card].map((p, i) => ({ p: `p${i + 1}`, screen: "form", id: p.id, n: p.n, w: p.w, h: p.h, stands: (p as typeof card).stands, inside: insideOf(p) })) }));
});
afterAll(() => rmSync(home, { recursive: true, force: true }));

describe("a part in words", () => {
  it("is written without the words of the day and reads back whole", () => {
    const { wrong, parts } = read(); expect(wrong).toEqual([]);
    const lines: string[] = parts[1].lines; expect(lines.join("\n")).toContain("text (headline)"); expect(lines.join("\n")).not.toContain("news"); expect(parts[0].lines.join("\n")).toContain('text "Sign in": made-up-button');
    const { root, strange } = fromLines(lines) as unknown as { root: { w: number; h: number; corner: string; children: unknown[] }; strange: string[] }; expect(strange).toEqual([]); expect([root.w, root.h, root.corner, root.children.length]).toEqual([200, 260, "12px", 2]);
  });
  it("says what it does not understand", () => expect(fromLines(["- part: 10px × 10px · sparkling"]).strange).toHaveLength(1));
  it("names a published colour, and gives another one by its value", () => expect(toLines(insideOf(button), { color: (v: string) => (v === "#0a7f3f" ? "green" : undefined) })[0]).toContain("fill green"));
});

describe("a reading is refused", () => {
  it.each([
    ["for a pointer that leads nowhere", { colors: [{ at: "c9", name: "x", role: "accent", use: "" }] }, "c9 is not in look.md"],
    ["for a word of the day", { parts: [{ ...reading.parts[1], words: { 1: "news" } }] }, "is a word of the day"],
    ["for a published pointer that was never read", { colors: [{ at: POINTER.replace("accent", "other"), name: "x", role: "accent", use: "" }] }, "is not in the published files"],
    ["for a published name that ends in no value", { colors: [{ at: POINTER.replace("accent", "lost"), name: "x", role: "accent", use: "" }] }, "which is not a value"],
    ["for a published value that holds only under a selector", { colors: [{ at: POINTER.replace("accent", "inset"), name: "x", role: "accent", use: "" }] }, "holds only under .card"],
    ["for a size that stands there in two faces", { type: [{ at: "form:20/700/30", name: "x", use: "" }] }, "in more than one face"],
    ["for a control without a state that was read", { parts: [{ ...reading.parts[0], type: "button" }] }, "needs a state that was read"],
  ])("%s", (_, change, said) => expect(read(change).wrong.join("\n")).toContain(said));
  it("for another sweep than the one it was made from", () => {
    const look = join(home, "read/look.json"), old = readFileSync(look, "utf8"); expect(read().wrong).toEqual([]);
    writeFileSync(look, old.replace(/"form":"[0-9a-f]+"/, '"form":"0000"')); expect(compile(home).wrong.join()).toContain("swept again"); writeFileSync(look, old);
  });
});

describe("a value the company publishes", () => {
  it("keeps the file, the version and the day it was read", () => {
    const { wrong, colors, controls } = read({ colors: [{ at: POINTER, name: "made-up-orange", role: "accent", use: "the accent" }], controls: [{ name: "made-up-button", type: "button", use: "The button.", at: { height: published[0].parts[0].at } }] });
    expect(wrong).toEqual([]); expect(colors[0]).toMatchObject({ value: "#ff6600", from: { kind: "published", version: "1.2.3", url: "https://cdn.jsdelivr.net/npm/@made-up/css@1.2.3/vars.css", pointer: POINTER } }); expect(controls[0].values.height).toBe("52px");
  });
  it("goes into the file with that pointer as its evidence, and changes nothing nobody named", () => {
    const c = read({ colors: [{ at: POINTER, name: "made-up-orange", role: "accent", use: "the accent" }] }), { problems, made } = prepare("karrot", { ...c, wrong: [] });
    expect(problems.filter((p: string) => !/states stand only/.test(p))).toEqual([]); const side = JSON.parse(made!.sidecarJson).verification_v2, claim = side.claims["colors.made-up-orange"];
    expect(claim).toMatchObject({ method: "official-doc", selector: POINTER }); expect(side.sources.find((s: { id: string }) => s.id === claim.source_id)).toMatchObject({ kind: "official-doc", url: "https://cdn.jsdelivr.net/npm/@made-up/css@1.2.3/vars.css" });
  });
  it("reads all three kinds of pointer", () => {
    expect(partsOf("gh:owner/repo@abc123/a/b.json#x.y")).toMatchObject({ url: "https://github.com/owner/repo/blob/abc123/a/b.json", key: "x.y" }); expect(partsOf(published[0].parts[0].at)).toMatchObject({ version: "2.0.0", url: "https://made-up.example/rootage/components/button.json" });
    // A see-through one is written as a browser says it, so that the published value and the one on the page compare.
    expect([plainColour("#FFF"), plainColour("#ffffff2e"), plainColour("#14273b0d"), plainColour("#000f3323"), plainColour("52px")]).toEqual(["#ffffff", "rgba(255, 255, 255, 0.18)", "rgba(20, 39, 59, 0.05)", "rgba(0, 15, 51, 0.137)", "52px"]);
  });
  it("is held against what a page declares under the same name, however it is spelt there", () => {
    writeFileSync(join(home, "official.json"), JSON.stringify([...published, { ref: "npm:@made-up/css@1.2.3", rows: [["--pace", ".15s"], ["--glow", "#FFF 0%, #ff6600 100%"], ["--size", "1.5"]].map(([name, value]) => ({ name, value, theme: "", at: `npm:@made-up/css@1.2.3/vars.css#${name}` })) }]));
    expect(agreement(home, "karrot", { "--pace": "150ms", "--glow": "#ffffff 0%,#f60 100%", "--size": "1.35", "--own": "1" })).toEqual({ shared: 3, differ: [{ name: "--size", page: "1.35", published: ["1.5"] }] }); writeFileSync(join(home, "official.json"), JSON.stringify(published));
  });
  it("means the light theme, and the dark one only when it is asked for", () => {
    const value = (at: string) => read({ colors: [{ at, name: "x", role: "accent", use: "" }] }).colors[0]; expect([value(POINTER).value, value(`dark ${POINTER}`).value]).toEqual(["#ff6600", "#ffb080"]); expect(value(`dark ${POINTER}`).from.pointer).toBe(`dark ${POINTER}`);
  });
});

describe("a site that refuses is not opened", () => {
  const says = (text: string, path = "/") => refusalIn(text, `https://made-up.example${path}`);
  it("when it shuts out every robot, or any of Claude's names", () => {
    expect(says("User-agent: *\nDisallow: /")).toBe("robots.txt shuts / for every robot"); expect(says("User-agent: GPTBot\nUser-agent: Claude-User # agents\nDisallow: /\n\nUser-agent: *\nDisallow: /admin")).toBe("robots.txt shuts / for claude-user");
    expect(says("User-agent: anthropic-ai\nDisallow: /kr/\n\nUser-agent: *\nDisallow:", "/kr/jobs")).toContain("anthropic-ai");
  });
  it("and is opened where the longest rule allows it, or where it says nothing", () => {
    const front = "User-agent: *\nDisallow: /\nAllow : /$"; expect([says(front), says(front, "/news")]).toEqual([null, "robots.txt shuts / for every robot"]);
    expect([says(""), says("User-agent: GPTBot\nDisallow: /"), says("User-agent: *\nDisallow: /*/search/\nDisallow: /a?b", "/ko/list")]).toEqual([null, null, null]); expect(says("User-agent: *\nDisallow: /*/search/", "/ko/search/x")).toContain("/*/search/");
  });
});

it("says a state in words, and leaves the browser's own ring to the browser", () => {
  expect(stateWords([])).toBe("no change"); expect(stateWords([{ on: "itself", what: "background-color", to: "rgb(255, 255, 255)" }, { on: "itself", what: "outline-style", to: "auto" }])).toBe("fill #ffffff, the browser's own ring");
});
