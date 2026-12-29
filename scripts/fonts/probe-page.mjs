#!/usr/bin/env node
// Which faces a live page really draws, per script, and the type styles it sets them in.
//
//   node scripts/fonts/probe-page.mjs <out.json> [--mobile] [--locale <tag>] [--shot] <url> [<url> ...]
//
// The first name in a font-family stack says what a page asks for, not what a reader sees. This reads the computed style
// of every visible text element; then, for each stack, weight, language and script (hangul, kana, han, latin) on the
// page, it sets that script's own characters from the page in a span with the same style and asks Chrome which font drew
// them (CDP CSS.getPlatformFontsForNode). Digits and punctuation stay out, or they would credit a Latin face with Hangul.
// Beside that it keeps the page's document.fonts and the font files it fetched.
//
// `family` is the name in the page's CSS; `face` is what the font file calls itself. A face with web: false came from this
// Mac: origin "macos" ships with it, "macos-asset" is a font macOS downloads on demand, "user" was installed by the
// machine's owner and another reader would not see it. Nothing here says what iOS, Android or Windows draw.
// The browser is headless Chromium under its own name; --mobile sets a phone's size and touch, not its name, so a site that
// picks its phone page by user agent serves the desktop one: give its mobile address. A site that refuses is not read.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";
import { checkRefusal, openUrl } from "../../web/scripts/lib/open-browser.mjs";

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const DESKTOP = { viewport: { width: 1440, height: 900 } };

/** Family name -> where this Mac has it from. */
function localFonts() {
  const origin = new Map();
  let list = "";
  try { list = execFileSync("fc-list", [":", "file", "family"], { encoding: "utf8", maxBuffer: 1 << 26 }); } catch { return origin; }
  for (const line of list.split("\n")) {
    const at = line.indexOf(": ");
    if (at < 0) continue;
    const where = line.startsWith(path.join(os.homedir(), "Library/Fonts")) || line.startsWith("/Library/Fonts") ? "user" : line.includes("AssetsV2") ? "macos-asset" : "macos";
    for (const name of line.slice(at + 2).split(",").map((n) => n.replace(/\\/g, "").trim())) if (!origin.has(name) || where === "macos") origin.set(name, where);
  }
  return origin;
}

/** In the page: every visible element with text of its own, tagged so the CDP can find it again. */
function readText() {
  // Digits count as text (a price has no letter in it) but not as a script: any face draws them.
  const scripts = [["hangul", /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/], ["kana", /[\u3040-\u30ff]/], ["han", /[\u3400-\u9fff]/], ["latin", /[A-Za-z]/]];
  const out = [];
  const roots = [document];
  for (let r = 0; r < roots.length; r++) for (const el of roots[r].querySelectorAll("*")) {
    if (el.shadowRoot) roots.push(el.shadowRoot);
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TITLE)$/i.test(el.tagName)) continue;
    let text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(" ").replace(/\s+/g, " ").trim();
    const field = /^(INPUT|TEXTAREA)$/.test(el.tagName);
    if (!text && field) text = el.value || el.placeholder || "";
    if (!text) continue;
    const box = el.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) continue;
    const s = getComputedStyle(el);
    if (s.visibility !== "visible" || Number(s.opacity) === 0 || s.display === "none") continue;
    const has = scripts.filter(([, re]) => re.test(text)).map(([name]) => name);
    if (!has.length && !/\d/.test(text)) continue;
    out.push({ tag: el.tagName.toLowerCase(), scripts: has, text: text.slice(0, 60), chars: text.length, letters: Object.fromEntries(has.map((name) => { const re = scripts.find(([n]) => n === name)[1]; return [name, [...new Set([...text].filter((c) => re.test(c)))].slice(0, 30).join("")]; })),
      stack: s.fontFamily, size: s.fontSize, weight: s.fontWeight, lineHeight: s.lineHeight, tracking: s.letterSpacing, wordBreak: s.wordBreak, lang: el.closest("[lang]")?.lang || "" });
  }
  return out;
}

