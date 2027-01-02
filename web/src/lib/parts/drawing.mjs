/**
 * A part drawn from its list in DESIGN.md. Nothing is opened here and nothing is asked of a server: the caller hands over the
 * file's own colours and type steps, and the icons and pictures of this repository (draw.ts for the page, scripts/fill for its
 * sheets). What stands in a picture's place is ours, chosen by the words of the list: never the company's.
 */
import { marksOf, fromLines, oneByOne, px } from "./list.mjs";

const r1 = (n) => Math.round(n * 10) / 10, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
/** A stable number for some words (FNV-1a): the same visit always shows the same pictures. */
const numberOf = (words) => { let h = 2166136261; for (const c of words) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };

/** What a map itself has under a name; every object knows "constructor", and that is no value of a file. Words are strings, a colour as well. */
const held = (map, name) => (map && Object.hasOwn(map, name) ? map[name] : undefined), asWords = (v) => (typeof v === "string" ? v : undefined);

/* ─────────── words ─────────── */

/** Values that read as real ones, another each time. */
const REAL = {
  price: ["38,000원", "12,500원", "149,000원", "6,900원"], rate: ["+1.24%", "-0.38%", "+0.05%"], number: ["128", "47", "1,204"], length: ["03:24", "12:08", "00:47"], address: ["example.com"],
  date: { ko: ["12분 전", "1시간 전", "3일 전"], en: ["12 min ago", "1 hour ago", "3 days ago"] },
};
/** The names the script gives a place that nobody named. */
const PLACE = { title: "제목", text: "설명", name: "이름" };
const inTurn = (list, turn) => list[turn % list.length];
/** Words that would fill fewer lines than the place had: the width at which they turn over as often. 0 where they do so by themselves, or cannot. */
function turnsAt(words, size, rows, room) { const wide = (s) => [...s].reduce((w, c) => w + (c > "\u1100" ? 0.88 : c === " " ? 0.27 : c >= "A" && c <= "Z" ? 0.68 : 0.54), 0) * size, all = wide(words); return !words.includes(" ") || !room || all > (rows - 1) * room * 0.94 ? 0 : Math.round(Math.max((all / rows) * 1.22, ...words.split(" ").map((w) => wide(w) * 1.12))); }

/** `nth`: which of the places of this name in the part it is, to take their samples in turn. */
function wordsFor(n, turn, look, nth) {
  if (n.say !== undefined) return inTurn(oneByOne(n.say), turn);
  // A word given with a digit in it is a value as the site writes it ("36.5°C"): it stands in every language.
  const samples = held(look.samples, n.slot), sample = Array.isArray(samples) && samples.length ? asWords(inTurn(samples, nth(n.slot))?.[look.ko ? "ko" : "en"]) : undefined; if (sample) return sample;
  const given = asWords(held(look.slots, n.slot)), real = held(REAL, n.slot); if (/\d/.test(given ?? "")) return given; if (real) return inTurn(Array.isArray(real) ? real : real[look.ko ? "ko" : "en"], turn);
  return look.ko ? given ?? held(PLACE, n.slot) ?? n.slot : n.slot[0].toUpperCase() + n.slot.slice(1);
}

/**
 * The words with the look that the first or the last of them have. A sample is not the text that was read: one word of it stands
 * for all of them, and only where words of the main look are left. `tell` hears of what cannot be shown.
 */
