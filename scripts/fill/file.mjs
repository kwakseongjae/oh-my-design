#!/usr/bin/env node
/**
 * What the file becomes, and the test of it: every part drawn from the file's own text beside its cut from the site.
 *
 *   node scripts/fill/file.mjs <folder with reading.json> [--write]      → DESIGN.after.md, after.json, parts.html, parts.png
 *
 * Without --write nothing in the repository changes. after.json is read back from DESIGN.after.md, not from the sweep.
 */
import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { lucide } from "../../web/scripts/lib/lucide.mjs";
import { launchBrowser } from "../../web/scripts/lib/open-browser.mjs";
import { drawing, logoFiles } from "../../web/src/lib/parts/drawing.mjs";
import { fromLines, marksOf, WEIGHTS } from "../../web/src/lib/parts/list.mjs";
import { compile } from "./compile.mjs";
import { inkOf, weigh } from "./icons.mjs";
import { landing, WEB } from "./page-model.mjs";
import { sheet } from "./shots.mjs";
import { unseen } from "./unseen.mjs";
import { veil } from "./veil.mjs";
import { fromText, lineChanges, prepare, put, sourceOf } from "./write.mjs";

const YAML = createRequire(join(WEB, "package.json"))("yaml");
const split = (text) => { const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text); return { front: YAML.parse(m[1]), body: m[2] }; };

/** The ink of an icon inside a part's cut, with a little room around it. */
async function cutInk(png, w, [x, y, bw, bh], room = 2) { const sharp = createRequire(join(WEB, "package.json"))("sharp"), { width, height } = await sharp(png).metadata(), k = width / w, left = Math.max(0, Math.floor((x - room) * k)), top = Math.max(0, Math.floor((y - room) * k)); return inkOf(png, [left, top, Math.min(width - left, Math.ceil((bw + 2 * room) * k)), Math.min(height - top, Math.ceil((bh + 2 * room) * k))]); }
/** The weight of every icon a reading names. Icons of one ink and one height in a part come from one set: the middle weight of theirs is that of all, unless one is filled. */
async function weighAll(home, list) {
  const ink = (x, room) => cutInk(join(home, x.cut), x.w, x.box, room), seen = async (x) => (x.said.none ? (await ink(x, -2)) && { problem: "something is drawn there" } : x.name ? weigh(x.name, await ink(x), x.said) : { ink: (await ink(x))?.colour });
  const found = []; for (const x of list) found.push({ ...x, ...(await seen(x)) });
  const lines = WEIGHTS.filter((w) => w !== "fill"), like = (a, b) => a.part === b.part && a.ink === b.ink && Math.abs(a.box[3] - b.box[3]) <= 4 && [a, b].every((x) => lines.includes(x.weight));
  return Object.fromEntries(found.map((x) => { const set = found.filter((o) => like(o, x)).map((o) => lines.indexOf(o.weight)).sort((a, b) => a - b); return [x.key, x.problem ? { problem: x.problem } : { weight: set.length > 2 ? lines[set[set.length >> 1]] : x.weight, ink: x.ink }]; }));
}

/** What the page has to draw with, for a sheet: the icons the lists name, the site's own pictures, the company's logo files, and the file's steps as CSS. */
/**
 * A stack of the file as CSS for a sheet on this machine. Hangul of a face that is not here falls to the next one that has it, and
 * a stack that is led by a face without serifs may end in "Georgia, serif", for the Latin of another step: that end is left out.
 */
