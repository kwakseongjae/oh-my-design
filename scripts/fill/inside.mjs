/**
 * The inside of a part, in words a person can read and a script can draw: rows and columns with their padding and gaps, text
 * steps, pictures with their ratio and corner. No place on the page and nothing of what the page was about that day.
 *
 *   insideOf(part)        a part of a sweep  → a tree of rows and columns
 *   toLines(tree, names)  that tree          → a nested list in DESIGN.md
 *
 * Reading the list back and drawing it is what the page does too: web/src/lib/parts.
 */
import { inOne, px, sayLaid, sayMark } from "../../web/src/lib/parts/list.mjs";
import { wornBy } from "./page-read.mjs";

const r1 = (n) => Math.round(n * 10) / 10, near = (a, b, by = 2) => Math.abs(a - b) <= by;
const cross = (a, b) => { const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]); return [x, y, Math.min(a[0] + a[2], b[0] + b[2]) - x, Math.min(a[1] + a[3], b[1] + b[3]) - y]; };
const area = (b) => Math.max(0, b[2]) * Math.max(0, b[3]), over = (a, b) => { const c = cross(a, b); return c[2] > 0.5 && c[3] > 0.5 ? area(c) : 0; };
const bounds = (list) => { const x = Math.min(...list.map((b) => b[0])), y = Math.min(...list.map((b) => b[1])); return [x, y, Math.max(...list.map((b) => b[0] + b[2])) - x, Math.max(...list.map((b) => b[1] + b[3])) - y]; };

/** What a text is for, told from its form; what it says stays out unless it belongs to the interface. */
const SLOTS = [["length", /^\d{1,2}:\d\d$/], ["date", /^.{0,8}(?:초|분|시간|일|주|개월|년) 전$|^\d{4}\.\s?\d|^\d{1,2}\.\d{1,2}\.?(?:\s|$)/], ["price", /^[월\s]*[\d,.]+\s?(?:원|만원)/], ["rate", /^[+\-▲▼]?\s?[\d.,]+\s?%$/], ["address", /^[a-z0-9.\-]+\.[a-z]{2,}(?:\s|\/|$)/i], ["number", /^[\d.,+\-°/:() ]+$/]];
const slotOf = (words) => SLOTS.find(([, test]) => test.test(words.trim()))?.[0];

/** The room that a turned box takes up, by its own matrix. */
const spanOf = (turn, [, , w, h]) => { const [a, b, c, d] = turn.split(" ").map((v) => Math.abs(Number(v))); return [a * w + c * h, b * w + d * h]; };
/** How far a matrix turns, in degrees; one that also stretches or leans has no such number. */
const turnOf = (turn) => { const [a, b, c, d] = (turn ?? "").split(" ").map(Number), by = Math.round((Math.atan2(b, a) * 180) / Math.PI); return turn && near(a, d, 0.02) && near(b, -c, 0.02) && near(Math.hypot(a, b), 1, 0.02) && by ? by : undefined; };

const struck = (t) => /line-through/.test(t?.deco ?? "");
/** An old price struck through in the middle of a line stands for itself: what its element writes before and after it are two texts. */
function besideOld(runs, children) { const olds = children.filter((c) => struck(c.text)).flatMap((c) => c.text.runs ?? []).filter((o) => runs.every((r) => near(r[1] + r[3] / 2, o[1] + o[3] / 2, 4))); return olds.length ? runs.reduce((sets, r) => { const last = sets.at(-1)?.at(-1); if (last && !olds.some((o) => o[0] >= last[0] + 1 && o[0] < r[0])) sets.at(-1).push(r); else sets.push([r]); return sets; }, []) : [runs]; }

/** What rounds a thing that a box with round corners cuts off: that box's corner, and only where the thing reaches into one. A picture at the foot of a card is square above. */
function cutCorner({ box, cut }) {
  if (!cut?.radius) return undefined; const [x, y, w, h] = cross(box, cut.box), [X, Y, W, H] = cut.box, left = near(x, X), right = near(x + w, X + W), top = near(y, Y), foot = near(y + h, Y + H), there = [top && left, top && right, foot && right, foot && left]; if (there.every(Boolean)) return cut.radius;
  const given = String(cut.radius).split(" ").map(Number), each = there.map((is, i) => (is ? given[i] ?? given[0] : 0)); return each.some(Boolean) ? each.join(" ") : undefined;
}
/** What stands between the commas of a value, a bracket in one piece. */
const inPieces = (v) => { const out = [""]; let deep = 0; for (const c of v) { if (c === "(") deep++; else if (c === ")") deep--; if (c === "," && !deep) out.push(""); else out[out.length - 1] += c; } return out.map((s) => s.trim()); };
const TO = { "to top": 0, "to right": 90, "to bottom": 180, "to left": 270 }, LONG = "-?[\\d.]+(?:px|%)", A_COLOUR = /^(?:#|rgba?\(|color\(|color-mix\(|okl|lab|lch|hsl|hwb|transparent|[a-z]+(?: -?[\d.]+(?:px|%)){0,2}$)/;
/** A number as it can be written down: with as many places as it has, four at the most. Null where it has more: then the written one would be another. */
const exactly = (v) => { const said = +v.toFixed(4) || 0; return Math.abs(said - v) < 1e-7 ? said : null; };
/**
 * A gradient as it runs in the part of its box that is seen: laid over a band wider than the window it does not begin where the
 * window does. Places are reckoned in pixels from the seen corner, and nothing else of it changes. Null where it is written in a
 * way that this cannot reckon, or where a place has no end of digits: then it cannot be said how it runs there.
 */
export function gradientIn(gradient, [X, Y, W, H], [x, y, w, h]) {
  const at = (v, size) => (v.endsWith("%") ? (size * parseFloat(v)) / 100 : parseFloat(v)), lost = new Error("no end of digits"), px = (v) => { const said = exactly(v); if (said === null) throw lost; return `${said}px`; };
  const moved = (layer) => {
    const [, kind, inner] = /^(linear|radial)-gradient\((.*)\)$/.exec(layer) ?? []; if (!kind) return null; const [first, ...rest] = inPieces(inner);
    if (kind === "linear") {
      const [, head, mixed = ""] = /^(.*?)((?:^| )in [a-z][a-z0-9 -]*)?$/.exec(first), turn = /^(-?[\d.]+)deg$/.exec(head)?.[1] ?? TO[head] ?? (mixed && !head ? 180 : undefined), leads = turn !== undefined; if (!leads && !A_COLOUR.test(first)) return null;
      const a = ((leads ? turn : 180) * Math.PI) / 180, [dx, dy] = [Math.sin(a), -Math.cos(a)], [long, seen] = [[W, H], [w, h]].map(([p, q]) => Math.abs(p * dx) + Math.abs(q * dy)), by = (X + W / 2 - x - w / 2) * dx + (Y + H / 2 - y - h / 2) * dy + (seen - long) / 2; if (near(by, 0, 0.05) && near(long, seen, 0.05)) return layer;
      /* a place without a colour is the middle between its two neighbours */ const stops = (leads ? rest : [first, ...rest]).map((s) => { const m = new RegExp(`^(?!${LONG})(.*?)((?: ${LONG}){0,2})$`).exec(s) ?? new RegExp(`^()(${LONG})$`).exec(s); return !m || /calc\(/.test(s) ? null : [m[1], m[2].trim().split(" ").filter(Boolean).map((v) => at(v, long))]; }); if (stops.length < 2 || stops.includes(null)) return null; if (!stops[0][1].length) stops[0][1] = [0]; if (!stops.at(-1)[1].length) stops.at(-1)[1] = [long];
      return `linear-gradient(${[...(leads ? [first] : []), ...stops.map(([colour, places]) => [colour, ...places.map((v) => px(v + by))].filter(Boolean).join(" "))].join(", ")})`;
    }
    const m = new RegExp(`^(circle|ellipse)?\\s*(farthest-corner|farthest-side|closest-side|${LONG}(?: ${LONG})?)?(?:\\s*at (${LONG}) (${LONG}))?$`).exec(first), said = m && first.trim(), cx = at(said && m[3] || "50%", W), cy = at(said && m[4] || "50%", H), size = (said && m[2]) || "farthest-corner", round = said && (m[1] === "circle" || /^\S+px$/.test(size)); if (!said && !A_COLOUR.test(first)) return null;
    const far = [Math.max(cx, W - cx), Math.max(cy, H - cy)].map(Math.abs), close = [Math.min(cx, W - cx), Math.min(cy, H - cy)].map(Math.abs), own = size.split(" "), r = /^-?[\d.]/.test(size) ? (own.length > 1 ? [at(own[0], W), at(own[1], H)] : [at(own[0], W)]) : round ? [size === "farthest-corner" ? Math.hypot(...far) : size === "farthest-side" ? Math.max(...far) : Math.min(...close)] : size === "farthest-corner" ? far.map((v) => v * Math.SQRT2) : size === "farthest-side" ? far : close;
    return `radial-gradient(${r.length > 1 ? "" : "circle "}${r.map(px).join(" ")} at ${px(cx - (x - X))} ${px(cy - (y - Y))}, ${(said ? rest : [first, ...rest]).join(", ")})`;
  };
  try { const made = inPieces(gradient).map(moved); return made.includes(null) ? null : made.join(", "); } catch (error) { if (error === lost) return null; throw error; }
}
const COLOURS = /#[0-9a-f]{6}\b|\btransparent\b|\b(?:rgba?|color|oklch|oklab|lch|lab|hwb|hsl)\([^()]*\)/gi;
/** A paint that lets through what is under it, by so much: each of its colours is that much clearer. */
const faded = (paint, by) => paint?.replace(COLOURS, (c) => { const own = rgbaOf(c), more = (v) => +(v * by).toFixed(9); return own ? `rgba(${own.slice(0, 3).join(", ")}, ${more(own[3])})` : / \/ [\d.]+\)$/.test(c) ? c.replace(/ \/ ([\d.]+)\)$/, (_, v) => ` / ${more(+v)})`) : c.replace(/\)$/, ` / ${more(1)})`); });
/** Whether a box is painted once, so that its paint can be clearer in the place of the box: a line over its fill, a shadow in it, a second gradient under the first or a second shadow would show through. */
function once(n) { const shadows = (n.shadow ? inPieces(n.shadow) : []).filter((s) => !/(?:, 0|\/ 0)\)/.test(s)), inset = shadows.filter((s) => /inset/.test(s)).length; return (n.fill ? 1 : 0) + (n.line ? 1 : 0) + (n.gradient ? inPieces(n.gradient).length : 0) + inset <= 1 && shadows.length - inset <= 1; }
/** Whether one thing is faded together with another: the page makes the two clear as one, so what the upper hides of the lower stays hidden. */
const withIt = (i, n) => Boolean(n.fades && i.fades && n.fades.every((id, k) => id === i.fades[k]));
/** How clear a thing is within what holds it, when the page says how clear each of the two is: the number that gives the page's own again. Null where none does. */
function shareOf(clear, around) { if (clear === around) return 1; for (let places = 1; places <= 4; places++) { const said = +(clear / around).toFixed(places); if (said > 0 && said < 1 && Math.abs(said * around - clear) < 1e-7) return said; } return null; }
/** A picture that lets through what is under it: the list has no word for that. A sign whose shape was read has the colour that is seen. */
const pale = (n, own, untold) => untold.push(`${n.kind === "icon" ? "an" : "a"} ${n.kind}, ${n.box.slice(2).map(r1).join(" × ")}px, stands at opacity ${own}`);
/**
 * How clear things are is read for each by itself, all that is around it counted in. In the list it holds for what stands in a box as
 * well: so what the page keeps in that box says only what it has of its own; and where the page lays words over a clear ground that
 * does not hold them, it is the ground alone that is clear, and its paint says so. What cannot be said so that the same comes out
 * goes to `lost`, and the part is not written; what the list has no word for goes to `untold`.
 */
