/**
 * The inside of a part, in words a person can read and a script can draw: rows and columns with their padding and gaps, text
 * steps, pictures with their ratio and corner. No place on the page and nothing of what the page was about that day.
 *
 *   insideOf(part)        a part of a sweep  → a tree of rows and columns
 *   toLines(tree, names)  that tree          → a nested list in DESIGN.md
 *
 * Reading the list back and drawing it is what the page does too: web/src/lib/parts.
 */
import { px, sayMark } from "../../web/src/lib/parts/list.mjs";

const r1 = (n) => Math.round(n * 10) / 10, near = (a, b, by = 2) => Math.abs(a - b) <= by;
const cross = (a, b) => { const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]); return [x, y, Math.min(a[0] + a[2], b[0] + b[2]) - x, Math.min(a[1] + a[3], b[1] + b[3]) - y]; };
const area = (b) => Math.max(0, b[2]) * Math.max(0, b[3]), over = (a, b) => { const c = cross(a, b); return c[2] > 0.5 && c[3] > 0.5 ? area(c) : 0; };
const bounds = (list) => { const x = Math.min(...list.map((b) => b[0])), y = Math.min(...list.map((b) => b[1])); return [x, y, Math.max(...list.map((b) => b[0] + b[2])) - x, Math.max(...list.map((b) => b[1] + b[3])) - y]; };

/** What a text is for, told from its form; what it says stays out unless it belongs to the interface. */
const SLOTS = [["length", /^\d{1,2}:\d\d$/], ["date", /^.{0,8}(?:초|분|시간|일|주|개월|년) 전$|^\d{4}\.\s?\d|^\d{1,2}\.\d{1,2}\.?(?:\s|$)/], ["price", /^[월\s]*[\d,.]+\s?(?:원|만원)/], ["rate", /^[+\-▲▼]?\s?[\d.,]+\s?%$/], ["address", /^[a-z0-9.\-]+\.[a-z]{2,}(?:\s|\/|$)/i], ["number", /^[\d.,+\-°/:() ]+$/]];
const slotOf = (words) => SLOTS.find(([, test]) => test.test(words.trim()))?.[0];

/** Everything of a tree that paints, flat, in the part's own frame. `whole`: the tree fills the frame, and its own paint is the part's. */
function itemsOf(tree, frame, whole) {
  const out = []; let ids = 0;
  (function walk(n, opacity, top, path) {
    const at = [...path, ids++], from = out.length;
    const o = n.opacity ?? opacity, clip = n.cut ? cross(n.box, n.cut.box) : n.box, seen = cross(clip, frame), look = Object.fromEntries(["fill", "line", "shadow", "gradient"].filter((k) => n[k]).map((k) => [k, n[k]])), corner = n.radius ?? (n.cut?.radius && (n.picture || n.fill) ? n.cut.radius : undefined);
    if (!top && seen[2] > 0.4 && seen[3] > 0.4 && area(seen) > area(n.box) * 0.3) {
      if (n.picture) out.push({ kind: ["icon", "small picture"].includes(n.picture) && !n.ground && Math.max(...n.box.slice(2)) <= 40 && n.picture === "icon" ? "icon" : "picture", of: n.picture, box: seen, off: n.box[0] + n.box[2] > frame[2] + 4 ? n.box.slice(2) : undefined, z: n.z, corner, ...look, ground: n.ground, tone: n.tone, ink: n.ink, shape: n.shape, sketch: n.sketch, opacity: o });
      else if (Object.keys(look).length) out.push(Math.min(seen[2], seen[3]) <= 2.5 && n.fill && !n.line ? { kind: "rule", box: seen, z: n.z, ink: n.fill } : { kind: "box", box: seen, off: n.box[0] + n.box[2] > frame[2] + 4 ? n.box.slice(2) : undefined, z: n.z, corner, ...look, pad: n.pad, opacity: o });
    }
    const t = n.text?.color ? n.text : null, runs = (t?.runs ?? []).filter((r) => r[4].trim() && over([r[0], r[1], r[2], r[3]], frame) > r[2] * r[3] * 0.3);
    if (runs.length) {
      const mids = [...new Set(runs.map((r) => Math.round((r[1] + r[3] / 2) / 4)))], line = t.line === "normal" ? runs[0][3] : t.line, b = bounds(runs), pad = (n.pad ?? "0 0 0 0").split(" ").map(Number), inner = [n.box[0] + pad[3], b[1], n.box[2] - pad[1] - pad[3], b[3]], rows = mids.length;
      out.push({ kind: "text", box: [b[0], b[1] + b[3] / 2 - (rows > 1 ? b[3] - runs[0][3] + line : line) / 2, b[2], rows > 1 ? b[3] - runs[0][3] + line : line], wide: inner[2] > b[2] + 3 ? inner : null, z: runs[0][5] ?? n.z, words: runs.map((r) => r[4]).join(rows > 1 ? " " : ""), rows, own: t.own, opacity: o, align: t.align, clamp: t.clamp, deco: t.deco, type: { family: t.family, size: t.size, weight: t.weight, line: t.line, track: t.track }, ink: t.color, pieces: runs.map((r) => ({ x: r[0], y: r[1] + r[3] / 2, words: r[4], type: { family: t.family, size: t.size, weight: t.weight, line: t.line, track: t.track }, ink: t.color })) });
    }
    for (const i of out.slice(from)) i.path = at;
    for (const c of n.children ?? []) walk(c, o, false, at);
  })(tree, 1, whole, []);
  return out;
}

