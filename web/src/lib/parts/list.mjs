/**
 * The list a part is written as in DESIGN.md, read and written again. Pure text: nothing is opened here.
 *
 *   fromLines  a nested list → a tree of rows and columns
 *   linesOf    that tree     → the same list, to the letter
 *
 * What an icon or a picture is stands in round brackets, in words that both sides use; any other is not understood:
 *
 *   icon (search, regular)   icon (own shape)   app icon (mail, fill, brand on canvas)   logo (wordmark)
 *   picture (photo: food from above, square, by users)
 *
 * What lies over the rest, or under it, stands after what is in the row or the column, with its place in the box that holds them:
 * "laid over at top 8px right 12px", "laid under at middle left 0px", "laid over in the middle".
 *
 * What is small beside words that turn over stands in the middle of their height, or "at the first line".
 *
 * A text has the look of most of its letters. Words of another weight or colour stand beside it: "first words 700" when they
 * begin it, "last words discount" when they end it, "some words muted" when they stand somewhere in it.
 */
const r1 = (n) => Math.round(n * 10) / 10;
export const px = (v) => `${r1(v)}px`;

/** Lucide's drawings with a stroke of 1, 1.5, 2 and 2.5, and with the closed shapes filled. */
export const WEIGHTS = ["thin", "light", "regular", "bold", "fill"], LOGOS = ["wordmark", "symbol", "combined"], SHAPES = ["square", "wide", "tall", "round"], KINDS = ["photo", "film", "drawing", "logo"], MAKERS = ["users", "the company", "the press", "advertisers"];

/** Words that are said in turn stand in one pair of quotation marks, parted by " | "; an upright line or a backslash that belongs to the words has a backslash before it. */
export const inOne = (words) => words.map((w) => w.replace(/[\\|]/g, "\\$&")).join(" | "), oneByOne = (said) => (said.match(/\\[\\|]| \| |[^]/g) ?? []).reduce((words, v) => { if (v === " | ") words.push(""); else words[words.length - 1] += v.length === 2 ? v[1] : v; return words; }, [""]);

/** Every icon and picture of a part in reading order; what repeats stands once. */
export function marksOf(tree) { const out = []; if (tree) (function walk(n) { if (n.kind === "icon" || n.kind === "picture") out.push(n); n.children?.forEach(walk); n.over?.forEach(walk); })(tree); return out; }

/** The bracket of a line, and back. */
export function sayMark(m, color = (v) => v) { return m.own ? ["icon", "own shape"] : m.icon ? ["icon", `${m.icon}, ${m.weight}`] : m.app ? ["app icon", `${m.app}, ${m.weight}, ${color(m.ink)} on ${color(m.ground)}`] : m.logo ? ["logo", m.logo] : ["picture", `${m.kind}: ${m.shows}, ${m.shape}, ${m.by}`]; }
const NAME = "[a-z0-9]+(?:-[a-z0-9]+)*", W = WEIGHTS.join("|");
export function readMark(kind, what) {
  let m; if (kind === "logo") return LOGOS.includes(what) ? { logo: what } : null;
  if (kind === "icon") return what === "own shape" ? { own: true } : (m = new RegExp(`^(${NAME}), (${W})$`).exec(what)) ? { icon: m[1], weight: m[2] } : null;
  if (kind === "app icon") return (m = new RegExp(`^(${NAME}), (${W}), (.+) on (.+)$`).exec(what)) ? { app: m[1], weight: m[2], ink: m[3], ground: m[4] } : null;
  return (m = new RegExp(`^(${KINDS.join("|")}): ([^,]+), (${SHAPES.join("|")}), (by (?:${MAKERS.join("|")})|product shot on #[0-9a-f]{6})$`).exec(what)) ? { kind: m[1], shows: m[2], shape: m[3], by: m[4] } : null;
}

/** The place of what is laid over or under: { under?, top | bottom, left | right }, each way the middle when neither is there. */
export function sayLaid(at) { const way = (...sides) => { const side = sides.find((s) => at[s] !== undefined); return side ? `${side} ${px(at[side])}` : "middle"; }, down = way("top", "bottom"), across = way("left", "right"); return `laid ${at.under ? "under" : "over"} ${down === "middle" && across === "middle" ? "in the middle" : `at ${down} ${across}`}`; }
const LAID = /^laid (over|under) (?:in the middle|at (?:(top|bottom) (-?[\d.]+)px|middle) (?:(left|right) (-?[\d.]+)px|middle))$/;
const readLaid = (field) => { const m = LAID.exec(field); return m && { ...(m[1] === "under" ? { under: true } : {}), ...(m[2] ? { [m[2]]: +m[3] } : {}), ...(m[4] ? { [m[4]]: +m[5] } : {}) }; };

