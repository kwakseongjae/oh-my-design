/**
 * A page as it is painted, from one layout snapshot of the browser (DOMSnapshot.captureSnapshot): surfaces by the area one
 * sees of them, text by style and length with the ground behind it, pictures, layout, and the parts the page is recognised
 * by, each with its inside. No model and no guess: the browser gives every box, also those of ::before and ::after, every
 * line of text where it stands, and the order in which all of it is painted.
 */
export const STYLES = ["display", "position", "visibility", "opacity", "mix-blend-mode", "overflow-x", "overflow-y", "clip", "clip-path", "transform", "color", "-webkit-text-fill-color", "background-color", "background-image", "background-size", "mask-image", "background-clip",
  "border-top-width", "border-right-width", "border-bottom-width", "border-left-width", "border-top-style", "border-right-style", "border-bottom-style", "border-left-style", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
  "border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius", "box-shadow", "padding-top", "padding-right", "padding-bottom", "padding-left", "flex-direction", "row-gap", "column-gap", "justify-content", "align-items",
  "font-family", "font-size", "font-weight", "line-height", "letter-spacing", "text-align", "text-decoration-line", "object-fit", "-webkit-line-clamp", "text-overflow", "background-origin", "width", "height", "fill", "stroke", "z-index", "content", "list-style-image"];
const AT = Object.fromEntries(STYLES.map((name, i) => [name, i])), SIDES = ["top", "right", "bottom", "left"];
const r1 = (n) => Math.round(n * 10) / 10, r2 = (n) => Math.round(n * 100) / 100, px = (v) => parseFloat(v) || 0;
/** A colour a page mixes out of two is given in parts of one: color(srgb 0.75 0.95 0.9). */
export const inBytes = (v) => v.replace(/color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/g, (_, r, g, b, a) => { const c = [r, g, b].map((n) => Math.round(Math.min(1, Math.max(0, +n)) * 255)).join(", "); return a === undefined ? `rgb(${c})` : `rgba(${c}, ${a})`; });
const rgba = (given) => { const c = inBytes(given ?? ""), m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?\)/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
const hex = (n) => "#" + n.toString(16).padStart(6, "0");
const say = (c) => { const v = rgba(c); return !v || v[3] === 0 ? null : v[3] === 1 ? hex((Math.round(v[0]) << 16) | (Math.round(v[1]) << 8) | Math.round(v[2])) : `rgba(${v.map((n) => Math.round(n * 1000) / 1000).join(", ")})`; };
const cross = (a, b) => { if (!a) return b; if (!b) return a; const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]); return [x, y, Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - x), Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - y)]; };
const area = (b) => b[2] * b[3], ICON = 64, CELL = 4, IMAGE = -1;

/** Elements with their boxes, styles, letters and place in the painting, from the snapshot's flat arrays. */
export function elementsOf(snapshot, page) {
  const { strings, documents: [doc] } = snapshot, str = (i) => (i === undefined || i < 0 ? "" : strings[i]), { nodes: N, layout: L, textBoxes: T } = doc, base = str(doc.documentURL);
  // A node can have two entries: what CSS writes into a ::before is a second one, after its box.
  const laid = new Map(), written = new Map(); L.nodeIndex.forEach((n, i) => (laid.has(n) ? fold(written, n, () => []).push(i) : laid.set(n, i))); const pseudo = new Map(N.pseudoType.index.map((n, i) => [n, str(N.pseudoType.value[i])])), source = new Map(N.currentSourceURL.index.map((n, i) => [n, str(N.currentSourceURL.value[i])]));
  const lines = new Map(); T.layoutIndex.forEach((at, i) => (lines.get(at) ?? lines.set(at, []).get(at)).push({ b: T.bounds[i], words: str(L.text[at]).substr(T.start[i], T.length[i]) }));
  const byNode = new Map(), els = [];
  N.parentIndex.forEach((parentNode, n) => {
    const parent = byNode.get(parentNode) ?? null, i = laid.get(n);
    if (N.nodeType[n] === 9) return;
    if (parent?.svg && /^use$/i.test(str(N.nodeName[n]))) { const list = N.attributes[n] ?? [], k = list.findIndex((v, k) => !(k % 2) && /^(?:xlink:)?href$/.test(str(v))); if (k >= 0) parent.uses ??= str(list[k + 1]); }
    if (i === undefined || parent?.leaf) { byNode.set(n, parent); if (i !== undefined && parent?.svg) parent.svg.push(L.styles[i].map(str)); return; }
    if (N.nodeType[n] === 3) { const own = (lines.get(i) ?? []).filter((l) => l.words.trim() && l.b[2] > 0.5); if (parent && own.length) parent.texts.push({ node: N.backendNodeId[n], lines: own, paint: L.paintOrders[i], order: i }); return; }
    if (!L.styles[i].length) { byNode.set(n, parent); return; }
    const attrs = {}; for (let k = 0; k < (N.attributes[n]?.length ?? 0); k += 2) attrs[str(N.attributes[n][k])] = str(N.attributes[n][k + 1]);
    const name = str(N.nodeName[n]).toLowerCase(), styles = L.styles[i].map(str), s = (key) => styles[AT[key]];
    const el = { i: els.length, node: N.backendNodeId[n], name, attrs, parent, kids: [], texts: [], b: L.bounds[i], s, paint: L.paintOrders[i] ?? 0, order: i, src: source.get(n), base, pseudo: pseudo.get(n), leaf: ["svg", "img", "video", "canvas", "iframe", "picture"].includes(name) && name !== "picture" };
    if (name === "svg") el.svg = [];
    /* a picture that CSS puts into a ::before or before an item of a list: its second entry is the picture itself */ const own = pseudoFile(el) ? (written.get(n) ?? []).find((k) => !(lines.get(k) ?? []).length) : undefined; if (own !== undefined) el.b = L.bounds[own];
    // What cuts it: the nearest box that hides what sticks out, and for a positioned one only from its containing block up.
    // A clip-path cuts all that is in it, wherever that is placed, also what is fixed to the window.
    el.bent = Boolean(parent?.bent) || !/^(?:none|matrix\(1, 0, 0, 1, [^)]*\))?$/.test(s("transform")); const inset = insetOf(el), clip = inset?.b ? { ...inset, b: cross(parent?.clip?.b, inset.b) } : parent?.clip ?? null, around = s("position") === "fixed" ? null : s("position") === "absolute" ? parent?.cutPlaced : parent?.flow, placed = s("position") !== "static" || s("transform") !== "none";
    const hides = (s("overflow-x") !== "visible" || s("overflow-y") !== "visible") && !["html", "body"].includes(name);
    const round = hides && radiusOf(el);
    const both = (a, c) => (!a || !c ? a ?? c ?? null : { ...a, ...(c.round ? { round: c.round, of: c.of } : {}), b: cross(a.b, c.b) });
    el.clip = clip; el.cut = both(around, clip); el.flow = hides ? { b: cross(around?.b, el.b), ...(round ? { round, of: el.b } : around?.round ? { round: around.round, of: around.of } : {}) } : around ?? null; el.cutFlow = both(el.flow, clip); el.cutPlaced = placed ? el.flow : parent?.cutPlaced ?? null;
    el.opacity = (parent?.opacity ?? 1) * +(s("opacity") || 1);
    el.unclear = inset?.unclear; el.gone = parent?.gone || inset?.gone || inset?.unclear || /rect\(0px,? 0px,? 0px,? 0px\)|rect\(1px/.test(s("clip"));
    el.vis = cross(cross(el.b, el.cut?.b), [0, 0, page.width, page.height]);
    el.shown = !el.gone && s("visibility") === "visible" && el.opacity > 0.05 && el.vis[2] > 0.5 && el.vis[3] > 0.5;
    for (const k of written.get(n) ?? []) { const own = (lines.get(k) ?? []).filter((l) => l.words.trim() && l.b[2] > 0.5); if (own.length) el.texts.push({ node: el.node, lines: own, paint: L.paintOrders[k], order: k }); }
    if (attrs["data-omd-field"]) { const f = JSON.parse(attrs["data-omd-field"]), [x, y, w, h] = el.b, edge = w - px(s("padding-right")) - px(s("border-right-width")), lines = (f.lines ?? []).filter(({ b }) => b[1] < h && b[0] < edge).map(({ b, words }) => ({ b: [x + b[0], y + b[1], Math.min(b[2], edge - b[0]), b[3]], words })); if (lines.length) { el.fieldInk = f.color; el.texts.push({ node: el.node, lines, paint: el.paint, order: i + 0.5 }); } }
    byNode.set(n, el); els.push(el); parent?.kids.push(el);
  });
  return overWhatLiesBehind(els);
}
/**
 * The browser numbers its layers in the order it comes to them: first the one that holds a thing set behind (z-index below zero),
 * then that thing. Painted it is the ground of the holder, then the thing behind, then what else stands in the holder: its words
 * lie over the face that a ::before draws for them.
 */
