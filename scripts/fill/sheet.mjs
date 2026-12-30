#!/usr/bin/env node
/**
 * The test of a sweep: every part drawn from its data alone, beside its cut from the site.
 *
 *   node scripts/fill/sheet.mjs <folder with sweep/> [--out parts.html] [--screens a,b] [--parts home:3,7;login-phone:2]
 *
 * Pictures and signs are drawn as plain areas in their own tone: their files are the company's. Each part gets a number, the
 * share of its area outside pictures where the drawing differs from the cut, so that the worst are looked at first.
 */
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launchBrowser } from "../../web/scripts/lib/open-browser.mjs";
import { WEB } from "./page-model.mjs";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const corner = (r) => (r === undefined ? "" : `border-radius:${String(r).split(" ").map((v) => `${v}px`).join(" ")};`);
const edge = (l) => { if (!l) return ""; const s = l.split(" | "); return s.length === 1 ? `border:${l};` : s.map((v, i) => (v === "0" ? "" : `border-${["top", "right", "bottom", "left"][i]}:${v};`)).join(""); };
const place = ([x, y, w, h]) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;

/** A part as HTML, from nothing but its tree: every box and every line of text at its place, in the order of the painting. */
export function draw(tree) {
  const out = [];
  (function walk(n, opacity) {
    const o = n.opacity ?? opacity, [x, y, w, h] = n.box;
    // Cut by the box around it, with that box's corners.
    let clip = ""; if (n.cut) { const c = n.cut.box; clip = `clip-path:inset(${[c[1] - y, x + w - c[0] - c[2], y + h - c[1] - c[3], c[0] - x].map((v) => `${Math.max(0, Math.round(v * 10) / 10)}px`).join(" ")}${n.cut.radius ? ` round ${String(n.cut.radius).split(" ").map((v) => `${v}px`).join(" ")}` : ""});`; }
    const look = `${n.fill ? `background-color:${n.fill};` : ""}${n.gradient ? `background-image:${n.gradient};` : ""}${edge(n.line)}${n.shadow ? `box-shadow:${n.shadow};` : ""}`;
    const turned = n.turn ? `transform:matrix(${n.turn.split(" ").join(",")},0,0);` : "", layers = n.layers ? `border:${n.edge}px solid transparent;background-clip:${n.layers[0]};background-origin:${n.layers[1]};` : "";
    if (look) out.push([n.z, `<i style="${place(n.box)}${corner(n.radius)}${look}${layers}${turned}${clip}${o < 1 ? `opacity:${o};` : ""}"></i>`]);
    if (n.picture) { const sign = Boolean(n.shape); if (sign) out.push([n.z + 0.4, `<i data-p style="${place(n.box)}${n.ground ? `background:${n.ground};${corner(n.radius)}` : ""}${clip}"></i>`]); out.push([n.z + 0.5, `<i data-p class="${sign ? "sign" : ""}" style="${place(sign && n.shape ? n.shape : n.box)}${sign ? `color:${n.tone ?? n.ink ?? "#889"};` : `background:${n.tone ?? n.ink ?? "#ccd"};`}${corner(n.ground ? 12 : sign ? Math.min(3, (n.shape ?? n.box)[2] / 3) : n.radius)}${clip}${o < 1 ? `opacity:${o};` : ""}"></i>`]); }
    const t = n.text;
    for (const [lx, ly, lw, lh, words, z] of t?.runs ?? []) {
      let cut = ""; if (n.cut) { const c = n.cut.box; cut = `clip-path:inset(${[c[1] - ly, lx + lw - c[0] - c[2], ly + lh - c[1] - c[3], c[0] - lx].map((v) => `${v > 0 ? Math.round(v * 10) / 10 : -4}px`).join(" ")});`; }
      out.push([z, `<b style="left:${lx}px;top:${ly}px;height:${lh}px;font:${t.weight} ${t.size}px/${lh}px ${t.family.split(", ").map((f) => (/^(?:sans-serif|serif|monospace|system-ui|-apple-system)$/.test(f) ? f : `'${f}'`)).join(",")},Pretendard,sans-serif;letter-spacing:${t.track}px;color:${t.color ?? "transparent"};${t.deco ? `text-decoration:${t.deco};` : ""}${cut}${o < 1 ? `opacity:${o};` : ""}">${esc(words)}</b>`]);
    }
    for (const c of n.children ?? []) walk(c, o);
  })(tree, 1);
  return out.sort((a, b) => a[0] - b[0]).map(([, html]) => html).join("");
}
export const PART_CSS = ".part{position:relative;overflow:hidden;box-sizing:content-box}.part>*{position:absolute;box-sizing:border-box;margin:0}.part>b{white-space:pre;width:max-content}.part>.sign{background:currentColor;opacity:.8}";
export const partHtml = (p) => `<div class="part" data-part style="width:${p.w}px;height:${p.h}px;background:${p.on === "picture" ? "#dfe3ea" : p.on}">${draw(p.tree)}</div>`;

