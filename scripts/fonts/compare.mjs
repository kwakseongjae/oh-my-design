#!/usr/bin/env node
// A brand face against the wide pool, one record per face.
//
//   node scripts/fonts/compare.mjs <target> [<target> ...] [--cache <dir>] [--sheet <dir>]
//   node scripts/fonts/compare.mjs --list
//
// The method is measure.mjs's: both faces drawn by the same renderer in the brand's own page, at the size the brand
// uses, and Chrome's word that the face drew the sample. The score is score.mjs's, unchanged. Three things are new:
//   - candidates come from the genre the brand face belongs to (sans, rounded, serif, display), out of candidates.wide.mjs;
//   - a face whose weight number says less than its colour (a "400" that is black) is compared at the weight named in
//     its target's drawAt, and a platform's own face can be the brand face (platformFace);
//   - texture: how far apart two faces are in ink density, glyph width and kana size. It is not in the score. Kana, Han
//     and many Hangul faces fill the same square, so their scores tie; within TIE of the best, the nearer texture leads.
// --sheet writes a picture of the brand face over its nearest candidates, to look at before a sentence is written about
// them. It shows a brand's face, so it stays out of the repository.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { SAMPLES, FONT_ROUTE, alias, openPage, measureFamily, addCandidateFaces, declaredFaces } from "./measure.mjs";
import { ensureCandidateFiles, defaultCacheDir } from "./fetch-candidates.mjs";
import { scoreCandidate, applyStackRule, choose, brandWeightRange, MAX_SCORE } from "./score.mjs";
import { coversWeight } from "./candidates.mjs";
import { WIDE } from "./candidates.wide.mjs";
import { TYPE_TARGETS } from "./targets.type.mjs";
import { launchBrowser, Refused } from "../../web/scripts/lib/open-browser.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
export const RECORDS = path.join(ROOT, "docs/research/2026-12-29-platform/type-100/measurements");
const TIE = 0.015;
const DEFAULT_SAMPLES = { ...SAMPLES };
const round = (x) => (typeof x === "number" ? Math.round(x * 1e4) / 1e4 : x);
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const rel = (c, b) => Math.abs(c - b) / b;

/** The candidate's own weight nearest to the one asked for: a face with no 600 is drawn at 700, and that is recorded. */
const nearest = (c, w) => (c.weights.variable ? Math.min(Math.max(w, c.weights.min), c.weights.max) : c.files.map((f) => f.weight).reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a)));

function texture(brand, candidate, script, weights) {
  const parts = ["inkDensity", "inkWidth", "kanaRatio"].filter((k) => weights.every((w) => brand.weights[w][script][k] && candidate.weights[w][script][k]));
  return mean(parts.map((k) => mean(weights.map((w) => rel(candidate.weights[w][script][k], brand.weights[w][script][k])))));
}

const SHOW = {
  latin: "Neighbours trade here. 0123456789 RGQ&agy", hangul: "우리 동네 이웃과 함께 읽는 글꼴 견본 8,900원", kana: "あたらしい東京の書体をえらぶ、アルファ 1,280円",
  "han-hant": "永和九年，歲在癸丑，設計的字體 NT$1,280", "han-hans": "永和九年，岁在癸丑，设计的字体 ¥1,280",
};

