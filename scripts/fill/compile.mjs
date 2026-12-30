/**
 * From a reading (pointers and names) and the look it was made from to what the file will say. Values are copied, never typed:
 * a pointer that does not exist, a name used twice, a word of the day or a reading of another sweep is refused.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fromLines, insideOf, textsOf, toLines } from "./inside.mjs";
import { screensOf, slotsOf } from "./look.mjs";

export const ROLES = ["surface", "text", "line", "accent", "status"];
const NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
/** The column most blocks keep: the widest of those that come up often; none when only one block stands so. */
const columnOf = (d) => { const often = d.layout.centred.filter((v) => v.n >= 3 && v.n >= d.layout.centred[0].n / 2).sort((a, b) => b.px - a.px)[0]; return often ? { column: often.px, side: Math.round((d.page.width - often.px) / 2) } : {}; };
const both = (v) => (typeof v === "string" ? { en: v } : v);

/** published: { colors: { name: value }, typography: { name: { fontSize, fontWeight, lineHeight } } }, the names the file has already. */
export function compile(home, published = {}) {
  const look = JSON.parse(readFileSync(join(home, "read", "look.json"), "utf8")), file = join(home, "reading.json"), reading = JSON.parse(readFileSync(existsSync(file) ? file : join(home, "ask", "read.json"), "utf8")), { plan, screens } = screensOf(home), wrong = [];
  for (const s of screens) if (look.sweeps[s.id] !== s.hash) wrong.push(`${s.id} was swept again after it was read; make the look and the reading again`);
  const find = (list, at, key = "at") => { const hit = list.find((v) => v[key] === at); if (!hit) wrong.push(`${at} is not in look.md`); return hit; }, once = (list, what) => { const seen = new Set(); for (const { name } of list) { if (!NAME.test(name ?? "")) wrong.push(`${what} "${name}" is not a name in small letters`); if (seen.has(name)) wrong.push(`${what} ${name} is given twice`); seen.add(name); } };
  // Beside the numbered ones a judge may point at any part ("home/4") and any colour that was read ("home:#2196f3").
  const partAt = (at) => { const m = /^([a-z0-9-]+)\/(\d+)$/.exec(at); if (!m) return find(look.parts, at, "p"); const s = screens.find((x) => x.id === m[1]), p = s?.d.parts.find((x) => x.id === +m[2]); if (!p) { wrong.push(`${at} is not a part`); return null; } return { screen: s.id, id: p.id, n: p.n, w: p.w, h: p.h, stands: p.stands, inside: insideOf(p) }; };
  const colourAt = (at) => { const m = /^([a-z0-9-]+):(#[0-9a-f]{6}|rgba?\(.*\))$/.exec(at); if (!m) return find(look.colours, at); const s = screens.find((x) => x.id === m[1]), hit = s && (s.d.surfaces.some((f) => [f.fill, f.on].includes(m[2]) || f.line?.includes(m[2])) || s.d.texts.some((t) => Object.keys(t.inks).some((k) => k.startsWith(`${m[2]} on`)))); if (!hit) { wrong.push(`${at} was not read there`); return null; } return look.colours.find((c) => c.value === m[2]) ?? { value: m[2], area: 0, letters: 0, on: [s.id] }; };
  const stepAt = (at) => { const m = /^([a-z0-9-]+):([\d.]+)\/(\d+)\/([\d.]+)$/.exec(at); if (!m) return find(look.steps, at); const s = screens.find((x) => x.id === m[1]), t = s?.d.texts.find((x) => x.size === +m[2] && x.weight === +m[3] && x.line === +m[4]); if (!t) { wrong.push(`${at} was not read there`); return null; } return { ...t, share: 0, on: [s.id] }; };
  once(reading.colors, "colour"); once(reading.type, "type step"); once(reading.parts, "part");
  const colors = reading.colors.map((c) => { const hit = colourAt(c.at); if (hit) { const had = published.colors ?? {}, called = Object.keys(had).filter((k) => String(had[k]).toLowerCase() === hit.value); if (called.length && !called.includes(c.name)) wrong.push(`${hit.value} is already called ${called.join(" and ")}, not ${c.name}`); if (had[c.name] && !called.includes(c.name)) wrong.push(`${c.name} is already ${had[c.name]}, not ${hit.value}`); } if (!ROLES.includes(c.role)) wrong.push(`${c.name}: ${c.role} is not a role`); return hit && { name: c.name, value: hit.value, role: c.role, use: both(c.use), area: hit.area, letters: hit.letters, screens: hit.on, css: hit.name }; }).filter(Boolean);
  const type = reading.type.map((t) => { const hit = stepAt(t.at); if (hit) { const had = published.typography ?? {}, fits = (v) => Math.abs(parseFloat(v.fontSize) - hit.size) < 0.06 && +v.fontWeight === hit.weight && Math.abs(parseFloat(v.lineHeight) - hit.line) < 0.06, called = Object.keys(had).filter((k) => fits(had[k])); if (had[t.name] && !fits(had[t.name])) wrong.push(`${t.name} is already ${had[t.name].fontSize}/${had[t.name].fontWeight}, not ${hit.size}/${hit.weight}`); if (called.length && !called.includes(t.name) && !t.beside) wrong.push(`${hit.size}/${hit.weight}/${hit.line} is already called ${called.join(" and ")}, not ${t.name}`); } return hit && { name: t.name, family: hit.family, size: hit.size, weight: hit.weight, line: hit.line, track: hit.track, use: both(t.use), share: hit.share, screens: hit.on }; }).filter(Boolean);
  const same = (a, b) => a.size === b.size && a.weight === b.weight && a.track === b.track && a.family === b.family;
  const names = { color: (v) => colors.find((c) => c.value === v)?.name, type: (t) => { const hit = type.find((s) => same(s, t) && s.line === t.line); if (hit) return hit.name; const near = type.find((s) => same(s, t)); return near && t.line !== "normal" ? `${near.name} line ${t.line}px` : undefined; } };
  const parts = reading.parts.map((p) => {
    const hit = partAt(p.at); if (!hit) return null; const slots = slotsOf(hit.inside);
    const local = {}; for (const [n, given] of Object.entries(p.words ?? {})) { const { en: word, ko } = both(given); if (ko) local[word] = ko; const slot = slots[+n - 1]; if (!slot) { wrong.push(`${p.name}: there is no open place ${n}`); continue; } if (/[()"·|]/.test(word) || word.length > 28) wrong.push(`${p.name}: "${word}" is not a short name for a place`); if (slot.words.includes(word)) wrong.push(`${p.name}: "${word}" is a word of the day`); slot.slot = word; }
    // Words of the interface the script took for content: named by their place, copied from the page.
    for (const n of p.say ?? []) { const slot = slots[n - 1]; if (!slot) { wrong.push(`${p.name}: there is no open place ${n}`); continue; } slot.say = (slot.many ?? [slot.words.trim()]).slice(0, 12).join(" | "); delete slot.slot; }
    // And the other way: what someone typed or chose is not a word of the interface.
    for (const [said, given] of Object.entries(p.open ?? {})) { const { en: word, ko } = both(given); if (ko) local[word] = ko; const t = textsOf(hit.inside).find((x) => x.say === said); if (!t) wrong.push(`${p.name}: "${said}" does not stand there`); else { delete t.say; t.slot = word; } }
    for (const v of p.changes ?? []) { let n = 0; (function all(x) { if (x.fill === v) { x.varies = "fill"; n++; } x.children?.forEach(all); x.over?.forEach(all); })(hit.inside); if (!n) wrong.push(`${p.name}: nothing is filled with ${v}`); }
    const lines = toLines(hit.inside, names), back = fromLines(lines); if (back.strange.length) wrong.push(`${p.name}: the list does not read back (${back.strange[0]})`);
    return { name: p.name, title: both(p.title), use: both(p.use), type: p.type, screen: hit.screen, crop: `sweep/${hit.screen}/parts/${hit.id}.png`, on: screens.find((s) => s.id === hit.screen).d.parts.find((x) => x.id === hit.id).on, w: hit.w, h: hit.h, times: hit.n, stands: hit.stands, slots: local, lines };
  }).filter(Boolean);
  const layout = screens.map(({ id, url, viewport, d }) => ({ screen: id, url, width: d.page.width, tall: d.page.tall ?? d.page.height, ...columnOf(d), between: d.layout.between.filter((v) => v.px > 0 && v.n > 1).map((v) => v.px).slice(0, 2), pictures: d.pictures.share, viewport }));
  return { wrong, plan, id: plan.id, read: screens[0].d.read.slice(0, 10), look: { line: both(reading.look.line), paragraph: both(reading.look.paragraph), points: reading.look.points.map(both) }, colors, type, layout, states: statesOf(screens, reading.states, (v) => names.color(v) ?? v), parts, pictures: (reading.pictures ?? []).map((p) => ({ ...p, note: both(p.note) })) };
}

const hexOf = (v) => v.replace(/rgb\((\d+), (\d+), (\d+)\)/g, (_, r, g, b) => "#" + [r, g, b].map((n) => (+n).toString(16).padStart(2, "0")).join(""));
const PLACE = { "background-color": "fill", "background-image": "fill", color: "letters", "box-shadow": "shadow", "border-top-color": "line", "border-bottom-color": "line", opacity: "opacity", transform: "transform", "text-decoration-line": "underline", filter: "filter" };
/** A state in words: what changes to what, each once. The browser's own focus ring is said to be the browser's. */
export function stateWords(list, name = (v) => v) {
  const say = new Map(); for (const d of list) { if (/^outline/.test(d.what)) { if (d.what === "outline-style") say.set("ring", d.to === "auto" ? "the browser's own ring" : `ring ${["outline-width", "outline-style", "outline-color"].map((k) => list.find((x) => x.on === d.on && x.what === k)?.to).filter(Boolean).map(hexOf).join(" ")}`); continue; } const what = PLACE[d.what]; if (!what) continue; const on = d.on.startsWith("around") ? "line of its box" : ["before", "after"].includes(d.on) ? `${what === "fill" ? "a layer over it" : what}` : what; say.set(on, `${on} ${name(hexOf(d.to))}`); }
  return [...say.values()].join(", ") || "no change";
}
/** chosen: { button: [screen, …], field: [screen, …] }: a row of today's content may be the largest filled thing of a page. A field that is pressed has the focus, so only that is said. */
const statesOf = (screens, chosen, name) => screens.flatMap(({ id, viewport, d }) => ["button", "field"].filter((k) => d.states?.[k] && chosen?.[k]?.includes(id)).map((k) => { const s = d.states[k]; return { screen: id, viewport, kind: k, words: s.words, w: Math.round(s.w), h: Math.round(s.h), ...Object.fromEntries(["hover", "pressed", "focus"].filter((x) => s[x] && !(k === "field" && x === "pressed")).map((x) => [x, stateWords(s[x], name)])) }; }));

/** How the drawing finds colours and steps: in the file's own tokens; a step may stand with another line height. */
export const looksUp = ({ colors, type }) => {
  const literal = (t) => { const m = /^([\d.]+)px\/(\d+)(?: line ([\d.]+)px)?(?: track (-?[\d.]+)px)?$/.exec(t); return m && { size: +m[1], weight: +m[2], line: m[3] && +m[3], track: m[4] && +m[4], family: "Pretendard, sans-serif" }; };
  const face = (f) => `${f.split(", ").map((x) => (/^(?:sans-serif|serif|monospace|system-ui|-apple-system)$/.test(x) ? x : `'${x}'`)).join(",")},Pretendard,sans-serif`;
  return { color: (v) => colors.find((c) => c.name === v)?.value, literal, type: (t) => { const m = /^([a-z][a-z0-9-]*)(?: line ([\d.]+)px)?$/.exec(t), hit = m && type.find((s) => s.name === m[1]); return hit && { ...hit, line: m[2] ? +m[2] : hit.line === "normal" ? undefined : hit.line, family: face(hit.family) }; } };
};
