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

const sessions = new WeakMap();
/** Runs beside the page's own scripts: the same document, with the browser's functions as they are. A page may have put another `scrollTo` in the place of the browser's, one that moves nothing or fails. */
export async function beside(page, run, given) {
  if (!sessions.has(page)) sessions.set(page, await page.context().newCDPSession(page)); const session = sessions.get(page), { frameTree } = await session.send("Page.getFrameTree"), { executionContextId: contextId } = await session.send("Page.createIsolatedWorld", { frameId: frameTree.frame.id, worldName: "omd" });
  const { result, exceptionDetails } = await session.send("Runtime.evaluate", { contextId, expression: `(${run})(${JSON.stringify(given) ?? ""})`, awaitPromise: true, returnByValue: true }); if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text); return result.value;
}
/** To a place on the page at once: a page may ask for smooth scrolling, and would still be on its way when it is photographed. Says where it stands, and where it should. */
export const moveTo = async (page, y) => { await beside(page, (y) => scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(120); return page.evaluate((y) => ({ at: scrollY, due: Math.min(y, Math.max(0, document.documentElement.scrollHeight - innerHeight)) }), y); };
/** The window's picture, or the whole page put together from windows: a window made taller lays some pages out anew. One that does not show the whole page is no picture of it: every cut would show another place. */
export async function picture(page, width, height, fold, scale = 2) {
  const shot = () => page.screenshot({ animations: "allow", scale: "device" }); if (height <= fold) return shot();
  // Each window takes in a little of the one before: a page that stops a pixel further on leaves no line of nothing.
  const pieces = []; for (let y = 0, done = 0; y < height; y += fold - 8) { const { at, due } = await moveTo(page, y), top = Math.round(at * scale); if (Math.abs(at - due) > 2) throw new Error(`the page does not go where it is sent: ${due}px asked, it stands at ${Math.round(at)}px`); if (top > done) throw new Error(`nothing was seen between ${done / scale}px and ${at}px`); pieces.push({ input: await shot(), top, left: 0 }); done = top + Math.round(fold * scale); }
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
export const settle = (page) => beside(page, async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms)); for (const i of document.images) i.loading = "eager"; for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo({ top: y, behavior: "instant" }); await wait(120); } for (let n = 0; n < 40 && [...document.images].some((i) => !i.complete); n++) await wait(200); scrollTo({ top: 0, behavior: "instant" });
  for (const e of document.querySelectorAll("nextjs-portal")) e.remove(); for (const e of document.querySelectorAll("body *")) { const at = getComputedStyle(e).position; if (at === "fixed") e.style.setProperty("visibility", "hidden", "important"); else if (at === "sticky") { e.style.setProperty("position", "relative", "important"); for (const side of ["top", "bottom"]) e.style.setProperty(side, "auto", "important"); } } await wait(300);
  return { height: document.documentElement.scrollHeight, missing: [...document.images].filter((i) => (!i.complete || !i.naturalWidth) && i.getClientRects().length).map((i) => i.currentSrc || i.src) };
});
/** Our own site, online or on this machine; no other is photographed here. */
export const OURS = /^(?:https:\/\/(?:www\.)?oh-my-design\.kr|http:\/\/localhost:\d+)$/;
/** Documents come from the site that was asked for and from no other, whatever leads there: a redirect, a script, a frame. Says what was held back, and lets go of it all. */
async function stayOn(browser, site) {
  const session = await browser.newBrowserCDPSession(), host = (url) => new URL(url).origin.replace("//www.", "//"), away = [];
  session.on("Fetch.requestPaused", ({ requestId, request }) => { const ours = host(request.url) === host(site); if (!ours) away.push(request.url.split(/[?#]/)[0]); session.send(ours ? "Fetch.continueRequest" : "Fetch.failRequest", { requestId, ...(ours ? {} : { errorReason: "BlockedByClient" }) }).catch(() => {}); });
  await session.send("Fetch.enable", { patterns: [{ urlPattern: "*", resourceType: "Document", requestStage: "Request" }] }); return { away, done: () => session.detach().catch(() => {}) };
}
/** One page of ours at one width, written as <name>.png, and its components as <name>-components.png when it has them. Nothing is downloaded. */
export async function shoot(browser, url, width, name) {
  if (!OURS.test(new URL(url).origin)) throw new Error(`${url} is no page of ours`);
  const phone = width < 600, scale = phone ? 2 : 1, fold = 900, watch = await stayOn(browser, url), context = await browser.newContext({ viewport: { width, height: fold }, deviceScaleFactor: scale, acceptDownloads: false }), still = (page) => { if (!/^https?:/.test(page.url()) || !OURS.test(new URL(page.url()).origin)) throw new Error(`${url} leads away, to ${watch.away.at(-1) ?? page.url()}`); }; try {
    const page = await context.newPage(); await page.route(/\/api\/|googletagmanager|google-analytics|mixpanel/, (route) => route.abort()); await openUrl(page, url, { waitUntil: "load", timeout: 180000, wait: 1500 }).catch((error) => { throw watch.away.length ? new Error(`${url} leads away, to ${watch.away.at(-1)}`) : error; }); still(page);
    const { height, missing } = await settle(page); still(page); const place = await page.evaluate(() => { const s = document.querySelector("#drawn-heading")?.closest("section")?.getBoundingClientRect(); return s && [Math.round(s.top + scrollY), Math.round(s.height)]; }), whole = await picture(page, width, height, fold, scale);
    await sharp(whole).toFile(`${name}.png`); if (place) await sharp(whole).extract({ left: 0, top: place[0] * scale, width: width * scale, height: Math.min(place[1], height - place[0]) * scale }).toFile(`${name}-components.png`); return { height, missing, components: Boolean(place) };
  } finally { await context.close(); await watch.done(); }
}

if (process.argv[1]?.endsWith("fill/shots.mjs")) {
  const args = process.argv.slice(2), after = (flag) => { const at = args.indexOf(flag); return at < 0 ? undefined : args.splice(at, 2)[1]; }, sites = { before: after("--before"), after: after("--after") }, locale = after("--locale") ?? "ko", [to, ...ids] = args, wrong = Object.values(sites).filter((s) => s && !OURS.test(s)); if (!to || !ids.length || wrong.length || !(sites.before || sites.after)) { console.error(wrong.length ? `${wrong.join(", ")} is no page of ours` : "node scripts/fill/shots.mjs <folder> <id>… --before <site> --after <site>"); process.exit(1); }
  const out = resolve(to); mkdirSync(out, { recursive: true }); const browser = await launchBrowser(); let bare = 0;
  for (const [when, site] of Object.entries(sites)) if (site) for (const id of ids) for (const width of [1440, 390]) { const { height, missing, components } = await shoot(browser, `${site}${locale === "en" ? "" : `/${locale}`}/design-systems/${id}`, width, join(out, `${id}-${width}-${when}`)); bare += missing.length; console.log(`${id} ${width} ${when}: ${height}px${components ? "" : ", no section of components"}${missing.length ? `, pictures that did not come: ${missing.join(", ")}` : ""}`); }
  await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 5000))]); process.exit(bare ? 1 : 0);
}
