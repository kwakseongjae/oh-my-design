#!/usr/bin/env node
// Reads a page the way a film editor would: which beats it has, how long each one holds the screen, what stands where, and
// what moves while one scrolls. Values are measured; the words and pictures of the page stay behind (words.json is kept only
// so that check.mjs can say when one of its sentences slipped into yours).
//
//   node read.mjs <url> [out folder = like/read]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { VIEWS, launch, mayRead, quiet, sheet } from "./common.mjs";

const [url, out = "like/read"] = process.argv.slice(2);
if (!url) { console.error("usage: read.mjs <url> [out folder]"); process.exit(2); }
const may = await mayRead(url);
if (!may.ok) { console.error(`${url} is not read: ${may.why}. Pick another page.`); process.exit(3); }
mkdirSync(join(out, "frames"), { recursive: true });
const browser = await launch(), r1 = (n) => Math.round(n * 10) / 10, r2 = (n) => Math.round(n * 100) / 100;

/** In the page: everything that is seen now, each thing under a number of its own. */
function seen() {
  const ids = (window.__omdIds ??= new WeakMap()), id = (e) => { if (!ids.has(e)) ids.set(e, (window.__omdN = (window.__omdN ?? 0) + 1)); return ids.get(e); }, W = innerWidth, H = innerHeight, out = [];
  const shown = (e) => { let o = 1; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === "hidden" || s.display === "none") return 0; o *= +s.opacity; } return o; };
  const ground = (x, y) => { for (const e of document.elementsFromPoint(x, y)) { const s = getComputedStyle(e), m = /rgba?\(([^)]+)\)/.exec(s.backgroundColor)?.[1].split(/[ ,/]+/).map(Number) ?? []; if ((m[3] ?? 1) > 0.5 && m.length) return `rgb(${m.slice(0, 3).join(", ")})`; } return "rgb(255, 255, 255)"; };
  for (const e of document.body.querySelectorAll("*")) {
    const r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W || r.width < 2 || r.height < 2) continue;
    const tag = e.tagName, s = getComputedStyle(e), own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim().length > 1);
    const box = { top: r.top, left: r.left, w: r.width, h: r.height };
    if (own && parseFloat(s.fontSize) >= 11 && !["SCRIPT", "STYLE", "NOSCRIPT"].includes(tag)) { const o = shown(e); if (o < 0.02) continue; out.push({ id: id(e), kind: "text", ...box, o, size: parseFloat(s.fontSize), weight: +s.fontWeight, line: parseFloat(s.lineHeight) || null, track: parseFloat(s.letterSpacing) || 0, align: s.textAlign, color: s.color, clip: s.webkitBackgroundClip === "text" || s.backgroundClip === "text", press: !!e.closest("a,button"), text: e.textContent.replace(/\s+/g, " ").trim().slice(0, 400) }); }
    else if (["IMG", "VIDEO", "CANVAS"].includes(tag) || (/url\(/.test(s.backgroundImage) && r.width * r.height > 0.03 * W * H)) { if (r.width * r.height < 0.012 * W * H) continue; const o = shown(e); if (o < 0.02) continue; out.push({ id: id(e), kind: tag === "VIDEO" ? "film" : tag === "CANVAS" ? "drawing" : "picture", ...box, o }); }
    else if (e.scrollWidth > e.clientWidth * 1.3 && /auto|scroll/.test(s.overflowX) && e.children.length && r.height > 120) out.push({ id: id(e), kind: "rail", ...box, o: 1, cards: Math.max(e.children.length, e.firstElementChild?.children.length ?? 0) });
  }
  return { y: scrollY, height: document.documentElement.scrollHeight, ground: ground(3, H * 0.5), items: out };
}