/** A text has a name or its words, a picture and a sign say what they are, an icon may; a row, a box and a rule have neither. */
const isNamed = (kind, what, say) => (kind === "text" ? Boolean(what || say) : say === undefined && (["picture", "app icon", "logo"].includes(kind) ? Boolean(what) : what === undefined || (kind === "icon" && what !== "")));

const SIZE = /^(full|[\d.]+px) × ([\d.]+)px$/;
/** Back from the file. What it does not understand it says, so that nothing is drawn by luck. */
export function fromLines(lines) {
  const stack = [], strange = []; let root = null;
  for (const raw of lines) {
    const m = /^(\s*)- (?:(\d+) × )?(part|box|row|column|text|rule|icon|app icon|logo|picture)(?: \(((?:[^()]|\([^()]*\))*)\)| "([^"]*)")?: (.*)$/.exec(raw), depth = m && m[1].length / 2; if (!m || !m[6].trim() || !isNamed(m[3], m[4], m[5]) || (depth ? !stack[depth - 1] : root)) { strange.push(raw); continue; }
    const [, , many, kind, what, say, rest] = m, n = { kind: kind === "part" ? "box" : kind, ...(many ? { n: +many } : {}), children: [] }; if (kind === "text") Object.assign(n, say !== undefined ? { say } : { slot: what }); if (kind === "picture") n.of = what?.split(":")[0]; if (["app icon", "logo"].includes(kind) || (what && (kind === "icon" || (kind === "picture" && what.includes(":"))))) { n.mark = readMark(kind, what ?? ""); if (!n.mark) strange.push(`(${what})  in  ${raw.trim()}`); if (kind !== "picture") n.kind = "icon"; }
    // A comma or a dot inside a shadow stays with it: fields are parted by " · " only.
    for (const field of rest.split(" · ")) {
      let v; if (field === "plain") continue; if ((v = readLaid(field))) { n.laid = v; continue; } if ((v = SIZE.exec(field))) Object.assign(n, { w: v[1] === "full" ? "full" : parseFloat(v[1]), h: +v[2] }); else if (field === "full") n.w = "full"; else if ((v = /^pad ((?:top|bottom|left).+)$/.exec(field))) { const s = Object.fromEntries([...v[1].matchAll(/(top|bottom|left) ([\d.]+px)/g)].map((m) => [m[1], m[2]])); n.pad = `${s.top ?? 0} 0 ${s.bottom ?? 0} ${s.left ?? 0}`; } else if ((v = /^pad (.+)$/.exec(field))) n.pad = v[1]; else if (field === "content in the middle") n.centred = true; else if ((v = /^grid (\d+) × (\d+)$/.exec(field))) n.grid = [+v[1], +v[2]]; else if ((v = /^ruled (.+)$/.exec(field))) n.ruled = v[1]; else if ((v = /^set in (-?[\d.]+)px(?: (-?[\d.]+)px)?$/.exec(field))) n.inset = [+v[1], v[2] === undefined ? undefined : +v[2]]; else if ((v = /^gap ([\d.]+)px$/.exec(field))) n.gap = +v[1]; else if (field === "row") n.flow = "row"; else if (field === "runs past the edge") n.past = true;
      else if ((v = /^pushed apart(?: after (\d+))?$/.exec(field))) n.apart = +(v[1] ?? 1); else if ((v = /^fill (.+?)( \(changes with the content\))?$/.exec(field))) { n.fill = v[1]; if (v[2]) n.varies = true; } else if ((v = /^line (.+)$/.exec(field))) n.line = v[1]; else if ((v = /^corner (.+)$/.exec(field))) n.corner = v[1]; else if ((v = /^shadow (.+)$/.exec(field))) n.shadow = v[1]; else if ((v = /^ground (.+)$/.exec(field))) n.ground = v[1];
      else if (["centre", "right", "top", "bottom", "at the first line"].includes(field)) n.stands = field; else if ((v = /^(-?[\d.]+)px after the one before$/.exec(field))) n.before = +v[1]; else if ((v = /^(\d+) lines$/.exec(field))) n.rows = +v[1]; else if ((v = /^opacity ([\d.]+)$/.exec(field))) n.opacity = +v[1]; else if ((v = /^turned (-?\d+)°$/.exec(field))) n.turned = +v[1]; else if (kind === "text" && (v = /^(first|last|some) words (.+)$/.exec(field))) { if (v[1] === "some") (n.some ??= []).push(v[2]); else n[v[1]] = v[2]; } else if (["underline", "line-through"].includes(field)) n.deco = field;
      else if (kind === "text" && !n.type) n.type = field; else if (["text", "rule", "icon", "logo"].includes(kind) && !n.ink) n.ink = field; else strange.push(`${field}  in  ${raw.trim()}`);
    }
    if ((kind === "text" && !n.type) || /* nothing stands before the part itself */ (!depth && n.before !== undefined)) strange.push(raw); stack.length = depth; if (depth) stack[depth - 1].children.push(n); else root = n; stack[depth] = n;
  }
  return { root, strange };
}

