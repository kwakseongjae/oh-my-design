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
import { launchBrowser } from "../../web/scripts/lib/open-browser.mjs";
import { compile, looksUp } from "./compile.mjs";
import { inkOf, SET, svgOf, weigh } from "./icons.mjs";
import { drawInside, fromLines } from "./inside.mjs";
import { LOGOS, marksOf } from "./marks.mjs";
import { WEB } from "./page-model.mjs";
import { veil } from "./veil.mjs";
import { lineChanges, prepare, put } from "./write.mjs";

const YAML = createRequire(join(WEB, "package.json"))("yaml");
const split = (text) => { const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text); return { front: YAML.parse(m[1]), body: m[2] }; };

/** The ink of an icon inside a part's cut, with a little room around it. */
async function cutInk(png, w, [x, y, bw, bh]) { const sharp = createRequire(join(WEB, "package.json"))("sharp"), { width, height } = await sharp(png).metadata(), k = width / w, left = Math.max(0, Math.floor((x - 2) * k)), top = Math.max(0, Math.floor((y - 2) * k)); return inkOf(png, [left, top, Math.min(width - left, Math.ceil((bw + 4) * k)), Math.min(height - top, Math.ceil((bh + 4) * k))]); }
/** The drawings the lists name: icons of the set, and the company's own logo files. A logo is never drawn anew. */
async function drawings(id, parts) {
  const icons = new Map(); for (const p of parts) for (const n of marksOf(p.root)) { const m = n.mark, name = m?.icon ?? m?.app; if (name && SET) icons.set(`${name}/${m.weight}`, await svgOf(SET, name, m.weight)); }
  const files = Object.fromEntries(LOGOS.flatMap((kind) => { const file = join(WEB, "public/brand-svg", id, `${kind}.svg`); return existsSync(file) ? [[kind, `data:image/svg+xml;base64,${readFileSync(file).toString("base64")}`]] : []; }));
  return { icon: (name, weight) => icons.get(`${name}/${weight}`), logo: (kind) => files[kind] };
}