function clearness(n, around, told) {
  const { lost, untold, all } = told;
  const kids = [...(n.children ?? []), ...(n.over ?? [])], things = kids.flatMap(function real(k) { return ["row", "column"].includes(k.kind) ? [...(k.children ?? []), ...(k.over ?? [])].flatMap(real) : [k]; }), is = n.opacity ?? around, own = shareOf(is, around); let inner = around;
  delete n.opacity; if (own === null) { lost.push(`something at opacity ${is} in something at ${around}: no number gives that again`); return; }
  const own_ = things.filter((k) => withIt(k, n)).length; // what the page fades together with it, and not only lays on it
  if (own < 1 && things.length && own_ < things.length) { if (own_ || (n.kind === "box" && !once(n))) lost.push(`something at opacity ${own} with more than one paint, or with only some of what stands on it in it`); else if (n.kind === "picture") pale(n, own, untold); else for (const k of ["fill", "line", "shadow", "gradient"]) if (n[k]) n[k] = faded(n[k], own); }
  else if (own < 1) {
    inner = is; const mine = new Set(); (function hold(x) { mine.add(x); x.children?.forEach(hold); x.over?.forEach(hold); })(n); if (all.some((k) => !mine.has(k) && !["row", "column"].includes(k.kind) && withIt(k, n) && over(k.box, n.box) > 0)) lost.push(`something at opacity ${own}, and what stands in it that the list has beside it`);
    if (n.kind === "picture" || (n.kind === "icon" && !n.shape)) pale(n, own, untold); else if (n.kind === "rule") n.ink = faded(n.ink, own); else if (n.kind !== "icon") n.opacity = own;
  }
  for (const k of kids) clearness(k, inner, told);
}
/** Everything of a tree that paints, flat, in the part's own frame. `whole`: the tree fills the frame, and its own paint is the part's. */
function itemsOf(tree, frame, whole, lost) {
  const out = []; let ids = 0;
  (function walk(n, opacity, top, path, lies = n.lies, room = frame, group = null) {
    const at = [...path, ids++], from = out.length;
    let cut = false; const o = n.opacity ?? opacity, /* what is faded as one: the element that says so, with all that is in it */ fades = o === opacity ? group : at, clip = n.cut ? cross(n.box, n.cut.box) : n.box, look = Object.fromEntries(["fill", "line", "shadow", "gradient"].filter((k) => n[k]).map((k) => [k, n[k]])), corner = n.radius ?? (n.picture || n.fill ? cutCorner(n) : undefined);
    // What the edge of the window cuts off keeps its own width, and what stands in it: the row is what is cut, not the last thing in it.
    const shown = cross(clip, room), off = !top && n.box[0] > frame[0] + 1 && n.box[0] + n.box[2] > frame[0] + frame[2] + 4 && (!n.cut || n.cut.box[0] + n.cut.box[2] >= frame[0] + frame[2] - 1) && (n.picture || Object.keys(look).length) && area(shown) > area(n.box) * 0.3, seen = off ? [n.box[0], shown[1], n.box[2], shown[3]] : shown; if (off) room = [frame[0], frame[1], n.box[0] + n.box[2] - frame[0], frame[3]];
    if (look.gradient && !n.layers && !top && /* a hair, or the line around it, moves nothing that one sees */ ![0, 1, 2, 3].every((i) => near(seen[i], n.box[i], 3))) { const was = look.gradient; look.gradient = gradientIn(was, n.box, seen) ?? undefined; if (!look.gradient && seen[2] > 0.4 && seen[3] > 0.4) { look.gradient = was; cut = true; } }
    if (!top && seen[2] > 0.4 && seen[3] > 0.4 && (area(seen) > area(n.box) * 0.3 || /* a band far wider than the window, seen over all of the part */ area(seen) > area(frame) * 0.95)) {
      if (cut) { lost.push(`a gradient that runs over more than one sees of it, and no exact place for it here: ${look.gradient.slice(0, 90)}`); delete look.gradient; }
      const sign = Boolean(n.disc) || !n.ground && (n.picture === "icon" && Math.max(...n.box.slice(2)) <= 40 || /* beside letters of its own element */ Boolean(n.text && n.shape) && Math.max(n.shape[2], n.shape[3]) <= 40);
      // A sign is written with the size of its ink, so its distances are those of the ink as well; the room around it, for a finger, is not seen.
      // A disc that is drawn into the picture of a sign is the box it stands in, in the colour that is seen.
      if (n.disc) out.push({ kind: "box", box: cross(n.disc.box, room), z: n.z, corner: n.disc.radius || undefined, fill: n.disc.fill });
      const broad = area(seen) <= area(n.box) * 0.3 || undefined; if (n.picture) out.push({ broad, kind: sign ? "icon" : "picture", of: n.picture, box: sign && n.shape && !Object.keys(look).length ? cross(n.shape, room) : seen, room: seen[3], off: off ? n.box.slice(2) : undefined, z: n.z, corner, ...look, ground: n.ground, tone: n.tone, ink: n.ink, shape: n.shape, sketch: n.sketch, src: n.src, opacity: o });
      else if (Object.keys(look).length) out.push(Math.min(seen[2], seen[3]) <= 2.5 && n.fill && !n.line ? { kind: "rule", box: seen, z: n.z, ink: n.fill, opacity: o, turned: turnOf(n.turn), ...(n.turn ? { span: spanOf(n.turn, n.box) } : {}) } : { kind: "box", broad, box: seen, off: off ? n.box.slice(2) : undefined, z: n.z, corner, ...look, pad: n.pad, opacity: o, turned: turnOf(n.turn) });
    }
    const t = n.text?.color ? n.text : null, /* set down the side: which way it is turned was not read, so it is left out */ down = (r) => r[4].trim().length > 2 && r[3] > t.size * 2 && r[2] < t.size * 1.8, runs = (t?.runs ?? []).filter((r) => r[4].trim() && !down(r) && over([r[0], r[1], r[2], r[3]], room) > r[2] * r[3] * 0.3);
    for (const own of n.children?.length ? besideOld(runs, n.children) : [runs]) if (own.length) {
      const runs = own, mids = [...new Set(runs.map((r) => Math.round((r[1] + r[3] / 2) / 4)))], line = t.line === "normal" ? runs[0][3] : t.line, b = bounds(runs), pad = (n.pad ?? "0 0 0 0").split(" ").map(Number), inner = [n.box[0] + pad[3], b[1], n.box[2] - pad[1] - pad[3], b[3]], rows = mids.length;
      out.push({ kind: "text", box: [b[0], b[1] + b[3] / 2 - (rows > 1 ? b[3] - runs[0][3] + line : line) / 2, b[2], rows > 1 ? b[3] - runs[0][3] + line : line], wide: inner[2] > b[2] + 3 || /* words that turn over fill their room, however near the longest line comes to its edge */ (rows > 1 && b[0] >= inner[0] - 1 && !/center|right|end/.test(t.align ?? "")) ? inner : null, z: runs[0][5] ?? n.z, words: runs.map((r) => r[4]).join(rows > 1 ? " " : ""), rows, own: t.own, opacity: o, align: t.align, clamp: t.clamp, deco: t.deco, worn: t.worn, type: { family: t.family, size: t.size, weight: t.weight, line: t.line, track: t.track }, ink: t.color, pieces: runs.map((r) => ({ x: r[0], w: r[2], y: r[1] + r[3] / 2, words: r[4], type: { family: t.family, size: t.size, weight: t.weight, line: t.line, track: t.track }, ink: t.color })) });
    }
    for (const i of out.slice(from)) { i.path = at; if (fades) i.fades = fades; if (lies) i.lies = true; }
    for (const c of n.children ?? []) walk(c, o, false, at, lies || c.lies, room, fades);
  })(tree, 1, whole, []);
  return out;
}

