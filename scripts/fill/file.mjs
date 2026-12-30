#!/usr/bin/env node
/**
 * What the file becomes, and the test of it: every part drawn from the file's own text beside its cut from the site.
 *
 *   node scripts/fill/file.mjs <folder with reading.json>      → DESIGN.after.md, after.json, parts.html, parts.png
 *
 * Nothing in the repository is changed here. after.json is read back from DESIGN.after.md, not from the sweep.
 */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launchBrowser } from "../../web/scripts/lib/open-browser.mjs";
import { compile, looksUp, ROLES } from "./compile.mjs";
import { drawInside, fromLines } from "./inside.mjs";
import { WEB } from "./page-model.mjs";

const YAML = createRequire(join(WEB, "package.json"))("yaml");
const HEAD = { surface: "Grounds", text: "Text", line: "Lines", accent: "Accents", status: "Status" };
const split = (text) => { const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text); return { front: YAML.parse(m[1]), body: m[2] }; };

/** The section of a heading, up to the next one of its level or above. */
function cutOut(body, heading) { const level = /^#+/.exec(heading)[0].length, lines = body.split("\n"), from = lines.indexOf(heading); if (from < 0) return null; let to = from + 1; while (to < lines.length && !(/^#{1,6} /.test(lines[to]) && /^#+/.exec(lines[to])[0].length <= level)) to++; return { from, to, text: lines.slice(from, to).join("\n").trim() }; }
function put(body, under, text, replaces) {
  if (replaces) { const old = cutOut(body, replaces); if (old) { const lines = body.split("\n"); lines.splice(old.from, old.to - old.from, text, ""); return lines.join("\n"); } }
  const lines = body.split("\n"), at = lines.indexOf(under); if (at < 0) throw new Error(`no ${under} in the file`); lines.splice(at + 1, 0, "", text); return lines.join("\n");
}

export function fileOf(source, c) {
  const { front, body: old } = split(source), moved = []; let body = old;
  const colors = {}; for (const role of ROLES) for (const x of c.colors.filter((v) => v.role === role)) colors[x.name] = front.colors?.[x.name] ?? x.value; front.colors = { ...colors, ...Object.fromEntries(Object.entries(front.colors ?? {}).filter(([k]) => !(k in colors))) };
  const type = {}; for (const t of c.type) type[t.name] = { ...(front.typography?.[t.name] ?? { fontSize: `${t.size}px`, fontWeight: t.weight, lineHeight: `${t.line}px`, ...(t.track ? { letterSpacing: `${t.track}px` } : {}), fontFamily: t.family }), use: t.use.en }; front.typography = { ...type, ...Object.fromEntries(Object.entries(front.typography ?? {}).filter(([k]) => !(k in type))) };
  const was = cutOut(body, "### Visual Theme & Atmosphere"); if (was) moved.push(was.text);
  body = put(body, "## Overview", ["### Visual Theme & Atmosphere", "", c.look.line.en, "", c.look.paragraph.en, "", ...c.look.points.map((p) => `- ${p.en}`), "", "This is our reading of the screens, not the company's own words."].join("\n"), "### Visual Theme & Atmosphere");
  if (c.pictures.length) body = put(body, "## Layout", ["### Pictures", "", ...c.pictures.map((p) => `- ${p.kind[0].toUpperCase()}${p.kind.slice(1)}, in ${p.where}: ${p.note.en}`)].join("\n"));
  body = put(body, "## Layout", ["### Columns and margins", "", ...c.layout.map((l) => `- ${l.url.replace(/^https?:\/\//, "").replace(/\/?(?:\?.*)?$/, "")}, ${l.width} wide: ${[l.column && `content ${l.column}px`, l.side && `${l.side}px from the edge`, l.between.length && `${l.between.join(", ")}px between blocks`, `pictures cover ${Math.round(l.pictures * 100)}% of the page`].filter(Boolean).join("; ")}`)].join("\n"));
  body = put(body, "## Colors", ["### By role", "", ...ROLES.flatMap((r) => { const list = c.colors.filter((v) => v.role === r); return list.length ? [`**${HEAD[r]}**`, ...list.map((v) => `- \`${v.name}\`: ${v.use.en}`), ""] : []; })].join("\n").trimEnd());
  if (c.states.length) body = put(body, "## Components", ["### Main button and field", "", ...c.states.map((s) => `- ${s.kind === "button" ? "Button" : "Field"} "${s.words}", ${s.w} × ${s.h}px, ${s.viewport}: ${["hover", "pressed", "focus"].filter((k) => s[k]).map((k) => `${k}: ${s[k]}`).join("; ")}.`)].join("\n"));
  body = put(body, "## Components", ["### How the parts below are written", "", "Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there.", "", ...c.parts.flatMap((p) => [`### ${p.title.en}`, "", `${p.use.en}${p.stands?.beside > 1 || p.stands?.down !== undefined ? ` ${[p.stands.beside > 1 && `${p.stands.beside} stand beside each other${p.stands.across ? `, ${p.stands.across}px apart` : ""}`, p.stands.down && `${p.stands.down}px to the one below`].filter(Boolean).join("; ").replace(/^./, (x) => x.toUpperCase())}.` : ""}`, "", ...p.lines, ""])].join("\n").trimEnd());
  return { text: `---\n${YAML.stringify(front, { lineWidth: 0 })}---\n${body}`, moved };
}

/** Back from the file: tokens, and every part written as a list. */
export function readFile_(text) {
  const { front, body } = split(text), num = (v) => (v === undefined ? undefined : parseFloat(v));
  const colors = Object.entries(front.colors ?? {}).map(([name, value]) => ({ name, value: String(value) })), type = Object.entries(front.typography ?? {}).map(([name, t]) => ({ name, family: t.fontFamily ?? "sans-serif", size: num(t.fontSize), weight: +t.fontWeight, line: num(t.lineHeight), track: num(t.letterSpacing) ?? 0, use: t.use }));
  const parts = body.split(/\n(?=### )/).flatMap((block) => { const lines = block.split("\n"), at = lines.findIndex((l) => l.startsWith("- part:")); if (at < 0) return []; let to = at; while (to < lines.length && /^\s*- /.test(lines[to])) to++; const list = lines.slice(at, to), { root, strange } = fromLines(list); return [{ title: lines[0].slice(4), lines: list, root, strange }]; });
  return { colors, type, parts, components: Object.keys(front.components ?? {}).length, rounded: Object.keys(front.rounded ?? {}).length, spacing: Object.keys(front.spacing ?? {}).length };
}

if (process.argv[1]?.endsWith("fill/file.mjs")) {
  const home = resolve(process.argv[2]), id = JSON.parse(readFileSync(join(home, "plan.sweep.json"), "utf8")).id, source = readFileSync(join(WEB, "references", id, "DESIGN.md"), "utf8"), c = compile(home, split(source).front);
  if (c.wrong.length) { console.error(c.wrong.join("\n")); process.exit(1); }
  const { text, moved } = fileOf(source, c); writeFileSync(join(home, "DESIGN.after.md"), text); writeFileSync(join(home, "moved.md"), moved.join("\n\n") + "\n");
  const before = readFile_(source), after = readFile_(text), look = looksUp(after), strange = after.parts.flatMap((p) => p.strange); if (strange.length) { console.error("not understood:", strange.join("\n")); process.exit(1); }
  const front = split(text).front, parts = after.parts.map((p) => { const from = c.parts.find((x) => x.title.en === p.title); return { name: from.name, title: from.title, use: from.use, screen: from.screen, crop: from.crop, w: from.w, h: from.h, on: from.on, times: from.times, stands: from.stands, lines: p.lines, html: drawInside(p.root, { ...look, slot: (word) => from.slots[word] }) }; });
  const count = (f) => ({ colors: f.colors.length, type: f.type.length, rounded: f.rounded, components: f.components, parts: f.parts.length }), of = (list, name) => list.find((x) => x.name === name);
  writeFileSync(join(home, "after.json"), JSON.stringify({ id, name: front.name, read: c.read, before: count(before), after: count(after), look: c.look,
    colors: c.colors.map((x) => ({ name: x.name, value: of(after.colors, x.name).value, role: x.role, use: x.use, area: Math.round(x.area * 1000) / 1000, letters: Math.round(x.letters * 1000) / 1000 })), type: c.type.map((t) => ({ ...of(after.type, t.name), use: t.use, share: Math.round(t.share * 1000) / 1000 })), layout: c.layout, states: c.states, parts, pictures: c.pictures, controls: front.components }, null, 1) + "\n");
  const cell = (p) => { const k = Math.min(1, 570 / p.w), size = `width:${p.w * k}px;height:${p.h * k}px`; return `<section><h2>${p.title.ko}<small>${p.use.ko}</small></h2><div class="two"><figure><figcaption>사이트</figcaption><img src="${p.crop}" style="${size}" alt=""></figure><figure><figcaption>파일의 글만 보고 그린 것</figcaption><div class="fit" style="${size}"><div style="width:${p.w}px;transform:scale(${k});transform-origin:0 0;background:${p.on}">${p.html}</div></div></figure></div><details><summary>파일에 적힌 글</summary><pre>${p.lines.join("\n").replace(/</g, "&lt;")}</pre></details></section>`; };
  writeFileSync(join(home, "parts.html"), `<!doctype html><html lang="ko"><meta charset="utf-8"><title>${front.name}, 부품</title><style>body{font:15px/1.55 Pretendard,system-ui,sans-serif;margin:36px;background:#eef0f4;color:#14161a;word-break:keep-all}h1{font-size:24px;margin:0 0 4px}h1+p{margin:0 0 28px;color:#5b6270}h2{font-size:17px;margin:0 0 10px}small{display:block;font-weight:400;font-size:14px;color:#5b6270}section{margin:0 0 34px}.two{display:flex;gap:32px;align-items:flex-start}figure{margin:0}figcaption{color:#767d8a;font-size:13px;margin-bottom:6px}.fit{overflow:hidden}details{margin-top:8px;color:#5b6270}pre{font:12px/1.6 ui-monospace,monospace;white-space:pre-wrap}</style><h1>${front.name}</h1><p>왼쪽은 ${c.read.replace(/-/g, ".")}에 찍은 사이트, 오른쪽은 DESIGN.md에 적힌 글만 보고 스크립트가 그린 것입니다. 그림과 아이콘은 회색 자리로, 이 컴퓨터에 없는 서체는 Pretendard로 그렸습니다.</p>${parts.map(cell).join("")}</html>`);
  const browser = await launchBrowser(), page = await browser.newPage({ viewport: { width: 1260, height: 900 }, deviceScaleFactor: 1.5 }); await page.goto(`file://${join(home, "parts.html")}`); await page.waitForTimeout(500); await page.screenshot({ path: join(home, "parts.png"), fullPage: true });
  const over = await page.evaluate(() => [...document.querySelectorAll("section")].map((s) => { const f = s.querySelector(".fit"), d = f.firstElementChild; return [s.querySelector("h2").firstChild.data, Math.round(d.firstElementChild.getBoundingClientRect().height - f.getBoundingClientRect().height)]; })); await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 4000))]);
  console.log(`${id}: ${JSON.stringify(count(before))} → ${JSON.stringify(count(after))}; higher or lower than the site by px: ${over.filter(([, v]) => Math.abs(v) > 2).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`); process.exit(0);
}
