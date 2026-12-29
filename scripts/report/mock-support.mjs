/**
 * Mock-up: /support, the page the public listings of ChatGPT and Claude ask for. Two layouts, drawn with the new site's own
 * header, footer and trays: it opens a running /ko/connect and puts the drawing in its place.
 * node scripts/report/mock-support.mjs <base url> <out dir>
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const [base, out] = process.argv.slice(2);
const { chromium } = createRequire(path.resolve("web") + "/")("playwright-core");
const MAIL = "메일 보내기", GIT = "GitHub에 남기기";
const ROWS = [
  ["값이 실제와 달라요", "회사 이름과 확인할 수 있는 주소를 보내 주세요. 다시 확인해서 고칩니다.", [MAIL, GIT]],
  ["에이전트가 연결되지 않아요", "쓰는 에이전트와 화면에 나온 오류를 보내 주세요. 로그인이나 키는 필요 없습니다.", ["연결 방법 보기", MAIL]],
  ["우리 회사 자료를 내리고 싶어요", "어떤 로고나 화면인지 알려 주세요. 요청하시면 내립니다.", [MAIL, GIT]],
  ["없는 회사를 넣고 싶어요", "회사 이름과 사이트 주소만 있으면 됩니다.", [GIT, MAIL]],
  ["보안 문제를 찾았어요", "공개된 곳에 올리기 전에 메일로 먼저 알려 주세요.", [MAIL]],
  ["그 밖의 문의", "제휴, 취재, 제안도 메일로 받습니다.", [MAIL]],
];
const acts = (a) => '<div class="su-acts">' + a.map((x) => '<a class="kit-pill kit-pill-small">' + x + "</a>").join("") + "</div>";
const hero = '<section class="cn-hero"><h1>문의하기</h1><p>메일로 보내 주시면 됩니다. GitHub에 남긴 글은 누구나 볼 수 있습니다.</p></section>';
const LAYOUTS = {
  a: '<div class="kit-panel su-cells">' + ROWS.map(([q, d, a]) => '<div class="kit-card"><h2>' + q + "</h2><p>" + d + "</p>" + acts(a) + "</div>").join("") + "</div>",
  b: '<div class="kit-panel su-rows">' + ROWS.map(([q, d, a], i) => '<details class="kit-card"' + (i ? "" : " open") + "><summary>" + q + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></summary><p>' + d + "</p>" + acts(a) + "</details>").join("") + "</div>",
};
const css = `.su-cells{--cols:3}.su-cells .kit-card{display:flex;flex-direction:column;padding:28px 28px 26px;min-height:236px}.kit .su-cells h2{font-size:20px;font-weight:640;letter-spacing:-.024em;line-height:1.4;text-align:left;margin:0 0 8px}.su-cells p,.su-rows p{font-size:16px;line-height:1.65;color:var(--sq-ink-2)}.su-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto;padding-top:22px}
.su-rows{max-width:720px;margin:0 auto}.su-rows summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:22px 26px;font-size:18px;font-weight:620;letter-spacing:-.02em;line-height:1.4;cursor:pointer}.su-rows summary::-webkit-details-marker{display:none}.su-rows summary svg{width:20px;height:20px;color:var(--sq-ink-2)}.su-rows [open] summary svg{transform:rotate(180deg)}.su-rows p,.su-rows .su-acts{padding-left:26px;padding-right:26px}.su-rows .su-acts{padding-top:18px;padding-bottom:26px}
@media(max-width:760px){.su-cells{--cols-s:1}.su-cells .kit-card{min-height:0;padding:22px}.kit .su-cells h2{font-size:18px}.su-rows summary{padding:19px 20px;font-size:17px}.su-rows p,.su-rows .su-acts{padding-left:20px;padding-right:20px}}`;

fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 600 ? 2 : 1, locale: "ko-KR" });
  await page.goto(base + "/ko/connect", { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.addStyleTag({ content: css });
  await page.evaluate(() => { document.querySelectorAll("[aria-current=page]").forEach((e) => e.removeAttribute("aria-current")); [...document.querySelectorAll("button")].find((b) => b.innerText.trim() === "거부")?.click(); });
  for (const [k, body] of Object.entries(LAYOUTS)) {
    await page.evaluate((x) => { document.querySelector("#main .kit-w").innerHTML = x; scrollTo(0, 0); }, hero + body);
    await page.waitForTimeout(500);
    console.log(w, k, await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    await page.screenshot({ path: path.join(out, "support-" + k + "-" + w + ".jpg"), type: "jpeg", quality: 84, fullPage: true });
  }
}
await browser.close();
