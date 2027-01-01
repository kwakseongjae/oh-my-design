#!/usr/bin/env node
/**
 * The share pictures of the home and of the pages that collect things (owner-approved mock-up, 2026-12-30), one file per
 * page and language: public/og/<card>-<locale>.jpg, 1200 x 630. The words are src/data/share-cards.json; a brand's page
 * has its own card, drawn from its values (src/app/og/brand/route.tsx).
 *
 *   node web/scripts/build-share-cards.mjs [card-locale …]
 *
 * Drawn by headless Chrome with the site's own typeface. Japanese and Traditional Chinese use Noto Sans from Google
 * Fonts, as their pages do, so those two need the network. After a change of words or drawing raise "edition" in the
 * data: it is part of every address, and share services keep a picture by its address.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./lib/open-browser.mjs";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { cards } = JSON.parse(fs.readFileSync(path.join(WEB, "src/data/share-cards.json"), "utf8"));
const asset = (file) => pathToFileURL(path.join(WEB, "public", file)).href;
const faces = ["wanted-sans-latin.css", "wanted-sans-cjk.css"].map((f) => fs.readFileSync(path.join(WEB, "src/styles", f), "utf8").replaceAll('url("/', `url("${asset("")}/`.replace("//`", "/`"))).join("");
const mark = fs.readFileSync(path.join(WEB, "src/lib/brand-mark.generated.ts"), "utf8").match(/BRAND_MARK_SVG = (".*");/)[1];

/** file, the colour of the light under it, and whether the file is a tile itself. */
const LOGOS = {
  toss: ["brand-svg/toss/symbol.svg", "#3182f6"], karrot: ["brand-svg/karrot/symbol.svg", "#ff6600"], baemin: ["logos/icons/baemin.png", "#0cefd3"],
  airbnb: ["logos/icons/airbnb.avif", "#ff385c", 1], spotify: ["logos/icons/spotify.png", "#1ed760"], pinkoi: ["brand-svg/pinkoi/symbol.svg", "#10567b", 1],
  notion: ["logos/icons/notion.png", "#777777", 1], c29: ["logos/icons/29cm.png", "#1f1f1f", 1], mercari: ["brand-svg/mercari/symbol.svg", "#ff333f"], muji: ["logos/icons/muji.png", "#7f0019", 1],
};
const tile = ([file, light, whole], size, place = "") => `<span class="tile" ${whole ? "data-whole" : ""} style="--s:${size}px;--c:${light};${place}"><img src="${asset(file)}"></span>`;
/** What the agents' own files are drawn at: a symbol has air around it, an app icon is the tile. */
const AGENTS = [["agents/claude.svg", 62], ["agents/codex.png", 100], ["agents/chatgpt.jpg", 100], ["agents/dots-blue.png", 86], ["agents/muse.jpg", 100], ["agents/grok-build.svg", 62], ["agents/grok-bot.jpg", 100], ["agents/pickle.jpg", 100]];

const word = '<div class="word"><span></span>oh-my-design</div>';
const grid = (cells) => `<div class="tray">${cells.map((c) => `<i>${c}</i>`).join("")}</div>`;
const beside = (lines, right) => `<div class="card beside"><div><h1>${lines.join("<br>")}</h1>${word}</div>${right}</div>`;
const AROUND = [["toss", 148, "left:58px;top:70px"], ["spotify", 92, "left:262px;top:46px"], ["muji", 96, "left:30px;top:292px"], ["karrot", 132, "left:150px;top:438px"], ["airbnb", 140, "right:60px;top:76px"], ["baemin", 104, "right:256px;top:42px"], ["notion", 94, "right:32px;top:300px"], ["c29", 128, "right:156px;top:442px"]];

const DRAW = {
  home: (lines) => `<div class="card home">${AROUND.map(([k, s, at]) => tile(LOGOS[k], s, at)).join("")}<h1>${lines.join("<br>")}</h1>${word}</div>`,
  logos: (lines) => beside(lines, grid(["toss", "karrot", "baemin", "airbnb", "spotify", "pinkoi", "notion", "c29", "mercari"].map((k) => tile(LOGOS[k], 104)))),
  connect: (lines) => beside(lines, grid([...AGENTS.map(([file, share]) => `<span class="tile" style="--s:108px;--c:#bdbdca"><img src="${asset(file)}" style="width:${share}%;height:${share}%;border-radius:${share === 100 ? 28 : 0}px"></span>`), '<span class="tile ours" style="--s:108px;--c:#6749e2"></span>'])),
  // No company's screen: only the shape of one.
  screens: (lines) => beside(lines, `<div class="phones">${"<b><s></s><s></s><s></s><s></s><s></s></b>".repeat(3)}</div>`),
  // Three of the results on the page itself (public/try).
  try: (lines) => beside(lines, `<div class="phones">${["karrot-hair", "baemin-laundry", "apple-cafe"].map((k) => `<b><img src="${asset(`try/${k}.webp`)}"></b>`).join("")}</div>`),
  // Three of the words on the page, each caught on its way.
  motion: (lines) => beside(lines, `<div class="moving">${["스르륵", "쫀득하게", "휙"].map((w) => `<i>${`<b>${w}</b>`.repeat(3)}</i>`).join("")}</div>`),
};