const report = { url, read: new Date().toISOString().slice(0, 10), robots: may.why, views: {} }, words = new Set();
for (const [name, view] of Object.entries(VIEWS)) {
  const context = await browser.newContext({ ...view, locale: process.env.LOCALE || undefined }), page = await context.newPage(), { width: W, height: H } = view.viewport;
  const answer = await page.goto(url, { waitUntil: "load", timeout: 90000 }).catch((e) => ({ status: () => 0, e })); if (answer.status() >= 400 || !answer.status()) { console.error(`${url} answered ${answer.status() || answer.e}. It is not read.`); process.exit(3); }
  await page.waitForTimeout(2500);
  // Once down and up again, so that what loads late is there.
  const far = async () => page.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < (await far()); y += H * 0.9) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(160); } await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(1200); await quiet(page);
  const step = Math.round(H / 4), tracks = new Map(), shots = []; let height = await far();
  for (let y = 0, k = 0; y <= height - H && k < 220; y += step, k++) {
    await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(200); if (k % 6 === 1) await quiet(page); const now = await page.evaluate(seen); height = now.height; const file = join(out, "frames", `${name}-${String(k).padStart(3, "0")}.jpg`); await page.screenshot({ path: file, type: "jpeg", quality: 62, scale: "css" }); shots.push({ y: now.y, ground: now.ground, file });
    for (const { id, top, left, w, h, o, ...what } of now.items) { const t = tracks.get(id) ?? { ...what, at: [] }; Object.assign(t, what); t.at.push({ y: now.y, top, left, w, h, o }); tracks.set(id, t); if (what.text && what.text.length > 3) words.add(what.text); }
  }
  await context.close();

  /* ── tracks: what stays while the page goes on is pinned; what grows, fades or slides says by how much ── */
  const all = [...tracks.values()].map((t) => {
    const mid = t.at.reduce((a, b) => (Math.abs(b.top + b.h / 2 - H / 2) < Math.abs(a.top + a.h / 2 - H / 2) ? b : a)), full = t.at.filter((a) => a.o > 0.6), place = full[0] ?? mid;
    const held = t.at.slice(1).filter((a, i) => Math.abs(a.top - t.at[i].top) < step * 0.35 && a.y > t.at[i].y).length * step / H, size = t.at.map((a) => a.w), fade = t.at.map((a) => a.o), moves = [];
    if (held >= 0.5) moves.push(`stays for ${r1(held)} screens`); const grow = size.at(-1) / size[0]; if (t.kind !== "text" && Math.max(...size) / Math.min(...size) > 1.15) moves.push(`width ×${r2(Math.max(...size) / Math.min(...size))} (${grow > 1 ? "grows" : "shrinks"})`); if (Math.min(...fade) < 0.5 && Math.max(...fade) > 0.9) moves.push(fade[0] < fade.at(-1) ? "fades in" : "fades out"); const slide = t.at.map((a) => a.left); if (held >= 0.3 && Math.max(...slide) - Math.min(...slide) > W * 0.3) moves.push("slides sideways");
    return { ...t, doc: place.y + place.top, mid, held, moves };
  });
  const fixed = (t) => t.held > (height / H) * 0.6, letters = new Map(); for (const t of all) if (t.kind === "text" && t.size >= 12) letters.set(Math.round(t.size), (letters.get(Math.round(t.size)) ?? 0) + Math.min(t.text.length, 200)); const body_ = [...letters].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 16, tall = [...letters.keys()].sort((a, b) => b - a); let big = Math.max(19, Math.min(name === "phone" ? 26 : 36, Math.max(body_ * 1.4, (tall[1] ?? tall[0] ?? 26) * 0.7)));
  const linesOf = () => all.filter((t) => t.kind === "text" && !fixed(t) && t.size >= big && t.text.length > 2 && !t.press).sort((a, b) => a.doc - b.doc);
  /* ── beats: a big line begins one; lines close together are one line ── */
  const startsOf = (titles) => { const starts = []; for (const t of titles) { const last = starts.at(-1); if (last && t.doc - last.end < H * 0.45) { last.titles.push(t); last.end = Math.max(last.end, t.doc + t.mid.h); } else starts.push({ titles: [t], from: t.doc, end: t.doc + t.mid.h }); } return starts; };
  // Some sites whisper: when the beats come out too long, smaller titles count as well.
  let starts = startsOf(linesOf()); while (height / H / Math.max(1, starts.length) > 2.4 && big > Math.max(17, body_ * 1.15)) { big = Math.max(17, big * 0.88); starts = startsOf(linesOf()); if (big === 17) break; }
  const small = all.filter((t) => t.kind === "text" && t.size < 13).map((t) => t.doc).sort((a, b) => a - b), body = height - H, lastBig = starts.at(-1)?.end ?? 0;
  const beats = starts.map((s, i) => {
    const from = i ? Math.max(starts[i - 1].end, s.from - H * 0.55) : 0, next = starts[i + 1], to = next ? Math.max(s.end, next.from - H * 0.55) : Math.min(height, lastBig + H * 1.2), inside = all.filter((t) => !fixed(t) && t.doc + t.mid.h / 2 >= from && t.doc + t.mid.h / 2 < to), lead = s.titles.reduce((a, b) => (b.size > a.size ? b : a));
    const shot = shots.reduce((a, b) => (Math.abs(b.y + H * 0.42 - (lead.doc + lead.mid.h / 2)) < Math.abs(a.y + H * 0.42 - (lead.doc + lead.mid.h / 2)) ? b : a)), type = (t) => ({ px: t.size, weight: t.weight, ...(t.line ? { line: r2(t.line / t.size) } : {}), ...(t.track ? { track: `${r2(t.track / t.size)}em` } : {}), align: t.align === "start" ? "left" : t.align, color: t.color, lines: Math.max(1, Math.round(t.mid.h / (t.line || t.size * 1.2))), words: t.text.split(" ").length, ...(t.clip ? { filledWith: "picture or gradient" } : {}), ...(t.moves.length ? { moves: t.moves } : {}) });
    const text = inside.filter((t) => t.kind === "text" && !s.titles.includes(t)), figure = text.filter((t) => t.size >= big * 0.75 && /\d/.test(t.text) && t.text.length < 16), kicker = text.filter((t) => t.size < lead.size && t.doc < lead.doc && lead.doc - t.doc < H * 0.12 && t.text.length < 40).slice(-1)[0], copy = text.filter((t) => t.size >= 13 && t.text.length > 60);
    const media = inside.filter((t) => ["picture", "film", "drawing"].includes(t.kind)).sort((a, b) => b.mid.w * b.mid.h - a.mid.w * a.mid.h).slice(0, 5).map((t) => ({ kind: t.kind, wide: r2(t.mid.w / W), high: r2(t.mid.h / H), left: r2(t.mid.left / W), ...(t.moves.length ? { moves: t.moves } : {}) })), rail = inside.find((t) => t.kind === "rail");
    return { n: i + 1, from: Math.round(from), at: shot.y, screens: r1((to - from) / H), ground: shot.ground, title: type(lead), ...(kicker ? { kicker: type(kicker) } : {}), ...(figure.length ? { figures: figure.length, figure: type(figure[0]) } : {}), ...(copy.length ? { copy: { ...type(copy[0]), blocks: copy.length } } : {}), ...(rail ? { rail: { cards: rail.cards } } : {}), buttons: text.filter((t) => t.press && t.size < 20).length, media, frame: shot.file };
  }).filter((b) => b.screens >= 0.25);
  report.views[name] = { width: W, height: H, screens: r1(height / H), smallPrintFrom: small.length ? Math.round(small[Math.floor(small.length * 0.5)]) : null, beats };
  await sheet(browser, join(out, `${name}.jpg`), beats.map((b) => ({ src: b.frame, label: `${b.n} · ${b.screens} screens` })), name === "phone" ? { width: 230, cols: 8 } : { width: 460, cols: 4 });
}
await browser.close();

