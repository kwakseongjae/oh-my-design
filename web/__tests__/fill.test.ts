/**
 * Filling a reference (scripts/fill): what a reading may point at, what it is refused for, and that a part written into a file
 * can be read back out of it. The screens here are made up; nothing is opened.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { compile, standingIn, stateWords, wornIn } from "../../scripts/fill/compile.mjs";
import { datesIn } from "../../scripts/fill/day.mjs";
import { drawnWith, inPart, readFile_, sheetStack } from "../../scripts/fill/file.mjs";
import { inkOf, weigh } from "../../scripts/fill/icons.mjs";
import { gradientIn, insideOf, toLines } from "../../scripts/fill/inside.mjs";
import { hashOf, pagesOf, screensOf } from "../../scripts/fill/look.mjs";
import { markFor } from "../../scripts/fill/marks.mjs";
import { ask, settle, withFaces } from "../../scripts/fill/worn.mjs";
import { agreement, partsOf, plainColour } from "../../scripts/fill/published.mjs";
import { elementsOf, findParts, STYLES } from "../../scripts/fill/page-read.mjs";
import { refusalIn } from "../scripts/lib/robots.mjs";
import { picture } from "../../scripts/fill/shots.mjs";
import { toCover } from "../../scripts/fill/veil.mjs";
import { fromText, koreanOf, prepare, recordOf, sourceOf, textOf } from "../../scripts/fill/write.mjs";
import { renderReference } from "../../scripts/design-md-v3/writer.mjs";
import { comesBack, lucide } from "../scripts/lib/lucide.mjs";
import { drawPart, type PartLook } from "@/lib/parts/draw";
import { drawing, fitting, iconSvg, subjectOf } from "@/lib/parts/drawing.mjs";
import { fromLines, linesOf, marksOf, oneByOne, readMark, sayMark } from "@/lib/parts/list.mjs";
import stock from "@/data/stock.json";

const type = { family: "Pretendard, sans-serif", size: 16, weight: 600, line: 21, track: 0 };
const text = (box: number[], words: string, more = {}) => ({ box, z: 2, text: { ...type, color: "#ffffff", on: "#0a7f3f", runs: [[...box, words, 3]], ...more } });
const button = { id: 1, kind: "button", n: 1, x: 20, y: 300, w: 350, h: 48, on: "#ffffff", tree: { box: [0, 0, 350, 48], z: 1, fill: "#0a7f3f", radius: 8, children: [text([155, 13.5, 40, 21], "Sign in", { own: true })] } };
const card = { id: 2, kind: "card", n: 6, x: 10, y: 400, w: 200, h: 260, on: "#ffffff", stands: { beside: 2, across: 10 }, tree: { box: [0, 0, 200, 260], z: 1, fill: "#ffffff", line: "1px solid #e5e5e5", radius: 12, children: [{ box: [0, 0, 200, 200], z: 2, picture: "photo", tone: "#888888" }, text([12, 212, 120, 21], "Today's news", { color: "#111111" })] } };
const POINTER = "npm:@made-up/css@1.2.3/vars.css#--accent", published = [{ ref: "npm:@made-up/css@1.2.3", rows: [{ name: "--accent", value: "var(--orange)", end: "#F60", theme: "", at: POINTER }, { name: "--accent", value: "#ffb080", theme: "dark", at: POINTER }, { name: "--lost", value: "var(--nowhere)", theme: "", at: "npm:@made-up/css@1.2.3/vars.css#--lost" }, { name: "--inset", value: "#123456", theme: ".card", at: "npm:@made-up/css@1.2.3/vars.css#--inset" }], parts: [{ component: "button", prop: "minHeight", value: "52px", at: "rootage:made-up.example/rootage@2.0.0/components/button.json#/data/0/root/minHeight" }] }];
const reading = { look: { line: "One line.", paragraph: "One paragraph.", points: ["One point."] }, colors: [{ at: "c1", name: "made-up-green", role: "accent", use: { en: "the main button", ko: "주 버튼" } }], type: [{ at: "t1", name: "made-up-button", use: { en: "buttons", ko: "버튼" } }], parts: [{ at: "p1", name: "sign-in", title: { en: "Sign in", ko: "로그인" }, use: { en: "Signs in.", ko: "로그인합니다." } }, { at: "p2", name: "news-card", title: { en: "News card", ko: "소식 카드" }, use: { en: "One story.", ko: "소식 하나입니다." }, words: { 1: { en: "headline", ko: "제목" } } }] };

let home: string;
const read = (change: object = {}) => { writeFileSync(join(home, "reading.json"), JSON.stringify({ ...structuredClone(reading), ...change })); return compile(home); };
beforeAll(() => {
  home = mkdtempSync(join(tmpdir(), "omd-fill-test-")); mkdirSync(join(home, "sweep/form"), { recursive: true }); mkdirSync(join(home, "read"));
  writeFileSync(join(home, "plan.sweep.json"), JSON.stringify({ id: "karrot", surfaces: [{ id: "form", url: "https://made-up.example/form", viewport: "phone" }] })); writeFileSync(join(home, "official.json"), JSON.stringify(published));
  const file = join(home, "sweep/form/sweep.json"); writeFileSync(file, JSON.stringify({ asked: "https://made-up.example/form", url: "https://made-up.example/form", viewport: "phone", kind: "product", stacks: "whole", read: "2026-12-30T00:00:00.000Z", page: { width: 390, height: 844 }, surfaces: [{ fill: "#0a7f3f", on: "#ffffff" }], texts: [{ ...type, inks: { "#ffffff on #0a7f3f": 7 } }, ...["Pretendard", "Serif"].map((family) => ({ family, size: 20, weight: 700, line: 30, track: 0, sample: "Twice", inks: {} }))], pictures: { share: 0.2 }, layout: { centred: [{ px: 350, n: 4 }], left: [], between: [] }, states: {}, parts: [button, card] }));
  writeFileSync(join(home, "read/look.json"), JSON.stringify({ sweeps: { form: hashOf(file) }, pages: { form: { asked: "https://made-up.example/form", url: "https://made-up.example/form", viewport: "phone", kind: "product" } }, colours: [{ at: "c1", value: "#0a7f3f", area: 0.02, letters: 0, on: ["form"] }], steps: [{ at: "t1", ...type, share: 0.1, on: ["form"] }], parts: [button, card].map((p, i) => ({ p: `p${i + 1}`, screen: "form", id: p.id, n: p.n, w: p.w, h: p.h, stands: (p as typeof card).stands, inside: insideOf(p) })) }));
});
afterAll(() => rmSync(home, { recursive: true, force: true }));

describe("a part in words", () => {
  it("is written without the words of the day and reads back whole", () => {
    const { wrong, parts } = read(); expect(wrong).toEqual([]);
    const lines: string[] = parts[1].lines; expect(lines.join("\n")).toContain("text (headline)"); expect(lines.join("\n")).not.toContain("news"); expect(parts[0].lines.join("\n")).toContain('text "Sign in": made-up-button');
    const { root, strange } = fromLines(lines) as unknown as { root: { w: number; h: number; corner: string; children: unknown[] }; strange: string[] }; expect(strange).toEqual([]); expect([root.w, root.h, root.corner, root.children.length]).toEqual([200, 260, "12px", 2]);
  });
  it("says what it does not understand, also a line without a value and one without a place to stand", () => {
    const back = (...lines: string[]) => fromLines(["- part: 10px × 10px", ...lines]).strange; expect(fromLines(["- part: 10px × 10px · sparkling"]).strange).toHaveLength(1); expect(back("  - text (headline): ")).toHaveLength(1); expect(back("  - text (headline): 3 lines")).toHaveLength(1);
    expect(back("    - text (headline): 14px/400 · #111111")).toHaveLength(1); expect(back("   - text (headline): 14px/400 · #111111")).toHaveLength(1); expect(back("- text (headline): 14px/400 · #111111")).toHaveLength(1); expect(fromLines(["  - text (headline): 14px/400 · #111111"]).strange).toHaveLength(1); expect(back("  - text (headline): 14px/400 · #111111")).toEqual([]); expect(marksOf(fromLines(["- part: "]).root as never)).toEqual([]);
  });
  it("does not understand a text or a picture without a name, nor words on what has none, and draws nothing of such a list", () => {
    const bare = { brand: "x", part: "Card", colors: {}, typography: {}, face: "sans-serif", logo: {}, slots: {} }, drawn = (line: string) => [true, false].map((ko) => drawing(`- part: 100px × 100px\n  - ${line}`, { ...bare, ko }, { icons: {}, stock: [] } as never) && "drawn");
    for (const line of ["text: 14px/400 · brand", "text (): 14px/400 · brand", 'text "": 14px/400 · brand', "picture: 10px × 10px", "picture (): 10px × 10px", "logo: 10px × 10px", "app icon: 10px × 10px", "icon (): 10px × 10px", 'icon "x": 10px × 10px', "row (x): gap 4px", 'rule "x": 10px × 1px · #111111']) expect([line, fromLines(["- part: 100px × 100px", `  - ${line}`]).strange.length, ...drawn(line)]).toEqual([line, 1, null, null]);
    for (const line of ["text (title): 14px/400 · #111111", 'text "Buy": 14px/400 · #111111', "picture (photo): 10px × 10px", "icon: 10px × 10px", "row: gap 4px"]) expect([line, ...drawn(line)]).toEqual([line, "drawn", "drawn"]);
  });
  it("lets a bare outline hold what lies in it, whichever is painted first", () => {
    const swatch = { ...button, w: 22, h: 22, tree: { box: [0, 0, 60, 60], z: 1, children: [{ box: [0, 0, 22, 22], z: 5, line: "1px solid #000000", radius: 11 }, { box: [3, 3, 16, 16], z: 4, fill: "#3b4e47", radius: 8 }, text([0, 40, 40, 20], "Green")] } }, lines = toLines(insideOf({ ...swatch, w: 60, h: 60 })); expect(lines[1]).toContain("- box: 22px × 22px · content in the middle · row · line"); expect(lines[2]).toMatch(/^ {4}- box: 16px/);
  });
  it("says once only what is alike: boxes of one size, texts of as many lines, icons of one drawing", () => {
    const lines = (children: object[]) => toLines(insideOf({ ...button, w: 400, h: 120, tree: { box: [0, 0, 400, 120], z: 1, fill: "#111111", children } })), chips = (widths: number[]) => { let x = 0; return lines(widths.map((w) => { const at = x; x += w + 10; return { box: [at, 0, w, 36], z: 2, fill: "#262626", radius: 18, children: [text([at + 12, 8, w - 24, 20], "Chip", { own: true })] }; })); };
    expect(chips([85.8, 86.4, 85.5]).filter((l) => l.includes("3 × box: 85.8px"))).toHaveLength(1); const apart = chips([85.8, 98.8, 89.6]); expect(apart.join("\n")).not.toMatch(/\d × box/); expect(apart.filter((l) => /^ {2}- box: /.test(l)).map((l) => /box: ([\d.]+)px/.exec(l)![1])).toEqual(["85.8", "98.8", "89.6"]);
    const cells = (rows: number[], sketch = ["", "", ""]) => lines(rows.map((n, i) => ({ box: [i * 120, 0, 100, 90], z: 2, children: [{ box: [i * 120 + 38, 0, 24, 24], z: 3, picture: "icon", ink: "#ffffff", ...(sketch[i] ? { sketch: sketch[i] } : {}) }, { box: [i * 120, 40, 100, 21 * n], z: 3, text: { ...type, color: "#ffffff", align: "center", runs: Array.from({ length: n }, (_, k) => [i * 120 + 10, 40 + 21 * k, 80, 21, "Two words", 4]) } }] })));
    expect(cells([1, 1, 1]).filter((l) => /3 × column/.test(l))).toHaveLength(1); const uneven = cells([1, 2, 2]); expect(uneven.join("\n")).not.toMatch(/\d × column/); expect(uneven.filter((l) => l.includes("text (")).map((l) => /(\d) lines/.exec(l)?.[1] ?? "1")).toEqual(["1", "2", "2"]);
    expect(cells([1, 1, 1], ["0".repeat(64), "f".repeat(64), "0".repeat(64)]).join("\n")).not.toMatch(/\d × column/);
  });
  it("takes what lies over a part from the larger one it stands in", () => {
    const tabs = { ...button, x: 30, y: 60, w: 200, h: 34, tree: { box: [0, 0, 300, 34], z: 1, children: [text([10, 7, 40, 20], "All", { own: true })] } }, arrow = { box: [185, 57, 20, 20], z: 9, picture: "icon", ink: "#ffffff", shape: [190, 60, 8, 14] }, panel = { ...button, x: 20, y: 10, w: 240, h: 400, tree: { box: [0, 0, 240, 400], z: 0, fill: "#111111", children: [{ box: [10, 50, 200, 34], z: 1, children: [{ box: [10, 50, 300, 34], z: 1, children: [text([20, 57, 40, 20], "All", { own: true })] }, arrow] }] } };
    expect(toLines(insideOf(tabs)).join("\n")).not.toContain("icon"); expect(toLines(insideOf({ ...tabs, tree: standingIn(tabs, panel) })).join("\n")).toMatch(/icon: 8px × 14px · laid over at middle right 12px/); expect(standingIn({ ...tabs, x: 90 }, panel)).toBeUndefined(); expect(standingIn(tabs, undefined)).toBeUndefined();
  });
  it("lays a picture under a row of words that stands out of it at the side, and keeps one in it that does not", () => {
    const of = (x: number) => toLines(insideOf({ ...button, w: 1000, h: 300, on: "#ffffff", tree: { box: [0, 0, 1000, 300], z: 1, fill: "#0a7f3f", children: [{ box: [x, 0, 700, 300], z: 2, picture: "drawing" }, { box: [230, 120, 540, 50], z: 3, children: [text([230, 120, 260, 50], "Words", { own: true }), text([510, 120, 260, 50], "of a headline", { own: true })] }] } } as never)).map((l) => l.trim());
    const out = of(250), held = of(220); expect(out[0]).toContain("content in the middle"); expect(out.at(-1)).toMatch(/^- picture \(drawing\): 700px × 300px · laid under/); expect(held[1]).toMatch(/^- picture \(drawing\): 700px × 300px · pad/); expect(held.join("\n")).not.toContain("laid under");
  });
  it("says of a clear ground that the words on it are not in that it is clear, and of a clear box what it holds only once", () => {
    // The page reads how clear each thing is by itself, all that is around it counted in.
    const of = (held: boolean, opacity: number) => { const name = { ...text([40, 20, 100, 20], "Name"), opacity }, ground = { box: [20, 0, 200, 80], z: 2, fill: "#ffffff", ...(held ? { line: "1px solid #242428" } : {}), opacity: 0.4, ...(held ? { children: [name] } : {}) }; return toLines(insideOf({ ...button, w: 300, h: 80, on: "#111111", tree: { box: [0, 0, 300, 80], z: 1, children: [ground, ...(held ? [] : [name])] } } as never)).slice(1).map((l) => l.trim()); };
    const beside = of(false, 0.5); expect(beside[0]).toContain("fill rgba(255, 255, 255, 0.4)"); expect(beside[0]).not.toContain("opacity"); expect(beside[1]).toMatch(/opacity 0\.5$/);
    const held = of(true, 0.2); expect(held[0]).toMatch(/fill #ffffff · line 1px solid #242428 · opacity 0\.4/); expect(held[1]).toMatch(/opacity 0\.5$/); expect(of(true, 0.4)[1]).not.toContain("opacity");
    // A veil that comes up together with its picture was read on the way: over that picture it is as dark as it is written.
    expect(toLines(insideOf({ ...button, h: 480, tree: { box: [0, 0, 350, 480], z: 1, children: [{ box: [0, 0, 350, 480], z: 2, picture: "photo", tone: "#888888", opacity: 0.72 }, { box: [0, 0, 350, 480], z: 3, fill: "rgba(0, 0, 0, 0.2)", opacity: 0.72 }] } } as never))[0]).toContain("fill rgba(0, 0, 0, 0.2)");
    // One that is as large as the part is the part, and lets through what is under it.
    expect(toLines(insideOf({ ...button, tree: { box: [0, 0, 350, 48], z: 1, children: [{ box: [0, 0, 350, 48], z: 2, fill: "#0a7f3f", opacity: 0.6 }, text([155, 13.5, 40, 21], "Sign in", { own: true })] } } as never))[0]).toContain("fill rgba(10, 127, 63, 0.6)");
  });
  /** A part of our own: a picture of it in numbers, as the page had it. */
  const made = (w: number, h: number, children: object[], more = {}) => insideOf({ ...button, w, h, on: "#ffffff", tree: { box: [0, 0, w, h], z: 0, children, ...more } } as never) as { lost?: string[]; untold?: string[] }, linesIn = (inside: object) => toLines(inside as never).map((l) => l.trim()), word = (box: number[], more = {}) => ({ ...text(box, "Words", { own: true }), z: 4, ...more });
  it("says of a thing in a clear box what gives the page's own number again, and writes no part where nothing does", () => {
    const of = (around: number, clear: number) => made(300, 200, [{ box: [20, 20, 200, 80], z: 1, fill: "#123456", opacity: around, children: [word([40, 40, 100, 20], { opacity: clear })] }]), share = (around: number, clear: number) => +(/opacity ([\d.]+)$/.exec(linesIn(of(around, clear))[2])?.[1] ?? 1);
    for (const [around, clear, said] of [[0.5, 0.49, 0.98], [0.6, 0.21, 0.35], [0.5, 0.25, 0.5], [0.4, 0.4, 1], [0.8, 0.79, 0.9875]]) { expect(of(around, clear).lost).toBeUndefined(); expect(share(around, clear)).toBe(said); expect(share(around, clear) * around).toBeCloseTo(clear, 7); }
    expect(of(0.6, 0.2).lost!.join()).toContain("opacity 0.2 in something at 0.6"); expect(of(0.52, 0.27).lost).toHaveLength(1);
    /* what the page keeps in it stands beside it in the list */ expect(made(300, 120, [{ box: [20, 20, 100, 40], z: 1, fill: "#123456", opacity: 0.5, children: [word([60, 48, 100, 20], { opacity: 0.5 })] }]).lost!.join()).toContain("has beside it"); /* a line is as clear as it is */ expect(linesIn(made(300, 80, [{ box: [20, 40, 200, 1], z: 1, fill: "#123456", opacity: 0.5 }, word([20, 10, 100, 20])])).at(-1)).toBe("- rule: full × 1px · rgba(18, 52, 86, 0.5)");
  });
  it("keeps what is in a half clear part together with it, and says of its ground alone only what one paint can say", () => {
    const ground = { box: [0, 0, 300, 80], z: 1, fill: "#000000", opacity: 0.5 }, held = made(300, 80, [{ ...ground, children: [word([20, 30, 100, 20], { opacity: 0.5 })] }]), beside = made(300, 80, [ground, word([20, 30, 100, 20])]); expect(linesIn(held)[0]).toMatch(/fill #000000 · opacity 0\.5$/); expect(linesIn(held)[1]).not.toContain("opacity"); expect(linesIn(beside)[0]).toMatch(/fill rgba\(0, 0, 0, 0\.5\)$/); expect(linesIn(beside)[1]).not.toContain("opacity");
    for (const more of [{ line: "1px solid #ff0000" }, { shadow: "rgb(1, 2, 3) 0px 0px 2px 0px inset" }, { shadow: "rgb(1, 2, 3) 0px 0px 2px 0px, rgb(4, 5, 6) 0px 4px 9px 0px" }]) expect(made(300, 80, [{ ...ground, ...more }, word([20, 30, 100, 20])]).lost, JSON.stringify(more)).toHaveLength(1); expect(made(300, 80, [{ ...ground, children: [word([20, 30, 100, 20], { opacity: 0.5 })] }, word([150, 30, 100, 20])]).lost).toHaveLength(1);
  });
  it("does not fade two gradients of one box each by itself: together they would hide more than the box does", () => {
    const two = "linear-gradient(rgb(1, 2, 3), rgb(4, 5, 6)), linear-gradient(rgb(200, 0, 0), rgb(0, 0, 200))", [one] = two.split(", linear"), of = (gradient: string, box = [0, 0, 300, 80]) => made(300, 80, [{ box, z: 1, gradient, opacity: 0.5 }, word([20, 30, 100, 20])]);
    for (const box of [[0, 0, 300, 80], [10, 10, 200, 60]]) { expect(of(two, box).lost!.join()).toContain("more than one paint"); expect(of(one, box).lost).toBeUndefined(); expect(linesIn(of(one, box)).join()).toContain("linear-gradient(rgba(1, 2, 3, 0.5), rgba(4, 5, 6, 0.5))"); }
    /* a shadow that is not there is none */ expect(made(300, 80, [{ box: [10, 10, 200, 60], z: 1, fill: "#123456", shadow: "rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgb(1, 2, 3) 0px 1px 2px 0px", opacity: 0.5 }, word([20, 30, 100, 20])]).lost).toBeUndefined();
  });
  it("knows what the page fades as one: words beside a ground in one faded element, and two boxes that are each faded by themselves", () => {
    const ground = { box: [20, 20, 200, 40], z: 1, fill: "#000000", opacity: 0.5 }, words = word([40, 30, 100, 20], { opacity: 0.5 }), together = linesIn(made(300, 80, [{ box: [0, 0, 300, 80], z: 0, opacity: 0.5, children: [ground, words] }])); expect(together[1]).toMatch(/fill #000000 · opacity 0\.5$/); expect(together[2]).not.toContain("opacity");
    const apart = linesIn(made(300, 80, [ground, words])); expect(apart[1]).toContain("fill rgba(0, 0, 0, 0.5)"); expect(apart[2]).toMatch(/opacity 0\.5$/);
    const edge = { box: [20, 20, 200, 40], z: 2, line: "1px solid #ff0000", opacity: 0.5 }; expect(linesIn(made(300, 80, [ground, edge, word([40, 30, 100, 20])])).filter((l) => /^- box/.test(l))).toHaveLength(2); expect(linesIn(made(300, 80, [{ box: [0, 0, 300, 80], z: 0, opacity: 0.5, children: [ground, edge, words] }])).filter((l) => /^- box/.test(l))).toHaveLength(1);
  });
  it("says both of two bands that lie over each other, the upper as clear as it is, as the first screen of Elice has them", () => {
    const G = "radial-gradient(2100px 2350px at 0% 0%, rgb(115, 83, 234) 0%, rgb(3, 169, 244) 100%)", first = linesIn(made(1440, 480, [{ box: [-240, 0, 1920, 480], z: 1, gradient: G, opacity: 0.97, cut: { box: [0, 0, 1440, 480] } }, word([600, 200, 200, 40])], { gradient: G }))[0];
    expect(first).toContain("fill radial-gradient(2100px 2350px at -240px 0px, rgba(115, 83, 234, 0.97) 0%, rgba(3, 169, 244, 0.97) 100%), radial-gradient(2100px 2350px at 0% 0%, rgb(115, 83, 234) 0%, rgb(3, 169, 244) 100%)");
    expect(made(1440, 480, [{ box: [0, 0, 1440, 480], z: 1, picture: "drawing", opacity: 0.6 }, word([600, 200, 200, 40])]).untold!.join()).toContain("stands at opacity 0.6");
    /* the ink of a sign whose shape was read is what was seen; one that only the page names is not */ const icon = { box: [20, 20, 24, 24], z: 2, picture: "icon", ink: "#111111", opacity: 0.4 }; expect(made(300, 80, [icon, word([60, 20, 100, 24])]).untold!.join()).toBe("an icon, 24 × 24px, stands at opacity 0.4"); expect(made(300, 80, [{ ...icon, shape: [22, 22, 20, 20] }, word([60, 20, 100, 24])]).untold).toBeUndefined();
  });
  it("joins two boxes of one frame only when nothing of either is lost", () => {
    const two = (under: object, upper: object) => made(300, 80, [{ box: [20, 20, 200, 40], z: 1, fill: "#123456", ...under }, { box: [20, 20, 200, 40], z: 2, line: "1px solid #ff0000", ...upper }, word([40, 30, 100, 20])]), joined = two({}, {}); expect(joined.lost).toBeUndefined(); expect(linesIn(joined)[1]).toContain("fill #123456 · line 1px solid #ff0000");
    const apart = linesIn(two({ opacity: 0.5 }, {})); expect(apart.join("\n")).toContain("fill rgba(18, 52, 86, 0.5)"); expect(apart.join("\n")).toContain("line 1px solid #ff0000"); expect(two({}, { fill: "rgba(0, 0, 0, 0.2)" }).lost!.join()).toContain("rgba(0, 0, 0, 0.2) over #123456");
    expect(made(300, 80, [{ box: [0, 0, 100, 80], z: 1, picture: "photo" }, { box: [0, 0, 100, 80], z: 2, fill: "rgba(0, 0, 0, 0.2)" }, word([140, 30, 100, 20])]).untold!.join()).toContain("a veil over a picture, rgba(0, 0, 0, 0.2)");
  });
  it("lays a band that begins inside the part under what stands out of it, and moves nothing", () => {
    const band = { box: [10, 0, 1920, 200], z: 1, fill: "#123456" }, lines = linesIn(made(390, 200, [band, word([0, 80, 100, 20])])); expect(lines[0]).toBe("- part: 390px × 200px · pad top 79.5px bottom 99.5px · row"); expect(lines[1]).toMatch(/^- text "Words"/); expect(lines[2]).toBe("- box: 380px × 200px · fill #123456 · laid under at middle right 0px");
    const sign = linesIn(made(390, 200, [band, { box: [0, 80, 100, 20], z: 2, fill: "#ffffff", children: [word([20, 82, 60, 16])] }])); expect(sign.at(-1)).toContain("laid under at middle right 0px"); expect(sign[0]).not.toContain("10px"); /* white on a white part, and seen: it lies on the band */ expect(sign[1]).toBe("- box: 100px × 20px · content in the middle · row · fill #ffffff");
    // A label laid over a picture begins 2px before it, as on a tile of Hyundai: it stays there.
    const photo = { box: [8, 20, 157, 70], z: 1, picture: "photo" }, label = { box: [6, 20, 41, 15], z: 3, fill: "#007fa8", children: [word([10, 22, 30, 10])] }; expect(linesIn(made(173, 184, [photo, label])).find((l) => l.includes("#007fa8"))).toContain("laid over at top 20px left 6px");
  });
  it("writes no part in which something begins before its box and would be moved, and tells of a smaller shift", () => {
    const of = (up: number) => made(300, 200, [{ box: [20, 40, 200, 100], z: 1, fill: "#123456", children: [{ box: [60, 40 - up, 100, 60], z: 2, fill: "#eeeeee", children: [word([70, 50, 60, 20])] }] }]); expect(of(8).lost!.join()).toContain("begins 8px above it"); expect(of(1.5).lost).toBeUndefined(); expect(of(1.5).untold!.join()).toContain("begins 1.5px above it"); expect(of(0).untold).toBeUndefined();
  });
  it("begins a gradient where it begins on the page, not where the window cuts it, and says nothing of one that it cannot reckon", () => {
    const wide = [-240, 0, 1920, 480], seen = [0, 0, 1440, 480], at = (g: string, from = wide, to = seen) => gradientIn(g, from as never, to as never);
    expect(at("radial-gradient(2100px 2350px at 0% 0%, rgb(115, 83, 234) 0%, rgb(3, 169, 244) 100%)")).toBe("radial-gradient(2100px 2350px at -240px 0px, rgb(115, 83, 234) 0%, rgb(3, 169, 244) 100%)"); expect(at("radial-gradient(circle, rgb(1, 2, 3), rgb(4, 5, 6))", [0, 0, 600, 800], [0, 0, 300, 800])).toBe("radial-gradient(circle 500px at 300px 400px, rgb(1, 2, 3), rgb(4, 5, 6))");
    expect(at("linear-gradient(90deg, rgb(1, 2, 3), rgb(7, 8, 9) 50%, rgb(4, 5, 6))")).toBe("linear-gradient(90deg, rgb(1, 2, 3) -240px, rgb(7, 8, 9) 720px, rgb(4, 5, 6) 1680px)"); expect(at("linear-gradient(rgb(1, 2, 3) 0%, rgb(4, 5, 6) 100%)")).toBe("linear-gradient(rgb(1, 2, 3) 0%, rgb(4, 5, 6) 100%)"); expect(at("linear-gradient(to left, rgb(1, 2, 3) 100px, rgba(4, 5, 6, 0))")).toBe("linear-gradient(to left, rgb(1, 2, 3) -140px, rgba(4, 5, 6, 0) 1680px)");
    for (const g of ["conic-gradient(rgb(1, 2, 3), rgb(4, 5, 6))", "linear-gradient(to top left, rgb(1, 2, 3), rgb(4, 5, 6))", "linear-gradient(90deg, rgb(1, 2, 3) calc(10% + 5px), rgb(4, 5, 6))", "radial-gradient(closest-corner at 0% 0%, rgb(1, 2, 3), rgb(4, 5, 6))", "repeating-linear-gradient(90deg, rgb(1, 2, 3) 0px, rgb(4, 5, 6) 9px)"]) expect(at(g), g).toBeNull();
    const band = (gradient: string) => toLines(insideOf({ ...button, w: 1440, h: 480, tree: { box: wide, z: 1, gradient, children: [text([500, 200, 300, 50], "Words", { own: true })] } } as never))[0]; expect(band("linear-gradient(90deg, rgb(1, 2, 3), rgb(4, 5, 6))")).toContain("-240px"); /* the middle between two colours is a place as well */ expect(at("linear-gradient(90deg, rgb(0, 0, 0), 30%, rgb(255, 255, 255))", [-765, 0, 1920, 408], [0, 0, 390, 408])).toBe("linear-gradient(90deg, rgb(0, 0, 0) -765px, -189px, rgb(255, 255, 255) 1155px)"); expect(at("linear-gradient(90deg in oklab, rgb(0, 0, 0) 25%, rgb(255, 255, 255))")).toBe("linear-gradient(90deg in oklab, rgb(0, 0, 0) 240px, rgb(255, 255, 255) 1680px)");
    // A place whose digits have no end cannot be written down.
    for (const g of ["linear-gradient(110deg, rgb(1, 2, 3), rgb(4, 5, 6))", "linear-gradient(90deg, rgb(1, 2, 3) 33.333333%, rgb(4, 5, 6))", "radial-gradient(rgb(1, 2, 3), rgb(4, 5, 6))"]) expect(at(g), g).toBeNull();
    const cone = "conic-gradient(rgb(1, 2, 3), rgb(4, 5, 6))"; expect(band(cone)).not.toContain("fill"); for (const more of [{ gradient: cone }, { children: [{ box: wide, z: 1, gradient: cone, cut: { box: seen } }, word([500, 200, 300, 50])] }]) expect((insideOf({ ...button, w: 1440, h: 480, tree: { box: "gradient" in more ? wide : seen, z: 0, children: [word([500, 200, 300, 50])], ...more } } as never) as { lost?: string[] }).lost!.join()).toContain("no exact place for it here: conic-gradient");
    // On a phone one sees a fifth of it, and it is all that the part stands on.
    expect(toLines(insideOf({ ...button, w: 390, h: 408, tree: { box: [0, 0, 390, 408], z: 1, children: [{ box: [-765, 0, 1920, 408], z: 2, gradient: "radial-gradient(2100px 2350px at 0% 0%, rgb(1, 2, 3) 0%, rgb(4, 5, 6) 100%)", cut: { box: [0, 0, 390, 408] } }, text([100, 200, 190, 40], "Words", { own: true })] } } as never))[0]).toContain("radial-gradient(2100px 2350px at -765px 0px,");
  });
  it("keeps an old price that is struck through apart from the words around it", () => {
    const said = (box: number[], runs: unknown[], more = {}) => ({ box, z: 2, text: { ...type, color: "#686868", runs, ...more } }), row = { ...said([0, 0, 300, 24], [[60, 2, 90, 20, "Phone in all ", 3], [205, 2, 30, 20, "0원", 3]]), children: [said([155, 2, 44, 20], [[155, 2, 44, 20, "598,400", 4]], { deco: "line-through" })] };
    expect(toLines(insideOf({ ...button, w: 300, h: 24, tree: row })).slice(1).map((l) => l.replace(/ after the one before.*/, "").replace(/ · [\d.]+px$/, "").trim())).toEqual(["- text (title): 16px/600 line 21px · #686868", "- text (number): 16px/600 line 21px · #686868 · line-through", "- text (price): 16px/600 line 21px · #686868"]);
  });
  it("writes one frame that is painted in two layers once, when the reading says so, and tells the record", () => {
    const frame = (z: number, x = 50) => ({ box: [x, 60, 100, 120], z, picture: "drawing", radius: 20 }), two = (x?: number) => ({ ...card, tree: { ...card.tree, children: [...card.tree.children, frame(8), frame(9, x)] } }), named = { shows: "thin frame", by: "the company" }, sweep = join(home, "sweep/form/sweep.json"), look = join(home, "read/look.json");
    const of = (mark: object, x?: number) => { const was = [sweep, look].map((f) => readFileSync(f, "utf8")); writeFileSync(sweep, JSON.stringify({ ...JSON.parse(was[0]), parts: [button, two(x)] })); writeFileSync(look, JSON.stringify({ ...JSON.parse(was[1]), sweeps: { form: hashOf(sweep) } })); try { return read({ parts: [{ ...reading.parts[1], at: "form/2", marks: { 1: { shows: "food from above", by: "users" }, 2: named, 3: mark } }] }); } finally { writeFileSync(sweep, was[0]); writeFileSync(look, was[1]); } };
    const frames = (c: { parts: { lines: string[] }[] }) => c.parts[0].lines.filter((l) => l.includes("thin frame")).length, once = of({ same: 2 }); expect(frames(of(named))).toBe(2); expect(once.wrong).toEqual([]); expect(frames(once)).toBe(1); expect(recordOf(once, { moved: [], ours: () => false, titles: [] } as never).proof).toContain("painted there in two layers of one frame and written once: 100 × 120px");
    for (const [mark, x] of [[{ same: 2 }, 54], [{ same: 1 }], [{ same: 3 }], [{ same: 2, icon: "bell" }]] as [object, number?][]) expect(of(mark, x).wrong.join()).toContain("does not stand there with the same frame");
  });
  it("keeps a face apart from the strip it stands on, however thin the strip is", () => {
    const of = (shadow?: string) => toLines(insideOf({ ...button, h: 50, tree: { box: [0, 0, 350, 50], z: 1, children: [{ ...button.tree, box: [0, 0, 350, 48], ...(shadow ? { shadow } : {}) }] } } as never)); expect(of("rgb(229, 229, 229) 0px 2px 0px 0px").slice(0, 2)).toEqual(["- part: 350px × 50px · pad 0px 0px 2px", "  - box: full × 48px · content in the middle · row · fill #0a7f3f · corner 8px · shadow rgb(229, 229, 229) 0px 2px 0px 0px"]); expect(of()[0]).toContain("fill #0a7f3f");
  });
  it("says that a tick stands at the first line of words that turn over, and nothing of one in the middle of them", () => {
    const at = (y: number, rows = 2) => toLines(insideOf({ ...button, w: 300, h: 100, on: "#ffffff", tree: { box: [0, 0, 300, 100], z: 1, children: [{ box: [20, y, 12, 10], z: 2, picture: "icon", ink: "#333333", shape: [20, y, 12, 10] }, { box: [48, 20, 230, rows * 21], z: 2, text: { ...type, color: "#111111", runs: Array.from({ length: rows }, (_, i) => [48, 20 + i * 21, 228, 21, `line ${i}`, 2]) } }] } } as never)).find((l) => l.includes("icon"))!;
    expect(at(25.5)).toContain("12px × 10px · at the first line"); expect(at(36)).not.toContain("line"); expect(at(25.5, 1)).not.toContain("line"); const list = ["- part: 300px × 100px · row", "  - icon (check, light): 12px × 10px · #333333 · at the first line", "  - text (item): 15px/400 line 24px · #111111 · 2 lines"]; expect(fromLines(list).strange).toEqual([]); expect(linesOf(fromLines(list).root as never)).toEqual(list);
  });
  it("keeps a clear box on the same clear colour, which is seen, and leaves out a full one on its own colour, which is not", () => {
    const key = (fill: string) => toLines(insideOf({ ...button, w: 200, h: 32, tree: { box: [0, 0, 200, 32], z: 1, fill, children: [{ box: [40, 6, 20, 20], z: 2, fill, radius: 5, children: [text([48, 7, 4, 17], "/", { own: true })] }, text([70, 6, 100, 20], "to search", { own: true })] } } as never)).filter((l) => l.includes("- box")).length; expect([key("rgba(2, 32, 71, 0.05)"), key("#eeeeee")]).toEqual([1, 0]);
  });
  it("sets a face without serifs that is not on this machine in another without serifs, and a serif in a serif", () => { expect(sheetStack("Noto Sans KR, Georgia, serif")).toBe("'Noto Sans KR',Pretendard,sans-serif"); expect(sheetStack("anthropicSerif, serif")).toBe("'anthropicSerif',serif,Pretendard,sans-serif"); expect(sheetStack("-apple-system, Apple SD Gothic Neo, sans-serif")).toBe("-apple-system,'Apple SD Gothic Neo',sans-serif,Pretendard,sans-serif"); });
  it("rounds what a round box cuts off only where it reaches into a corner of that box", () => {
    const cut = (box: number[], radius: number | string = 16) => toLines(insideOf({ ...button, w: 400, h: 500, tree: { box: [0, 0, 400, 500], z: 1, fill: "#111111", radius: 16, children: [{ box, z: 2, picture: "photo", cut: { box: [0, 0, 400, 500], radius } }] } })).find((l) => l.includes("picture"))!;
    expect(cut([0, 272, 400, 228])).toContain("corner 0px 0px 16px 16px"); expect(cut([0, 0, 400, 200])).toContain("corner 16px 16px 0px 0px"); expect(cut([200, 0, 200, 500])).toContain("corner 0px 16px 16px 0px"); expect(cut([360, 0, 40, 40])).toContain("corner 0px 16px 0px 0px");
    // All over the box, a line's width inside it or past its edges: round all around, as before. In the middle of it: not at all.
    for (const box of [[0, 0, 400, 500], [1, 1, 398, 498], [-20, -20, 440, 540]]) expect(cut(box)).toContain("corner 16px"); expect(cut([0, 0, 400, 500])).not.toContain("0px 0px"); expect(cut([0, 100, 400, 200])).not.toContain("corner");
    // A box that is round above only leaves what stands at its foot square.
    expect(cut([0, 272, 400, 228], "16 16 0 0")).not.toContain("corner"); expect(cut([0, 0, 400, 200], "16 16 0 0")).toContain("corner 16px 16px 0px 0px");
  });
  it("gives the room of a row to the one thing whose words run as far as it goes, so that other words move nothing beside it", () => {
    const sign = (x: number, y: number, size = 24) => ({ box: [x, y, size, size], z: 4, picture: "icon", ink: "#333333", shape: [x + 10, y + 2, 4, 20] }), said = (box: number[], words: string[], more = {}) => ({ box, z: 3, text: { ...type, color: "#111111", runs: words.map((w, i) => [box[0], box[1] + i * 21, box[2] - 2, 21, w, 3]), ...more } });
    const of = (w: number, h: number, children: object[]) => toLines(insideOf({ ...button, w, h, on: "#ffffff", tree: { box: [0, 0, w, h], z: 1, fill: "#f3f3f3", children } }));
    // A card with a picture at the right: the dots stand at the end of the words' room, above the picture's edge less the padding.
    const card = of(900, 300, [said([40, 20, 60, 21], ["Service"]), sign(501, 20), said([40, 80, 475, 63], ["A title of the day", "on a second line", "and on a third one"]), { box: [555, 0, 345, 300], z: 2, picture: "photo" }]);
    expect(card[0]).toContain("gap 40px · row"); expect(card[0]).not.toContain("pushed apart"); expect(card[1]).toMatch(/^ {2}- column: full · gap/); expect(card[2]).toMatch(/^ {4}- row: full · pushed apart/);
    // A message between a sign and a button: the padding stays, and the text has the room.
    const note = (lines: string[], x = 42, w = 232) => of(320, 128, [sign(6, 18), said([x, 19, w, 21 * lines.length], lines), { box: [280, 16, 24, 24], z: 2, fill: "#dddddd", radius: 12 }]), toast = note(["A message that goes on", "over two lines"]);
    expect(toast[0]).toMatch(/ · pad 16px 16px 67px · gap \d+px · row/); expect(toast[0]).not.toContain("content in the middle"); expect(toast.find((l) => l.includes("text ("))).toMatch(/ · 2 lines · full$/); expect(toast.at(-1)).toContain("6px after the one before");
    const { root, strange } = fromLines(toast) as unknown as { root: never; strange: string[] }; expect(strange).toEqual([]); expect(linesOf(root)).toEqual(toast);
    // Drawn, it takes what the others leave, and its words turn over inside that.
    const html = (words: string) => drawing(toast.join("\n"), { brand: "x", part: "x", colors: {}, typography: {}, face: "sans-serif", ko: false, logo: {}, slots: {}, samples: { title: [{ ko: words, en: words }] } }, { icons: {}, stock: [] } as never)!.html; expect(html("Two words")).toMatch(/flex:1 1 0[^"]*padding-right:\d/); expect(html("Two words")).not.toContain("max-width"); expect(html("A message of ours that is long enough to fill both lines of it")).not.toContain("padding-right");
    // One line is as wide as its words; of two texts that turn over neither has the room alone; words that stand in the middle have none.
    expect(note(["One line"]).join("\n")).not.toContain("full"); const two = of(600, 60, [said([20, 9, 200, 42], ["Over two", "lines"]), said([240, 9, 200, 42], ["Over two", "as well"]), { box: [460, 0, 120, 60], z: 2, fill: "#dddddd" }]); expect(two.join("\n")).not.toContain("full");
  });
  it("keeps a label beside all the lines that belong to it, each at the edge it has on the page, however long the words of the day are", () => {
    const said = (box: number[], words: string[], ends = 30) => ({ box, z: 3, text: { ...type, color: "#333333", runs: words.map((w, i) => [box[0], box[1] + i * 22, box[2] - ends, 22, w, 3]) } }), group = (box: number[], children: object[]) => ({ box, z: 1, children });
    const of = (children: object[], h = 260) => toLines(insideOf({ ...button, w: 360, h, on: "#ffffff", tree: group([0, 0, 360, h], children) })), year = said([0, 0, 360, 40], ["2026"], 280), more = { box: [120, 220, 100, 40], z: 2, fill: "#eeeeee", radius: 20, children: [text([140, 230, 60, 20], "More", { own: true, color: "#333333" })] };
    // One month, three pieces of news on two lines each: one row, and the button under it stands for itself.
    const month = of([year, group([0, 60, 360, 200], [said([0, 60, 40, 22], ["May"], 8), group([50, 60, 310, 150], [0, 1, 2].map((i) => said([50, 60 + i * 53, 310, 44], ["News of the day that", "goes on"], 6))), more])]);
    expect(month.slice(1, 7)).toEqual([expect.stringContaining("text (number)"), "  - row: gap 10px", "    - box: 40px × 21px · top", expect.stringContaining("text (title)"), "    - column: gap 10px", expect.stringMatching(/^ {6}- 3 × text \(.+ · 2 lines$/)]); expect(month[7]).toContain("box: 100px × 40px");
    // Three months, one line each: every line begins behind the room of its month, also in the longest row.
    const row = (i: number, name: string, ends: number, news: number) => group([0, 60 + i * 40, 360, 22], [said([0, 60 + i * 40, 40, 22], [name], ends), said([50, 60 + i * 40, news, 22], ["News"], 0)]), year3 = of([year, row(0, "Dec", 8, 140), row(1, "November", 0, 210), row(2, "Oct", 9, 110)], 162);
    expect(year3.slice(2, 5)).toEqual([expect.stringMatching(/^ {2}- 3 × row: gap 10px/), "    - box: 40px × 21px", expect.stringContaining("text (title)")]); expect(year3.join("\n")).not.toContain("pushed apart");
    // A name at the left and its value at the edge are pushed apart, as before.
    const fact = (i: number, name: string, w: number) => group([0, i * 40, 360, 22], [said([0, i * 40, 100, 22], [name], 50), said([360 - w, i * 40, w, 22], ["Value"], 0)]); expect(of([fact(0, "Size", 90), fact(1, "Weight", 60), fact(2, "Colour", 120)], 102).join("\n")).toContain("3 × row: full · pushed apart");
  });
  it("names a published colour, and gives another one by its value", () => expect(toLines(insideOf(button), { color: (v: string) => (v === "#0a7f3f" ? "green" : undefined) })[0]).toContain("fill green"));
});

describe("a reading is refused", () => {
  it.each([
    ["for a pointer that leads nowhere", { colors: [{ at: "c9", name: "x", role: "accent", use: "" }] }, "c9 is not in look.md"],
    ["for a colour that was not read there", { colors: [{ at: "form:#123456", name: "x", role: "accent", use: "" }] }, "was not read there"],
    ["for a size that was not read there", { type: [{ at: "form:99/400/20", name: "x", use: "" }] }, "was not read there"],
    ["for a part that is not there", { parts: [{ ...reading.parts[0], at: "form/9" }] }, "is not a part"],
    ["for a mark that is not there", { parts: [{ ...reading.parts[1], marks: { 2: { own: true } } }] }, "there is no mark 2"],
    ["for a picture nobody made", { parts: [{ ...reading.parts[1], marks: { 1: { shows: "food from above" } } }] }, "does not say who made it"],
    ["for a word of the day", { parts: [{ ...reading.parts[1], words: { 1: "news" } }] }, "is a word of the day"],
    ["for a published pointer that was never read", { colors: [{ at: POINTER.replace("accent", "other"), name: "x", role: "accent", use: "" }] }, "is not in the published files"],
    ["for a published name that ends in no value", { colors: [{ at: POINTER.replace("accent", "lost"), name: "x", role: "accent", use: "" }] }, "which is not a value"],
    ["for a published value that holds only under a selector", { colors: [{ at: POINTER.replace("accent", "inset"), name: "x", role: "accent", use: "" }] }, "holds only under .card"],
    ["for a size that stands there in two faces", { type: [{ at: "form:20/700/30", name: "x", use: "" }] }, "in more than one face"],
    ["for a colour of an icon that is not in the reading", { parts: [{ ...reading.parts[1], marks: { 1: { icon: "bell", ink: "gold" } } }] }, "gold is not a colour of this reading"],
    ["for a control without a state that was read", { parts: [{ ...reading.parts[0], type: "button" }] }, "needs a state that was read"],
  ])("%s", (_, change, said) => expect(read(change).wrong.join("\n")).toContain(said));
  it("for a part that cannot be written as it was measured, with the reason; and what a list has no word for goes to the record", () => {
    const file = join(home, "sweep/form/sweep.json"), look = join(home, "read/look.json"), was = [file, look].map((f) => readFileSync(f, "utf8")), of = (part: object) => { const d = JSON.parse(was[0]); writeFileSync(file, JSON.stringify({ ...d, parts: [button, part] })); writeFileSync(look, JSON.stringify({ ...JSON.parse(was[1]), sweeps: { form: hashOf(file) } })); return read({ parts: [{ ...reading.parts[1], at: "form/2" }] }); };
    try {
      const whole = { box: [0, 0, 200, 260], z: 1 }, cone = of({ ...card, tree: { ...whole, children: [{ box: [-300, 0, 900, 260], z: 1, gradient: "conic-gradient(rgb(1, 2, 3), rgb(4, 5, 6))", cut: { box: [0, 0, 200, 260] } }, ...card.tree.children] } }); expect(cone.wrong.join()).toContain("news-card: it cannot be written so that what was measured comes out again, so leave it out: a gradient"); expect(() => prepare("karrot", cone)).not.toThrow(); expect(prepare("karrot", cone).problems.join()).toContain("leave it out: a gradient");
      const pale = of({ ...card, tree: { ...card.tree, children: [{ ...card.tree.children[0], opacity: 0.6 }, card.tree.children[1]] } }); expect(pale.wrong.join()).not.toContain("cannot be written"); expect(pale.unsaid.join()).toContain("news-card: a picture, 200 × 200px, stands at opacity 0.6"); expect(recordOf({ ...pale, wrong: [] }, { moved: [], ours: () => true, titles: [] } as never).proof).toContain("a list has no word for it: a picture, 200 × 200px, stands at opacity 0.6");
    } finally { writeFileSync(file, was[0]); writeFileSync(look, was[1]); }
  });
  it("for a face that no page had loaded, and for a name that says where a face is used", () => {
    const loads = (loaded: string[], change: object, family = type.family) => { const file = join(home, "sweep/form/sweep.json"), look = join(home, "read/look.json"), was = [file, look].map((f) => readFileSync(f, "utf8")); writeFileSync(file, JSON.stringify({ ...JSON.parse(was[0]), loaded, texts: JSON.parse(was[0]).texts.map((x: { family: string }) => (x.family === "Serif" ? x : { ...x, family })) })); const seen = JSON.parse(was[1]); writeFileSync(look, JSON.stringify({ ...seen, sweeps: { form: hashOf(file) }, steps: seen.steps.map((s: object) => ({ ...s, family })) })); try { return read(change); } finally { writeFileSync(file, was[0]); writeFileSync(look, was[1]); } }, faces = { sans: "t1" };
    expect(loads(["Pretendard 600"], { faces }).faces).toEqual([{ role: "sans", face: "Pretendard", from: expect.objectContaining({ kind: "screen", screen: "form" }) }]); expect(loads(["Other 400"], { faces }).wrong.join()).toContain("had loaded none of Pretendard, sans-serif; it had loaded Other"); expect(loads(["Pretendard 600"], { faces: { korean: "t1" } }).wrong.join()).toContain('"korean" is none of sans');
    // The first of the stack that was there, which is not always the first of the stack; and never the name a framework gives its own file.
    /* whether the machine that read the page had the first one nobody wrote down */ expect(loads(["Pretendard 400", "Pretendard 600"], { faces }, "Pretendard Variable, Pretendard, sans-serif").wrong.join()).toContain("Pretendard Variable stands first"); const MADE = "__pretendard_64e6b3, __pretendard_Fallback_64e6b3", own = loads(["__pretendard_64e6b3 600"], { faces }, MADE); expect(own.wrong.join()).toContain("a name a framework made up"); expect(own.type[0].family).toBeUndefined();
    // What follows the made-up names is written when it was loaded and they were not, and never because it is left over.
    for (const [had, face] of [[[], undefined], [["__pretendard_64e6b3 600", "Pretendard 600"], undefined], [["Pretendard 600"], "Pretendard, sans-serif"]] as const) expect(loads([...had], {}, `${MADE}, Pretendard, sans-serif`).type[0].family, had.join()).toBe(face);
    // It goes into the file as the face of that role, with the page as its evidence, and a second run changes nothing.
    const before = sourceOf("karrot"), c = { ...loads(["Pretendard 600"], { faces: { ...faces, body: "t1" } }), wrong: [] }, body = { ...c, faces: c.faces.filter((f) => f!.role === "body") }, taken = prepare("karrot", body, { before }); expect(taken.problems.filter((p: string) => !/states stand only/.test(p))).toEqual([]); expect(taken.made!.designMd).toMatch(/\nfonts:\n {2}roles:\n(?: {4}.*\n)* {4}body: Pretendard\n/);
    const claimsOf = (r: typeof taken) => JSON.parse(r.made!.sidecarJson).verification_v2.claims; expect(claimsOf(taken)["fonts.roles.body"]).toMatchObject({ method: "computed-style", captured: c.type[0].from.date }); const again = prepare("karrot", body, { before: fromText(taken.text!) }); expect(again.made!.designMd).toBe(taken.made!.designMd); expect(again.made!.sidecarJson).toBe(taken.made!.sidecarJson);
  });
  /** What is said of letters with this stack and weight in a sweep from before 3 January 2027, which has the faces of the page in one string each. */
  const before = (loaded: string[], stack: string, weight = 400, texts: object[] = []) => wornIn(stack, { loaded, texts }, { weight }) as { face?: string; at?: number; why?: string };
  it("takes no face for another whose name is like its own", () => {
    expect(before(["DIN 1451 400"], "DIN 1451").face).toBe("DIN 1451"); expect(before(["DIN 1451 400"], "DIN").why).toContain("had loaded none of DIN; it had loaded DIN 1451"); expect(before(["Pretendard Bold 700"], "Pretendard, sans-serif", 700).face).toBeUndefined();
    // "Made 95 900" is Made from 95 to 900 or a face called Made 95, and "Made bold 400" as open: what other texts ask for is no record of it.
    for (const said of ["Made 95 900", "Made bold 400", "Made 700 400"]) for (const stack of ["Made", said.replace(/ \S+$/, "")]) expect(before([said], stack, 400, [{ family: stack, weight: 400 }]).why, `${said}, ${stack}`).toContain("only one way to read it");
  });
  it("names a face from an old sweep only when these letters ask for it first and it was loaded for their weight", () => {
    // A page with "Local, Made" at 400 and 600 and Made at 400, for which Made came at both: its button at 400 is set in Local.
    const texts = [{ family: "Local, Made", weight: 400 }, { family: "Local, Made", weight: 600 }, { family: "Made", weight: 400 }]; for (const weight of [400, 600]) expect(before(["Made 400", "Made 600"], "Local, Made", weight, texts).why).toMatch(/^Local stands first .* sweep the page again$/);
    expect(before(["Made 400"], "Made, Local")).toEqual({ face: "Made", at: 0 }); expect(before(["Made 700"], "Made", 400).why).toContain("at 700 and not at 400"); expect(before(["Made normal"], "Made", 400).face).toBe("Made"); expect(before(["Made 400"], "system-ui, Made").face).toBeUndefined();
    /* nobody has a name on their machine that a framework makes up */ expect(before(["Made 400"], "__made_64e6b3, Made")).toEqual({ face: "Made", at: 1 });
  });
  it("names a face from a new sweep only when the browser says that these letters are in it, and in no other", () => {
    const now = (worn?: object[], stack = "Local, Made") => wornIn(stack, { faces: [{ family: "Made", weight: "400", files: [], inside: ["Made"] }] }, { worn, weight: 400 }) as { face?: string; at?: number; why?: string };
    expect(now([{ face: "Made", n: 5 }])).toEqual({ face: "Made", at: 1 }); expect(now([{ machine: "Local", n: 2 }]).why).toContain("2 in Local of the machine that read the page"); expect(now([{ face: "Made", n: 3 }, { machine: "Local", n: 2 }]).why).toContain("3 in Made, 2 in Local of the machine"); expect(now([{ unknown: "Inside", n: 4 }]).why).toContain("which no name of the stack stands for"); expect(now(undefined, "Made").why).toContain("the browser did not say"); expect(now([], "Made").face).toBeUndefined();
    // It reaches the steps and the controls of a reading: each has its own letters.
    const file = join(home, "sweep/form/sweep.json"), look = join(home, "read/look.json"), was = [file, look].map((f) => readFileSync(f, "utf8")), stack = "Local, __made_64e6b3, Made, sans-serif", of = (step: object[], control: object[]) => { const d = JSON.parse(was[0]), l = JSON.parse(was[1]), part = JSON.parse(JSON.stringify(button)); part.tree.children = part.tree.children.map((c: { text?: object }) => (c.text ? { ...c, text: { ...c.text, family: stack, worn: control } } : c)); writeFileSync(file, JSON.stringify({ ...d, loaded: undefined, faces: [{ family: "Made", weight: "400", files: [], inside: ["Made"] }], texts: d.texts.map((x: object) => ({ ...x, family: stack, worn: step })), parts: [part, ...d.parts.slice(1)] })); writeFileSync(look, JSON.stringify({ ...l, sweeps: { form: hashOf(file) }, steps: l.steps.map((s: object) => ({ ...s, family: stack })) })); try { const c = read({ faces: { sans: "t1" }, parts: [{ ...reading.parts[0], type: "button" }] }); return [c.type[0].family, c.faces[0]?.face, c.parts[0].recipe?.values?.font ?? c.parts[0].recipe?.font]; } finally { writeFileSync(file, was[0]); writeFileSync(look, was[1]); } };
    const [family, sans, font] = of([{ face: "Made", n: 9 }], [{ face: "Made", n: 4 }]); expect([family, sans]).toEqual(["Made, sans-serif", "Made"]); expect(font).toMatch(/ \/ Made$/); const other = of([{ machine: "Local", n: 9 }], [{ machine: "Local", n: 4 }]); expect(other.slice(0, 2)).toEqual([undefined, undefined]); expect(other[2]).not.toContain("Made"); expect(other[2]).not.toContain("Local");
  });
  it("takes the face of letters from a page that was asked for it later, and none when it has other letters by then", async () => {
    const plan = JSON.parse(readFileSync(join(home, "plan.sweep.json"), "utf8")), [surface] = plan.surfaces, d = JSON.parse(readFileSync(join(home, "sweep/form/sweep.json"), "utf8")), text = button.tree.children.find((c: { text?: object }) => c.text)!.text as unknown as Record<string, unknown> & { runs: [number, number, number, number, string][] }, LOOK = ["family", "size", "weight", "line", "track"], type = (x: Record<string, unknown>) => Object.fromEntries(LOOK.map((k) => [k, x[k]])), t1 = JSON.parse(readFileSync(join(home, "read/look.json"), "utf8")).steps[0], words = text.runs.map((r) => r[4]).join(" ");
    const face = String(text.family).split(",")[0].trim(), local = { machine: "A font of this machine", n: 2 }, said = (step: object[], control: object[], as = words) => ({ url: "https://made-up.example/", read: "2027-01-03T03:00:00.000Z", faces: [{ family: face, weight: "100 900", files: ["https://made-up.example/f/1.woff2?v=3", "https://made-up.example/f/2.woff2"], inside: [face] }], letters: [{ ...type(t1), n: 3, worn: step }, { words: as, ...type(text), n: 1, worn: control }] });
    const after = async (answer: object) => { rmSync(join(home, "worn"), { recursive: true, force: true }); const { code } = await ask(null as never, home, plan, surface, async () => answer as never); return { code, c: read({ faces: { sans: "t1" }, parts: [{ ...reading.parts[0], type: "button" }] }) }; }, kept = [join(home, "sweep/form/tried.json")];
    try {
      const good = await after(said([{ face, n: 30 }], [{ face, n: 7 }])); expect(good.code).toBe(0); expect(good.c.faces).toMatchObject([{ role: "sans", face, asked: { n: 3, of: [{ face, n: 30 }] } }]); expect(good.c.parts[0].recipe.font).toBe(`${text.size}px / ${text.weight} / ${face}`); expect(good.c.parts[0].asked).toMatchObject({ words, of: [{ face, n: 7 }] });
      const mixed = (await after(said([{ face, n: 30 }, local], [local]))).c; expect(mixed.faces).toEqual([]); expect(mixed.wrong.join()).toContain("2 in A font of this machine of the machine that read the page"); expect(mixed.parts[0].recipe.font).toBe(`${text.size}px / ${text.weight}`);
      const other = (await after(said([{ face, n: 30 }], [{ face, n: 7 }], "Another label"))).c; expect(other.parts[0].recipe.font).toBe(`${text.size}px / ${text.weight}`); expect(other.parts[0].asked.why).toContain("no such letters were on the page when it was asked again on 2027-01-03");
      // One visit a page: asked once, it is not opened again. One that failed says nothing, and one that refuses stops the work.
      let opened = 0; const open = (answer: object) => ask(null as never, home, plan, surface, async () => { opened++; return answer as never; }); expect((await open({})).line).toContain("was asked already"); expect(opened).toBe(0); rmSync(join(home, "worn"), { recursive: true });
      expect((await ask(null as never, home, plan, surface, async () => { throw new Error("too late"); })).code).toBe(1); expect(existsSync(join(home, "worn"))).toBe(false); expect((await open({ refused: "a reason" })).code).toBe(3); expect(opened).toBe(1); expect(() => read({})).toThrow("a reason"); expect((await open({})).code).toBe(3); expect(opened).toBe(1); expect(d.asked).toBe(surface.url);
    } finally { rmSync(join(home, "worn"), { recursive: true, force: true }); for (const f of kept) rmSync(f, { force: true }); }
  });
  it("lets such an answer touch nothing of a file but the face, and says in the record what it was", () => {
    const asked = (of: object[], words?: string) => ({ of, n: 3, url: "https://made-up.example/", viewport: "phone", read: "2027-01-03T03:00:00.000Z", words, type: { size: 15, weight: 700 }, faces: [{ family: "Made", weight: "100 900", files: ["https://made-up.example/f/1.woff2?v=3", "https://made-up.example/f/2.woff2"] }] }), at = (fonts: Record<string, string>, sans = "Made") => ({ fm: { tokens: { typography: { family: { sans } }, components: Object.fromEntries(Object.entries(fonts).map(([k, font]) => [k, { type: "button", font, height: "40px" }])) } }, body: "" });
    const c = { wrong: [], read: "2027-01-02", faces: [{ role: "sans", face: "Made", asked: asked([{ face: "Made", n: 30 }]) }], parts: [{ name: "in-it", recipe: { font: "15px / 700 / Made" }, asked: asked([{ face: "Made", n: 4 }], "Go") }, { name: "not-in-it", recipe: { font: "15px / 700" }, asked: asked([{ machine: "Local", n: 8 }, { face: "Made", n: 1 }], "시작") }, { name: "not-asked", recipe: { font: "15px / 700" } }] };
    const before = at({ "in-it": "15px / 700 / Made", "not-in-it": "15px / 700 / Made", "not-asked": "15px / 700 / Made" }), done = settle(before as never, c as never); expect(done.problems).toEqual([]); expect(done.fm.tokens).toEqual(at({ "in-it": "15px / 700 / Made", "not-in-it": "15px / 700", "not-asked": "15px / 700 / Made" }).fm.tokens); expect(done.gone).toEqual(["typography: 15px / 700 / Made"]);
    expect(done.lines).toEqual(["- `fonts.roles.sans`: Made stays. 3 texts, 15px / 700, on https://made-up.example/ (phone): 30 of 30 glyphs in Made, registered at 100 to 900, from 2 files under https://made-up.example/f/.", '- `components.in-it.typography`: Made stays. "Go", 15px / 700, on https://made-up.example/ (phone): 4 of 4 glyphs in Made, registered at 100 to 900, from 2 files under https://made-up.example/f/.', '- `components.not-in-it.typography`: Made is taken out of `15px / 700 / Made` (2027-01-02). "시작", 15px / 700, on https://made-up.example/ (phone): 8 of 9 glyphs in Local, which is installed on the machine that read the page; 1 of 9 glyphs in Made.']);
    for (const [fonts, sans, why] of [[{ "in-it": "15px / 700 / Made", "not-in-it": "16px / 700 / Made" }, "Made", "more than the face is another"], [{ "in-it": "15px / 700 / Made" }, "Made", "there is no components.not-in-it.typography"], [{ "in-it": "15px / 700 / Made", "not-in-it": "15px / 700 / Made" }, "Other", "fonts.roles.sans is Other in the file"]] as const) expect(settle(at({ ...fonts }, sans) as never, c as never).problems.join(), why).toContain(why);
    const old = "# Record\n\n## Proof — 2027-01-02, whole screens\n\nA line.\n", once = withFaces(old, done.lines, "2027-01-03", "2027-01-02"); expect(once.startsWith(old)).toBe(true); expect(withFaces(once, done.lines, "2027-01-03", "2027-01-02")).toBe(once); expect(withFaces(`${once}\n## After\n\nAnother.\n`, done.lines.slice(0, 1), "2027-01-03", "2027-01-02")).toMatch(/A line\.\n\n## Faces, [^]*stays\. 3 texts[^]*\n\n## After\n\nAnother\.\n$/);
  });
  it("draws a face heavier than it is registered only when the company registers the same file so on another page", () => {
    const at = (id: string) => join(home, `sweep/${id}/sweep.json`), look = join(home, "read/look.json"), plan = join(home, "plan.sweep.json"), was = [at("form"), look, plan].map((f) => readFileSync(f, "utf8")), face = (weight: string, file: string | null, family = "Made Gothic Bold") => ({ family, weight, files: file ? [`https://made-up.example/${file}`] : [], inside: [] });
    const of = (here: object[], there: object[], on = "portal") => {
      const d = JSON.parse(was[0]), p = JSON.parse(was[2]), url = "https://made-up.example/portal"; mkdirSync(join(home, "sweep/portal"), { recursive: true }); writeFileSync(at("form"), JSON.stringify({ ...d, faces: here })); writeFileSync(at("portal"), JSON.stringify({ ...d, asked: url, url, faces: there })); writeFileSync(plan, JSON.stringify({ ...p, surfaces: [...p.surfaces, { ...p.surfaces[0], id: "portal", url }] }));
      const { screens } = screensOf(home); writeFileSync(look, JSON.stringify({ ...JSON.parse(was[1]), sweeps: Object.fromEntries(screens.map((s: { id: string; hash: string }) => [s.id, s.hash])), pages: pagesOf(screens) })); return read({ cuts: { "Made Gothic Bold": on } });
    };
    try {
      const good = of([face("400", "b.woff2?v=1")], [face("700", "b.woff2?v=1")]); expect(good.wrong.filter((w: string) => /cuts/.test(w))).toEqual([]); expect(good.cuts).toEqual([expect.objectContaining({ family: "Made Gothic Bold", weight: 700 })]); expect(koreanOf(good).words).toMatchObject({ weights: { "Made Gothic Bold": 700 } });
      for (const [here, there, on, why] of [[[face("400", "r.woff2")], [face("700", "b.woff2")], "portal", "from the files that the page with 400 has"], [[face("400", "font?id=1")], [face("700", "font?id=2")], "portal", "from the files that"], [[face("400", null)], [face("700", null)], "portal", "did not write them down"], [[], [face("700", "b.woff2")], "portal", "no other page of this reading registers it at 400"],
        [[face("400", "b.woff2")], [face("700", "b.woff2", "Made Gothic OTF Bold")], "portal", "exactly that name"], [[face("400", "b.woff2")], [face("400", "b.woff2"), face("700", "b.woff2")], "portal", "at one weight"], [[face("400", "b.woff2")], [face("700", "b.woff2")], "other", "no page of this reading"]] as const) { const c = of([...here], [...there], on); expect(c.cuts, why).toEqual([]); expect(c.wrong.join()).toContain(why); }
    } finally { writeFileSync(at("form"), was[0]); writeFileSync(look, was[1]); writeFileSync(plan, was[2]); rmSync(join(home, "sweep/portal"), { recursive: true, force: true }); }
  });
  it("gives a colour that has a name in the file already another one only when the reading says why", () => {
    const green = reading.colors[0], had = { colors: { "sign-in-with": "#0a7f3f" } }, of = (more: object) => { read({ colors: [{ ...green, ...more }] }); return compile(home, had); };
    expect(of({}).wrong.join()).toContain("#0a7f3f is already called sign-in-with, not made-up-green"); const c = of({ beside: "the older name is that of another's sign" }); expect(c.wrong).toEqual([]); expect(c.parts[0].lines[0]).toContain("fill made-up-green");
    // A name that has another value there is still refused.
    read({ colors: [{ ...green, beside: "why" }] }); expect(compile(home, { colors: { "made-up-green": "#123456" } }).wrong.join()).toContain("made-up-green is already #123456, not #0a7f3f");
    // In the file both stand, each with its own claim, and a second run finds them so.
    const before = sourceOf("karrot"), v2 = before.fm.verification_v2; before.fm.tokens.colors["sign-in-with"] = "#0a7f3f"; v2.claims["tokens.colors.sign-in-with"] = { surface_id: v2.surfaces[0].id, source_id: v2.sources[0].id, method: "computed-style", captured: v2.sources[0].captured };
    const first = prepare("karrot", c, { before }), second = prepare("karrot", c, { before: fromText(first.text!) }); expect(first.text).toMatch(/sign-in-with: '#0a7f3f'[^]*made-up-green: '#0a7f3f'/); expect(JSON.parse(first.made!.sidecarJson).verification_v2.claims["colors.made-up-green"]).toMatchObject({ captured: "2026-12-30" }); expect(second.made!.sidecarJson).toBe(first.made!.sidecarJson);
  });
  it("gives a name of the file to the value that is the page's own now, and keeps the old value under a name of its own, with the day and the place it was read", () => {
    const green = { ...reading.colors[0], name: "canvas" }, had = { colors: { canvas: "#123456", other: "#654321" } }, of = (renames?: object[]) => { read({ colors: [green], ...(renames ? { renames } : {}) }); return compile(home, had); };
    expect(of().wrong.join()).toContain("canvas is already #123456"); expect(of([{ from: "canvas", to: "older-canvas" }]).wrong.join()).toContain("needs the reason"); expect(of([{ from: "nothing", to: "older", why: "x" }]).wrong.join()).toContain("there is no colour nothing");
    const why = "The page stands on another colour now.", c = of([{ from: "canvas", to: "older-canvas", why }]); expect(c.wrong).toEqual([]); expect(c.parts[0].lines[0]).toContain("fill canvas");
    const before = sourceOf("karrot"), v2 = before.fm.verification_v2, old = { surface_id: v2.surfaces[0].id, source_id: v2.sources[0].id, method: "live-inspect", captured: v2.sources[0].captured }; before.fm.tokens.colors.canvas = "#123456"; v2.claims["tokens.colors.canvas"] = old;
    const first = prepare("karrot", c, { before }), claims = JSON.parse(first.made!.sidecarJson).verification_v2.claims; expect(first.problems.filter((p: string) => !/states stand only|nobody named it/.test(p))).toEqual([]); expect(first.text).toMatch(/older-canvas: '#123456'/); expect(first.text).toMatch(/\n {4}canvas: '#0a7f3f'/); expect(claims["colors.older-canvas"]).toEqual(old); expect(claims["colors.canvas"]).toMatchObject({ captured: "2026-12-30" });
    expect(recordOf(c, first as never).moved).toContain(`- canvas: #123456 (${old.captured}, ${v2.sources[0].url})\n\n${why}`);
    const second = prepare("karrot", c, { before: fromText(first.text!) }); expect(second.made!.sidecarJson).toBe(first.made!.sidecarJson); expect(second.moved).toEqual([]);
  });
  it("for a number in a sample, but not where the place holds a value", () => {
    const of = (ko: string, sample: string) => read({ parts: [{ ...reading.parts[1], words: { 1: { en: "headline", ko } }, samples: { headline: [{ en: sample, ko: sample }] } }] }).wrong.join(); expect(of("제목", "3 stories")).toContain("has a number in its sample"); expect(of("10GB", "3GB")).toBe(""); expect(of("10GB", "Today's news")).toContain("the page's own words");
  });
  it("for another sweep than the one it was made from", () => {
    const look = join(home, "read/look.json"), old = readFileSync(look, "utf8"); expect(read().wrong).toEqual([]);
    writeFileSync(look, old.replace(/"form":"[0-9a-f]+"/, '"form":"0000"')); expect(compile(home).wrong.join()).toContain("swept again"); writeFileSync(look, old);
  });
});

describe("a control among the tokens", () => {
  const sweep = () => join(home, "sweep/form/sweep.json"), look = () => join(home, "read/look.json"), on = (what: string, to: string, from = "none") => ({ on: "itself", what, from, to });
  /** The made-up page once more, its button pressed and reached with the keyboard. */
  const pressed = ({ others, ...states }: { others?: object[]; [state: string]: unknown }, more: object = {}, parts: object[] = [button, card]) => {
    const was = [sweep(), look()].map((f) => readFileSync(f, "utf8")); writeFileSync(sweep(), JSON.stringify({ ...JSON.parse(was[0]), parts, states: { button: { words: "Sign in", w: 350, h: 48, hover: [], pressed: [], focus: [], ...states }, ...(others ? { more: others } : {}) } })); writeFileSync(look(), JSON.stringify({ ...JSON.parse(was[1]), sweeps: { form: hashOf(sweep()) } }));
    try { return read({ colors: [...reading.colors, { at: POINTER, name: "made-up-orange", role: "accent", use: { en: "the accent", ko: "강조" } }], parts: [{ ...reading.parts[0], type: "button", ...more }] }); } finally { writeFileSync(sweep(), was[0]); writeFileSync(look(), was[1]); }
  };
  const shrinks = { pressed: [on("transform", "matrix(0.97, 0, 0, 0.97, 0, 0)")] }, ring = (style: string, colour = "rgba(0, 73, 162, 0.28)") => ({ focus: [on("outline-style", style), on("outline-color", colour, "rgb(255, 255, 255)"), on("outline-offset", "3px", "0px")] });
  it("says how far it shrinks and which ring the company drew, beside the colours that change", () => {
    const one = pressed({ ...shrinks, ...ring("solid") }); expect(one.wrong).toEqual([]); expect(one.parts[0].recipe).toMatchObject({ bg: "#0a7f3f", pressed: "scale 0.97", focus: "outline solid rgba(0, 73, 162, 0.28), offset 3px" });
    expect(pressed({ pressed: [on("background-color", "rgb(0, 0, 0)"), ...shrinks.pressed] }).parts[0].recipe.pressed).toBe("bg #000000, scale 0.97");
  });
  it("says how far it goes down when pressed, with the strip it stands on at rest, and what a filter does", () => {
    const strip = "rgb(88, 167, 0) 0px 4px 0px 0px", down = on("transform", "matrix(1, 0, 0, 1, 0, 4)"), face = { ...button, h: 50, tree: { box: [0, 0, 350, 50], z: 1, children: [{ ...button.tree, box: [0, 0, 350, 46], z: 1, shadow: strip }] }, nodes: [7] };
    const c = pressed({ h: 50, nodes: [7], face: "before", hover: [on("filter", "brightness(1.1)")], pressed: [down, { on: "before", what: "box-shadow", from: strip, to: "none" }] }, {}, [face, card]); expect(c.wrong).toEqual([]);
    expect(c.parts[0].recipe).toMatchObject({ bg: "#0a7f3f", height: "46px", shadow: "#58a700 0px 4px 0px 0px", pressed: "shadow none, translateY(4px)" }); expect(c.parts[0].recipe.hover).toBeUndefined(); // a page of a phone has none
    // One that stands in its place by a move of its own goes only as far as the two differ.
    expect(pressed({ pressed: [on("transform", "matrix(1, 0, 0, 1, -60, 2)", "matrix(1, 0, 0, 1, -60, 0)")] }).parts[0].recipe.pressed).toBe("translateY(2px)");
    expect(stateWords([down, { on: "before", what: "box-shadow", from: strip, to: "none" }, { on: "before", what: "background-color", from: "rgb(0, 0, 0)", to: "rgb(255, 255, 255)" }], undefined, "before")).toBe("moves 4px down, shadow none, fill #ffffff");
  });
  it("has the states of another button the plan asked for, where it is that one", () => {
    const other = { words: "Sign in", w: 350, h: 48, nodes: [33], hover: [], focus: [], pressed: [on("background-color", "rgb(1, 2, 3)")] }, of = (nodes: number[]) => pressed({ ...shrinks, nodes: [11], others: [other] }, {}, [{ ...button, nodes }, card]).parts[0].recipe.pressed; expect(of([11])).toBe("scale 0.97"); expect(of([33])).toBe("bg #010203");
    const said = pressed({ ...shrinks, nodes: [11], others: [{ ...other, words: "Join" }] }, {}, [{ ...button, nodes: [11] }, card]); expect(said.wrong).toEqual([]);
  });
  it("does not take the browser's own ring, one without a colour, or a turn for a state of theirs", () => {
    for (const states of [ring("auto"), ring("solid", "rgba(0, 0, 0, 0)"), { pressed: [on("transform", "matrix(0, 1, -1, 0, 0, 0)")] }, { pressed: [on("transform", "matrix(1, 0, 0, 1, 0, 0)")] }]) expect(pressed(states).wrong.join()).toContain("needs a state that was read");
  });
  it("takes the place of one from another reading only when the reading says so, and then whole", () => {
    const before = sourceOf("karrot").fm, name = Object.keys(before.tokens.components).find((k) => before.verification_v2.claims[`tokens.components.${k}.type`]?.method === "computed-style" && before.tokens.components[k].type === "button")!, old = before.tokens.components[name], of = (replaces?: boolean) => prepare("karrot", { ...pressed(shrinks, { name, replaces }), wrong: [] });
    expect(of().problems.join()).toContain(`${name} is in the file already, from another reading`);
    const { problems, made, moved } = of(true), side = JSON.parse(made!.sidecarJson).verification_v2, claims = Object.entries(side.claims as Record<string, { surface_id: string }>).filter(([k]) => k.startsWith(`components.${name}.`)); expect(problems.filter((p: string) => !/states stand only/.test(p))).toEqual([]);
    const now = /^---\n([\s\S]*?)\n---\n/.exec(made!.designMd)![1].split(new RegExp(`^  ${name}:\\n`, "m"))[1].split(/^ {0,2}\S/m)[0]; expect(now).toContain("backgroundColor: '#0a7f3f'"); expect(now).toContain("pressed: scale 0.97"); expect(now.match(/^ {4}\w+/gm)!.map((k) => k.trim()).sort()).toEqual(["backgroundColor", "height", "pressed", "rounded", "size", "textColor", "type", "typography", "use"]);
    expect(claims.length).toBeGreaterThan(5); for (const [, claim] of claims) expect(side.surfaces.find((s: { id: string }) => s.id === claim.surface_id).url).toBe("https://made-up.example/form");
    const kept = moved!.find((m: { what: string }) => m.what === `\`${name}\`, as it was read before`)!; for (const [k, v] of Object.entries(old)) expect(kept.text).toContain(`- ${k}: ${v}`);
  });
  /** A white button with the words and the size of the green one, further down. */
  const white = { ...button, id: 3, y: 380, tree: { ...button.tree, fill: "#ffffff", line: "1px solid #242428", children: [text([155, 13.5, 40, 21], "Sign in", { own: true, color: "#242428" })] } }, states = { ...shrinks, ...ring("solid") };
  const recipeAt = (at: string, parts: object[], nodes?: number[]) => { const c = pressed({ ...states, ...(nodes ? { nodes } : {}) }, { at }, parts); return { wrong: c.wrong.join(), pressed: c.parts[0].recipe.pressed, focus: c.parts[0].recipe.focus }; }, its = { wrong: "", pressed: "scale 0.97", focus: "outline solid rgba(0, 73, 162, 0.28), offset 3px" };
  it("has its states from the very one they were read on, not from another with its words and its size", () => {
    const parts = [{ ...button, nodes: [11, 15] }, card, { ...white, nodes: [33] }]; expect(recipeAt("form/1", parts, [11, 10, 9])).toEqual(its); // The states may have been read on a like one, or on the button in the box that was cut out.
    expect(recipeAt("form/1", parts, [15, 10])).toEqual(its); const other = recipeAt("form/3", parts, [11, 10, 9]); expect(other).toMatchObject({ pressed: undefined, focus: undefined }); expect(other.wrong).toContain("needs a state that was read");
  });
  it("has none from an earlier sweep that does not say which of two unlike ones was read", () => {
    for (const at of ["form/1", "form/3"]) { const c = recipeAt(at, [button, card, white]); expect(c).toMatchObject({ pressed: undefined, focus: undefined }); expect(c.wrong).toContain("2 controls that look unlike"); }
    // Inside another part the white one is as much in question; the same control seen twice is not, nor one on two lines.
    const holding = (one: typeof button | typeof white) => ({ ...card, tree: { ...card.tree, children: [{ ...one.tree, box: [0, 200, 350, 48] }] } }); expect(recipeAt("form/1", [button, holding(white)]).wrong).toContain("2 controls that look unlike"); expect(recipeAt("form/1", [button, holding(button), { ...button, id: 4, y: 900 }])).toEqual(its);
    const label = button.tree.children[0], lines = { ...button, tree: { ...button.tree, children: [{ ...label, box: [155, 3, 40, 42], text: { ...label.text, runs: [[155, 3, 40, 21, "Sign", 3], [155, 24, 40, 21, "in", 3]] } }] } }; expect(recipeAt("form/1", [lines, card])).toEqual(its); expect(recipeAt("form/1", [lines, card, white]).wrong).toContain("2 controls that look unlike");
  });
  it("leaves nothing of an earlier reading beside it when it takes its place, and the record says what went and where it was read", () => {
    const name = "made-up-main", c = { ...pressed(shrinks, { name, replaces: true }), wrong: [] }, here = { url: "https://made-up.example/form", day: c.parts[0].from.date }, there = { url: "https://made-up.example/us", day: "2026-09-29" }, /* another place of this same reading */ file = { url: c.colors.at(-1)!.from.url, day: c.colors.at(-1)!.from.date };
    const before = sourceOf("karrot"), v2 = before.fm.verification_v2, put = (k: string, value: string, { url, day }: typeof here, method: string, selector?: string) => {
      const id = `was-${url.length}-${day}`; if (!v2.sources.some((s: { id: string }) => s.id === id)) { v2.surfaces.push({ id, kind: "product-surface", url, inspected: day }); v2.sources.push({ id, kind: "product-surface", url, captured: day }); } (before.fm.tokens.components[name] ??= {})[k] = value; v2.claims[`tokens.components.${name}.${k}`] = { surface_id: id, source_id: id, method, captured: day, ...(selector ? { selector } : {}) };
    };
    // Its kind was written from this very page, so the control is ours already; two of its states were not read here.
    put("type", "button", here, "editorial"); put("bg", "#0a7f3f", here, "computed-style"); put("hover", "opacity 0.85", there, "computed-style", "a.start at :hover"); put("focus", "outline 3px #ffffff", file, "computed-style");
    const first = prepare("karrot", c, { before }), fine = (problems: string[]) => problems.filter((p) => !/states stand only/.test(p)); expect(fine(first.problems)).toEqual([]);
    const fields = (text: string) => text.split(new RegExp(`^ +${name}:\\n`, "m"))[1].split(/^ {0,4}\S/m)[0]; expect(fields(first.text!)).toContain("pressed: scale 0.97"); expect(fields(first.text!)).not.toMatch(/hover|focus/);
    const side = JSON.parse(first.made!.sidecarJson).verification_v2; for (const k of ["hover", "focus"]) expect(side.claims[`components.${name}.${k}`]).toBeUndefined(); for (const list of ["surfaces", "sources"]) expect(side[list].map((x: { url: string }) => x.url)).not.toContain(there.url);
    const { moved } = recordOf(c, first as never); expect(moved).toContain(`### From: \`${name}\`, as it was read before`); expect(moved).toContain("- hover: opacity 0.85 (2026-09-29, https://made-up.example/us, `a.start at :hover`)"); expect(moved).toContain(`- focus: outline 3px #ffffff (${file.day}, ${file.url})`); expect(moved).not.toContain("- bg:");
    // The same reading once more has nothing left to take out.
    const second = prepare("karrot", c, { before: fromText(first.text!), record: [readFileSync(join(process.cwd(), "references/karrot/.verification.md"), "utf8"), recordOf(c, first as never).proof, moved].join("\n") }); expect(fine(second.problems)).toEqual([]); expect(second.moved!.filter((m: { what: string }) => m.what.includes(name))).toEqual([]); expect(fields(second.text!)).toBe(fields(first.text!));
  });
  it("leaves the record as it is, to the letter, when nothing is new: a sentence with new words keeps its place as well", () => {
    // A step from an earlier reading of another page, whose sentence this one writes anew. It stands in front of everything else.
    const before = sourceOf("karrot"), { tokens, verification_v2: v2 } = before.fm, [surface] = v2.surfaces, [source] = v2.sources, fields = { size: 16, weight: 600, lineHeight: "21px", use: "Old words." }, name = "made-up-button"; tokens.typography[name] = { ...fields };
    v2.claims = { ...Object.fromEntries(Object.keys(fields).map((k) => [`tokens.typography.${name}.${k}`, { captured: source.captured, surface_id: surface.id, source_id: source.id, method: "computed-style" }])), ...v2.claims };
    const c = { ...read({ moves: [{ at: `typography.${name}.use`, on: "form", put: "New words." }] }), wrong: [] }, first = prepare("karrot", c, { before }), second = prepare("karrot", c, { before: fromText(first.text!) }), claimsOf = (r: typeof first) => JSON.parse(r.made!.sidecarJson).verification_v2.claims;
    expect(Object.keys(claimsOf(first)).slice(0, 4)).toEqual(["fontSize", "fontWeight", "lineHeight", "use"].map((k) => `typography.${name}.${k}`)); expect(claimsOf(first)[`typography.${name}.use`].method).toBe("editorial"); expect(second.made!.sidecarJson).toBe(first.made!.sidecarJson); expect(second.made!.designMd).toBe(first.made!.designMd);
  });
  it("states a contrast that is too low as the last thing of the file, also in one that has no such section yet", () => {
    const pale = { ...button, tree: { ...button.tree, fill: "#58cc02" } }, c = { ...pressed(shrinks, { name: "made-up-pale" }, [pale, card]), wrong: [] }, whole = sourceOf("karrot"), cut = whole.body.indexOf("\n## Governance\n"); expect(cut).toBeGreaterThan(0);
    for (const body of [whole.body.slice(0, cut), `${whole.body.slice(0, cut)}\n## Governance\n\nWords of its own.\n`, whole.body]) { const { text, problems } = prepare("karrot", c, { before: { ...whole, body } }); expect(problems.filter((p: string) => /made-up-pale|no ### Known Gaps/.test(p))).toEqual([]); const last = text!.slice(text!.lastIndexOf("\n## ")); expect(last).toMatch(/^\n## Governance\n/); expect(last.slice(last.lastIndexOf("\n### "))).toMatch(/^\n### Known Gaps\n[^]*`made-up-pale`/); expect(text!.match(/^### Known Gaps$/gm)).toHaveLength(1); }
  });
  it("is the only kind of part that can", () => expect(read({ parts: [{ ...reading.parts[0], replaces: true }] }).wrong.join()).toContain("only a control"));
});

describe("a value the company publishes", () => {
  it("keeps the file, the version and the day it was read", () => {
    const { wrong, colors, controls } = read({ colors: [{ at: POINTER, name: "made-up-orange", role: "accent", use: "the accent" }], controls: [{ name: "made-up-button", type: "button", use: "The button.", at: { height: published[0].parts[0].at } }] });
    expect(wrong).toEqual([]); expect(colors[0]).toMatchObject({ value: "#ff6600", from: { kind: "published", version: "1.2.3", url: "https://cdn.jsdelivr.net/npm/@made-up/css@1.2.3/vars.css", pointer: POINTER } }); expect(controls[0].values.height).toBe("52px");
  });
  it("goes into the file with that pointer as its evidence, and changes nothing nobody named", () => {
    const c = read({ colors: [{ at: POINTER, name: "made-up-orange", role: "accent", use: { en: "the accent", ko: "강조" } }] }), { problems, made } = prepare("karrot", { ...c, wrong: [] });
    expect(problems.filter((p: string) => !/states stand only/.test(p))).toEqual([]); const side = JSON.parse(made!.sidecarJson).verification_v2, claim = side.claims["colors.made-up-orange"];
    expect(claim).toMatchObject({ method: "official-doc", selector: POINTER }); expect(side.sources.find((s: { id: string }) => s.id === claim.source_id)).toMatchObject({ kind: "official-doc", url: "https://cdn.jsdelivr.net/npm/@made-up/css@1.2.3/vars.css" });
  });
  it("takes the last sentence off a line, though what is left stands in the old one", () => {
    const line = sourceOf("karrot").body.split("\n").find((l: string) => l.startsWith("What Karrot refuses:"))!, put = line.slice(0, line.lastIndexOf(". ") + 1), { problems, made, moved } = prepare("karrot", { ...read({ moves: [{ at: "What Karrot refuses:", put }] }), wrong: [] });
    expect(problems.filter((p: string) => !/states stand only/.test(p))).toEqual([]); expect(made!.designMd.split("\n")).toContain(put); expect(made!.designMd).not.toContain(line); expect(moved!.map((m: { text: string }) => m.text)).toContain(line);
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

describe("a page is photographed where it was read", () => {
  /** A page of coloured bands, 50px each, that scrolls smoothly unless it is told to go at once; `stuck` never leaves the top, `shrinks` loses its foot when it is scrolled. */
  const TALL = 700, FOLD = 200, WIDE = 10, band = (y: number) => 10 + Math.floor(y / 50) * 15;
  const photograph = (kind = "") => {
    let y = 0, tall = TALL; vi.stubGlobal("scrollTo", (to: { top: number; behavior?: string } | number, down?: number) => { const top = typeof to === "number" ? down! : to.top; if (kind === "shrinks" && top > 0) tall = 500; vi.stubGlobal("document", { documentElement: { scrollHeight: tall } }); if (kind !== "stuck" && typeof to === "object" && to.behavior === "instant") y = Math.min(top, tall - FOLD); vi.stubGlobal("scrollY", y); });
    vi.stubGlobal("scrollY", 0); vi.stubGlobal("innerHeight", FOLD); vi.stubGlobal("document", { documentElement: { scrollHeight: tall } });
    const /* the page is scrolled beside its own scripts */ session = { send: async (what: string, { expression = "" }: { expression?: string } = {}) => (what === "Runtime.evaluate" ? { result: { value: await (0, eval)(expression) } } : { frameTree: { frame: { id: "" } }, executionContextId: 1 }) };
    const page = { context: () => ({ newCDPSession: async () => session }), evaluate: async (does: (v?: unknown) => unknown, given?: unknown) => does(given), waitForTimeout: async () => {}, screenshot: async () => { const rows = Buffer.alloc(WIDE * 2 * FOLD * 2 * 3); for (let r = 0; r < FOLD * 2; r++) rows.fill(band(y + r / 2), r * WIDE * 6, (r + 1) * WIDE * 6); return sharp(rows, { raw: { width: WIDE * 2, height: FOLD * 2, channels: 3 } }).png().toBuffer(); } };
    return picture(page, WIDE, TALL, FOLD).finally(() => vi.unstubAllGlobals());
  };
  it("whole, with every height in its place, also when it scrolls smoothly", async () => {
    const { data, info } = await sharp(await photograph()).raw().toBuffer({ resolveWithObject: true }); expect(info.height).toBe(TALL * 2); expect([25, 225, 410, 560, 690].map((y) => data[y * 2 * info.width * info.channels])).toEqual([25, 225, 410, 560, 690].map(band));
  });
  it("and no page is opened when the command says something the sweep does not know", () => {
    const plan = join(home, "plan.sweep.json"), run = (...args: string[]) => spawnSync(process.execPath, [resolve(process.cwd(), "../scripts/fill/sweep.mjs"), plan, ...args], { encoding: "utf8", timeout: 20_000 });
    for (const args of [["form"], ["--only", "from"], ["--only", "form", "more"], ["--only"]]) { const { status, stdout, stderr } = run(...args); expect([args, status, stdout]).toEqual([args, 1, ""]); expect(stderr).toContain("not understood, and nothing was opened"); }
    // Without a plan nothing is opened either, also where a file called plan.json lies about.
    writeFileSync(join(home, "plan.json"), readFileSync(plan)); for (const args of [[], ["--only", "form"]]) { const { status, stdout, stderr } = spawnSync(process.execPath, [resolve(process.cwd(), "../scripts/fill/sweep.mjs"), ...args], { encoding: "utf8", cwd: home, timeout: 20_000 }); expect([args, status, stdout]).toEqual([args, 1, ""]); expect(stderr).toContain("which plan? nothing was opened"); } rmSync(join(home, "plan.json"));
  }, 30_000);
  it("or not at all", async () => { await expect(photograph("stuck")).rejects.toThrow("does not go where it is sent"); await expect(photograph("shrinks")).rejects.toThrow("was 700px tall when it was read and is 500px"); });
  it("and nothing outside the window is a part of it", () => {
    const strings = ["", "html", "body", "button", "rgb(10, 127, 63)", "block", "static", "visible", "1", "none", "solid", "0px", "16px", "rgb(255, 255, 255)", "#text", "Buy", "Off"], at = (s: string) => strings.indexOf(s), style = (fill = "") => STYLES.map((name: string) => at(name === "background-color" ? fill : ({ display: "block", position: "static", visibility: "visible", opacity: "1", "overflow-x": "visible", "overflow-y": "visible", transform: "none", "font-size": "16px", color: "rgb(255, 255, 255)" } as Record<string, string>)[name] ?? ""));
    const boxes = [[0, 0, 390, 800], [0, 0, 390, 800], [20, 100, 160, 48], [60, 114, 40, 20], [420, 200, 160, 48], [460, 214, 40, 20]], none = { index: [], value: [] };
    const doc = { nodes: { parentIndex: [-1, 0, 1, 2, 1, 4], nodeType: [1, 1, 1, 3, 1, 3], nodeName: ["html", "body", "button", "#text", "button", "#text"].map(at), backendNodeId: [1, 2, 3, 4, 5, 6], attributes: [[], [], [], [], [], []], pseudoType: none, currentSourceURL: none }, layout: { nodeIndex: [0, 1, 2, 3, 4, 5], bounds: boxes, text: [-1, -1, -1, at("Buy"), -1, at("Off")], paintOrders: [0, 1, 2, 3, 4, 5], styles: [style(), style(), style("rgb(10, 127, 63)"), [], style("rgb(10, 127, 63)"), []] }, textBoxes: { layoutIndex: [3, 5], bounds: [boxes[3], boxes[5]], start: [0, 0], length: [3, 3] } };
    const page = { width: 390, height: 800, fold: 800 }, els = elementsOf({ strings, documents: [doc] }, page); expect(els.filter((e: { name: string }) => e.name === "button").map((e: { shown: boolean }) => e.shown)).toEqual([true, false]); expect(findParts(els, page).map((p: { f: number[] }) => p.f)).toEqual([[20, 100, 160, 48]]);
  });
});

it("says in the record how much of a page was read", () => {
  const c = read(), of = (tall: number) => recordOf({ ...c, sweeps: c.sweeps.map((s: object) => ({ ...s, height: 844, tall })) } as never, { moved: [], ours: () => false, titles: [] } as never).proof;
  expect(of(844)).toMatch(/^## Proof — 2026-12-30, whole screens\n/); expect(of(844)).not.toContain("the first"); expect(of(26518)).toMatch(/^## Proof — 2026-12-30, screens, some read only in part\n/); expect(of(26518)).toContain("390 wide · the first 844px of 26518px · 2026-12-30");
});

it("finds every whole date in a sentence, however it is written", () => {
  expect(datesIn("Read 2026-12-30 and 31 December 2026, May 3, 2026 and 2026년 1월 2일; since May 2026.").sort()).toEqual(["2026-01-02", "2026-05-03", "2026-12-30", "2026-12-31"]); expect(datesIn("order 12026-12-301, 2026-13-40, 2026-12")).toEqual([]);
});

it("says a state in words, and leaves the browser's own ring to the browser", () => {
  expect(stateWords([])).toBe("no change"); expect(stateWords([{ on: "itself", what: "background-color", to: "rgb(255, 255, 255)" }, { on: "itself", what: "outline-style", to: "auto" }])).toBe("fill #ffffff, the browser's own ring");
});

it("asks for the Korean of everything, once and without backticks", () => {
  const say = (en: string, ko?: string) => ({ en, ko }), part = (name: string, slots: object) => ({ name, title: say(name, "카드"), use: say("", "이야기 하나입니다."), on: "#ffffff", slots }), c = { read: "2026-12-30", colors: [{ name: "canvas", value: "#ffffff", token: true, use: say("", "바탕") }], type: [], parts: [part("card", { author: "글쓴이" })] };
  expect(koreanOf(c)).toEqual({ problems: [], words: { read: "2026-12-30", colors: { canvas: "바탕" }, type: {}, parts: { card: { title: "카드", use: "이야기 하나입니다.", on: "canvas" } }, slots: { author: "글쓴이" } } }); expect(koreanOf({ ...c, opening: "card" }).words).toMatchObject({ read: "2026-12-30", opening: "card" });
  expect(koreanOf({ ...c, parts: [...c.parts, part("row", { author: "작가" })] }).problems[0]).toContain("in one part and"); expect(koreanOf({ ...c, type: [{ name: "body", use: say("text") }] }).problems).toEqual(["body has no Korean"]); expect(koreanOf({ ...c, type: [{ name: "body", use: say("", "`canvas` 위") }] }).problems[0]).toContain("backtick");
});

/* ─────────── files as they are ─────────── */

const REFERENCES = resolve(__dirname, "../references"), withParts = readdirSync(REFERENCES).filter((id) => { const f = join(REFERENCES, id, "DESIGN.md"); return existsSync(f) && /^- part:/m.test(readFileSync(f, "utf8")); });
type Node_ = { kind: string; n?: number; w?: number | "full"; h?: number; pad?: string; gap?: number; fill?: string; corner?: string; shadow?: string; type?: string; ink?: string; apart?: number; inset?: [number, number?]; children: Node_[] };
/** The elements of a drawing, each with its style, what it holds and its own HTML; the filler between two pushed apart is left out, and so is what we lay in the place of a picture. */
function elements(html: string) {
  type El = { style: Record<string, string>; children: El[]; html: string }; const root: El = { style: {}, children: [], html }, stack = [root], from = [0];
  for (const { 0: whole, 1: end, 2: tag, 3: attrs, index } of html.matchAll(/<(\/?)(div|span|i)\b([^>]*)>/g)) { if (end) { stack.pop()!.html = html.slice(from.pop()!, index + whole.length); continue; } const style = Object.fromEntries((/style="([^"]*)"/.exec(attrs)?.[1] ?? "").split(/;(?![^(]*\))/).filter(Boolean).map((v) => [v.slice(0, v.indexOf(":")), v.slice(v.indexOf(":") + 1)])), el: El = { style, children: [], html: "" }; from.push(index); if (!(tag === "i" && /"(?:flex:(?:1(?:"|;margin-(?:left|top):-)|none;margin-(?:left|right):-)|position:absolute;inset:0;z-index:-1)/.test(attrs))) /* room between or after what is drawn */ stack.at(-1)!.children.push(el); stack.push(el); }
  return root.children[0];
}
interface Beside { weights?: Record<string, number>; slots: Record<string, string>; samples?: Record<string, Record<string, { ko?: string; en?: string }[]>>; ours?: Record<string, Record<string, { icon?: string | string[]; picture?: string; word?: { ko: string; en: string }; skip?: boolean }>> }
const besideOf = (id: string) => JSON.parse(readFileSync(resolve(__dirname, `../src/data/brand-parts/${id}.json`), "utf8")) as Beside;
/** An icon as it is drawn, without what differs from place to place: its size there and the name of its mask. */
const linesIn = (html: string) => /<svg .*?<\/svg>/.exec(html)?.[0].replace(/ (?:style="[^"]*"|id="[^"]*"|mask="[^"]*")/g, "");
const said = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot);/g, (_, c: string) => ({ amp: "&", lt: "<", gt: ">", quot: '"' })[c]!);

describe("the files that have parts", () => {
  /* by name, so that one that loses its whole list is missed */
  it("are these, and each still has its list", () => expect([...withParts].sort()).toEqual(["29cm", "apple", "banksalad", "channeltalk", "claude", "duolingo", "elice", "hyundai", "hyundaicard", "kakao", "karrot", "krds", "kurly", "lguplus", "likelion", "linear.app", "naver", "nexon", "nike", "notion", "samsung", "socar", "starbucks", "toss", "toss-securities", "tossbank", "tving"]));
  it.each(withParts)("%s: every part reads back to the letter, under a heading of its own", (id) => {
    const md = readFileSync(join(REFERENCES, id, "DESIGN.md"), "utf8"), { parts } = readFile_(md), components = md.slice(md.indexOf("\n## Components\n"), md.indexOf("\n## ", md.indexOf("\n## Components\n") + 5)), headings = [...components.matchAll(/^### (.+)$/gm)].map((m) => m[1]);
    expect(new Set(headings).size).toBe(headings.length); expect(components).toContain('"3 ×" in front of a line'); // how a list is read stands beside the lists
    for (const p of parts) { expect(headings).toContain(p.title); expect(p.strange).toEqual([]); expect(p.lines[0].startsWith("- part: ")).toBe(true); expect(linesOf(p.root as never)).toEqual(p.lines); }
  });
  it.each(withParts.flatMap((id) => [[id, "ko"], [id, "en"]] as const))("%s, %s: a drawing holds every size, space, fill, corner and text style of the list, with the words and signs that stand beside the file, and nothing from elsewhere", async (id, lang) => {
    const beside = besideOf(id), file = readFile_(readFileSync(join(REFERENCES, id, "DESIGN.md"), "utf8")), { look, kept } = await drawnWith(id, file, beside), color = (v: string) => (look.colors as Record<string, string>)[v] ?? v, steps = look.typography as Record<string, { fontSize: string; fontWeight: number; lineHeight?: string; fontFamily?: unknown }>;
    for (const p of file.parts) {
      const samples = beside.samples?.[p.title] ?? {}, ours = beside.ours?.[p.title] ?? {}, marks = marksOf(p.root as never) as unknown[], taken = new Map<string, number>(), { html, width, height } = drawing(p.lines.join("\n"), { ...inPart(look, p.title, beside), ko: lang === "ko" }, kept)!; const box = p.root as unknown as Node_, ring = /0px 0px 0px (\d+)px(?! inset)/.exec(box.shadow ?? ""), more = ring ? 2 * +ring[1] : 0; expect([width, height]).toEqual([(box.w as number) + more, box.h! + more]); // an outline that is a shadow stands outside the box
      /** What stands in a place: a word of the interface, ours for a long text, each in turn, or the name of the place. A value that reads as a real one is held only to have a figure in it. */
      const wordOf = ({ say, slot = "" }: { say?: string; slot?: string }, turn: number) => { if (say !== undefined) return oneByOne(say)[turn % oneByOne(say).length]; const own = samples[slot], k = taken.get(slot) ?? 0; if (own) { taken.set(slot, k + 1); const sample = own[k % own.length][lang]; if (sample) return sample; } const given = beside.slots[slot]; return /\d/.test(given ?? "") ? given : ["price", "rate", "number", "length", "address", "date"].includes(slot) ? /\d|example/ : lang === "en" ? slot[0].toUpperCase() + slot.slice(1) : given ?? { title: "제목", text: "설명", name: "이름" }[slot] ?? slot; };
      (function same(n: Node_, el: ReturnType<typeof elements>, at: string, turn = 0) {
        const { style } = el, tall = style.height ?? style["min-height"]; if (typeof n.w === "number") expect([at, style.width]).toEqual([at, n.inset?.[1] === undefined || !style["margin-left"] ? `${n.w}px` : `calc(100% - ${Math.round((n.inset[0] + n.inset[1]) * 10) / 10}px)`]); if (n.h !== undefined) expect([at, tall]).toEqual([at, `${n.h}px`]);
        if (n.kind === "text") { const [, name, line] = /^([a-z][a-zA-Z0-9-]*)?(?:.*? line ([\d.]+)px)?/.exec(n.type!)!, step = steps[name], own = /^([\d.]+)px\/(\d+)/.exec(n.type!), /* registered at 400, and heavier by the company's own rule */ cut = (+step?.fontWeight === 400 && beside.weights?.[String(step.fontFamily).split(",")[0].replace(/["']/g, "")]) || step?.fontWeight; expect([at, style.font?.startsWith(`${cut ?? own![2]} ${step?.fontSize ?? `${own![1]}px`}/${line ? `${line}px` : step?.lineHeight ?? "normal"} `), ...(/gradient\(/.test(n.ink!) ? [style["background-image"], style.color] : [style.color])]).toEqual([at, true, ...(/gradient\(/.test(n.ink!) ? [n.ink, "transparent"] : [color(n.ink!)])]); const word = wordOf(n as never, turn), stands = said(el.html); if (typeof word === "string") expect([at, stands]).toEqual([at, word]); else expect(stands, at).toMatch(word); return; }
        const sign = ours[marks.indexOf(n) + 1]; if (sign?.word) expect(said(el.html), at).toContain(sign.word[lang]); else if (sign?.picture) expect(el.html, at).toContain(`/stock/${sign.picture}.webp`); else { const mark = (n as { mark?: { icon?: string; app?: string; weight: string } }).mark, name = sign?.icon ? [sign.icon].flat()[turn % [sign.icon].flat().length] : mark?.icon ?? mark?.app, icon = name && (kept.icons as Record<string, unknown>)[name]; /* the very icon, not any */ if (sign?.icon || icon) expect([at, name, linesIn(el.html)]).toEqual([at, name, linesIn(iconSvg(icon, sign?.icon ? "regular" : mark!.weight, ""))]); } if (n.kind === "icon") return; if (n.pad) expect([at, style.padding]).toEqual([at, n.pad]); if (n.gap) expect([at, style.gap]).toEqual([at, `${n.gap}px`]); if (n.fill && !/gradient/.test(n.fill)) expect([at, style.background]).toEqual([at, color(n.fill)]); if (n.corner) expect([at, style["border-radius"]]).toEqual([at, n.corner === "round" ? "999px" : n.corner]); if (n.shadow) expect([at, style["box-shadow"]?.endsWith(n.shadow)]).toEqual([at, true]); expect(Object.keys(style).filter((k) => /^border(?!-radius)/.test(k)), at).toEqual([]);
        const cells = (n as { grid?: unknown }).grid; let i = 0; for (const k of n.children) { for (let c = 0; c < (k.n ?? 1); c++) { expect(el.children[i], at).toBeDefined(); const child = el.children[i++]; same(k, cells ? child.children[0] : child, `${at} > ${k.kind}`, k.n ? c : turn); } } expect([at, el.children.length]).toEqual([at, i]);
      })(p.root as never, elements(html), `${id}, ${p.title}`);
      expect(html).not.toMatch(/undefined|<script|\son[a-z]+=|https?:\/\/(?!www\.w3\.org\/2000\/svg)/); const PUBLIC = resolve(__dirname, "../public");
      for (const [img] of html.matchAll(/<img [^>]*>/g)) { expect(img).toMatch(/ width="\d+" height="\d+" loading="lazy" alt="" /); expect(existsSync(join(PUBLIC, /src="([^"]+)"/.exec(img)![1]))).toBe(true); }
    }
  });
  it.each(withParts)("%s: says what every icon and picture is, and the page draws every part", (id) => {
    const md = readFileSync(join(REFERENCES, id, "DESIGN.md"), "utf8"), file = readFile_(md), beside = besideOf(id);
    for (const p of file.parts) for (const ko of [true, false]) { const look = { brand: id, colors: {}, typography: {}, face: "sans-serif", ko, logo: {}, slots: beside.slots, samples: beside.samples?.[p.title], ours: beside.ours?.[p.title] } as PartLook; for (const n of marksOf(p.root as never) as { mark?: object }[]) expect([p.title, n.mark]).toEqual([p.title, expect.any(Object)]); expect([p.title, drawPart({ name: p.title, about: "", inside: p.lines.join("\n") }, look)]).toEqual([p.title, { html: expect.any(String), width: expect.any(Number), height: expect.any(Number), noLogo: p.lines.some((l) => /\blogo \((?:symbol|wordmark|combined)\)/.test(l)) }]); }
  });
  it.each(withParts)("%s: has the Korean of everything it says, and of nothing it does not say", (id) => {
    const md = readFileSync(join(REFERENCES, id, "DESIGN.md"), "utf8"), file = readFile_(md), text = readFileSync(resolve(__dirname, `../src/data/brand-parts/${id}.json`), "utf8"), ko = JSON.parse(text) as Record<"colors" | "type" | "parts" | "slots", Record<string, unknown>>, roles = md.slice(md.indexOf("\n### By role\n"), md.indexOf("\n#", md.indexOf("\n### By role\n") + 5));
    const { opening } = JSON.parse(text) as { opening?: string }; if (opening !== undefined) expect(file.parts.map((p) => p.title)).toContain(opening);
    expect(text).not.toContain("`"); expect(Object.keys(ko.parts).sort()).toEqual(file.parts.map((p) => p.title).sort()); expect(Object.keys(ko.colors).sort()).toEqual([...roles.matchAll(/^- `([^`]+)`/gm)].map((m) => m[1]).sort());
    // Every use that was read on the day of these words has its Korean, and no Korean stands without a use. A use of an earlier reading may have none: the page leaves that step out.
    const { claims } = (JSON.parse(readFileSync(join(REFERENCES, id, "reference.json"), "utf8")) as { verification_v2: { claims: Record<string, { captured: string }> } }).verification_v2, used = file.type.filter((s) => s.use).map((s) => s.name), day = (JSON.parse(text) as { read: string }).read;
    expect(Object.keys(ko.type).filter((name) => !used.includes(name))).toEqual([]); expect(used.filter((name) => claims[`typography.${name}.use`].captured === day && !ko.type[name])).toEqual([]);
    const own = ["title", "text", "name", "price", "rate", "number", "length", "address", "date"], said = new Set(file.parts.flatMap((p) => p.lines.flatMap((l) => [/text \(([^()]+)\)/.exec(l)?.[1], /picture \(logo: ([^,]+),/.exec(l)?.[1]])).filter((w): w is string => !!w && !own.includes(w)));
    expect(Object.keys(ko.slots).filter((w) => !own.includes(w)).sort()).toEqual([...said].sort());
  });
  it("and any other come out byte for byte the same when nothing changes", () => {
    for (const id of [...withParts, "linear.app", "mercari", "line"]) { const dir = join(REFERENCES, id), made = renderReference(dir, textOf(sourceOf(id))); expect([id, made.designMd === readFileSync(join(dir, "DESIGN.md"), "utf8"), made.sidecarJson === readFileSync(join(dir, "reference.json"), "utf8")]).toEqual([id, true, true]); }
  });
});

describe("icons and pictures", () => {
  const photo = { kind: "picture", of: "photo", box: [0, 0, 200, 200] }, plain = () => ({ weight: "regular" });
  it("are said in one way, and read back", () => {
    const dot = { kind: "picture", of: "icon", box: [0, 0, 50, 49], fill: "#ffffff", children: [{ kind: "icon", box: [12, 12, 25, 24], ink: "#0a7f3f" }] };
    for (const [node, said, words] of [[photo, { shows: "food from above", by: "users" }, "photo: food from above, square, by users"], [{ ...photo, box: [0, 0, 60, 20] }, { shows: { en: "newspaper name", ko: "신문 이름" }, by: "the press", kind: "logo" }, "logo: newspaper name, wide, by the press"], [{ kind: "icon", box: [0, 0, 24, 24], ink: "#111111" }, { icon: "search" }, "search, regular"], [dot, { app: "mail" }, "mail, regular, #0a7f3f on #ffffff"], [photo, { logo: "wordmark" }, "wordmark"], [photo, { own: true }, "own shape"]] as const) {
      const { mark, problem } = markFor(node, said, plain); expect(problem).toBeUndefined(); const [head, what] = sayMark(mark!); expect(what).toBe(words); expect(sayMark(readMark(head, what) as never)[1]).toBe(words);
    }
  });
  it.each([[{ shows: "food", by: "users" }, "two to five"], [{ shows: "a very long story about one single dish", by: "users" }, "two to five"], [{ shows: "food from above", by: "someone" }, "who made it"], [{ logo: "mascot" }, "not a kind of logo"], [{ icon: "bell", own: true }, "say one of"], [{}, "say one of"]])("%j is refused", (said, why) => expect(markFor(photo, said, plain).problem).toContain(why));

  const on = (svg: string, ground = "#ffffff") => sharp({ create: { width: 80, height: 80, channels: 3, background: ground } }).composite([{ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24">${svg}</svg>`), left: 10, top: 10 }]).png().toBuffer().then((cut) => inkOf(cut, [0, 0, 80, 80])), ring = (stroke: number, more = "") => `<circle cx="12" cy="12" r="10" fill="none" stroke="#0a7f3f" stroke-width="${stroke}" ${more}/>`;
  it("holds a name against the drawing, and reads the weight and the colour from the ink", async () => {
    const thick = await on(ring(2.5)); expect(await weigh("circle", thick)).toMatchObject({ weight: "bold", ink: "#0a7f3f" }); expect(await weigh("circle", await on(ring(1)))).toMatchObject({ weight: "thin" }); expect(await weigh("circle", await on(ring(2, 'style="fill:#0a7f3f"')))).toMatchObject({ weight: "fill" });
    expect((await weigh("minus", thick)).problem).toContain("does not look like"); expect((await weigh("teapot", thick)).problem).toContain("not an icon of the set"); expect((await weigh("activity-square", thick)).problem).toContain("is called square-activity now"); expect((await weigh("circle", thick, { colour: "#ffaa00" })).problem).toContain("nothing in #ffaa00");
  });
  it("takes the colour of the sign, not of its outline", async () => expect((await on('<path d="M3 3h18v18h-18z" fill="#ffaa4e" stroke="#5a3a10" stroke-width="1"/>', "#f7f7f7"))!.colour).toBe("#ffaa4e"));
  it("knows a closed shape, and leaves open what lies on it when the icon is filled", async () => {
    expect([comesBack("M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"), comesBack("m16 10-4 4-4-4"), comesBack("M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z")]).toEqual([true, false, true]);
    expect((await lucide("map-pin"))!.shapes.map((s: { as: string }) => s.as)).toEqual(["solid", "hole"]); expect((await lucide("circle-chevron-down"))!.shapes.map((s: { as: string }) => s.as)).toEqual(["solid", "cut"]); expect(await lucide("teapot")).toBeNull();
  });

  const look = { brand: "x", part: "Card", colors: { brand: "#0a7f3f" }, typography: {}, face: "sans-serif", ko: true, logo: { wordmark: [{ src: "/brand-svg/samsung/wordmark.svg", width: 120, height: 19 }] }, slots: { temperature: "36.5°C", author: "글쓴이" } }, draw = (lines: string[], more = {}) => drawing(["- part: 300px × 200px", ...lines.map((l) => `  ${l}`)].join("\n"), { ...look, ...more }, { icons: {}, stock: stock.pictures })!, pictures = (html: string) => [...html.matchAll(/\/stock\/([a-z]+)\.webp/g)].map((m) => m[1]);
  it("shows a picture of what the list says, another in every place, and the same ones on the next visit", () => {
    const row = ["- 4 × picture (photo: food from above, square, by users): 60px × 60px"], first = pictures(draw(row).html); expect(new Set(first).size).toBe(4); expect(pictures(draw(row).html)).toEqual(first); for (const name of first) expect(stock.pictures.find((p: { name: string }) => p.name === name)!.words).toContain("food"); expect([1, 2, 3, 4, 5].some((n) => pictures(draw(row, { brand: `y${n}` }).html).join() !== first.join())).toBe(true);
  });
  it("has every cut-out clear around its shape, on all four sides, so that what lies behind is seen", async () => {
    for (const { name } of stock.pictures.filter((p: { plain: boolean }) => p.plain)) { const { data, info } = await sharp(join(process.cwd(), "public/stock", `${name}.webp`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), { width, height } = info, at = (x: number, y: number) => data[(y * width + x) * 4 + 3], /* a round thing may touch a side; a ground that was left fills it */ clear = (long: number, of: (i: number) => number) => Array.from({ length: long }, (_, i) => of(i)).filter((a) => a > 8).length < long * 0.2; expect([at(2, 2), at(width - 3, 2), at(2, height - 3), at(width - 3, height - 3)], name).toEqual([0, 0, 0, 0]); expect([clear(width, (x) => at(x, 2)), clear(width, (x) => at(x, height - 3)), clear(height, (y) => at(2, y)), clear(height, (y) => at(width - 3, y))], name).toEqual([true, true, true, true]); }
    const cut = draw(["- picture (photo: washing machine, square, product shot on #f7f7f7): 60px × 60px"]).html; expect(cut).toContain("object-fit:contain"); expect(cut).not.toContain("mix-blend-mode"); expect(cut).not.toContain("#c9ced8");
  });
  it("shows none rather than another thing, and says so", () => {
    expect(subjectOf("pair of shoes on a street")).toEqual({ thing: ["shoe"], rest: ["street"] }); const fits = (shows: string, by = "by users", ground?: string) => fitting({ kind: "photo", shows, shape: "square", by }, ground, stock.pictures).map((p: { name: string }) => p.name);
    expect(fits("rocket on a launch pad")).toEqual([]); expect(fits("hands holding a violin")).toEqual([]); expect(fits("phone from both sides")).toEqual(["hands-phone"]); expect(fits("phone from both sides", "product shot on #f7f7f7")).toEqual(["phone", "phones"]); expect(fits("violin from above", "product shot on #f7f7f7")).toEqual([]); expect(fits("shoe from the side", "product shot on #f7f7f7")).toEqual(["running-shoe"]); expect(fits("athlete resting in a street", "by the company")).toEqual(["street-rest"]);
    const star = { name: "star", words: ["star"], plain: true, kind: "drawing" }, of = (kind: string) => fitting({ kind, shows: "star in a ring", shape: "square", by: "by the company" }, undefined, [star]).length; expect([of("drawing"), of("photo"), of("logo")]).toEqual([1, 0, 0]);
    const { html, without } = draw(["- picture (photo: rocket on a launch pad, wide, by users): 90px × 60px"]); expect(pictures(html)).toEqual([]); expect(without).toEqual(["photo: rocket on a launch pad, wide, by users, 90px × 60px"]);
  });
  it("stands a company's file only where a logo of its proportions was measured", () => { expect(draw(["- logo (wordmark): 72px × 11.4px"]).html).toContain("/brand-svg/samsung/wordmark.svg"); const other = draw(["- logo (wordmark): 40px × 40px"]); expect(other.html).not.toContain("brand-svg"); expect(other.without).toHaveLength(1); expect(draw(["- logo (combined): 80px × 27px"], { logo: { symbol: [{ src: "/brand-svg/karrot/symbol.svg", width: 58, height: 100 }] } }).html).not.toContain("brand-svg"); });
  it("draws a line where it was measured, inside the box, and says where a sign has no picture", () => {
    const { html } = draw(["- box: 60px × 34px · pad 8px 16px 9px · line 1px solid brand · corner round · shadow 0px 2px 4px 0px brand", "- box: 60px × 34px · line 0 | 0 | 2px solid rgba(0, 0, 0, 0.1) | 0"]);
    expect(html).toContain("outline:1px solid #0a7f3f;outline-offset:-1px;box-shadow:0px 2px 4px 0px brand"); expect(html).toContain("box-shadow:inset 0 -2px 0 0 rgba(0, 0, 0, 0.1)"); expect(draw(["- icon (own shape): 8px × 5px · brand"])).toMatchObject({ html: expect.not.stringContaining("#0a7f3f"), without: ["a sign of its own shape, 8px × 5px"] });
  });
  it("sets our word for drawn letters in as much of their place as it is given", () => {
    const size = (more: object) => +/font:700 ([\d.]+)px/.exec(draw(["- picture (drawing: event name in lettering, wide, by the company): 290px × 180px"], { ours: { 1: { word: { ko: "밤의 성채", en: "Night Keep" }, ...more } } }).html)![1]; expect(size({ room: 0.6 })).toBeCloseTo(size({}) * 0.6, 0);
  });
  it("draws a face as heavy as it is said to be beside the file, and never by what its name sounds like", () => {
    const show = (fontFamily: string, weights?: Record<string, number>, fontWeight = 400) => /<span style="([^"]*)"/.exec(draw(['- text "Go": title'], { weights, typography: { title: { fontFamily, fontSize: "20px", fontWeight, lineHeight: "24px" } } } as object).html)![1];
    for (const name of ["MoonLight", "HighLight", "JetBlack", "SemiBold", "Made Bold", "NEXONLv1GothicOTFBold", "Moonlight"]) { expect(show(name), name).toContain("font:400 20px"); expect(show(name), name).not.toContain("synthesis"); }
    const weights = { "NEXON Gothic Bold": 700 }; expect(show("NEXON Gothic Bold, Pretendard", weights)).toMatch(/font:700 20px\/24px [^;]*;font-synthesis-weight:none/); expect(show("NEXON Gothic, NEXON Gothic Bold", weights)).toContain("font:400 "); expect(show("NEXON Gothic Bold", weights, 500)).toContain("font:500 "); expect(show("constructor", weights)).toContain("font:400 ");
  });
  it("darkens a picture under light letters, unless it is dark enough as it is", () => {
    const show = (more: object, ink = "#ffffff", own = false) => drawing(`- part: 300px × 200px\n  - picture (photo: ${own ? "person" : "man"} outdoors, wide, by the company): 300px × 200px\n    - text "Go": 14px/400 · ${ink}`, { ...look, ...(own ? { ours: { 1: { picture: "sky" } } } : {}) }, { icons: {}, stock: [{ name: "sky", words: ["man outdoors"], plain: false, ...more }] })!.html;
    for (const own of [false, true]) { expect(show({}, "#ffffff", own)).toContain("brightness(.62)"); expect(show({ dark: true }, "#ffffff", own)).toContain('src="/stock/sky.webp"'); expect(show({ dark: true }, "#ffffff", own)).not.toContain("brightness"); expect(show({}, "#111111", own)).not.toContain("brightness"); }
    expect(stock.pictures.filter((p: { dark?: boolean }) => p.dark).map((p) => p.name)).toEqual(["phone-outdoors", "dragon-night", "felt-robots"]);
  });
  it("gives a picture the size it has, and 800 when none is said", () => {
    const show = (more: object) => drawing("- part: 90px × 60px\n  - picture (photo: car on a road, wide, by the press): 90px × 60px", look, { icons: {}, stock: [{ name: "car", words: ["car"], plain: false, ...more }] })!.html; expect(show({ width: 1200, height: 800 })).toContain('width="1200" height="800"'); expect(show({})).toContain('width="800" height="800"');
  });
  it("writes the word of a place, or a value that reads as a real one", () => {
    const list = ["- text (author): 14px/400 · brand", "- text (temperature): 14px/400 · brand", "- text (price): 14px/400 · brand", "- text (date): 14px/400 · brand"], words = (ko: boolean) => [...draw(list, { ko }).html.matchAll(/>([^<>]+)<\/span>/g)].map((m) => m[1]);
    expect(words(true)).toEqual(["글쓴이", "36.5°C", "38,000원", "12분 전"]); expect(words(false)).toEqual(["Author", "36.5°C", "38,000원", "12 min ago"]);
  });
  it("writes a sample in the language on show, and the word of the place where the sample has none", () => {
    const list = ["- text (author): 14px/400 · brand", "- text (author): 14px/400 · brand"], samples = { author: [{ en: "A long line" }, { ko: "긴 글", en: "Another" }] }, words = (ko: boolean) => [...draw(list, { ko, samples }).html.matchAll(/>([^<>]+)<\/span>/g)].map((m) => m[1]);
    expect(words(true)).toEqual(["글쓴이", "긴 글"]); expect(words(false)).toEqual(["A long line", "Another"]);
  });
  it("lays a picture over the empty box of its size, and not under it", () => {
    const html = draw(["- picture (drawing: AI search sign, wide, by the company): 71px × 40px", "  - box: 68px × 37px · fill #e9f5fa · corner round"]).html; expect(pictures(html).join()).toContain("sparkle"); expect(html).toContain("background:#e9f5fa"); expect(html.match(/#e9f5fa/g)).toHaveLength(1);
    expect(draw(["- picture (photo: fruit in a box, square, by users): 100px × 100px", "  - box: 30px × 20px · fill #e9f5fa"]).html).toContain("width:30px");
  });
  it("draws nothing for a list it does not understand, or without a size", () => { expect(drawing("- part: 10px × 10px · sparkling", look, { icons: {}, stock: [] })).toBeNull(); expect(drawing("- part: fill brand", look, { icons: {}, stock: [] })).toBeNull(); });
  it("covers photos and the names of people in a cut, and leaves icons, logos and the rest of the words", () => {
    const run = (words: string, y: number) => ({ box: [0, y, 80, 20], text: { runs: [[0, y, 80, 20, words, 3]] } }), tree = { box: [0, 0, 200, 300], children: [{ box: [0, 0, 200, 200], picture: "photo", children: [run("Somebody", 170)] }, { box: [0, 210, 60, 20], picture: "small picture" }, { box: [0, 240, 24, 24], picture: "icon" }, run("Somebody", 250), run("A headline", 275)] };
    expect(toCover(tree, ["Somebody"])).toEqual([[0, 0, 200, 200], [-2, 248, 84, 24, true]]);
  });
});