/** How far two pieces stand apart, in letters' size, when neither has a space between them of its own. */
const apart = (a, b) => { const [l, r] = a.box[0] <= b.box[0] ? [a, b] : [b, a], end = [...l.pieces].sort((p, q) => q.y - p.y || q.x - p.x)[0].words, start = [...r.pieces].sort((p, q) => p.y - q.y || p.x - q.x)[0].words; return /\s$/.test(end) || /^\s/.test(start) ? 0 : (r.box[0] - l.box[0] - l.box[2]) / a.type.size; };
/** Pieces of a text in the order one reads them, a row after the other. */
function inOrder(pieces, line) { const rows = []; for (const p of [...pieces].sort((a, b) => a.y - b.y)) { const row = rows.at(-1); if (row && p.y - row[0].y < line / 2) row.push(p); else rows.push([p]); } return rows.map((r) => r.sort((a, b) => a.x - b.x)); }
/**
 * Pieces of one line of text written in several elements (a bold word, a link) are one text: with the look that most of its
 * letters have, and, where others begin it, end it or stand in it, with theirs beside it.
 */
function joinText(items) {
  const texts = items.filter((i) => i.kind === "text").sort((a, b) => a.box[1] - b.box[1] || a.box[0] - b.box[0]), gone = new Set();
  for (const a of texts) { if (gone.has(a)) continue; for (const b of texts) {
    if (a === b || gone.has(b) || a.type.size !== b.type.size || a.type.line !== b.type.line || struck(a) !== struck(b)) continue;
    const beside = near(a.box[1] + a.box[3] / 2, b.box[1] + b.box[3] / 2, 3) && b.box[0] - (a.box[0] + a.box[2]) < a.type.size * 0.5 && a.box[0] - (b.box[0] + b.box[2]) < a.type.size * 0.5, woven = over(a.box, b.box) > 0 && (a.rows > 1 || b.rows > 1);
    if ((!beside && !woven) || /* wider than a space: two texts, as two links in a menu */ (!woven && apart(a, b) > 0.4)) continue; gone.add(b); const box = bounds([a.box, b.box]), line = a.type.line === "normal" ? a.type.size * 1.2 : a.type.line; Object.assign(a, { box, rows: Math.max(1, Math.round(box[3] / line)), pieces: [...a.pieces, ...b.pieces], joined: line, own: a.own && b.own, wide: a.wide ?? b.wide, worn: a.worn && b.worn && wornBy([a, b]) });
  } }
  for (const t of texts) if (t.joined && !gone.has(t)) {
    const rows = inOrder(t.pieces, t.joined), key = (p) => `${p.type.weight}|${p.ink}`, letters = new Map(), looks = [], many = []; for (const p of rows.flat()) { letters.set(key(p), (letters.get(key(p)) ?? 0) + p.words.replace(/\s/g, "").length); if (!looks.length || key(looks.at(-1)) !== key(p)) { looks.push(p); many.push(0); } many[many.length - 1] += p.words.split(/\s+/).filter(Boolean).length; }
    const most = Math.max(...letters.values()), main = rows.flat().find((p) => letters.get(key(p)) === most), look = (p) => (key(p) === key(main) ? undefined : { weight: p.type.weight, ink: p.ink }), within = new Map(looks.slice(1, -1).filter(look).map((p) => [key(p), look(p)]));
    /* room as wide as a space that no letter makes is one */ const spaced = (p, k, r) => (k && !/\s$/.test(r[k - 1].words) && !/^\s/.test(p.words) && p.x - r[k - 1].x - r[k - 1].w > p.type.size * 0.12 ? ` ${p.words}` : p.words);
    Object.assign(t, { words: rows.map((r) => r.map(spaced).join("")).join(" "), type: main.type, ink: main.ink, first: look(looks[0]), last: looks.length > 1 ? look(looks.at(-1)) : undefined, also: within.size ? [...within.values()] : undefined, reach: many.filter((_, k) => look(looks[k])) });
  }
  for (const t of texts) { delete t.pieces; delete t.joined; }
  return items.filter((i) => !gone.has(i));
}

/** Two bars of one ink that cross in the middle are one sign, a plus or a cross that the page draws out of boxes: one under the other they would be neither. */
function crossed(items) {
  const bars = items.filter((i) => i.kind === "rule" && Math.max(i.box[2], i.box[3]) <= 40), gone = new Set(), made = new Map(), at = (i) => [0, 1].map((k) => i.box[k] + i.box[k + 2] / 2), lies = (i) => (i.turned ?? 0) + (i.box[3] > i.box[2] ? 90 : 0), long = (i) => Math.max(i.box[2], i.box[3]), /* as it is seen, however it is turned */ seen = (i) => { const [w, h] = i.span ?? i.box.slice(2); return [at(i)[0] - w / 2, at(i)[1] - h / 2, w, h]; };
  for (const a of bars) for (const b of bars) {
    if (a === b || gone.has(a) || gone.has(b) || a.ink !== b.ink || /* stretched or leaning: how it lies is not known */ [a, b].some((i) => i.span && i.turned === undefined) || Math.abs(Math.abs(lies(a) - lies(b)) - 90) > 2 || !near(long(a), long(b), 1.5) || long(a) < 3 * Math.min(a.box[2], a.box[3]) || !at(a).every((v, k) => near(v, at(b)[k], 1))) continue;
    const box = bounds([seen(a), seen(b)]).map(r1); gone.add(b); made.set(a, { kind: "icon", of: "icon", box, shape: box, room: box[3], z: Math.max(a.z, b.z), ink: a.ink, path: a.path, ...(a.lies ? { lies: true } : {}) });
  }
  return items.filter((i) => !gone.has(i)).map((i) => made.get(i) ?? i);
}
/** A box as large as a picture or another box under or over it is that thing's dress, or a veil over it. */
function dress(items, told) {
  const gone = new Set(), alike = (a, b, by = 1.2) => [0, 1, 2, 3].every((i) => near(a.box[i], b.box[i], by)), clear = (c) => /rgba/.test(c ?? ""), shown = items.filter((i) => i.kind === "picture");
  // A drawing laid on a photo of the same frame is a veil of it: one picture is seen.
  for (const p of shown) for (const q of shown) if (q.of === "drawing" && p.of !== "drawing" && q.z > p.z && !gone.has(p) && alike(p, q, 2.5)) gone.add(q);
  for (const p of shown) for (const b of items) if (b.kind === "box" && !gone.has(b) && alike(p, b)) { gone.add(b); if (b.z > p.z && (b.fill || b.gradient)) told.untold.push(`a veil over a picture, ${b.gradient ?? b.fill}${b.opacity < 1 ? ` at opacity ${b.opacity}` : ""}, is taken as part of that picture`); if (b.z < p.z) { p.fill ??= clear(b.fill) ? undefined : b.fill; p.gradient ??= b.gradient; } p.line ??= b.line; p.shadow ??= b.shadow; p.corner ??= b.corner; }
  const boxes = items.filter((i) => i.kind === "box" && !gone.has(i)); for (const a of boxes) for (const b of boxes) if (a !== b && a.z < b.z && !gone.has(a) && !gone.has(b) && alike(a, b) && a.opacity === b.opacity && (a.opacity === 1 || (withIt(a, b) && withIt(b, a)))) { const [stay, go] = clear(b.fill) || !b.fill ? [a, b] : [b, a]; gone.add(go); if (stay === a && b.fill && (a.fill || a.gradient)) told.lost.push(`a fill that lets the one under it through, ${b.fill} over ${a.gradient ?? a.fill}, over the same place, which the list cannot say`); for (const k of /* under a fill that hides it nothing of the ground is seen */ stay === b ? ["line", "shadow", "corner"] : ["fill", "line", "shadow", "gradient", "corner"]) stay[k] ??= go[k]; }
  return items.filter((i) => !gone.has(i));
}
/** Whether the page itself keeps one thing in the element of another, its own words among them. */
const within = (i, host) => Boolean(i !== host && host.path && i.path && host.path.every((id, k) => id === i.path[k]));
/** Who holds whom: the smallest painted box or picture under an item that holds nearly all of it. */
function nest(items) {
  const hosts = items.filter((i) => i.kind === "box" || i.kind === "picture").sort((a, b) => area(a.box) - area(b.box)), roots = [];
  // Two cuts of one sign in one place are one sign.
  const twice = new Set(items.filter((i) => i.kind === "icon" && items.some((h) => h !== i && h.kind === "icon" && !(items.indexOf(h) > items.indexOf(i)) && over(h.box, i.box) > area(i.box) * 0.8 && area(i.box) > area(h.box) * 0.8))); items = items.filter((i) => !twice.has(i));
  for (const i of items) { const host = hosts.find((h) => h !== i && !twice.has(h) && (h.z <= i.z || (h.kind === "box" && h.line && !h.fill && !h.gradient)) && /* a mere outline holds what lies in it, painted before or after */ area(h.box) > area(i.box) * 1.02 && over(h.box, i.box) > area(i.box) * 0.85 && (h.kind !== "picture" || area(h.box) > 1200)) ; if (host) (host.items ??= []).push(i); else roots.push(i); }
  // Words that stand out of a picture or a box at its side are not set into it: it lies under them, and under all that is beside them there. Of a band of which the part shows little, nothing may: where it begins is where the part cuts it.
  for (const h of hosts) if (h.items?.some((i) => ((h.broad || (i.kind === "text" && !within(i, h))) && (i.box[0] < h.box[0] - 0.5 || i.box[0] + i.box[2] > h.box[0] + h.box[2] + 0.5)) || (h.kind === "picture" && !within(i, h) && (i.box[0] < h.box[0] - 0.5 || i.box[1] < h.box[1] - 0.5)))) { const list = [roots, ...hosts.map((o) => o.items)].find((l) => l?.includes(h)); list.push(...h.items); delete h.items; }
  // A veil that fills its picture and holds nothing is part of the picture.
  for (const h of hosts) if (h.kind === "picture" && h.items) h.items = h.items.filter((i) => !(i.kind === "box" && !i.items?.length && area(i.box) > area(h.box) * 0.8));
  return roots;
}