const NOTO = '@import url("https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&family=Noto+Sans+TC:wght@700&display=block");';
const CSS = `*{box-sizing:border-box;margin:0}
body{background:#fff;font-family:"Wanted Sans Variable";color:#13131a;-webkit-font-smoothing:antialiased}
:lang(ja) h1{font-family:"Noto Sans JP"}:lang(zh-Hant) h1{font-family:"Noto Sans TC"}
.card{position:relative;width:1200px;height:630px;overflow:hidden;background:#fff}
h1{font-size:92px;font-weight:700;letter-spacing:-.045em;line-height:1.14;word-break:keep-all}
.word{display:flex;align-items:center;gap:14px;font-size:30px;font-weight:700;letter-spacing:-.02em}
.word span,.ours{background:var(--mark) center/100% no-repeat!important}
.word span{width:44px;height:44px}
.tile{display:grid;place-items:center;width:var(--s);height:var(--s);border-radius:calc(var(--s)*.27);background:#fff;box-shadow:0 0 0 1px rgba(19,19,26,.06),0 calc(var(--s)*.22) calc(var(--s)*.42) calc(var(--s)*-.12) color-mix(in srgb,var(--c) 52%,transparent)}
.tile img{display:block;width:60%;height:60%;object-fit:contain}
.tile[data-whole] img{width:100%;height:100%;border-radius:calc(var(--s)*.27)}
.home .tile{position:absolute}
.home h1{position:absolute;left:0;right:0;top:196px;font-size:88px;text-align:center}
.home:lang(en) h1{top:222px;font-size:64px}
.home:lang(ja) h1{top:214px;font-size:66px;letter-spacing:-.02em;line-height:1.3}
.home:lang(zh-Hant) h1{top:200px;font-size:82px;letter-spacing:0;line-height:1.24}
.home .word{position:absolute;left:0;right:0;bottom:52px;justify-content:center}
.beside{display:grid;grid-template-columns:1fr 540px;gap:20px;padding:56px 56px 56px 72px}
.beside>div:first-child{display:flex;flex-direction:column;justify-content:space-between;padding:14px 0}
.beside:lang(en) h1{font-size:82px}
.tray{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;height:518px;padding:8px;border-radius:44px;background:#f3f2f8}
.tray i{display:grid;place-items:center;border-radius:36px;background:#fff}
.phones{position:relative;height:518px}
.phones b{position:absolute;display:grid;align-content:start;gap:14px;width:236px;height:480px;padding:26px 20px;border-radius:38px;background:#fff;box-shadow:0 0 0 1px rgba(19,19,26,.08),0 40px 70px -30px rgba(19,19,26,.28)}
.phones b:nth-child(1){left:0;top:66px;rotate:-5deg}.phones b:nth-child(3){right:0;top:66px;rotate:5deg}.phones b:nth-child(2){left:152px;top:14px;z-index:1;background:#6749e2}
.phones s{height:44px;border-radius:14px;background:#f3f2f8}.phones b:nth-child(2) s{background:rgba(255,255,255,.2)}
.phones s:nth-child(1){width:58%;height:26px}.phones s:nth-child(2){height:128px}.phones s:nth-child(5){height:54px;margin-top:10px;background:#6749e2}.phones b:nth-child(2) s:nth-child(5){background:#fff}
.phones b:has(img){padding:0;overflow:hidden}.phones img{display:block;width:100%}
.moving{display:grid;gap:8px;height:518px;padding:8px;border-radius:44px;background:#f3f2f8}
.moving i{position:relative;display:grid;place-items:center;border-radius:36px;background:#fff;overflow:hidden;font-style:normal}
.moving b{grid-area:1/1;font-size:88px;font-weight:780;line-height:1.2;white-space:nowrap}.moving b:nth-child(1){color:#eaebfe}.moving b:nth-child(2){color:#d8d8ff}.moving b:nth-child(3){z-index:1}
.moving i:nth-child(1) b:nth-child(1){translate:0 30px}.moving i:nth-child(1) b:nth-child(2){translate:0 12px}
.moving i:nth-child(2) b:nth-child(1){scale:1.14 .8}.moving i:nth-child(2) b:nth-child(2){scale:1.07 .9}
.moving i:nth-child(3) b:nth-child(1){translate:-96px 0}.moving i:nth-child(3) b:nth-child(2){translate:-20px 0}.moving i:nth-child(3) b:nth-child(3){translate:60px 0}`;

const out = path.join(WEB, "public/og"), work = path.join(WEB, "node_modules/.cache/share-cards");
fs.mkdirSync(out, { recursive: true });
fs.mkdirSync(work, { recursive: true });
const only = process.argv.slice(2);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [card, locales] of Object.entries(cards)) for (const [locale, lines] of Object.entries(locales)) {
  const name = `${card}-${locale}`;
  if (only.length && !only.includes(name)) continue;
  const lang = locale === "zh-tw" ? "zh-Hant" : locale;
  const html = path.join(work, name + ".html");
  fs.writeFileSync(html, `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>${NOTO}</style><style>:root{--mark:url("data:image/svg+xml;base64,${Buffer.from(JSON.parse(mark)).toString("base64")}")}${faces}${CSS}</style><body>${DRAW[card](lines)}`);
  await page.goto(pathToFileURL(html).href, { waitUntil: "networkidle" });
  const seen = await page.evaluate(async () => {
    const h1 = document.querySelector("h1"), family = getComputedStyle(h1).fontFamily;
    await document.fonts.load(`700 80px ${family}`, h1.textContent);
    await document.fonts.ready;
    const pictures = [...document.images].every((i) => i.complete && i.naturalWidth > 0);
    return { drawn: document.fonts.check(`700 80px ${family}`, h1.textContent), pictures };
  });
  if (!seen.drawn || !seen.pictures) throw new Error(`${name}: the typeface or a picture did not load`);
  await page.screenshot({ path: path.join(out, name + ".jpg"), type: "jpeg", quality: 92 });
  console.log(name, fs.statSync(path.join(out, name + ".jpg")).size);
}
await browser.close();