const SERIF = /^(?:ui-)?serif$|^(?:Georgia|Times(?: New Roman)?|Palatino|Baskerville|Cambria)$|(?<!sans[- ]?)serif|myeongjo|myungjo|batang|明朝|garamond/i;
export const sheetStack = (family) => { const faces = family.split(",").map((f) => f.trim().replace(/["']/g, "")).filter(Boolean), list = SERIF.test(faces[0] ?? "") ? faces : faces.filter((f) => !SERIF.test(f)); return `${list.map((f) => (GENERIC.test(f) ? f : `'${f}'`)).join(",")},Pretendard,sans-serif`; };
const DATA = (name) => JSON.parse(readFileSync(join(WEB, "src/data", name), "utf8")), GENERIC = /^(?:sans-serif|serif|monospace|system-ui|-apple-system)$/;
/** What the page puts into the drawing of one part, out of the words beside the file. */
export const inPart = (look, title, words) => ({ ...look, part: title, slots: words?.slots, weights: words?.weights, samples: words?.samples?.[title], ours: words?.ours?.[title] });
export async function drawnWith(id, file, words) {
  const icons = {}; for (const one of Object.values(words?.ours ?? {}).flatMap(Object.values)) for (const name of [one.icon ?? []].flat()) icons[name] ??= await lucide(name);
  for (const p of file.parts) for (const { mark } of marksOf(p.root)) { const name = mark?.icon ?? mark?.app; if (name) icons[name] ??= await lucide(name); }
  const logo = logoFiles(DATA("brand-logos.json").records.find((r) => r.id === id)?.variants, DATA("part-logos.json").files[id]);
  const typography = Object.fromEntries(file.type.map((t) => [t.name, { fontSize: `${t.size}px`, fontWeight: t.weight, lineHeight: t.line === undefined ? undefined : `${t.line}px`, letterSpacing: `${t.track}px`, fontFamily: sheetStack(t.family) }]));
  return { look: { brand: id, colors: Object.fromEntries(file.colors.map((c) => [c.name, c.value])), typography, face: "Pretendard, sans-serif", ko: true, logo }, kept: { icons, stock: DATA("stock.json").pictures } };
}

/** The same drawing in a page opened from a folder: pictures by their place on this machine, and a logo that is a mask inside the page. */
const onDisk = (html) => html.replace(/url\('(\/brand-svg\/[^']+)'\)/g, (_, at) => `url('data:image/svg+xml;base64,${readFileSync(join(WEB, "public", at)).toString("base64")}')`).replace(/src="\//g, `src="file://${join(WEB, "public")}/`);

/** Back from the file: tokens, and every part written as a list. */
export function readFile_(text) {
  const { front, body } = split(text), num = (v) => (v === undefined ? undefined : parseFloat(v));
  const colors = Object.entries(front.colors ?? {}).map(([name, value]) => ({ name, value: String(value) })), type = Object.entries(front.typography ?? {}).map(([name, t]) => ({ name, family: t.fontFamily ?? "sans-serif", size: num(t.fontSize), weight: +t.fontWeight, line: num(t.lineHeight) <= 4 && !/px$/.test(t.lineHeight) ? Math.round(num(t.lineHeight) * num(t.fontSize) * 100) / 100 : num(t.lineHeight), track: num(t.letterSpacing) ?? 0, use: t.use }));
  const parts = body.split(/\n(?=### )/).flatMap((block) => { const lines = block.split("\n"), at = lines.findIndex((l) => l.startsWith("- part:")); if (at < 0) return []; let to = at; while (to < lines.length && /^\s*- /.test(lines[to])) to++; const list = lines.slice(at, to), { root, strange } = fromLines(list); return [{ title: lines[0].slice(4), lines: list, root, strange }]; });
  return { colors, type, parts, components: Object.keys(front.components ?? {}).length, rounded: Object.keys(front.rounded ?? {}).length, spacing: Object.keys(front.spacing ?? {}).length };
}

/**
 * In the page of the sheet: words of a drawing that a picture lies on. A long sample makes its column wider than it was, and what
 * stands beside it slides over its neighbour. Words are hidden when a picture that is no ground of theirs is on top near their beginning, in their middle or near their end.
 */
export const covered = () => {
  const out = []; for (const fit of document.querySelectorAll(".fit")) for (const text of fit.querySelectorAll("span")) {
    if (text.children.length || !text.textContent.trim()) continue; text.scrollIntoView({ block: "center", behavior: "instant" }); const range = document.createRange(); range.selectNodeContents(text); const { x, y, width, height } = range.getBoundingClientRect(), edge = fit.getBoundingClientRect(), hides = (share) => { const at = [x + width * share, y + height / 2], top = at[0] > edge.left && at[0] < edge.right && at[1] > edge.top && at[1] < edge.bottom && document.elementFromPoint(...at); return top && top !== text && !text.contains(top) && !top.contains(text) && fit.contains(top) && (/^(?:img|svg|path)$/i.test(top.tagName) || Boolean(top.querySelector(":scope > img"))); };
    if (width && [0.15, 0.5, 0.85].some(hides)) out.push([fit.closest("section")?.querySelector("h2").firstChild.data ?? "", text.textContent.slice(0, 30)]);
  }
  return out;
};
/** What the cards of the front page would take from the file now, and take from it today: they choose a step, a corner and a colour by its name. before, after: as sourceOf and fromText give them. */
export async function landingChanges(id, { fm: before }, { fm: after }) {
  if (![before, after].every((fm) => fm?.tokens && fm.verification_v2)) throw new Error("no tokens to choose from"); const slots = await landing(), [was, now] = [before, after].map((fm) => slots(id, fm.tokens, fm.verification_v2)), said = (s) => (s ? `${s.k} ${JSON.stringify(Object.fromEntries(Object.entries(s).filter(([k, v]) => !["k", "p", "sp"].includes(k) && v !== null))).slice(0, 120)}` : "nothing");
  if (!now) return []; return Object.keys(now).filter((k) => said(was[k]) !== said(now[k])).map((k) => `${k}: ${said(now[k])}, until now ${said(was[k])}`);
}

if (process.argv[1]?.endsWith("fill/file.mjs")) {
  const home = resolve(process.argv[2]), id = JSON.parse(readFileSync(join(home, "plan.sweep.json"), "utf8")).id, source = readFileSync(join(WEB, "references", id, "DESIGN.md"), "utf8"), front0 = split(source).front, weighed = await weighAll(home, compile(home, front0).toWeigh), c = compile(home, front0, weighed);
  const result = prepare(id, c); if (result.problems.length) { console.error(`${id}: refused\n${result.problems.map((p) => `- ${p}`).join("\n")}`); process.exit(1); }
  const text = result.made.designMd, { gone, come } = lineChanges(source, text); writeFileSync(join(home, "DESIGN.after.md"), text); writeFileSync(join(home, "moved.md"), result.moved.map((m) => `### ${m.what}\n\n${m.text}\n`).join("\n"));
  // Written once, a file is its own "before": the first one is kept for the comparison.
  const first = join(home, "DESIGN.before.md"); if (!existsSync(first)) writeFileSync(first, source);
  const before = readFile_(readFileSync(first, "utf8")), after = readFile_(text), { look, kept } = await drawnWith(id, after, result.words), without = [], strange = after.parts.flatMap((p) => p.strange); if (strange.length) { console.error("not understood:", strange.join("\n")); process.exit(1); }
  const front = split(text).front, parts = after.parts.map((p) => { const from = c.parts.find((x) => x.title.en === p.title), drawn = drawing(p.lines.join("\n"), inPart(look, p.title, result.words), kept); without.push(...drawn.without.map((w) => `${p.title}: ${w}`)); return { name: from.name, title: from.title, use: from.use, screen: from.screen, crop: from.crop, w: from.w, h: from.h, on: from.on, times: from.times, stands: from.stands, lines: p.lines, html: drawn.html }; });
  for (const p of c.parts) await veil(home, p, p.crop);
  const count = (f) => ({ colors: f.colors.length, type: f.type.length, rounded: f.rounded, components: f.components, parts: f.parts.length }), of = (list, name) => list.find((x) => x.name === name);
  writeFileSync(join(home, "after.json"), JSON.stringify({ id, name: front.name, read: c.read, before: count(before), after: count(after), look: c.look,
    colors: c.colors.map((x) => ({ name: x.name, value: x.token ? of(after.colors, x.name).value : x.value, token: x.token, role: x.role, use: x.use, area: Math.round(x.area * 1000) / 1000, letters: Math.round(x.letters * 1000) / 1000 })), type: c.type.map((t) => ({ ...of(after.type, t.name), use: t.use, share: Math.round(t.share * 1000) / 1000 })), layout: c.layout, states: c.states, parts, pictures: c.pictures, controls: front.components }, null, 1) + "\n");
  const cell = (p) => { const k = Math.min(1, 570 / p.w), size = `width:${p.w * k}px;height:${p.h * k}px`; return `<section><h2>${p.title.ko}<small>${p.use.ko}</small></h2><div class="two"><figure><figcaption>사이트</figcaption><img src="${p.crop}" style="${size}" alt=""></figure><figure><figcaption>파일의 글만 보고 그린 것</figcaption><div class="fit" style="${size}"><div style="width:${p.w}px;transform:scale(${k});transform-origin:0 0;background:${p.on}">${onDisk(p.html).replaceAll(' loading="lazy"', "")}</div></div></figure></div><details><summary>파일에 적힌 글</summary><pre>${p.lines.join("\n").replace(/</g, "&lt;")}</pre></details></section>`; };
  writeFileSync(join(home, "parts.html"), `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${front.name}, 컴포넌트</title><style>body{font:15px/1.55 Pretendard,system-ui,sans-serif;margin:36px;background:#eef0f4;color:#14161a;word-break:keep-all}h1{font-size:24px;margin:0 0 4px}h1+p{margin:0 0 28px;color:#5b6270}h2{font-size:17px;margin:0 0 10px}small{display:block;font-weight:400;font-size:14px;color:#5b6270}section{margin:0 0 34px}.two{display:flex;gap:32px;align-items:flex-start}figure{margin:0}figcaption{color:#767d8a;font-size:13px;margin-bottom:6px}.fit{overflow:hidden}details{margin-top:8px;color:#5b6270}pre{font:12px/1.6 ui-monospace,monospace;white-space:pre-wrap}</style><h1>${front.name}</h1><p>왼쪽은 ${c.read.replace(/-/g, ".")}에 찍은 사이트, 오른쪽은 DESIGN.md에 적힌 글만 보고 스크립트가 그린 것입니다. 사진은 우리가 만든 것 가운데 글에 맞는 것을 골랐고, 이 컴퓨터에 없는 서체는 Pretendard로 그렸습니다.</p>${parts.map(cell).join("")}</html>`);
  const browser = await launchBrowser(), page = await browser.newPage({ viewport: { width: 1260, height: 900 }, deviceScaleFactor: 1.5 }); await page.goto(`file://${join(home, "parts.html")}`); await page.waitForTimeout(500); await sheet(page, join(home, "parts.png"));
  const over = await page.evaluate(() => [...document.querySelectorAll("section")].map((s) => { const f = s.querySelector(".fit"), d = f.firstElementChild; return [s.querySelector("h2").firstChild.data, Math.round(d.firstElementChild.getBoundingClientRect().height - f.getBoundingClientRect().height)]; }));
  // How many lines a sample takes where it stands, against those that were measured.
  const filled = await page.evaluate(() => [...document.querySelectorAll(".fit span")].filter((s) => s.style.webkitLineClamp).map((s) => { const rows = +s.style.webkitLineClamp; s.style.webkitLineClamp = "unset"; const range = document.createRange(); range.selectNodeContents(s); const has = new Set([...range.getClientRects()].map((r) => Math.round(r.top / 4))).size; s.style.webkitLineClamp = String(rows); return [s.closest("section").querySelector("h2").firstChild.data, s.textContent.slice(0, 30), rows, has]; })), hidden = await page.evaluate(covered); await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 4000))]);
  const landed = await landingChanges(id, sourceOf(id), fromText(result.text)).catch((error) => [`and that could not be looked up (${String(error).slice(0, 120)})`]);
  if (process.argv.includes("--write")) put(id, c, result);
  console.log(`${process.argv.includes("--write") ? "written" : "dry run"}: ${gone.length} lines go, ${come.length} come, ${result.moved.length} passages to the evidence; new places: ${result.added.join(", ") || "none"}`);
  for (const w of c.bare) console.log(`${id}: several lines and no sample, so only the name of the place stands there: ${w}`);
  for (const [k, said, rows, has] of filled) if (has !== rows) console.log(`${id}: ${k}: a sample ${has > rows ? "is cut short" : "leaves lines empty"} (${has} of ${rows}): ${said}`);
  for (const w of without) console.log(`${id}: nothing to show for ${w}`);
  for (const { part, kind, size, page, src } of c.logos) if (without.some((w) => w.startsWith(`${part}: logo (${kind})`))) console.log(`${id}: that logo, ${kind}, ${size.join(" × ")}px, stands on ${page.url} (${page.viewport}); its file: ${src?.replace(/\?.*$/, " (more of the address in sweep.json)") ?? "this sweep did not keep the address"}`);
  for (const [k, said] of hidden) console.log(`${id}: ${k}: a picture lies on these words of the drawing; a shorter sample beside it may do: ${said}`);
  for (const w of c.heavy) console.log(`${id}: ${w}`);
  // The same sweep, and another list: the tools read it another way since.
  const had = readFile_(source).parts; for (const { title, said } of c.reread) if (!had.some((x) => x.title === title)) console.log(`${id}: the same screen is read another way than when the look was made; hold it against the picture: ${title}, ${said}`);
  for (const p of after.parts) { const old = had.find((x) => x.title === p.title), k = old ? Math.max(old.lines.findIndex((l, i) => l !== p.lines[i]), old.lines.length < p.lines.length && old.lines.every((l, i) => l === p.lines[i]) ? old.lines.length : -1) : -1; if (k >= 0) console.log(`${id}: the list of this part is another one than in the file; hold it against the picture: ${p.title}: "${(p.lines[k] ?? "nothing").trim()}", until now "${(old.lines[k] ?? "nothing").trim()}"`); }
  for (const w of landed) console.log(`${id}: the front page would take another value from this file, ${w}; give what belongs to another page a name that says so`);
  for (const w of result.untouched) console.log(`${id}: stays as it was, this reading does not give it: ${w}`);
  for (const w of c.again ?? []) console.log(`${id}: ${w}`);
  for (const w of c.unsaid) console.log(`${id}: measured, and the list has no word for it: ${w}`);
  for (const w of c.wide) console.log(`${id}: hold this against the pictures again: ${w}`);
  const seen = [...c.sweeps.map((s) => `${s.screen} ${s.url}`), ...c.parts.map((p) => `${p.name} ${p.title.en}`), ...(JSON.parse(result.made.sidecarJson).verification_v2?.surfaces ?? []).map((s) => `${s.id} ${s.url}`)].join("\n").replace(/_/g, "-");
  for (const { under, kinds, sentence } of unseen(text, seen)) console.log(`${id}: nobody saw such a screen (${kinds.join(", ")}) and no page is cited; move it to the evidence, or cite one: ${under}: ${sentence}`);
  console.log(`${id}: ${JSON.stringify(count(before))} → ${JSON.stringify(count(after))}; higher or lower than the site by px: ${over.filter(([, v]) => Math.abs(v) > 1).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`); process.exit(0);
}