/** Pieces of a text in the order one reads them, a row after the other. */
function inOrder(pieces, line) { const rows = []; for (const p of [...pieces].sort((a, b) => a.y - b.y)) { const row = rows.at(-1); if (row && p.y - row[0].y < line / 2) row.push(p); else rows.push([p]); } return rows.map((r) => r.sort((a, b) => a.x - b.x)); }
/**
 * Pieces of one line of text written in several elements (a bold word, a link) are one text: with the look that most of its
 * letters have, and, where others begin it, end it or stand in it, with theirs beside it.
 */
function joinText(items) {
  const texts = items.filter((i) => i.kind === "text").sort((a, b) => a.box[1] - b.box[1] || a.box[0] - b.box[0]), gone = new Set();
  for (const a of texts) { if (gone.has(a)) continue; for (const b of texts) {
    if (a === b || gone.has(b) || a.type.size !== b.type.size || a.type.line !== b.type.line) continue;
    const beside = near(a.box[1] + a.box[3] / 2, b.box[1] + b.box[3] / 2, 3) && b.box[0] - (a.box[0] + a.box[2]) < a.type.size * 0.5 && a.box[0] - (b.box[0] + b.box[2]) < a.type.size * 0.5, woven = over(a.box, b.box) > 0 && (a.rows > 1 || b.rows > 1);
    if (!beside && !woven) continue; gone.add(b); const box = bounds([a.box, b.box]), line = a.type.line === "normal" ? a.type.size * 1.2 : a.type.line; Object.assign(a, { box, rows: Math.max(1, Math.round(box[3] / line)), pieces: [...a.pieces, ...b.pieces], joined: line, own: a.own && b.own, wide: a.wide ?? b.wide });
  } }
  for (const t of texts) if (t.joined && !gone.has(t)) {
    const rows = inOrder(t.pieces, t.joined), key = (p) => `${p.type.weight}|${p.ink}`, letters = new Map(), looks = []; for (const p of rows.flat()) { letters.set(key(p), (letters.get(key(p)) ?? 0) + p.words.replace(/\s/g, "").length); if (!looks.length || key(looks.at(-1)) !== key(p)) looks.push(p); }
    const most = Math.max(...letters.values()), main = rows.flat().find((p) => letters.get(key(p)) === most), look = (p) => (key(p) === key(main) ? undefined : { weight: p.type.weight, ink: p.ink }), within = new Map(looks.slice(1, -1).filter(look).map((p) => [key(p), look(p)]));
    Object.assign(t, { words: rows.map((r) => r.map((p) => p.words).join("")).join(" "), type: main.type, ink: main.ink, first: look(looks[0]), last: looks.length > 1 ? look(looks.at(-1)) : undefined, also: within.size ? [...within.values()] : undefined });
  }
  for (const t of texts) { delete t.pieces; delete t.joined; }
  return items.filter((i) => !gone.has(i));
}