const split = (items, i, slack) => { const list = [...items].sort((a, b) => a.box[i] - b.box[i]), out = [[list[0]]]; let end = list[0].box[i] + list[0].box[i + 2]; for (const it of list.slice(1)) { if (it.box[i] >= end - slack) out.push([it]); else out.at(-1).push(it); end = Math.max(end, it.box[i] + it.box[i + 2]); } return out; };
const bands = (items) => [0.5, 3, 7].some((slack) => [0, 1].some((i) => split(items, i, slack).length > 1));
/**
 * What lies over others, or under them, so that no band is left between the rest: the one that sets the rest free alone, an empty
 * veil before a word, a small thing before a large one; where no one does, the smallest that lies on top. It is no part of a row or
 * a column; it has a place in the box that holds them all.
 */
function lift(items) {
  const others = (it) => items.filter((o) => o !== it && over(o.box, it.box) > 0), veil = (it) => it.kind === "box" && (!it.items?.length || Boolean(it.gradient && !it.fill && above(it))), small = (a, b) => area(a.box) - area(b.box), above = (it) => others(it).every((o) => o.z <= it.z), crossing = items.filter((it) => others(it).length), list = crossing.length ? crossing : items;
  const it = [...list].sort((a, b) => veil(b) - veil(a) || small(a, b)).find((x) => { const rest = items.filter((o) => o !== x); return rest.length === 1 || bands(rest); }) ?? [...list].sort((a, b) => above(b) - above(a) || small(a, b))[0];
  return { it, under: others(it).length > 0 && others(it).every((o) => o.z > it.z) };
}
/** Columns beside each other whose centred words turn over within a width of their own: that width is each one's cell. Otherwise null. */
function cellsOf(groups) {
  const top = Math.min(...groups.flat().map((x) => x.box[1])), foot = Math.max(...groups.flat().map((x) => x.box[1] + x.box[3])), texts = groups.map((g) => g.filter((x) => x.kind === "text" && /center/.test(x.align ?? ""))); if (groups.length < 3 || groups.some((g) => g.length < 2) || !texts.flat().some((x) => x.rows > 1)) return null;
  const cells = groups.map((g, k) => { const room = texts[k].map((x) => x.wide ?? x.box).sort((a, b) => b[2] - a[2])[0], b = bounds(g.map((x) => x.box)); return room && room[0] <= b[0] + 1 && room[0] + room[2] >= b[0] + b[2] - 1 ? [room[0], top, room[2], foot - top] : null; });
  return cells.every((c, k) => c && (!k || c[0] >= cells[k - 1][0] + cells[k - 1][2] - 1)) ? cells : null;
}
/** Things beside each other in cells of one width: where the words of each end before their room does, also the last ones, that room is the end of the cell, however long other words are. Otherwise null. */
function roomsOf(groups) {
  const ends = groups.map((g) => (g.length === 1 && g[0].kind === "text" && g[0].wide && !/center|right|end/.test(g[0].align ?? "") ? g[0].wide[0] + g[0].wide[2] : 0)), cells = [[]]; if (ends.filter(Boolean).length < 2 || !ends.at(-1)) return null;
  for (const [k, g] of groups.entries()) { cells.at(-1).push(...g); if (ends[k] && k < groups.length - 1) { if (ends[k] > Math.min(...groups[k + 1].map((x) => x.box[0])) + 1) return null; cells.push([]); } }
  const made = cells.map((items, k) => { const b = bounds(items.map((x) => x.box)); return { items, box: [b[0], b[1], ends.filter(Boolean)[k] - b[0], b[3]] }; }); return made.every(({ items, box }) => items.length > 1 && near(box[2], made[0].box[2], 1)) ? made : null;
}
/**
 * A short label beside several things under each other, a month and its news: the page keeps them in one wrapper, and they stay
 * one row, though the label ends before the first of them does and the bands between the others go through. `kept`: what the page
 * keeps together, by the place in the path at which the whole of this splits up.
 */
function labelled(rows, slack, kept) {
  const one = (all) => { const sides = split(all, 0, slack), [label, beside] = sides; if (sides.length !== 2 || label.length !== 1 || label[0].kind !== "text" || label[0].rows !== 1) return false; const /* a sign that lies in the words of one is no thing of its own */ things = beside.filter((it) => !(it.kind === "icon" && beside.some((o) => o !== it && over(o.box, it.box) > 0))); return things.length > 1 && things.every((it) => near(it.box[0], things[0].box[0])) && split(things, 1, slack).length === things.length; };
  const out = []; for (let k = 0; k < rows.length; k++) {
    const key = rows[k][0].path?.[kept], holds = (g) => key !== undefined && g.every((it) => it.path?.[kept] === key); let to = k; if (holds(rows[k])) while (to + 1 < rows.length && holds(rows[to + 1])) to++;
    while (to > k && !one(rows.slice(k, to + 1).flat())) to--; out.push(rows.slice(k, to + 1).flat()); k = to;
  }
  return out;
}
/** How deep the page keeps all of these in one wrapper: the place in the path at which they part. */
const partingOf = (items) => items.reduce((n, it) => { let k = 0; while (k < n && it.path?.[k] === items[0].path[k]) k++; return k; }, items[0].path?.length ?? 0);
/** Whether each of the wrappers in which the page keeps them stays in one group. */
const wholeIn = (groups, parting = partingOf(groups.flat())) => { const of = new Map(); return groups.every((g, at) => g.every((it) => { const key = it.path?.[parting]; if (key === undefined) return true; const was = of.get(key) ?? at; of.set(key, was); return was === at; })); };
/**
 * Lines of words in columns beside each other, over something as wide as all of them: the links of a footer over its last line. No
 * band goes down between the columns, and the bands across cut through every one of them. What the page keeps in columns is one group.
 */
