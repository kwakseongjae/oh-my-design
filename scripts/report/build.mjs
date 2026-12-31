#!/usr/bin/env node
/**
 * Builds the owner report page from a data file. The page is what gets published as the living review artifact
 * (owner 2026-11-30: every report as an artifact, with before/after or new screens so a decision can be made from
 * the page). The first screen is the answer sheet itself: every decision with its options, the recommendation marked,
 * and the reply text the owner copies into the chat. Pictures come from scripts/report/shoot.mjs and the mock-*.mjs
 * scripts and sit beside the page; neither the page nor the pictures are committed.
 *
 *   node scripts/report/build.mjs <report.json> [out.html]      default out: index.html beside the data file
 *
 * Publish index.html together with every picture it names (printed on the last line of the output) under the same
 * relative paths.
 *
 * report.json:
 *   { title, pageTitle, date, lede, about, basis,
 *     approvals: [ { tag, title, merge, summary, changes: [..], figures: [..], notShown: [..], recommend, reply } ],
 *     decisions: [ { id, group, title, ask, body, notes: [..], figures: [..], posts: [ { title, items: [ { t, with } ] } ], options: [ { k, t, d, rec } ] } ],
 *     look: { title, body, figures: [..] },   how work under way looks now; it asks for nothing
 *     request: { title, body, targets: [..], states: [..], label: "시험", last: true },   label starts its line in the reply; last puts it below the decisions
 *     done: [ { k, t } ], running: [ { k, t } ], next: [ { k, t, mock } ],
 *     goals: { head: [..], rows: [[..]] }, numbers: [ { k, v, d } ], rules: [ { k, t } ] }
 * id is the section's hash and the key a pick is remembered under: ASCII, and never reused for another question.
 * group starts a new block on the answer sheet when it changes. title is the short name used in the reply; ask the question.
 * request is something only the owner can do (a hand test); its results join the reply.
 * figure: { kind: "pair", before, after, caption, phone, tall }  two pictures, labelled 전 / 후
 *         { kind: "new" | "mock" | "now", items: [ { src, caption, phone, tall } ], caption, label }   새 화면 / 시안 / 지금, or label
 *         { video: [ { src: "a.mp4", poster: "a.jpg", caption, phone } ] }   films, played in the page
 *         { try: [ { src: "m/a.html", label } ] }   buttons that open a self-contained page over the report, to hover and press
 * "tall" puts a whole-page picture in a frame that scrolls; "phone" shows a 390px picture at phone width. A picture opens
 * large when pressed.
 * Text fields are plain text; `code` in backticks becomes <code>, [text](https://…) a link. In body, blank lines split paragraphs
 * and one starting with "> " is text the owner copies. A picture named in the data but missing on disk stops the build.
 */
import fs from "node:fs";
import path from "node:path";

