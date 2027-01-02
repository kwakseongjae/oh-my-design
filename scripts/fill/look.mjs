#!/usr/bin/env node
/**
 * One brand's sweeps in at most 8 KB of text and a few pictures, for one reader who names things.
 *
 *   node scripts/fill/look.mjs <folder with plan.sweep.json>
 *
 * Writes <folder>/read/: look.md, view-<screen>.jpg, parts-<n>.jpg (the parts, numbered as in look.md),
 * marks-<n>.jpg (their icons and pictures, enlarged: p7.2 is mark 2 of part 7), look.json (what each
 * pointer stands for) and the hash of every sweep it was made from: compile refuses a reading of another sweep.
 */
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launchBrowser } from "../../web/scripts/lib/open-browser.mjs";
import { marksOf } from "../../web/src/lib/parts/list.mjs";
import { insideOf } from "./inside.mjs";
import { sheet } from "./shots.mjs";
import { drawMarks } from "./marks.mjs";
import { WEB } from "./page-model.mjs";
import { sourceOf, wordless } from "./write.mjs";

const MOST = 8192, MANY = 34, OWN = 12, round = (n) => Math.round(n * 10) / 10, pct = (n) => (n >= 0.0995 ? `${Math.round(n * 100)}%` : `${round(n * 100)}%`), fold = (map, key, make) => map.get(key) ?? map.set(key, make()).get(key);
export const hashOf = (file) => createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 16);

export function screensOf(home) {
  const plan = JSON.parse(readFileSync(join(home, "plan.sweep.json"), "utf8"));
  const screens = plan.surfaces.map((s) => {
    const tried = join(home, "sweep", s.id, "tried.json"), then = existsSync(tried) ? JSON.parse(readFileSync(tried, "utf8")) : null; if (then?.refused) throw new Error(`${s.id} refused when it was asked again on ${then.read.slice(0, 10)}: ${then.refused}. What was read before is kept beside ${tried}; whether it may still be used is for a person to say, who then takes that file away`);
    const file = join(home, "sweep", s.id, "sweep.json"), d = JSON.parse(readFileSync(file, "utf8")); if (d.refused || d.failed) throw new Error(`${s.id} was not read, take it out of the plan or read it again: ${d.refused ?? d.failed}`);
    // A sweep stands for the page its plan asked for, and for no other that had its name before. One that does not say what it was asked for is not believed: the plan of today is no evidence of it.
    const { viewport } = d, differs = [!d.kind && "its sweep does not say what kind of page it is", d.asked !== s.url && `its sweep asked for ${d.asked}`, d.press !== s.press && `its sweep pressed ${d.press ? `"${d.press}"` : "nothing"}`, d.kind && viewport !== (s.viewport ?? "phone") && `its sweep is of a ${viewport} page`, d.kind && d.kind !== (s.kind ?? "product") && `its sweep is of a ${d.kind} page`].filter(Boolean);
    return { ...s, viewport, kind: s.kind ?? "product", final: d.url, d, hash: hashOf(file), again: then && `${s.id} was asked again on ${then.read.slice(0, 10)}, and that failed: ${then.failed}`, problem: differs.length ? `${s.id}: ${differs.join(", ")}; sweep it again` : null };
  });
  return { plan, screens };
}
/** What a page was when it was looked at: a reading holds for these addresses, as the browser showed them in the end, and no others. */
export const pagesOf = (screens) => Object.fromEntries(screens.map((s) => [s.id, { asked: s.url, url: s.final, viewport: s.viewport, kind: s.kind, ...(s.press ? { press: s.press } : {}) }]));

const weightIn = (w) => ({ normal: 400, bold: 700 })[w] ?? (/^\d+(?:\.\d+)?$/.test(w) && +w >= 1 && +w <= 1000 ? +w : null);
/** Every face that a text of a page asks for, in the steps and in the parts. */
const askedOn = ({ texts = [], parts = [] }) => { const all = new Set(), add = (stack) => stack?.split(",").forEach((f) => all.add(f.trim().toLowerCase())); for (const x of texts) add(x.family); for (const p of parts) (function walk(n) { add(n?.text?.family); n?.children?.forEach(walk); })(p.tree); return all; };
/**
 * The faces a page had loaded: { family, weight, files, sure }. A sweep from before 3 January 2027 has name and weight in one string.
 * "Face 400" and "Face 1451 400" are one thing each: 1451 is no weight. "Face 95 900" is Face from 95 to 900, or a face called
 * "Face 95": it is the one that the texts of the page ask for, and where they ask for both or for neither, neither is sure.
 */