function columnsIn(rows, slack) {
  const out = []; for (let k = 0; k < rows.length; k++) { let to = rows.length - 1; const fits = () => { const all = rows.slice(k, to + 1), sides = split(all.flat(), 0, slack); return sides.filter((g) => g.length > 2).length > 1 && /* lines that begin at one place, or one thing beside them */ sides.every((g) => g.length === 1 || g.every((it) => it.kind === "text" && near(it.box[0], g[0].box[0]))) && !wholeIn(all) && wholeIn(sides); }; while (to > k && !fits()) to--; out.push(rows.slice(k, to + 1).flat()); k = to; }
  return out;
}
/** Rows and columns out of boxes, by the empty bands between them; `lifted` takes what lies over them. */
function lay(items, frame, lifted) {
  if (items.length === 1) return finish(items[0]);
  // Rows or columns first: the one that leaves together what the page itself keeps together.
  const shared = partingOf(items), whole = (groups) => wholeIn(groups, shared);
  for (const slack of [0.5, 3, 7]) for (const i of split(items, 1, slack).length > 1 && split(items, 0, slack).length > 1 && !whole(split(items, 1, slack)) && whole(split(items, 0, slack)) ? [0, 1] : [1, 0]) {
    const bands_ = split(items, i, slack), named = i === 1 && bands_.length > 2 ? labelled(bands_, slack, shared) : bands_, groups = i === 1 && named.length > 2 ? columnsIn(named, slack) : named; if (groups.length < 2) continue;
    const over_ = [], rooms = i === 0 && roomsOf(groups), cells = i === 0 && cellsOf(groups), all = (g) => bounds(g.map((x) => x.box)), children = rooms ? rooms.map(({ items, box }) => finish({ kind: "box", box, z: items[0].z, path: items[0].path, items })) : cells ? groups.map((g, k) => finish({ kind: "box", box: cells[k], z: g[0].z, path: g[0].path, items: g })) : groups.map((g) => lay(g, i === 1 ? [frame[0], all(g)[1], frame[2], all(g)[3]] : all(g), over_));
    // One box that covers a corner of what stands beside it is no neighbour: it lies over it.
    const corner = i === 0 ? groups.find((g, k) => k && g.length === 1 && g[0].kind === "box" && [2, 3].every((side) => cross(children[k - 1].box, g[0].box)[side] > 3)) : null; if (corner) { lifted.push({ ...corner[0], under: false }); for (const it of items) delete it.liesOn; return lay(items.filter((o) => o !== corner[0]), frame, lifted); }
    lifted.push(...over_); return { kind: i === 1 ? "column" : "row", box: bounds(children.map((c) => c.box)), children };
  }
  const { it, under } = lift(items), on = under && it.kind === "box" && !it.items?.length ? items.find((p) => p.kind === "picture" && over(p.box, it.box) > area(it.box) * 0.95) : null;
  // An empty box under a picture, no larger than it, is what the picture lies on: it goes with the picture, unless its colour is the picture's own ground.
  if (on) { if (it.fill !== on.ground || it.line || it.shadow || it.gradient) on.liesOn = [...(on.liesOn ?? []), it]; } else lifted.push({ ...it, under }); return lay(items.filter((o) => o !== it), frame, lifted);
}
function finish({ liesOn: under, ...item }) { if (under) { const done = finish(item); return { ...done, over: [...(done.over ?? []), ...under] }; } if (item.items?.length) { const inner = inside(item.items, item.box, item.kind); return { ...item, items: undefined, flow: inner.flow, grid: inner.grid, ruled: inner.ruled, children: inner.children, over: inner.over }; } return item; }
/** The place of a thing in the box it lies in: the distance to the nearer edge each way, or the middle. */
function placeIn(box, frame, under) {
  const way = (i, from, to) => { const a = r1(box[i] - frame[i]), b = r1(frame[i] + frame[i + 2] - box[i] - box[i + 2]); return near(a, b, 1.5) ? {} : Math.abs(a) <= Math.abs(b) ? { [from]: a } : { [to]: b }; };
  return { ...(under ? { under: true } : {}), ...way(1, "top", "bottom"), ...way(0, "left", "right") };
}
function inside(items, frame, host) {
  // A text that has the room of its column is as wide as it, when nothing stands beside it there.
  for (const t of items) if (t.wide && !t.stretched && t.wide[0] >= frame[0] - 1 && t.wide[0] + t.wide[2] <= frame[0] + frame[2] + 1 && !items.some((o) => o !== t && over(o.box, [t.wide[0], t.box[1], t.wide[2], t.box[3]]) > 0)) { t.full = [t.wide[0], t.wide[2]]; t.centre = /center/.test(t.align ?? "") || (!near(t.box[0], t.wide[0], 3) && near(t.box[0] + t.box[2] / 2, t.wide[0] + t.wide[2] / 2, 3)); }
  // Rules from edge to edge in both directions make a grid: its cells are known, and one of them stands for all.
  const across = items.filter((r) => r.kind === "rule" && r.box[2] > frame[2] * 0.9), down = items.filter((r) => r.kind === "rule" && r.box[3] > frame[3] * 0.9);
  if (across.length && down.length) { const cells = items.filter((r) => !across.includes(r) && !down.includes(r)).sort((a, b) => a.box[2] - b.box[2]); if (cells.length) return { flow: "grid", grid: [down.length + 1, across.length + 1], ruled: across[0].ink, children: [{ ...finish(cells[Math.floor(cells.length / 2)]), n: cells.length > 1 ? cells.length : undefined }], box: frame }; }
  // What stands over a part from outside its own element has its place in the frame, not in the row.
  const guests = items.filter((i) => i.lies), here = guests.length < items.length ? items.filter((i) => !i.lies) : items, placed = here.length < items.length ? guests.map((i) => ({ ...i, under: false })) : [];
  const lifted = [...placed], first = lay(here, frame, lifted), stray = host === "picture" && first.kind === "row" ? here.filter((it) => { const [y, h] = [first.box[1], first.box[3]], k = first.children.find((c) => c.kind === it.kind && c.box === it.box), free = [it.box[1] - y, y + h - it.box[1] - it.box[3]]; return k && !near(free[0], 0, 2) && !near(free[1], 0, 2) && !near(free[0], free[1], 4); }) : [];
  // A row says top, middle or foot. What stands elsewhere on a picture has its place in the picture instead.
  const alone = stray.length > 0 && stray.length < here.length, again = () => { lifted.splice(0, lifted.length, ...placed); for (const it of here) delete it.liesOn; const rest = lay(here.filter((it) => !stray.includes(it)), frame, lifted); lifted.push(...stray); return rest; }, laid = alone ? again() : first, /* what covers another stands after it */ order = lifted.reduce((out, it) => { const at = out.findIndex((o) => (o.z ?? 0) > (it.z ?? 0) && over(o.box, it.box) > 0); out.splice(at < 0 ? out.length : at, 0, it); return out; }, []), above = lifted.length ? order.map(({ under, ...it }) => ({ ...finish(it), laid: placeIn(it.box, frame, under) })) : undefined;
  return laid.kind === "row" || laid.kind === "column" ? { flow: laid.kind, children: laid.children, box: laid.box, over: above } : { flow: "column", children: [laid], box: laid.box, over: above };
}

/** Where words in a row end before their room does, what comes next stands after the room, and no letters move it. After how many things that is; 0 when nowhere, or in more places than one. */
function roomIn(node) {
  const kids = (node.flow ?? node.kind) === "row" ? (node.children ?? []) : [], ends = kids.slice(1).flatMap((next, i) => { const right = kids[i].box[0] + kids[i].box[2], room = Math.max(...textsOf(kids[i]).filter((t) => t.wide && !/center|right|end/.test(t.align ?? "")).map((t) => t.wide[0] + t.wide[2])); return room > right + 3 && room <= next.box[0] + 1 ? [i + 1] : []; }); return ends.length === 1 ? ends[0] : 0;
}
/** Whether a row ends where today's words do, and not at an edge: with words that begin at the left, or a sign right behind them, or a column of such words that turn over. */
function endsInWords(row, edge) {
  const [last, prev] = [row.children.at(-1), row.children.at(-2)], left = (t) => t?.kind === "text" && !/center|right|end/.test(t.align ?? ""), short = row.box[0] + row.box[2] < edge - 3;
  return last.kind === "column" ? last.children.every(left) && last.children.some((t) => t.rows > 1) : short && (left(last) || (last.kind === "icon" && row.children.length > 2 && left(prev) && last.box[0] - prev.box[0] - prev.box[2] < prev.type.size * 1.2));
}
/**
 * Rows under each other whose things begin at the same places are one kind: where one of them shows its room, the others have it
 * too. A label in front of words that end somewhere has its room as a box: pushed apart, the words would end at the edge.
 */
function shareRooms(kids) {
  const rows = kids.filter((k) => (k.flow ?? k.kind) === "row" && k.children?.length > 1), alike = (a, b) => a.children.length === b.children.length && a.children.every((k, i) => near(k.box[0], b.children[i].box[0])), edge = Math.max(...kids.map((k) => k.box[0] + k.box[2])); /* not `room`: a picture that holds a row has one of its own, in pixels */ for (const r of rows) r.after = roomIn(r); for (const r of rows) if (!r.after) r.after = rows.find((q) => q.after && alike(q, r))?.after ?? 0;
  const loose = rows.filter((r) => endsInWords(r, edge)), /* the longest of them ends at the edge, by its words as well */ labels = rows.filter((r) => r.after === 1 && r.children[0].kind === "text" && r.children[0].rows === 1 && (loose.includes(r) || loose.some((q) => alike(q, r)))); for (const r of labels) { const [label, next] = r.children, wide = label.wide ?? rows.map((q) => q.children[0]).find((q) => q.wide && near(q.box[0], label.box[0]))?.wide; if (!wide || wide[0] + wide[2] > next.box[0] + 1) continue; r.after = 0; r.children[0] = { kind: "box", flow: "column", z: label.z, path: label.path, box: [label.box[0], label.box[1], r1(wide[0] + wide[2] - label.box[0]), label.box[3]], children: [Object.assign(label, { full: [wide[0], wide[2]] })] }; }
}

/**
 * The one thing in a row that has the room the others leave, so that longer or shorter words in it move nothing beside it: a
 * column in which a row stands apart to both of its edges, as far as its words may run, or words on several lines that reach the
 * end of their room, where something follows them or the row would be taken for one that stands in the middle.
 */
function takerOf(node, frame) {
  const kids = (node.flow ?? node.kind) === "row" ? (node.children ?? []) : []; if (kids.length < 2 || kids.some((k) => k.off || k.n)) return undefined;
  const end = (b) => b[0] + b[2], left = (t) => t.wide && !/center|right|end/.test(t.align ?? ""), b = bounds(kids.map((k) => k.box)), middle = near(b[0] - frame[0], end(frame) - end(b), 2) && b[0] - frame[0] > 1;
  const reaches = (k) => (k.kind === "column" ? k.children.some((c) => c.apart && !c.inset && near(end(c.box), end(k.box))) && textsOf(k).some((t) => left(t) && near(end(t.wide), end(k.box))) : k.kind === "text" && k.rows > 1 && left(k) && end(k.wide) <= end(k.box) + 3);
  const list = kids.filter(reaches), [it] = list, next = kids[kids.indexOf(it) + 1]; return list.length === 1 && (it.kind === "column" || (kids.every((k) => k === it || k.kind !== "text" || k.rows < 2) && (next ? end(it.wide) <= next.box[0] + 1 : middle))) ? it : undefined;
}