/** A box as large as a picture or another box under or over it is that thing's dress, or a veil over it. */
function dress(items) {
  const gone = new Set(), alike = (a, b) => [0, 1, 2, 3].every((i) => near(a.box[i], b.box[i], 1.2)), clear = (c) => /rgba/.test(c ?? "");
  for (const p of items.filter((i) => i.kind === "picture")) for (const b of items) if (b.kind === "box" && !gone.has(b) && alike(p, b)) { gone.add(b); if (b.z < p.z) p.fill ??= clear(b.fill) ? undefined : b.fill; p.line ??= b.line; p.shadow ??= b.shadow; p.corner ??= b.corner; }
  const boxes = items.filter((i) => i.kind === "box" && !gone.has(i)); for (const a of boxes) for (const b of boxes) if (a !== b && a.z < b.z && !gone.has(a) && !gone.has(b) && alike(a, b)) { const [stay, go] = clear(b.fill) || !b.fill ? [a, b] : [b, a]; gone.add(go); for (const k of /* under a fill that hides it nothing of the ground is seen */ stay === b ? ["line", "shadow", "corner"] : ["fill", "line", "shadow", "gradient", "corner"]) stay[k] ??= go[k]; }
  return items.filter((i) => !gone.has(i));
}
/** Who holds whom: the smallest painted box or picture under an item that holds nearly all of it. */
function nest(items) {
  const hosts = items.filter((i) => i.kind === "box" || i.kind === "picture").sort((a, b) => area(a.box) - area(b.box)), roots = [];
  // Two cuts of one sign in one place are one sign.
  const twice = new Set(items.filter((i) => i.kind === "icon" && items.some((h) => h !== i && h.kind === "icon" && !(items.indexOf(h) > items.indexOf(i)) && over(h.box, i.box) > area(i.box) * 0.8 && area(i.box) > area(h.box) * 0.8))); items = items.filter((i) => !twice.has(i));
  for (const i of items) { const host = hosts.find((h) => h !== i && !twice.has(h) && (h.z <= i.z || (h.kind === "box" && h.line && !h.fill && !h.gradient)) && /* a mere outline holds what lies in it, painted before or after */ area(h.box) > area(i.box) * 1.02 && over(h.box, i.box) > area(i.box) * 0.85 && (h.kind !== "picture" || area(h.box) > 1200)) ; if (host) (host.items ??= []).push(i); else roots.push(i); }
  // A veil that fills its picture and holds nothing is part of the picture.
  for (const h of hosts) if (h.kind === "picture" && h.items) h.items = h.items.filter((i) => !(i.kind === "box" && !i.items?.length && area(i.box) > area(h.box) * 0.8));
  return roots;
}