function overWhatLiesBehind(els) {
  const last = new Map(); for (const el of els) {
    if (!(parseInt(el.s("z-index")) < 0) || (el.s("position") === "static" && !/flex|grid/.test(el.parent?.s("display") ?? ""))) continue; let holder = null; for (let e = el.parent; e; e = e.parent) if (e.paint < el.paint && (!holder || e.paint > holder.paint)) holder = e; if (!holder) continue;
    const most = (function deepest(e) { return e.kids.reduce((n, k) => Math.max(n, deepest(k)), e.paint); })(el); last.set(holder, Math.max(last.get(holder) ?? 0, most));
  }
  for (const [holder, most] of last) { const { paint } = holder; (function raise(e) { for (const t of e.texts) if (t.paint === paint) t.paint = most + 0.5; for (const k of e.kids) { raise(k); if (k.paint === paint) k.paint = most + 0.5; } })(holder); }
  return els;
}
/**
 * What a clip-path of the kind inset() leaves of an element and of all that is in it, with the corner it gives it: null where it
 * takes nothing away, { gone } where it folds the element up, whatever else is done to it, and { unclear } where what is left cannot
 * be reckoned from the box: a side written in another way, or a thing that is turned or stretched, or stands in one that is.
 */
const insetOf = (el) => {
  const said = /^inset\((.*)\)$/.exec(el.s("clip-path") ?? "")?.[1]; if (said === undefined) return null; const [sides, round = ""] = said.split(/\s*\bround\s+/);
  const v = (sides.match(/calc\([^()]*\)|\S+/g) ?? []).map((side) => { const m = /^(?:(-?[\d.]+)%|(-?[\d.]+)(?:px)?|calc\((-?[\d.]+)% ([+-]) ([\d.]+)px\))$/.exec(side); return m && (m[1] ? [+m[1], 0] : m[2] ? [0, +m[2]] : [+m[3], m[4] === "-" ? -m[5] : +m[5]]); }); if (!v.length || v.includes(null)) return { unclear: true };
  const [t, r = t, b = t, l = r] = v, free = v.every((side) => side.every((n) => n <= 0)); if (free && (!round || el.bent)) return null; if ([[t, b], [l, r]].some(([one, other]) => one[0] + other[0] >= 100 && one[1] + other[1] >= 0)) return { gone: true }; if (el.bent) return { unclear: true };
  const [x, y, w, h] = el.b, by = ([share, more], size) => (size * share) / 100 + more, box = [x + by(l, w), y + by(t, h), Math.max(0, w - by(l, w) - by(r, w)), Math.max(0, h - by(t, h) - by(b, h))], corner = (round.includes("/") ? "" : round).trim().split(/\s+/).filter(Boolean).map((c) => r1(c.endsWith("%") ? (Math.min(w, h) * px(c)) / 100 : px(c)));
  return { b: box, ...(corner.some(Boolean) ? { round: corner.length === 1 ? corner[0] : [0, 1, 2, 3].map((i) => corner[i] ?? corner[i - 2] ?? corner[0]).join(" "), of: box } : {}) };
};
/** What was left out because nobody can say how much of it is seen: what it is, the first words in it, and its size. */
export const leftOut = (els) => els.filter((el) => el.unclear && !el.parent?.gone && el.s("visibility") === "visible" && el.opacity > 0.05 && area(el.b) > 1).map((el) => `${el.name} "${(function words(e) { return [...e.texts.flatMap((t) => t.lines.map((l) => l.words)), ...e.kids.map(words)].join(" "); })(el).replace(/\s+/g, " ").trim().slice(0, 30)}", ${Math.round(el.b[2])} × ${Math.round(el.b[3])}px, ${el.s("clip-path")}`);
/**
 * The layers of a background that the style itself draws, its gradients. One with a file is a picture: it is told as one, and its
 * address, which may hold who was looking, has no place in a value.
 */