/** Padding, gaps and where things stand, from the places; then the places go. */
function space(node, frame, told = { lost: [], untold: [] }) {
  for (const k of node.over ?? []) space(k, k.box, told); const kids = node.children; if (!kids?.length) return node; if ((node.flow ?? node.kind) === "column") shareRooms(kids); for (const k of kids) space(k, k.box, told); if (node.flow === "grid") return node;
  if (kids.length === 1 && !kids[0].full && node.flow === "column" && kids[0].kind !== "row" && kids[0].kind !== "column" && kids[0].box[2] < frame[2] - 3) node.flow = "row";
  const taker = takerOf(node, frame); if (taker) { taker.fills = node.taken = true; if (taker.kind === "text") taker.box = [taker.wide[0], taker.box[1], taker.wide[2], taker.box[3]]; }
  const i = node.flow === "row" || node.kind === "row" ? 0 : 1, o = 1 - i, b = bounds(kids.map((k) => (k.full && i === 1 ? [k.full[0], k.box[1], k.full[1], k.box[3]] : k.box))), root = node.kind !== "row" && node.kind !== "column";
  const room = [b[1] - frame[1], frame[0] + frame[2] - b[0] - b[2], frame[1] + frame[3] - b[1] - b[3], b[0] - frame[0]], pad = room.map((v) => Math.max(0, r1(v))), content = root ? [frame[0] + pad[3], frame[1] + pad[0], frame[2] - pad[1] - pad[3], frame[3] - pad[0] - pad[2]] : frame;
  /* there is no room less than none: what begins before its box would stand where that begins */ if (root) for (const [k, side] of [[0, "above"], [3, "left of"]]) if (room[k] < -0.5) told[room[k] < -2 ? "lost" : "untold"].push(`what stands in a ${node.kind} begins ${r1(-room[k])}px ${side} it, and is written as beginning where it does`);
  if (i === 0 && kids.some((k) => k.off)) node.past = true; const gaps = kids.slice(1).map((k, n) => r1(k.box[i] - kids[n].box[i] - kids[n].box[i + 2])), size = content[i + 2];
  if (gaps.length) { const wide = taker ? 0 : Math.max(...gaps); const next = Math.max(0, ...gaps.filter((v) => v !== wide)); if (wide > 28 && (wide > next * 3 || (wide > size * 0.22 && next < 24)) && (i === 0 || root) && gaps.filter((v) => v === wide).length === 1 && !(i === 1 && wide < size * 0.3)) node.apart = gaps.indexOf(wide) + 1; else if (i === 0 && !taker) node.apart = node.after || roomIn(node) || undefined; if (node.apart) kids[node.apart].pushed = true; const rest = gaps.filter((_, n) => n + 1 !== node.apart), n = new Map(); for (const v of rest) { const k = Math.round(v); n.set(k, (n.get(k) ?? 0) + 1); } const most = [...n].sort((a, b) => b[1] - a[1])[0]?.[0]; if (most > 0) node.gap = most; rest.length && kids.slice(1).forEach((k, at) => { if (at + 1 !== node.apart && !near(gaps[at], most ?? 0, 1)) k.before = r1(gaps[at]); }); }
  if (root) {
    // The same room on both sides of something that does not fill the box is not a padding: it stands in the middle.
    const filled = i === 1 && kids.some((k) => k.full || k.apart || k.taken || k.kind === "box" || k.kind === "picture" || k.kind === "rule"), ragged = !node.apart && !taker && !filled && !(i === 0 && kids.at(-1).kind !== "text") && !near(pad[1], pad[3], 2);
    if (near(pad[1], pad[3], 2) && pad[1] > 1 && !node.apart && !taker && (i === 0 || (!filled && /* a full row under a title that stands left does not put the title in the middle */ kids.every((k) => near(k.box[0] + k.box[2] / 2, frame[0] + frame[2] / 2, 2))))) { node.centred = true; pad[1] = pad[3] = 0; } if (i === 0 && near(pad[0], pad[2], 1.6)) pad[0] = pad[2] = 0;
    node.space = pad; if (ragged && pad[1] > 1) node.ragged = true;
  }
  /* rows that begin at one place stand there, whichever of them ends as far from the other side */ const begins = (k) => kids.some((q) => q !== k && q.kind === "row" && near(q.box[0], k.box[0], 5) && !near(q.box[0] + q.box[2], k.box[0] + k.box[2], 8));
  /* begins where the column begins and ends before it does */ const leans = (q) => (q.full ? q.kind === "text" && !q.centre : near(q.box[0], content[0], 2) && !near(q.box[0] + q.box[2], content[0] + content[2], 2));
  for (const k of kids) {
    const kb = k.box, start = near(kb[o], content[o], 2), end = near(kb[o] + kb[o + 2], content[o] + content[o + 2], 2), mid = near(kb[o] + kb[o + 2] / 2, content[o] + content[o + 2] / 2, /* a sign after centred words ends before its room does */ k.kind === "row" && k.children.length === 2 && k.children[1].kind === "icon" && /center/.test(k.children[0].align ?? "") ? 4 : 2);
    if (i === 1) { if (k.apart || k.taken) { const left = r1(kb[0] - content[0]), right = r1(content[0] + content[2] - kb[0] - kb[2]); if (left > 1.5 || right > 1.5) k.inset = [left, right]; else k.fills = true; continue; } if (k.full ? k.centre : mid && !start && !(k.kind === "text" && k.rows > 1 && !/center/.test(k.align ?? "")) && !(k.kind === "row" && begins(k))) k.stands = "centre"; else if (end && !start && !k.full) k.stands = "right"; else if (k.kind === "text" && start && end && !k.full && !node.centred && /center/.test(k.align ?? "") && !kids.some((q) => q !== k && leans(q))) k.stands = "centre"; /* it fills the column with these words; shorter ones stand in the middle */ /* in a column of its own, as wide as the widest row in it, that row stands in the middle as the others do */ if (node.centred && ["row", "column"].includes(k.kind) && start && end && !k.full) k.stands = "centre"; else if ((start && end) || (k.full && near(k.full[1], content[2], 2))) k.fills = true;
      // Set in from the column's edge.
      const from = k.full ? [k.full[0], k.full[0] + k.full[1]] : [kb[0], kb[0] + kb[2]], left = r1(from[0] - content[0]), right = r1(content[0] + content[2] - from[1]); if (!node.centred && !k.stands && left > 1.5) k.inset = k.full || k.apart || k.kind === "box" || (k.kind === "row" && k.children.length > 1 && right < content[2] * 0.12) ? [left, right] : [left]; }
    else if (!mid) k.stands = start ? "top" : end ? "bottom" : /* a tick beside words that turn over */ k.kind === "icon" && kids.some((q) => q.kind === "text" && q.rows > 1 && near(kb[1] + kb[3] / 2, q.box[1] + (q.type.line === "normal" ? q.type.size * 1.2 : q.type.line) / 2, 2)) ? "at the first line" : undefined;
  }
  return node;
}