/** Back from the file: tokens, and every part written as a list. */
export function readFile_(text) {
  const { front, body } = split(text), num = (v) => (v === undefined ? undefined : parseFloat(v));
  const colors = Object.entries(front.colors ?? {}).map(([name, value]) => ({ name, value: String(value) })), type = Object.entries(front.typography ?? {}).map(([name, t]) => ({ name, family: t.fontFamily ?? "sans-serif", size: num(t.fontSize), weight: +t.fontWeight, line: num(t.lineHeight), track: num(t.letterSpacing) ?? 0, use: t.use }));
  const parts = body.split(/\n(?=### )/).flatMap((block) => { const lines = block.split("\n"), at = lines.findIndex((l) => l.startsWith("- part:")); if (at < 0) return []; let to = at; while (to < lines.length && /^\s*- /.test(lines[to])) to++; const list = lines.slice(at, to), { root, strange } = fromLines(list); return [{ title: lines[0].slice(4), lines: list, root, strange }]; });
  return { colors, type, parts, components: Object.keys(front.components ?? {}).length, rounded: Object.keys(front.rounded ?? {}).length, spacing: Object.keys(front.spacing ?? {}).length };
}

if (process.argv[1]?.endsWith("fill/file.mjs")) {
  const home = resolve(process.argv[2]), id = JSON.parse(readFileSync(join(home, "plan.sweep.json"), "utf8")).id, source = readFileSync(join(WEB, "references", id, "DESIGN.md"), "utf8"), front0 = split(source).front, weighed = {}; for (const { key, name, cut, w, box } of compile(home, front0).toWeigh) weighed[key] = await weigh(SET, name, await cutInk(join(home, cut), w, box)); const c = compile(home, front0, weighed);
  const result = prepare(id, c); if (result.problems.length) { console.error(`${id}: refused\n${result.problems.map((p) => `- ${p}`).join("\n")}`); process.exit(1); }
  const text = result.made.designMd, { gone, come } = lineChanges(source, text); writeFileSync(join(home, "DESIGN.after.md"), text); writeFileSync(join(home, "moved.md"), result.moved.map((m) => `### ${m.what}\n\n${m.text}\n`).join("\n"));
  // Written once, a file is its own "before": the first one is kept for the comparison.
  const first = join(home, "DESIGN.before.md"); if (!existsSync(first)) writeFileSync(first, source);
  const before = readFile_(readFileSync(first, "utf8")), after = readFile_(text), look = { ...looksUp(after), ...(await drawings(id, after.parts)) }, strange = after.parts.flatMap((p) => p.strange); if (strange.length) { console.error("not understood:", strange.join("\n")); process.exit(1); }
  const front = split(text).front, parts = after.parts.map((p) => { const from = c.parts.find((x) => x.title.en === p.title); return { name: from.name, title: from.title, use: from.use, screen: from.screen, crop: from.crop, w: from.w, h: from.h, on: from.on, times: from.times, stands: from.stands, lines: p.lines, html: drawInside(p.root, { ...look, slot: (word) => from.slots[word] }) }; });
  for (const p of c.parts) await veil(home, p, p.crop);
  const count = (f) => ({ colors: f.colors.length, type: f.type.length, rounded: f.rounded, components: f.components, parts: f.parts.length }), of = (list, name) => list.find((x) => x.name === name);
  writeFileSync(join(home, "after.json"), JSON.stringify({ id, name: front.name, read: c.read, before: count(before), after: count(after), look: c.look,
    colors: c.colors.map((x) => ({ name: x.name, value: x.token ? of(after.colors, x.name).value : x.value, token: x.token, role: x.role, use: x.use, area: Math.round(x.area * 1000) / 1000, letters: Math.round(x.letters * 1000) / 1000 })), type: c.type.map((t) => ({ ...of(after.type, t.name), use: t.use, share: Math.round(t.share * 1000) / 1000 })), layout: c.layout, states: c.states, parts, pictures: c.pictures, controls: front.components }, null, 1) + "\n");
  const cell = (p) => { const k = Math.min(1, 570 / p.w), size = `width:${p.w * k}px;height:${p.h * k}px`; return `<section><h2>${p.title.ko}<small>${p.use.ko}</small></h2><div class="two"><figure><figcaption>사이트</figcaption><img src="${p.crop}" style="${size}" alt=""></figure><figure><figcaption>파일의 글만 보고 그린 것</figcaption><div class="fit" style="${size}"><div style="width:${p.w}px;transform:scale(${k});transform-origin:0 0;background:${p.on}">${p.html}</div></div></figure></div><details><summary>파일에 적힌 글</summary><pre>${p.lines.join("\n").replace(/</g, "&lt;")}</pre></details></section>`; };
  writeFileSync(join(home, "parts.html"), `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${front.name}, 부품</title><style>body{font:15px/1.55 Pretendard,system-ui,sans-serif;margin:36px;background:#eef0f4;color:#14161a;word-break:keep-all}h1{font-size:24px;margin:0 0 4px}h1+p{margin:0 0 28px;color:#5b6270}h2{font-size:17px;margin:0 0 10px}small{display:block;font-weight:400;font-size:14px;color:#5b6270}section{margin:0 0 34px}.two{display:flex;gap:32px;align-items:flex-start}figure{margin:0}figcaption{color:#767d8a;font-size:13px;margin-bottom:6px}.fit{overflow:hidden}details{margin-top:8px;color:#5b6270}pre{font:12px/1.6 ui-monospace,monospace;white-space:pre-wrap}</style><h1>${front.name}</h1><p>왼쪽은 ${c.read.replace(/-/g, ".")}에 찍은 사이트, 오른쪽은 DESIGN.md에 적힌 글만 보고 스크립트가 그린 것입니다. 그림과 아이콘은 회색 자리로, 이 컴퓨터에 없는 서체는 Pretendard로 그렸습니다.</p>${parts.map(cell).join("")}</html>`);
  const browser = await launchBrowser(), page = await browser.newPage({ viewport: { width: 1260, height: 900 }, deviceScaleFactor: 1.5 }); await page.goto(`file://${join(home, "parts.html")}`); await page.waitForTimeout(500); await page.screenshot({ path: join(home, "parts.png"), fullPage: true });
  const over = await page.evaluate(() => [...document.querySelectorAll("section")].map((s) => { const f = s.querySelector(".fit"), d = f.firstElementChild; return [s.querySelector("h2").firstChild.data, Math.round(d.firstElementChild.getBoundingClientRect().height - f.getBoundingClientRect().height)]; })); await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 4000))]);
  if (process.argv.includes("--write")) put(id, c, result);
  console.log(`${process.argv.includes("--write") ? "written" : "dry run"}: ${gone.length} lines go, ${come.length} come, ${result.moved.length} passages to the evidence; new places: ${result.added.join(", ") || "none"}`);
  if (c.waiting.length) console.log(`${id}: ${c.waiting.length} icons are not named: the icon set is not on this machine (web/node_modules/@phosphor-icons/core, or OMD_ICONS)`);
  console.log(`${id}: ${JSON.stringify(count(before))} → ${JSON.stringify(count(after))}; higher or lower than the site by px: ${over.filter(([, v]) => Math.abs(v) > 2).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`); process.exit(0);
}
