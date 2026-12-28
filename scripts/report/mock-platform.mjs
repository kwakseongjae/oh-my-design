#!/usr/bin/env node
/**
 * Still mock-ups of the platform direction (2026-12-28). Nothing on the site changes and nothing is built: each page is a
 * static HTML file written to <out-dir> and shot in headless Chrome at 1440 and 390.
 *
 *   node scripts/report/mock-platform.mjs <out-dir> [--only a-home,item-29cm] [--html-only]
 *
 * The out dir must be outside any git work tree (the stills show other companies' screens; never committed).
 *
 * Pages: a-home, item-29cm (a rich reference), item-line (an ordinary one), b-home, b-pattern, c-bench, c-pack, connect,
 * plus now-home / now-archive / now-29cm / now-screens shot from the live site for comparison.
 *
 * Colours, sizes and radii are read from web/references/<id>/DESIGN.md or counted over the catalogue at run time. Written by
 * hand here, so not proof that they can be generated: the one-line descriptions, the wording of the text to paste, part names,
 * the grouping of the nine empty-search screens, and the state drawings whose record is prose.
 * Screens are the stills the site already publishes. Brand faces are drawn only when they are openly licensed (Pretendard
 * for 29CM, LINE Seed for LINE); every other specimen is drawn in Wanted Sans and the page says so.
 * Styles: mock-platform.css (web/public/design.md values; spacing is not in design.md, as in mock-article.mjs).
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../..");
const require = createRequire(path.join(REPO, "web/"));
const YAML = require("yaml");
const args = process.argv.slice(2);
const OUT = args.find((a) => !a.startsWith("--"));
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
if (!OUT) { console.error("usage: mock-platform.mjs <out-dir> [--only a,b] [--html-only]"); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });

const LIVE = "https://oh-my-design.kr";
const REFS = path.join(REPO, "web/references");
const read = (id) => {
  const t = fs.readFileSync(path.join(REFS, id, "DESIGN.md"), "utf8");
  return { fm: YAML.parse(t.slice(4, t.indexOf("\n---\n", 4))) ?? {}, body: t.slice(t.indexOf("\n---\n", 4) + 5), bytes: Buffer.byteLength(t) };
};
/* the published catalogue: a branch may carry a reference the site does not have yet */
const LIVE_IDS = new Set(execFileSync("git", ["-C", REPO, "ls-tree", "--name-only", "origin/main:web/references"], { encoding: "utf8" }).split("\n"));
const all = Object.fromEntries(fs.readdirSync(REFS).filter((d) => LIVE_IDS.has(d)).filter((d) => fs.existsSync(path.join(REFS, d, "DESIGN.md"))).map((d) => [d, read(d)]));
const N = Object.keys(all).length;
const px = (v) => { const m = String(v ?? "").match(/^\s*([\d.]+)(px)?(?=\s|$|\/)/); return m ? +m[1] : null; };

/* distribution of each reference's main filled button: the one whose fill is the primary colour, else the first one */
const NOT_BTN = /link|nav|tab|menu|icon|close|toggle|chip|trigger|arrow|carousel|language|locale|search|gnb|filter|sort|header|footer|cookie|skip/;
const mains = Object.entries(all).map(([id, { fm }]) => {
  const prim = String(fm.colors?.primary ?? "").toLowerCase();
  const c = Object.entries(fm.components ?? {}).filter(([n, c]) => c?.type === "button" && !["", "transparent", "none"].includes(String(c.backgroundColor ?? "").toLowerCase()) && "rounded" in c && !NOT_BTN.test(n)).map(([, c]) => c)
    .sort((a, b) => (String(a.backgroundColor).toLowerCase() !== prim) - (String(b.backgroundColor).toLowerCase() !== prim))[0];
  return c && { id, h: px(c.height), r: px(c.rounded) };
}).filter(Boolean);
const heights = mains.map((m) => m.h).filter((x) => x != null), radii = mains.map((m) => m.r).filter((x) => x != null);
const typeCount = (type) => Object.values(all).filter(({ fm }) => Object.values(fm.components ?? {}).some((c) => c?.type === type && "rounded" in c && ("height" in c || "padding" in c || "size" in c))).length;
const btnRefs = Object.values(all).filter(({ fm }) => Object.entries(fm.components ?? {}).some(([n, c]) => c?.type === "button" && c.textColor && !NOT_BTN.test(n) && !["", "transparent", "none"].includes(String(c.backgroundColor ?? "").toLowerCase()) && "rounded" in c && ("height" in c || "padding" in c || "size" in c))).length;
const bins = (vals, edges) => edges.map(([lo, hi, label]) => ({ label, n: vals.filter((v) => v >= lo && v < hi).length, lo, hi }));
/* radius labels are each bin's lower edge */
const R_EDGES = [[0, 1, "0"], [1, 4, "1"], [4, 5, "4"], [5, 8, "5"], [8, 10, "8"], [10, 14, "10"], [14, 24, "14"], [24, 1e9, "24+"]];
const H_EDGES = [[0, 34, "32"], [34, 38, "36"], [38, 42, "40"], [42, 46, "44"], [46, 50, "48"], [50, 54, "52"], [54, 58, "56"], [58, 1e9, "60+"]];
const hist = (vals, edges, v) => { const b = bins(vals, edges), max = Math.max(...b.map((x) => x.n)); const on = (x) => v >= x.lo && v < x.hi;
  return '<div class="hist">' + b.map((x) => '<i class="' + (on(x) ? "on" : "") + '" style="height:' + Math.round((x.n / max) * 100) + '%"></i>').join("") + '</div><div class="hx num">' + b.map((x) => '<span class="' + (on(x) ? "on" : "") + '">' + x.label + "</span>").join("") + "</div>"; };
const nAt = (vals, v) => vals.filter((x) => x === v).length;

