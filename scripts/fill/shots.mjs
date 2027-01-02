#!/usr/bin/env node
/**
 * Pictures of pages, whatever their length. The browser makes no picture higher than 16,384 pixels: below that it begins again at
 * the top of the page, without a word. A page is photographed window by window here, and put together.
 *
 *   node scripts/fill/shots.mjs <folder> <id>… --before https://oh-my-design.kr --after http://localhost:4186 [--locale en]
 *
 * For whoever approves a brand: its page as it is online and as this branch has it, 1440 and 390 wide, as <id>-<width>-before.png
 * and -after.png, and the section with the components by itself, -components.png. Only our own pages, and nothing of a visit is
 * counted: what goes to /api/ and to the services that count is held back. Nothing is pressed; the notice about them is left out of the picture.
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { launchBrowser, openUrl } from "../../web/scripts/lib/open-browser.mjs";
import { WEB } from "./page-model.mjs";

const sharp = createRequire(join(WEB, "package.json"))("sharp");
/** The highest picture the browser makes in one piece, in pixels of the picture. */
export const HIGHEST = 16384;

/** To a place on the page at once: a page may ask for smooth scrolling, and would still be on its way when it is photographed. Says where it stands, and where it should. */
export const moveTo = async (page, y) => { await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(120); return page.evaluate((y) => ({ at: scrollY, due: Math.min(y, Math.max(0, document.documentElement.scrollHeight - innerHeight)) }), y); };
/** The window's picture, or the whole page put together from windows: a window made taller lays some pages out anew. One that does not show the whole page is no picture of it: every cut would show another place. */
export async function picture(page, width, height, fold, scale = 2) {
  const shot = () => page.screenshot({ animations: "allow", scale: "device" }); if (height <= fold) return shot();
  const pieces = []; for (let y = 0; y < height; y += fold) { const { at, due } = await moveTo(page, y); if (Math.abs(at - due) > 2) throw new Error(`the page does not go where it is sent: ${due}px asked, it stands at ${Math.round(at)}px`); pieces.push({ input: await shot(), top: Math.round(at * scale), left: 0 }); }
  await moveTo(page, 0);
  const wide = Math.round(width * scale), most = Math.max(...pieces.map((p) => p.top)) + Math.round(fold * scale); if (most < (height - 2) * scale) throw new Error(`the page was ${height}px tall when it was read and is ${Math.round(most / scale)}px in the picture`);
  return sharp(await sharp({ create: { width: wide, height: most, channels: 3, background: "#fff" } }).composite(pieces).png({ compressionLevel: 1 }).toBuffer()).extract({ left: 0, top: 0, width: wide, height: Math.min(most, Math.round(height * scale)) }).png({ compressionLevel: 1 }).toBuffer();
}
/** A sheet of ours, all of it: in one piece where the browser can, else window by window. */
export async function sheet(page, file, { type = "png", quality = 86 } = {}) {
  const { width, height } = page.viewportSize(), { scale, tall } = await page.evaluate(() => ({ scale: devicePixelRatio, tall: document.documentElement.scrollHeight })); if (tall * scale <= HIGHEST) return page.screenshot({ path: file, fullPage: true, type, ...(type === "jpeg" ? { quality } : {}) });
  return sharp(await picture(page, width, tall, height, scale)).toFormat(type, type === "jpeg" ? { quality } : {}).toFile(file);
}
/** What comes into sight late is there, pictures too, and nothing stands on every piece: what scrolls along is set back to its place, and what stays on the window is on none. */
export const settle = (page) => page.evaluate(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms)); for (const i of document.images) i.loading = "eager"; for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo({ top: y, behavior: "instant" }); await wait(120); } for (let n = 0; n < 40 && [...document.images].some((i) => !i.complete); n++) await wait(200); scrollTo({ top: 0, behavior: "instant" });
  for (const e of document.querySelectorAll("nextjs-portal")) e.remove(); for (const e of document.querySelectorAll("body *")) { const at = getComputedStyle(e).position; if (at === "fixed") e.style.setProperty("visibility", "hidden", "important"); else if (at === "sticky") { e.style.setProperty("position", "relative", "important"); for (const side of ["top", "bottom"]) e.style.setProperty(side, "auto", "important"); } } await wait(300);
  return { height: document.documentElement.scrollHeight, missing: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getClientRects().length).map((i) => i.src) };
});
/** Our own site, online or on this machine; no other is photographed here. */
export const OURS = /^(?:https:\/\/(?:www\.)?oh-my-design\.kr|http:\/\/localhost:\d+)$/;
/** One page of ours at one width, written as <name>.png, and its components as <name>-components.png when it has them. */
export async function shoot(browser, url, width, name) {
  const phone = width < 600, scale = phone ? 2 : 1, fold = 900, context = await browser.newContext({ viewport: { width, height: fold }, deviceScaleFactor: scale }); try {
    const page = await context.newPage(); await page.route(/\/api\/|googletagmanager|google-analytics|mixpanel/, (route) => route.abort()); await openUrl(page, url, { waitUntil: "load", timeout: 180000, wait: 1500 });
    const { height, missing } = await settle(page), place = await page.evaluate(() => { const s = document.querySelector("#drawn-heading")?.closest("section")?.getBoundingClientRect(); return s && [Math.round(s.top + scrollY), Math.round(s.height)]; }), whole = await picture(page, width, height, fold, scale);
    await sharp(whole).toFile(`${name}.png`); if (place) await sharp(whole).extract({ left: 0, top: place[0] * scale, width: width * scale, height: Math.min(place[1], height - place[0]) * scale }).toFile(`${name}-components.png`); return { height, missing, components: Boolean(place) };
  } finally { await context.close(); }
}

if (process.argv[1]?.endsWith("fill/shots.mjs")) {
  const args = process.argv.slice(2), after = (flag) => { const at = args.indexOf(flag); return at < 0 ? undefined : args.splice(at, 2)[1]; }, sites = { before: after("--before"), after: after("--after") }, locale = after("--locale") ?? "ko", [to, ...ids] = args, wrong = Object.values(sites).filter((s) => s && !OURS.test(s)); if (!to || !ids.length || wrong.length || !(sites.before || sites.after)) { console.error(wrong.length ? `${wrong.join(", ")} is no page of ours` : "node scripts/fill/shots.mjs <folder> <id>… --before <site> --after <site>"); process.exit(1); }
  const out = resolve(to); mkdirSync(out, { recursive: true }); const browser = await launchBrowser();
  for (const [when, site] of Object.entries(sites)) if (site) for (const id of ids) for (const width of [1440, 390]) { const { height, missing, components } = await shoot(browser, `${site}${locale === "en" ? "" : `/${locale}`}/design-systems/${id}`, width, join(out, `${id}-${width}-${when}`)); console.log(`${id} ${width} ${when}: ${height}px${components ? "" : ", no section of components"}${missing.length ? `, pictures that did not come: ${missing.join(", ")}` : ""}`); }
  await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 5000))]); process.exit(0);
}