const split = (items, i, slack) => { const list = [...items].sort((a, b) => a.box[i] - b.box[i]), out = [[list[0]]]; let end = list[0].box[i] + list[0].box[i + 2]; for (const it of list.slice(1)) { if (it.box[i] >= end - slack) out.push([it]); else out.at(-1).push(it); end = Math.max(end, it.box[i] + it.box[i + 2]); } return out; };
/** Rows and columns out of boxes, by the empty bands between them. */
function lay(items, frame) {
  if (items.length === 1) return finish(items[0]);
  // Rows or columns first: the one that leaves together what the page itself keeps together.
  const shared = items.reduce((n, it) => { let k = 0; while (k < n && it.path?.[k] === items[0].path[k]) k++; return k; }, items[0].path?.length ?? 0), whole = (groups) => { const of = new Map(); return groups.every((g, at) => g.every((it) => { const key = it.path?.[shared]; if (key === undefined) return true; const was = of.get(key) ?? at; of.set(key, was); return was === at; })); };
  for (const slack of [0.5, 3, 7]) for (const i of split(items, 1, slack).length > 1 && split(items, 0, slack).length > 1 && !whole(split(items, 1, slack)) && whole(split(items, 0, slack)) ? [0, 1] : [1, 0]) { const groups = split(items, i, slack); if (groups.length > 1) { const children = groups.map((g) => lay(g, i === 1 ? [frame[0], bounds(g.map((x) => x.box))[1], frame[2], bounds(g.map((x) => x.box))[3]] : bounds(g.map((x) => x.box)))); return { kind: i === 1 ? "column" : "row", box: bounds(children.map((c) => c.box)), children }; } }
  const [first, ...rest] = [...items].sort((a, b) => area(b.box) - area(a.box)); return { ...finish(first), over: rest.map((r) => finish(r)) };
}
function finish(item) { if (item.items?.length) { const inner = inside(item.items, item.box); return { ...item, items: undefined, flow: inner.flow, grid: inner.grid, ruled: inner.ruled, children: inner.children }; } return item; }
function inside(items, frame) {
  // A text that has the room of its column is as wide as it, when nothing stands beside it there.
  for (const t of items) if (t.wide && !t.stretched && t.wide[0] >= frame[0] - 1 && t.wide[0] + t.wide[2] <= frame[0] + frame[2] + 1 && !items.some((o) => o !== t && over(o.box, [t.wide[0], t.box[1], t.wide[2], t.box[3]]) > 0)) { t.full = [t.wide[0], t.wide[2]]; t.centre = /center/.test(t.align ?? "") || (!near(t.box[0], t.wide[0], 3) && near(t.box[0] + t.box[2] / 2, t.wide[0] + t.wide[2] / 2, 3)); }
  // Rules from edge to edge in both directions make a grid: its cells are known, and one of them stands for all.
  const across = items.filter((r) => r.kind === "rule" && r.box[2] > frame[2] * 0.9), down = items.filter((r) => r.kind === "rule" && r.box[3] > frame[3] * 0.9);
  if (across.length && down.length) { const cells = items.filter((r) => !across.includes(r) && !down.includes(r)).sort((a, b) => a.box[2] - b.box[2]); if (cells.length) return { flow: "grid", grid: [down.length + 1, across.length + 1], ruled: across[0].ink, children: [{ ...finish(cells[Math.floor(cells.length / 2)]), n: cells.length > 1 ? cells.length : undefined }], box: frame }; }
  const laid = lay(items, frame); return laid.kind === "row" || laid.kind === "column" ? { flow: laid.kind, children: laid.children, box: laid.box } : { flow: "column", children: [laid], box: laid.box };
}

