/**
 * The inside of a part, in words a person can read and a script can draw: rows and columns with their padding and gaps, text
 * steps, pictures with their ratio and corner. No place on the page and nothing of what the page was about that day.
 *
 *   insideOf(part, names)  a part of a sweep  → a tree of rows and columns
 *   toLines / fromLines    that tree          ↔ a nested list in DESIGN.md
 *   drawInside(node, look) that tree          → HTML
 */
import { readMark, sayMark } from "./marks.mjs";

const r1 = (n) => Math.round(n * 10) / 10, near = (a, b, by = 2) => Math.abs(a - b) <= by;
const cross = (a, b) => { const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]); return [x, y, Math.min(a[0] + a[2], b[0] + b[2]) - x, Math.min(a[1] + a[3], b[1] + b[3]) - y]; };
const area = (b) => Math.max(0, b[2]) * Math.max(0, b[3]), over = (a, b) => { const c = cross(a, b); return c[2] > 0.5 && c[3] > 0.5 ? area(c) : 0; };
const bounds = (list) => { const x = Math.min(...list.map((b) => b[0])), y = Math.min(...list.map((b) => b[1])); return [x, y, Math.max(...list.map((b) => b[0] + b[2])) - x, Math.max(...list.map((b) => b[1] + b[3])) - y]; };

/** What a text is for, told from its form; what it says stays out unless it belongs to the interface. */
const SLOTS = [["length", /^\d{1,2}:\d\d$/], ["date", /^.{0,8}(?:초|분|시간|일|주|개월|년) 전$|^\d{4}\.\s?\d|^\d{1,2}\.\d{1,2}\.?(?:\s|$)/], ["price", /^[월\s]*[\d,.]+\s?(?:원|만원)/], ["rate", /^[+\-▲▼]?\s?[\d.,]+\s?%$/], ["address", /^[a-z0-9.\-]+\.[a-z]{2,}(?:\s|\/|$)/i], ["number", /^[\d.,+\-°/:() ]+$/]];
const slotOf = (words) => SLOTS.find(([, test]) => test.test(words.trim()))?.[0];

/** Everything of a tree that paints, flat, in the part's own frame. */
function itemsOf(tree, frame) {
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
      out.push({ kind: "text", box: [b[0], b[1] + b[3] / 2 - (rows > 1 ? b[3] - runs[0][3] + line : line) / 2, b[2], rows > 1 ? b[3] - runs[0][3] + line : line], wide: inner[2] > b[2] + 3 ? inner : null, z: runs[0][5] ?? n.z, words: runs.map((r) => r[4]).join(rows > 1 ? " " : ""), rows, own: t.own, opacity: o, align: t.align, clamp: t.clamp, deco: t.deco, type: { family: t.family, size: t.size, weight: t.weight, line: t.line, track: t.track }, ink: t.color });
    }
    for (const i of out.slice(from)) i.path = at;
    for (const c of n.children ?? []) walk(c, o, false, at);
  })(tree, 1, true, []);
  return out;
}

/** Pieces of one line of text written in several elements (a bold word, a link) are one text with a second look. */
function joinText(items) {
  const texts = items.filter((i) => i.kind === "text").sort((a, b) => a.box[1] - b.box[1] || a.box[0] - b.box[0]), gone = new Set();
  for (const a of texts) { if (gone.has(a)) continue; for (const b of texts) {
    if (a === b || gone.has(b) || a.type.size !== b.type.size || a.type.line !== b.type.line) continue;
    const beside = near(a.box[1] + a.box[3] / 2, b.box[1] + b.box[3] / 2, 3) && b.box[0] - (a.box[0] + a.box[2]) < a.type.size * 0.5 && a.box[0] - (b.box[0] + b.box[2]) < a.type.size * 0.5, woven = over(a.box, b.box) > 0 && (a.rows > 1 || b.rows > 1);
    if (!beside && !woven) continue; gone.add(b); const main = a.words.length >= b.words.length ? a : b, other = main === a ? b : a;
    if (other.type.weight !== main.type.weight || other.ink !== main.ink) a.also = { weight: other.type.weight, ink: other.ink };
    const box = bounds([a.box, b.box]), line = a.type.line === "normal" ? a.type.size * 1.2 : a.type.line; Object.assign(a, { box, rows: Math.max(1, Math.round(box[3] / line)), words: a.words + b.words, type: main.type, ink: main.ink, own: a.own && b.own, wide: a.wide ?? b.wide });
  } }
  return items.filter((i) => !gone.has(i));
}