if (process.argv[1]?.endsWith("fill/sheet.mjs")) {
  const args = process.argv.slice(2), home = resolve(args[0]), opt = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; }, name = opt("--out") ?? "parts.html";
  const chosen = opt("--parts") ? Object.fromEntries(opt("--parts").split(";").map((s) => { const [screen, ids] = s.split(":"); return [screen, ids.split(",").map(Number)]; })) : null;
  const screens = (opt("--screens")?.split(",") ?? (chosen ? Object.keys(chosen) : readdirSync(join(home, "sweep")))).filter((s) => existsSync(join(home, "sweep", s, "sweep.json")));
  const sheets = screens.map((id) => { const d = JSON.parse(readFileSync(join(home, "sweep", id, "sweep.json"), "utf8")); return { id, d, parts: chosen ? chosen[id].map((n) => d.parts.find((p) => p.id === n)).filter(Boolean) : d.parts }; });
  const cell = (id, p) => { const k = Math.min(1, 560 / p.w), w = p.w * k, h = p.h * k; return `<section id="${id}-${p.id}"><h2>${p.id} · ${esc(p.kind)}${p.n > 1 ? ` ×${p.n}` : ""}<small>${p.w} × ${p.h}${p.stands ? ` · ${p.stands.beside} beside each other${p.stands.across !== undefined ? `, ${p.stands.across} apart` : ""}${p.stands.down !== undefined ? `, ${p.stands.down} below` : ""}` : ""}</small><em data-m="${id}-${p.id}"></em></h2><div class="two"><figure><img src="sweep/${id}/parts/${p.id}.png" style="width:${w}px;height:${h}px" alt=""><figcaption>the site</figcaption></figure><figure><div class="fit" style="width:${w}px;height:${h}px"><div style="transform:scale(${k});transform-origin:0 0;width:${p.w}px">${partHtml(p)}</div></div><figcaption>from the data alone</figcaption></figure></div></section>`; };
  const html = (marks = {}) => `<!doctype html><html lang="ko"><meta charset="utf-8"><title>Parts of ${esc(sheets[0]?.d.page.title ?? "")}</title><style>body{font:14px/1.5 Pretendard,system-ui,sans-serif;margin:32px;background:#f3f4f6;color:#111}h1{font-size:20px;margin:36px 0 4px}h1+p{margin:0 0 20px;color:#667}h2{font-size:14px;margin:0 0 8px}small{font-weight:400;color:#777;margin-left:8px}em{font-style:normal;font-weight:400;color:#777;margin-left:8px}section{margin:0 0 28px}.two{display:flex;gap:28px;align-items:flex-start}figure{margin:0}.fit{overflow:hidden}figcaption{color:#888;font-size:12px;margin-top:4px}${PART_CSS}</style>${sheets.map(({ id, d, parts }) => `<h1>${id}</h1><p>${esc(d.asked)} · ${d.page.width} wide · read ${d.read.slice(0, 10)} · letters in a face this machine has; pictures as areas in their tone</p>${parts.map((p) => cell(id, p)).join("")}`).join("")}`.replace(/<em data-m="([^"]+)"><\/em>/g, (_, k) => (marks[k] === undefined ? "" : marks[k] === null ? "<em>not compared: nearly all of it is a picture</em>" : `<em>${marks[k].off}% off, on the ${marks[k].of}% of it that is not a picture</em>`));
  writeFileSync(join(home, name), html());

  const sharp = createRequire(join(WEB, "package.json"))("sharp"), browser = await launchBrowser(), page = await browser.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 }), marks = {};
  for (const { id, parts } of sheets) for (const p of parts) {
    if (p.w * p.h > 4e6) continue;
    await page.setContent(`<meta charset="utf-8"><style>body{margin:0}${PART_CSS}</style>${partHtml(p)}`); const w = Math.max(1, Math.floor(p.w)), h = Math.max(1, Math.floor(p.h));
    const holes = await page.evaluate(() => [...document.querySelectorAll("[data-p]")].map((e) => { const b = e.getBoundingClientRect(); return [b.x - 1, b.y - 1, b.width + 2, b.height + 2]; }));
    const raw = async (img) => (await sharp(img).removeAlpha().resize(w, h, { fit: "fill" }).blur(1.2).raw().toBuffer()), a = await raw(join(home, "sweep", id, "parts", `${p.id}.png`)), b = await raw(await page.locator("[data-part]").screenshot());
    const skip = new Uint8Array(w * h); for (const [x, y, bw, bh] of holes) for (let j = Math.max(0, Math.floor(y)); j < Math.min(h, y + bh); j++) for (let i = Math.max(0, Math.floor(x)); i < Math.min(w, x + bw); i++) skip[j * w + i] = 1;
    let off = 0, all = 0; for (let k = 0; k < w * h; k++) { if (skip[k]) continue; all++; if (Math.abs(a[k * 3] - b[k * 3]) + Math.abs(a[k * 3 + 1] - b[k * 3 + 1]) + Math.abs(a[k * 3 + 2] - b[k * 3 + 2]) > 60) off++; }
    marks[`${id}-${p.id}`] = all < w * h * 0.08 ? null : { off: Math.round((off / all) * 1000) / 10, of: Math.round((all / (w * h)) * 100) };
  }
  writeFileSync(join(home, name), html(marks));
  await page.setViewportSize({ width: 1260, height: 900 }); await page.goto(`file://${join(home, name)}`); await page.waitForTimeout(500);
  for (const { id } of sheets) { const top = await page.evaluate((id) => { const h = [...document.querySelectorAll("h1")], i = h.findIndex((e) => e.textContent === id), y = (e) => e.getBoundingClientRect().top + scrollY; return [y(h[i]) - 12, h[i + 1] ? y(h[i + 1]) - 12 : document.documentElement.scrollHeight]; }, id); await page.screenshot({ path: join(home, name.replace(/\.html$/, `-${id}.png`)), fullPage: true, clip: { x: 0, y: top[0], width: 1260, height: Math.min(top[1] - top[0], 15000) } }); }
  await browser.close();
  console.log(Object.entries(marks).filter(([, v]) => v).sort((a, b) => b[1].off - a[1].off).map(([k, v]) => `${k} ${v.off}%`).join(", "));
}
