/**
 * Mock-up: the brand page keeps the whole DESIGN.md behind one closed line at its foot (asked of the owner 2026-12-29).
 * It lays the line over a drawing of mock-brand.mjs, so the rest is the approved page.
 * node scripts/report/mock-fulltext.mjs <drawing.html> <DESIGN.md> <out dir>
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const [drawing, file, out] = process.argv.slice(2);
const { chromium } = createRequire(path.resolve("web") + "/")("playwright-core");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const body = fs.readFileSync(file, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "").split("\n").slice(0, 60).map((l) => {
  const h = l.match(/^(#{1,4}) (.*)/);
  const t = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>").replace(/\[(.+?)\]\((.+?)\)/g, "<a>$1</a>");
  return h ? "<h4 class=\"l" + h[1].length + "\">" + t(h[2]) + "</h4>" : /^[-*] /.test(l) ? "<p class=\"li\">" + t(l.slice(2)) + "</p>" : l.trim() ? "<p>" + t(l) + "</p>" : "";
}).join("");
const css = ".ft{margin:112px 0 0;background:var(--tray);border-radius:28px;padding:6px}.ft summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 24px;font-size:17px;font-weight:600;letter-spacing:-.02em;cursor:pointer}.ft summary::-webkit-details-marker{display:none}.ft summary svg{width:20px;height:20px;color:var(--ink2);flex:none}.ft[open] summary svg{transform:rotate(180deg)}.ft div{background:var(--cell);border-radius:22px;padding:32px 36px;height:560px;overflow:hidden;font-size:15px;line-height:1.65;text-align:left}.ft h4{font-size:17px;font-weight:650;margin:22px 0 8px}.ft h4.l1{font-size:22px;margin-top:0}.ft p{margin:0 0 10px;color:var(--ink2)}.ft p.li{padding-left:14px;text-indent:-14px}.ft p.li:before{content:'·  '}.ft code{font-family:ui-monospace,Menlo,monospace;font-size:13px}@media(max-width:640px){.ft{margin:72px 0 0}.ft div{padding:24px 20px;height:420px}}.bar{display:none!important}";
const row = '<details class="ft"><summary>DESIGN.md 전문<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></summary><div>' + body + "</div></details>";

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
for (const [w, h] of [[1440, 900], [390, 760]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 600 ? 2 : 1 });
  await page.goto("file://" + path.resolve(drawing));
  await page.addStyleTag({ content: css + "html{scroll-behavior:auto!important}" });
  await page.evaluate((r) => document.querySelector(".one").insertAdjacentHTML("beforeend", r), row);
  for (const open of [false, true]) {
    await page.evaluate((o) => { document.querySelector(".ft").open = o; const f = document.querySelector(".ft"); scrollTo(0, o ? f.getBoundingClientRect().top + scrollY - 110 : 1e6); }, open);
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(out, "fulltext-" + (open ? "open" : "closed") + "-" + w + ".jpg"), type: "jpeg", quality: 84 });
  }
}
await browser.close();