function dressed(n, words, color, tell) {
  const parts = words.split(" "), ends = ["first", "last"].filter((k) => n[k]), place = n.say === undefined ? `(${n.slot})` : `"${n.say}"`, few = parts.length <= ends.length;
  for (const v of n.some ?? []) tell(`some words ${v} of ${place}: which ones is not known`); if (few) for (const k of ends) tell(`${k} words ${n[k]} of ${place}: its sample has too few words`); if (few || !ends.length) return esc(words);
  const of = (said) => { const [, weight, ink] = /^(?:(1000|[1-9]\d{0,2})(?: |$))?(.*)$/.exec(said); return [weight && `font-weight:${weight}`, ink && color(ink) && `color:${color(ink)}`].filter(Boolean).join(";").replace(/"/g, "'"); }, out = parts.map(esc);
  for (const k of ends) { const i = k === "first" ? 0 : out.length - 1; out[i] = `<span style="${of(n[k])}">${out[i]}</span>`; } return out.join(" ");
}

/* ─────────── icons ─────────── */

const STROKE = { thin: 1, light: 1.5, regular: 2, bold: 2.5, fill: 2 };
/** An icon as SVG, cut to its ink, so that it is as large as what was measured. `id`: a name of its own on the page, for the mask of a filled one. */
export function iconSvg(icon, weight, id, style = "display:block;width:100%;height:100%") {
  const w = STROKE[weight], [x, y, bw, bh] = icon.box, of = (...as) => icon.shapes.filter((s) => as.includes(s.as)).map((s) => s.svg).join(""), lines = `stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`, open = of("cut", "hole");
  const inner = weight !== "fill" ? `<g fill="none" stroke="currentColor" ${lines}>${of("solid", "cut", "hole", "line")}</g>` : `${open && `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><g fill="none" stroke="#000" ${lines}>${of("cut")}</g><g fill="#000">${of("hole")}</g></mask>`}<g fill="currentColor" stroke="currentColor" ${lines}${open && ` mask="url(#${id})"`}>${of("solid")}</g><g fill="none" stroke="currentColor" ${lines}>${of("line")}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[x - w / 2, y - w / 2, bw + w, bh + w].join(" ")}" style="${style}" aria-hidden="true">${inner}</svg>`;
}

/* ─────────── pictures ─────────── */

const single = (w) => w.replace(/(ch|sh|x|ss)es$/, "$1").replace(/([^s])s$/, "$1"), SAME = { author: "portrait", writer: "portrait" };
/** Words that say how a thing is shown, or how many: not what it is. */
const HOW = new Set("a an the his her their its one two three four pair group row photo picture image above front back side both close up".split(" "));
/** What a picture shows, as single words: first the thing itself ("shoes" of "pair of shoes on a street"), then the rest. */
export function subjectOf(shows) { const groups = shows.toLowerCase().split(/\s(?:of|on|in|at|from|with|by|under|over|beside|near|for|against)\s/).map((g) => g.split(/[^a-z]+/).filter((w) => w && !HOW.has(w)).map((w) => SAME[w] ?? single(w))).filter((g) => g.length); return { thing: groups[0] ?? [], rest: groups.slice(1).flat() }; }
const isShot = (mark) => /^product shot/.test(mark.by), pale = (color) => { const m = /^#(..)(..)(..)$/.exec(color ?? ""); return !!m && Math.min(...m.slice(1).map((v) => parseInt(v, 16))) >= 225; };
/** The pictures that show what the list says, the nearest first; none when no picture shows the thing itself. Cut-outs only for product shots and pale grounds; a drawing only where one stands ("kind": "drawing" in stock.json). */
export function fitting(mark, ground, stock) {
  if (mark.kind === "logo") return []; const { thing, rest } = subjectOf(mark.shows), drawn = mark.kind === "drawing", shot = isShot(mark);
  return stock.filter((s) => (drawn ? s.kind === "drawing" : s.kind !== "drawing" && (shot ? s.plain : !s.plain || pale(ground)))).map((s) => ({ s, words: new Set(s.words.flatMap((w) => w.split(" ")).map(single)) })).filter(({ words }) => thing.length && thing.every((w) => words.has(w))).map(({ s, words }) => ({ name: s.name, plain: s.plain, width: s.width ?? 800, height: s.height ?? 800, keep: s.keep, dark: s.dark, near: rest.filter((w) => words.has(w)).length })).sort((a, b) => b.near - a.near);
}

/** A company's logo files by kind: those of the collection (data/brand-logos.json), then those kept for its parts alone (data/part-logos.json). */
export function logoFiles(variants, forParts) {
  const files = {};
  for (const [kind, v] of [variants, forParts].flatMap((of) => Object.entries(of ?? {}))) if (!v.dark_bg) (files[kind] ??= []).push({ src: `/${v.ref}`, width: v.width, height: v.height });
  return files;
}

/* ─────────── the drawing ─────────── */

/**
 * The page sets what is drawn as HTML, and a reference can come from anybody. Words are escaped where they are written; every
 * other value goes into a style, so one that could end it, open another or fetch something is not a value. A list with such
 * a one is not drawn at all; a colour or a step with such a one is as if it were not there.
 */
const WILD = /[;{}<>\\@]|\/\*|url\s*\(|\bsrc\s*\(|\bimage\s*\(|image-set|cross-fade|element\s*\(|expression\s*\(|javascript:/i;
const tame = (n) => Object.entries(n).every(([key, v]) => (key === "children" ? v.every(tame) : key === "say" || key === "slot" || key === "of" ? true : v && typeof v === "object" && !Array.isArray(v) ? tame(v) : typeof v !== "string" || !WILD.test(v)));
const tamed = (map) => Object.fromEntries(Object.entries(map).filter(([, v]) => typeof v !== "string" || !WILD.test(v)));

/** "8px 12px 16px" as [top, right, bottom, left] in numbers. */
const sides = (pad) => { const [t, r = t, b = t, l = r] = pad.split(" ").map(parseFloat); return [t, r, b, l]; };
const light = (color) => { const m = /^#(..)(..)(..)$/.exec(color ?? "") ?? /^rgba?\((\d+), (\d+), (\d+)/.exec(color ?? ""); if (!m) return false; const [r, g, b] = m.slice(1).map((v) => (color[0] === "#" ? parseInt(v, 16) : +v)); return 0.3 * r + 0.59 * g + 0.11 * b > 170; };

const CUTS = { thin: 100, extralight: 200, ultralight: 200, light: 300, medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, ultrabold: 800, black: 900, heavy: 900 };
/** A face that a company files as a family of its own for each weight, "NEXON Gothic Bold", stands on its page at 400 and is seen bold. Whoever has to draw it in another face draws that weight; where the face itself is there, nothing is made bolder than it is. `filedAs`: the face of the file, where the page has put another in its place. */
const cutIn = (step) => { const [first] = (asWords(step.filedAs ?? step.fontFamily) ?? "").split(","), name = first.replace(/["'\s]+$/, ""), /* "Gothic Extra Bold", or in one word, "GothicOTFBold" */ words = [/[ -]((?:extra|ultra|semi|demi)?[ -]?[a-z]+)$/i, /[A-Za-z\d]((?:Extra|Ultra|Semi|Demi)?(?:Thin|Light|Medium|Bold|Black|Heavy))$/].map((way) => CUTS[way.exec(name)?.[1].toLowerCase().replace(/[ -]/g, "")]), weight = words[0] ?? words[1]; return parseFloat(step.fontWeight) === 400 && weight ? { weight, whole: true } : {}; };
/**
 * inside: the list as it stands in the file. look: { brand, part, colors, typography, face, ko, logo, slots, samples, ours }, as draw.ts says.
 * kept: { icons, stock }. Returns { html, width, height, without }, or null when the list has no size. `without`: every
 * picture, logo and icon that has nothing to show, so that no grey place goes unsaid, every second look of a text that the
 * drawing leaves out, and every colour and type step the file does not have.
 */
export function drawing(inside, given, kept) {
  const { root, strange } = fromLines(inside.split("\n")); if (!root || !(root.w > 0) || !root.h || strange.length || !tame(root)) return null;
  const look = { ...given, colors: tamed(given.colors), typography: Object.fromEntries(Object.entries(given.typography).map(([name, t]) => [name, t && typeof t === "object" ? tamed(t) : t])) };
  const without = [], tell = (what) => { if (!without.includes(what)) without.push(what); };
  /** A colour as it stands in a style. One whose name the file does not have is not known: the thing is drawn without it, and `without` says so. */
  const color = (v) => { const has = asWords(held(look.colors, v)); if (has !== undefined || !v) return has; if (!/^[\w-]+$/.test(v) || /^(?:transparent|currentcolor)$/i.test(v)) return v; tell(`the colour ${v}`); return undefined; }, tint = (what, v) => { const c = color(v); return c && `${what}:${c}`; };
  /** Letters in a colour, or cut out of a gradient. */
  const letters = (v) => (/gradient\(/.test(v ?? "") ? `background-image:${v};-webkit-background-clip:text;background-clip:text;color:transparent` : tint("color", v));
  const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : undefined; }, /* a line height without a unit is so many times the size */ lineOf = (step) => { const v = num(step.lineHeight), size = num(step.fontSize); return v && v <= 4 && !/px$/.test(step.lineHeight) ? size && r1(v * size) : v; };
  /** The step of a text, or what is known of it: of one the file does not have, the line height that the list gives. */
  const typeOf = (said) => {
    const m = /^([a-z][a-zA-Z0-9-]*)(?: line ([\d.]+)px)?$/.exec(said ?? ""), step = m && held(look.typography, m[1]); if (step && typeof step === "object") return { size: num(step.fontSize), weight: num(step.fontWeight), line: m[2] ? +m[2] : lineOf(step), track: num(step.letterSpacing) ?? 0, family: asWords(step.fontFamily), ...cutIn(step) };
    const own = /^([\d.]+)px\/(\d+)(?: line ([\d.]+)px)?(?: track (-?[\d.]+)px)?$/.exec(said ?? ""); if (own) return { size: +own[1], weight: +own[2], line: num(own[3]), track: num(own[4]) ?? 0, family: look.face }; tell(`the type step ${m?.[1] ?? said}`); return { line: num(m?.[2]) };
  };
  const key = `${look.brand}/${look.part}`, used = [], told = new Map(), nth = (slot) => { const n = told.get(slot) ?? 0; told.set(slot, n + 1); return n; }; let place = 0;
  marksOf(root).forEach((n, i) => { n.at = i + 1; });
  /** What we put where the page has something of its own that no file here is: an icon, a word set to the height of its place, or nothing. Null when nobody said. */
  const oursAt = (n, turn) => {
    const said = look.ours?.[n.at], size = (part) => `width:${part};height:${part}`; if (!said) return null; if (said.skip) return ""; const word = asWords(said.word?.[look.ko ? "ko" : "en"]), name = said.icon && inTurn([said.icon].flat(), turn), icon = name && held(kept.icons, name);
    if (word) { const em = [...word].reduce((w, c) => w + (c > "\u1100" ? 0.95 : 0.62), 0), ink = color(said.ink) ?? (said.tag ? (light(color(n.ink)) ? "#111111" : "#ffffff") : color(n.ink) ?? "#8b93a1"), [w, h] = [n.w > 0 ? n.w : 300, n.h]; return `<b style="font:700 ${r1(Math.min(h * (said.tag ? 0.56 : /* the ink of a drawn word is as high as its letters, not as its line */ n.kind === "icon" ? 1.25 : 0.76), (w * (said.room ?? (said.tag ? 0.74 : 1))) / em))}px/1 ${look.face.replace(/"/g, "'")};color:${ink};white-space:nowrap${said.room ? ";margin:auto" : ""}">${esc(word)}</b>`; }
    return icon ? iconSvg(icon, "regular", `p${numberOf(`${key}/ours/${n.at}/${turn}/${name}`).toString(36)}`, `display:block;${size(n.kind === "icon" ? "100%" : "56%")}`) : null;
  };
  const lack = (what, n) => tell(`${what}, ${n.w === "full" ? "full width" : px(n.w)} × ${px(n.h)}`);
  /** Another picture each time while others fit, the nearest of them first; among equals the hash of brand, part and place decides. */
  const pictureFor = (n) => {
    // Where no picture of ours shows the thing itself, the place is a plain tile and is named in `without`: another subject would say something the page did not.
    const list = fitting(n.mark, n.ground && color(n.ground), kept.stock), at = `${key}/${place++}`; if (!list.length) return null;
    const least = Math.min(...list.map((p) => used.filter((u) => u === p.name).length)), left = list.filter((p) => used.filter((u) => u === p.name).length === least), best = left.filter((p) => p.near === left[0].near).sort((a, b) => numberOf(`${at}/${a.name}`) - numberOf(`${at}/${b.name}`))[0]; used.push(best.name); return best;
  };
  /** About how high a thing stands: a text by its lines, a row by its highest, a column by all of them. */
  const tallOf = (n) => { if (n.h) return n.h; if (n.kind === "text") { const t = typeOf(n.type); return (n.rows ?? 1) * (t.line ?? (t.size ?? 0) * 1.2); } const kids = n.children.filter((k) => !k.laid); return n.kind === "row" ? Math.max(0, ...kids.map(tallOf)) : stackOf(kids, n.gap); }, stackOf = (kids, gap = 0) => kids.reduce((sum, k, i) => sum + tallOf(k) * (k.n ?? 1) + gap * ((k.n ?? 1) - 1) + (i ? k.before ?? gap : 0), 0), speaks = (n) => n.kind === "text" || n.children.some(speaks);
  /** The room that letters take at the head and at the foot of a picture whose words are pushed apart. */
  const lettersAt = (n, kids, row, [head, foot]) => (row ? ["top", "bottom"].map((side, i) => Math.max(0, ...kids.filter((k) => k.stands === side && speaks(k)).map((k) => [head, foot][i] + tallOf(k)))) : [kids.slice(0, n.apart), kids.slice(n.apart)].map((group, i) => (group.some(speaks) ? [head, foot][i] + stackOf(group, n.gap) : 0)));
  /** Letters that lie on the picture itself, not on a box in it. */
  const lettersOn = (n) => n.children.flatMap((k) => (k.kind === "text" ? [color(k.ink)] : k.kind === "box" && k.fill ? [] : lettersOn(k)));

  // A sharp shadow around the part is its outline: it is drawn outside the box, and the drawing has room for it.
  const around = Math.max(0, ...(root.shadow ?? "").split(/,(?![^(]*\))/).filter((s) => !/\binset\b/.test(s)).map((s) => s.replace(/rgba?\([^)]*\)|#[0-9a-f]+/i, "").trim().split(/\s+/).map(parseFloat)).filter(([, , blur, spread]) => blur === 0 && spread > 0).map((v) => v[3]));

  /** What the others in a row leave for the one that is "full"; the whole room where they have no width of their own. */
  const besideOthers = (k, n, inner) => { const others = (n.flow ?? n.kind) === "row" ? n.children.filter((o) => o !== k && !o.laid) : []; return others.length && others.every((o) => typeof o.w === "number") ? inner - others.reduce((sum, o) => sum + o.w * (o.n ?? 1) + (n.gap ?? 0) * ((o.n ?? 1) - 1), 0) - n.children.filter((o) => !o.laid).slice(1).reduce((sum, o) => sum + (o.before ?? n.gap ?? 0), 0) : inner; };
  /** The room inside each thing, at most: a text shorter than its place turns over where the site did only when it is held in. */
  const innerOf = new Map(); (function rooms(n, w) { const own = typeof n.w === "number" ? n.w : w, [, right, , left] = n.pad ? sides(n.pad) : [0, 0, 0, 0], inner = own - right - left - (n.inset?.[0] > 0 ? n.inset[0] : 0); innerOf.set(n, inner); for (const k of n.children) rooms(k, k.w === "full" ? besideOthers(k, n, inner) : inner); })(root, root.w);
  const html = (function walk(n, parent, again, turn = 0) {
    if (n.n && !again) turn *= n.n; // a row of rows: the second goes on where the first ended
    const row = n.kind === "row" || n.flow === "row", inRow = parent && (parent.kind === "row" || parent.flow === "row"), css = ["box-sizing:border-box", "min-width:0"], styled = (...more) => [...css, ...more].filter(Boolean).join(";").replace(/"/g, "'");
    const { laid } = n, lying = n.children.filter((k) => k.laid), kidsOf = n.children.filter((k) => !k.laid); if (lying.length) css.push(laid ? "" : "position:relative", "isolation:isolate");
    // Out of the row: at its place in the box around it, over the rest or under it.
    if (laid) { css.push("position:absolute", laid.under && "z-index:-1"); if (n.h && n.kind === "box") css.push(`height:${n.h}px`); for (const [a, b, size, has] of [["top", "bottom", "height", n.h], ["left", "right", "width", n.w > 0]]) { const side = [a, b].find((s) => laid[s] !== undefined); css.push(...(side ? [`${side}:${laid[side]}px`] : [`${a}:0`, `${b}:0`, `margin-${a}:auto`, `margin-${b}:auto`, !has && `${size}:fit-content`])); } }
    if (n.w === "full") css.push(inRow ? "flex:1 1 0" : "width:100%"); else if (n.w) css.push(`width:${n.w}px`, "flex:none"); if (n.h) css.push(n.kind === "box" ? `min-height:${n.h}px` : `height:${n.h}px`);
    if (n.inset && !inRow) { css.push(`margin-left:${n.inset[0]}px`); if (n.inset[1] !== undefined) css.push(`width:calc(100% - ${r1(n.inset[0] + n.inset[1])}px)`); }
    if (n.before !== undefined && !again) css.push(`${inRow ? "margin-left" : "margin-top"}:${r1(n.before - (parent.gap ?? 0))}px`); if (n.stands) css.push(`align-self:${{ right: "flex-end", top: "flex-start", bottom: "flex-end" }[n.stands] ?? "center"}`); if (n.stands === "at the first line") { const words = parent?.children.find((k) => k.kind === "text" && k.rows > 1); if (words) css.push(`margin-bottom:${r1((words.rows - 1) * (tallOf(words) / words.rows))}px`); /* the words stand in the middle of the row, and it as far above as their first line */ } if (n.opacity) css.push(`opacity:${n.opacity}`); if (n.turned) css.push(`transform:rotate(${n.turned}deg)`);
    if (n.corner) css.push(`border-radius:${n.corner === "round" ? "999px" : n.corner}`); if (n.fill) css.push(/gradient/.test(n.fill) ? `background:${n.fill}` : tint("background", n.fill)); if (!parent) css.push("overflow:hidden", around && `margin:${around}px`);
    // Room inside a box was measured from its outer edge, so a line takes none of its own: an outline drawn inwards, or a shadow for single sides.
    const lines = n.line?.split(" | ") ?? [], thick = (v) => parseFloat(v) || 0, inkOf = (v) => color(v.replace(/^\S+ \S+ /, "")); if (lines.length === 1 && inkOf(n.line)) css.push(`outline:${/^\S+ \S+ |/.exec(n.line)[0]}${inkOf(n.line)}`, `outline-offset:-${thick(n.line)}px`);
    const edges = lines.length === 4 ? lines.flatMap((v, i) => (v === "0" || !inkOf(v) ? [] : [`inset ${[`0 ${thick(v)}px`, `-${thick(v)}px 0`, `0 -${thick(v)}px`, `${thick(v)}px 0`][i]} 0 0 ${inkOf(v)}`])) : [], shades = [...edges, n.shadow].filter(Boolean); if (shades.length) css.push(`box-shadow:${shades.join(", ")}`);
    const once = (() => {
      if (n.kind === "text") { const t = typeOf(n.type), rows = n.rows ?? 1, words = wordsFor(n, turn, look, nth), over = rows > 1 && t.size ? turnsAt(words, t.size, rows, innerOf.get(n.w === "full" ? n : parent)) : 0, /* one that has the room of its row keeps it, and turns over inside */ held_ = n.w === "full" && inRow, /* lines closer than the letters are high would be cut at the top: Hangul fills more of its line than Latin capitals */ [up, down] = rows > 1 && t.line && t.line < t.size * 1.15 ? [t.size * 0.2, t.size * 0.06] : [0, 0]; return `<span style="${styled(...(t.weight && t.size && t.family ? [`font:${t.weight} ${t.size}px/${t.line === undefined ? "normal" : `${t.line}px`} ${t.family}`] : [t.weight && `font-weight:${t.weight}`, t.size && `font-size:${t.size}px`, t.line && `line-height:${t.line}px`, t.family && `font-family:${t.family}`]), t.whole && "font-synthesis-weight:none", t.track !== undefined && `letter-spacing:${t.track}px`, letters(n.ink), rows > 1 ? `overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${rows}${t.line ? `;min-height:${r1(t.line * rows + up + down)}px` : ""}${up ? `;padding:${r1(up)}px 0 ${r1(down)}px;margin-top:${r1((n.before !== undefined && !again && !inRow ? n.before - (parent.gap ?? 0) : 0) - up)}px;margin-bottom:${r1(-down)}px` : ""}` : "overflow-x:clip;white-space:nowrap;text-overflow:ellipsis", /* the site's own word was seen whole; a sample may be shorter than its place */ inRow && rows === 1 && n.say !== undefined && "flex:none", n.stands === "centre" && !inRow && `max-width:${rows > 1 ? "100%" : /* words in another cut of the face are a hair wider */ "calc(100% + 4px)"};text-align:center`, /* laid in the middle, each of its lines is */ rows > 1 && laid && laid.left === undefined && laid.right === undefined && "text-align:center", over && (held_ ? innerOf.get(n) > over && `padding-right:${r1(innerOf.get(n) - over)}px` : `max-width:${over}px`), n.deco && `text-decoration:${n.deco}`)}">${dressed(n, words, color, tell)}</span>`; }
      if (n.kind === "rule") return `<i style="${styled(tint("background", n.ink), "display:block")}"></i>`;
      if (n.kind === "icon") {
        const m = n.mark, name = m?.icon ?? m?.app, icon = name && held(kept.icons, name), id = `p${numberOf(`${key}/${place++}/${name}`).toString(36)}`;
        if (icon && m.app) return `<i style="${styled(tint("background", m.ground), tint("color", m.ink), "display:flex;align-items:center;justify-content:center")}">${iconSvg(icon, m.weight, id, "width:54%;height:54%")}</i>`;
        if (icon) return `<i style="${styled(tint("color", n.ink), "display:block")}">${iconSvg(icon, m.weight, id)}</i>`;
        // A company's file stands only where its proportions are those of the logo that was measured: another cut of it is another logo.
        const file = m?.logo && (held(look.logo, m.logo) ?? []).filter((f) => Math.abs(f.width / f.height / (n.w / n.h) - 1) < 0.15).sort((a, b) => Math.abs(a.width / a.height - n.w / n.h) - Math.abs(b.width / b.height - n.w / n.h))[0]; if (file) return color(n.ink) ? `<i style="${styled(tint("background", n.ink), `-webkit-mask:url('${file.src}') center/contain no-repeat`, `mask:url('${file.src}') center/contain no-repeat`, "display:block")}"></i>` : `<i style="${styled("display:block")}"><img src="${esc(file.src)}" width="${Math.round(n.w)}" height="${Math.round(n.h)}" loading="lazy" alt="" style="display:block;width:100%;height:100%;object-fit:contain"></i>`;
        const ours = m?.own ? oursAt(n, turn) : null; if (ours) return `<i style="${styled(...(look.ours[n.at].tag ? [tint("background", n.ink), `border-radius:${Math.abs(n.w - n.h) < 2 ? "999px" : "4px"}`] : [tint("color", n.ink)]), ours.startsWith("<svg") ? "display:block" : "display:flex;align-items:center;justify-content:center;font-style:normal")}">${ours}</i>`;
        if (ours === null) lack(m?.logo ? `logo (${m.logo})` : name ? `icon (${name})` : m?.own ? "a sign of its own shape" : "an icon without a name", n);
        // Another cut of a logo is another logo: without the file of its proportions the place stays empty, and `without` names it. So does a sign of their own for which nobody chose one of ours.
        return `<i style="${styled("display:block")}"></i>`;
      }
      if (n.plate) css.push("position:absolute", "inset:0", "z-index:-2");
      if (n.grid) { css.push("display:grid", `grid-template-columns:repeat(${n.grid[0]},1fr)`, `grid-auto-rows:${r1(n.h / n.grid[1])}px`, "overflow:hidden"); const cell = `display:flex;align-items:center;justify-content:center;${color(n.ruled) ? `box-shadow:0 0 0 .5px ${color(n.ruled)}` : ""}`; return `<div style="${styled()}">${kidsOf.map((k) => Array.from({ length: k.n ?? 1 }, (_, i) => `<div style="${cell}">${walk({ ...k, n: undefined }, n, false, i)}</div>`).join("")).join("")}${lying.map((k) => walk(k, n, false, turn)).join("")}</div>`; }
      css.push("display:flex", `flex-direction:${row ? "row" : "column"}`, row || n.centred ? "align-items:center" : "align-items:flex-start"); if (n.centred && row) css.push("justify-content:center"); if (n.pad) css.push(`padding:${n.pad}`); if (n.gap) css.push(`gap:${n.gap}px`); if (["row", "column"].includes(n.kind) && !n.stands && !inRow && !n.inset) css.push("width:100%");
      let under = "";
      // An empty box as large as the picture is what the picture lies on: over it, nothing of the picture would be seen.
      const plate = n.kind === "picture" ? kidsOf.find((k) => k.kind === "box" && k.fill && !k.children.length && k.h >= n.h * 0.8 && (k.w === "full" || n.w === "full" || k.w >= n.w * 0.8)) : undefined;
      if (n.kind === "picture") {
        const m = n.mark, said = look.ours?.[n.at], ours = m ? oursAt(n, turn) : null, chosen = said?.picture && kept.stock.find((s) => s.name === said.picture), own = chosen ? { width: 800, height: 800, ...chosen } : m && ours === null ? pictureFor(n) : null, pale = lettersOn(n).some(light), another = m?.kind === "logo" && m.shape !== "wide";
        // Around the shape of a cut-out one sees what it lies on; no ground is put there that was not read.
        const shot = /^product shot on (#[0-9a-f]{6})$/.exec(m?.by ?? "")?.[1], ground = plate ? "transparent" : color(n.ground) ? color(n.ground) : shot && ours === null ? shot : (own && (own.plain || m?.kind === "drawing") && !pale) || (ours !== null && !(another && ours)) ? "transparent" : another ? "#eef1f5" : undefined; if (!own && ours === null) lack(m ? `${m.kind}: ${m.shows}, ${m.shape}, ${m.by}` : `picture (${n.of})`, n);
        // The picture lies under what stands on it, and is darker where the letters on it are light, unless it is dark enough as it is ("dark" in stock.json).
        css.push(laid ? "" : "position:relative", "isolation:isolate", "overflow:hidden", `background:${ground ?? (pale ? "#6d7480" : m?.kind === "logo" ? "transparent" : "#c9ced8")}`);
        // A cut-out, clear around its shape, keeps clear of the letters at the top or the foot of its place.
        const [head, , foot] = own?.plain && kidsOf.length && n.pad ? sides(n.pad) : [], beside = own?.plain && n.apart && n.pad ? lettersAt(n, kidsOf, row, [head, foot]) : [0, 0], room = beside[0] + beside[1] && beside[0] + beside[1] < n.h * 0.65 ? beside : foot > n.h / 2 ? [r1(n.h - foot), 0] : head > n.h / 2 ? [0, r1(n.h - head)] : [0, 0];
        if (own) under = `<img src="/stock/${own.name}.webp" width="${own.width}" height="${own.height}" loading="lazy" alt="" style="position:absolute;top:${room[0]}px;left:0;z-index:-1;width:100%;height:${room[0] + room[1] ? `calc(100% - ${room[0] + room[1]}px)` : "100%"};object-fit:${own.plain ? "contain" : `cover${own.keep === "top" ? ";object-position:50% 0" : ""}${pale && !own.dark ? ";filter:brightness(.62)" : ""}`}">`;
        else if (ours !== null) under = ours && `<i style="position:absolute;inset:0;z-index:-1;display:flex;align-items:center;justify-content:${ours.startsWith("<b") && !parent?.centred ? "flex-start" : "center"};font-style:normal;color:#8b93a1">${ours}</i>`;
        else if (m?.kind === "logo") { css.push("align-items:center", "justify-content:center"); const wide = m.shape === "wide", name = look.ko ? asWords(held(look.slots, m.shows)) ?? m.shows : m.shows[0].toUpperCase() + m.shows.slice(1), em = [...name].reduce((w, c) => w + (c > "\u1100" ? 0.95 : 0.66), 0); under = wide ? `<b style="font:700 ${r1(Math.min(12, n.h * 0.6, n.w > 0 ? n.w / em : 12))}px/1 ${look.face.replace(/"/g, "'")};color:#8b93a1;white-space:nowrap">${esc(name)}</b>` : ""; }
      }
      const kids = kidsOf.map((k) => walk(k === plate ? { ...k, plate: true } : k, n, false, turn)); if (n.apart) /* it stands between two of them, and takes the gap that this adds back */ kids.splice(n.apart, 0, `<i style="flex:1${n.gap ? `;margin-${row ? "left" : "top"}:-${n.gap}px` : ""}"></i>`); if (n.apart && !row) css.push(n.h ? `height:${n.h}px` : "height:100%");
      // The room of a row was measured to the pixel; words in another cut of the face are a hair wider, and would end in dots.
      if (row && !n.apart && kidsOf.some((k) => k.kind === "text")) { const hair = (side, by) => `<i style="flex:none;margin-${side}:${r1(-by - (n.gap ?? 0))}px"></i>`; if (n.centred) kids.unshift(hair("right", 1)); kids.push(hair("left", n.centred ? 1 : 2)); }
      kids.push(...lying.map((k) => walk(k, n, false, turn)));
      return `<div style="${styled()}">${under}${kids.join("")}</div>`;
    })();
    return !n.n || again ? once : once + Array.from({ length: n.n - 1 }, (_, k) => walk(n, parent, true, turn + k + 1)).join("");
  })(root, null, false);
  return { html, width: root.w + 2 * around, height: root.h + 2 * around, without };
}
