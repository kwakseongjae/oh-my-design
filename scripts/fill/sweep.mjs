#!/usr/bin/env node
/**
 * Read whole pages as they are painted, one visit a screen, no model, no window.
 *
 *   node scripts/fill/sweep.mjs <plan.json> [--only <screen,…>]
 *
 * plan.json: { "id", "locale", "surfaces": [{ "id", "url", "viewport": "phone" | "desktop", "why" }] }. On a page where a company
 * documents its system also "kind": "design-system", "parts": the classes to cut out, and "press": the words on the button that
 * opens them, a dialog or a sheet; nothing is pressed anywhere else. "controls": the words of other buttons whose states are to be
 * read beside those of the main one. For each screen it writes
 * <plan folder>/sweep/<screen>/: sweep.json (page-read.mjs), view.png (the window), page.png (the whole page, without what
 * stays in place) and parts/<n>.png, each cut from the same picture the data was read beside: the page stands still for both.
 * The same visit gives the screen archive its first screen: <plan folder>/screens/<width>/<screen>.png at twice the size, its
 * elements, and walk.json with address, title and time, in the shape tools/screen-archive reads. Pictures of other companies'
 * screens stay outside the repository; what is published, and what is masked, is decided there.
 * The browser says what it is, and a site is asked before each request, also on the way to another address (open-browser.mjs).
 * A page that refuses or fails is written down as that, in its sweep.json or, where it was read before, in tried.json beside what
 * was read then, and the run ends with 3 or 1. Nothing is taken away before the new reading is whole. One that has refused is not
 * opened again before a person has taken its record away, and one run at a time works in a folder (visits.mjs).
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { beforeOpening, launchBrowser, openUrl, phoneAgent, Refused, REFUSED_EXIT } from "../../web/scripts/lib/open-browser.mjs";
import { WEB } from "./page-model.mjs";
import { mostSeen, sketchAll } from "./icons.mjs";
import { beside, moveTo, picture } from "./shots.mjs";
import { dayOf } from "./day.mjs";
import { alone, refusedBefore, writeWhole } from "./visits.mjs";
import { elementsOf, faceOf, findFixed, findNamed, findParts, leftOut, lineage, mainControls, onPlate, paintPage, plateOf, readLayout, readPictures, readSurfaces, readTexts, saying, staysInPlace, STYLES, TAKES_IN, treeOf } from "./page-read.mjs";

const sharp = createRequire(join(WEB, "package.json"))("sharp");
const LONGEST = 12000, SCALE = 2;

export const snapshot = (session) => session.send("DOMSnapshot.captureSnapshot", { computedStyles: STYLES, includePaintOrder: true });
/** Nothing moves between the data and the picture: timers stop, films and animations stand. */
const stand = (page) => page.evaluate(() => { const last = setTimeout(() => {}); for (let i = 0; i <= last; i++) { clearTimeout(i); clearInterval(i); } window.requestAnimationFrame = () => 0; addEventListener("scroll", (e) => e.stopImmediatePropagation(), true); for (const v of document.querySelectorAll("video")) v.pause(); }).then(() => page.waitForTimeout(700)).then(() => page.evaluate(() => { for (const a of document.getAnimations()) a.pause(); }));
const cut = (image, [x, y, w, h], max) => { const left = Math.max(0, Math.round(x * SCALE)), top = Math.max(0, Math.round(y * SCALE)); return sharp(image).extract({ left, top, width: Math.max(1, Math.min(max.w * SCALE - left, Math.round(w * SCALE))), height: Math.max(1, Math.min(max.h * SCALE - top, Math.round(h * SCALE))) }); };
/** The ink of a sign and where its shape stands in its box: what differs from the colour just outside the box, or, on a plate that ends there, from the plate just inside its edge. */
export const sign = async (image, box, max, over = [], plate) => {
  const { data, info } = await cut(image, box, max).removeAlpha().raw().toBuffer({ resolveWithObject: true }), { width: w, height: h } = info, at = (x, y) => [0, 1, 2].map((i) => data[(y * w + x) * 3 + i]), on = (x, y, from) => onPlate(plate, [box[0] + (x + 0.5) / SCALE, box[1] + (y + 0.5) / SCALE], plate.line + from);
  const edge = []; if (plate) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y, 1) && !on(x, y, 2.5)) edge.push(at(x, y));
  const around = edge.length ? mostSeen(edge) : await tones(image, [box[0] - 2, box[1] - 2, box[2] + 4, box[3] + 4], max), ground = [1, 3, 5].map((i) => parseInt(around.slice(i, i + 2), 16));
  const pale = []; let x0 = w, y0 = h, x1 = -1, y1 = -1; const inks = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if ((edge.length && !on(x, y, 1)) || over.some((b) => x > (b[0] - box[0]) * SCALE - 6 && x < (b[0] + b[2] - box[0]) * SCALE + 6 && y > (b[1] - box[1]) * SCALE - 4 && y < (b[1] + b[3] - box[1]) * SCALE + 4)) continue; const c = at(x, y), d = Math.abs(c[0] - ground[0]) + Math.abs(c[1] - ground[1]) + Math.abs(c[2] - ground[2]); if (!edge.length && d >= 9) pale.push([x, y, d < 60 ? c : null]); if (d < 60) continue; inks.push([d, c]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (!inks.length) return null; const most = inks.reduce((n, [d]) => Math.max(n, d), 0);
  const shape = [x0, y0, x1 - x0 + 1, y1 - y0 + 1], disc = paleDisc(pale, shape, [w, h]); return { ink: mostSeen(inks.filter(([d]) => d > most / 2).map(([, c]) => c)), shape: shape.map((n) => n / SCALE), ...(disc ? { disc: { ...disc, box: disc.box.map((n) => n / SCALE), radius: disc.radius / SCALE } } : {}) };
};
/**
 * A pale disc or tile that is drawn into the picture of a sign, under its ink: its frame, its corner and its colour as it is seen,
 * with every transparency in it. Null where nothing of one colour lies all around the ink, over most of the picture's own frame.
 */