const [dataFile, outArg] = process.argv.slice(2);
if (!dataFile) { console.error("usage: build.mjs <report.json> [out.html]"); process.exit(2); }
const dir = path.dirname(path.resolve(dataFile));
const d = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const out = outArg ? path.resolve(outArg) : path.join(dir, "index.html");
const pictures = new Set();

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const t = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
const copyBox = (s) => '<div class="copy"><p>' + esc(s) + '</p><button type="button" class="b small" data-copy="' + esc(s) + '">글 복사</button></div>';
const paras = (s) => String(s ?? "").split("\n\n").filter(Boolean).map((p) => (p.startsWith("> ") ? copyBox(p.slice(2)) : "<p>" + t(p).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") + "</p>")).join("");
const list = (items) => (items?.length ? "<ul>" + items.map((x) => "<li>" + t(x) + "</li>").join("") + "</ul>" : "");
const kt = (items) => '<dl class="kt">' + items.map((x) => "<div><dt>" + t(x.k) + (x.mock ? " <small>시안 먼저</small>" : "") + "</dt><dd>" + t(x.t) + "</dd></div>").join("") + "</dl>";
/* width and height of a JPEG, so a picture's place is kept before it loads */
const size = (f) => { const b = fs.readFileSync(f); for (let i = 2; i < b.length - 9; ) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return ' width="' + b.readUInt16BE(i + 7) + '" height="' + b.readUInt16BE(i + 5) + '"'; i += 2 + b.readUInt16BE(i + 2); } return ""; };
const shot = (src, label, o) => {
  if (!fs.existsSync(path.join(dir, src))) throw new Error("missing picture: " + src);
  pictures.add(src);
  return '<figure class="shot' + (o.phone ? " phone" : "") + '"><button type="button" class="frame' + (o.tall ? " tall" : "") + '" aria-label="' + esc(label) + ' 크게 보기"><img src="' + esc(src) + '" alt="' + esc(label) + '"' + size(path.join(dir, src)) + ' loading="lazy"></button><figcaption>' + esc(label) + "</figcaption></figure>";
};
/* posts as they will go out, line breaks kept */
const posts = (g) => '<h3>' + esc(g.title) + '</h3><div class="posts">' + g.items.map((x) => copyBox(x.t) + (x.with ? '<p class="cap">' + esc(x.with) + "</p>" : "")).join("") + "</div>";
const film = (x) => { for (const s of [x.src, x.poster]) { if (!fs.existsSync(path.join(dir, s))) throw new Error("missing film: " + s); pictures.add(s); } return '<figure class="shot film' + (x.phone ? " phone" : "") + '"><video controls playsinline preload="metadata" src="' + esc(x.src) + '" poster="' + esc(x.poster) + '"' + size(path.join(dir, x.poster)) + '></video><figcaption>' + esc(x.caption) + "</figcaption></figure>"; };
const figure = (f) => {
  if (f.video) return '<div class="fig"><div class="shots">' + f.video.map(film).join("") + "</div></div>";
  if (f.try) return '<div class="acts">' + f.try.map((x) => { if (!fs.existsSync(path.join(dir, x.src))) throw new Error("missing page: " + x.src); pictures.add(x.src); return '<button type="button" class="b" data-try="' + esc(x.src) + '">' + esc(x.label) + "</button>"; }).join("") + "</div>";
  const items = f.kind === "pair" ? [[f.before, "전", f], [f.after, "후", f]] : f.items.map((i) => [i.src, (f.label ?? { mock: "시안", now: "지금" }[f.kind] ?? "새 화면") + (i.caption ? " · " + i.caption : ""), i]);
  return '<div class="fig"><div class="shots">' + items.map((x) => shot(...x)).join("") + "</div>" + (f.caption ? '<p class="cap">' + t(f.caption) + "</p>" : "") + "</div>";
};

const D = d.decisions.map((c, i) => ({ ...c, id: c.id ?? "d" + (i + 1), n: i + 1 }));
const ids = new Set(D.map((c) => c.id));
if (ids.size !== D.length) throw new Error("two decisions share an id");
/* on the answer sheet a lettered option carries its name, any other shows the name alone */
const name = (o) => (/^([A-Z]\d?|[가-하])$/.test(o.k) ? o.k + " " + o.t : o.t);
const picks = (c, big) => '<div class="picks' + (big ? " big" : "") + '" role="group" aria-label="' + esc(c.title) + '">' + c.options.map((o) => '<button type="button" class="pick" data-d="' + c.id + '" data-o="' + esc(o.k) + '" aria-pressed="false"><b>' + esc(big ? o.k : name(o)) + (o.rec ? " <i>추천</i>" : "") + "</b>" + (big ? "<span>" + t(o.t) + "</span>" + (o.d ? "<small>" + t(o.d) + "</small>" : "") : "") + "</button>").join("") + "</div>";
let g = null;
const sheet = D.map((c) => (c.group && c.group !== g ? '<h2 class="grp">' + esc((g = c.group)) + "</h2>" : "") + '<div class="row"><div><a href="#' + c.id + '">' + c.n + ". " + esc(c.title) + "</a><p>" + t(c.ask ?? "") + "</p></div>" + picks(c) + "</div>").join("");
const details = D.map((c) => '<section id="' + c.id + '" class="dec"><h2>' + c.n + ". " + esc(c.title) + '</h2><p class="ask">' + t(c.ask ?? "") + "</p>" + paras(c.body) + list(c.notes) + (c.figures ?? []).map(figure).join("") + (c.posts ?? []).map(posts).join("") + picks(c, true) + "</section>").join("");
const approvals = (d.approvals ?? []).map((c, i) => '<section id="a' + (i + 1) + '" class="dec"><p class="cap">' + t(c.tag) + "</p><h2>" + t(c.title) + "</h2><p>" + t(c.summary) + "</p>" + (c.merge ? "<p><b>" + t(c.merge) + "</b></p>" : "") + "<h3>보게 될 변화</h3>" + list(c.changes) + (c.figures ?? []).map(figure).join("") + "<h3>그림으로 확인하지 못한 것</h3>" + list(c.notShown) + "<p><b>추천</b> " + t(c.recommend) + "</p><p><b>답</b> " + t(c.reply) + "</p></section>").join("");
const R = d.request;
const request = R ? '<section id="test" class="dec"><h2>' + esc(R.title) + "</h2>" + paras(R.body) + '<div class="tests">' + R.targets.map((x, i) => '<label for="t' + i + '">' + esc(x) + '<select id="t' + i + '" data-t="' + esc(x) + '"><option value="">아직</option>' + R.states.map((s) => "<option>" + esc(s) + "</option>").join("") + "</select></label>").join("") + "</div></section>" : "";
const L = d.look;
const look = L ? '<section id="look" class="dec"><h2>' + esc(L.title) + "</h2>" + paras(L.body) + (L.figures ?? []).map(figure).join("") + "</section>" : "";
/* a table near the top, for "where does this stand"; on phones each row becomes a small list */
const B = d.board;
const board = B ? '<section id="board" class="dec"><h2>' + esc(B.title) + "</h2>" + paras(B.body) + '<table class="bd"><thead><tr>' + B.head.map((h) => "<th>" + esc(h) + "</th>").join("") + "</tr></thead><tbody>" + B.rows.map((r) => "<tr>" + r.map((c, i) => '<td data-h="' + esc(B.head[i]) + '">' + (i ? t(c) : "<b>" + t(c) + "</b>") + "</td>").join("") + "</tr>").join("") + "</tbody></table></section>" : "";
const payload = JSON.stringify({ key: "omd-report-" + (d.edition ?? d.date), head: "OmD " + d.date + " 답", rl: d.request?.label ?? "시험", D: D.map((c) => ({ id: c.id, n: c.n, title: c.title, o: c.options.map((o) => ({ k: o.k, t: o.t, rec: !!o.rec })) })) }).replace(/</g, "\\u003c");

const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.pageTitle ?? d.title)}</title>
<meta name="claude:search" content="${esc(d.about ?? d.lede)}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#131318);--ink:light-dark(#13131a,#f1f1f5);--ink2:light-dark(#5a5a63,#b0b0bb);--band:light-dark(#f4f4fb,#1c1c24);--line:light-dark(#dcdce4,#34343f);--p:light-dark(#6749e2,#9c8cff);--on:light-dark(#fff,#131318);--tint:light-dark(#efecff,#292447)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:20px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Pretendard Variable",Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;word-break:keep-all;overflow-wrap:anywhere;overflow-x:clip}
.w{max-width:1200px;margin:0 auto;padding:44px 24px 120px;display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:0 48px}
.top{grid-column:1/-1;margin-bottom:28px}
h1{font-size:42px;line-height:1.15;letter-spacing:-.025em;font-weight:750;margin:0 0 12px}
h2{font-size:26px;line-height:1.3;letter-spacing:-.02em;font-weight:720;margin:0 0 6px}h3{font-size:17px;margin:24px 0 6px}
p{margin:0 0 12px;max-width:66ch}.lede{font-size:18px;color:var(--ink2)}ul{margin:0 0 14px;padding-left:20px;max-width:66ch}li{margin:5px 0}
a{color:inherit;text-underline-offset:4px;text-decoration-color:var(--p)}code{font:14px/1.5 ui-monospace,Menlo,monospace;background:var(--band);border-radius:5px;padding:1px 5px}
button,select,textarea{font:inherit;color:inherit}:focus-visible{outline:2px solid var(--p);outline-offset:3px}
.b{min-height:44px;padding:0 20px;border:0;border-radius:99px;background:var(--p);color:var(--on);font-weight:650;cursor:pointer}.b.line{background:none;box-shadow:inset 0 0 0 1px var(--line);color:var(--ink)}.b.small{padding:0 16px;font-size:15px}
.acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}.acts[hidden]{display:none}
.grp{font-size:18px;margin:28px 0 4px}.grp:first-child{margin-top:0}
.row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:6px 28px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}.row a{font-weight:680;font-size:17px}.row p{margin:2px 0 0;font-size:15px;line-height:1.5;color:var(--ink2)}
.picks{display:flex;flex-wrap:wrap;gap:8px}
.pick{min-height:44px;padding:0 16px;border:0;border-radius:12px;background:var(--band);cursor:pointer;text-align:left}.pick b{font-weight:620;font-size:15px}.pick i{font-style:normal;font-size:13px;color:var(--p);margin-left:3px;font-weight:650}
.pick[aria-pressed=true]{background:var(--p);color:var(--on)}.pick[aria-pressed=true] i,.picks .pick[aria-pressed=true] small{color:inherit}
.picks.big{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-top:22px}.big .pick{padding:16px 18px;align-self:stretch;display:flex;flex-direction:column;gap:3px}.big .pick b{font-size:17px}.big .pick small{font-size:14.5px;line-height:1.5;color:var(--ink2);margin-top:4px}
.side{position:sticky;top:24px;align-self:start;background:var(--band);border-radius:20px;padding:22px}.side h2{font-size:18px;margin-bottom:8px}
#reply{white-space:pre-wrap;font-size:15px;line-height:1.6;margin:0 0 14px;max-height:46vh;overflow:auto}
.side textarea{width:100%;min-height:76px;border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:10px 12px;font-size:16px;resize:vertical;margin:4px 0 12px}.side label{font-size:14px;color:var(--ink2)}.side .b{width:100%}
.dec{margin-top:88px}.ask{font-size:18px;font-weight:600;margin-bottom:14px}
.copy{background:var(--band);border-radius:14px;padding:16px 18px;margin:0 0 14px;max-width:70ch}.copy p{margin-bottom:12px;white-space:pre-line}
.fig{margin:24px 0}.shots{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}.shot{margin:0;flex:1 1 340px}.shot.phone{flex:0 1 184px}.film video{display:block;width:100%;height:auto;border-radius:14px;background:#000}.shot.film.phone{flex:0 1 320px}.shot.film:not(.phone){flex:1 1 480px}.posts .copy p{white-space:pre-line}
.frame{display:block;width:100%;padding:0;border:0;border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px var(--line);cursor:zoom-in}.frame.tall{max-height:440px}.frame img{display:block;width:100%;height:auto}
figcaption,.cap{font-size:14px;color:var(--ink2);margin-top:8px;line-height:1.5}
.tests{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:18px}.tests label{font-weight:620;font-size:15px}.tests select{display:block;width:100%;min-height:44px;margin-top:6px;border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:0 12px;font-size:16px}
.kt{margin:14px 0 0}.kt div{display:grid;grid-template-columns:180px minmax(0,1fr);gap:4px 20px;padding:12px 0;border-top:1px solid var(--line)}.kt dt{font-weight:650}.kt dd{margin:0;color:var(--ink2)}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px;margin:18px 0}.nums b{display:block;font-size:28px;line-height:1.25;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.nums span{font-size:14px;color:var(--ink2)}
table{width:100%;border-collapse:collapse;font-size:15px;margin-top:14px}th,td{text-align:left;overflow-wrap:break-word;padding:10px 12px 10px 0;border-top:1px solid var(--line);vertical-align:top}th{color:var(--ink2);font-weight:600}
@media(max-width:700px){.bd thead{display:none}.bd tr{display:block;border-top:1px solid var(--line);padding:12px 0}.bd td{display:block;border:0;padding:2px 0}.bd td:not(:first-child)::before{content:attr(data-h) " ";color:var(--ink2);font-size:14px;margin-right:6px}}
.bar{display:none}dialog{border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:var(--bg);overflow:auto}dialog iframe{display:block;width:100%;height:100%;border:0;background:#fff}dialog img{display:block;margin:0 auto;max-width:100%;height:auto}dialog .b{position:fixed;top:14px;right:14px}
@media(max-width:960px){.w{grid-template-columns:minmax(0,1fr);padding:28px 18px 120px}h1{font-size:32px}h2{font-size:23px}.grp{font-size:17px}.row{grid-template-columns:minmax(0,1fr);padding:16px 0}.row .picks{margin-top:4px}.side{position:static;margin-top:40px}.dec{margin-top:64px}.kt div{grid-template-columns:minmax(0,1fr)}.shot.phone{flex:0 1 calc(50% - 8px)}.bar{display:flex;position:fixed;inset:auto 0 0 0;padding:10px 18px calc(10px + env(safe-area-inset-bottom,0px));background:var(--bg);border-top:1px solid var(--line);align-items:center;justify-content:space-between;gap:12px;font-weight:620}}
</style></head><body>
<div class="w">
<div class="top"><h1>${esc(d.title)}</h1><p class="lede">${t(d.lede)}</p><div class="acts"${D.length ? "" : " hidden"}><button type="button" class="b" id="all">추천대로 모두 고르기</button><button type="button" class="b line" id="clear">모두 지우기</button></div></div>
<main>
${sheet}${board}${R?.last ? "" : request}${approvals}${details}${R?.last ? request : ""}${look}
<section id="status" class="dec"><h2>한 일과 다음</h2><p class="cap">${t(d.basis)}</p>${kt([...(d.done ?? []), ...(d.running ?? [])])}<h3>${D.length ? "답을 받으면 하는 순서" : "다음 순서"}</h3>${kt(d.next ?? [])}</section>
<section id="goals" class="dec"><h2>목표와 남은 일</h2><div class="nums">${(d.numbers ?? []).map((n) => "<div><b>" + esc(n.v) + "</b>" + esc(n.k) + "<br><span>" + t(n.d) + "</span></div>").join("")}</div>${d.goals ? "<table><tr>" + d.goals.head.map((h) => "<th>" + esc(h) + "</th>").join("") + "</tr>" + d.goals.rows.map((r) => "<tr>" + r.map((c) => "<td>" + t(c) + "</td>").join("") + "</tr>").join("") + "</table>" : ""}${kt(d.rules ?? [])}</section>
</main>
<aside class="side" id="answer"><h2>보내실 답</h2><p id="reply"></p><label for="memo">덧붙일 말</label><textarea id="memo"></textarea><button type="button" class="b" data-reply>답 복사</button></aside>
</div>
<div class="bar"><a id="count" href="#answer"></a><button type="button" class="b" data-reply>답 복사</button></div>
<dialog id="zoom" aria-label="그림 크게 보기"><button type="button" class="b">닫기</button><img alt=""></dialog>
<dialog id="live" aria-label="눌러 보는 시안"><button type="button" class="b">닫기</button><iframe title="눌러 보는 시안"></iframe></dialog>
<script>{
const P=${payload},$=(s)=>document.querySelector(s),$$=(s)=>[...document.querySelectorAll(s)];
let S={p:{},t:{},m:""};
const fit=(x)=>{const s={p:{},t:{},m:String(x?.m??"")};for(const c of P.D)if(c.o.some((o)=>o.k===x?.p?.[c.id]))s.p[c.id]=x.p[c.id];$$("[data-t]").forEach((e)=>{if([...e.options].some((o)=>o.value&&o.value===x?.t?.[e.dataset.t]))s.t[e.dataset.t]=x.t[e.dataset.t]});return s};
const text=()=>{const l=[P.head];for(const c of P.D){const o=c.o.find((o)=>o.k===S.p[c.id]);if(o)l.push(c.n+". "+c.title+": "+o.k+(o.t&&o.t!==o.k?" ("+o.t+")":""))}const r=Object.entries(S.t);if(r.length)l.push(P.rl+": "+r.map((x)=>x.join(" ")).join(", "));if(S.m.trim())l.push("덧붙임: "+S.m.trim());return l};
const draw=()=>{$$("[data-d]").forEach((b)=>b.setAttribute("aria-pressed",S.p[b.dataset.d]===b.dataset.o));$$("[data-t]").forEach((e)=>{e.value=S.t[e.dataset.t]??""});if($("#memo").value!==S.m)$("#memo").value=S.m;const l=text(),n=Object.keys(S.p).length;$("#reply").textContent=l.length>1?l.join("\\n"):"고르시면 여기에 답 글이 만들어집니다.";$("#count").textContent=P.D.length?P.D.length+"개 중 "+n+"개 고름":"보내실 답"};
const save=()=>{try{localStorage.setItem(P.key,JSON.stringify(S))}catch{}draw()};
const copy=async(b,s)=>{const was=b.textContent;try{await navigator.clipboard.writeText(s);b.textContent="복사했습니다"}catch{const r=document.createRange(),e=b.matches("[data-reply]")?$("#reply"):b.previousElementSibling;r.selectNodeContents(e);getSelection().removeAllRanges();getSelection().addRange(r);e.scrollIntoView({block:"center"});b.textContent="글을 골라 두었으니 직접 복사해 주세요"}setTimeout(()=>{b.textContent=was},2400)};
document.addEventListener("click",(e)=>{const p=e.target.closest("[data-d]"),c=e.target.closest("[data-copy]"),r=e.target.closest("[data-reply]"),f=e.target.closest(".frame"),y=e.target.closest("[data-try]");
if(y){const z=$("#live");z.querySelector("iframe").src=y.dataset.try;z.showModal();return}
if(p){const{d,o}=p.dataset;if(S.p[d]===o)delete S.p[d];else S.p[d]=o;save()}else if(c)copy(c,c.dataset.copy);else if(r)copy(r,text().join("\\n"));else if(f){const z=$("#zoom");z.querySelector("img").src=f.querySelector("img").src;z.querySelector("img").alt=f.querySelector("img").alt;z.showModal();z.scrollTop=0}});
$$("#zoom .b,#live .b").forEach((b)=>b.addEventListener("click",()=>b.parentNode.close()));
$("#all").addEventListener("click",()=>{for(const c of P.D){const o=c.o.find((o)=>o.rec);if(o)S.p[c.id]=o.k}save()});
$("#clear").addEventListener("click",()=>{S={p:{},t:{},m:""};save()});
$$("[data-t]").forEach((e)=>e.addEventListener("change",()=>{if(e.value)S.t[e.dataset.t]=e.value;else delete S.t[e.dataset.t];save()}));
$("#memo").addEventListener("input",(e)=>{S.m=e.target.value;save()});
const start=(x)=>{let s=x&&x.p?x:null;if(!s)try{s=JSON.parse(localStorage.getItem(P.key))}catch{}S=fit(s);draw()};
const h=window.claude?.hot;h?.snapshot?.(()=>S);h?.ready?h.ready(start):start(h?.data);
}</script></body></html>
`;
fs.writeFileSync(out, html);
console.log(out, Math.round(html.length / 1024) + " KB");
console.log(JSON.stringify([...pictures]));
