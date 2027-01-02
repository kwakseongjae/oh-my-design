#!/usr/bin/env node
// Reads a page the way a film editor would: which beats it has, how long each one holds the screen, what stands where, and
// what moves while one scrolls. Values are measured; the words and pictures of the page stay behind (words.json is kept only
// so that check.mjs can say when one of its sentences slipped into yours).
//
//   node read.mjs <url> [out folder = like/read]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MAX_SCREENS, SHARED, VIEWS, depth, launch, mark, noGlide, quiet, reader, rests, sheet, short, stop, visit, warm } from "./common.mjs";

const [url, out = "like/read"] = process.argv.slice(2);
if (!/^https?:\/\//.test(url ?? "")) stop("usage: read.mjs <https://…> [out folder]");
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

/** What came back from a page is taken as numbers and as words of a list, never as it stands: beats.md is read by an agent. */
const KINDS = ["text", "film", "drawing", "picture", "rail"], COLOUR = /^(?:rgba?|hsla?|lab|lch|oklab|oklch|color)\((?:srgb|srgb-linear|display-p3|none|e-|[\d.,%/ -])*\)$/;
const num = (v, most = 1e6) => (Number.isFinite(Number(v)) ? Math.min(most, Math.max(-most, Number(v))) : 0), colour = (v) => (typeof v === "string" && v.length < 90 && COLOUR.test(v) ? v : "rgb(255, 255, 255)");
const taken = (now) => ({ y: num(now?.y), ground: colour(now?.ground), items: (Array.isArray(now?.items) ? now.items : []).slice(0, 800).filter((i) => KINDS.includes(i?.kind)).map((i) => ({
  id: num(i.id, 1e9), kind: i.kind, top: num(i.top), left: num(i.left), w: num(i.w), h: num(i.h), o: num(i.o, 1), ...(i.kind === "rail" ? { cards: num(i.cards, 999) } : {}),
  ...(i.kind === "text" ? { size: num(i.size, 999), weight: num(i.weight, 1000), line: num(i.line, 2000) || null, track: num(i.track, 99), align: ["left", "right", "center", "justify", "start", "end"].includes(i.align) ? i.align : "left", color: colour(i.color), clip: i.clip === true, press: i.press === true, text: String(i.text).slice(0, 400) } : {}) })) });

const known = []; // the titles of the phone's beats: a beat has one number, whichever width it is seen at
const report = { url, read: new Date().toISOString().slice(0, 10), robots: "", hosts: [], views: {} }, words = new Map(), hosts = new Set();
for (const [name, view] of Object.entries(VIEWS)) {
  const page = await reader(browser, view), context = page.context(), { width: W, height: H } = view.viewport;
  page.on("request", (r) => { if (/image|media|font/.test(r.resourceType()) && /^https?:/.test(r.url())) { const host = new URL(r.url()).hostname; if (!SHARED.test(host)) hosts.add(host); } });
  const found = await visit(page, url); report.url = found.url; report.robots = found.why; await noGlide(page); await warm(page, 160); await quiet(page);
  const step = Math.round(H / 4), tracks = new Map(), shots = []; let height = await depth(page), y = 0;
  for (let k = 0; k < MAX_SCREENS * 4 + 2; k++) {
    await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(200); if (k % 6 === 1) await quiet(page);
    const now = taken(await page.evaluate(seen)), file = join(out, "frames", `${name}-${String(k).padStart(3, "0")}.jpg`); height = await depth(page);
    await page.screenshot({ path: file, type: "jpeg", quality: 62, scale: "css" }); shots.push({ y: now.y, ground: now.ground, file });
    for (const { id, top, left, w, h, o, ...what } of now.items) { const t = tracks.get(id) ?? { ...what, at: [] }; Object.assign(t, what); t.at.push({ y: now.y, top, left, w, h, o }); tracks.set(id, t); if (what.text && what.text.length > 1 && words.size < 5000) words.set(what.text, Math.max(what.size, words.get(what.text) ?? 0)); }
    if (y >= height - H) break; y = Math.min(y + step, height - H);
  }

  /* ── tracks: what stays while the page goes on is pinned; what grows, fades or slides says by how much ── */
  const all = [...tracks.values()].slice(0, 20000).map((t) => {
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
  let starts = startsOf(linesOf()); while ((!starts.length || height / H / starts.length > 2.4) && big > (starts.length ? Math.max(17, body_ * 1.15) : 13)) { big = Math.max(13, big * 0.88); starts = startsOf(linesOf()); }
  if (!starts.length) stop(`${short(report.url)} has no titles at ${W} px, so no beats to follow. Pick a page that tells its story while one scrolls.`, 4);
  const small = all.filter((t) => t.kind === "text" && t.size < 13).map((t) => t.doc).sort((a, b) => a - b), lastBig = starts.at(-1).end;
  // The last beat ends with its last large picture; what follows is the foot of the page.
  const lastSeen = Math.max(lastBig + H * 1.2, ...all.filter((t) => ["picture", "film", "drawing"].includes(t.kind) && !fixed(t) && t.doc > lastBig && t.mid.h > H * 0.3).map((t) => t.doc + t.mid.h));
  let lastN = 0; const beats = starts.map((s, i) => {
    const from = i ? Math.max(starts[i - 1].end, s.from - H * 0.55) : 0, next = starts[i + 1], to = next ? Math.max(s.end, next.from - H * 0.55) : Math.min(height, lastSeen), inside = all.filter((t) => !fixed(t) && t.doc + t.mid.h / 2 >= from && t.doc + t.mid.h / 2 < to), lead = s.titles.reduce((a, b) => (b.size > a.size ? b : a));
    const shot = shots.reduce((a, b) => (Math.abs(b.y + H * 0.42 - (lead.doc + lead.mid.h / 2)) < Math.abs(a.y + H * 0.42 - (lead.doc + lead.mid.h / 2)) ? b : a)), type = (t) => ({ px: t.size, weight: t.weight, ...(t.line ? { line: r2(t.line / t.size) } : {}), ...(t.track ? { track: `${r2(t.track / t.size)}em` } : {}), align: t.align === "start" ? "left" : t.align, color: t.color, lines: Math.max(1, Math.round(t.mid.h / (t.line || t.size * 1.2))), words: t.text.split(" ").length, ...(t.clip ? { filledWith: "picture or gradient" } : {}), ...(t.moves.length ? { moves: t.moves } : {}) });
    const text = inside.filter((t) => t.kind === "text" && !s.titles.includes(t)), figure = text.filter((t) => t.size >= big * 0.75 && /\d/.test(t.text) && t.text.length < 16), kicker = text.filter((t) => t.size < lead.size && t.doc < lead.doc && lead.doc - t.doc < H * 0.12 && t.text.length < 40).slice(-1)[0], copy = text.filter((t) => t.size >= 13 && t.text.length > 60);
    const media = inside.filter((t) => ["picture", "film", "drawing"].includes(t.kind)).sort((a, b) => b.mid.w * b.mid.h - a.mid.w * a.mid.h).slice(0, 5).map((t) => ({ kind: t.kind, wide: r2(t.mid.w / W), high: r2(t.mid.h / H), left: r2(t.mid.left / W), ...(t.moves.length ? { moves: t.moves } : {}) })), rail = inside.find((t) => t.kind === "rail");
    const names = s.titles.map((t) => mark(t.text)), same = known.find((k) => !k.taken && k.names.some((x) => names.includes(x))); let n = i + 1; if (name === "phone") known.push({ n, names }); else { if (same) { same.taken = true; n = same.n; } else n = r1(lastN + (Number.isInteger(lastN) ? 0.5 : 0.1)); } lastN = n;
    return { n, mark: mark(lead.text), from: Math.round(from), at: shot.y, screens: r1((to - from) / H), ground: shot.ground, title: type(lead), ...(kicker ? { kicker: type(kicker) } : {}), ...(figure.length ? { figures: figure.length, figure: type(figure[0]) } : {}), ...(copy.length ? { copy: { ...type(copy[0]), blocks: copy.length } } : {}), ...(rail ? { rail: { cards: rail.cards } } : {}), buttons: text.filter((t) => t.press && t.size < 20).length, media, frame: shot.file };
  }).filter((b) => b.screens >= 0.25).slice(0, 120);
  const rest = await rests(page, beats.map((b) => b.mark)); for (const b of beats) { const near = (rest[b.mark] ?? []).map((y, nth) => ({ y, nth, off: Math.abs(y - b.at - H * 0.4) })).sort((p, q) => p.off - q.off)[0]; if (near?.off < H * 1.5) Object.assign(b, { rest: near.y, nth: near.nth }); } await context.close();
  report.views[name] = { width: W, height: H, screens: r1(height / H), smallPrintFrom: small.length ? Math.round(small[Math.floor(small.length * 0.5)]) : null, beats };
  await sheet(browser, join(out, `${name}.jpg`), beats.map((b) => ({ src: b.frame, label: `${b.n} · ${b.screens} screens` })), name === "phone" ? { width: 230, cols: 8 } : { width: 460, cols: 4 });
}
await browser.close();

report.hosts = [...hosts].sort(); writeFileSync(join(out, "beats.json"), JSON.stringify(report, null, 1) + "\n"); writeFileSync(join(out, "words.json"), JSON.stringify([...words]) + "\n");
const line = (b) => `| ${b.n} | ${b.screens} | ${b.ground.replace(/rgb\(|\)/g, "")} | ${b.title.px}/${b.title.weight} ${b.title.align}, ${b.title.lines} line${b.title.lines > 1 ? "s" : ""}${b.title.filledWith ? ", filled with a gradient" : ""}${b.title.moves ? ` (${b.title.moves.join(", ")})` : ""} | ${[b.kicker && "small line above", b.figures && `${b.figures} big figures ${b.figure.px}px`, b.copy && `${b.copy.blocks} × copy ${b.copy.px}px`, b.rail && `rail of ${b.rail.cards} cards`, b.buttons && `${b.buttons} links`].filter(Boolean).join("; ") || "–"} | ${b.media.map((m) => `${m.kind} ${Math.round(m.wide * 100)}×${Math.round(m.high * 100)}%${m.moves ? ` (${m.moves.join(", ")})` : ""}`).join("; ") || "–"} |`;
writeFileSync(join(out, "beats.md"), `# The beats of ${short(report.url)}\n\nRead ${report.read}. ${report.robots}. Heights are in screens; a medium is given as its share of the screen. A beat has the same number at both widths; 9.5 is one that only the wide page has.\n` + Object.entries(report.views).map(([n, v]) => `\n## ${n}, ${v.width} × ${v.height}, ${v.screens} screens\n\n| | screens | ground | title | beside it | pictures |\n|---|---|---|---|---|---|\n${v.beats.map(line).join("\n")}\n`).join(""));
console.log(`${short(report.url)}\n${report.robots}\n` + Object.entries(report.views).map(([n, v]) => `${n}: ${v.beats.length} beats over ${v.screens} screens, ${join(out, n + ".jpg")}`).join("\n") + `\nthe table: ${join(out, "beats.md")}`);
if (report.views.phone.beats.length < 4) console.log("Few beats: this page is a list or a single screen, not a story told while one scrolls. Another page of the same site (a product, a feature) gives more to follow.");