function paleDisc(points, [sx, sy, sw, sh], frame) {
  const under = points.filter(([, , c]) => c).map(([, , c]) => c); if (!under.length) return null; const xs = points.map(([x]) => x), ys = points.map(([, y]) => y), least = (v) => v.reduce((a, b) => Math.min(a, b)), most = (v) => v.reduce((a, b) => Math.max(a, b)), x = least(xs), y = least(ys), w = most(xs) - x + 1, h = most(ys) - y + 1, full = points.length / (w * h);
  const fill = mostSeen(under), want = [1, 3, 5].map((i) => parseInt(fill.slice(i, i + 2), 16)), even = under.filter((c) => c.every((v, i) => Math.abs(v - want[i]) <= 3)).length / under.length, room = 2 * SCALE;
  if (w < frame[0] * 0.6 || h < frame[1] * 0.6 || w < 16 * SCALE || h < 16 * SCALE || full < 0.74 || even < 0.8 || under.length < w * h * 0.35 || sx - x < room || sy - y < room || x + w - sx - sw < room || y + h - sy - sh < room) return null;
  // Its edge fades out: one that ends with the frame has the size of the frame. What a round corner leaves out of each square of its size is the same share of it, whatever the size.
  const whole = x <= SCALE && y <= SCALE && x + w >= frame[0] - SCALE && y + h >= frame[1] - SCALE, half = Math.min(...(whole ? frame : [w, h])) / 2, corner = Math.sqrt(((1 - full) * w * h) / (4 - Math.PI));
  return { box: whole ? [0, 0, ...frame] : [x, y, w, h], fill, radius: corner > half * 0.92 ? half : corner < SCALE ? 0 : corner };
}
/** The colour that is seen most along the edge of a box; of a box larger than a part, `but` the part itself: at the edge of the window there is nothing beside it on that side. */
export const tones = async (image, box, max, least = 0, but) => { const { data, info } = await cut(image, box, max).removeAlpha().raw().toBuffer({ resolveWithObject: true }), { width: w, height: h } = info, n = new Map(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x += y < 2 || y > h - 3 ? 1 : w - 1 || 1) { if (but && onPlate(but, [Math.max(0, box[0]) + (x + 0.5) / SCALE, Math.max(0, box[1]) + (y + 0.5) / SCALE])) continue; const k = (y * w + x) * 3, c = [0, 1, 2].map((i) => data[k + i]), key = c.map((v) => v >> 3).join(); const v = n.get(key) ?? n.set(key, { c, n: 0 }).get(key); v.n++; } const all = [...n.values()]; if (!all.length) return null; const { c, n: most } = all.sort((a, b) => b.n - a.n)[0]; if (all.reduce((sum, v) => sum + v.n, 0) * least > most) return null; return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); };
const tone = async (image, box, max) => { const { data } = await cut(image, box, max).removeAlpha().resize(1, 1, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true }); return "#" + [...data.slice(0, 3)].map((n) => n.toString(16).padStart(2, "0")).join(""); };

/**
 * What the stylesheet does to a control under a pointer, pressed and in keyboard focus. Nothing is pressed or written: the
 * browser is told to treat it so, and a field is given the focus. What differs is read on the control, on its label, on its
 * ::before and ::after and on the four boxes around it. No hover from a phone page: it is made for touch.
 */
