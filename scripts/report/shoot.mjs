#!/usr/bin/env node
/**
 * Screenshots for the owner report: the same paths on two sites ("before" = production, "after" = a local production
 * build of the branches under review), at the widths the report shows. Headless Chrome, no window.
 *
 *   node scripts/report/shoot.mjs <spec.json> <out-dir>
 *
 * spec.json: { "sites": { "before": "https://…", "after": "http://localhost:3420", … },
 *              "shots": [ { "name": "kana-ja-first", "site": "after", "path": "/ja/kana", "width": 1440,
 *                           "height": 900, "full": false, "clip": ".css-selector", "scrollTo": ".css-selector",
 *                           "click": ".css-selector", "lang": "ja-JP" }, … ] }
 * A shot is the first viewport unless "full" (the whole page) or "clip" (one element) is set; "scrollTo" brings an
 * element to the top first; "click" presses a control first (a language menu). Phone widths are shot at 2x and
 * desktop at 1x. Output: <name>.jpg per shot and shots.json with what the page reported (status, title, h1, lang,
 * horizontal overflow, console errors), which the report quotes beside the picture.
 *
 * The cookie card is declined before shooting; web fonts are awaited; smooth scrolling is turned off; lazy images are
 * walked into view before a full-page shot (else tiles come out blank).
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(REPO, "web/"));
const { chromium } = require("playwright-core");

const [specFile, outDir] = process.argv.slice(2);
if (!specFile || !outDir) { console.error("usage: shoot.mjs <spec.json> <out-dir>"); process.exit(2); }
const spec = JSON.parse(fs.readFileSync(specFile, "utf8"));
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
const report = [];
for (const shot of spec.shots) {
  const phone = shot.width < 600;
  const ctx = await browser.newContext({
    viewport: { width: shot.width, height: shot.height ?? (phone ? 844 : 900) },
    deviceScaleFactor: phone ? 2 : 1,
    locale: shot.lang ?? "ko-KR",
    userAgent: phone ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" : undefined,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  const row = { name: shot.name, site: shot.site, path: shot.path, width: shot.width };
  try {
    const res = await page.goto(spec.sites[shot.site] + shot.path, { waitUntil: "load", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {}); // a page that keeps asking (analytics) never gets quiet
    row.status = res?.status();
    await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      const decline = [...document.querySelectorAll("button")].find((b) => /^(拒否|거부|Decline|拒絕)$/.test(b.textContent.trim()));
      decline?.click();
    });
    await page.waitForTimeout(400);
    if (shot.click) { await page.locator(shot.click).first().click(); await page.waitForTimeout(350); }
    if (shot.full) {
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 700) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(120); }
      // A lazy image that never comes into view never decodes: give all of them five seconds together.
      await page.evaluate(() => Promise.race([Promise.all([...document.images].map((i) => i.decode().catch(() => {}))), new Promise((done) => setTimeout(done, 5000))]));
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(250);
    }
    if (shot.scrollTo) {
      await page.locator(shot.scrollTo).first().evaluate((el, pad) => scrollTo(0, el.getBoundingClientRect().top + scrollY - pad), shot.pad ?? 80);
      await page.waitForTimeout(500);
    }
    Object.assign(row, await page.evaluate(() => ({
      title: document.title,
      lang: document.documentElement.lang,
      h1: document.querySelector("h1")?.textContent.trim().replace(/\s+/g, " ") ?? null,
      overflowX: document.documentElement.scrollWidth - innerWidth,
      height: document.documentElement.scrollHeight,
    })));
    const file = path.join(outDir, shot.name + ".jpg");
    const opts = { path: file, type: "jpeg", quality: shot.quality ?? 62 };
    if (shot.clip) await page.locator(shot.clip).first().screenshot(opts);
    else await page.screenshot({ ...opts, fullPage: !!shot.full });
    row.bytes = fs.statSync(file).size;
  } catch (e) {
    row.error = String(e).slice(0, 240);
  }
  row.errors = errors.slice(0, 3);
  report.push(row);
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(outDir, "shots.json"), JSON.stringify(report, null, 1) + "\n");
console.log(JSON.stringify(report.map((r) => [r.name, r.status ?? r.error, r.overflowX, r.bytes]), null, 0));