export function loadedFaces(d) {
  if (d.faces) return d.faces.map((f) => ({ ...f, sure: true })); const asked = askedOn(d);
  return (d.loaded ?? []).flatMap((said) => {
    const words = said.split(" "), of = (n) => ({ family: words.slice(0, -n).join(" "), weight: words.slice(-n).join(" "), files: [] }), [from, to] = words.slice(-2).map(weightIn); if (words.length < 2 || !to) return []; if (words.length < 3 || !from || from >= to) return [{ ...of(1), sure: true }];
    const ways = [of(1), of(2)], meant = ways.filter((f) => asked.has(f.family.toLowerCase())); return meant.length === 1 ? [{ ...meant[0], sure: true }] : ways.map((f) => ({ ...f, sure: false }));
  });
}

/** Pages of the product itself. One that documents its system gives parts, and nothing else. */
export const lived = (screens) => screens.filter((s) => s.kind !== "design-system");

/** Colours over all screens: what is seen of a fill as a share of the page, letters as a share of the letters. */
function coloursOf(screens) {
  const map = new Map(), of = (v) => fold(map, v, () => ({ value: v, area: 0, letters: 0, lines: 0, where: new Map(), at: new Set() }));
  const say = (c, where, n) => c.where.set(where, (c.where.get(where) ?? 0) + n);
  for (const { id, d } of screens) {
    const letters = d.texts.reduce((n, t) => n + t.chars, 0), k = 1 / screens.length;
    /* a colour the page declares and other things hide all over is no ground one sees */ if (d.page.bare !== 0) { const c = of(d.page.ground); c.area += (d.page.bare ?? 0) * k; c.at.add(id); say(c, "page", d.page.bare ?? 0); }
    for (const s of d.surfaces) { if (s.on === "picture" && /rgba/.test(s.fill ?? "")) continue; // a veil over a picture
      if (s.fill) { const c = of(s.fill); c.area += s.share * k; c.at.add(id); say(c, `fill ${Object.keys(s.tags)[0]}${s.near[0] ? ` "${s.near[0].slice(0, 12)}"` : ""}`, s.share + 0.0001 * s.n); } if (s.line) for (const v of new Set(s.line.match(/#[0-9a-f]{6}|rgba?\([^)]*\)/g) ?? [])) { const c = of(v); c.lines += s.n; c.at.add(id); say(c, `line ${Object.keys(s.tags)[0]}`, 0.0002 * s.n); } }
    for (const t of d.texts) for (const [ink, n] of Object.entries(t.inks)) { const [color] = ink.split(" on "); if (color === "null" || /gradient/.test(color)) continue; const c = of(color); c.letters += (n / letters) * k; c.at.add(id); say(c, `${t.size}/${t.weight} "${t.sample.slice(0, 10)}"`, (n / letters) * 0.3); }
  }
  return [...map.values()].map((c) => ({ ...c, score: c.area + c.letters * 0.8 + c.lines * 0.002, where: [...c.where].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([w]) => w), on: [...c.at] })).sort((a, b) => b.score - a.score);
}
/** Type steps over all screens: family, size, weight, line height and tracking together, by letters. */
function stepsOf(screens) {
  const map = new Map();
  for (const { id, d } of screens) { const letters = d.texts.reduce((n, t) => n + t.chars, 0); for (const t of d.texts) { const v = fold(map, [t.family, t.size, t.weight, t.line, t.track].join("|"), () => ({ family: t.family, size: t.size, weight: t.weight, line: t.line, track: t.track, share: 0, n: 0, tags: new Set(), ink: Object.keys(t.inks)[0].split(" on ")[0], sample: t.sample, at: new Set() })); v.share += t.chars / letters / screens.length; v.n += t.n; for (const g of Object.keys(t.tags).slice(0, 2)) v.tags.add(g); v.at.add(id); } }
  return [...map.values()].map((v) => ({ ...v, tags: [...v.tags], on: [...v.at] })).sort((a, b) => b.share - a.share);
}

const HOLDS = ["panel", "header", "search", "footer", "navigation", "tabs", "hero", "dialog", "stays in place"], RANK = ["header", "search", "navigation", "tabs", "hero", "panel", "card", "field", "button", "row", "tile", "shortcut", "stays in place", "chip or tab", "icon button", "footer", "item", "dialog"];
/** The parts a reader is asked about: none that only stands inside another, none that is plain words, one of each dress. Those the plan names on a page of documentation come first, and `named` says how many they are. */
function partsOf(screens) {
  const unread = [], insides = new Map(), kept = [], asked = new Set(screens.flatMap((s) => s.parts ?? []));
  for (const { id, d } of screens) {
    const holds = (q, p) => q !== p && !q.fixed === !p.fixed && q.w * q.h > p.w * p.h * 1.02 && p.x >= q.x - 2 && p.y >= q.y - 2 && p.x + p.w <= q.x + q.w + 2 && p.y + p.h <= q.y + q.h + 2;
    for (const p of d.parts) insides.set(p, readable(p, (why) => unread.push(`${id}/${p.id}, ${p.kind}, ${Math.round(p.w)} × ${Math.round(p.h)}px: ${why}`)));
    for (const p of d.parts) {
      const inside = insides.get(p); if (!inside) continue; const painted = inside.fill || inside.line || inside.shadow || inside.gradient, small = ["chip or tab", "item", "shortcut", "icon button"].includes(p.kind);
      if ((!inside.children?.length && p.kind !== "tile") || !JSON.stringify(inside).match(/"kind":"(?:text|icon|picture)"/) || (small && !painted && p.kind !== "shortcut")) continue;
      if (["icon button", "chip or tab", "tile", "panel", "navigation", "search", "tabs", "field"].includes(p.kind) && d.parts.some((q) => /* one nobody could read shows nothing of what it holds */ insides.get(q) && HOLDS.includes(q.kind) && q.h < 800 && holds(q, p))) continue;
      const dress = ["button", "field", "chip or tab", "row", "icon button"].includes(p.kind) ? [p.kind === "field", inside.fill, inside.line, inside.corner, Math.round(p.h / 3)].join("|") : null, twin = dress && kept.find((k) => k.dress === dress); if (twin) { twin.also.push(`${id}/${p.id}`); twin.n += p.n; continue; }
      kept.push({ at: `${id}/${p.id}`, screen: id, id: p.id, kind: p.kind, n: p.n, w: p.w, h: p.h, dress, also: [], inside, stands: p.stands });
    }
  }
  const room = { header: 3, search: 2, navigation: 2, tabs: 2, hero: 2, panel: 9, card: 6, field: 2, button: 5, row: 2, tile: 1, shortcut: 1, "stays in place": 3, "chip or tab": 3, "icon button": 2, footer: 2 }, had = {};
  const rank = (p) => (asked.has(p.kind) ? -1 : RANK.includes(p.kind) ? RANK.indexOf(p.kind) : RANK.length);
  const list = kept.sort((a, b) => rank(a) - rank(b) || b.n * b.w * b.h - a.n * a.w * a.h).filter((p) => (had[p.kind] = (had[p.kind] ?? 0) + 1) <= (room[p.kind] ?? 2)), named = list.filter((p) => asked.has(p.kind)).length; if (!named) return { list, named, unread };
  // Beside the named ones there are few places: the first of each kind has one before the second of any.
  const own = list.slice(named), nth = new Map(own.map((p, i) => [p, own.slice(0, i).filter((q) => q.kind === p.kind).length])), stay = new Set([...own].sort((a, b) => nth.get(a) - nth.get(b)).slice(0, Math.max(MANY - named, OWN))); return { list: [...list.slice(0, named), ...own.filter((p) => stay.has(p))], named, unread };
}
/** The inside of a part, or null where this reader cannot make it out: then the others are read all the same, and that one is told. */
function readable(part, tell = () => {}) { try { return insideOf(part); } catch (error) { tell(error.message); return null; } }
/** What tells a part from its neighbours when the page is read again. The words and marks of a reading are numbered: another count of them is another part. */
export const partWas = (p) => { const inside = readable(p); return inside && { kind: p.kind, w: p.w, h: p.h, y: p.y, fill: p.tree.fill, line: p.tree.line, open: slotsOf(inside).length, marks: marksOf(inside).length }; };
const texts = (n) => [...(n.kind === "text" ? [n] : []), ...(n.children ?? []).flatMap(texts), ...(n.over ?? []).flatMap(texts)];
export const slotsOf = (inside) => texts(inside).filter((t) => t.slot && !["price", "rate", "number", "date", "length", "address"].includes(t.slot));

export function lookOf(screens) {
  const seen = lived(screens), colours = coloursOf(seen).slice(0, 26).map((c, i) => ({ ...c, at: `c${i + 1}` })), steps = stepsOf(seen).filter((s) => s.share > 0.002).slice(0, 24).map((s, i) => ({ ...s, at: `t${i + 1}` })), { list, named, unread } = partsOf(screens), /* however many are named, the product's own have some places */ least = named && named + OWN, parts = list.slice(0, Math.max(MANY, least)).map((p, i) => ({ p: `p${i + 1}`, ...p }));
  const names = new Map(); for (const { d } of screens) for (const [k, v] of Object.entries(d.vars)) { const m = /^#([0-9a-f]{3,8})$/i.exec(v.trim()); const hex = m && (m[1].length === 3 ? "#" + [...m[1]].map((x) => x + x).join("") : v.trim()).toLowerCase(); if (hex) { const had = names.get(hex); if (!had || k.length < had.length) names.set(hex, k); } }
  return { colours: colours.map((c) => ({ ...c, name: names.get(c.value) })), steps, parts, least, unread };
}

/** `silent`: components of the brand's file, when it has one, that need a few words in the reading. */
export function write8(screens, look, silent = []) {
  const short = Object.fromEntries(screens.map((s, i) => [s.id, String.fromCharCode(65 + i)])), at = (list) => (list.length === lived(screens).length ? "all" : list.map((s) => short[s]).join(""));
  const families = [...new Set(look.steps.map((s) => s.family))];
  const text = (cut) => [
    ...(silent.length ? [`## In the file already, with states only in a long account: give each a few words under "short"`, silent.join(", "), ""] : []),
    "## Screens", ...screens.map((s) => s.kind === "design-system" ? `${short[s.id]} ${s.id}: the company's own documentation, only the parts it names` : `${short[s.id]} ${s.id}: ${s.viewport === "desktop" ? 1440 : 390} wide, ${s.d.page.tall ?? s.d.page.height} tall; middle column ${s.d.layout.centred.slice(0, 2).map((v) => `${v.px}×${v.n}`).join(" ") || "none"}; side ${s.d.layout.left.slice(0, 2).map((v) => v.px).join("/")}; between blocks ${s.d.layout.between.slice(0, 3).map((v) => v.px).join("/") || "-"}; pictures ${pct(s.d.pictures.share)} (${Object.entries(s.d.pictures.kinds).map(([k, n]) => `${k} ${n}`).join(", ")})`),
    "", "## Colours: area seen, letters written, borders; where; a name in the site's own CSS with this value", ...look.colours.slice(0, cut.c).map((c) => `${c.at} ${c.value} ${at(c.on)} ${[c.area > 0.0005 && `area ${pct(c.area)}`, c.letters > 0.0005 && `text ${pct(c.letters)}`, c.lines && `lines ${c.lines}`].filter(Boolean).join(", ")}; ${c.where.slice(0, cut.w).join("; ")}${c.name ? ` [${c.name.slice(0, 34)}]` : ""}`),
    "", `## Type: size/weight, line, tracking, share of letters. Faces: ${families.map((f, i) => `${i + 1} ${f.slice(0, 40)}`).join("; ")}`, ...look.steps.slice(0, cut.t).map((s) => `${s.at} ${s.size}/${s.weight} ${s.line}${s.track ? ` ${s.track}` : ""} face ${families.indexOf(s.family) + 1} ${at(s.on)} ${pct(s.share)} ${s.tags.join(",")} ${s.ink} "${s.sample.slice(0, 14)}"`),
    "", "## Parts, numbered as in the pictures. After \"words\": what stands in each open place, 1, 2, 3 …", ...look.parts.slice(0, cut.p).map((p) => { const slots = slotsOf(p.inside); return `${p.p} ${short[p.screen]} ${p.kind}${p.n > 1 ? ` ×${p.n}` : ""} ${Math.round(p.w)}×${Math.round(p.h)}${p.stands?.beside > 1 ? `, ${p.stands.beside} side by side` : ""}${slots.length ? `; words ${slots.slice(0, cut.s).map((t, i) => `${i + 1} "${t.words.trim().slice(0, 9)}"`).join(" ")}` : ""}${p.inside.lost ? `; CANNOT BE WRITTEN as it was measured, take another: ${p.inside.lost[0].slice(0, 110)}` : ""}`; }),
  ].join("\n") + "\n";
  let cut = { c: 26, w: 2, t: 24, p: Math.max(MANY, look.least), s: 7 }, out = text(cut); for (const next of [{ s: 5 }, { w: 1 }, { t: 20 }, { c: 22 }, { s: 4 }, { p: 26 }, { t: 17 }, { c: 19 }, { p: 22 }]) { if (Buffer.byteLength(out) <= MOST) break; cut = { ...cut, ...next, ...(next.p && { p: Math.max(next.p, look.least) }) }; out = text(cut); }
  return { out, cut };
}

if (process.argv[1]?.endsWith("fill/look.mjs")) {
  const home = resolve(process.argv[2]), { plan, screens } = screensOf(home); const wrong = screens.map((s) => s.problem).filter(Boolean); if (wrong.length) { console.error(wrong.join("\n")); process.exit(1); }
  const to = join(home, "read"), look = lookOf(screens); mkdirSync(to, { recursive: true });
  const { out, cut } = write8(screens, look, existsSync(join(WEB, "references", plan.id, "DESIGN.md")) ? wordless(sourceOf(plan.id).fm.tokens.components) : []); writeFileSync(join(to, "look.md"), out);
  const parts = look.parts.slice(0, cut.p);
  writeFileSync(join(to, "look.json"), JSON.stringify({ id: plan.id, sweeps: Object.fromEntries(screens.map((s) => [s.id, s.hash])), pages: pagesOf(screens), colours: look.colours.slice(0, cut.c), steps: look.steps.slice(0, cut.t), parts }, null, 1) + "\n");
  writeFileSync(join(to, "parts-were.json"), JSON.stringify(Object.fromEntries(screens.map((s) => [s.id, Object.fromEntries(s.d.parts.map((p) => [p.id, partWas(p)]))])))) ;
  const sharp = createRequire(join(WEB, "package.json"))("sharp"); for (const s of lived(screens)) await sharp(join(home, "sweep", s.id, "view.png")).resize({ width: s.viewport === "desktop" ? 1100 : 390 }).jpeg({ quality: 80 }).toFile(join(to, `view-${s.id}.jpg`));
  const browser = await launchBrowser(), page = await browser.newPage({ viewport: { width: 1500, height: 1100 }, deviceScaleFactor: 1 }), half = Math.ceil(parts.length / 2);
  for (const [i, list] of [parts.slice(0, half), parts.slice(half)].entries()) {
    const cell = (p) => { const k = Math.min(1, 460 / p.w, 420 / p.h); return `<figure><b>${p.p}</b><img src="data:image/png;base64,${readFileSync(join(home, "sweep", p.screen, "parts", `${p.id}.png`)).toString("base64")}" style="width:${p.w * k}px"></figure>`; };
    await page.setContent(`<style>body{margin:12px;background:#dfe3ea;font:700 20px sans-serif;columns:3;column-gap:12px}figure{margin:0 0 14px;break-inside:avoid}b{display:block;color:#c00}img{display:block}</style>${list.map(cell).join("")}`); await page.waitForTimeout(200); await sheet(page, join(to, `parts-${i + 1}.jpg`), { type: "jpeg", quality: 80 });
  }
  await browser.close(); const marks = await drawMarks(parts.map((p) => ({ label: p.p, png: join(home, "sweep", p.screen, "parts", `${p.id}.png`), w: p.w, inside: p.inside })), join(to, "marks"));
  console.log(`${plan.id}: look.md ${Buffer.byteLength(out)} bytes, colours ${cut.c}, steps ${cut.t}, parts ${parts.length} of ${screens.reduce((n, s) => n + s.d.parts.length, 0)}, ${marks.length} sheets of marks`); for (const u of look.unread) console.log(`${plan.id}: this part could not be read and is left out: ${u}`);
}