writeFileSync(join(out, "beats.json"), JSON.stringify(report, null, 1) + "\n"); writeFileSync(join(out, "words.json"), JSON.stringify([...words]) + "\n");
const line = (b) => `| ${b.n} | ${b.screens} | ${b.ground.replace(/rgb\(|\)/g, "")} | ${b.title.px}/${b.title.weight} ${b.title.align}, ${b.title.lines} line${b.title.lines > 1 ? "s" : ""}${b.title.filledWith ? ", filled with a gradient" : ""}${b.title.moves ? ` (${b.title.moves.join(", ")})` : ""} | ${[b.kicker && "small line above", b.figures && `${b.figures} big figures ${b.figure.px}px`, b.copy && `${b.copy.blocks} × copy ${b.copy.px}px`, b.rail && `rail of ${b.rail.cards} cards`, b.buttons && `${b.buttons} links`].filter(Boolean).join("; ") || "–"} | ${b.media.map((m) => `${m.kind} ${Math.round(m.wide * 100)}×${Math.round(m.high * 100)}%${m.moves ? ` (${m.moves.join(", ")})` : ""}`).join("; ") || "–"} |`;
writeFileSync(join(out, "beats.md"), `# The beats of ${url}\n\nRead ${report.read}. ${may.why}. Heights are in screens; a medium is given as its share of the screen.\n` + Object.entries(report.views).map(([n, v]) => `\n## ${n}, ${v.width} × ${v.height}, ${v.screens} screens\n\n| | screens | ground | title | beside it | pictures |\n|---|---|---|---|---|---|\n${v.beats.map(line).join("\n")}\n`).join(""));
console.log(`${url}\n${may.why}\n` + Object.entries(report.views).map(([n, v]) => `${n}: ${v.beats.length} beats over ${v.screens} screens, ${join(out, n + ".jpg")}`).join("\n") + `\nthe table: ${join(out, "beats.md")}`);
