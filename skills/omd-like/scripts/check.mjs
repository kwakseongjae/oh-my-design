#!/usr/bin/env node
// Holds your page against the one you read: nothing of theirs in it, nothing broken in it, and the beats side by side.
//
//   node check.mjs [like/index.html] [read folder = like/read] [out = like/check]
// Sections carry data-n="<number of the beat in beats.md>". Look at <out>/beside.jpg, theirs on the left and yours on the right,
// and at <out>/scroll.jpg, yours every half screen.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { VIEWS, asUrl, depth, launch, noGlide, sheet, siteOf, stop } from "./common.mjs";

const [page_ = "like/index.html", read = "like/read", out = "like/check"] = process.argv.slice(2);
if (!/^https?:/.test(page_) && !existsSync(page_)) stop(`${page_} is not there. usage: check.mjs [like/index.html] [read folder] [out]`);
if (!existsSync(join(read, "beats.json"))) stop(`${read}/beats.json is not there: run read.mjs first`);
mkdirSync(join(out, "frames"), { recursive: true });
const theirs = JSON.parse(readFileSync(join(read, "beats.json"), "utf8")), words = JSON.parse(readFileSync(join(read, "words.json"), "utf8")), wrong = new Set(), note = new Set(), pairs = [];
const site = siteOf(new URL(theirs.url).hostname), hosts = new Set(theirs.hosts ?? []);