/** In the page: one span per case, holding only that script's characters. */
function placeSpans(cases) {
  document.getElementById("omd-probe-box")?.remove();
  const box = document.createElement("div");
  box.id = "omd-probe-box";
  box.style.cssText = "position:absolute;left:0;top:0;opacity:0;pointer-events:none";
  cases.forEach((c, n) => {
    const span = document.createElement("span");
    span.id = "omd-probe-" + n;
    if (c.lang) span.lang = c.lang;
    for (const [k, v] of [["font-family", c.stack], ["font-weight", c.weight], ["font-size", c.size], ["display", "block"]]) span.style.setProperty(k, v, "important");
    span.textContent = c.letters;
    box.appendChild(span);
  });
  document.body.appendChild(box);
}

function readFaces() {
  const by = {};
  for (const f of document.fonts) {
    const k = f.family.replace(/["']/g, "");
    by[k] ??= { family: k, declared: new Set(), loaded: new Set() };
    by[k].declared.add(f.weight);
    if (f.status === "loaded") by[k].loaded.add(f.weight);
  }
  return Object.values(by).map((f) => ({ family: f.family, declared: [...f.declared].sort(), loaded: [...f.loaded].sort() }));
}

async function probe(browser, url, { mobile, locale, shot, local }) {
  const context = await browser.newContext({ ...(mobile ? PHONE : DESKTOP), ...(locale ? { locale } : {}), bypassCSP: true, serviceWorkers: "block" });
  try {
    const page = await context.newPage();
    const files = [];
    page.on("response", (r) => { if (r.request().resourceType() === "font") files.push({ status: r.status(), url: r.url().slice(0, 240) }); });
    const res = await openUrl(page, url, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
    await checkRefusal(page, res, url);
    for (let y = 0; y < 8; y++) { await page.mouse.wheel(0, 900); await page.waitForTimeout(250); }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); // a header that shrinks on scroll is read at rest
    await page.waitForTimeout(700);
    await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 8000))]).then(() => true));
    const title = await page.title();
    const text = await page.evaluate(readText);
    const faces = await page.evaluate(readFaces);
    if (shot) await page.screenshot({ path: shot, fullPage: false });

    const cdp = await context.newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const drawnBy = async (cases) => {
      await page.evaluate(placeSpans, cases);
      await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 6000))]).then(() => true));
      await page.waitForTimeout(400);
      const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
      const out = [];
      for (let n = 0; n < cases.length; n++) {
        const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "#omd-probe-" + n });
        out.push((await cdp.send("CSS.getPlatformFontsForNode", { nodeId })).fonts.map((f) => ({ face: f.familyName, web: f.isCustomFont, ps: f.postScriptName ?? "", glyphs: f.glyphCount })));
      }
      return out;
    };
    // One case per stack, weight, language and script, with how many elements ask for it.
    const cases = {};
    for (const el of text) for (const script of el.scripts) {
      const c = (cases[[el.stack, el.weight, el.lang, script].join("|")] ??= { stack: el.stack, weight: el.weight, size: el.size, lang: el.lang, script, letters: "", elements: 0 });
      c.elements++;
      if (c.letters.length < 30) c.letters = [...new Set(c.letters + el.letters[script])].slice(0, 30).join("");
    }
    const list = Object.values(cases).sort((a, b) => b.elements - a.elements).slice(0, 160);
    const used = await drawnBy(list);
    // The CSS name behind a drawn face: the first family of the stack that, asked for alone, draws the same file.
    const families = (stack) => stack.match(/"[^"]*"|'[^']*'|[^,]+/g).map((f) => f.trim()).filter(Boolean);
    const alone = [];
    list.forEach((c, n) => { if (used[n].length) for (const family of families(c.stack).slice(0, 14)) alone.push({ ...c, stack: family, of: n }); });
    const single = [];
    for (let at = 0; at < alone.length; at += 400) single.push(...await drawnBy(alone.slice(at, at + 400)));
    const drawn = {};
    list.forEach((c, n) => {
      for (const f of used[n]) {
        const at = alone.findIndex((a, k) => a.of === n && single[k].some((g) => g.face === f.face && g.ps === f.ps && g.web === f.web));
        // A named family that is not on this Mac draws nothing itself; the system picked the face behind it.
        const name = at < 0 ? null : alone[at].stack.replace(/["']/g, "");
        const generic = /^(-apple-system|BlinkMacSystemFont|system-ui|ui-|sans-serif|serif|monospace)/i;
        const family = name && !f.web && !generic.test(name) && f.face.toLowerCase() !== name.toLowerCase() && !local.has(name) ? "(none of the stack; the system's own choice)" : name;
        const k = [c.script, family, f.web, f.web ? "" : f.face].join("|");
        const d = (drawn[k] ??= { script: c.script, family, web: f.web, ...(f.web ? {} : { origin: local.get(f.face.replace(/^\./, "")) ?? local.get(f.face) ?? (f.face.startsWith(".") ? "macos" : "unknown") }), faces: new Set(), weights: new Set(), elements: 0, letters: 0, asked: new Set() });
        d.faces.add(f.face + (f.ps ? " (" + f.ps + ")" : ""));
        d.weights.add(c.weight);
        // An element counts for the face that drew most of the case's letters.
        if (f === used[n].reduce((a, b) => (b.glyphs > a.glyphs ? b : a))) d.elements += c.elements;
        d.letters += f.glyphs;
        d.asked.add(c.stack);
      }
    });
    await page.evaluate(() => document.getElementById("omd-probe-box")?.remove());
    const styles = {};
    for (const el of text) {
      const k = [el.stack.split(",")[0], el.size, el.weight, el.lineHeight, el.tracking].join("|");
      const s = (styles[k] ??= { first: el.stack.split(",")[0].replace(/["']/g, ""), size: el.size, weight: el.weight, lineHeight: el.lineHeight, tracking: el.tracking, elements: 0, chars: 0, tags: {}, examples: [] });
      s.elements++;
      s.chars += el.chars;
      s.tags[el.tag] = (s.tags[el.tag] ?? 0) + 1;
      if (s.examples.length < 3 && !s.examples.includes(el.text)) s.examples.push(el.text.slice(0, 40));
    }
    return { url, finalUrl: page.url(), status: res?.status() ?? null, title, read: new Date().toISOString(), view: mobile ? "phone 390" : "desktop 1440",
      elements: text.length, htmlLang: await page.evaluate(() => document.documentElement.lang),
      drawn: Object.values(drawn).map((d) => ({ ...d, faces: [...d.faces].slice(0, 10), weights: [...d.weights].sort(), asked: [...d.asked].slice(0, 4) })).sort((a, b) => b.elements - a.elements || b.letters - a.letters),
      faces: faces.filter((f) => f.loaded.length).concat(faces.filter((f) => !f.loaded.length)),
      fontFiles: { count: files.length, sample: [...new Set(files.map((f) => f.url))].slice(0, 12) },
      wordBreak: text.reduce((n, t) => ({ ...n, [t.wordBreak]: (n[t.wordBreak] ?? 0) + 1 }), {}),
      styles: Object.values(styles).sort((a, b) => b.elements - a.elements).slice(0, 60) };
  } finally { await context.close(); }
}

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const value = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const mobile = flag("--mobile");
const shots = flag("--shot");
const locale = value("--locale");
const [out, ...urls] = args;
if (!out || !urls.length) { console.error("usage: node scripts/fonts/probe-page.mjs <out.json> [--mobile] [--locale <tag>] [--shot] <url> ..."); process.exit(2); }
const local = localFonts();
const browser = await chromium.launch({ headless: true });
const pages = [];
try {
  for (const [n, url] of urls.entries()) {
    try { pages.push(await probe(browser, url, { mobile, locale, local, shot: shots && out.replace(/\.json$/, "-" + n + ".png") })); }
    catch (error) { pages.push({ url, error: String(error.message ?? error).split("\n")[0], read: new Date().toISOString() }); }
  }
} finally { await browser.close(); }
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ tool: "scripts/fonts/probe-page.mjs", chromium: browser.version(), machine: os.type() + " " + os.release(), pages }, null, 1) + "\n");
for (const p of pages) console.log(p.error ? p.url + " ERROR " + p.error : p.url + " " + p.status + " " + p.elements + " | " + p.drawn.filter((d) => d.elements).map((d) => d.script + ":" + (d.family ?? "?") + (d.web ? "" : " [" + d.faces.map((f) => f.split(" (")[0])[0] + ", " + d.origin + "]") + " x" + d.elements).join(", "));