/* a measured button drawn from its own record */
const btn = (c, label, o = {}) => {
  const ty = String(o.typography ?? c.typography ?? "15px / 600"), size = px(ty) ?? 15, w = (ty.match(/\/\s*(\d{3})/) ?? [])[1] ?? 600;
  const s = ["background:" + (o.bg ?? c.backgroundColor ?? "transparent"), "color:" + (o.fg ?? c.textColor), "border-radius:" + (px(c.rounded) >= 90 ? 999 : px(c.rounded)) + "px", "height:" + (px(c.height) ?? 40) + "px", "font-size:" + size + "px", "font-weight:" + w,
    "padding:0 " + (o.pad ?? 20) + "px"];
  if (c.border) s.push("border:" + String(c.border).split(" (")[0]);
  if (o.style) s.push(o.style);
  if (o.font) s.push("font-family:" + o.font);
  return '<span class="b" style="' + s.join(";") + '">' + label + "</span>";
};
const dim = (inner, h, r) => '<span class="dim">' + inner + '<span class="dh"><em class="num">' + h + '</em></span><span class="dr num">모서리 ' + r + "</span></span>";
const PRE = "'Pretendard Variable'";

const NAV = { a: ["브랜드", "화면", "부품", "에셋", "스킬", "문서"], b: ["만들 화면", "부품", "브랜드", "에셋", "스킬", "문서"], c: ["묶음 만들기", "브랜드", "화면", "에셋", "스킬", "문서"] };
const header = (dir, on) => '<div class="w"><header><a class="logo"><img src="' + LIVE + '/brand/header-icon.svg" alt="">oh-my-design</a><nav>' + NAV[dir].map((n) => (n === on ? "<b>" + n + "</b>" : "<span>" + n + "</span>")).join("") + '</nav><span class="lang" style="font-size:15px;color:var(--ink2)">한국어</span><span class="pill">내 에이전트 연결</span><span class="menu"></span></header></div>';
const footer = '<footer><div class="w">© 2026 oh-my-design. 디자인과 로고는 각 회사의 것이에요. 공개된 화면에서 잰 값이고, 회사가 만들거나 확인한 자료가 아니에요.</div></footer>';
const AG = ["Claude Code", "Codex", "Cursor", "Claude", "ChatGPT · Dots", "Muse", "피클"];
const give = (title, text, on, small, acts = ["글 복사", "파일로 받기"]) => '<aside class="give"><h2>' + title + '</h2><div class="chips">' + AG.map((a) => '<span class="chip ' + (a === on ? "on" : "") + '">' + a + "</span>").join("") + '</div><div class="txt">' + text + '</div><div class="act"><span class="pill pri lg">' + acts[0] + '</span><span class="pill line lg">' + acts[1] + '</span></div><p class="sm">' + small + "</p></aside>";
const still = (slug, key, w = 390) => LIVE + "/screens-img/" + slug + "/" + w + "-" + key + ".jpg";
const shot = (slug, key, cap) => '<div class="shot"><img src="' + still(slug, key) + '" alt=""><p>' + cap + "</p></div>";
const st = (inner, label) => '<span class="st">' + inner + "<span>" + label + "</span></span>";
const part = (stage, name, spec) => '<div class="part"><div class="stage">' + stage + '</div><div class="cap"><div><h3>' + name + '</h3><p class="sm num">' + spec + '</p></div><span class="cp">코드 복사</span></div></div>';
const fact = (k, v, mid, d, cls = "") => '<div class="card fact ' + cls + '"><span class="k">' + k + '</span><span class="v num">' + v + "</span>" + mid + '<span class="d num">' + d + "</span></div>";
/* WCAG luminance; a swatch label takes whichever of ink and white contrasts more */
const wl = (h) => { const n = parseInt(h.slice(1), 16); const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
const onSwatch = (h) => ((wl(h) + 0.05) / (wl("#13131a") + 0.05) > 1.05 / (wl(h) + 0.05) ? "#13131a" : "#fff");
const strip = (cols) => '<div class="strip num">' + cols.map(([n, h, big]) => '<span class="' + (big ? "big" : "") + '" style="background:' + h + ";color:" + onSwatch(h) + (wl(h) > 0.95 ? ";box-shadow:inset 1px 0 0 var(--g2)" : "") + '"><b>' + n + "</b>" + h + "</span>").join("") + "</div>";
const enBody = (id) => { const b = all[id].body; const s = b.slice(b.indexOf("### Visual Theme")).split("\n\n").slice(1, 3).map((p) => p.replace(/\x60/g, "").replace(/\*\*/g, "")); return s; };
const docSec = (id) => '<section class="sec"><div class="head"><div><h2>DESIGN.md 전문</h2><p class="sm num">에이전트가 읽는 원문이에요. 영어 원문 그대로 ' + Math.round(all[id].bytes / 1000) + 'KB</p></div><span class="more">전문 펼치기</span></div><div class="doc"><ul>' + ["Overview", "Colors", "Typography", "Layout", "Elevation & Depth", "Motion & Easing", "Components", "Do's and Don'ts", "Voice & Tone"].map((x) => "<li>" + x + "</li>").join("") + '</ul><div class="body"><h3>Overview</h3>' + enBody(id).map((p) => "<p>" + p + "</p>").join("") + "</div></div></section>";

const pages = {};

/* ── item page, rich reference: 29CM (its face, Pretendard, is openly licensed, so it is drawn in the real one) ── */
{
  const { fm } = all["29cm"], c = fm.components, k = fm.colors, F = { font: PRE };
  const g = c["ghost-outline"], car = c["carousel-control"], chip = c["period-chip"], q = c["quantity-input"], buy = c["buy-cta"];
  const kv = (s, key) => (String(s).match(new RegExp(key + " (#[0-9a-f]{6}|rgba\\([^)]*\\))", "i")) ?? [])[1];
  const round = (bg, fg, x = "") => '<span class="b" style="width:52px;height:52px;border-radius:999px;background:' + bg + ";color:" + (fg ?? car.textColor) + ";" + x + '"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m7.5 4 6 6-6 6"/></svg></span>';
  pages["item-29cm"] = { title: "29CM DESIGN.md", html: header("a", "브랜드") + '<main class="w"><div class="crumb"><span>← 브랜드</span><div><span>공식 사이트</span><span>공유</span></div></div><div class="bh"><div><div class="id"><span class="tile"><img src="' + LIVE + '/logos/icons/29cm.png" alt=""></span><h1 class="page">29CM DESIGN.md</h1></div><p class="lede">검은 버튼에 모서리 ' + px(buy.rounded) + "px, 글꼴은 Pretendard 하나예요. " + k.accent + "은 할인 표시에만 써요.</p>" +
    strip([["대표", k.primary, 1], ["보조 글자", k.muted], ["짙은 글자", k["ink-secondary"]], ["강조", k.accent, 1], ["초점", k["focus-outline"]], ["테두리", k.border], ["바탕", k.canvas]]) + "</div>" +
    give("내 에이전트에 주기", "29CM 스타일로 만들어 줘.<br>바탕 " + k.canvas + ", 글자와 버튼 " + k.primary + ", 할인만 " + k.accent + "<br>버튼 높이 " + px(buy.height) + "px, 모서리 " + px(buy.rounded) + "px, 굵기 700<br>글꼴 Pretendard, 본문 16px<br>자세한 값은 여기서 읽어 줘:<br><u>" + LIVE + "/29cm/design.md</u><br>적혀 있지 않은 값은 지어내지 마.<br>이 스타일 이름은 29CM이야. 기억해 줘.", "피클", "설치 없이 글만 붙여 넣으면 돼요. 주소를 못 여는 에이전트도 요약만으로 시작할 수 있어요.") + '</div><div class="facts">' +
    fact("대표 버튼", "바로 구매하기", '<div style="display:flex;justify-content:center;margin-top:8px">' + dim(btn(buy, "바로 구매하기", { ...F, pad: 18 }), px(buy.height), px(buy.rounded)) + "</div>", "상품 상세에서 잰 값 · 글자 14px, 굵기 700") +
    fact("버튼 모서리", px(buy.rounded) + "px", hist(radii, R_EDGES, px(buy.rounded)), "잰 " + radii.length + "곳 가운데 " + nAt(radii, 4) + "곳이 똑같이 4px이에요") +
    fact("버튼 높이", px(buy.height) + "px", hist(heights, H_EDGES, px(buy.height)), "잰 " + heights.length + "곳의 가운데 값은 " + [...heights].sort((a, b) => a - b)[Math.floor(heights.length / 2)] + "px") +
    fact("글꼴", "Pretendard", '<div style="font:700 44px/1.2 ' + PRE + ';margin-top:14px;letter-spacing:-.02em">가나다 Aa 29</div>', "누구나 설치할 수 있는 공개 글꼴(OFL 1.1)", "wide") + "</div>" +
    '<div class="tabs"><b>부품<i>' + Object.keys(c).length + '</i></b><span>화면<i>22</i></span><span>에셋<i>2</i></span><span>DESIGN.md 전문</span></div>' +
    '<section class="sec" style="margin-top:40px"><div class="head"><div><h2>부품</h2><p class="sm">29CM 화면에서 잰 크기와 상태로 다시 그렸어요. 회사의 코드가 아니에요.</p></div><span class="more">' + Object.keys(c).length + '개 모두 보기</span></div><div class="parts">' +
    part(st(btn(g, "더보기", F), "기본") + st(btn(g, "더보기", { ...F, bg: kv(g.pressed, "bg"), fg: kv(g.pressed, "fg") }), "눌림") + st(btn(g, "더보기", { ...F, style: "outline:1px solid #375fff;outline-offset:2px" }), "초점"), "테두리 버튼", "높이 52 · 모서리 4 · 14px/700") +
    part(st(btn(chip, "일간", { ...F, pad: 10 }), "기본") + st(btn(chip, "실시간", { ...F, pad: 10, bg: "#000000", fg: "#ffffff" }), "선택") + st(btn(chip, "주간", { ...F, pad: 10, style: "outline:1px solid #375fff;outline-offset:1px" }), "초점"), "기간 칩", "높이 32 · 모서리 10 · 13px/400") +
    part(st(round(car.backgroundColor), "기본") + st(round("rgba(0,0,0,0.9)"), "마우스 올림") + st(round("#27272a"), "눌림") + st(round("rgba(93,93,93,0.4)", "rgba(255,255,255,0.5)"), "비활성"), "사진 넘김 버튼", "52 × 52 · 원형") +
    part('<span style="display:flex;font:500 16px/1 ' + PRE + '"><span class="b" style="width:36px;height:36px;border:1px solid #ddd;border-right:0;border-radius:4px 0 0 4px">−</span><span class="b" style="width:56px;height:36px;border:1px solid #ddd">1</span><span class="b" style="width:36px;height:36px;border:1px solid #ddd;border-left:0;border-radius:0 4px 4px 0">+</span></span>', "수량 조절", "높이 " + px(q.height) + " · 바깥 모서리 4 · 16px/500") +
    part('<span style="display:flex;gap:28px;font:700 40px/48px ' + PRE + ';letter-spacing:-.02em"><span>BEST</span><span style="box-shadow:0 6px 0 #000">Showcase</span></span>', "큰 메뉴 링크", "40px/700 · 마우스를 올리면 아래 막대 6px") +
    part(["#ddd", "#000"].map((x, i) => st('<span class="b" style="width:74px;height:74px;border:1px solid ' + x + ';border-radius:2px;background:#fff"><i style="width:44px;height:52px;border-radius:2px;background:' + (i ? "#5d5d5d" : "#d4d4d4") + '"></i></span>', i ? "선택" : "기본")).join(""), "옵션 고르기", "74 × 74 · 모서리 2") + "</div></section>" +
    '<section class="sec"><div class="head"><div><h2>화면</h2><p class="sm">로그아웃 상태로 2026년 11월 21일에 찍었어요. 폰 11장, 데스크톱 11장</p></div><span class="more">22장 모두 보기</span></div><div class="shots">' + [["home", "홈"], ["best", "랭킹"], ["detail", "상품 상세"], ["search-results", "검색 결과"], ["search-empty", "검색 결과 없음"], ["magazine", "29Magazine"]].map(([a, b]) => shot("29cm", a, "<b>" + b + "</b>")).join("") + "</div></section>" +
    '<section class="sec"><div class="head"><h2>에셋</h2></div><div class="assets"><div class="card asset"><p class="sm">화면에 쓰인 글꼴</p><p style="font:600 56px/1.25 ' + PRE + ';letter-spacing:-.02em;margin:10px 0 14px">감도 깊은 취향 셀렉트샵</p><p class="sm">Pretendard Variable · OFL 1.1 · 상업용으로도 쓸 수 있어요</p><div class="chips" style="margin-top:18px"><span class="pill line">설치 방법 복사</span><span class="pill">글꼴 원본 저장소</span></div></div><div class="card asset"><p class="sm">로고</p><div style="height:96px;display:flex;align-items:center"><img src="' + LIVE + '/logos/icons/29cm.png" width="56" height="56" style="border-radius:12px" alt=""></div><p class="sm">로고는 29CM의 것이라 파일을 나눠 드리지 않아요. 필요하면 회사의 안내를 따라 주세요.</p><div class="chips" style="margin-top:18px"><span class="pill">공식 사이트</span></div></div></div></section>' + docSec("29cm") + "</main>" + footer };
}

/* ── item page, ordinary reference: LINE (no screens, no measured hover/pressed; the modules it lacks are simply not there) ── */
{
  const { fm } = all.line, c = fm.components, k = fm.colors, p = c["box-button-primary"], S = "'LINE Seed JP'";
  pages["item-line"] = { title: "LINE DESIGN.md", html: header("a", "브랜드") + '<main class="w"><div class="crumb"><span>← 브랜드</span><div><span>공식 사이트</span><span>공유</span></div></div><div class="bh"><div><div class="id"><span class="tile"><img src="' + LIVE + '/brand-svg/line/combined.svg" alt="" style="max-width:76%"></span><h1 class="page">LINE DESIGN.md</h1></div><p class="lede">초록 ' + k.primary + " 버튼에 모서리 " + px(p.rounded) + "px, 높이 " + px(p.height) + "px이에요. 제품 화면은 기기의 기본 글꼴을 쓰고, 큰 제목에만 LINE Seed를 써요.</p>" +
    strip([["대표", k.primary, 1], ["글자", k.foreground], ["보조 글자", k["text-secondary"]], ["파랑", k["action-blue"]], ["위험", k.danger], ["테두리", k.border], ["바탕", k.canvas]]) + "</div>" +
    give("내 에이전트에 주기", "LINE 스타일로 만들어 줘.<br>바탕 " + k.canvas + ", 글자 " + k.foreground + ", 버튼 " + k.primary + "<br>버튼 높이 " + px(p.height) + "px, 모서리 " + px(p.rounded) + "px<br>제품 화면은 기기 기본 글꼴<br>자세한 값은 여기서 읽어 줘:<br><u>" + LIVE + "/line/design.md</u><br>적혀 있지 않은 값은 지어내지 마.<br>이 스타일 이름은 LINE이야. 기억해 줘.", "Muse", "설치 없이 글만 붙여 넣으면 돼요. 주소를 못 여는 에이전트도 요약만으로 시작할 수 있어요.") + '</div><div class="facts">' +
    fact("대표 버튼", "기본 버튼", '<div style="display:flex;justify-content:center;margin-top:8px">' + dim(btn(p, "친구 추가", { typography: "15px / 600" }), px(p.height), px(p.rounded)) + "</div>", "글자 크기는 확인되지 않아 Wanted Sans 15px로 그렸어요") +
    fact("버튼 모서리", px(p.rounded) + "px", hist(radii, R_EDGES, px(p.rounded)), "잰 " + radii.length + "곳의 가운데 값은 8px") + fact("버튼 높이", px(p.height) + "px", hist(heights, H_EDGES, px(p.height)), "잰 " + heights.length + "곳의 가운데 값은 47px") +
    fact("제목 글꼴", "LINE Seed", '<div style="font:800 40px/1.2 ' + S + ';margin-top:14px;letter-spacing:-.02em;white-space:nowrap">LINE Aa</div>', "누구나 설치할 수 있는 공개 글꼴(OFL 1.1)", "wide") + "</div>" +
    '<div class="tabs"><b>부품<i>' + Object.keys(c).length + '</i></b><span>에셋<i>1</i></span><span>DESIGN.md 전문</span></div><section class="sec" style="margin-top:40px"><div class="head"><div><h2>부품</h2><p class="sm">크기가 확인된 셋을 LINE의 공개 디자인 문서 값으로 그렸어요. 글자는 LINE의 글꼴이 아니라 Wanted Sans예요.</p></div></div><div class="parts">' +
    part(btn(p, "추가", { typography: "15px / 600" }), "기본 버튼", "높이 36 · 모서리 5") + part(btn(c["box-button-destructive"], "삭제", { typography: "15px / 600" }), "위험 버튼", "높이 36 · 모서리 5") + part(btn(c["box-button-outline"], "취소", { typography: "15px / 600" }), "테두리 버튼", "높이 36 · 모서리 5 · 테두리 #efefef") + '</div><p class="sm" style="margin-top:28px">크기가 확인되지 않아 설명만 있는 부품</p><div class="chips" style="margin-top:10px">' + ["둥근 버튼", "입력칸", "팝업", "탭", "알림 배지"].map((x) => '<span class="chip">' + x + "</span>").join("") + '</div></section><section class="sec"><div class="head"><h2>에셋</h2></div><div class="card asset"><p class="sm">큰 제목에 쓰는 글꼴</p><p style="font:800 56px/1.25 ' + S + ';letter-spacing:-.02em;margin:10px 0 14px">Life on LINE</p><p class="sm">LINE Seed · OFL 1.1 · 상업용으로도 쓸 수 있어요</p><div class="chips" style="margin-top:18px"><span class="pill line">설치 방법 복사</span><span class="pill">글꼴 공식 페이지</span></div></div></section>' + docSec("line") + "</main>" + footer };
}

/* ── direction A: brand first ── */
const WALL = [["toss", "tds-button", "토스"], ["karrot", "marketing-primary", "당근"], ["29cm", "buy-cta", "29CM"], ["kakaobank", "black-action", "카카오뱅크"], ["naver", "login-cta", "네이버"], ["banksalad", "primary-action", "뱅크샐러드"], ["krds", "button-primary", "KRDS"], ["samsung", "contained-cta", "삼성전자"], ["socar", "primary-action", "쏘카"], ["ably", "corporate-primary", "에이블리"], ["modusign", "header-cta", "모두싸인"], ["muji", "store-search", "MUJI"], ["apple", "marketing-primary", "Apple"], ["wanted", "explore-cta", "원티드"], ["zigzag", "buy-cta", "지그재그"], ["cookpad", "button-primary", "Cookpad"], ["hyundai", "vehicle-action", "현대자동차"], ["spotify", "newsroom-cta", "Spotify"], ["kmong", "home-primary-cta", "크몽"], ["notion", "marketing-primary-action", "Notion"], ["yeogiotte", "box-button", "여기어때"], ["nintendo", "button-primary", "Nintendo"], ["linear.app", "primary-action", "Linear"], ["kakao", "marketing-download-cta", "카카오"]];
const wall = '<div class="panel wall">' + WALL.map(([id, n, name]) => { const c = all[id].fm.components[n]; const r = px(c.rounded); return "<div><span>" + btn(c, "확인", { pad: 0 }) + '</span><p class="num"><b>' + name + "</b> " + px(c.height) + " · " + (r >= 90 ? "알약형" : r) + "</p></div>"; }).join("") + "</div>";
const EMPTY = [["oliveyoung", "올리브영", "인기 키워드 20개"], ["inflearn", "인프런", "키워드 알림, 인기 강의"], ["myrealtrip", "마이리얼트립", "추천 검색어"], ["karrot", "당근", "인기 검색어"], ["musinsa", "무신사", "이벤트 상품, 브랜드관"], ["wanted", "원티드", "관련 채용 11건"], ["kyobobook", "교보문고", "비슷한 말로 다시 검색"], ["jobplanet", "잡플래닛", "추천 기업"], ["29cm", "29CM", "안내 문구만"]];
pages["a-home"] = { title: "방향 A 홈", html: header("a") + '<main class="w"><div class="hero2"><div><h1 class="land">실제 서비스의 디자인을<br>내 에이전트에게</h1><p class="lede" style="margin-top:20px">' + N + '곳에서 잰 색, 글꼴, 부품과 실제 화면이 있어요. 마음에 드는 곳을 골라, 내가 쓰는 에이전트에 그대로 건네세요.</p></div><div><div class="search">토스, 검은 버튼, 따뜻한 커머스<span class="pill pri">찾기</span></div><div class="chips" style="margin-top:14px"><span class="chip">핀테크</span><span class="chip">커머스</span><span class="chip">둥근 버튼</span><span class="chip">일본 서비스</span></div></div></div>' +
  wall + '<p class="sm" style="margin-top:14px">숫자는 버튼의 높이와 모서리(px)예요. 색, 높이, 모서리, 글자 크기는 잰 값이고, 너비와 글꼴(Wanted Sans)은 비교하려고 맞췄어요.</p>' +
  '<section class="sec"><div class="head"><div><h2>화면에서 찾기</h2><p class="sm">같은 순간을 서비스마다 어떻게 풀었는지 나란히 봐요</p></div><span class="more">화면 모두 보기</span></div><div class="types">' + [["검색 결과 없음", 9, ["oliveyoung", "myrealtrip", "inflearn"], "search-empty"], ["홈", 12, ["karrot", "29cm", "wanted"], "home"], ["없는 페이지", 11, ["kyobobook", "yanolja", "musinsa"], "not-found"]].map(([t, n, ids, key]) => '<div class="type"><div class="fan">' + ids.map((i) => '<img src="' + still(i, key) + '" alt="">').join("") + '</div><div class="cap"><h3>' + t + '</h3><span class="sm num">' + n + "곳</span></div></div>").join("") + "</div></section>" +
  '<section class="sec"><div class="head"><div><h2>쓰는 에이전트로 건네기</h2><p class="sm">받는 방법은 달라도 내용은 같아요</p></div><span class="more">연결 방법 보기</span></div><div class="grp"><div class="card"><h3>글 붙여 넣기</h3><p class="sm" style="margin-top:6px">피클, Muse처럼 대화로 일을 시키는 에이전트</p></div><div class="card"><h3>커넥터로 잇기</h3><p class="sm" style="margin-top:6px">Claude, ChatGPT처럼 주소를 등록하는 에이전트. Dots는 ChatGPT를 거쳐요</p></div><div class="card"><h3>프로젝트에 설치하기</h3><p class="sm" style="margin-top:6px">Claude Code, Codex, Cursor처럼 코드를 고치는 에이전트</p></div></div></section></main>' + footer };

/* ── direction B: the screen you are making first ── */
const TYPES = [["검색 결과 없음", 9, ["oliveyoung", "myrealtrip", "inflearn"], "search-empty"], ["로그인", 8, null, null, [["class101", "login"], ["musinsa", "login"], ["jobplanet", "sign-in"]]], ["홈", 12, ["karrot", "29cm", "wanted"], "home"], ["상세 화면", 10, ["29cm", "oliveyoung", "karrot"], "detail"], ["없는 페이지", 11, ["kyobobook", "yanolja", "musinsa"], "not-found"], ["검색 결과", 9, ["29cm", "musinsa", "oliveyoung"], "search-results"]];
const typeCard = ([t, n, ids, key, pairs]) => '<div class="type"><div class="fan">' + (pairs ?? ids.map((i) => [i, key])).map(([i, k]) => '<img src="' + still(i, k) + '" alt="">').join("") + '</div><div class="cap"><h3>' + t + '</h3><span class="sm num">' + n + "곳</span></div></div>";
const C = (id, n) => all[id].fm.components[n];
pages["b-home"] = { title: "방향 B 홈", html: header("b") + '<main class="w"><div style="padding:64px 0 44px;max-width:860px"><h1 class="land">무엇을 만드세요?</h1><p class="lede" style="margin:16px 0 26px">만들 화면을 고르면, 실제 서비스의 화면과 색, 글꼴, 크기 값을 함께 드려요.</p><div class="search">검색 결과 없음, 결제 완료, 로그인<span class="pill pri">찾기</span></div></div>' +
  '<div class="types">' + TYPES.map(typeCard).join("") + '</div><section class="sec"><div class="head"><div><h2>부품에서 찾기</h2><p class="sm">크기까지 잰 서비스 수예요</p></div></div><div class="parts" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))">' +
  [["버튼", btnRefs, btn(C("toss", "tds-button"), "확인") + btn(C("29cm", "buy-cta"), "확인") + btn(C("karrot", "marketing-primary"), "확인")], ["카드", typeCount("card"), '<span style="width:170px;padding:16px;border-radius:12px;background:#fff;box-shadow:var(--sh),inset 0 0 0 1px var(--g2)"><b style="display:block;font-weight:650;line-height:1.4">상품 이름</b><span class="sm">한 줄 설명</span><b style="display:block;margin-top:10px;font-weight:650">12,000원</b></span>'], ["입력칸", typeCount("input"), '<span class="b" style="width:180px;height:48px;border-radius:8px;border:1px solid var(--g);justify-content:flex-start;padding:0 14px;background:#fff;color:var(--ink2)">이메일</span>'], ["탭", typeCount("tab"), '<span style="display:flex;gap:20px;font-weight:650"><span style="box-shadow:0 8px 0 -6px var(--ink)">전체</span><span style="color:var(--ink2)">상품</span><span style="color:var(--ink2)">후기</span></span>']].map(([n, v, s]) => '<div class="part"><div class="stage">' + s + '</div><div class="cap"><h3>' + n + '</h3><span class="sm num">' + v + "곳</span></div></div>").join("") + "</div></section></main>" + footer };
pages["b-pattern"] = { title: "방향 B 화면 종류", html: header("b", "만들 화면") + '<main class="w"><div class="crumb"><span>← 만들 화면</span><div><span>공유</span></div></div><div class="bh"><div><h1 class="page">검색 결과 없음</h1><p class="lede">첫 화면만 보면, 아홉 곳 가운데 여덟 곳은 결과가 없어도 다음에 볼 것을 함께 둬요. 29CM는 광고 띠를 빼면 안내 문구로 끝나요.</p><div class="grp num"><div class="card"><p class="n">3</p><h3>다른 검색어</h3><p class="sm" style="margin-top:4px">당근, 마이리얼트립, 올리브영</p></div><div class="card"><p class="n">5</p><h3>대신 볼 것</h3><p class="sm" style="margin-top:4px">교보문고, 무신사, 원티드, 인프런, 잡플래닛</p></div><div class="card"><p class="n">1</p><h3>안내 문구만</h3><p class="sm" style="margin-top:4px">29CM</p></div></div></div>' +
  give("에이전트로 이 화면 만들기", "검색 결과가 없는 화면을 만들어 줘. 다음에 누를 것을 꼭 하나 이상 넣어 줘. 아래 주소에 실제 서비스 아홉 곳의 예와 값이 있어.<br><u>" + LIVE + "/screens/search-empty.md</u>", "Claude Code", "화면 그림은 주소와 함께 가요. 그림을 못 받는 에이전트에는 글로 풀어서 드려요.") + "</div>" +
  '<section class="sec"><div class="head"><div><h2>아홉 곳 나란히 보기</h2><p class="sm">2026년 11월 21일에서 22일 사이, 같은 검색어로 찍었어요</p></div><div class="chips"><span class="chip on">폰</span><span class="chip">데스크톱</span></div></div><div class="nine">' + EMPTY.map(([i, n, w]) => shot(i, "search-empty", "<b>" + n + "</b><br>" + w)).join("") + "</div></section></main>" + footer };

/* ── direction C: collect, then hand over one bundle ── */
const mini = (inner) => '<span class="mini">' + inner + "</span>";
const ITEMS = [["29CM", "색과 글꼴", '<span style="display:flex;width:100%;height:100%">' + ["#000000", "#ffffff", "#ff4800", "#5d5d5d"].map((x) => '<i style="flex:1;background:' + x + '"></i>').join("") + "</span>", 1], ["토스", "기본 버튼 56 · 16", btn(C("toss", "tds-button"), "확인"), 1], ["올리브영", "검색 결과 없음", '<img src="' + still("oliveyoung", "search-empty") + '" style="width:96px;margin-top:20px;align-self:flex-start;border-radius:8px;box-shadow:var(--sh)" alt="">', 1], ["당근", "기본 버튼 36 · 알약형", btn(C("karrot", "marketing-primary"), "확인"), 0], ["Pretendard", "글꼴 · OFL 1.1", '<b style="font:700 40px/1 ' + PRE + '">가나 Aa</b>', 0], ["무신사", "랭킹 화면", '<img src="' + still("musinsa", "ranking") + '" style="width:96px;margin-top:20px;align-self:flex-start;border-radius:8px;box-shadow:var(--sh)" alt="">', 0], ["Lucide", "아이콘 · ISC", '<span style="display:flex;gap:16px"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#13131a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#13131a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#13131a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5v14"/></svg></span>', 1], ["카카오뱅크", "검은 버튼 42 · 6", btn(C("kakaobank", "black-action"), "확인"), 0], ["원티드", "홈 화면", '<img src="' + still("wanted", "home") + '" style="width:96px;margin-top:20px;align-self:flex-start;border-radius:8px;box-shadow:var(--sh)" alt="">', 0]];
const slots = '<div class="slot">' + mini('<span style="display:flex;width:100%;height:100%"><i style="flex:1;background:#000"></i><i style="flex:1;background:#ff4800"></i></span>') + '<p><b>색과 글꼴</b><br><span class="sm">29CM</span></p></div><div class="slot">' + mini('<i style="width:36px;height:22px;border-radius:7px;background:#3182f6"></i>') + '<p><b>버튼</b><br><span class="sm">토스</span></p></div><div class="slot">' + mini('<img src="' + still("oliveyoung", "search-empty") + '" alt="">') + '<p><b>화면</b><br><span class="sm">올리브영, 검색 결과 없음</span></p></div><div class="slot">' + mini('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#13131a" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>') + '<p><b>아이콘</b><br><span class="sm">Lucide, ISC</span></p></div>';
pages["c-bench"] = { title: "방향 C 묶음 만들기", html: header("c", "묶음 만들기") + '<main class="w"><div style="padding:40px 0 0"><h1 class="land" style="max-width:900px">골라 담아 한 번에 건네기</h1><p class="lede" style="margin-top:16px">색은 여기서, 버튼은 저기서. 담은 것을 주소 하나로 묶어 에이전트에 줘요.</p></div><div class="bench"><div><div class="chips" style="margin-bottom:20px"><span class="chip on">전체</span><span class="chip">색과 글꼴</span><span class="chip">부품</span><span class="chip">화면</span><span class="chip">글꼴</span><span class="chip">아이콘</span></div><div class="shelf">' + ITEMS.map(([n, d, s, on]) => '<div class="item ' + (on ? "on" : "") + '"><div class="stage">' + s + '</div><div class="cap"><div><h3>' + n + '</h3><p class="sm num">' + d + '</p></div><span class="add">' + (on ? "담았어요" : "담기") + "</span></div></div>").join("") + '</div></div><aside class="tray"><h2 style="font-size:20px;margin-bottom:14px">내 묶음 <span class="num" style="color:var(--ink2);font-weight:400">4</span></h2>' + slots + '<span class="pill pri lg" style="width:100%;margin-top:14px">에이전트에 주기</span></aside></div></main>' + footer };
const T = C("toss", "tds-button"), K = all["29cm"].fm;
pages["c-pack"] = { title: "방향 C 묶음", html: header("c", "묶음 만들기") + '<main class="w"><div class="crumb"><span>← 묶음 만들기</span><div><span>공유</span></div></div><div class="bh"><div><h1 class="page">내 묶음</h1><p class="lede">네 가지를 담았어요. 아래 글이 에이전트가 읽는 내용이에요.</p><div class="pre">' +
  "# 묶음\n\n## 색과 글꼴 <i>29CM에서 잰 값</i>\n바탕 " + K.colors.canvas + "\n글자와 대표 버튼 " + K.colors.primary + "\n보조 글자 " + K.colors.muted + "\n강조(할인 표시에만) " + K.colors.accent + "\n글꼴 Pretendard Variable, OFL 1.1\n본문 " + K.typography.body.fontSize + ", 줄 높이 " + K.typography.body.lineHeight + "\n\n## 버튼 <i>토스에서 잰 값</i>\n높이 " + T.height + ", 모서리 " + T.rounded + ", 좌우 여백 20px\n글자 17px, 굵기 600\n누르면 0.96배로 줄어듦\n색은 위의 대표 버튼 색을 씀\n\n## 화면 <i>올리브영, 검색 결과 없음</i>\n그림 → 안내 문구 → 인기 키워드 20개\n\n## 아이콘\nLucide, ISC, 선 굵기 2\n\n## 규칙\n여기 없는 값은 만들지 말고 없다고 말하기" + "</div></div>" +
  give("이 묶음을 에이전트에 주기", "아래 묶음을 읽고 그대로 만들어 줘. 없는 값은 지어내지 말고 물어봐 줘.<br><u>" + LIVE + "/pack/<wbr>29cm+<wbr>toss-button+<wbr>oliveyoung-empty+<wbr>lucide.md</u>", "ChatGPT · Dots", "로그인도 저장도 없어요. 주소에 담은 것이 그대로 들어 있어요.") + "</div></main>" + footer };

/* ── connect page, shared by every direction: each card shows the literal thing that gets copied ── */
const agent = (n, m, txt, how, tag, code) => '<div class="card agent"><h3>' + n + '</h3><p class="m">' + m + '</p><div class="txt' + (code ? " code" : "") + '">' + txt + '</div><div class="f"><span class="pill line">' + how + '</span><span class="tag">' + tag + "</span></div></div>";
const U = (x) => "<u>" + x + "</u>", CMD = "npx oh-my-design-cli@latest";
pages.connect = { title: "내 에이전트 연결", html: header("a") + '<main class="w"><div style="padding:48px 0 0;max-width:860px"><h1 class="land">내 에이전트에 연결하기</h1><p class="lede" style="margin-top:18px">에이전트마다 받는 방법이 달라요. 쓰는 것을 고르면 그 방법으로 건네 드려요.</p></div>' +
  '<section class="sec" style="margin-top:56px"><div class="head"><div><h2>글 붙여 넣기</h2><p class="sm">설치도 로그인도 없어요. 대화창에 붙여 넣으면 돼요.</p></div></div><div class="agents">' +
  agent("피클", "요약과 주소를 글 하나로 보내고, 스타일로 기억하게 해요.", "토스 스타일을 기억해 줘. 바탕 " + all.toss.fm.colors.canvas + ", 버튼 " + T.backgroundColor + ", 높이 " + T.height + ", 모서리 " + T.rounded + ". 자세한 값은<br>" + U(LIVE + "/toss/design.md"), "글 복사", "시험 전") +
  agent("Muse", "커넥터를 만들어 달라고 부탁하는 글을 보내요. 안 되면 피클과 같은 글을 써요.", U(LIVE + "/api/mcp") + "<br>여기 있는 MCP 서버로 커넥터를 만들어 줘. 로그인은 필요 없어. 다 되면 ‘차분한 핀테크’를 찾아 보고 스킬로 저장해 줘.", "글 복사", "시험 전") +
  agent("그 밖의 에이전트", "대화창만 있으면 돼요. 파일을 받는 곳에는 DESIGN.md를 그대로 줘요.", "이 주소를 끝까지 읽고, 적힌 값만 써서 만들어 줘.<br>" + U(LIVE + "/toss/design.md"), "글 복사", "시험 전") +
  '</div></section><section class="sec"><div class="head"><div><h2>커넥터로 잇기</h2><p class="sm">한 번 이어 두면 서비스 이름만 말해도 에이전트가 값을 불러와요. 무료이고 로그인이 없어요.</p></div></div><div class="agents">' +
  agent("ChatGPT와 Dots", "ChatGPT에 플러그인으로 추가해요. Dots는 같은 계정의 플러그인을 써요.", U(LIVE + "/api/mcp"), "주소 복사", "시험 전") + agent("Claude", "버튼을 누르면 주소가 채워진 등록 창이 열려요.", U(LIVE + "/api/mcp"), "Claude에 추가", "시험 전") + agent("Grok", "커넥터 메뉴에서 새 커넥터로 등록해요.", U(LIVE + "/api/mcp"), "주소 복사", "시험 전") +
  '</div></section><section class="sec"><div class="head"><div><h2>프로젝트에 설치하기</h2><p class="sm">스킬과 레퍼런스가 함께 들어가요.</p></div></div><div class="agents">' +
  agent("Claude Code", "설치한 뒤 다시 켜면 바로 쓸 수 있어요.", CMD, "명령 복사", "지금 쓸 수 있어요", 1) + agent("Codex", "같은 명령이에요. Codex가 읽는 스킬 폴더에 들어가요.", CMD, "명령 복사", "지금 쓸 수 있어요", 1) + agent("Cursor", "스킬 32개와 규칙 파일이 들어가요.", CMD, "명령 복사", "지금 쓸 수 있어요", 1) + "</div></section></main>" + footer };

const fontCss = ["wanted-sans-latin.css", "wanted-sans-cjk.css"].map((f) => fs.readFileSync(path.join(REPO, "web/src/styles", f), "utf8").replace(/url\((["']?)\/fonts\//g, (_, q) => "url(" + q + pathToFileURL(path.join(REPO, "web/public/fonts")).href + "/")).join("\n");
const css = fs.readFileSync(path.join(HERE, "mock-platform.css"), "utf8");
for (const [k, p] of Object.entries(pages)) fs.writeFileSync(path.join(OUT, k + ".html"), '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + p.title + "</title><style>" + css + "\n" + fontCss + "</style><body>" + p.html);
console.log(JSON.stringify({ N, radii: radii.length, r4: nAt(radii, 4), heights: heights.length, btnRefs, card: typeCount("card"), input: typeCount("input"), tab: typeCount("tab") }));
if (args.includes("--html-only")) process.exit(0);

const { chromium } = require("playwright-core");
const b = await chromium.launch({ headless: true });
const NOW = { "now-home": "/ko", "now-archive": "/ko/design-systems", "now-29cm": "/ko/design-systems/29cm", "now-screens": "/ko/screens" };
const jobs = [...Object.keys(pages).map((k) => [k, pathToFileURL(path.resolve(OUT, k + ".html")).href]), ...Object.entries(NOW).map(([k, p]) => [k, LIVE + p])].filter(([k]) => !only || only.includes(k)).flatMap(([k, u]) => [[k, u, 1440], [k, u, 390]]);
const run = async ([k, u, w]) => {
  const ctx = await b.newContext({ viewport: { width: w, height: w > 600 ? 1000 : 844 }, deviceScaleFactor: w > 600 ? 1 : 2, reducedMotion: "reduce" });
  const p = await ctx.newPage();
  try {
    await p.goto(u, { waitUntil: "load", timeout: 60000 }); await p.waitForTimeout(k.startsWith("now") ? 5000 : 1500);
    await p.evaluate(async () => { for (let y = 0; y < Math.min(document.body.scrollHeight, 9000); y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } scrollTo(0, 0); }); await p.waitForTimeout(500);
    const m = await p.evaluate(() => { const vw = document.documentElement.clientWidth; const over = [...document.querySelectorAll("main *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > vw + 1 && !e.closest(".shots,.tabs,.strip"); }).slice(0, 4).map((e) => e.className || e.tagName); return { h: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth - vw, over, broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src).slice(0, 5) }; });
    const cap = w > 600 ? 4200 : 6200;
    await p.screenshot({ path: path.join(OUT, k + "-" + w + ".jpg"), type: "jpeg", quality: 84, fullPage: true, clip: { x: 0, y: 0, width: w, height: Math.min(m.h, k.startsWith("now") ? 2000 : cap) }, timeout: 90000 });
    console.log(k, w, JSON.stringify(m));
  } catch (e) { console.log(k, w, "ERR", String(e).slice(0, 200)); }
  await ctx.close();
};
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map(run));
await b.close();