/** Padding, gaps and where things stand, from the places; then the places go. */
function space(node, frame) {
  const kids = node.children; if (!kids?.length) return node; for (const k of kids) space(k, k.box); if (node.flow === "grid") return node;
  if (kids.length === 1 && !kids[0].full && node.flow === "column" && kids[0].kind !== "row" && kids[0].kind !== "column" && kids[0].box[2] < frame[2] - 3) node.flow = "row";
  const i = node.flow === "row" || node.kind === "row" ? 0 : 1, o = 1 - i, b = bounds(kids.map((k) => (k.full && i === 1 ? [k.full[0], k.box[1], k.full[1], k.box[3]] : k.box))), root = node.kind !== "row" && node.kind !== "column";
  const pad = [b[1] - frame[1], frame[0] + frame[2] - b[0] - b[2], frame[1] + frame[3] - b[1] - b[3], b[0] - frame[0]].map((v) => Math.max(0, r1(v))), content = root ? [frame[0] + pad[3], frame[1] + pad[0], frame[2] - pad[1] - pad[3], frame[3] - pad[0] - pad[2]] : frame;
  const gaps = kids.slice(1).map((k, n) => r1(k.box[i] - kids[n].box[i] - kids[n].box[i + 2])), size = content[i + 2];
  if (gaps.length) { const wide = Math.max(...gaps); const next = Math.max(0, ...gaps.filter((v) => v !== wide)); if (wide > 28 && (wide > next * 3 || (wide > size * 0.22 && next < 24)) && (i === 0 || root) && gaps.filter((v) => v === wide).length === 1 && !(i === 1 && wide < size * 0.3)) { node.apart = gaps.indexOf(wide) + 1; kids[node.apart].pushed = true; } const rest = gaps.filter((_, n) => n + 1 !== node.apart), n = new Map(); for (const v of rest) { const k = Math.round(v); n.set(k, (n.get(k) ?? 0) + 1); } const most = [...n].sort((a, b) => b[1] - a[1])[0]?.[0]; if (most > 0) node.gap = most; rest.length && kids.slice(1).forEach((k, at) => { if (at + 1 !== node.apart && !near(gaps[at], most ?? 0, 1)) k.before = r1(gaps[at]); }); }
  if (root) {
    // The same room on both sides of something that does not fill the box is not a padding: it stands in the middle.
    const filled = i === 1 && kids.some((k) => k.full || k.apart || k.kind === "box" || k.kind === "picture" || k.kind === "rule"), ragged = !node.apart && !filled && !(i === 0 && kids.at(-1).kind !== "text") && !near(pad[1], pad[3], 2);
    if (near(pad[1], pad[3], 2) && pad[1] > 1 && !node.apart && (i === 0 || !filled)) { node.centred = true; pad[1] = pad[3] = 0; } if (i === 0 && near(pad[0], pad[2], 1.6)) pad[0] = pad[2] = 0;
    node.space = pad; if (ragged && pad[1] > 1) node.ragged = true;
  }
  for (const k of kids) {
    const kb = k.box, start = near(kb[o], content[o], 2), end = near(kb[o] + kb[o + 2], content[o] + content[o + 2], 2), mid = near(kb[o] + kb[o + 2] / 2, content[o] + content[o + 2] / 2, 2);
    if (i === 1) { if (k.apart) { const left = r1(kb[0] - content[0]), right = r1(content[0] + content[2] - kb[0] - kb[2]); if (left > 1.5 || right > 1.5) k.inset = [left, right]; else k.fills = true; continue; } if (k.full ? k.centre : mid && !start && !(k.kind === "text" && k.rows > 1 && !/center/.test(k.align ?? ""))) k.stands = "centre"; else if (end && !start && !k.full) k.stands = "right"; if ((start && end) || (k.full && near(k.full[1], content[2], 2))) k.fills = true;
      // Set in from the column's edge.
      const from = k.full ? [k.full[0], k.full[0] + k.full[1]] : [kb[0], kb[0] + kb[2]], left = r1(from[0] - content[0]), right = r1(content[0] + content[2] - from[1]); if (!node.centred && !k.stands && left > 1.5) k.inset = k.full || k.apart || k.kind === "box" || (k.kind === "row" && k.children.length > 1 && right < content[2] * 0.12) ? [left, right] : [left]; }
    else if (!mid) k.stands = start ? "top" : end ? "bottom" : undefined;
  }
  return node;
}