/* ── their words: a run of them, or a title as it stands ── */
const flat = (s) => s.toLowerCase().normalize("NFKC").replace(/[\p{P}\p{S}\s]+/gu, " ").trim(), EAST = /[\p{Script=Hangul}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;
const east = (s) => (s.match(EAST) ?? []).length > s.replace(/ /g, "").length / 2;
/** Runs of n words; in Korean, Japanese and Chinese, where a space says little, of n letters. */
const runs = (s, n, letters) => { const f = flat(s), parts = east(f) ? [...f.replace(/ /g, "")] : f.split(" "), size = east(f) ? letters : n, all = []; for (let i = 0; i + size <= parts.length; i++) all.push(parts.slice(i, i + size).join(east(f) ? "" : " ")); return all; };
const long = new Map(), near = new Map(), titles = new Map();
for (const [text, size] of words) { for (const r of runs(text, 7, 16)) long.set(r, text); for (const r of runs(text, 5, 11)) near.set(r, text); const f = flat(text); if (size >= 19 && (east(f) ? f.replace(/ /g, "").length >= 6 : f.split(" ").length >= 3)) titles.set(f, text); }
const copied = (text) => { const f = flat(text), hit = titles.get(f) ?? runs(text, 7, 16).map((r) => long.get(r)).find(Boolean); if (hit) return wrong.add(`their words: "${text.slice(0, 50)}" stands in their "${hit.slice(0, 50)}"`); const close = runs(text, 5, 11).map((r) => near.get(r)).find(Boolean); if (close) note.add(`close to their words, look: "${text.slice(0, 50)}"`); };

const browser = await launch();
for (const [name, view] of Object.entries(VIEWS)) {
  const context = await browser.newContext(view), page = await context.newPage(), { width: W, height: H } = view.viewport, source = theirs.views[name];
  page.on("pageerror", (e) => wrong.add(`${name}: script error: ${e.message}`));
  page.on("request", (r) => { if (!/^https?:/.test(r.url())) return; const host = new URL(r.url()).hostname; if (siteOf(host) === site || hosts.has(host)) wrong.add(`asks their host for ${r.url().slice(0, 90)}`); });
  const answer = await page.goto(asUrl(page_), { waitUntil: "load" }); if (answer && answer.status() >= 400) stop(`${page_} answered ${answer.status()}`, 1);
  await noGlide(page); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500);
  const total = await depth(page); for (let y = 0; y < total; y += H * 0.8) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(90); }
  const facts = await page.evaluate(() => {
    const own = [...document.body.querySelectorAll("*")].filter((e) => !["SCRIPT", "STYLE"].includes(e.tagName) && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())), pictures = [...document.images];
    return { over: document.documentElement.scrollWidth - innerWidth, lang: document.documentElement.lang, broken: pictures.filter((i) => !i.naturalWidth).map((i) => i.getAttribute("src")), alt: pictures.filter((i) => !i.hasAttribute("alt")).length, h1: [...document.querySelectorAll("h1")].filter((e) => e.textContent.trim()).length, text: own.map((e) => e.textContent.replace(/\s+/g, " ").trim()), tiny: own.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 11).length,
      beats: [...document.querySelectorAll("[data-n]")].map((e) => { const r = e.getBoundingClientRect(); return { n: +e.dataset.n, top: r.top + scrollY, h: r.height, hold: parseFloat(e.dataset.hold) || 0 }; }).filter((b) => b.h > 0) };
  });
  if (facts.over > 0) wrong.add(`${name}: ${facts.over}px wider than the screen`);
  if (facts.broken.length) wrong.add(`${name}: pictures that do not load: ${facts.broken.join(", ")}`);
  const known = new Set(Object.values(theirs.views).flatMap((v) => v.beats.map((b) => b.n))), strange = facts.beats.filter((b) => !known.has(b.n)).map((b) => b.n);
  if (strange.length) wrong.add(`data-n that no beat of theirs has: ${strange.join(", ")}`);
  if (facts.beats.length - strange.length < 3) wrong.add(`${name}: ${facts.beats.length - strange.length} sections answer a beat (data-n); that is not their rhythm yet`);
  if (name === "phone") {
    if (!facts.lang) wrong.add("<html> has no lang"); if (facts.h1 !== 1) wrong.add(`${facts.h1} h1 with words, one is right`); if (facts.alt) wrong.add(`${facts.alt} pictures without alt`); if (facts.tiny) note.add(`${facts.tiny} texts under 11px`);
    facts.text.forEach(copied);
  }
  note.add(`${name}: yours ${(total / H).toFixed(1)} screens, theirs ${source.screens}; beats ${facts.beats.map((b) => b.n).join(" ")}`);
  for (const b of facts.beats) {
    const t = source.beats.find((x) => x.n === b.n), y = b.hold ? b.top + (b.h - H) * 0.55 : b.top + b.h / 2 - H / 2, src = join(out, "frames", `${name}-${String(b.n).padStart(2, "0")}.jpg`);
    await page.evaluate((y) => scrollTo(0, y), Math.max(0, y)); await page.waitForTimeout(260); await page.screenshot({ path: src, type: "jpeg", quality: 74, scale: "css" });
    const frame = t && join(read, "frames", t.frame.split(/[\\/]/).pop()); if (frame && existsSync(frame)) pairs.push({ name, n: b.n, theirs: frame, yours: src, screens: [t.screens, +(b.h / H).toFixed(1)] });
  }
  // Yours every half screen: what a beat looks like on the way in and out, where words and pictures run into each other.
  const strip = [];
  for (let y = 0, k = 0; y < total - H + 1; y += H / 2, k++) { const src = join(out, "frames", `${name}-strip-${String(k).padStart(3, "0")}.jpg`); await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(110); await page.screenshot({ path: src, type: "jpeg", quality: 64, scale: "css" }); strip.push({ src, label: (y / H).toFixed(1) }); }
  await sheet(browser, join(out, name === "phone" ? "scroll.jpg" : "scroll-desktop.jpg"), strip, name === "phone" ? { width: 190, cols: 10 } : { width: 380, cols: 5 }); await context.close();
}
for (const name of Object.keys(VIEWS)) {
  const own = pairs.filter((p) => p.name === name).flatMap((p) => [{ src: p.theirs, label: `${p.n} · theirs, ${p.screens[0]}` }, { src: p.yours, label: `${p.n} · yours, ${p.screens[1]}` }]);
  if (own.length) await sheet(browser, join(out, name === "phone" ? "beside.jpg" : "beside-desktop.jpg"), own, name === "phone" ? { width: 230, cols: 8 } : { width: 470, cols: 4 });
}
await browser.close();
console.log([...wrong].map((w) => "WRONG  " + w).concat([...note].map((n) => "       " + n)).join("\n"));
console.log(wrong.size ? `\n${wrong.size} to put right` : `\nNothing wrong that a script can see. Now look at ${join(out, "beside.jpg")} and ${join(out, "scroll.jpg")}`); process.exit(wrong.size ? 1 : 0);
