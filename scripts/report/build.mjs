#!/usr/bin/env node
/**
 * Builds the owner report page from a data file. The page is what gets published as the living review artifact
 * (owner 2026-11-30: every report as an artifact, with before/after or new screens so a decision can be made from
 * the page). Pictures come from scripts/report/shoot.mjs and sit beside the page in img/; neither the page nor the
 * pictures are committed.
 *
 *   node scripts/report/build.mjs <report.json> [out.html]      default out: index.html beside the data file
 *
 * report.json:
 *   { title, date, lede, how, basis,
 *     approvals: [ { tag, title, merge, summary, changes: [..], figures: [..], notShown: [..], recommend, reply } ],
 *     decisions: [ { title, body, options: [ { k, t, d, rec } ], open } ],
 *     done: [ { k, t } ], running: [ { k, t } ], next: [ { k, t, mock } ],
 *     goals: { head: [..], rows: [[..]] }, numbers: [ { k, v, d } ], rules: [ { k, t } ] }
 * figure: { kind: "pair", before, after, caption, phone, tall }  two pictures, labelled 전 / 후
 *         { kind: "new", items: [ { src, caption, phone, tall } ] }   new screens, labelled 새 화면
 *         { kind: "mock", items: [ … ] }   still mock-ups shown before anything is built, labelled 시안
 *         { kind: "now", items: [ … ] }    the live site as it is, labelled 지금
 * A decision may carry figures too (mock-ups to choose between).
 * "tall" puts a whole-page picture in a frame that scrolls; "phone" shows a 390px picture at phone width.
 * The page is written without doctype/html/head/body (the artifact viewer wraps it); `pageTitle` is the stable name of the
 * living artifact (its <title>), `title` the heading of this edition.
 * Text fields are plain text; `code` in backticks becomes <code>. A picture named in the data but missing on disk
 * stops the build.
 */
import fs from "node:fs";
import path from "node:path";

const [dataFile, outArg] = process.argv.slice(2);
if (!dataFile) { console.error("usage: build.mjs <report.json> [out.html]"); process.exit(2); }
const dir = path.dirname(path.resolve(dataFile));
const d = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const out = outArg ? path.resolve(outArg) : path.join(dir, "index.html");

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const t = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
const img = (src, alt) => {
  if (!fs.existsSync(path.join(dir, src))) throw new Error("missing picture: " + src);
  return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
};
const shot = (src, label, cls, o) =>
  `<figure class="shot${o.phone ? " phone" : ""}"><div class="frame${o.tall ? " tall" : ""}">${img(src, label + ": " + (o.caption ?? ""))}</div><figcaption class="${cls}">${esc(label)}</figcaption></figure>`;
const figure = (f) => {
  if (f.kind === "pair") return `<div class="fig"><div class="pair${f.phone ? " phones" : ""}">${shot(f.before, "전", "b", f)}${shot(f.after, "후", "a", f)}</div>${f.caption ? `<p class="cap">${t(f.caption)}</p>` : ""}</div>`;
  const label = { mock: "시안", now: "지금" }[f.kind] ?? "새 화면";
  return `<div class="fig"><div class="news">${f.items.map((i) => shot(i.src, label + (i.caption ? " · " + i.caption : ""), f.kind === "now" ? "b" : "n", i)).join("")}</div>${f.caption ? `<p class="cap">${t(f.caption)}</p>` : ""}</div>`;
};
/* a decision body: blank lines split paragraphs; one starting with "> " is text the owner copies, shown as a block */
const paras = (s) => String(s ?? "").split("\n\n").map((p) => (p.startsWith("> ") ? `<p class="copy">${t(p.slice(2))}</p>` : `<p>${t(p)}</p>`)).join("");
const list = (items) => `<ul>${items.map((x) => `<li>${t(x)}</li>`).join("")}</ul>`;
const kt = (items) => `<dl class="kt">${items.map((x) => `<div><dt>${t(x.k)}${x.mock ? '<span class="chip">시안 먼저</span>' : ""}</dt><dd>${t(x.t)}</dd></div>`).join("")}</dl>`;

const approvals = d.approvals.map((c, i) => `
<section class="card" id="a${i + 1}">
  <p class="tag">${t(c.tag)}</p>
  <h3>${t(c.title)}</h3>
  <p>${t(c.summary)}</p>
  ${c.merge ? `<p class="warn">${t(c.merge)}</p>` : ""}
  <h4>보게 될 변화</h4>${list(c.changes)}
  ${c.figures.map(figure).join("")}
  <h4>그림으로 확인하지 못한 것</h4>${list(c.notShown)}
  <p class="rec"><b>추천</b> ${t(c.recommend)}</p>
  <p class="reply"><b>답</b> ${t(c.reply)}</p>
</section>`).join("");

const decisions = d.decisions.map((c, i) => `
<section class="card" id="d${i + 1}">
  <p class="tag">정할 것 ${i + 1}</p>
  <h3>${t(c.title)}</h3>
  ${paras(c.body)}
  ${c.open ? `<p><b>열어 볼 것</b> ${t(c.open)}</p>` : ""}
  ${(c.figures ?? []).map(figure).join("")}
  <div class="opts">${c.options.map((o) => `<div class="opt${o.rec ? " on" : ""}"><b>${esc(o.k)}</b>${t(o.t)}${o.rec ? '<span class="chip">추천</span>' : ""}${o.d ? `<br><span class="small">${t(o.d)}</span>` : ""}</div>`).join("")}</div>
</section>`).join("");