/** A tree that was read from a file, written again. The same words must come out, or the file says something nobody reads. */
export function linesOf(root) {
  const out = [], size = (v) => (typeof v === "number" ? px(v) : v);
  (function walk(n, depth) {
    const many = n.n ? `${n.n} × ` : "", m = n.mark, [head, what] = m ? sayMark({ ...m, ...(m.icon && { weight: m.weight }) }) : [n.kind], wh = n.w === undefined ? null : `${size(n.w)}${n.h === undefined ? "" : ` × ${px(n.h)}`}`, ragged = / 0 /.test(` ${n.pad} `) && n.pad.split(" ");
    const name = n.kind === "text" ? `text ${n.say === undefined ? `(${n.slot})` : `"${n.say}"`}` : m ? `${head} (${what})` : n.kind === "picture" ? `picture (${n.of})` : n.kind === "box" && !depth ? "part" : n.kind;
    const place = n.laid ? [sayLaid(n.laid)] : [n.stands, n.inset && `set in ${n.inset.filter((v) => v !== undefined).map(px).join(" ")}`, n.before !== undefined && `${px(n.before)} after the one before`], flow = [n.pad && (ragged ? `pad ${[["top", ragged[0]], ["bottom", ragged[2]], ["left", ragged[3]]].filter(([, v]) => v !== "0").map((v) => v.join(" ")).join(" ")}` : `pad ${n.pad}`), n.centred && "content in the middle", n.grid && `grid ${n.grid[0]} × ${n.grid[1]}`, n.ruled && `ruled ${n.ruled}`, n.gap && `gap ${px(n.gap)}`, n.apart && (n.apart === 1 && n.children.filter((k) => !k.laid).length === 2 ? "pushed apart" : `pushed apart after ${n.apart}`), n.flow === "row" && "row", n.past && "runs past the edge"];
    const props = n.kind === "text" ? [n.type, n.ink, n.first && `first words ${n.first}`, n.last && `last words ${n.last}`, ...(n.some ?? []).map((v) => `some words ${v}`), n.rows && `${n.rows} lines`, n.w, n.deco, n.opacity && `opacity ${n.opacity}`] : n.kind === "rule" || n.kind === "icon" ? [wh, n.ink, m?.app && n.corner && `corner ${n.corner}`, n.turned && `turned ${n.turned}°`] : n.kind === "picture" ? [wh, n.corner && `corner ${n.corner}`, n.ground && `ground ${n.ground}`, ...flow] : [wh, ...flow, n.fill && `fill ${n.fill}${n.varies ? " (changes with the content)" : ""}`, n.line && `line ${n.line}`, n.corner && `corner ${n.corner}`, n.shadow && `shadow ${n.shadow}`, n.opacity && `opacity ${n.opacity}`, n.turned && `turned ${n.turned}°`];
    out.push(`${"  ".repeat(depth)}- ${many}${name}: ${[...props, ...place].filter(Boolean).join(" · ") || "plain"}`); for (const k of n.children) walk(k, depth + 1);
  })(root, 0);
  return out;
}