export async function compare(key, { cacheDir = defaultCacheDir(), sheetDir = null, browser }) {
  const target = TYPE_TARGETS[key];
  if (!target) throw new Error("unknown target " + key);
  const samples = { ...DEFAULT_SAMPLES, ...(target.samples ?? {}) };
  Object.assign(SAMPLES, samples); // measure.mjs reads them from there
  // A face is offered for the scripts it is listed under; one listed for the target's other script is offered for Latin
  // too, because a page that already loads it needs no second face.
  const offered = (c) => target.scripts.filter((s) => c.scripts.includes(s) || (s === "latin" && target.scripts.some((t) => t !== "latin" && c.scripts.includes(t))));
  const pool = WIDE.filter((c) => offered(c).length && c.genres.some((g) => target.genres.includes(g)) && c.family !== target.sameAs && (!target.only || c.provider === target.only) && (!target.among || target.among.includes(c.family)));
  const drawAt = (w) => target.drawAt?.[w] ?? w;
  const needed = pool.map((c) => ({ ...c, files: c.weights.variable ? c.files : c.files.filter((f) => target.weights.some((w) => nearest(c, drawAt(w)) === f.weight)) }));
  const files = await ensureCandidateFiles(cacheDir, needed);

  const measuredAt = new Date().toISOString();
  const { context, page, status, finalUrl } = await openPage(browser, target.page);
  try {
    await page.route(new URL(finalUrl).origin + FONT_ROUTE + "**", (route) => {
      const info = files[decodeURIComponent(new URL(route.request().url()).pathname.slice(FONT_ROUTE.length))];
      return info ? route.fulfill({ status: 200, contentType: "font/ttf", headers: { "access-control-allow-origin": "*" }, body: fs.readFileSync(info.path) }) : route.fulfill({ status: 404, body: "" });
    });
    const brand = await measureFamily(page, target.family, target, { probe: true, platformFace: target.platformFace });
    brand.declared = target.platformFace ? [] : await page.evaluate(declaredFaces, target.family);
    const bad = target.weights.flatMap((w) => target.scripts.filter((s) => !brand.weights[w][s].drawn.ok).map((s) => w + "/" + s + " drawn by " + JSON.stringify(brand.weights[w][s].drawn.platformFonts.map((f) => f.familyName))));
    if (bad.length) throw new Error(key + ": the page does not draw the sample in " + target.family + ": " + bad.join("; "));

    const loaded = await page.evaluate(addCandidateFaces, needed.flatMap((c) => c.files.map((f) => ({ family: alias(c.family), url: FONT_ROUTE + encodeURIComponent(f.file), weight: f.weight }))));
    const failed = loaded.filter((r) => !r.ok);
    if (failed.length) throw new Error(key + ": did not load: " + failed.map((r) => r.family + " " + r.error).join("; "));
    const rows = Object.fromEntries(target.scripts.map((s) => [s, []]));
    for (const c of needed) {
      const scripts = offered(c);
      const drawWeights = Object.fromEntries(target.weights.map((w) => [w, nearest(c, drawAt(w))]));
      // Every face offered covers its script, so one that is not drawn is a page still busy, and the winner of a run that
      // lost it would be an accident. Try again; then stop.
      let measured;
      for (let tries = 0; ; tries++) {
        measured = await measureFamily(page, alias(c.family), { ...target, scripts }, { drawWeights });
        const lost = target.weights.flatMap((w) => scripts.filter((s) => !measured.weights[w][s].drawn.ok).map((s) => w + "/" + s + " " + JSON.stringify(measured.weights[w][s].drawn)));
        if (!lost.length) break;
        if (tries === 4) throw new Error(key + ": " + c.family + " did not draw " + lost[0]);
        await page.waitForTimeout(700);
      }
      for (const script of scripts) {
        const s = scoreCandidate({ brand, candidate: { weights: measured.weights, covers: (w) => coversWeight(c, drawAt(w)) }, script, weights: target.weights, requiredWeights: target.weights,
          brandClass: target.class?.value ?? null, candidateClass: c.classification?.value ?? null });
        const m = measured.weights[target.weights[0]][script];
        rows[script].push({ family: c.family, provider: c.provider, scripts: ["latin", ...c.covers], licence: c.licence, class: c.classification?.value ?? null, ...s,
          texture: texture(brand, measured, script, target.weights), xHeightRatio: m.xHeightRatio, avgAdvance: m.avgAdvance, inkDensity: m.inkDensity, drawn: Object.values(drawWeights) });
      }
    }
    const out = {};
    for (const script of target.scripts) {
      const ranked = rows[script].sort((a, b) => a.score - b.score);
      const best = ranked.find((r) => r.eligible)?.score ?? 0;
      ranked.sort((a, b) => ((a.score <= best + TIE && b.score <= best + TIE) ? a.texture - b.texture : a.score - b.score));
      // choose() takes the first eligible row of each provider, so the order above decides a tie.
      out[script] = { ...((c) => ({ chosen: c.chosen?.family ?? null, rule: c.rule }))(choose(ranked)), ranked };
    }
    applyStackRule(out);
    // Within TIE of the best score the numbers do not separate two faces. There, and only there, a target may name the
    // one built like the brand face, with the reason; anything further off is refused.
    for (const [script, { family, why }] of Object.entries(target.pick ?? {})) {
      const row = out[script].ranked.find((r) => r.family === family && r.eligible);
      const best = Math.min(...out[script].ranked.filter((r) => r.eligible).map((r) => r.score));
      if (!row || row.score > best + TIE) throw new Error(key + ": " + family + " scores " + row?.score?.toFixed(4) + ", outside " + TIE + " of the best " + best.toFixed(4));
      out[script].rule = "within " + TIE + " of the best score (" + best.toFixed(4) + "), chosen among the ties for its build: " + why + "; by texture it would be " + out[script].chosen;
      out[script].chosen = family;
    }

    if (sheetDir) {
      fs.mkdirSync(sheetDir, { recursive: true });
      const lines = target.scripts.flatMap((s) => [[target.family + (target.platformFace ? "" : " (brand)"), target.family, null], ...out[s].ranked.filter((r) => r.eligible).slice(0, 9).map((r) => [r.family + "  " + r.score.toFixed(3) + " / " + r.texture.toFixed(3), alias(r.family), r.drawn])]
        .map(([label, family, drawn]) => ({ label, family, script: s, weights: target.weights.map((w, i) => drawn?.[i] ?? w), size: target.showAt ?? 26 })));
      await page.evaluate(({ lines, show }) => {
        const box = document.createElement("div");
        box.id = "omd-sheet";
        box.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#fff;color:#111;padding:14px 20px;overflow:auto;text-align:left;letter-spacing:0;word-spacing:0";
        for (const l of lines) {
          const row = document.createElement("div");
          row.style.cssText = "display:flex;gap:18px;align-items:baseline;border-top:1px solid #ddd;padding:3px 0";
          const tag = document.createElement("span");
          tag.style.cssText = "font:11px/1.2 Helvetica;width:210px;flex:none;color:#555";
          tag.textContent = l.label;
          row.append(tag, ...l.weights.map((w) => { const t = document.createElement("span"); t.style.cssText = "font:" + w + " " + l.size + "px/1.35 '" + l.family + "';white-space:nowrap;color:#111"; t.textContent = show[l.script]; return t; }));
          box.append(row);
        }
        document.documentElement.append(box);
      }, { lines, show: { ...SHOW, ...(target.show ?? {}) } });
      await page.setViewportSize({ width: 1500, height: 60 + lines.length * 42 });
      await page.waitForTimeout(500);
      await page.locator("#omd-sheet").screenshot({ path: path.join(sheetDir, key + ".png") });
    }

    const record = {
      schema: 2, target: key, reference: target.reference, family: target.family, page: finalUrl, status, measured: measuredAt, sizePx: target.sizePx, weights: target.weights,
      ...(target.drawAt ? { drawAt: target.drawAt } : {}), genres: target.genres, class: target.class ?? null, platformFace: target.platformFace ?? null,
      tool: "scripts/fonts/compare.mjs, playwright-core " + createRequire(import.meta.url)("playwright-core/package.json").version + ", Chromium " + browser.version() + ", " + process.platform,
      samples: Object.fromEntries(target.scripts.map((s) => [s, samples[s].text])),
      brand: { weightRange: target.platformFace ? null : brandWeightRange(brand), weights: Object.fromEntries(target.weights.map((w) => [w, Object.fromEntries(target.scripts.map((s) => {
        const { drawn, ...m } = brand.weights[w][s];
        return [s, { ...Object.fromEntries(Object.entries(m).map(([k, v]) => [k, round(v)])), drawnBy: [...new Set(drawn.platformFonts.map((f) => f.postScriptName ?? f.familyName))] }];
      }))])) },
      candidates: Object.fromEntries(target.scripts.map((s) => [s, { offered: out[s].ranked.length, chosen: out[s].chosen, rule: out[s].rule,
        ranked: out[s].ranked.filter((r) => r.score <= MAX_SCORE * 2).slice(0, 24).map((r) => ({ family: r.family, provider: r.provider, eligible: r.eligible, score: round(r.score), advance: round(r.terms.avgAdvance), xHeight: round(r.terms.xHeightRatio), weightMiss: round(r.terms.weightCoverage), class: r.class, texture: round(r.texture),
          xHeightRatio: round(r.xHeightRatio), avgAdvance: round(r.avgAdvance), inkDensity: round(r.inkDensity), drawnAt: r.drawn })) }])),
    };
    fs.mkdirSync(RECORDS, { recursive: true });
    // One candidate a line: the file is read by people as well.
    const text = JSON.stringify(record, null, 1).replace(/\{\n\s+"family": [\s\S]*?\n\s+\}/g, (block) => block.replace(/\n\s+/g, " "));
    fs.writeFileSync(path.join(RECORDS, key + ".json"), text + "\n");
    return record;
  } finally { await context.close(); }
}

if (import.meta.url === "file://" + process.argv[1]) {
  const args = process.argv.slice(2);
  const value = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
  const cacheDir = value("--cache") ?? defaultCacheDir();
  const sheetDir = value("--sheet") ?? null;
  if (args.includes("--list")) { console.log(Object.keys(TYPE_TARGETS).join("\n")); process.exit(0); }
  const browser = await launchBrowser({ bundled: true });
  try {
    for (const key of args) {
      try {
        const r = await compare(key, { cacheDir, sheetDir, browser });
        for (const [s, c] of Object.entries(r.candidates)) console.log(key + " " + s + " [" + c.offered + "] -> " + c.chosen + " | " + c.ranked.filter((x) => x.eligible).slice(0, 9).map((x) => x.family + " " + x.score.toFixed(3) + "/" + x.texture.toFixed(2)).join(", "));
      } catch (error) { console.log(key + " ERROR " + String(error.message).slice(0, 600)); if (!(error instanceof Refused)) process.exitCode = 1; }
    }
  } finally { await browser.close(); }
}