const html = `<meta name="claude:viewport-fit-sides" content="cover">
<title>${esc(d.pageTitle ?? d.title)}</title>
<style>
:root{--bg:#f5f5f3;--paper:#fff;--ink:#17181a;--ink2:#5b5e66;--line:#e1e1dc;--accent:#3b5bdb;--tint:#eef2ff;--b:#b45309;--a:#1d4ed8;--warn:#fff4e5}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#111214;--paper:#1a1b1e;--ink:#ececea;--ink2:#a3a6ad;--line:#2c2e33;--accent:#8ea2ff;--tint:#1e2440;--b:#f5a524;--a:#8ea2ff;--warn:#3a2c12;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#111214;--paper:#1a1b1e;--ink:#ececea;--ink2:#a3a6ad;--line:#2c2e33;--accent:#8ea2ff;--tint:#1e2440;--b:#f5a524;--a:#8ea2ff;--warn:#3a2c12;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.7 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif;word-break:keep-all;overflow-wrap:anywhere}
main{max-width:1080px;margin:0 auto;padding-block:40px 96px;padding-left:max(20px,env(safe-area-inset-left,0px));padding-right:max(20px,env(safe-area-inset-right,0px))}
h1{font-size:30px;line-height:1.3;margin:0 0 6px}
h2{font-size:23px;line-height:1.35;margin:48px 0 14px;padding-top:20px;border-top:2px solid var(--ink)}
h3{font-size:20px;line-height:1.4;margin:0 0 6px}
h4{font-size:14px;margin:18px 0 4px;color:var(--ink2);font-weight:650}
p{margin:0 0 10px}
ul{margin:0 0 10px;padding-left:20px}
li{margin:3px 0}
a{color:var(--accent);text-underline-offset:3px}
.copy{background:var(--tint);border-radius:10px;padding:14px 16px;user-select:all}
code{font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--bg);padding:1px 5px;border-radius:6px}
.lede{color:var(--ink2);margin-bottom:14px}
.how,.warn{padding:12px 16px;border-radius:12px;font-size:15px}
.how{background:var(--tint)}
.warn{background:var(--warn)}
.toc{display:flex;flex-wrap:wrap;gap:8px 14px;margin:16px 0 0;padding:0;list-style:none;font-size:15px}
.card{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:22px;margin:0 0 20px}
.tag{font-size:13px;font-weight:650;color:var(--accent);margin:0 0 4px}
.chip{display:inline-block;margin-left:8px;padding:0 8px;border-radius:999px;background:var(--tint);color:var(--accent);font-size:12px;font-weight:700;line-height:20px;vertical-align:2px}
.rec,.reply{margin-top:10px;padding:10px 14px;border-radius:12px;background:var(--tint)}
.reply{background:var(--bg)}
.fig{margin:16px 0 6px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}
.pair.phones{max-width:640px}
.news{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}
.news .shot{flex:1 1 420px;min-width:0}
.news .shot.phone{flex:0 1 300px}
.shot{margin:0;min-width:0}
.frame{border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}
.frame.tall{max-height:620px;overflow-y:auto}
.frame img{display:block;width:100%;height:auto}
figcaption{font-size:13px;font-weight:650;margin:6px 0 0}
figcaption.b{color:var(--b)}figcaption.a{color:var(--a)}figcaption.n{color:var(--accent)}
.cap{font-size:14px;color:var(--ink2);margin:8px 0 0}
.opts{display:grid;gap:8px;margin-top:8px}
.opt{border:1px solid var(--line);border-radius:12px;padding:10px 14px}
.opt.on{border-color:var(--accent);background:var(--tint)}
.opt b{margin-right:8px}
.small{font-size:14px;color:var(--ink2)}
.kt{margin:0;display:grid;gap:10px}
.kt dt{font-weight:650}
.kt dd{margin:0;color:var(--ink2)}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
th{color:var(--ink2);font-weight:650}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:0 0 18px}
.num{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.num b{display:block;font-size:26px;line-height:1.2;font-variant-numeric:tabular-nums}
.num span{font-size:14px;color:var(--ink2)}
@media (max-width:700px){.pair{grid-template-columns:1fr}h1{font-size:25px}.card{padding:16px}}
</style>
<main>
<h1>${esc(d.title)}</h1>
<p class="lede">${t(d.lede)}</p>
<p class="how">${t(d.how)}</p>
<ul class="toc"><li><a href="#approve">승인할 것 ${d.approvals.length}</a></li><li><a href="#decide">정할 것 ${d.decisions.length}</a></li><li><a href="#done">한 일</a></li><li><a href="#next">진행 중과 다음</a></li><li><a href="#goals">목표와 남은 일</a></li><li><a href="#rules">일하는 방식</a></li></ul>

<h2 id="approve">승인할 것</h2>
<p class="small">${t(d.basis)}</p>
${approvals}

<h2 id="decide">정할 것</h2>
${decisions}

<h2 id="done">한 일</h2>
<section class="card">${kt(d.done)}</section>

<h2 id="next">진행 중과 다음</h2>
<section class="card"><h3>지금 도는 것</h3>${kt(d.running)}</section>
<section class="card"><h3>다음에 할 것</h3>${kt(d.next)}</section>

<h2 id="goals">목표와 남은 일</h2>
<div class="nums">${d.numbers.map((n) => `<div class="num"><b>${esc(n.v)}</b>${esc(n.k)}<br><span>${t(n.d)}</span></div>`).join("")}</div>
<section class="card"><table><tr>${d.goals.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${d.goals.rows.map((r) => `<tr>${r.map((c) => `<td>${t(c)}</td>`).join("")}</tr>`).join("")}</table></section>

<h2 id="rules">일하는 방식</h2>
<section class="card">${kt(d.rules)}</section>
</main>
`;
fs.writeFileSync(out, html);
console.log(out, Math.round(html.length / 1024) + " KB");