export async function statesOf(session, page, { button, field, more = /** @type {any[]} */ ([]) }, phone) {
  await session.send("DOM.enable"); await session.send("CSS.enable"); await session.send("DOM.getDocument", { depth: 0 });
  const out = {}, KEYS = ["background-color", "background-image", "color", "border-top-color", "border-bottom-color", "border-top-width", "border-bottom-width", "box-shadow", "opacity", "transform", "outline-style", "outline-color", "outline-width", "outline-offset", "text-decoration-line", "filter"];
  for (const [what, el] of [["button", button], ["field", field], ...more.map((el) => ["more", el])]) {
    if (!el) continue;
    const { nodeIds: [nodeId] } = await session.send("DOM.pushNodesByBackendIdsToFrontend", { backendNodeIds: [el.node] }), { object } = await session.send("DOM.resolveNode", { backendNodeId: el.node });
    const look = async () => (await session.send("Runtime.callFunctionOn", { objectId: object.objectId, returnByValue: true, arguments: [{ value: KEYS }], functionDeclaration: `function (keys) {
      const read = (e, p) => { const s = getComputedStyle(e, p); return p && (s.content === "none" || s.content === "normal") ? {} : Object.fromEntries(keys.map((k) => [k, s.getPropertyValue(k)])); }, o = { itself: read(this), before: read(this, "::before"), after: read(this, "::after") };
      const label = [...this.querySelectorAll("*")].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())); if (label) o.label = read(label);
      for (let e = this.parentElement, i = 1; e && e !== document.body && i <= 4; e = e.parentElement, i++) o["around " + i] = read(e); return o; }` })).result.value;
    const rest = await look(), /* a ring that comes up is told whole, also what of it was set before: its colour is often that of the letters */ seen = (a, b) => Object.entries(b).flatMap(([on, now]) => Object.entries(now).filter(([k, v]) => (a[on]?.[k] !== v || (/^outline-/.test(k) && a[on]?.["outline-style"] !== now["outline-style"])) && !(k === "color" && on.startsWith("around")) && !(/^outline-(?:color|width|offset)$/.test(k) && now["outline-style"] === "none") && !(/^border-(top|bottom)-color$/.test(k) && now[k.replace("color", "width")] === "0px")).map(([k, v]) => ({ on, what: k, from: a[on]?.[k], to: v, /* a layer that comes in is in a colour it had before */ ...(k === "opacity" && /^(?:before|after)$/.test(on) && !/, 0\)$/.test(now["background-color"]) ? { of: now["background-color"] } : {}) }))).filter((d) => d.from !== undefined || !/^(?:none|0px|1|rgba\(0, 0, 0, 0\))$/.test(d.to) && /background|shadow|border/.test(d.what));
    const states = {}; for (const [name, classes] of [...(phone ? [] : [["hover", ["hover"]]]), ["pressed", phone ? ["active"] : ["hover", "active"]], ["focus", ["focus", "focus-visible"]]]) {
      if (name === "focus" && what === "field") await session.send("DOM.focus", { backendNodeId: el.node }).catch(() => {}); else await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: classes });
      await page.waitForTimeout(450); states[name] = seen(rest, await look());
      if (name === "focus" && what === "field") await session.send("Runtime.callFunctionOn", { objectId: object.objectId, functionDeclaration: "function () { this.blur(); }" }); else await session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] }); await page.waitForTimeout(300);
    }
    const face = faceOf(el), read = { words: (saying(el) || el.attrs.placeholder || el.attrs["aria-label"] || "").slice(0, 30), w: el.b[2], h: el.b[3], nodes: lineage(el), /* its fill is that of its ::before */ ...(face === el ? {} : { face: face.pseudo }), ...states }; if (what === "more") (out.more ??= []).push(read); else out[what] = read;
  }
  return out;
}