/** A box as large as a picture or another box under or over it is that thing's dress, or a veil over it. */
function dress(items) {
  const gone = new Set(), alike = (a, b) => [0, 1, 2, 3].every((i) => near(a.box[i], b.box[i], 1.2)), clear = (c) => /rgba/.test(c ?? "");
  for (const p of items.filter((i) => i.kind === "picture")) for (const b of items) if (b.kind === "box" && !gone.has(b) && alike(p, b)) { gone.add(b); if (b.z < p.z) p.fill ??= clear(b.fill) ? undefined : b.fill; p.line ??= b.line; p.shadow ??= b.shadow; p.corner ??= b.corner; }
  const boxes = items.filter((i) => i.kind === "box" && !gone.has(i)); for (const a of boxes) for (const b of boxes) if (a !== b && a.z < b.z && !gone.has(a) && !gone.has(b) && alike(a, b)) { const [stay, go] = clear(b.fill) || !b.fill ? [a, b] : [b, a]; gone.add(go); for (const k of ["fill", "line", "shadow", "gradient", "corner"]) stay[k] ??= go[k]; }
  return items.filter((i) => !gone.has(i));
}
/** Who holds whom: the smallest painted box or picture under an item that holds nearly all of it. */
function nest(items) {
  const hosts = items.filter((i) => i.kind === "box" || i.kind === "picture").sort((a, b) => area(a.box) - area(b.box)), roots = [];
  // Two cuts of one sign in one place are one sign.
  const twice = new Set(items.filter((i) => i.kind === "icon" && items.some((h) => h !== i && h.kind === "icon" && !(items.indexOf(h) > items.indexOf(i)) && over(h.box, i.box) > area(i.box) * 0.8 && area(i.box) > area(h.box) * 0.8))); items = items.filter((i) => !twice.has(i));
  for (const i of items) { const host = hosts.find((h) => h !== i && !twice.has(h) && h.z <= i.z && area(h.box) > area(i.box) * 1.02 && over(h.box, i.box) > area(i.box) * 0.85 && (h.kind !== "picture" || area(h.box) > 1200)) ; if (host) (host.items ??= []).push(i); else roots.push(i); }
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

export function insideOf(part) {
  const frame = [0, 0, part.w, part.h], t = part.tree, root = { kind: "box", box: frame, ...Object.fromEntries(["fill", "line", "shadow", "gradient"].filter((k) => t[k] && near(t.box[2], part.w, 3)).map((k) => [k, t[k]])), corner: t.radius ?? t.cut?.radius, on: part.on };
  let items = joinText(itemsOf(t, frame).filter((i) => (i.opacity ?? 1) > 0.05));
  // A fill like the one it lies on is not seen; on a picture every fill is.
  const under = (i) => { const h = items.filter((h) => h !== i && (h.kind === "box" && h.fill || h.kind === "picture") && h.z < i.z && over(h.box, i.box) > area(i.box) * 0.95).sort((a, b) => b.z - a.z)[0]; return h ? (h.kind === "picture" ? null : h.fill) : t.fill ?? part.on; };
  items = items.filter((i) => !(i.kind === "box" && !i.line && !i.shadow && !i.gradient && i.fill === under(i)));
  if (t.picture) items.unshift({ kind: "picture", of: t.picture, box: frame, z: t.z, corner: t.radius, ground: t.ground, tone: t.tone, shape: t.shape, ink: t.ink });
  // A box as large as the part itself is the part.
  const same = items.find((i) => i.kind === "box" && near(i.box[2], part.w, 2) && near(i.box[3], part.h, 2)); if (same && !root.fill) { Object.assign(root, Object.fromEntries(["fill", "line", "shadow", "gradient", "corner"].filter((k) => same[k]).map((k) => [k, same[k]]))); items = items.filter((i) => i !== same); }
  if (!items.length) return root;
  const roots = nest(dress(items)), inner = inside(roots, frame); Object.assign(root, { flow: inner.flow, children: inner.children }); space(root, frame); repeat(root); plain(root);
  // The largest letters are the title; short ones a name; long ones text.
  const texts = []; (function all(n) { if (n.kind === "text") texts.push(n); n.children?.forEach(all); n.over?.forEach(all); })(root); const weight = (x) => x.type.size * 100 + x.type.weight, top = Math.max(0, ...texts.filter((x) => !x.own && !slotOf(x.words)).map(weight));
  for (const x of texts) { const form = slotOf(x.words); if (x.own && !form) x.say = (x.many ?? [x.words.trim()]).slice(0, 12).join(" | "); else x.slot = form ?? (weight(x) === top ? "title" : x.rows > 1 || x.words.trim().length > 16 ? "text" : "name"); }
  if (part.varies?.length) root.varies = part.varies[0]; if (part.n > 1) root.times = { n: part.n, ...part.stands }; return root;
}

/* ─────────── in the file ─────────── */

const px = (v) => `${r1(v)}px`, four = (p) => { const [t, r, b, l] = p; return (t === b && r === l ? (t === r ? [t] : [t, r]) : r === l ? [t, r, b] : p).map(px).join(" "); };
/** names: { color(value) → name or null, type(type) → name or null } */
export function toLines(node, names = {}) {
  const color = (v) => names.color?.(v) ?? v, type = (t) => names.type?.(t) ?? `${t.size}px/${t.weight}${t.line === "normal" ? "" : ` line ${t.line}px`}${t.track ? ` track ${t.track}px` : ""}`, out = [];
  const paint = (n) => [n.fill && `fill ${color(n.fill)}${n.varies === "fill" ? " (changes with the content)" : ""}`, n.gradient && `fill ${n.gradient}`, n.line && `line ${n.line.replace(/(?:#[0-9a-f]{6}|rgba?\([^)]*\))/gi, (c) => color(c))}`, n.corner !== undefined && `corner ${/ /.test(String(n.corner)) ? String(n.corner).split(" ").map((v) => `${v}px`).join(" ") : n.corner >= Math.min(...n.box.slice(2)) / 2 - 0.6 && n.corner > 2 ? "round" : px(n.corner)}`, n.shadow && `shadow ${n.shadow}`];
  const flow = (n) => { const f = n.flow ?? n.kind; return [n.space?.some((v) => v > 0.5) && (n.ragged ? `pad ${[["top", 0], ["bottom", 2], ["left", 3]].filter(([, k]) => n.space[k] > 0.5).map(([side, k]) => `${side} ${px(n.space[k])}`).join(" ")}` : `pad ${four(n.space)}`), n.centred && "content in the middle", n.grid && `grid ${n.grid[0]} × ${n.grid[1]}`, n.ruled && `ruled ${color(n.ruled)}`, n.children?.length > 1 || n.children?.[0]?.n ? n.gap && `gap ${px(n.gap)}` : null, n.apart && (n.apart === 1 && n.children.length === 2 ? "pushed apart" : `pushed apart after ${n.apart}`)].concat(f === "row" && n.kind !== "row" ? ["row"] : [], n.past ? "runs past the edge" : []); };
  const place = (n) => [n.stands, n.inset && `set in ${n.inset.map(px).join(" ")}`, n.before !== undefined && `${px(n.before)} after the one before`];
  const line = (depth, head, props) => out.push(`${"  ".repeat(depth)}- ${head}: ${props.flat().filter(Boolean).join(" · ") || "plain"}`);
  (function walk(n, depth) {
    const many = n.n ? `${n.n} × ` : "", [, , w, h] = n.box, wide = n.fills ? "full" : px(w);
    if (n.kind === "text") line(depth, `${many}text ${n.say ? `"${n.say.replace(/"/g, "'")}"` : `(${n.slot})`}`, [type(n.type), color(n.ink), n.also && `some words ${[n.also.weight !== n.type.weight && n.also.weight, n.also.ink !== n.ink && color(n.also.ink)].filter(Boolean).join(" ")}`, n.rows > 1 && `${n.rows} lines`, n.deco && n.deco, n.opacity < 0.98 && `opacity ${n.opacity}`, place(n)]);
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

const SIZE = /^(full|[\d.]+px) × ([\d.]+)px$/;
/** Back from the file. What it does not understand it says, so that nothing is drawn by luck. */
export function fromLines(lines) {
  const stack = [], strange = []; let root = null;
  for (const raw of lines) {
    const m = /^(\s*)- (?:(\d+) × )?(part|box|row|column|text|rule|icon|app icon|logo|picture)(?: \(((?:[^()]|\([^()]*\))*)\)| "([^"]*)")?: (.*)$/.exec(raw); if (!m) { strange.push(raw); continue; }
    const [, lead, many, kind, what, say, rest] = m, n = { kind: kind === "part" ? "box" : kind, ...(many ? { n: +many } : {}), children: [] }; if (kind === "text") Object.assign(n, say !== undefined ? { say } : { slot: what }); if (kind === "picture") n.of = what?.split(":")[0]; if (["app icon", "logo"].includes(kind) || (what && (kind === "icon" || (kind === "picture" && what.includes(":"))))) { n.mark = readMark(kind, what ?? ""); if (!n.mark) strange.push(`(${what})  in  ${raw.trim()}`); if (kind !== "picture") n.kind = "icon"; }
    // A comma or a dot inside a shadow stays with it: fields are parted by " · " only.
    for (const field of rest.split(" · ")) {
      let v; if (field === "plain") continue; if ((v = SIZE.exec(field))) Object.assign(n, { w: v[1] === "full" ? "full" : parseFloat(v[1]), h: +v[2] }); else if (field === "full") n.w = "full"; else if ((v = /^pad ((?:top|bottom|left).+)$/.exec(field))) { const s = Object.fromEntries([...v[1].matchAll(/(top|bottom|left) ([\d.]+px)/g)].map((m) => [m[1], m[2]])); n.pad = `${s.top ?? 0} 0 ${s.bottom ?? 0} ${s.left ?? 0}`; } else if ((v = /^pad (.+)$/.exec(field))) n.pad = v[1]; else if (field === "content in the middle") n.centred = true; else if ((v = /^grid (\d+) × (\d+)$/.exec(field))) n.grid = [+v[1], +v[2]]; else if ((v = /^ruled (.+)$/.exec(field))) n.ruled = v[1]; else if ((v = /^set in ([\d.]+)px(?: (-?[\d.]+)px)?$/.exec(field))) n.inset = [+v[1], v[2] === undefined ? undefined : +v[2]]; else if ((v = /^gap ([\d.]+)px$/.exec(field))) n.gap = +v[1]; else if (field === "row") n.flow = "row"; else if (field === "runs past the edge") n.past = true;
      else if ((v = /^pushed apart(?: after (\d+))?$/.exec(field))) n.apart = +(v[1] ?? 1); else if ((v = /^fill (.+?)( \(changes with the content\))?$/.exec(field))) { n.fill = v[1]; if (v[2]) n.varies = true; } else if ((v = /^line (.+)$/.exec(field))) n.line = v[1]; else if ((v = /^corner (.+)$/.exec(field))) n.corner = v[1]; else if ((v = /^shadow (.+)$/.exec(field))) n.shadow = v[1]; else if ((v = /^ground (.+)$/.exec(field))) n.ground = v[1];
      else if (["centre", "right", "top", "bottom"].includes(field)) n.stands = field; else if ((v = /^(-?[\d.]+)px after the one before$/.exec(field))) n.before = +v[1]; else if ((v = /^(\d+) lines$/.exec(field))) n.rows = +v[1]; else if ((v = /^opacity ([\d.]+)$/.exec(field))) n.opacity = +v[1]; else if ((v = /^some words (.+)$/.exec(field))) n.also = v[1]; else if (["underline", "line-through"].includes(field)) n.deco = field;
      else if (kind === "text" && !n.type) n.type = field; else if (["text", "rule", "icon", "logo"].includes(kind) && !n.ink) n.ink = field; else strange.push(`${field}  in  ${raw.trim()}`);
    }
    const depth = lead.length / 2; stack.length = depth; if (depth) stack[depth - 1].children.push(n); else root = n; stack[depth] = n;
  }
  return { root, strange };
}

/** A tree that was read from a file, written again. The same words must come out, or the file says something nobody reads. */
export function linesOf(root) {
  const out = [], size = (v) => (typeof v === "number" ? px(v) : v);
  (function walk(n, depth) {
    const many = n.n ? `${n.n} × ` : "", m = n.mark, [head, what] = m ? sayMark({ ...m, ...(m.icon && { weight: m.weight }) }) : [n.kind], wh = n.w === undefined ? null : `${size(n.w)}${n.h === undefined ? "" : ` × ${px(n.h)}`}`, ragged = / 0 /.test(` ${n.pad} `) && n.pad.split(" ");
    const name = n.kind === "text" ? `text ${n.say === undefined ? `(${n.slot})` : `"${n.say}"`}` : m ? `${head} (${what})` : n.kind === "picture" ? `picture (${n.of})` : n.kind === "box" && !depth ? "part" : n.kind;
    const place = [n.stands, n.inset && `set in ${n.inset.filter((v) => v !== undefined).map(px).join(" ")}`, n.before !== undefined && `${px(n.before)} after the one before`], flow = [n.pad && (ragged ? `pad ${[["top", ragged[0]], ["bottom", ragged[2]], ["left", ragged[3]]].filter(([, v]) => v !== "0").map((v) => v.join(" ")).join(" ")}` : `pad ${n.pad}`), n.centred && "content in the middle", n.grid && `grid ${n.grid[0]} × ${n.grid[1]}`, n.ruled && `ruled ${n.ruled}`, n.gap && `gap ${px(n.gap)}`, n.apart && (n.apart === 1 && n.children.length === 2 ? "pushed apart" : `pushed apart after ${n.apart}`), n.flow === "row" && "row", n.past && "runs past the edge"];
    const props = n.kind === "text" ? [n.type, n.ink, n.also && `some words ${n.also}`, n.rows && `${n.rows} lines`, n.deco, n.opacity && `opacity ${n.opacity}`] : n.kind === "rule" || n.kind === "icon" ? [wh, n.ink, m?.app && n.corner && `corner ${n.corner}`] : n.kind === "picture" ? [wh, n.corner && `corner ${n.corner}`, n.ground && `ground ${n.ground}`, ...flow] : [wh, ...flow, n.fill && `fill ${n.fill}${n.varies ? " (changes with the content)" : ""}`, n.line && `line ${n.line}`, n.corner && `corner ${n.corner}`, n.shadow && `shadow ${n.shadow}`, n.opacity && `opacity ${n.opacity}`];
    out.push(`${"  ".repeat(depth)}- ${many}${name}: ${[...props, ...place].filter(Boolean).join(" · ") || "plain"}`); for (const k of n.children) walk(k, depth + 1);
  })(root, 0);
  return out;
}

const FILL = { title: "제목이 놓이는 자리로 두 줄까지 이어질 수 있습니다 그 다음은 줄여서 보여 줍니다", text: "설명이 놓이는 자리입니다 내용이 길면 정해진 줄까지만 보이고 나머지는 줄여서 보여 줍니다 그래서 끝이 점으로 끝납니다", name: "이름", length: "00:00", date: "1시간 전", price: "00,000원", rate: "0.00%", address: "example.com", number: "00" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** look: { color(name) → CSS, type(name) → { family, size, weight, line, track } }: the file's own tokens, and nothing else. */
export function drawInside(root, look) {
  const color = (v) => look.color(v) ?? v, paint = (v) => v.replace(/[a-z][a-zA-Z0-9-]*(?![\w(])/g, (w) => look.color(w) ?? w);
  return (function walk(n, parent, again, turn = 0) {
    const row = n.kind === "row" || n.flow === "row", inRow = parent && (parent.kind === "row" || parent.flow === "row"), css = ["box-sizing:border-box", "min-width:0"];
    if (n.w === "full") css.push(inRow ? "flex:1 1 0" : "width:100%"); else if (n.w) css.push(`width:${n.w}px`, "flex:none"); if (n.h) css.push(["box"].includes(n.kind) ? `min-height:${n.h}px` : `height:${n.h}px`);
    if (n.inset && !inRow) { css.push(`margin-left:${n.inset[0]}px`); if (n.inset[1] !== undefined) css.push(`width:calc(100% - ${r1(n.inset[0] + n.inset[1])}px)`); }
    if (n.before !== undefined && !again) css.push(`${inRow ? "margin-left" : "margin-top"}:${r1(n.before - (parent.gap ?? 0))}px`); if (n.stands) css.push(`align-self:${{ centre: "center", right: "flex-end", top: "flex-start", bottom: "flex-end" }[n.stands]}`); if (n.opacity) css.push(`opacity:${n.opacity}`);
    if (n.corner) css.push(`border-radius:${n.corner === "round" ? "999px" : n.corner}`); if (n.fill) css.push(`background:${/gradient/.test(n.fill) ? n.fill : color(n.fill)}`); if (!parent) css.push("overflow:hidden"); if (n.shadow) css.push(`box-shadow:${n.shadow}`);
    if (n.line) { const s = n.line.split(" | "); s.length === 1 ? css.push(`border:${paint(n.line)}`) : s.forEach((v, i) => v !== "0" && css.push(`border-${["top", "right", "bottom", "left"][i]}:${paint(v)}`)); }
    const once = (() => {
      if (n.kind === "text") { const t = look.type(n.type) ?? look.literal(n.type), rows = n.rows ?? 1, words = n.say?.split(" | ")[turn % n.say.split(" | ").length] ?? (rows > 1 ? FILL[n.slot === "title" ? "title" : "text"].repeat(rows > 2 ? 2 : 1) : { title: "제목이 놓이는 자리", text: "설명이 놓이는 자리입니다" }[n.slot] ?? FILL[n.slot] ?? look.slot?.(n.slot) ?? n.slot); css.push(`font:${t.weight} ${t.size}px/${t.line === undefined ? "normal" : `${t.line}px`} ${t.family}`, `letter-spacing:${t.track ?? 0}px`, `color:${color(n.ink)}`, "overflow:hidden", rows > 1 ? `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${rows}` : "white-space:nowrap;text-overflow:ellipsis", n.stands === "centre" && !inRow ? "max-width:100%;text-align:center" : ""); if (n.deco) css.push(`text-decoration:${n.deco}`); return `<span style="${css.filter(Boolean).join(";").replace(/"/g, "'")}">${esc(words)}</span>`; }
      if (n.kind === "rule") return `<i style="${css.join(";")};background:${color(n.ink)};display:block"></i>`; if (n.kind === "icon") { const m = n.mark, svg = (m?.icon || m?.app) && look.icon?.(m.icon ?? m.app, m.weight), sign = m?.logo && look.logo?.(m.logo), flat = css.join(";").replace(/"/g, "'");
        if (svg && m.icon) return `<svg data-p viewBox="${svg.view}" fill="currentColor" style="${flat};color:${color(n.ink)};display:block">${svg.inner}</svg>`;
        if (svg) return `<div data-p style="${flat};background:${color(m.ground)};display:flex;align-items:center;justify-content:center"><svg viewBox="${svg.view}" fill="currentColor" style="width:54%;height:54%;color:${color(m.ink)}">${svg.inner}</svg></div>`;
        if (sign) return n.ink ? `<i data-p style="${flat};background:${color(n.ink)};-webkit-mask:url('${sign}') center/contain no-repeat;display:block"></i>` : `<img data-p src="${sign}" alt="" style="${flat};object-fit:contain;display:block">`;
        return `<i data-p style="${flat};background:#8b93a1;border-radius:3px;display:block;opacity:.7"></i>`; }
      if (n.grid) { css.push("display:grid", `grid-template-columns:repeat(${n.grid[0]},1fr)`, `grid-auto-rows:${r1(n.h / n.grid[1])}px`, "overflow:hidden"); const cell = `display:flex;align-items:center;justify-content:center;${n.ruled ? `box-shadow:0 0 0 .5px ${color(n.ruled)}` : ""}`; return `<div style="${css.join(";").replace(/"/g, "'")}">${n.children.map((k) => `<div style="${cell}">${walk({ ...k, n: undefined }, n)}</div>`.repeat(k.n ?? 1)).join("")}</div>`; }
      css.push("display:flex", `flex-direction:${row ? "row" : "column"}`, row ? "align-items:center" : n.centred ? "align-items:center" : "align-items:flex-start"); if (n.centred && row) css.push("justify-content:center"); if (n.pad) css.push(`padding:${n.pad}`); if (n.gap) css.push(`gap:${n.gap}px`); if (["row", "column"].includes(n.kind) && !n.stands && !inRow && !n.inset) css.push("width:100%");
      if (n.kind === "picture") { const own = n.mark && look.stock?.(n.mark); css.push(`background:${own ? `url('${own}') center/cover` : n.ground ? color(n.ground) : "#c9ced8"}`, "overflow:hidden"); }
      const kids = n.children.map((k) => walk(k, n, false, turn)); if (n.apart) kids.splice(n.apart, 0, '<i style="flex:1"></i>'); if (n.apart && !row) css.push(n.h ? `height:${n.h}px` : "height:100%");
      return `<div ${n.kind === "picture" ? "data-p" : ""} style="${css.join(";").replace(/"/g, "'")}">${kids.join("")}</div>`;
    })();
    return !n.n || again ? once : once + Array.from({ length: n.n - 1 }, (_, k) => walk(n, parent, true, k + 1)).join("");
  })(root, null);
}
