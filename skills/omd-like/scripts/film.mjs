#!/usr/bin/env node
// The page you read and the page you made, scrolled beside each other, beat by beat. For showing with a link to the source.
//
//   node film.mjs [like/index.html] [--beats 1,3,5,6,8,end] [--names "apple.com,효자손"] [--beat 1.9] [--out like/film.mp4] [--read like/read]
// Both reach a beat at the same moment, whatever their lengths. "end" is the foot of yours. --left 1=0 moves theirs (px);
// --right 3=0.4 picks the moment of a beat of yours that holds the screen (0 to 1).
// Two phone screens, 1080 × 1350, 30 frames a second. Needs ffmpeg.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { asUrl, launch, noGlide, quiet, rests, stop, visit, warm } from "./common.mjs";

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; }, page_ = args[0]?.startsWith("--") || !args[0] ? "like/index.html" : args[0], read = opt("read", "like/read"), out = opt("out", "like/film.mp4"), each = +opt("beat", 1.9), FPS = 30;
try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); } catch { stop("ffmpeg is not here (macOS: brew install ffmpeg)"); }
if (!existsSync(join(read, "beats.json"))) stop(`${read}/beats.json is not there: run read.mjs first`); if (!/^https?:/.test(page_) && !existsSync(page_)) stop(`${page_} is not there`); if (!(each >= 0.5)) stop("--beat is seconds, 0.5 or more");
const report = JSON.parse(readFileSync(join(read, "beats.json"), "utf8")), source = report.views.phone, fix = (s) => Object.fromEntries((s ?? "").split(",").filter(Boolean).map((x) => x.split("=")).map(([k, v]) => [k, +v])), left = fix(opt("left")), right = fix(opt("right"));
const W = 430, BAR = 64, H = Math.round((1350 - BAR) * W / 538), [nameL, nameR = ""] = opt("names", new URL(report.url).hostname.replace(/^www\./, "")).split(","), browser = await launch();
const view = { viewport: { width: W, height: H }, deviceScaleFactor: 538 / W, isMobile: true, hasTouch: true, locale: process.env.LOCALE || undefined }, [a, b] = await Promise.all([0, 1].map(async () => (await browser.newContext(view)).newPage()));
await Promise.all([visit(a, report.url).then(() => noGlide(a)).then(() => warm(a, 220)).then(() => quiet(a)), b.goto(asUrl(page_), { waitUntil: "load" }).then(() => noGlide(b)).then(() => warm(b, 60))]);

/* ── where each beat lies, here: this screen is taller than the one that was read, so their titles are found again ── */
const ours = await b.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-n]")].map((e) => { const r = e.getBoundingClientRect(); return [+e.dataset.n, { top: r.top + scrollY, h: r.height, hold: !!e.dataset.hold }]; })));
const rest = await rests(a, source.beats.map((x) => x.mark).filter(Boolean)), both = source.beats.filter((x) => ours[x.n]).map((x) => x.n), asked = opt("beats")?.split(",").map((s) => s.trim()), chosen = asked ? [...new Set(asked.filter((s) => s !== "end").map(Number))] : both.slice(0, 9), strange = chosen.filter((n) => !both.includes(n));
if (strange.length) stop(`no such beat in both pages: ${strange.join(", ")}. There are ${both.join(", ")}`); if (chosen.length < 2) stop("a film needs two beats or more");
const beats = chosen.map((n) => {
  const s = source.beats.find((x) => x.n === n), o = ours[n], there = rest[s.mark]?.[s.nth], moved = there === undefined ? 0 : there - s.rest;
  return { l: left[n] ?? Math.max(0, s.at + moved), r: o.hold ? o.top + (o.h - H) * (right[n] ?? 0.5) : Math.max(0, o.top + o.h / 2 - H / 2), run: o.hold ? (o.h - H) * 0.36 : H * 0.12 };
});
if (!asked || asked.includes("end")) beats.push({ l: left.end ?? beats.at(-1).l, r: await b.evaluate(() => document.documentElement.scrollHeight - innerHeight), run: 0 });

/* ── round a beat both drift a little; between two they travel ── */
const T = beats.length * each, STAY = 0.58, ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const place = (t, key, drift) => {
  const i = Math.min(beats.length - 1, Math.floor(t / each)), k = t / each - i, here = beats[i], next = beats[i + 1], d = drift(here), from = here[key] - (i ? d / 2 : 0);
  if (!next) return from + d * Math.min(1, k * 1.2);
  const now = from + d * Math.min(1, k / STAY); return k < STAY ? now : now + (next[key] - drift(next) / 2 - (from + d)) * ease((k - STAY) / (1 - STAY));
};
const ffmpeg = (line, stdin) => {
  const p = spawn("ffmpeg", ["-y", "-loglevel", "error", ...line], { stdio: [stdin ? "pipe" : "ignore", "inherit", "inherit"] }), over = new Promise((ok, no) => { p.on("error", no); p.on("close", (code) => (code ? no(new Error(`ffmpeg ended with ${code}`)) : ok())); });
  over.catch(() => {}); p.stdin?.on("error", () => {}); return { over, put: (buf) => (p.stdin.write(buf) ? null : Promise.race([new Promise((ok) => p.stdin.once("drain", ok)), over.then(() => { throw new Error("ffmpeg ended too early"); })])), end: () => (p.stdin.end(), over) };
};
const shoot = async (page, key, drift, file) => {
  const f = ffmpeg(["-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-crf", "12", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-vf", "scale=538:1286", file], true);
  for (let i = 0; i < T * FPS; i++) { await page.evaluate((y) => { scrollTo(0, y); for (const v of document.querySelectorAll("video")) v.playbackRate = 0.4; window.__stage?.(); }, place(i / FPS, key, drift)); await page.waitForTimeout(8); await f.put(await page.screenshot({ type: "jpeg", quality: 94 })); }
  await f.end();
};
const tmp = out.replace(/\.mp4$/, ""), parts = [".left.mp4", ".right.mp4", ".bar.png"].map((s) => tmp + s);
try {
  await Promise.all([shoot(a, "l", () => H * 0.1, parts[0]), shoot(b, "r", (x) => x.run, parts[1])]);
  const bar = await browser.newPage({ viewport: { width: 1080, height: BAR } }); await bar.setContent(`<body style="margin:0;height:${BAR}px;background:#f2f2f4;display:grid;grid-template-columns:1fr 1fr;place-items:center;font:600 23px/1 -apple-system,'Apple SD Gothic Neo',Pretendard,sans-serif;color:#1d1d1f"><b></b><b></b></body>`);
  await bar.evaluate((names) => document.querySelectorAll("b").forEach((e, i) => { e.textContent = names[i]; e.style.fontWeight = 600; }), [nameL, nameR]); await bar.screenshot({ path: parts[2] });
  await ffmpeg(["-i", parts[0], "-i", parts[1], "-loop", "1", "-i", parts[2], "-filter_complex", "[0]pad=542:1286:0:0:0x1d1d1f[l];[l][1]hstack[h];[h]pad=1080:1350:0:64[v];[v][2]overlay=0:0:shortest=1", "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]).over;
} catch (e) { stop(`the film was not made: ${e.message}`, 1); }
for (const p of parts) rmSync(p, { force: true }); await browser.close(); console.log(`${out}: ${beats.length} beats, ${T.toFixed(1)} s`);
