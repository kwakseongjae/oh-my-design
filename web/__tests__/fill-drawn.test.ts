/**
 * What a drawing looks like once a browser has laid it out: where things stand, what is cut off, what can be seen. The other
 * tests of the lists read styles; a style is no place. Passed over on a machine without Chrome, and failed in CI without one.
 */
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { covered, drawnWith, inPart, readFile_ } from "../../scripts/fill/file.mjs";
import { insideOf, toLines } from "../../scripts/fill/inside.mjs";
import { drawnLayers, elementsOf, findNamed, findParts, leftOut, mainControls, paintPage, staysInPlace, STYLES, TAKES_IN, treeOf } from "../../scripts/fill/page-read.mjs";
import { HIGHEST, moveTo, OURS, picture, settle, sheet, shoot } from "../../scripts/fill/shots.mjs";
import { coverAddresses, pressFirst, reach, statesOf, withoutAddress, wordsInFields, zoomedIn } from "../../scripts/fill/sweep.mjs";
import { launchBrowser } from "../scripts/lib/open-browser.mjs";
import { drawing } from "../src/lib/parts/drawing.mjs";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the tools are plain JavaScript and hand over plain objects
let browser: Any = null, page: Any = null;
const chrome = (open: () => Promise<Any>, must: boolean) => open().catch((e: Error) => { if (!must && /not found|doesn't exist|Executable/i.test(e.message)) return null; throw e; });
beforeAll(async () => { browser = await chrome(launchBrowser, Boolean(process.env.CI)); page = await browser?.newPage({ viewport: { width: 1500, height: 900 } }); }, 60_000);
afterAll(async () => { /* closing can hang on a Mac; the process takes it along */ await Promise.race([browser?.close(), new Promise((r) => setTimeout(r, 4000))]); });

const look = { brand: "x", part: "Card", colors: {}, typography: {}, face: "sans-serif", ko: false, logo: {}, slots: {} }, kept = { icons: {}, stock: [{ name: "scene", words: ["scene"], plain: false }] };
const lay = (html: string) => page.setContent(`<body style="margin:0;background:#fff">${html}`);
/** Every text as it stands: from its first to its last letter, and whether its own box shows all of it. */
const texts = (): Promise<{ words: string; left: number; right: number; top: number; bottom: number; whole: boolean }[]> => page.evaluate(() => [...document.querySelectorAll("span")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3)).map((e) => { const r = document.createRange(); r.selectNodeContents(e); const at = r.getBoundingClientRect(), box = e.getBoundingClientRect(); return { words: e.textContent!, left: at.left, right: at.right, top: at.top, bottom: at.bottom, whole: at.left >= box.left - 0.5 && at.right <= box.right + 0.5 }; }));
/** A part of a written file, drawn as the page draws it. */
async function partOf(id: string, title: string) { const words = JSON.parse(readFileSync(resolve(__dirname, `../src/data/brand-parts/${id}.json`), "utf8")), file = readFile_(readFileSync(resolve(__dirname, `../references/${id}/DESIGN.md`), "utf8")), { look: own, kept: with_ } = await drawnWith(id, file, words), part = file.parts.find((p: Any) => p.title === title)!; expect(part, title).toBeDefined(); return drawing(part.lines.join("\n"), { ...inPart(own, title, words), ko: true }, with_)!; }

it("is not passed over in CI, where nobody would see it", async () => { const none = () => Promise.reject(new Error("Chromium distribution 'chrome' is not found at /opt/google/chrome/chrome")); expect(await chrome(none, false)).toBeNull(); await expect(chrome(none, true)).rejects.toThrow("not found"); });
describe("a page of a phone", () => {
  /** A page of our own in a phone's window; nothing is asked of a server. */
  const phone = async (html: string, look: (page: Any) => Promise<void>) => { const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); try { const on = await context.newPage(); await on.setContent(`<meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0">${html}`); await look(on); } finally { await context.close(); } };
  it("with something wider than the window is as tall as one gets down on it", async (ctx) => {
    if (!browser) return ctx.skip(); await phone('<div style="height:3000px;background:#eee"></div><div style="width:410px;height:20px"></div>', async (on) => { const all: number = await on.evaluate(() => document.documentElement.scrollHeight), seen = await reach(on, 844); expect(all - seen).toBeGreaterThan(2); await expect(picture(on, 390, all, 844)).rejects.toThrow("in the picture"); expect((await sharp(await picture(on, 390, seen, 844)).metadata()).height).toBe(seen * 2); });
    await phone('<div style="height:3000px"></div>', async (on) => expect(await reach(on, 844)).toBe(3000));
  }, 30_000);
  const SHEET = '<button onclick="open_()">Open the sheet</button><button onclick="document.title=1">Open the sheet</button><div id="at"></div><script>function open_() { setTimeout(() => { at.innerHTML = \'<div style="position:fixed;inset:0;background:rgba(0,0,0,.2)"><div class="sheet" style="position:absolute;bottom:0;left:0;right:0;height:200px;background:#fff;transition:transform .5s;transform:translateY(200px)">Words</div></div>\'; at.offsetHeight; at.querySelector(".sheet").style.transform = "none"; }, 300); }</script>';
  it("opens a part by the first button with these words, and waits until it stands still", async (ctx) => {
    if (!browser) return ctx.skip(); await phone(SHEET, async (on) => {
      await pressFirst(on, "Open the sheet", ["sheet"]); expect(await on.title()).toBe(""); const session = await on.context().newCDPSession(on), els = elementsOf(await session.send("DOMSnapshot.captureSnapshot", { computedStyles: STYLES, includePaintOrder: true }), { width: 390, height: 844, fold: 844 });
      expect(findNamed(els.filter(staysInPlace), ["sheet"]).map((p: Any) => p.f)).toEqual([[0, 644, 390, 200]]);
    });
  }, 30_000);
  it("has the states of its main button on the part that is this button, not on one of its words and size", async (ctx) => {
    if (!browser) return ctx.skip(); const SIZE = "display:block;box-sizing:border-box;width:308px;height:44px;border:1px solid #242428;border-radius:22px;font:600 15px/20px sans-serif;", one = (fill: string, ink: string) => `<button style="${SIZE}background:${fill};color:${ink}">Start free</button>`, black = one("#000", "#fff"), white = one("#fff", "#242428"), RULE = "<style>button:active{transform:scale(.97)}section{padding:40px}li{display:block;margin:0 0 8px}</style>";
    // By themselves, and as like items of one list, where a part stands for all of them.
    for (const html of [`<section>${white}</section><section>${black}</section>`, `<ul style="margin:40px;padding:0;width:308px">${[white, black, white, white].map((b) => `<li>${b}</li>`).join("")}</ul>`]) await phone(`${RULE}${html}`, async (on) => {
      const size = { width: 390, height: 844, fold: 844 }, session = await on.context().newCDPSession(on), els = elementsOf(await session.send("DOMSnapshot.captureSnapshot", { computedStyles: STYLES, includePaintOrder: true }), size) as Any[]; paintPage(els, size);
      const { button: read } = await statesOf(session, on, mainControls(els), true) as Any, buttons = els.filter((e) => e.name === "button"), fillOf = (node: number) => buttons.find((e) => e.node === node)?.s("background-color"); expect(read).toMatchObject({ words: "Start free", w: 308, h: 44 }); expect(read.pressed).toContainEqual(expect.objectContaining({ on: "itself", what: "transform", to: "matrix(0.97, 0, 0, 0.97, 0, 0)" })); expect(fillOf(read.nodes[0])).toBe("rgb(0, 0, 0)");
      const parts = findParts(els, size).filter((p: Any) => p.f[2] === 308 && p.f[3] === 44) as Any[], its = parts.filter((p) => p.all.some((e: Any) => read.nodes.includes(e.node))), others = parts.filter((p) => !its.includes(p)); expect(its.length, html).toBeGreaterThan(0); expect(others.length, html).toBeGreaterThan(0);
      const fillsIn = (p: Any): string[] => p.all.map((e: Any) => (e.name === "button" ? e : e.kids.find((k: Any) => k.name === "button")).s("background-color")); for (const p of its) expect(new Set(fillsIn(p))).toEqual(new Set(["rgb(0, 0, 0)"])); for (const p of others) expect(new Set(fillsIn(p))).toEqual(new Set(["rgb(255, 255, 255)"]));
    });
  }, 60_000);
  /** The elements of a page of our own, painted. */
  const painted = async (on: Any) => { const size = { width: 390, height: 844, fold: 844 }, session = await on.context().newCDPSession(on), els = elementsOf(await session.send("DOMSnapshot.captureSnapshot", { computedStyles: STYLES, includePaintOrder: true }), size) as Any[]; return { els, size, session, ...paintPage(els, size) }; };
  it("has the words of a field where the browser has laid them, by no height reckoned from their size, and says nothing of one it cannot measure", async (ctx) => {
    if (!browser) return ctx.skip(); const BOX = "display:block;box-sizing:border-box;width:300px;border:1px solid #888;margin:0;", FACE = "font-family:sans-serif;font-size:16px;";
    await phone(`<input placeholder="Uneven" style="${BOX}${FACE}height:60px;padding:20px 3px 4px"><textarea placeholder="Tall" style="${BOX}${FACE}height:114px;padding:12px;line-height:24px"></textarea><textarea style="${BOX}${FACE}height:114px;padding:12px">One line and then another one that goes on below</textarea><input value="Cut where the field ends, and not one letter later than that" style="${BOX}${FACE}height:40px;padding:0 8px"><div hidden><input id="away" placeholder="Away"></div><span style="${FACE}">Uneven</span>`, async (on) => {
      const session = await on.context().newCDPSession(on); await wordsInFields(on, session); expect(await on.evaluate(() => document.querySelector("#away")!.hasAttribute("data-omd-field"))).toBe(false);
      const { els } = await painted(on), fields = els.filter((e) => ["input", "textarea"].includes(e.name)), linesOf = (e: Any) => e.texts.flatMap((t: Any) => t.lines) as Any[], from = (e: Any, l: Any) => l.b[1] + l.b[3] / 2 - e.b[1]; expect(fields).toHaveLength(4);
      const letters: number = await on.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector("span")!); return r.getBoundingClientRect().height; }), [uneven, tall, two, long] = fields; expect(letters).not.toBeCloseTo(16 * 1.2, 1);
      const [only] = linesOf(uneven); expect(only.words).toBe("Uneven"); expect(only.b[3]).toBeCloseTo(letters, 1); /* in the middle of what the padding leaves, 21 to 55 */ expect(Math.abs(from(uneven, only) - 38)).toBeLessThan(0.6);
      expect(Math.abs(from(tall, linesOf(tall)[0]) - (13 + 12))).toBeLessThan(0.6); const turned = linesOf(two); expect(turned).toHaveLength(2); expect(turned.map((l) => l.words).join("")).toBe("One line and then another one that goes on below"); expect(turned[1].b[1] - turned[0].b[1]).toBeGreaterThan(letters - 1);
      const [cut] = linesOf(long); expect(cut.b[0] + cut.b[2]).toBeCloseTo(long.b[0] + 300 - 9, 1);
    });
  }, 30_000);
  it("has the hint of a field as pale as one sees it, in bytes, and the sign that lies over the field", async (ctx) => {
    if (!browser) return ctx.skip(); const BOX = "display:block;box-sizing:border-box;width:300px;height:46px;border:1px solid #888;margin:0;padding:0 44px 0 12px;font:16px/24px sans-serif;color:#191f28;";
    await phone(`<style>.a::placeholder{color:inherit;opacity:.42}.b::placeholder{color:color-mix(in oklab, currentcolor 50%, transparent);opacity:1}.c::placeholder{color:#8b95a1;opacity:1}</style><div style="position:relative;margin:20px;width:300px"><input class="a" placeholder="Pale" style="${BOX}"><svg width="20" height="20" style="position:absolute;right:12px;top:13px"><path d="M0 0h20v20z" fill="#191f28"/></svg></div><input class="b" placeholder="Mixed" style="${BOX}"><input class="c" placeholder="Grey" style="${BOX}"><input class="a" value="Said" style="${BOX}">`, async (on) => {
      const session = await on.context().newCDPSession(on), count = () => on.evaluate(() => document.querySelectorAll("*").length), was = await count(); await wordsInFields(on, session); expect(await count()).toBe(was); const { els, size } = await painted(on), fields = els.filter((e) => e.name === "input");
      expect(fields.map((e) => (treeOf(e, e.vis) as Any).text.color)).toEqual(["rgba(25, 31, 40, 0.42)", "rgba(25, 31, 40, 0.5)", "#8b95a1", "#191f28"]);
      const part = (findParts(els, size) as Any[]).find((p) => p.el === fields[0])!; expect(part.kind).toBe("field"); expect(TAKES_IN).toContain("field"); const lines = toLines(insideOf({ ...part, w: part.f[2], h: part.f[3], on: "#ffffff", tree: treeOf(part.el, part.f, els as never) } as never)).join("\n"); expect(lines).toContain("rgba(25, 31, 40, 0.42)"); expect(lines).toMatch(/icon.*20px × 20px/);
    });
  }, 30_000);
  it("tells of what it lays out larger than it is written", async (ctx) => {
    if (!browser) return ctx.skip(); const inside = (css: string) => `<div id="all" style="${css}"><p>Words</p></div><div style="display:none;zoom:2">Away</div>`; await phone(inside("zoom:1.04"), async (on) => expect(await zoomedIn(on)).toEqual(["div#all by 1.04"])); await phone(inside("zoom:1"), async (on) => expect(await zoomedIn(on)).toEqual([]));
  }, 30_000);
  it("is scrolled by the browser, also where the page has put a scrollTo of its own in that place", async (ctx) => {
    if (!browser) return ctx.skip(); await phone(`<script>window.scrollTo = () => { throw new TypeError("smooth only"); }; Element.prototype.scrollTo = window.scrollTo;</script>${Array.from({ length: 30 }, (_, k) => `<div style="height:100px;background:rgb(${k * 8},0,0)"></div>`).join("")}`, async (on) => {
      expect(await moveTo(on, 1200)).toEqual({ at: 1200, due: 1200 }); expect((await settle(on)).height).toBe(3000); const { data, info } = await sharp(await picture(on, 390, 3000, 844)).removeAlpha().raw().toBuffer({ resolveWithObject: true }); expect([150, 1250, 2950].map((y) => data[y * 2 * info.width * 3])).toEqual([8, 96, 232]);
    });
  }, 30_000);
  it("finds a button whose face a ::before draws behind its words, with the words on the face, and reads how it goes down when pressed", async (ctx) => {
    if (!browser) return ctx.skip(); const RULE = "<style>.b{display:block;position:relative;isolation:isolate;box-sizing:border-box;margin:20px;width:350px;height:50px;border:0;padding:0 16px 4px;background:none;color:#fff;font:700 15px/20px sans-serif}.b::before{content:'';position:absolute;inset:0 0 4px;z-index:-1;border-radius:12px;background:#58cc02;box-shadow:0 4px 0 #58a700}.b:active{transform:translateY(4px)}.b:active::before{box-shadow:none}.w{color:#1cb0f6}.w::before{background:#fff;box-shadow:0 4px 0 color(srgb 0.5 0.5 0.5)}</style>";
    await phone(`${RULE}<button class="b">Start now</button><button class="b w">I have an account</button>`, async (on) => {
      const { els, size, session } = await painted(on), [main, second] = els.filter((e) => e.name === "button"), face = main.kids.find((k: Any) => k.pseudo === "before"); expect(main.texts[0].z).toBeGreaterThan(face.z); expect(main.texts[0].on).toBe("#58cc02");
      const parts = findParts(els, size).filter((p: Any) => p.kind === "button") as Any[]; expect(parts.map((p) => p.el)).toEqual([main, second]); expect(treeOf(second, second.vis)!.children![0]).toMatchObject({ fill: "#ffffff", shadow: "rgb(128, 128, 128) 0px 4px 0px 0px" });
      const controls = mainControls(els, ["I have an account"]) as Any; expect(controls.button).toBe(main); expect(controls.more).toEqual([second]); expect(() => mainControls(els, ["Nobody says this"])).toThrow('no button of the page says "Nobody says this"');
      const { button, more } = await statesOf(session, on, controls, true) as Any; for (const read of [button, ...more]) { expect(read.face).toBe("before"); expect(read.pressed).toContainEqual(expect.objectContaining({ on: "itself", what: "transform", to: "matrix(1, 0, 0, 1, 0, 4)" })); expect(read.pressed).toContainEqual(expect.objectContaining({ on: "before", what: "box-shadow", to: "none" })); } expect(more[0].words).toBe("I have an account");
    });
  }, 60_000);
  it("keeps the address of every picture, sees a sign that CSS sets before a line, and does not see what a clip folds away", async (ctx) => {
    if (!browser) return ctx.skip(); const TICK = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><path d="M2 8l4 4 8-8" stroke="green" fill="none"/></svg>')}")`, RULE = `<style>ul{margin:0;padding:10px 20px 0;list-style:none inside}.m li{list-style-image:${TICK}}.b li::before{content:${TICK};margin-right:5px}.p{background:url(https://made-up.example/ground.png);width:300px;height:80px}.c{display:grid;gap:30px;width:250px}.c p{margin:0;height:70px;font:20px/28px sans-serif}.t{position:relative;width:360px}.t button{border:0;background:#eee}.t [role=tablist]{display:flex;gap:10px;width:360px;height:40px}.t>button{position:absolute;right:0;top:5px;width:60px;height:30px}</style>`;
    await phone(`${RULE}<ul class="m"><li>Marked</li></ul><ul class="b"><li>Before</li></ul><div id="gone" style="clip-path:inset(0 0 0 100%)">Folded</div><div id="round" style="clip-path:inset(0 0 0 50% round 12px);width:200px;height:40px"><i style="display:block;width:200px;height:40px;background:#123456"></i></div><div class="p"></div><img src="https://made-up.example/logo.png" width="60" height="20"><svg width="40" height="20"><use href="/signs.svg#logo"/></svg><svg width="40" height="20"><path d="M0 0h9v9z"/></svg>
      <div class="t"><div role="tablist"><button role="tab">First</button><button role="tab">Second</button></div><button>Fold</button></div><div class="c">${["One", "Two", "Three"].map((w) => `<p>${w}<br>second line<br>third line</p>`).join("")}</div>`, async (on) => {
      const { els, size } = await painted(on), of = (test: (e: Any) => boolean) => els.find(test), tree = (e: Any, more: Any = null) => treeOf(e, e.vis, more) as Any, all = (n: Any): Any[] => [n, ...(n.children ?? []).flatMap(all)], srcOf = (e: Any) => all(tree(e)).find((n) => n.picture)?.src;
      for (const words of ["Marked", "Before"]) { const item = of((e) => e.name === "li" && e.texts.some((t: Any) => t.lines[0].words.includes(words))), sign = all(tree(item)).find((n) => n.picture); expect(sign, words).toMatchObject({ picture: "icon", src: "in the page" }); expect(sign.box.slice(2), words).toEqual([16, 16]); }
      expect(of((e) => e.attrs.id === "gone").shown).toBe(false); const half = all(tree(of((e) => e.attrs.id === "round"))).find((n) => n.fill === "#123456"); expect(half.cut).toEqual({ box: [0, 0, 100, 40], radius: 12 });
      expect(srcOf(of((e) => e.attrs.class === "p"))).toBe("https://made-up.example/ground.png"); expect(srcOf(of((e) => e.name === "img"))).toBe("https://made-up.example/logo.png"); expect(els.filter((e) => e.name === "svg").map(srcOf)).toEqual([expect.stringContaining("/signs.svg#logo"), "in the page"]);
      const parts = findParts(els, size) as Any[], tabs = parts.find((p) => p.kind === "tabs"), card = parts.find((p) => p.kind === "card" && p.n === 3); expect(JSON.stringify(tree(tabs.el, TAKES_IN.includes(tabs.kind) ? els : null))).toContain("Fold"); expect(card.f[3]).toBeGreaterThan(78); expect(card.f[3]).toBeLessThan(90);
    });
  }, 60_000);
  it("cuts by a clip what is seen of it and of all that is in it, and keeps a file out of a gradient", async (ctx) => {
    if (!browser) return ctx.skip(); const box = (id: string, css: string, inner = "") => `<div id="${id}" style="width:200px;height:40px;background:#123456;${css}">${inner}</div>`, FILE = "url(https://made-up.example/gradient.png?session=DEMO)";
    await phone(`${box("half", "clip-path:inset(50% 0 0)")}${box("none", "clip-path:inset(50%)")}${box("reckoned", "clip-path:inset(calc(100% - 30px) 0 0)")}${box("small", "transform:scale(.95);clip-path:inset(0 0 100% 0)")}${box("shut", "transform:scale(.9);clip-path:inset(100%)")}${box("whole", "transform:scale(.95);clip-path:inset(0)")}${box("turned", "transform:rotate(4deg);clip-path:inset(10px)", "Who knows <b>how much</b>")}${box("folded", "clip-path:inset(0 0 100% 0)", `<div id="fixed" style="position:fixed;top:10px;left:10px;width:100px;height:30px;background:#654321">Search</div>`)}${box("open", "overflow:hidden", `<div id="free" style="position:fixed;top:300px;left:10px;width:100px;height:30px;background:#654321">Help</div>`)}${box("both", `background-image:linear-gradient(rgb(1, 2, 3), rgb(4, 5, 6)), ${FILE}`)}${box("file", `background-image:${FILE}`)}`, async (on) => {
      const { els } = await painted(on), of = (id: string) => els.find((e: Any) => e.attrs.id === id), seen = (id: string) => [of(id).shown, ...of(id).vis.slice(2)];
      expect(seen("half")).toEqual([true, 200, 20]); expect(of("none").shown).toBe(false); expect(seen("reckoned")).toEqual([true, 200, 30]); expect(of("small").shown).toBe(false); expect(of("shut").shown).toBe(false); expect(seen("whole")).toEqual([true, 190, 38]); expect(of("turned").shown).toBe(false); expect(leftOut(els)).toEqual([expect.stringMatching(/^div "Who knows how much", 20\d × 5\dpx, inset\(10px\)$/)]); expect(of("fixed").shown).toBe(false); expect(seen("free")).toEqual([true, 100, 30]);
      const both = treeOf(of("both"), of("both").vis) as Any, file = treeOf(of("file"), of("file").vis) as Any; expect(both.gradient).toBe("linear-gradient(rgb(1, 2, 3), rgb(4, 5, 6))"); expect(file.gradient).toBeUndefined(); expect(file.src).toContain("gradient.png"); expect(drawnLayers('url("a,(b.png"), none, radial-gradient(rgb(1, 2, 3), rgba(0, 0, 0, 0) 40%)')).toBe("radial-gradient(rgb(1, 2, 3), rgba(0, 0, 0, 0) 40%)");
    });
  }, 60_000);
  it("ends a card where the last line in it was laid, and counts the gap to the next one from there", async (ctx) => {
    if (!browser) return ctx.skip(); await phone(`<style>.c{display:grid;gap:60px;width:250px}.c div{position:relative;height:100px;font:36px/40px sans-serif}.c i{position:absolute;top:96px;left:0;font:normal 12px/14px sans-serif}</style><div class="c">${["One", "Two", "Three"].map((w) => `<div><b>${w}</b><br>second<i>the small print</i></div>`).join("")}</div>`, async (on) => {
      const { els, size } = await painted(on), card = (findParts(els, size) as Any[]).find((p) => p.kind === "card" && p.n === 3), laid: number = await on.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector(".c i")!); return r.getBoundingClientRect().bottom - document.querySelector(".c div")!.getBoundingClientRect().top; });
      expect(laid).toBeGreaterThan(105); expect(laid).toBeLessThan(114); expect(Math.abs(card.f[3] - laid)).toBeLessThan(0.6); expect(Math.abs(card.stands.down - (160 - laid))).toBeLessThan(0.6);
    });
  }, 60_000);
  it("tells the whole of a ring that comes up, and the colour of a layer that comes in", async (ctx) => {
    if (!browser) return ctx.skip(); await phone('<style>button{position:relative;margin:20px;width:300px;height:50px;border:0;background:#ffeb00;color:#060b11}button::after{content:"";position:absolute;inset:0;background:rgba(6,11,17,.06);opacity:0}button:active::after{opacity:1}button:focus-visible{outline:2px solid;outline-offset:1px}</style><button>Start now</button>', async (on) => {
      const { els, session } = await painted(on), { button } = await statesOf(session, on, mainControls(els) as Any, true) as Any; expect(button.pressed).toEqual([{ on: "after", what: "opacity", from: "0", to: "1", of: "rgba(6, 11, 17, 0.06)" }]); expect(button.focus).toEqual(expect.arrayContaining([["outline-style", "solid"], ["outline-color", "rgb(6, 11, 17)"], ["outline-width", "2px"]].map(([what, to]) => expect.objectContaining({ on: "itself", what, to }))));
    });
  }, 60_000);
  it("is photographed whole, however long it is, with its top bar once, and only when it is ours", async (ctx) => {
    for (const site of ["https://oh-my-design.kr", "http://localhost:4186"]) expect(OURS.test(site)).toBe(true); for (const site of ["https://line.me", "https://oh-my-design.kr.example.com", "http://localhost:4186@line.me"]) expect(OURS.test(site), site).toBe(false);
    if (!browser) return ctx.skip(); const dir = mkdtempSync(join(tmpdir(), "omd-fill-shots-")); try { await phone(`<header style="position:sticky;top:0;height:40px;background:#123456"></header>${Array.from({ length: 100 }, (_, k) => `<div style="height:100px;background:rgb(${k * 2},0,0)"></div>`).join("")}<b style="position:fixed;bottom:0;height:50px;width:100%;background:#00ff00"></b>`, async (on) => {
      const { height } = await settle(on); expect(height).toBe(10040); const file = join(dir, "long.png"); await sheet(on, file); const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true }); expect([info.width, info.height]).toEqual([780, height * 2]); expect(info.height).toBeGreaterThan(HIGHEST);
      const at = (y: number) => [...data.subarray(y * 2 * info.width * 3 + 300, y * 2 * info.width * 3 + 303)]; expect(at(20)).toEqual([0x12, 0x34, 0x56]); /* all the way down: a bar that came along would lie on the first lines of every window */ const wrong = []; for (let y = 41; y < height; y += 3) { const band = Math.floor((y - 40) / 100); if (at(y).join() !== [band * 2, 0, 0].join()) wrong.push(y); } expect(wrong).toEqual([]);
      // One that stops a little further down than it was sent leaves no line of nothing, and a picture that is still on its way is told.
      await on.evaluate(() => { document.documentElement.style.scrollSnapType = "y mandatory"; for (let y = 0; y < 2400; y += 836) { const stop = document.createElement("i"); stop.style.cssText = `position:absolute;left:0;top:${y ? y + 2 : 0}px;width:1px;height:1px;scroll-snap-align:start`; document.body.append(stop); } }); const again = await sharp(await picture(on, 390, 2400, 844)).removeAlpha().raw().toBuffer({ resolveWithObject: true }), bare = []; for (let y = 41; y < 2400; y++) if (again.data[y * 2 * 780 * 3 + 301] > 200) bare.push(y); expect(bare).toEqual([]);
    }); await phone("<p>Words</p>", async (on) => { await on.route("**/late.png", () => {}); await on.evaluate(() => { const late = new Image(60, 20); late.src = "https://made-up.example/late.png"; document.body.append(late); }); expect((await settle(on)).missing).toEqual([expect.stringContaining("late.png")]); }); } finally { rmSync(dir, { recursive: true, force: true }); }
  }, 60_000);
  it("is photographed on our own site and nowhere else, whatever leads away from it, and nothing is downloaded", async (ctx) => {
    if (!browser) return ctx.skip(); const asked: string[] = [], saved: unknown[] = [], dir = mkdtempSync(join(tmpdir(), "omd-fill-away-")), server = createServer((request, response) => {
      const { port } = server.address() as { port: number }, there = `http://127.0.0.1:${port}/there`, page = (html: string) => { response.setHeader("content-type", "text/html"); response.end(`<body style="margin:0"><p>Our own page, with enough on it.</p>${html}`); }; asked.push(`${request.headers.host?.split(":")[0]}${request.url}`);
      if (request.url === "/redirect") { response.writeHead(302, { location: there }); response.end(); } else if (request.url === "/script") page(`<script>location.href = "${there}"</script>`); else if (request.url === "/file") { response.writeHead(200, { "content-type": "application/octet-stream", "content-disposition": "attachment; filename=a.bin" }); response.end("x"); } else if (request.url === "/page") page(`<iframe src="/file"></iframe><iframe src="${there}"></iframe>`); else { response.statusCode = 404; response.end(); }
    }), open = browser.newContext; await new Promise<void>((done) => server.listen(0, done)); const site = `http://localhost:${(server.address() as { port: number }).port}`;
    browser.newContext = async (options: Any) => { const context = await open(options); context.on("page", (p: Any) => p.on("download", async (d: Any) => saved.push(await d.failure()))); return context; }; try {
      for (const way of ["/redirect", "/script"]) await expect(shoot(browser, site + way, 390, join(dir, "away")), way).rejects.toThrow("leads away, to http://127.0.0.1"); expect(existsSync(join(dir, "away.png"))).toBe(false); await expect(shoot(browser, "https://made-up.example/", 390, join(dir, "away"))).rejects.toThrow("no page of ours");
      await shoot(browser, `${site}/page`, 390, join(dir, "ours")); expect(existsSync(join(dir, "ours.png"))).toBe(true); expect(asked).toContain("localhost/file"); expect(saved.every(Boolean)).toBe(true); expect(asked.filter((a) => a.endsWith("/there"))).toEqual([]);
    } finally { browser.newContext = open; server.close(); rmSync(dir, { recursive: true, force: true }); }
  }, 60_000);
  it("reads letters that a gradient is seen through, and draws them so", async (ctx) => {
    if (!browser) return ctx.skip(); await phone('<button style="display:block;margin:20px;width:300px;height:46px;border:0;border-radius:16px;background:#fff;box-shadow:0 0 0 1px #000;color:#fff"><span style="background:linear-gradient(90deg, rgb(20, 212, 244), rgb(167, 15, 255));-webkit-background-clip:text;-webkit-text-fill-color:transparent">Try it</span></button>', async (on) => {
      const { els } = await painted(on), button = els.find((e) => e.name === "button"), [words] = treeOf(button, button.vis)!.children as Any[]; expect(words.text.color).toBe("linear-gradient(90deg, rgb(20, 212, 244), rgb(167, 15, 255))");
    });
    const html = drawing(["- part: 300px × 46px · content in the middle · row", '  - text "Try it": 15px/700 line 18px · linear-gradient(90deg, rgb(20, 212, 244), rgb(167, 15, 255))'].join("\n"), look, kept)!.html; await lay(html); const style = await page.evaluate(() => { const s = getComputedStyle(document.querySelector("span")!); return [s.backgroundClip, s.backgroundImage, s.color]; }); expect(style).toEqual(["text", "linear-gradient(90deg, rgb(20, 212, 244), rgb(167, 15, 255))", "rgba(0, 0, 0, 0)"]);
  }, 60_000);
  it("stands on the colour one sees: that of the body where it hides the root's, and words lie over what is set behind them, not over what is set before", async (ctx) => {
    if (!browser) return ctx.skip(); const ground = async (html: string) => { let it_: Any; await phone(html, async (on) => { it_ = await painted(on); }); return it_; };
    expect((await ground('<style>html{background:#f6f7f9}body{background:#fff;min-height:100vh}</style><p style="margin:40px">Words</p>')).ground).toBe("#ffffff"); const narrow = await ground('<style>html{background:#f6f7f9}body{background:#fff;width:200px;height:200px}</style><p style="margin:40px">Words</p>'); expect(narrow.ground).toBe("#f6f7f9"); expect(narrow.els.find((e: Any) => e.name === "p").on).toBe("#ffffff"); expect((await ground('<style>html{background:#f6f7f9}</style><p>Words</p>')).ground).toBe("#f6f7f9");
    const { els } = await ground('<div id="a" style="position:relative;z-index:0;margin:40px;width:200px;height:40px;background:#eee">Words<i style="position:absolute;inset:0;z-index:-1;background:#123456"></i><u style="position:absolute;right:0;top:0;width:20px;height:40px;z-index:1;background:#fff"></u></div>'), a = els.find((e: Any) => e.attrs.id === "a"), z = (name: string) => els.find((e: Any) => e.name === name).z; expect(a.z).toBeLessThan(z("i")); expect(z("i")).toBeLessThan(a.texts[0].z); expect(a.texts[0].z).toBeLessThan(z("u"));
  }, 60_000);
  it("keeps no address of whoever looks at it, whole, in pieces, in a field or in a name", async (ctx) => {
    for (const [said, kept] of [["203.0.113.7", "000.0.000.0"], ["from 203.0.113.7, 198.51.100.24.", "from 000.0.000.0, 000.00.000.00."], ["2001:db8::1", "0000:000::0"], ["v1.2.3", "v1.2.3"], ["2026.01.02 12:30:45", "2026.01.02 12:30:45"], ["a::before", "a::before"], ["1.2.3.4.5", "1.2.3.4.5"]]) expect(withoutAddress(said)).toBe(kept);
    if (!browser) return ctx.skip(); await phone('<title>You are 203.0.113.7</title><p>Your address is 203.0.113.7</p><p><b>198.51.</b><span>100.24</span></p><input value="203.0.113.9" aria-label="from 203.0.113.9"><div id="h"></div><script>h.attachShadow({mode:"open"}).innerHTML="<p>203.0.113.5</p>"</script>', async (on) => {
      await coverAddresses(on); const all: string = await on.evaluate(() => [document.title, document.body.innerText, document.querySelector("input")!.value, document.querySelector("input")!.getAttribute("aria-label"), document.querySelector("#h")!.shadowRoot!.textContent].join("|")); expect(all).not.toMatch(/203\.0|198\.51|113\.|100\.24/); expect(all).toContain("Your address is 000.0.000.0"); expect(all).toContain("000.00.000.00");
    });
  }, 30_000);
  it("and is not read when nothing opens", async (ctx) => { if (!browser) return ctx.skip(); await phone("<button>Open the sheet</button>", async (on) => { await expect(pressFirst(on, "Open the sheet", ["sheet"], 600)).rejects.toThrow("nothing of sheet"); await expect(pressFirst(on, "Another word", ["sheet"])).rejects.toThrow(); }); }, 30_000);
});