const layersOf = (v) => {
  const layers = [""]; let deep = 0, quote = "", skip = false; for (const c of v ?? "") { if (skip) skip = false; else if (c === "\\") skip = true; else if (quote) quote = c === quote ? "" : quote; else if (/["']/.test(c)) quote = c; else if (c === "(") deep++; else if (c === ")") deep--; if (c === "," && !deep && !quote) layers.push(""); else layers[layers.length - 1] += c; }
  return layers.map((l) => l.trim()).filter((l) => l && l !== "none");
};
export const drawnLayers = (v) => layersOf(v).filter((l) => !FILE.test(l)).join(", "), /** The others, by which one picture is told from another; for comparing, and never to be written. */ fileLayers = (v) => layersOf(v).filter((l) => FILE.test(l)).join(", ");
/** A value with a file in it. Whose picture it is, and who was looking, may be in the address: it is written nowhere. */
export const FILE = /\b(?:url|image-set|image|element|cross-fade)\(/;
/** The address in a style that names a file. */
const fileIn = (v) => /url\("?([^")]+)/.exec(v ?? "")?.[1];
/** The file that CSS writes into a ::before or ::after, or sets before an item of a list. */
const pseudoFile = (el) => (el.pseudo === "marker" ? fileIn(el.s("list-style-image")) : el.pseudo ? fileIn(el.s("content")) : undefined);
/** Where the file of a picture stands, so that it can be found again without opening the page: its address, or "in the page" when it is drawn there or written into it. */
export function addressOf(el) {
  const at = el.name === "svg" ? (el.uses && !el.uses.startsWith("#") ? el.uses : "data:") : el.name === "canvas" ? "data:" : ["img", "video", "iframe"].includes(el.name) ? el.src || el.attrs.src || el.attrs.poster : pseudoFile(el) ?? fileIn(el.s("mask-image")) ?? fileIn(el.s("background-image")); if (!at) return undefined; if (/^(?:data|blob):/.test(at) || (el.base && at.startsWith(`${el.base.split("#")[0]}#`))) return "in the page";
  try { return new URL(at, el.base || undefined).href.slice(0, 500); } catch { return at.slice(0, 500); }
}
const radiusOf = (el) => { const [, , w, h] = el.b, v = ["top-left", "top-right", "bottom-right", "bottom-left"].map((c) => { const t = el.s(`border-${c}-radius`).split(" ")[0]; return t.endsWith("%") ? (Math.min(w, h) * px(t)) / 100 : px(t); }); return v.every((x) => !x) ? undefined : v.every((x) => x === v[0]) ? r1(v[0]) : v.map(r1).join(" "); };
const lineOf = (el) => { const l = SIDES.map((side) => { const w = px(el.s(`border-${side}-width`)), st = el.s(`border-${side}-style`), c = say(el.s(`border-${side}-color`)); return w > 0 && st !== "none" && c ? `${r1(w)}px ${st} ${c}` : ""; }); return l.every((v) => v === l[0]) ? l[0] || undefined : l.some(Boolean) ? l.map((v) => v || "0").join(" | ") : undefined; };
const shadowOf = (el) => (el.s("box-shadow") === "none" ? undefined : inBytes(el.s("box-shadow")));
const gradientOf = (el) => (el.s("background-clip") === "text" ? undefined : drawnLayers(el.s("background-image")).slice(0, 600) || undefined);
const masked = (el) => /url\(/.test(el.s("mask-image"));
const fillOf = (el) => (el.leaf && el.name !== "img" || masked(el) || el.s("background-clip") === "text" ? null : say(el.s("background-color")));
/** The letters one sees: rows under a clamp or outside the box are gone, and the last one ends in three dots where the page ends it so. */
function seenLines(el) {
  const cut = el.cutFlow?.b ?? el.cut?.b, clamp = +el.s("-webkit-line-clamp") || 0, dots = clamp > 0 || el.s("text-overflow") === "ellipsis", all = el.texts.flatMap((t) => t.lines.map((l) => ({ ...l, z: t.z, on: t.on, b: l.b })));
  // The clamp may be on the block around an inline word.
  let holder = el; for (let e = el, n = 0; e && n < 4; e = e.parent, n++) if (+e.s("-webkit-line-clamp") || e.s("text-overflow") === "ellipsis") { holder = e; break; }
  const most = +holder.s("-webkit-line-clamp") || 0, ends = holder !== el || dots, rows = most ? (function rowsOf(e) { return [...e.texts.flatMap((t) => t.lines.map((l) => Math.round(l.b[1] + l.b[3] / 2))), ...e.kids.flatMap(rowsOf)]; })(holder).sort((a, b) => a - b).filter((y, i, l) => !i || y - l[i - 1] > 6) : [], last = most && rows.length > most ? rows[most - 1] : null;
  return all.flatMap((l) => {
    const mid = l.b[1] + l.b[3] / 2; if (last !== null && mid > last + 6) return [];
    if (cut && (mid < cut[1] || mid > cut[1] + cut[3] || l.b[0] > cut[0] + cut[2] - 1 || l.b[0] + l.b[2] < cut[0])) return [];
    const edge = holder.vis[0] + holder.vis[2], size = px(el.s("font-size")), final = last !== null && Math.abs(mid - last) <= 6 && !holderAfter(holder, l, last), over = l.b[0] + l.b[2] > edge + 1;
    if (ends && l.words.length > 2 && ((final && l.b[0] + l.b[2] > edge - size * 1.2) || over)) { const room = edge - l.b[0] - size * 0.9, keep = Math.max(0, Math.floor((l.words.length * room) / l.b[2])); return [{ ...l, words: `${l.words.slice(0, keep).trimEnd()}…`, b: [l.b[0], l.b[1], Math.min(l.b[2], edge - l.b[0]), l.b[3]] }]; }
    return [l];
  });
}
const holderAfter = (holder, line, y) => (function any(e) { return e.texts.some((t) => t.lines.some((l) => Math.abs(l.b[1] + l.b[3] / 2 - y) <= 6 && l.b[0] > line.b[0] + 2)) || e.kids.some(any); })(holder);
/** Words of the interface itself (a control, a tab, the navigation, the label of a field), against what the page is about today. */
const own = (el) => { const inNav = within(el, ["nav", "navigation", "tablist", "header", "banner", "footer", "contentinfo"]), press = within(el, ["button", "tab", "label", "input", "textarea", "select", "menuitem", "option", "radio", "checkbox"]); if (inNav || press) return true; for (let e = el, n = 0; e && n < 3; e = e.parent, n++) if (e.name === "a") return e.vis[3] < 64 && Boolean(fillOf(e) || lineOf(e)) && wordsIn(e).length < 16; return false; };
/** A sign without a file: a letter that only an icon font draws, or a triangle made of one painted border between clear ones. */
const glyphOf = (el) => el.texts.length > 0 && el.texts.every((t) => t.lines.every((l) => /^[\ue000-\uf8ff\u{f0000}-\u{10fffd}\s]+$/u.test(l.words)));
const triangleOf = (el) => { const wide = SIDES.map((side) => (el.s(`border-${side}-style`) === "none" ? 0 : px(el.s(`border-${side}-width`)))), painted = SIDES.filter((side, i) => wide[i] > 0 && say(el.s(`border-${side}-color`))), clear = SIDES.filter((side, i) => wide[i] > 0 && !say(el.s(`border-${side}-color`))); return painted.length === 1 && clear.length > 0 && el.b[2] <= wide[1] + wide[3] + 0.5 && el.b[3] <= wide[0] + wide[2] + 0.5 ? say(el.s(`border-${painted[0]}-color`)) : null; };
const dressed = (el) => Boolean(fillOf(el) || lineOf(el) || shadowOf(el) || gradientOf(el));
/**
 * What one sees as the face of a control: the element itself, or, where that paints nothing, the ::before or ::after that lies
 * over its frame. One with a strip under it ends before the element does: the strip is its shadow.
 */
export const faceOf = (el) => (dressed(el) ? el : el.kids.find((k) => k.pseudo && k.shown && dressed(k) && !pictureOf(k) && Math.abs(k.b[0] - el.b[0]) < 3 && Math.abs(k.b[2] - el.b[2]) < 3 && Math.abs(k.b[1] - el.b[1]) < 3 && k.b[3] > el.b[3] * 0.8 && k.b[3] < el.b[3] + 3) ?? el);
/** What is a picture: an image, a film, a drawing, or a background with a file. Small ones and drawings are signs. */
export function pictureOf(el) {
  const small = Math.max(el.b[2], el.b[3]) <= ICON, vector = /\.svg(?:$|\?)|image\/svg/;
  if (el.name === "video") return "film"; if (el.name === "iframe") return "frame"; if (el.name === "canvas") return small ? "icon" : "drawing";
  if (el.name === "svg") return small ? "icon" : "drawing"; if (el.name === "img") return small && vector.test(el.src ?? "") ? "icon" : vector.test(el.src ?? "") ? "drawing" : small ? "small picture" : "photo";
  if (masked(el) || triangleOf(el)) return "icon"; if (pseudoFile(el)) return small ? "icon" : vector.test(pseudoFile(el)) ? "drawing" : "photo"; if (glyphOf(el)) return small ? "icon" : "drawing"; const bg = el.s("background-image"); return /url\(/.test(bg) && el.b[2] > 5 && el.b[3] > 3 ? (small ? "icon" : vector.test(bg) || el.b[3] <= 40 ? "drawing" : "photo") : null;
}
const inkOf = (el) => (el.fieldInk ? say(el.fieldInk) : null) ?? say(el.s("-webkit-text-fill-color")) ?? say(el.s("color"));
/** The letters of a text: their colour, or the gradient that is seen through them where they are clear and the ground is cut to their shape. */
const lettersOf = (el) => { const clear = rgba(el.s("-webkit-text-fill-color"))?.[3] === 0 || rgba(el.s("color"))?.[3] === 0; if (clear) for (let e = el, up = 0; e && up < 4; e = e.parent, up++) if (e.s("background-clip") === "text" && drawnLayers(e.s("background-image"))) return inBytes(drawnLayers(e.s("background-image"))).slice(0, 600); return inkOf(el); };
const signInk = (el) => { if (masked(el)) return say(el.s("background-color")); if (triangleOf(el)) return triangleOf(el); if (glyphOf(el)) return inkOf(el); for (const styles of el.svg ?? []) for (const key of ["fill", "stroke"]) { const c = say(styles[AT[key]]); if (c) return c; } return null; };
const paints = (el) => Boolean(fillOf(el) || lineOf(el) || shadowOf(el) || gradientOf(el) || pictureOf(el));
const typeOf = (el) => { const line = el.s("line-height"); return { family: el.s("font-family").split(",").map((f) => f.trim().replace(/["']/g, "")).join(", "), size: r2(px(el.s("font-size"))), weight: +el.s("font-weight"), line: line === "normal" ? "normal" : r2(px(line)), track: Math.round(px(el.s("letter-spacing")) * 100) / 100 }; };
/** Words and pictures inside; a wrapper without a height of its own still holds what stands in it. */
const wordsIn = (el) => [...(el.shown ? el.texts.flatMap((t) => t.lines.map((l) => l.words)) : []), ...el.kids.map(wordsIn)].join(" ").replace(/\s+/g, " ").trim();
const holds = (el, test) => (el.shown && test(el)) || el.kids.some((k) => holds(k, test));
const fold = (map, key, make) => map.get(key) ?? map.set(key, make()).get(key);

/**
 * Lay the page's paint down cell by cell, in order. It answers two things no style does: how much of a surface is seen in
 * the end, and what lies under an element at the moment it is painted (el.on, text.on: a colour, or "picture").
 */
export function paintPage(els, page) {
  const w = Math.ceil(page.width / CELL), h = Math.ceil(page.height / CELL), color = new Int32Array(w * h), owner = new Int32Array(w * h).fill(-1), root = els.find((e) => e.name === "html"), body = els.find((e) => e.name === "body");
  /* the colour of the body is the page's own where the root has none, or where the body hides the root's */ const two = Boolean(root && say(root.s("background-color")) && body && say(body.s("background-color"))), hidden = two && rgba(body.s("background-color"))[3] === 1 && area(body.vis) > page.width * page.height * 0.95;
  const canvas = rgba(root && say(root.s("background-color")) && !hidden ? root.s("background-color") : body?.s("background-color")), ground = canvas && canvas[3] === 1 ? (canvas[0] << 16) | (canvas[1] << 8) | canvas[2] : 0xffffff; color.fill(ground);
  const at = (x, y) => color[Math.min(h - 1, Math.max(0, Math.floor(y / CELL))) * w + Math.min(w - 1, Math.max(0, Math.floor(x / CELL)))];
  const most = (points) => { const n = new Map(); for (const [x, y] of points) { const c = at(x, y); n.set(c, (n.get(c) ?? 0) + 1); } const [c] = [...n].sort((a, b) => b[1] - a[1])[0]; return c === IMAGE ? "picture" : hex(c); };
  const lay = (b, c, id) => { const x0 = Math.round(b[0] / CELL), x1 = Math.round((b[0] + b[2]) / CELL), y0 = Math.round(b[1] / CELL), y1 = Math.min(h, Math.round((b[1] + b[3]) / CELL)); for (let y = Math.max(0, y0); y < y1; y++) for (let x = Math.max(0, x0); x < Math.min(w, x1); x++) { const k = y * w + x; if (c === IMAGE) color[k] = IMAGE; else if (c[3] > 0.98) color[k] = (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]); else if (color[k] !== IMAGE) { const u = color[k], m = (top, under) => Math.round(top * c[3] + under * (1 - c[3])); color[k] = (m(c[0], u >> 16) << 16) | (m(c[1], (u >> 8) & 255) << 8) | m(c[2], u & 255); } if (c === IMAGE || c[3] >= 0.5 || (c[3] > 0.02 && color[k] !== IMAGE)) owner[k] = id; } };
  const items = els.filter((e) => e.shown).flatMap((el) => [{ el, paint: el.paint, order: el.order }, ...el.texts.map((text) => ({ el, text, paint: text.paint, order: text.order }))]).sort((a, b) => a.paint - b.paint || Boolean(a.text) - Boolean(b.text) || a.order - b.order);
  items.forEach((item, z) => {
    if (item.text) { item.text.z = z; item.text.on = most(item.text.lines.flatMap(({ b }) => [0.1, 0.3, 0.5, 0.7, 0.9].map((k) => [b[0] + b[2] * k, b[1] + b[3] / 2]))); return; }
    const { el } = item, [x, y, bw, bh] = el.vis; el.z = z; el.on = most([[x + 3, y + 3], [x + bw - 3, y + 3], [x + bw / 2, y + bh / 2], [x + 3, y + bh - 3], [x + bw - 3, y + bh - 3]]);
    const picture = pictureOf(el), fill = rgba(el.s("background-color")); /* a colour mixed into what is under it hides nothing */ const mixed = !/^(?:normal|)$/.test(el.s("mix-blend-mode") ?? ""); if (fillOf(el) && !mixed && (el !== body || (two && !hidden)) && el !== root) lay(el.vis, [fill[0], fill[1], fill[2], fill[3] * el.opacity], el.i);
    if ((picture && picture !== "icon") || gradientOf(el)) lay(el.vis, IMAGE, el.i);
  });
  const share = new Map(); let bare = 0; for (const id of owner) if (id < 0) bare++; else share.set(id, (share.get(id) ?? 0) + 1);
  for (const [id, n] of share) els[id].seen = n / owner.length;
  return { ground: hex(ground), bare: bare / owner.length };
}

/* ─────────── what the page is made of ─────────── */

const tagOf = (el) => el.attrs.role || (el.pseudo ? `${el.parent?.name}::${el.pseudo}` : el.name);
const within = (el, names) => { for (let e = el; e; e = e.parent) if (names.includes(e.name) || names.includes(e.attrs.role)) return e.attrs.role && names.includes(e.attrs.role) ? e.attrs.role : e.name; return null; };
const count = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n; };

export function readSurfaces(els) {
  const map = new Map();
  for (const el of els) {
    if (!el.shown || el.name === "html" || el.name === "body") continue;
    const fill = fillOf(el), line = lineOf(el), shadow = shadowOf(el), gradient = gradientOf(el); if (!fill && !line && !shadow && !gradient) continue;
    const v = fold(map, [fill, el.on, line, shadow, gradient?.slice(0, 120), radiusOf(el)].join("|"), () => ({ fill, on: el.on, radius: radiusOf(el), line, shadow, gradient, share: 0, n: 0, tags: {}, near: [] }));
    v.share += el.seen ?? 0; v.n++; count(v.tags, tagOf(el)); if (v.near.length < 3) { const w = wordsIn(el).slice(0, 28); if (w && !v.near.includes(w)) v.near.push(w); }
  }
  return [...map.values()].sort((a, b) => b.share - a.share || b.n - a.n);
}
/** Faces that letters were set in, several texts together: [{ face } | { machine } | { unknown }, n: how many letters, spaces too]. Undefined when nobody asked the browser. */
export const wornBy = (texts) => { const all = new Map(); if (!texts.length || texts.some((t) => !t.worn)) return undefined; for (const { n, ...of } of texts.flatMap((t) => t.worn)) { const key = JSON.stringify(of); all.set(key, (all.get(key) ?? 0) + n); } return [...all].map(([of, n]) => ({ ...JSON.parse(of), n })); };
export function readTexts(els) {
  const map = new Map(), worn = new Map();
  for (const el of els) for (const t of el.shown && !glyphOf(el) ? el.texts : []) {
    const type = typeOf(el), chars = t.lines.reduce((n, l) => n + l.words.length, 0), v = fold(map, JSON.stringify(type), () => ({ ...type, chars: 0, n: 0, tags: {}, inks: {}, sample: t.lines[0].words.slice(0, 40) }));
    v.chars += chars; v.n++; (worn.get(v) ?? worn.set(v, []).get(v)).push(t); count(v.tags, within(el, ["h1", "h2", "h3", "h4", "button", "tab", "a", "label", "li", "p", "th", "td", "input"]) ?? el.name, chars); count(v.inks, `${lettersOf(el)} on ${t.on}`, chars);
  }
  for (const [v, texts] of worn) { const all = wornBy(texts); if (all) v.worn = all; }
  return [...map.values()].sort((a, b) => b.chars - a.chars);
}
/** Which face the letters of a page are in, and nothing else of it: each step, and by themselves the words on what one presses. */
export function readLetters(els) {
  const map = new Map(); for (const el of els) if (el.shown && el.texts.length && !glyphOf(el)) { const on = within(el, ["button", "tab", "a", "label"]), said = el.texts.flatMap((t) => t.lines.map((l) => l.words)).join("").replace(/\s+/g, " ").trim(), type = typeOf(el); for (const words of [null, ...(on && said.length < 30 ? [said] : [])]) { const v = fold(map, JSON.stringify([words, type]), () => ({ ...(words ? { words } : {}), ...type, n: 0, texts: [] })); v.n++; v.texts.push(...el.texts); } }
  return [...map.values()].map(({ texts, ...v }) => ({ ...v, worn: wornBy(texts) ?? null }));
}
export const readPictures = (els) => els.filter((e) => e.shown && pictureOf(e)).map((el) => ({ el, kind: pictureOf(el), w: r1(el.vis[2]), h: r1(el.vis[3]), radius: radiusOf(el) ?? (el.cut?.round && Math.abs(el.cut.of[2] - el.b[2]) < 2 ? el.cut.round : undefined), fit: el.s("object-fit"), on: el.on, share: el.seen ?? 0, ink: signInk(el) ?? undefined }));

/** Widths blocks keep in the middle of the page, its side margins, and the distances between the blocks of its longest column. */
export function readLayout(els, page) {
  const wide = {}, sides = {};
  for (const el of els) { if (!el.shown) continue; const [x, , w, h] = el.b; if (h > 60 && w < page.width - 1 && w > page.width * 0.4 && Math.abs(x - (page.width - w - x)) < 3) count(wide, Math.round(w)); if (h > 20 && w > page.width * 0.3 && x >= 0 && x < page.width * 0.2) count(sides, Math.round(x)); }
  const stacks = els.filter((e) => e.shown && e.b[2] >= page.width * 0.5).map((parent) => { const c = parent.kids.filter((k) => k.shown && !k.pseudo && k.b[3] > 40 && k.b[2] > parent.b[2] * 0.6 && k.s("position") !== "absolute").sort((a, b) => a.b[1] - b.b[1]); return { parent, c, tall: c.reduce((n, k) => n + k.b[3], 0) }; }).filter((s) => s.c.length >= 3).sort((a, b) => b.c.length * b.tall - a.c.length * a.tall);
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => ({ px: +k, n })), gaps = {}; for (const { c } of stacks.slice(0, 2)) c.slice(1).forEach((k, i) => { const g = Math.round(k.b[1] - c[i].b[1] - c[i].b[3]); if (g >= 0 && g < 300) count(gaps, g); });
  return { centred: top(wide), left: top(sides), between: top(gaps) };
}

/* ─────────── parts ─────────── */

const MOST = 1200;
/** Parts that have in them what lies over them from outside their own element: a link over a card, the button at the end of a row of tabs, which is no tab, or the sign in a field. */
export const TAKES_IN = ["panel", "card", "tile", "hero", "tabs", "field", "search"];
/** The inside of a part: boxes relative to it, in the page's own order, each with its place in the painting (z). */
export function treeOf(root, frame = root.vis, els = null) {
  let left = MOST;
  const rel = (b) => [r1(b[0] - frame[0]), r1(b[1] - frame[1]), r1(b[2]), r1(b[3])];
  const walk = (el) => {
    const deep = el.kids.length ? el.kids.map((k) => (left > 0 ? walk(k) : null)).filter(Boolean) : [];
    const touches = cross(el.b, frame), here = el.shown && touches[2] > 0 && touches[3] > 0;
    if (!here && !deep.length) return null;
    left--;
    const n = { box: rel(el.b), z: el.z ?? 0 };
    if (here) {
      const picture = pictureOf(el), fill = fillOf(el);
      if (fill) n.fill = fill; if (gradientOf(el)) n.gradient = gradientOf(el); if (radiusOf(el)) n.radius = radiusOf(el); if (lineOf(el) && !triangleOf(el)) n.line = lineOf(el); if (shadowOf(el)) n.shadow = shadowOf(el);
      if (picture) { n.picture = picture; const ink = signInk(el), src = addressOf(el); if (ink) n.ink = ink; if (src) n.src = src; n.at = el.vis; }
      const m = /^matrix\(([-\d.e]+), ([-\d.e]+), ([-\d.e]+), ([-\d.e]+)/.exec(el.s("transform")); if (m && (Math.abs(m[2]) > 0.02 || Math.abs(m[3]) > 0.02) && px(el.s("width"))) { const w = px(el.s("width")), h = px(el.s("height")); n.turn = m.slice(1, 5).map((v) => Math.round(v * 1000) / 1000).join(" "); n.box = rel([el.b[0] + (el.b[2] - w) / 2, el.b[1] + (el.b[3] - h) / 2, w, h]); }
      if (n.gradient && !n.line && px(el.s("border-top-width")) && /,\s*(?:repeating-)?(?:linear|radial|conic)-gradient/.test(n.gradient)) { n.edge = px(el.s("border-top-width")); n.layers = [el.s("background-clip"), el.s("background-origin")]; }
      if (el.opacity < 1) n.opacity = +el.opacity.toFixed(6); /* as it is: what is reckoned from it has to come out again */
      const cut = el !== root && el.cut && (fill || picture || gradientOf(el) || el.texts.length) ? el.cut : null, sticks = cut && (cut.b[0] > el.b[0] + 1 || cut.b[1] > el.b[1] + 1 || cut.b[0] + cut.b[2] < el.b[0] + el.b[2] - 1 || cut.b[1] + cut.b[3] < el.b[1] + el.b[3] - 1);
      if (cut && (sticks || cut.round)) n.cut = { box: rel(cut.round && !sticks ? cut.of : cut.b), ...(cut.round ? { radius: cut.round } : {}) };
      const letters = el.texts.length && !glyphOf(el) ? seenLines(el) : []; if (letters.length) n.text = { ...typeOf(el), color: lettersOf(el), on: letters[0].on, ...(/center|right|end/.test(el.s("text-align")) ? { align: el.s("text-align") } : {}), ...(el.s("text-decoration-line") !== "none" ? { deco: el.s("text-decoration-line") } : {}), ...(+el.s("-webkit-line-clamp") ? { clamp: +el.s("-webkit-line-clamp") } : {}), ...(own(el) && letters.reduce((n, l) => n + l.words.length, 0) < 28 ? { own: true } : {}), ...(wornBy(el.texts) ? { worn: wornBy(el.texts) } : {}), runs: letters.map((l) => [...rel(l.b), l.words.replace(/\s+/g, " "), l.z]) };
    }
    const pad = SIDES.map((side) => r1(px(el.s(`padding-${side}`)))); if (pad.some(Boolean)) n.pad = pad.join(" ");
    const flow = /grid/.test(el.s("display")) ? "grid" : /flex/.test(el.s("display")) ? (el.s("flex-direction").startsWith("column") ? "column" : "row") : null; if (flow && deep.length > 1) { n.flow = flow; const gap = [px(el.s("row-gap")), px(el.s("column-gap"))]; if (gap.some(Boolean)) n.gap = gap.map(r1).join(" "); }
    if (["input", "textarea", "select"].includes(el.name)) n.field = true;
    if (deep.length) n.children = deep;
    return n;
  };
  /** A wrapper that paints nothing and holds one thing says nothing. */
  const slim = (n) => { if (n.children) n.children = n.children.map(slim).filter((c) => c.children?.length || c.text || c.picture || c.fill || c.line || c.shadow || c.gradient); return n.children?.length === 1 && !["text", "picture", "fill", "line", "shadow", "gradient"].some((k) => n[k]) ? n.children[0] : n; };
  const tree = walk(root);
  // What lies on the part without being inside its element, a link over a card: the outermost such element, once.
  if (tree && els) { const kin = (e) => { for (let p = e; p; p = p.parent) if (p === root) return true; for (let p = root; p; p = p.parent) if (p === e) return true; return false; }, on = (e) => e.shown && e.z > root.z && e.s("position") !== "fixed" && area(e.vis) > 0 && area(e.vis) < area(frame) * 0.6 && area(cross(e.vis, frame)) > area(e.vis) * 0.97 && !kin(e); for (const e of els) if (on(e) && !(e.parent && on(e.parent)) && (wordsIn(e) || holds(e, paints))) { const more = walk(e); if (more) (tree.children ??= []).push(more); } }
  return tree ? { ...slim({ ...tree }), cutShort: left <= 0 || undefined } : null;
}

/**
 * What a sign of a part lies on when that ends close around it, as a round button does: its frame, its corner and how wide its line is.
 * Undefined where the ground goes on around the sign, or a picture lies under it: the ground is then what one sees beside it.
 */
export function plateOf(sign, tree) {
  const [x, y, w, h] = sign.box, under = []; (function all(n) { const b = n.cut ? cross(n.box, n.cut.box) : n.box; if ((n.fill || n.gradient || (n.picture && n !== sign)) && n.z <= sign.z && b[0] <= x + 1 && b[1] <= y + 1 && b[0] + b[2] >= x + w - 1 && b[1] + b[3] >= y + h - 1) under.push({ n, box: b }); n.children?.forEach(all); })(tree);
  const top = under.sort((a, b) => a.n.z - b.n.z).at(-1); if (!top || (top.n.picture && top.n !== sign)) return undefined;
  const radius = top.n.radius ?? top.n.cut?.radius, plate = { box: top.box, radius: typeof radius === "number" ? radius : 0, line: px(top.n.line) };
  return [[x - 2, y - 2], [x + w + 2, y - 2], [x - 2, y + h + 2], [x + w + 2, y + h + 2]].every((p) => onPlate(plate, p)) ? undefined : plate;
}
/** Whether a point lies on a plate, at least so far from its edge. */
export function onPlate({ box: [x, y, w, h], radius = 0 }, [px_, py], from = 0) { const r = Math.max(0, Math.min(radius, w / 2, h / 2) - from), far = (p, a, size) => Math.max(a + from + r - p, p - (a + size - from - r), 0), dx = far(px_, x, w), dy = far(py, y, h); return r ? Math.hypot(dx, dy) <= r : !dx && !dy; }

const shape = (el, d = 3) => `${el.name}${paints(el) ? "*" : ""}${d ? `(${el.kids.filter((k) => k.shown).slice(0, 8).map((k) => shape(k, d - 1)).join("")})` : ""}`;
/** How the items of a list stand: how many beside each other, and how far apart. One of `shown` that is as large, in the same dress and in the same row counts as well, however it is built. */
function standing(items, shown, frame = (e) => e.b) {
  // Only what stands next to each other: a distance to the next one of its kind across something else says nothing.
  const beside_ = (list, i, size) => { for (let k = 1; k < list.length; k++) { const was = frame(list[k - 1]), gap = list[k].b[i] - was[i] - was[i + 2]; if (gap >= -1 && gap < size && list[k].parent === list[k - 1].parent && Math.abs(list[k].parent.kids.filter((e) => e.shown).indexOf(list[k]) - list[k].parent.kids.filter((e) => e.shown).indexOf(list[k - 1])) === 1) return r1(gap); } return null; };
  const [a] = items, rowOf = items.filter((k) => Math.abs(k.b[1] - a.b[1]) < 4).sort((x, y) => x.b[0] - y.b[0]), below = items.filter((k) => Math.abs(k.b[0] - a.b[0]) < 4).sort((x, y) => x.b[1] - y.b[1]);
  const across = beside_(rowOf, 0, 120), down = beside_(below, 1, 120);
  const dress = (e) => [...e.b.slice(2).map(Math.round), fillOf(e), lineOf(e), shadowOf(e), radiusOf(e)].join("|"), beside = (e, k) => e.b[0] + e.b[2] <= k.b[0] + 1 || k.b[0] + k.b[2] <= e.b[0] + 1, more = paints(a) && !pictureOf(a) ? shown.filter((e) => Math.abs(e.b[1] - a.b[1]) < 4 && !items.includes(e) && dress(e) === dress(a) && rowOf.every((k) => beside(e, k))) : [];
  return { beside: rowOf.length + more.filter((e, i) => more.slice(0, i).every((k) => beside(e, k))).length, ...(across !== null ? { across } : {}), ...(down !== null ? { down } : {}) };
}

/** The parts worth a look, more than will be kept: which of them the page is recognised by is for a reader with the picture. */
/** Parts asked for by the class a published system gives them: one of every dress (fill, line, corner, height), the first shown, which is the system's plain example. */
export function findNamed(els, classes) {
  const shown = els.filter((e) => e.shown && !e.pseudo), found = [];
  for (const name of classes) { const by = new Map(); for (const el of shown) if ((el.attrs.class ?? "").split(/\s+/).includes(name) && el.vis[2] > 14 && el.vis[3] > 12) fold(by, [fillOf(el), lineOf(el), radiusOf(el), Math.round(el.vis[3] / 3)].join("|"), () => []).push(el);
    for (const items of [...by.values()].slice(0, 10)) found.push({ kind: name, el: items[0], n: items.length, f: items[0].vis }); }
  return found;
}
/**
 * The frame of a card that paints nothing and is lower than the words in it: it ends where the last of them ends, as the browser
 * laid the line, not in its middle. Where they reach far below it they are no last line of a card, and its own frame stays.
 */
function withWords(el) {
  const [x, y, w, h] = el.vis, foot = y + h, open = ["overflow-x", "overflow-y"].every((k) => el.s(k) === "visible"); if (!open || paints(el) || h < el.b[3] - 1) return el.vis;
  const end = (function last(e) { return Math.max(foot, ...(e.shown ? seenLines(e).map((l) => l.b[1] + l.b[3]) : []), ...e.kids.map(last)); })(el); return end > foot + 1 && end < foot + h * 0.25 ? [x, y, w, end - y] : el.vis;
}
export function findParts(els, page) {
  const vw = page.width, shown = els.filter((e) => e.shown && !e.pseudo), found = [], text = new Map(), words = (el) => text.get(el) ?? text.set(el, wordsIn(el)).get(el);
  /** A field, a search or a row of tabs is cut with the box, line or label around it, when that is hardly larger. */
  const around = (el) => { let best = el; const most = Math.max(el.vis[3] * 1.7, el.vis[3] + 26, paints(el) ? 0 : 76); for (let e = el.parent, i = 0; e && i < 5; e = e.parent, i++) { if (!e.shown || e.vis[3] > most || e.vis[2] > vw * 0.995 && !paints(e)) break; if (lineOf(e) || radiusOf(e) || shadowOf(e) || (fillOf(e) && fillOf(e) !== e.on) || words(e).length > words(best).length) best = e; } return best; };
  const offer = (kind, found_, n = 1, more = {}) => {
    const el = ["field", "search"].includes(kind) ? around(found_) : found_, f = kind === "card" ? withWords(el) : el.vis, same = (p) => Math.abs(p.f[0] - f[0]) < 3 && Math.abs(p.f[1] - f[1]) < 3 && Math.abs(p.f[2] - f[2]) < 3 && Math.abs(p.f[3] - f[3]) < 3;
    if (f[2] < 14 || f[3] < 12 || f[3] > 1500 || f[1] > page.height - 10 || found.some(same) || (/바로가기|skip to/i.test(words(el)) && f[3] < 60 && f[1] < 40)) return;
    // Whom it stands for: of those counted with it, the ones that wear the same. A black button and a white one built alike are two.
    const dress = (e) => JSON.stringify([fillOf(e), gradientOf(e), lineOf(e), radiusOf(e), shadowOf(e), e.texts.length ? [inkOf(e), typeOf(e)] : 0, e.kids.filter((k) => k.shown).map(dress)]), its = more.all?.length > 1 ? dress(el) : "", all = [el, ...(more.all ?? []).filter((e) => e !== el && dress(e) === its)];
    found.push({ kind, el, n, f, ...more, all });
  };
  const named = (names, roles) => shown.filter((e) => names.includes(e.name) || roles.includes(e.attrs.role));
  for (const [kind, names, roles] of [["header", ["header"], ["banner"]], ["navigation", ["nav"], ["navigation"]], ["search", ["search"], ["search"]], ["tabs", [], ["tablist"]], ["footer", ["footer"], ["contentinfo"]], ["dialog", ["dialog"], ["dialog"]]]) for (const el of named(names, roles).filter((e) => area(e.vis) > 800).slice(0, 4)) offer(kind, el);
  const first = shown.filter((e) => e.vis[1] < page.fold * 0.75 && e.vis[2] >= vw * 0.55 && e.vis[3] >= page.fold * 0.17 && e.vis[3] <= page.fold * 1.2 && (pictureOf(e) === "photo" || e.kids.length) && (e.vis[3] > page.fold * 0.3 || pictureOf(e))).filter((e) => holds(e, (x) => pictureOf(x) && area(x.vis) > area(e.vis) * 0.3)).sort((a, b) => Number(words(b).length > 6) - Number(words(a).length > 6) || area(a.vis) - area(b.vis)); if (first[0]) offer("hero", first[0]);
  // Blocks with an edge of their own: a line, a shadow, or a fill unlike what is under it.
  const panels = shown.filter((e) => e.vis[2] > vw * 0.22 && e.vis[3] > 90 && e.vis[2] < vw * 0.99 && !pictureOf(e) && (lineOf(e) && !lineOf(e).includes("|") || shadowOf(e) || (fillOf(e) && fillOf(e) !== e.on && radiusOf(e))) && words(e).length > 8).sort((a, b) => a.vis[1] - b.vis[1]);
  // Panels in the same dress with the same kinds of text are one part, seen several times.
  const stylesIn = (el, set = new Set()) => { for (const t of el.texts) if (t.lines.length) { const y = typeOf(el); set.add(`${y.size}/${y.weight}/${inkOf(el)}`); } for (const k of el.kids) if (k.shown) stylesIn(k, set); return set; }, kinds = [];
  for (const el of panels) { const dress = [Math.round(el.vis[2] / 8), Boolean(fillOf(el)), Boolean(lineOf(el)), radiusOf(el)].join("|"), styles = stylesIn(el), same = kinds.find((k) => k.dress === dress && [...styles].filter((s) => k.styles.has(s)).length / new Set([...styles, ...k.styles]).size > 0.6); if (same) same.items.push(el); else kinds.push({ dress, styles, items: [el] }); }
  /** The example of a kind is the one with the most in it, among those one sees whole: a line that only some have is part of the kind. */
  const fullest = (items) => { const whole = items.filter((e) => area(e.vis) > area(e.b) * 0.97).slice(0, 16), photos = (e) => (e.shown && ["photo", "film"].includes(pictureOf(e)) ? 1 : 0) + e.kids.reduce((n, k) => n + photos(k), 0), count = (e) => stylesIn(e).size * 10 + Math.min(3, photos(e)) * 15 + Math.min(9, words(e).split(" ").length / 6); return (whole.length ? whole : items.slice(0, 1)).reduce((best, e) => (count(e) > count(best) + 5 ? e : best)); };
  for (const k of kinds.slice(0, 10)) offer("panel", fullest(k.items), k.items.length, { all: k.items, ...(k.items.length > 1 ? { stands: standing(k.items, shown), varies: new Set(k.items.map(fillOf)).size > 1 ? ["fill"] : [] } : {}) });
  const groups = new Map();
  for (const parent of shown) { const by = new Map(); for (const k of parent.kids) if (k.shown && !k.pseudo) fold(by, shape(k), () => []).push(k); for (const [key, g] of by) { if (g.length < 3 || (/^inline$/.test(g[0].s("display")) && !["a", "button"].includes(g[0].name) && !paints(g[0]))) continue; const b = g[1].b; if (area(b) < 700 || (!words(g[1]) && !JSON.stringify(shape(g[1])).match(/img|svg|video|\*/))) continue; const v = fold(groups, `${key}|${Math.round(b[2] / 24)}|${Math.round(b[3] / 24)}`, () => ({ items: [], n: 0, b })); v.items.push(...g); v.n += g.length; } }
  const kindOf = (el) => { const [, , w, h] = el.vis, pic = (e) => ["photo", "film"].includes(pictureOf(e)) && e.vis[2] > 40 ? true : e.kids.some((k) => k.shown && pic(k)), has = pic(el), letters = words(el).length; return h < 60 && w < 260 && !has ? "chip or tab" : w > vw * 0.7 && h < 170 ? "row" : has ? (letters > 3 ? "card" : "tile") : Math.max(w, h) < 130 ? "shortcut" : h > 60 ? "card" : "item"; };
  for (const g of [...groups.values()].sort((a, b) => b.n * area(b.b) - a.n * area(a.b)).slice(0, 14)) { const el = fullest(g.items); offer(kindOf(el), el, g.n, { all: g.items, stands: standing(g.items, shown, kindOf(el) === "card" ? (e) => { const seen = withWords(e); return seen === e.vis ? e.b : seen; } : undefined), varies: new Set(g.items.map(fillOf)).size > 1 && kindOf(el) === "card" ? ["fill"] : [] }); }
  // A list whose single item is there as well says nothing more. Lower rows somewhere else on the page, the links of a footer, are no items of it.
  const standsIn = (e, list) => { for (let p = e.parent; p; p = p.parent) if (list.all.includes(p)) return true; return false; };
  for (const list of found.filter((p) => p.n > 1)) if (found.some((p) => p !== list && p.n > 1 && p.kind === list.kind && p.f[2] > list.f[2] * 0.9 && p.f[3] < list.f[3] * 0.6 && ["card", "row"].includes(p.kind) && p.all.some((e) => standsIn(e, list)))) found.splice(found.indexOf(list), 1);
  const looks = new Map();
  for (const el of shown) {
    const field = ["input", "textarea", "select"].includes(el.name) && !/^(?:submit|button|checkbox|radio|hidden|image)$/.test(el.attrs.type ?? ""), press = ["button", "a"].includes(el.name) || el.attrs.role === "button" || /^(?:submit|button)$/.test(el.attrs.type ?? ""); if (!field && !press) continue;
    const [, , w, h] = el.vis, face = faceOf(el), fill = fillOf(face), line = lineOf(face), said = words(el), edge = fill && fill !== face.on || line || gradientOf(face) || shadowOf(face); if (h < 20 || (!field && (!edge || h > 80 || (w > 520 && vw > 700) || said.length > 26))) continue;
    const v = fold(looks, [field, fill, line, radiusOf(face), Math.round(h / 4), !said].join("|"), () => ({ el, n: 0, all: [], field, solid: Boolean(fill && !/rgba/.test(fill)), said, w })); v.n++; v.all.push(el);
  }
  for (const v of [...looks.values()].sort((a, b) => Number(b.field) - Number(a.field) || Number(Boolean(b.said)) - Number(Boolean(a.said)) || Number(b.solid) - Number(a.solid) || b.n * b.w - a.n * a.w).slice(0, 12)) offer(v.field ? "field" : v.said ? "button" : "icon button", v.el, v.n, { all: v.all });
  return found;
}
/** A control and the boxes around it, by the browser's own numbers for them: what its states were read on, to find the part it is. */
export const lineage = (el, up = 5) => { const out = []; for (let e = el; e && out.length <= up; e = e.parent) out.push(e.node); return out; };
/** The control a screen is for: its largest filled button, and the first field one can write in. `also`: the words of other buttons that were asked for. */
export function mainControls(els, also = []) {
  const able = els.filter((e) => e.shown && !e.pseudo && (["button", "a"].includes(e.name) || e.attrs.role === "button" || /^(?:submit|button)$/.test(e.attrs.type ?? "")) && !("disabled" in e.attrs) && e.attrs["aria-disabled"] !== "true"), press = able.filter((e) => e.vis[3] >= 28 && e.vis[3] <= 80).filter((e) => { const face = faceOf(e), fill = fillOf(face), w = wordsIn(e); return fill && !/rgba/.test(fill) && fill !== face.on && fill !== "#ffffff" && w && w.length < 27; });
  const plainly = (words) => words.replace(/\u2060/g, "").replace(/\s+/g, " ").trim(), more = also.map((words) => { const el = able.find((e) => plainly(wordsIn(e)) === plainly(words)); if (!el) throw new Error(`no button of the page says "${words}"`); return el; });
  const field = els.find((e) => e.shown && (e.name === "textarea" || (e.name === "input" && /^(?:text|search|email|tel|url|password|number|)$/.test(e.attrs.type ?? ""))) && e.b[3] > 14);
  return { button: press.sort((a, b) => area(b.vis) - area(a.vis))[0], field, ...(more.length ? { more } : {}) };
}
export const saying = wordsIn;
/** Whether it, or something it stands in, keeps its place on the window. */
export const staysInPlace = (e) => Boolean(e) && (e.s("position") === "fixed" || staysInPlace(e.parent));
/** Bars and bubbles that stay in place while the page moves; read at the top of the page, where they lie over it. */
export const findFixed = (els) => els.filter((e) => e.shown && (wordsIn(e) || holds(e, pictureOf)) && !e.pseudo && e.s("position") === "fixed" && area(e.vis) > 900 && !staysInPlace(e.parent)).map((el) => ({ kind: "stays in place", el, n: 1, f: el.vis }));