const sizeOf = (n) => n.off ?? n.box.slice(2);
/** The words of another look in a text: how they look, and whether they begin it, end it or stand in it. */
const marked = (n) => (n.first || n.last || n.also ? JSON.stringify([n.first, n.last, n.also]) : "");
/** What must agree for two things to be said once: how often each repeats what is in it and what lies over it count too, and a sign that is not seen is no sign. */
const signature = (n) => `${n.n ?? ""}${n.kind === "text" ? `t${Object.values(n.type).join("/")}/${n.ink}/${n.deco ?? ""}${marked(n)}` : n.kind === "icon" ? `i${Math.round((n.room ?? n.box[3]) / 6)}/${n.ink ?? ""}` : n.kind === "rule" ? `r${n.turned ?? ""}` : n.kind === "picture" ? `p${Math.round(sizeOf(n)[0] / 8)}x${Math.round(sizeOf(n)[1] / 8)}` : n.kind === "box" ? `box${n.fill}|${n.line}|${n.corner}|${n.turned ?? ""}` : n.kind}(${(n.children ?? []).map(signature)})${n.over?.length ? `+(${n.over.map(signature)})` : ""}`;
export const textsOf = (n) => [...(n.kind === "text" ? [n] : []), ...[...(n.children ?? []), ...(n.over ?? [])].flatMap(textsOf)];
const sketchesOf = (n) => [...(n.kind === "icon" || n.of === "icon" ? [n.sketch] : []), ...(n.children ?? []).flatMap(sketchesOf)];
/** Two icons are one drawing when their sketches hardly differ; one without a sketch is taken for the same. */
const drawnAlike = (a, b) => { const p = sketchesOf(a), q = sketchesOf(b); return p.every((s, i) => !s || !q[i] || [...s].reduce((n, c, k) => n + Math.abs(parseInt(c, 16) - parseInt(q[i][k], 16)), 0) / (64 * 15) < 0.12); };
/** The words of what repeats, as the list has them: each in its order, or as many as come again and again in the same one. */
export const sayMany = (words) => { const n = words.findIndex((_, p) => p && words.every((w, i) => w === words[i % p])); return inOne(n > 0 ? words.slice(0, n) : words); };
/** What stands once for several holds for each of them: boxes, pictures and lines of one size, texts of as many lines, and those in them. Where the words are copied into the file, as many of them have another look. */
const sizedAlike = (a, b) => (a.kind !== "text" || (a.rows === b.rows && (!a.own || !b.own || String(a.reach ?? "") === String(b.reach ?? "")))) && (!["box", "picture", "rule"].includes(a.kind) || [0, 1].every((i) => near(sizeOf(a)[i], sizeOf(b)[i], 1.05))) && ["children", "over"].every((what) => (a[what] ?? []).every((k, i) => !b[what]?.[i] || sizedAlike(k, b[what][i])));
/** What repeats is said once, with how many. */
function repeat(node) {
  for (const k of [...(node.children ?? []), ...(node.over ?? [])]) repeat(k);
  const list = node.children ?? [], out = [], signs = list.map(signature), base = node.gap ?? 0, room = (k) => list[k].before ?? base;
  for (let i = 0; i < list.length;) {
    let best = null; for (const p of [1, 2, 3]) { let n = 1; if (list.slice(i + 1, i + p).some((k) => k.pushed)) break; while (i + (n + 1) * p <= list.length && signs.slice(i, i + p).every((s, k) => s === signs[i + n * p + k] && !list[i + n * p + k].pushed && drawnAlike(list[i + k], list[i + n * p + k]) && sizedAlike(list[i + k], list[i + n * p + k]) && /* the same room before each */ (k ? near(room(i + n * p + k), room(i + k), 1.05) : n === 1 || near(room(i + n * p), room(i + p), 1.05)))) n++; if (n >= (p === 1 ? 3 : 2) && (!best || n * p > best.n * best.p)) best = { n, p }; }
    // A row that ends without its last divider still repeats.
    if (!best) { out.push(list[i++]); continue; }
    const unit = list.slice(i, i + best.p), all = list.slice(i, i + best.n * best.p), flow = node.flow ?? node.kind;
    const before = unit[0].before, one = best.p === 1 ? unit[0] : { kind: flow, box: bounds(unit.map((u) => u.box)), children: unit.map((u, k) => (k ? u : { ...u, before: undefined })), gap: base || undefined }; if (best.p === 1) { const same = (key) => all.every((k) => JSON.stringify(k[key]) === JSON.stringify(one[key])); if (one.kind === "box" && !same("fill")) one.varies = "fill"; }
    /* the words of each, in order; of a row of rows, those of the first row, then the second */ const mine = textsOf(one), theirs = Array.from({ length: best.n }, (_, k) => all.slice(k * best.p, (k + 1) * best.p).flatMap(textsOf)), said = mine.map((_, k) => theirs.flatMap((x) => x[k].many ?? [x[k].words.trim()])); mine.forEach((t, k) => { t.many = said[k]; /* words of the interface are copied into the file; where one of them is content, none is */ t.own = theirs.every((x) => x[k].own); });
    // The room between those that repeat is the gap of what holds them: of the node itself when it holds nothing else, else of a row or a column of their own.
    const between = room(i + best.p), alone = best.n * best.p === list.length, last = best.p > 1 && list[i + best.n * best.p] && signature(list[i + best.n * best.p]) === signs[i];
    if (near(between, base, 1.05)) out.push({ ...one, n: best.n, before, pushed: unit[0].pushed }); else if (alone) { node.gap = Math.round(between); out.push({ ...one, n: best.n }); } else out.push({ kind: flow, box: bounds(all.map((k) => k.box)), children: [{ ...one, n: best.n, before: undefined }], gap: Math.round(between), before, pushed: unit[0].pushed, stands: one.stands, fills: one.fills }); if (all.at(-1).off) node.past = true; i += best.n * best.p;
    if (last) out.push(list[i++]);
  }
  if (list.length) { node.children = out; if (node.apart) node.apart = Math.max(1, out.findIndex((k) => k.pushed)); } return node;
}

/** A wrapper with one child, or a column in a column, says nothing of its own. */
function plain(node) {
  if (node.over) node.over = node.over.map(plain); if (!node.children) return node; node.children = node.children.map(plain).flatMap((k) => (k.kind === node.flow || (node.kind === k.kind && ["row", "column"].includes(k.kind))) && !k.n && !k.apart && !k.taken && !node.apart && !node.taken && k.gap === node.gap && !k.stands ? k.children.map((c, i) => (i || !k.before ? c : { ...c, before: k.before })) : [k]);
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
  const frame = [0, 0, part.w, part.h], t = part.tree, whole = frame.every((v, i) => near(t.box[i], v, 3)), root = { kind: "box", box: frame, ...(whole ? { ...Object.fromEntries(["fill", "line", "shadow", "gradient"].filter((k) => t[k]).map((k) => [k, t[k]])), corner: t.radius ?? cutCorner(t), ...(t.opacity < 1 ? { opacity: t.opacity, path: [0], fades: [0] } : {}) } : {}), on: part.on }, /* `lost`: what was measured and cannot be written so that the same comes out; `untold`: what the list has no word for */ told = { lost: [], untold: [], all: [] };
  let items = crossed(joinText(itemsOf(t, frame, whole, told.lost).filter((i) => (i.opacity ?? 1) > 0.05)));
  // A fill like the one it lies on is not seen; on a picture every fill is, and so is one that lets the ground through: twice laid, it is darker.
  const under = (i) => { for (const h of items.filter((h) => h !== i && (h.kind === "box" && h.fill || h.kind === "picture") && h.z < i.z && over(h.box, i.box) > area(i.box) * 0.05).sort((a, b) => b.z - a.z)) { const fill = h.kind === "picture" ? null : h.fill; if (fill !== i.fill || over(h.box, i.box) > area(i.box) * 0.95) return fill; } return root.fill ?? part.on; };
  items = items.filter((i) => !(i.kind === "box" && !i.line && !i.shadow && !i.gradient && !/rgba/.test(i.fill) && i.fill === under(i)));
  if (t.picture && whole) items.unshift({ kind: "picture", of: t.picture, box: frame, z: t.z, corner: t.radius, ground: t.ground, tone: t.tone, shape: t.shape, ink: t.ink, src: t.src });
  // A box as large as the part itself is the part.
  const /* a face with a strip under it ends before the button does */ onStrip = (i) => i.shadow && part.h - i.box[1] - i.box[3] > 1 && near(i.box[1], 0), same = items.find((i) => i.kind === "box" && near(i.box[2], part.w, 2) && near(i.box[3], part.h, 2) && !onStrip(i)); if (same && !root.fill) {
    const around = root.opacity ?? 1, own = shareOf(same.opacity ?? around, around), rest = items.filter((i) => i !== same), opaque = (paint) => (paint?.match(COLOURS) ?? []).every((c) => rgbaOf(c)?.[3] === 1);
    const moved = Math.max(...[part.w, part.h].flatMap((v, k) => [Math.abs(same.box[k]), Math.abs(v - same.box[k] - same.box[k + 2])])); if (same.gradient && moved > 0.5) told.untold.push(`a gradient that ends ${r1(moved)}px before the part does is written as ending with it`);
    if (own === null) told.lost.push(`a ground at opacity ${same.opacity} in something at ${around}`); else if (own < 1 && rest.some((i) => i.kind === "picture" && i.opacity === same.opacity && i.box[2] > part.w * 0.9 && i.box[3] > part.h * 0.9)) told.untold.push(`its veil, and the picture under it, stood at opacity ${own}`);
    else if (own < 1 && !root.gradient && !root.line && !root.shadow && rest.every((i) => withIt(i, same))) /* all that is seen of the part is in it: the whole is that clear */ Object.assign(root, { opacity: same.opacity, path: same.path, fades: same.fades });
    else if (own < 1) { if (!once(same) || rest.some((i) => withIt(i, same))) told.lost.push(`a ground at opacity ${own} with more than one paint, or with only some of what stands on it in it`); else for (const k of ["fill", "line", "shadow", "gradient"]) if (same[k]) same[k] = faded(same[k], own); }
    /* what is under a ground that lets it through is seen too: a gradient over a gradient is said with both */ if (root.gradient && same.gradient && !same.fill && !opaque(same.gradient)) same.gradient = `${same.gradient}, ${root.gradient}`; else if (root.gradient && !same.gradient && same.fill && !opaque(same.fill)) told.lost.push("a colour that lets a gradient through");
    if (same.fill && !/rgba/.test(same.fill)) delete root.gradient; Object.assign(root, Object.fromEntries(["fill", "line", "shadow", "gradient", "corner"].filter((k) => same[k]).map((k) => [k, same[k]]))); items = items.filter((i) => i !== same); }
  const tell = () => { for (const k of ["lost", "untold"]) if (told[k].length) root[k] = [...new Set(told[k])]; return root; };
  if (!items.length) return tell();
  const roots = nest(dress(items, told)), inner = inside(roots, frame); Object.assign(root, { flow: inner.flow, children: inner.children, over: inner.over }); (function every(n) { told.all.push(n); n.children?.forEach(every); n.over?.forEach(every); })(root); clearness(root, 1, told); space(root, frame, told); repeat(root); plain(root);
  (function seen(n) { const g = n.fill && n.gradient && laidOver(n.gradient, n.fill); if (g) { n.gradient = g; delete n.fill; } n.children?.forEach(seen); n.over?.forEach(seen); })(root);
  // The largest letters are the title; short ones a name; long ones text.
  const texts = []; (function all(n) { if (n.kind === "text") texts.push(n); n.children?.forEach(all); n.over?.forEach(all); })(root); const weight = (x) => x.type.size * 100 + x.type.weight, top = Math.max(0, ...texts.filter((x) => !x.own && !slotOf(x.words)).map(weight));
  for (const x of texts) { const form = slotOf(x.words); if (x.own && !form) x.say = sayMany(x.many ?? [x.words.trim()]); else x.slot = form ?? (weight(x) === top ? "title" : x.rows > 1 || x.words.trim().length > 16 ? "text" : "name"); }
  if (part.varies?.length) root.varies = part.varies[0]; if (part.n > 1) root.times = { n: part.n, ...part.stands }; return tell();
}