describe("a drawing in a browser", () => {
  it("tells words that a picture slid over, and no words that stand on one", async (ctx) => {
    if (!page) return ctx.skip(); const sheetOf = (left: number) => `<section style="position:relative"><h2>Card</h2><div class="fit" style="position:relative;width:300px;height:100px"><span style="position:absolute;left:10px;top:10px">1</span><div style="position:absolute;left:${left}px;top:0;width:200px;height:100px"><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" style="position:absolute;inset:0;width:100%;height:100%"><span style="position:absolute;left:20px;top:40px">On it</span></div></div></section>`;
    await page.setContent(sheetOf(40)); expect(await page.evaluate(covered)).toEqual([]); await page.setContent(sheetOf(12)); expect(await page.evaluate(covered)).toEqual([["Card", "1"]]);
  });
  it("has words that are pushed to the foot of a picture at its foot, and those at the head at its head", async (ctx) => {
    if (!page) return ctx.skip(); await lay(drawing(["- part: 440px × 400px", "  - picture (photo: scene of a lane, tall, by the company): full × 400px · pad 20px 20px 30px · pushed apart", '    - text "Beta": 14px/400 line 20px · #ffffff', '    - text "What it is": 14px/400 line 20px · #ffffff'].join("\n"), look, kept)!.html);
    const [head, foot] = await texts(); expect([head.words, foot.words]).toEqual(["Beta", "What it is"]); expect(head.top).toBeGreaterThanOrEqual(18); expect(head.bottom).toBeLessThan(45); expect(foot.bottom).toBeGreaterThan(360); expect(foot.bottom).toBeLessThanOrEqual(372);
  });
  it("shows the site's own words whole in a row that is too narrow, and shortens the sample", async (ctx) => {
    if (!page) return ctx.skip(); await lay(drawing(["- part: 200px × 40px · gap 16px · row", '  - text "Featured": 14px/400 · #111111', '  - 2 × text "SaaS | AI": 14px/400 · #111111', "  - text (name of the thing): 14px/400 · #111111"].join("\n"), look, kept)!.html);
    const all = await texts(); expect(all.map((t) => [t.words, t.whole])).toEqual([["Featured", true], ["SaaS", true], ["AI", true], ["Name of the thing", false]]); all.slice(1).forEach((t, i) => expect(t.left).toBeGreaterThan(all[i].right));
  });
  it("stands a tick at the first line of words that turn over, and each line of a title laid in the middle in the middle", async (ctx) => {
    if (!page) return ctx.skip(); const long = { item: [{ en: "An item whose words are far too many for a single line of this part", ko: "" }], title: [{ en: "New and short", ko: "" }] }, show = (lines: string[]) => lay(drawing(lines.join("\n"), { ...look, samples: long }, kept)!.html);
    await show(["- part: 260px × 80px · gap 16px · row", "  - icon (check, light): 12px × 10px · #333333 · at the first line", "  - text (item): 15px/400 line 24px · #111111 · 2 lines"]); const [tick, words] = await page.evaluate(() => [document.querySelector("i")!, document.querySelector("span")!].map((e) => { const b = e.getBoundingClientRect(); return [b.top, b.height]; })); expect(words[1]).toBe(48); expect(tick[0] + tick[1] / 2).toBeCloseTo(words[0] + 12, 0);
    await show(["- part: 390px × 200px", "  - box: full × 40px · fill #eeeeee", "  - text (title): 44px/700 line 48px · #111111 · 2 lines · laid over at bottom 20px middle"]); const lines = await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector("span")!); return [...r.getClientRects()].map((b) => (b.left + b.right) / 2); }); expect(lines.length).toBeGreaterThan(1); for (const middle of lines) expect(Math.abs(middle - 195)).toBeLessThan(8);
  });
  it("shows a centred name whole that is a hair wider than its column, in the middle", async (ctx) => {
    if (!page) return ctx.skip(); const at = async (w: number) => { await lay(drawing([`- part: ${w}px × 60px`, "  - text (name): 15px/500 line 15px · #111111 · centre"].join("\n"), look, kept)!.html); return (await texts())[0]; }, wide = await at(300), need = wide.right - wide.left; expect((wide.left + wide.right) / 2).toBeCloseTo(150, 0);
    const tight = await at(Math.floor(need) - 1); expect(tight.whole).toBe(true);
  });
  it("leaves the room between two that are pushed apart as wide as the gap, in a row and in a column", async (ctx) => {
    if (!page) return ctx.skip(); const look_ = { ...look, samples: { line: [{ en: "A sentence that is much longer than the room it has in this row", ko: "" }] } }, at = () => page.evaluate(() => { const [first, last] = [...document.querySelectorAll("[data-x] > *")].filter((e) => !/^flex:1/.test(e.getAttribute("style") ?? "")).map((e) => e.getBoundingClientRect()); return { room: [last.left - first.right, last.top - first.bottom], end: [last.right, last.bottom] }; }), show = (lines: string[]) => lay(drawing(lines.join("\n"), look_, kept)!.html.replace("<div", "<div data-x"));
    await show(["- part: 300px × 40px · gap 20px · pushed apart · row", "  - text (line): 14px/400 line 20px · #111111", "  - box: 20px × 20px · fill #111111"]); expect(await at()).toMatchObject({ room: [20, expect.anything()], end: [300, expect.anything()] });
    await show(["- part: 300px × 120px · gap 20px · pushed apart", "  - box: 40px × 80px · fill #cccccc", "  - box: 20px × 20px · fill #111111"]); expect(await at()).toMatchObject({ room: [expect.anything(), 20], end: [expect.anything(), 120] });
  });
  it("has the room for the two lines of SOCAR's service card that was measured there", async (ctx) => {
    if (!page) return ctx.skip(); const { html } = await partOf("socar", "Service card, desktop"); await lay(html); for (const t of await texts()) expect(t.whole, t.words).toBe(true);
    const room: number = await page.evaluate(() => { const spans = [...document.querySelectorAll("span")]; for (const e of spans) e.textContent = "word ".repeat(60); return spans[0].parentElement!.getBoundingClientRect().width; }); expect(room).toBeGreaterThan(152.4);
  });
  it("shows the check of a finished step in KRDS on its grey disc", async (ctx) => {
    if (!page) return ctx.skip(); const { html } = await partOf("krds", "Steps of an application, KRDS component"); await lay(html);
    const seen = async (x: number) => { const { data } = await sharp(await page.screenshot({ clip: { x, y: 0, width: 20, height: 20 } })).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let light = 0, grey = 0; for (let y = 4; y < 16; y++) for (let k = 4; k < 16; k++) { const i = (y * 20 + k) * 3, v = data[i]; if (v > 200) light++; else if (Math.abs(v - 0x6d) < 12) grey++; } return { light, grey }; };
    for (const x of [0, 284, 568]) { const { light, grey } = await seen(x); expect(light, `the check at ${x}`).toBeGreaterThan(5); expect(grey, `the disc at ${x}`).toBeGreaterThan(60); }
  });
  it("has the hearts of 29CM's three goods under each other, however long the names are", async (ctx) => {
    if (!page) return ctx.skip(); const { html } = await partOf("29cm", "Story with goods, desktop"); await lay(html);
    const hearts: number[] = await page.evaluate(() => [...document.querySelectorAll("svg")].map((e) => e.getBoundingClientRect().left)); expect(hearts).toHaveLength(3); expect(Math.max(...hearts) - Math.min(...hearts)).toBeLessThan(1);
  });
});