const sizeOf = (n) => n.off ?? n.box.slice(2);
const signature = (n) => (n.kind === "text" ? `t${n.type.size}/${n.type.weight}/${n.ink}` : n.kind === "icon" ? `i${Math.round(n.box[3] / 6)}` : n.kind === "rule" ? "r" : n.kind === "picture" ? `p${Math.round(sizeOf(n)[0] / 8)}x${Math.round(sizeOf(n)[1] / 8)}(${(n.children ?? []).map(signature)})` : `${n.kind}${n.kind === "box" ? `${n.fill}|${n.line}|${n.corner}` : ""}(${(n.children ?? []).map(signature)})`);
export const textsOf = (n) => [...(n.kind === "text" ? [n] : []), ...(n.children ?? []).flatMap(textsOf)];
const sketchesOf = (n) => [...(n.kind === "icon" ? [n.sketch] : []), ...(n.children ?? []).flatMap(sketchesOf)];
/** Two icons are one drawing when their sketches hardly differ; one without a sketch is taken for the same. */
const drawnAlike = (a, b) => { const p = sketchesOf(a), q = sketchesOf(b); return p.every((s, i) => !s || !q[i] || [...s].reduce((n, c, k) => n + Math.abs(parseInt(c, 16) - parseInt(q[i][k], 16)), 0) / (64 * 15) < 0.12); };
/** What repeats is said once, with how many. */
function repeat(node) {
  for (const k of node.children ?? []) repeat(k);
  const list = node.children ?? [], out = [], signs = list.map(signature);
  for (let i = 0; i < list.length;) {
    let best = null; for (const p of [1, 2, 3]) { let n = 1; if (list.slice(i + 1, i + p).some((k) => k.pushed)) break; while (i + (n + 1) * p <= list.length && signs.slice(i, i + p).every((s, k) => s === signs[i + n * p + k] && !list[i + n * p + k].pushed && drawnAlike(list[i + k], list[i + n * p + k]))) n++; if (n >= (p === 1 ? 3 : 2) && (!best || n * p > best.n * best.p)) best = { n, p }; }
    // A row that ends without its last divider still repeats.
    if (!best) { out.push(list[i++]); continue; }
    const unit = list.slice(i, i + best.p), all = list.slice(i, i + best.n * best.p), flow = node.flow ?? node.kind;
    const before = unit[0].before, one = best.p === 1 ? unit[0] : { kind: flow, box: bounds(unit.map((u) => u.box)), children: unit.map((u, k) => (k ? u : { ...u, before: undefined })), gap: node.gap }; if (best.p === 1) { const same = (key) => all.every((k) => JSON.stringify(k[key]) === JSON.stringify(one[key])); if (one.kind === "box" && !same("fill")) one.varies = "fill"; if (one.kind === "text") one.rows = Math.max(...all.map((k) => k.rows)); }
    const mine = textsOf(one), theirs = Array.from({ length: best.n }, (_, k) => all.slice(k * best.p, (k + 1) * best.p).flatMap(textsOf)); if (theirs.every((t) => t.length === mine.length)) mine.forEach((t, k) => { t.many = [...new Set(theirs.map((x) => x[k].words.trim()))].filter((w) => !w.endsWith("…")); });
    out.push({ ...one, n: best.n, before, pushed: unit[0].pushed }); if (all.at(-1).off) node.past = true; i += best.n * best.p;
    if (best.p > 1 && list[i] && signature(list[i]) === signs[i - best.n * best.p]) { out.push(list[i++]); }
  }
  if (list.length) { node.children = out; if (node.apart) node.apart = Math.max(1, out.findIndex((k) => k.pushed)); } return node;
}

/** A wrapper with one child, or a column in a column, says nothing of its own. */
function plain(node) {
  if (!node.children) return node; node.children = node.children.map(plain).flatMap((k) => (k.kind === node.flow || (node.kind === k.kind && ["row", "column"].includes(k.kind))) && !k.n && !k.apart && !node.apart && k.gap === node.gap && !k.stands ? k.children.map((c, i) => (i || !k.before ? c : { ...c, before: k.before })) : [k]);
  return node;
}