/** Takes out the places that hold a sign only at times, and none here. The box around one stays, and the rest stands where it stood. */
export function leaveOut(n, empty) {
  n.over = n.over?.filter((k) => !empty.has(k)); n.over?.forEach((k) => leaveOut(k, empty)); const was = n.children; if (!was) return;
  const rest = was.filter((k) => !empty.has(k)); if (!rest.length) { for (const k of ["children", "flow", "centred", "space", "gap", "apart"]) delete n[k]; return; } rest.forEach((k) => leaveOut(k, empty)); if (rest.length === was.length) return;
  const i = (n.flow ?? n.kind) === "row" ? 0 : 1, moved = r1(rest[0].box[i] - was[0].box[i]), end = (k) => k.box[i] + (k.n ?? 1) * k.box[i + 2] + ((k.n ?? 1) - 1) * (n.gap ?? 0), pushed = n.apart && was.slice(n.apart).find((k) => rest.includes(k));
  if (moved && n.space && n.centred && !i) { n.centred = false; n.ragged = true; n.space[3] = r1(rest[0].box[0] - n.box[0]); } else if (moved && n.space) n.space[i ? 0 : 3] = r1(n.space[i ? 0 : 3] + moved); else if (moved) n.inset = [r1((n.inset?.[0] ?? 0) + moved), ...(n.inset?.slice(1) ?? [])];
  for (const [at, k] of rest.entries()) if (at && k !== pushed && was[was.indexOf(k) - 1] !== rest[at - 1]) k.before = r1(k.box[i] - end(rest[at - 1]));
  n.children = rest; if (n.apart) { n.apart = rest.indexOf(pushed); if (n.apart < 1) delete n.apart; }
}

/* ─────────── in the file ─────────── */

/**
 * A sign of their own, an icon or a logo that stands in a tile, or on a ground of its own, as the box it is: as large as the
 * tile, with the sign in it as large as its ink. Null where the tile gives the things around it no more room than the sign does.
 */
function inRoom(n, parent) {
  const { mark, shape, tone, sketch, ground, ...tile } = n, painted = ["fill", "line", "gradient", "shadow"].some((k) => n[k]); if (!shape || shape[0] < n.box[0] - 1 || shape[1] < n.box[1] - 1) return null;
  /* a row in a box has its width to share, and no height of its own: the tallest thing in it gives that */ const along = (parent?.flow ?? parent?.kind) === "row" ? 0 : 1, given = parent && !["row", "column"].includes(parent.kind), less = (i) => shape[i + 2] < n.box[i + 2] * 0.8;
  if (!(painted ? [2, 3].some((i) => shape[i] < n.box[i] - 2) : less(along) || (!given && less(1 - along)))) return null;
  return space({ ...tile, kind: "box", flow: "row", fill: n.fill ?? ground, children: [{ kind: "icon", mark, box: shape, shape }], over: undefined }, n.box);
}

const four = (p) => { const [t, r, b, l] = p; return (t === b && r === l ? (t === r ? [t] : [t, r]) : r === l ? [t, r, b] : p).map(px).join(" "); };
/** names: { color(value) → name or null, type(type) → name or null } */
export function toLines(node, names = {}) {
  const color = (v) => names.color?.(v) ?? v, type = (t) => names.type?.(t) ?? `${t.size}px/${t.weight}${t.line === "normal" ? "" : ` line ${t.line}px`}${t.track ? ` track ${t.track}px` : ""}`, out = [];
  const paint = (n) => [n.fill && `fill ${color(n.fill)}${n.varies === "fill" ? " (changes with the content)" : ""}`, n.gradient && `fill ${n.gradient}`, n.line && `line ${n.line.replace(/(?:#[0-9a-f]{6}|rgba?\([^)]*\))/gi, (c) => color(c))}`, n.corner !== undefined && `corner ${/ /.test(String(n.corner)) ? String(n.corner).split(" ").map((v) => `${v}px`).join(" ") : n.corner >= Math.min(...n.box.slice(2)) / 2 - 0.6 && n.corner > 2 ? "round" : px(n.corner)}`, n.shadow && `shadow ${n.shadow}`];
  const flow = (n) => { const f = n.flow ?? n.kind; return [(n.ragged ? [0, 2, 3].some((k) => n.space[k] > 0.5) : n.space?.some((v) => v > 0.5)) && (n.ragged ? `pad ${[["top", 0], ["bottom", 2], ["left", 3]].filter(([, k]) => n.space[k] > 0.5).map(([side, k]) => `${side} ${px(n.space[k])}`).join(" ")}` : `pad ${four(n.space)}`), n.centred && "content in the middle", n.grid && `grid ${n.grid[0]} × ${n.grid[1]}`, n.ruled && `ruled ${color(n.ruled)}`, n.children?.length > 1 || n.children?.[0]?.n ? n.gap && `gap ${px(n.gap)}` : null, n.apart && (n.apart === 1 && [...n.children, ...(n.over ?? [])].filter((k) => !k.laid).length === 2 ? "pushed apart" : `pushed apart after ${n.apart}`)].concat(f === "row" && n.kind !== "row" ? ["row"] : [], n.past ? "runs past the edge" : []); };
  const place = (n) => n.laid ? [sayLaid(n.laid)] : [n.stands, n.inset && `set in ${n.inset.map(px).join(" ")}`, n.before !== undefined && `${px(n.before)} after the one before`];
  /* what is turned around others is drawn straight: only a leaf is said to be turned */ const turned = (n) => n.turned && !n.children?.length && !n.over?.length && `turned ${n.turned}°`;
  const line = (depth, head, props) => out.push(`${"  ".repeat(depth)}- ${head}: ${props.flat().filter(Boolean).join(" · ") || "plain"}`);
  // "full" is said only where the room around has a width: a box has one, a row or a column when it fills its own, or stands in a column that has one.
  (function walk(n, depth, wideRoom, parent) {
    const room = n.mark && !n.mark.app && !n.mark.shows && inRoom(n, parent); if (room) return walk(room, depth, wideRoom, parent); const inRow = (parent?.flow ?? parent?.kind) === "row";
    const many = n.n ? `${n.n} × ` : "", [, , w, h] = n.box, full = n.fills && wideRoom, wide = full ? "full" : px(w), flat = ["row", "column"].includes(n.kind), hasWidth = !flat || full || Boolean((n.apart || n.taken) && !n.inset) || (wideRoom && !inRow && !n.stands && (!n.inset || n.inset.length === 2));
    if (n.kind === "text") line(depth, `${many}text ${n.say ? `"${n.say.replace(/"/g, "'")}"` : `(${n.slot})`}`, [type(n.type), color(n.ink), ...[["first", n.first], ["last", n.last], ...(n.also ?? []).map((l) => ["some", l])].filter(([, l]) => l).map(([which, l]) => `${which} words ${[l.weight !== n.type.weight && l.weight, l.ink !== n.ink && color(l.ink)].filter(Boolean).join(" ")}`), n.rows > 1 && `${n.rows} lines`, full && inRow && "full", n.deco && n.deco, n.opacity < 1 && `opacity ${n.opacity}`, place(n)]);
    else if (n.kind === "rule") line(depth, `${many}rule`, [full ? `full × ${px(h)}` : `${px(w)} × ${px(h)}`, color(n.ink), turned(n), place(n)]);
    else if (n.mark?.app) return line(depth, `${many}app icon (${sayMark(n.mark, color)[1]})`, [`${wide} × ${px(h)}`, n.corner !== undefined && paint({ corner: n.corner, box: n.box }), place(n)]);
    else if (n.mark && !n.mark.shows) { const [head, what] = sayMark(n.mark), at = n.shape ?? n.box; return line(depth, `${many}${head} (${what})`, [`${px(at[2])} × ${px(at[3])}`, n.mark.ink && color(n.mark.ink), place(n)]); }
    else if (n.kind === "icon") line(depth, `${many}icon`, [`${px(n.shape?.[2] ?? w)} × ${px(n.shape?.[3] ?? h)}`, place(n)]);
    else if (n.kind === "picture") line(depth, `${many}picture (${n.mark ? sayMark(n.mark)[1] : n.of === "icon" ? "icon tile" : n.of})`, [`${wide} × ${px(h)}`, n.corner !== undefined && paint({ corner: n.corner, box: n.box }), n.ground && `ground ${color(n.ground)}`, flow({ ...n, space: n.space }), place(n)]);
    else if (n.kind === "box") line(depth, `${many}${depth ? "box" : "part"}`, [`${depth && full ? "full" : px(w)} × ${px(h)}`, flow(n), paint(n), n.opacity < 1 && `opacity ${n.opacity}`, turned(n), place(n)]);
    else line(depth, `${many}${n.kind}`, [full || ((n.apart || n.taken) && !n.inset) ? "full" : null, flow(n), place(n)]);
    for (const k of n.children ?? []) walk(k, depth + 1, hasWidth, n); for (const k of n.over ?? []) walk({ ...k, fills: false }, depth + 1, true);
  })(node, 0, true);
  return out;
}