/** Links, controls, headings and pictures of the window with what they are drawn in: the list link-tokens.mjs matches to a reference. */
function elementsIn() {
  const kinds = { a: "link", button: "button", input: "field", textarea: "field", select: "select", img: "image", h1: "heading1", h2: "heading2", h3: "heading3", nav: "nav", header: "header", footer: "footer" }, out = [], set = (v) => v && v !== "0px";
  for (const el of document.querySelectorAll("a[href],button,input:not([type=hidden]),textarea,select,[role=button],[role=tab],[role=dialog],[role=search],h1,h2,h3,img,nav,header,footer")) {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el); if (out.length >= 500) break; if (r.width <= 1 || r.height <= 1 || r.top > innerHeight || s.visibility === "hidden" || s.display === "none" || +s.opacity <= 0.05) continue;
    out.push({ type: el.getAttribute("role") || (kinds[el.tagName.toLowerCase()] ?? el.tagName.toLowerCase()), label: (el.getAttribute("aria-label") || el.getAttribute("alt") || el.getAttribute("placeholder") || el.innerText || el.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 80), ...(el.tagName === "A" ? { href: String(el.href).slice(0, 200) } : {}),
      style: { color: s.color, ...(s.backgroundColor !== "rgba(0, 0, 0, 0)" ? { background: s.backgroundColor } : {}), ...(set(s.borderTopWidth) && s.borderTopStyle !== "none" ? { border: s.borderTopColor } : {}), ...(set(s.borderTopLeftRadius) ? { radius: s.borderTopLeftRadius } : {}), fontSize: s.fontSize, fontWeight: s.fontWeight, fontFamily: s.fontFamily.split(",")[0].replace(/["']/g, "").trim() }, x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) });
  }
  return out;
}
const outside = (dir) => { try { execFileSync("git", ["-C", dir, "rev-parse", "--is-inside-work-tree"], { stdio: "pipe" }); return false; } catch { return true; } };
/** The window of a sweep as a still of the screen archive. Never inside a repository. */
export function keep(home, plan, surface, data) {
  const width = data.page.width, dir = join(home, "screens", String(width)); mkdirSync(dir, { recursive: true }); if (!outside(dir)) throw new Error(`${dir} is inside a git work tree; stills are kept outside repositories`);
  copyFileSync(join(home, "sweep", surface.id, "view.png"), join(dir, `${surface.id}.png`)); copyFileSync(join(home, "sweep", surface.id, "elements.json"), join(dir, `${surface.id}.elements.json`));
  const file = join(home, "screens", "walk.json"), walk = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { slug: plan.id, name: plan.id, reference: plan.id, platform: "web", origin: new URL(plan.surfaces[0].url).origin, browser: "Chrome without a window, signed out", records: [] };
  const { userAgent } = data, record = { key: surface.id, type: surface.type ?? null, title: data.page.title, note: surface.why ?? null, state: null, patterns: [], width, viewport: { width, height: data.page.fold }, scale: SCALE, userAgent, requested: surface.url, url: data.url, status: data.status, shotAt: data.shotAt, steps: [], errors: [], blocked: false };
  walk.shot = data.shotAt.slice(0, 10); walk.records = [...walk.records.filter((r) => r.key !== surface.id || r.width !== width), record]; writeFileSync(file, JSON.stringify(walk, null, 1) + "\n");
}

/** Presses the first button with these words, the system's plain example, and waits until the parts that were asked for have come and stand still. */
export async function pressFirst(page, words, names, most = 8000) {
  const url = page.url(), where = () => page.evaluate((names) => JSON.stringify(names.flatMap((name) => [...document.getElementsByClassName(name)].map((e) => { const { x, y, width, height } = e.getBoundingClientRect(); return [x, y, width, height, getComputedStyle(e).opacity]; }))), names), before = await where();
  await page.locator("button:visible, [role=button]:visible").filter({ hasText: new RegExp(`^\\s*${words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`) }).first().click({ timeout: 5000 });
  for (let last = before, still = 0, passed = 0; still < 3; passed += 200) { if (passed > most) throw new Error(`"${words}" was pressed, and nothing of ${names.join(", ")} came to stand still`); await page.waitForTimeout(200); const now = await where(); still = now !== before && now === last ? still + 1 : 0; last = now; }
  if (page.url() !== url) throw new Error(`"${words}" leads to another page`);
}
const ADDRESS = /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?!\.?\d)|(?<![\w:])(?:[0-9a-f]{0,4}:){2,7}[0-9a-f]{0,4}(?![\w:])/gi;
/** Words with every network address in them written over: a page for developers shows its visitor the one they come from. As long as it was, so that nothing moves. A time of day is none. */
export const withoutAddress = (words) => words.replace(ADDRESS, (at) => (at.includes(":") && !(at.split(":").length === 8 || (at.includes("::") && /[0-9a-f]{2}/i.test(at))) ? at : at.replace(/[0-9a-f]/gi, "0")));
/** Writes over the addresses a page shows, in its words, also those put together from several pieces, in its fields and in what it says to a reader of screens. */
export const coverAddresses = (page) => page.evaluate(`(() => { const ADDRESS = ${ADDRESS}, withoutAddress = ${withoutAddress};
  (function all(root) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = []; for (let n = walk.nextNode(); n; n = walk.nextNode()) if (!/^(?:SCRIPT|STYLE)$/.test(n.parentElement?.tagName)) nodes.push(n);
    const over = (list) => { const was = list.map((n) => n.data).join(""), now = withoutAddress(was); if (now === was) return; let at = 0; for (const n of list) { const { length } = n.data, own = now.slice(at, at + length); at += length; if (own !== n.data) n.data = own; } };
    for (const n of nodes) over([n]); for (const n of nodes) for (let e = n.parentElement, up = 0; e && up < 3 && e.textContent.length < 80; e = e.parentElement, up++) over(nodes.filter((o) => e.contains(o)));
    for (const e of root.querySelectorAll("*")) { for (const k of ["aria-label", "alt", "title", "placeholder", "value", "data-omd-field"]) { const v = e.getAttribute(k); if (v && withoutAddress(v) !== v) e.setAttribute(k, withoutAddress(v)); } if (typeof e.value === "string" && /^(?:INPUT|TEXTAREA)$/.test(e.tagName) && withoutAddress(e.value) !== e.value) e.value = withoutAddress(e.value); if (e.shadowRoot) all(e.shadowRoot); }
  })(document); if (withoutAddress(document.title) !== document.title) document.title = withoutAddress(document.title); })()`);
/** What a snapshot of the page says, when an address still stands in it: then nothing of the page is kept. */
const addressIn = ({ strings, documents: [{ layout, textBoxes: { layoutIndex } }] }) => [...new Set(layoutIndex)].some((at) => { const words = strings[layout.text[at]] ?? ""; return withoutAddress(words) !== words; });
/** How far down one gets: where something on a phone page is wider than the window, the browser counts a taller window than it shows, and the last rows are never on a picture. */
export const reach = (page, fold) => page.evaluate((fold) => document.documentElement.scrollHeight - Math.max(0, innerHeight - fold), fold);

/**
 * A layout snapshot does not reach into a field. What it says, in which colour and where its lines stand is written on it: the lines as
 * the browser has laid them out, never a height reckoned from the size of the letters. A field whose lines cannot be measured says nothing.
 */
export async function wordsInFields(page, session) {
  await page.evaluate(() => {
    /* a hint is often made pale by its opacity and not by its colour; the browser reckons the two into one, and a colour of another space into bytes */ const probe = document.createElement("i"), inkOf = ({ color, opacity }, by = +opacity) => { if (by === 1 && /^rgba?\(/.test(color)) return color; probe.style.cssText = `display:none!important;color:color(from ${color} srgb r g b / calc(alpha * ${by}))!important`; document.documentElement.append(probe); const ink = getComputedStyle(probe).color; probe.remove(); return ink; };
    for (const e of document.querySelectorAll("input,textarea")) { const words = e.value || e.placeholder; if (!words || /^(?:hidden|checkbox|radio|submit|button|image|file|range|color)$/.test(e.type)) continue; const p = getComputedStyle(e, e.value ? undefined : "::placeholder"); if (+p.opacity < 0.05) continue; e.setAttribute("data-omd-field", JSON.stringify({ words: e.type === "password" && e.value ? "••••" : words, color: e.value ? inkOf(p, 1) : inkOf(p) })); } });
  const { root } = await session.send("DOM.getDocument", { depth: -1, pierce: true }), fields = [], under = (n) => [...(n.children ?? []), ...(n.shadowRoots ?? []), ...(n.contentDocument ? [n.contentDocument] : [])], lettersOf = (n) => (n.nodeType === 3 ? [n] : under(n).flatMap(lettersOf));
  (function find(n) { const at = (n.attributes ?? []).findIndex((v, i) => !(i % 2) && v === "data-omd-field"); if (at >= 0) fields.push({ n, said: JSON.parse(n.attributes[at + 1]) }); else under(n).forEach(find); })(root);
  const boxesOf = (n) => session.send("DOM.getContentQuads", { backendNodeId: n.backendNodeId }).then(({ quads }) => quads.map((q) => { const x = q.filter((_, i) => !(i % 2)), y = q.filter((_, i) => i % 2); return [Math.min(...x), Math.min(...y), Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)]; }), () => /* not laid out */ []);
  for (const { n, said } of fields) {
    const [field] = await boxesOf(n), lines = [];
    for (const letters of lettersOf(n)) for (const b of field ? await boxesOf(letters) : []) { const on = lines.find((l) => Math.abs(l[1] - b[1]) < 2); if (!on) lines.push(b); else { const x = Math.min(on[0], b[0]); on.splice(0, 4, x, on[1], Math.max(on[0] + on[2], b[0] + b[2]) - x, on[3]); } }
    if (!lines.length) { await session.send("DOM.removeAttribute", { nodeId: n.nodeId, name: "data-omd-field" }); continue; }
    /* which words stand on which of several lines nobody says: they are shared out by how wide the lines are */ const wide = lines.reduce((sum, l) => sum + l[2], 0), words = [...said.words]; let to = 0;
    await session.send("DOM.setAttributeValue", { nodeId: n.nodeId, name: "data-omd-field", value: JSON.stringify({ ...said, lines: lines.map((l, i) => { const from = to; to = i === lines.length - 1 ? words.length : Math.round(from + (words.length * l[2]) / wide); return { b: [l[0] - field[0], l[1] - field[1], l[2], l[3]], words: words.slice(from, to).join("") }; }) }) });
  }
}

/** The faces a page had loaded, as its @font-face rules declare them: name, weight, the files they come from, and what those call themselves inside. In one string "DIN 1451 400" would be two things. */
export async function facesOn(page, session) {
  const rules = [], hear = ({ font }) => font && rules.push(font); session.on("CSS.fontsUpdated", hear); await session.send("DOM.enable"); await session.send("CSS.enable"); await page.waitForTimeout(100); session.off("CSS.fontsUpdated", hear); const plain = (name) => name.replace(/^["']|["']$/g, ""), seen = new Map();
  for (const { family, weight } of await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map(({ family, weight }) => ({ family, weight })))) { const name = plain(family), its = rules.filter((r) => plain(r.fontFamily) === name && r.fontWeight === weight), /* with its query: that may be what tells two files apart */ files = its.map((r) => r.src).filter((s) => /^https?:/.test(s)).map((s) => s.replace(/#.*$/, "")), key = `${name}|${weight}`, had = seen.get(key) ?? { family: name, weight, files: [], inside: [] }; had.inside = [...new Set([...had.inside, ...its.map((r) => r.platformFontFamily)])]; had.files = [...new Set([...had.files, ...files])]; seen.set(key, had); } return [...seen.values()];
}
/**
 * What the browser set the letters of each text in, asked text by text: a face that a page has loaded may be for other letters. Each
 * text gets `worn`: a name of its own stack whose file the page had loaded ({ face }), a face of this machine ({ machine }), or one
 * of the page that no name of the stack stands for, or more than one ({ unknown }), with how many letters, spaces too, are in it.
 */
export async function wornOn(session, els, faces) {
  const nodes = new Map(); for (const el of els) for (const t of el.texts) if (t.node) { const had = nodes.get(t.node) ?? { el, texts: [] }; had.texts.push(t); nodes.set(t.node, had); }
  await session.send("DOM.getDocument", { depth: 0 }); const all = [...nodes], same = (a, b) => a.toLowerCase() === b.toLowerCase();
  for (let from = 0; from < all.length; from += 200) {
    const some = all.slice(from, from + 200), { nodeIds } = await session.send("DOM.pushNodesByBackendIdsToFrontend", { backendNodeIds: some.map(([id]) => id) });
    await Promise.all(some.map(async ([, { el, texts }], k) => {
      const { fonts } = nodeIds[k] ? await session.send("CSS.getPlatformFontsForNode", { nodeId: nodeIds[k] }).catch(() => ({})) : {}; if (!fonts?.length) return;
      const stack = el.s("font-family").split(",").map((f) => f.trim().replace(/["']/g, "")), worn = fonts.map(({ familyName, isCustomFont, glyphCount: n }) => {
        if (!isCustomFont) return { machine: familyName, n }; const names = stack.filter((name) => faces.some((f) => same(f.family, name) && f.inside.includes(familyName))), filesOf = (name) => faces.filter((f) => same(f.family, name)).flatMap((f) => f.files);
        /* two names of one file: the first is asked first */ return names.length && names.slice(1).every((name) => filesOf(name).every((file) => filesOf(names[0]).includes(file))) ? { face: names[0], n } : { unknown: familyName, n };
      });
      for (const text of texts) text.worn = worn;
    }));
  }
}
/** What a page lays out larger or smaller than it is written. Inside it the browser gives the boxes as they are seen, and the letters, lines and corners as they were written: two measures in one part. */
export const zoomedIn = (page) => page.evaluate(() => [...document.querySelectorAll("*")].filter((e) => e.currentCSSZoom !== (e.parentElement?.currentCSSZoom ?? 1) && e.getClientRects().length).slice(0, 9).map((e) => `${e.localName}${e.id ? `#${e.id}` : ""} by ${Math.round(e.currentCSSZoom * 1000) / 1000}`));

/** Opens a page as it is read here, once it was asked whether it may be, and does `use` with it while it is open. Resolves { refused } where the site refuses, before or on the way. */
export async function arrive(browser, { url, viewport = "phone", locale = "ko-KR" }, use) {
  const shut = await beforeOpening(url); if (shut) return { refused: shut.message };
  const phone = viewport === "phone", width = phone ? 390 : 1440, fold = phone ? 844 : 1000, context = await browser.newContext({ viewport: { width, height: fold }, locale, deviceScaleFactor: SCALE, ...(phone ? { isMobile: true, hasTouch: true, userAgent: phoneAgent(browser) } : {}) });
  try {
    const page = await context.newPage(), answer = await openUrl(page, url, { waitUntil: "load", timeout: 45000, wait: 2500 });
    // Down once and back, for what loads when it comes into sight.
    await beside(page, async (most) => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, most); y += 500) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 110)); } scrollTo({ top: 0, behavior: "instant" }); }, LONGEST);
    await page.waitForTimeout(900); return await use({ page, context, answer, phone, width, fold });
  } catch (error) { if (error instanceof Refused) return { refused: error.message }; throw error; } finally { await context.close(); }
}
/** `parts`: on a page that documents a system, the classes to cut out; the page around them is not read as design. `press`: the button that opens them. */
export async function sweep(browser, { url, viewport = "phone", kind = "product", locale = "ko-KR", parts: named, press, controls = [] }, out) {
  if (press && (kind !== "design-system" || !named?.length)) throw new Error("only on a page of kind design-system is a button pressed, and for the parts it names");
  const started = Date.now(); return arrive(browser, { url, viewport, locale }, async ({ page, context, answer, phone, width, fold }) => {
    if (press) { await pressFirst(page, press, named); await moveTo(page, 0); }
    const session = await context.newCDPSession(page);
    mkdirSync(join(out, "parts"), { recursive: true });
    await coverAddresses(page);
    await wordsInFields(page, session);
    // Where the visitor is said to be comes from this machine's line, not from the design: it is written over before anything is kept.
    await page.evaluate(() => { const place = /[가-힣]{1,6}(?:특별자치시|특별시|광역시|시|군|구)\s+[가-힣0-9]{1,8}(?:동|읍|면|리|구|가)(?![가-힣])/g, walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.data.length < 60 && place.test(n.data)) n.data = n.data.replace(place, "○○시 ○○동"); else if (/^\s*[가-힣]{2,5}\s*$/.test(n.data) && /^[^가-힣]*-?\d+(?:\.\d+)?\s*°/.test((n.parentElement?.parentElement?.textContent ?? "").trim().replace(/^[가-힣\s]*(?:온도|기온)\s*/, "")) && (n.parentElement.parentElement.textContent.trim().length < 24)) n.data = "○○"; });
    const zoomed = await zoomedIn(page);
    const vars = await page.evaluate(() => { const o = {}; for (const [k, v] of document.documentElement.computedStyleMap()) if (k.startsWith("--")) o[k] = String(v[0]).trim(); return o; });
    const faces = await facesOn(page, session), loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family.replace(/["']/g, "")} ${f.weight}`));

    /* as a visitor meets it: with what stays in place */
    await stand(page); await coverAddresses(page);
    const window_ = { width, height: fold, fold }, first = await snapshot(session); if (addressIn(first)) throw new Error("the page shows a network address, maybe the visitor's, that could not be written over"); const met = elementsOf(first, window_), view = await picture(page, width, fold, fold); await wornOn(session, met, faces); paintPage(met, window_);
    writeFileSync(join(out, "view.png"), view); const elements = await page.evaluate(elementsIn), shotAt = new Date().toISOString();
    /* the page itself: what stays in place would lie over it */
    await page.evaluate(() => { const set = (e, o) => { for (const [k, v] of Object.entries(o)) e.style.setProperty(k, v, "important"); }; (function hide(root) { for (const e of root.querySelectorAll("*")) { const at = getComputedStyle(e).position; if (at === "fixed") set(e, { visibility: "hidden", opacity: "0" }); else if (at === "sticky") set(e, { position: "relative", top: "auto", bottom: "auto", left: "auto", right: "auto" }); if (e.shadowRoot) hide(e.shadowRoot); } })(document); }); await moveTo(page, 0);
    const tall = await reach(page, fold), height = Math.min(tall, LONGEST); await page.waitForTimeout(150);
    const size = { width, height, fold }, second = await snapshot(session); if (addressIn(second)) throw new Error("the page shows a network address, maybe the visitor's, that could not be written over"); const els = elementsOf(second, size), whole = await picture(page, width, height, fold), painted = paintPage(els, size); await wornOn(session, els, faces);
    writeFileSync(join(out, "page.png"), await sharp(whole).resize({ width }).png({ compressionLevel: 9 }).toBuffer());

    const parts = [];
    for (const [image, list, max] of [[view, named ? findNamed(met.filter(staysInPlace), named) : findFixed(met), { w: width, h: fold }], [whole, named ? findNamed(els, named) : findParts(els, size), { w: width, h: height }]]) for (const { kind, el, n, f, stands, varies, all } of list) {
      const tree = treeOf(el, f, TAKES_IN.includes(kind) ? els : null); if (!tree) continue;
      // The colour a photo gives at a glance; a sign keeps its own ink.
      const over = []; (function letters(n) { for (const r of n.text?.runs ?? []) over.push([r[0] + f[0], r[1] + f[1], r[2], r[3]]); n.children?.forEach(letters); })(tree);
      const onPage = (plate) => plate && { ...plate, box: [plate.box[0] + f[0], plate.box[1] + f[1], plate.box[2], plate.box[3]] }, toned = async (node) => { if (node.at) { const b = node.at; delete node.at; if (node.picture === "icon" || (node.picture === "drawing" && b[2] * b[3] < 16000)) { /* its own letters are no ink of it */ const s = await sign(image, b, max, (node.text?.runs ?? []).map((r) => [r[0] + f[0], r[1] + f[1], r[2], r[3]]), onPage(plateOf(node, tree))); if (s) { const here = ([x, y, ...size]) => [b[0] - f[0] + x, b[1] - f[1] + y, ...size].map((n) => Math.round(n * 10) / 10); node.ink = s.ink; node.shape = here(s.shape); if (s.disc && node.picture === "icon" && !node.fill && !node.line && !node.gradient) node.disc = { box: here(s.disc.box), fill: s.disc.fill, radius: Math.round(s.disc.radius * 10) / 10 }; } } else if (node.picture) { const flat = b[2] > 40 && b[3] > 40 ? await tones(image, b, max, 0.6) : null, s = flat && (await sign(image, b, max, over)); if (s && s.shape[2] * s.shape[3] < b[2] * b[3] * 0.95) { node.ground = flat; node.shape = [b[0] - f[0] + s.shape[0], b[1] - f[1] + s.shape[1], s.shape[2], s.shape[3]].map((n) => Math.round(n * 10) / 10); node.tone = await tone(image, [b[0] + s.shape[0], b[1] + s.shape[1], s.shape[2], s.shape[3]], max); } else node.tone = await tone(image, b, max); } } for (const c of node.children ?? []) await toned(c); }; await toned(tree);
      // On a picture, the ground is what the picture shows around the part.
      const ground = el.on === "picture" ? await tones(image, [f[0] - 4, f[1] - 4, f[2] + 8, f[3] + 8], max, 0, /* what a part is filled with is not what it lies on */ tree.fill && { box: f }) ?? await tones(image, f, max) : el.on, id = parts.length + 1; const file = join(out, "parts", `${id}.png`); await cut(image, f, max).png().toFile(file); await sketchAll(tree, file, SCALE);
      parts.push({ id, kind, n, /* this one, and those that wear the same */ nodes: (all ?? [el]).map((e) => e.node), ...(stands ? { stands } : {}), ...(varies?.length ? { varies } : {}), x: Math.round(f[0]), y: Math.round(f[1]), w: Math.round(f[2] * 10) / 10, h: Math.round(f[3] * 10) / 10, on: ground, ...(el.on === "picture" ? { over: "picture" } : {}), ...(image === view ? { fixed: true } : {}), tree });
    }
    const states = named ? {} : await statesOf(session, page, mainControls(els, controls), phone).catch((error) => ({ failed: String(error).slice(0, 200) }));
    const pictures = readPictures(els), big = pictures.filter((p) => p.kind !== "icon").sort((a, b) => b.share - a.share);
    writeFileSync(join(out, "elements.json"), JSON.stringify(elements, null, 1) + "\n");
    const data = {
      url: page.url(), status: answer?.status() ?? null, shotAt, ...(await page.evaluate(() => ({ userAgent: navigator.userAgent }))), asked: url, ...(press ? { press } : {}), viewport, kind, /* of faces: none is left out (page-read.mjs) */ stacks: "whole", read: new Date().toISOString(), seconds: 0, page: { ...size, ...(tall > height ? { tall } : {}), ground: painted.ground, bare: Math.round(painted.bare * 1000) / 1000, title: await page.title().catch(() => "") }, loaded: [...new Set(loaded)], faces,
      surfaces: readSurfaces(els).slice(0, 60), texts: readTexts(els).slice(0, 60),
      pictures: { share: Math.round(pictures.reduce((n, p) => n + p.share, 0) * 1000) / 1000, kinds: Object.fromEntries(Object.entries(Object.groupBy(pictures, (p) => p.kind)).map(([k, v]) => [k, v.length])), largest: big.slice(0, 24).map(({ el, ...p }) => ({ ...p, ratio: Math.round((p.w / p.h) * 100) / 100 })) },
      layout: readLayout(els, size), states, vars, parts, unclear: [...new Set([...leftOut(met), ...leftOut(els)])], ...(zoomed.length ? { zoomed } : {}),
    };
    data.seconds = Math.round((Date.now() - started) / 1000);
    writeFileSync(join(out, "sweep.json"), JSON.stringify(data, null, 1) + "\n");
    return data;
  });
}

/** The still of an earlier visit, in every width, with the record of it. */
function forget(home, id) {
  const stills = join(home, "screens"), walk = join(stills, "walk.json"); if (!existsSync(stills)) return;
  for (const dir of readdirSync(stills, { withFileTypes: true }).filter((d) => d.isDirectory())) for (const end of ["png", "elements.json"]) rmSync(join(stills, dir.name, `${id}.${end}`), { force: true });
  if (existsSync(walk)) { const was = JSON.parse(readFileSync(walk, "utf8")); writeFileSync(walk, JSON.stringify({ ...was, records: was.records.filter((r) => r.key !== id) }, null, 1) + "\n"); }
}
const readIn = (dir) => { try { const d = JSON.parse(readFileSync(join(dir, "sweep.json"), "utf8")); return d.refused || d.failed ? null : d; } catch { return null; } };
/**
 * One page of a plan: read, or written down as refused or failed. It is read beside what is there, and takes its place only when it
 * is whole: a visit that fails takes nothing away. What was read before then stays with its own day, and `tried.json` beside it says
 * what came of the new visit (look.mjs). One that has refused is not opened again. Only inside `alone`.
 */
async function visitOne(browser, home, plan, surface, read) {
  const at = (top) => join(home, top, surface.id), out = at("sweep"), fresh = at("sweep.new"), gone = at("sweep.old"), clear = (dir) => { rmSync(dir, { recursive: true, force: true }); try { rmdirSync(dirname(dir)); } catch { /* others are in it, or it is not there */ } };
  /* it was stopped between the two */ if (!existsSync(out) && existsSync(gone)) { mkdirSync(dirname(out), { recursive: true }); renameSync(gone, out); }
  const shut = refusedBefore(home, surface); if (shut) return { code: shut.refused ? REFUSED_EXIT : 1, line: `${surface.id} was not opened: ${shut.why}` };
  clear(fresh); const d = await read(browser, { locale: plan.locale, ...surface }, fresh).catch((error) => ({ failed: String(error).slice(0, 300) })), why = d.refused ?? d.failed;
  if (why) {
    const had = readIn(out), name = had ? "tried.json" : "sweep.json"; writeWhole(join(out, name), { asked: surface.url, viewport: surface.viewport ?? "phone", kind: surface.kind ?? "product", read: new Date().toISOString(), ...(d.refused ? { refused: why } : { failed: why }) });
    if (!had) { for (const other of readdirSync(out)) if (other !== name) rmSync(join(out, other), { recursive: true, force: true }); forget(home, surface.id); } clear(fresh);
    return { code: d.refused ? REFUSED_EXIT : 1, line: `${surface.id} ${d.refused ? "refused" : "failed"}: ${why}${had ? `; what was read on ${dayOf(had.read)} is still there` : ""}` };
  }
  clear(gone); if (existsSync(out)) { mkdirSync(dirname(gone), { recursive: true }); renameSync(out, gone); } mkdirSync(dirname(out), { recursive: true }); renameSync(fresh, out); clear(fresh); clear(gone); forget(home, surface.id);
  if (surface.kind !== "design-system") keep(home, plan, surface, d);
  return { code: 0, line: `${surface.id} ${d.seconds}s, ${d.page.height}px, surfaces ${d.surfaces.length}, texts ${d.texts.length}, names ${Object.keys(d.vars).length}, parts ${d.parts.map((p) => `${p.id} ${p.kind}${p.n > 1 ? ` x${p.n}` : ""}`).join(", ")}${d.unclear?.length ? `; left out, nobody can say how much of it is seen: ${d.unclear.join("; ")}` : ""}${d.zoomed ? `; ZOOMED, ${d.zoomed.join(", ")}: in it letters, lines and corners are written smaller or larger than they are seen, so take no part, step or corner from there` : ""}` };
}
/** The same by itself. `read`: for the tests. */
export async function visit(browser, home, plan, surface, read = sweep) { const done = await alone(home, () => visitOne(browser, home, plan, surface, read)); return done.busy ? { code: 1, line: `${surface.id}: ${done.busy}` } : done; }

if (process.argv[1]?.endsWith("fill/sweep.mjs")) {
  const args = process.argv.slice(2); if (!args[0] || args[0].startsWith("-")) { console.error("which plan? nothing was opened: node scripts/fill/sweep.mjs <plan.json> [--only <screen,…>]"); process.exit(1); }
  const planFile = resolve(args[0]), plan = JSON.parse(readFileSync(planFile, "utf8")), only = args[1] === "--only" ? (args[2] ?? "").split(",") : null, codes = [], ids = plan.surfaces.map((s) => s.id), strange = only ? [...args.slice(3), ...only.filter((id) => !ids.includes(id))] : args.slice(1);
  if (strange.length) { console.error(`${strange.join(", ")}: not understood, and nothing was opened. Some screens alone: node scripts/fill/sweep.mjs <plan.json> --only ${ids.slice(0, 2).join(",")}`); process.exit(1); }
  const home = dirname(planFile), done = await alone(home, async () => {
    const browser = await launchBrowser();
    for (const surface of plan.surfaces) { if (only && !only.includes(surface.id)) continue; const { code, line } = await visitOne(browser, home, plan, surface, sweep); codes.push(code); console.log(line); }
    await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 5000))]); return {};
  });
  if (done.busy) { console.error(done.busy); process.exit(1); } process.exit(codes.includes(1) ? 1 : Math.max(0, ...codes));
}