/** A colour as [r, g, b, a], or null. */
const rgbaOf = (c) => { const hex = /^#(..)(..)(..)$/.exec(c), m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(c); return c === "transparent" ? [0, 0, 0, 0] : hex ? [...hex.slice(1).map((v) => parseInt(v, 16)), 1] : m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
/**
 * A gradient with the colour it lies on in it: what is seen. One that hides the colour stays as it is. Where it lets it through,
 * each stop is laid over the colour; between two stops that comes to the same, because the browser mixes them with their
 * transparency. Null when a stop is written in a way this does not know, or the stops are mixed in another space.
 */
function laidOver(gradient, fill) {
  const layers = gradient.split(/, (?![^(]*(?:\([^()]*\)[^()]*)*\))/), low = layers.pop(), under = rgbaOf(fill), STOP = /rgba?\([^)]*\)|\btransparent\b|#[0-9a-f]{6}\b/gi, stops = (low.match(STOP) ?? []).map(rgbaOf), rest = low.replace(STOP, "");
  if (/\b(?:color|oklch|oklab|lch|lab|hwb|hsl)a?\([^)]*\//i.test(rest) || !under || stops.includes(null)) return null; if (stops.every((s) => s[3] === 1)) return gradient; if (/\b(?:color|oklch|oklab|lch|lab|hwb|hsl)a?\(| in [a-z]/i.test(rest)) return null;
  return [...layers, low.replace(STOP, (c) => { const [r, g, b, a] = rgbaOf(c), all = a + under[3] * (1 - a), mix = [r, g, b].map((v, i) => Math.round(all ? (v * a + under[i] * under[3] * (1 - a)) / all : 0)); return all > 0.999 ? `rgb(${mix.join(", ")})` : `rgba(${mix.join(", ")}, ${Math.round(all * 1000) / 1000})`; })].join(", ");
}

export function insideOf(part) {
  // The tree is the part when it fills its frame. A bar that is narrower than the room it stands in, or a sheet at its foot, is a box in it.
  const frame = [0, 0, part.w, part.h], t = part.tree, whole = frame.every((v, i) => near(t.box[i], v, 3)), root = { kind: "box", box: frame, ...(whole ? { ...Object.fromEntries(["fill", "line", "shadow", "gradient"].filter((k) => t[k]).map((k) => [k, t[k]])), corner: t.radius ?? t.cut?.radius } : {}), on: part.on };
  let items = joinText(itemsOf(t, frame, whole).filter((i) => (i.opacity ?? 1) > 0.05));
  // A fill like the one it lies on is not seen; on a picture every fill is.
  const under = (i) => { const h = items.filter((h) => h !== i && (h.kind === "box" && h.fill || h.kind === "picture") && h.z < i.z && over(h.box, i.box) > area(i.box) * 0.95).sort((a, b) => b.z - a.z)[0]; return h ? (h.kind === "picture" ? null : h.fill) : root.fill ?? part.on; };
  items = items.filter((i) => !(i.kind === "box" && !i.line && !i.shadow && !i.gradient && i.fill === under(i)));
  if (t.picture && whole) items.unshift({ kind: "picture", of: t.picture, box: frame, z: t.z, corner: t.radius, ground: t.ground, tone: t.tone, shape: t.shape, ink: t.ink });
  // A box as large as the part itself is the part.
  const same = items.find((i) => i.kind === "box" && near(i.box[2], part.w, 2) && near(i.box[3], part.h, 2)); if (same && !root.fill) { if (same.fill && !/rgba/.test(same.fill)) delete root.gradient; Object.assign(root, Object.fromEntries(["fill", "line", "shadow", "gradient", "corner"].filter((k) => same[k]).map((k) => [k, same[k]]))); items = items.filter((i) => i !== same); }
  if (!items.length) return root;
  const roots = nest(dress(items)), inner = inside(roots, frame); Object.assign(root, { flow: inner.flow, children: inner.children }); space(root, frame); repeat(root); plain(root);
  (function seen(n) { const g = n.fill && n.gradient && laidOver(n.gradient, n.fill); if (g) { n.gradient = g; delete n.fill; } n.children?.forEach(seen); n.over?.forEach(seen); })(root);
  // The largest letters are the title; short ones a name; long ones text.
  const texts = []; (function all(n) { if (n.kind === "text") texts.push(n); n.children?.forEach(all); n.over?.forEach(all); })(root); const weight = (x) => x.type.size * 100 + x.type.weight, top = Math.max(0, ...texts.filter((x) => !x.own && !slotOf(x.words)).map(weight));
  for (const x of texts) { const form = slotOf(x.words); if (x.own && !form) x.say = (x.many ?? [x.words.trim()]).slice(0, 12).join(" | "); else x.slot = form ?? (weight(x) === top ? "title" : x.rows > 1 || x.words.trim().length > 16 ? "text" : "name"); }
  if (part.varies?.length) root.varies = part.varies[0]; if (part.n > 1) root.times = { n: part.n, ...part.stands }; return root;
}

/* ─────────── in the file ─────────── */

const four = (p) => { const [t, r, b, l] = p; return (t === b && r === l ? (t === r ? [t] : [t, r]) : r === l ? [t, r, b] : p).map(px).join(" "); };
/** names: { color(value) → name or null, type(type) → name or null } */
export function toLines(node, names = {}) {
  const color = (v) => names.color?.(v) ?? v, type = (t) => names.type?.(t) ?? `${t.size}px/${t.weight}${t.line === "normal" ? "" : ` line ${t.line}px`}${t.track ? ` track ${t.track}px` : ""}`, out = [];
  const paint = (n) => [n.fill && `fill ${color(n.fill)}${n.varies === "fill" ? " (changes with the content)" : ""}`, n.gradient && `fill ${n.gradient}`, n.line && `line ${n.line.replace(/(?:#[0-9a-f]{6}|rgba?\([^)]*\))/gi, (c) => color(c))}`, n.corner !== undefined && `corner ${/ /.test(String(n.corner)) ? String(n.corner).split(" ").map((v) => `${v}px`).join(" ") : n.corner >= Math.min(...n.box.slice(2)) / 2 - 0.6 && n.corner > 2 ? "round" : px(n.corner)}`, n.shadow && `shadow ${n.shadow}`];
  const flow = (n) => { const f = n.flow ?? n.kind; return [n.space?.some((v) => v > 0.5) && (n.ragged ? `pad ${[["top", 0], ["bottom", 2], ["left", 3]].filter(([, k]) => n.space[k] > 0.5).map(([side, k]) => `${side} ${px(n.space[k])}`).join(" ")}` : `pad ${four(n.space)}`), n.centred && "content in the middle", n.grid && `grid ${n.grid[0]} × ${n.grid[1]}`, n.ruled && `ruled ${color(n.ruled)}`, n.children?.length > 1 || n.children?.[0]?.n ? n.gap && `gap ${px(n.gap)}` : null, n.apart && (n.apart === 1 && n.children.length === 2 ? "pushed apart" : `pushed apart after ${n.apart}`)].concat(f === "row" && n.kind !== "row" ? ["row"] : [], n.past ? "runs past the edge" : []); };
  const place = (n) => [n.stands, n.inset && `set in ${n.inset.map(px).join(" ")}`, n.before !== undefined && `${px(n.before)} after the one before`];
  const line = (depth, head, props) => out.push(`${"  ".repeat(depth)}- ${head}: ${props.flat().filter(Boolean).join(" · ") || "plain"}`);
  (function walk(n, depth) {
    const many = n.n ? `${n.n} × ` : "", [, , w, h] = n.box, wide = n.fills ? "full" : px(w);
    if (n.kind === "text") line(depth, `${many}text ${n.say ? `"${n.say.replace(/"/g, "'")}"` : `(${n.slot})`}`, [type(n.type), color(n.ink), ...[["first", n.first], ["last", n.last], ...(n.also ?? []).map((l) => ["some", l])].filter(([, l]) => l).map(([which, l]) => `${which} words ${[l.weight !== n.type.weight && l.weight, l.ink !== n.ink && color(l.ink)].filter(Boolean).join(" ")}`), n.rows > 1 && `${n.rows} lines`, n.deco && n.deco, n.opacity < 0.98 && `opacity ${n.opacity}`, place(n)]);
    else if (n.kind === "rule") line(depth, `${many}rule`, [n.fills ? `full × ${px(h)}` : `${px(w)} × ${px(h)}`, color(n.ink), place(n)]);
    else if (n.mark?.app) return line(depth, `${many}app icon (${sayMark(n.mark, color)[1]})`, [`${wide} × ${px(h)}`, n.corner !== undefined && paint({ corner: n.corner, box: n.box }), place(n)]);
    else if (n.mark && !n.mark.shows) { const [head, what] = sayMark(n.mark), at = n.shape ?? n.box; return line(depth, `${many}${head} (${what})`, [`${px(at[2])} × ${px(at[3])}`, n.mark.ink && color(n.mark.ink), place(n)]); }
    else if (n.kind === "icon") line(depth, `${many}icon`, [`${px(n.shape?.[2] ?? w)} × ${px(n.shape?.[3] ?? h)}`, place(n)]);
    else if (n.kind === "picture") line(depth, `${many}picture (${n.mark ? sayMark(n.mark)[1] : n.of === "icon" ? "icon tile" : n.of})`, [`${wide} × ${px(h)}`, n.corner !== undefined && paint({ corner: n.corner, box: n.box }), n.ground && `ground ${color(n.ground)}`, flow({ ...n, space: n.space }), place(n)]);
    else if (n.kind === "box") line(depth, `${many}${depth ? "box" : "part"}`, [`${depth && n.fills ? "full" : px(w)} × ${px(h)}`, flow(n), paint(n), n.opacity < 0.98 && `opacity ${n.opacity}`, place(n)]);
    else line(depth, `${many}${n.kind}`, [n.fills || (n.apart && !n.inset) ? "full" : null, flow(n), place(n)]);
    for (const k of n.children ?? []) walk(k, depth + 1); for (const k of n.over ?? []) walk({ ...k, before: undefined }, depth + 1);
  })(node, 0);
  return out;
}
