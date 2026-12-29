#!/usr/bin/env node
/**
 * Still mock-ups of 2026-12-29: a brand's page in two layouts (a: measured values left, hand-off right; b: one column),
 * the collection of logos and icons, and connecting an agent. Static HTML shot in headless Chrome; the site does not change.
 *
 *   node scripts/report/mock-pages.mjs <out-dir> [--only a-karrot,logos] [--theme light,dark] [--width 1440,390]
 *
 * <out-dir> must be outside any git work tree: the stills show other companies' screens and logos.
 *
 * Read at run time: every value on a brand's page from web/references/<id>/DESIGN.md; logos and icons from
 * web/src/data/brand-logos.json and brand-icons.json, never recoloured; counts from those files and the registry.
 * Worked out here: contrast ratios, from the recorded colours. Written by hand: sentences, role names, the choice of brands.
 * Agents' marks: --agents <dir> (App Store icons, not committed) and --marks <dir> (web/public/agents of feat/brand-pages).
 * After the shot, every text node is checked against what is behind it (4.5, or 3 from 24px); parts drawn as a brand draws them are
 * listed apart, because their colours are that brand's.
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, "../.."), WEB = path.join(REPO, "web");
const require = createRequire(WEB + "/"), YAML = require("yaml"), sharp = require("sharp");
const args = process.argv.slice(2), OUT = args[0];
const opt = (n, d) => (args.includes("--" + n) ? args[args.indexOf("--" + n) + 1].split(",") : d);
if (!OUT || OUT.startsWith("--")) { console.error("usage: mock-pages.mjs <out-dir> [--only ...] [--theme light,dark] [--width 1440,390]"); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const LIVE = "https://oh-my-design.kr", AGENTS = path.resolve(opt("agents", [path.join(OUT, "../agent-logos")])[0]), PUB = path.resolve(opt("public", [path.join(WEB, "public")])[0]), MARKS = path.resolve(opt("marks", [path.join(REPO, ".claude/worktrees/brand-pages/web/public/agents")])[0]);
const git = (p) => execFileSync("git", ["-C", REPO, "show", "origin/main:" + p], { encoding: "utf8", maxBuffer: 1 << 28 });
const url = (f) => pathToFileURL(f).href;

/* ---- catalogue ---- */
const reg = [...git("web/src/data/registry.generated.ts").matchAll(/\{ id: "([^"]+)", name: "([^"]*)", displayName: "([^"]*)", country: "([A-Z]{2})", category: "([a-z-]+)"/g)].map((m) => ({ id: m[1], name: m[3], country: m[4], cat: m[5] }));
/* where the registry writes "Olive Young (올리브영)", a Korean page says the Korean name */
for (const r of reg) r.name = r.name.match(/\(([가-힣A-Za-z0-9 ]*[가-힣][^)]*)\)/)?.[1] ?? r.name;
const byId = new Map(reg.map((r) => [r.id, r]));
const logos = new Map(JSON.parse(git("web/src/data/brand-logos.json")).records.map((r) => [r.id, r]));
const icons = new Map(JSON.parse(git("web/src/data/brand-icons.json")).records.map((r) => [r.id, r]));
const CAT = { "consumer-tech": "생활 서비스", fintech: "금융", ecommerce: "쇼핑", ai: "AI", saas: "업무용 서비스", productivity: "생산성", "developer-tools": "개발 도구", education: "교육", "design-tools": "디자인 도구" };
const text = (id) => fs.readFileSync(path.join(WEB, "references", id, "DESIGN.md"), "utf8");
const fmOf = (id) => { const t = text(id); return YAML.parse(t.slice(4, t.indexOf("\n---", 4))); };
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lumi = (h) => { const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16))); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (h, l) => { const a = lumi(h) + 0.05, b = l + 0.05; return Math.floor((a > b ? a / b : b / a) * 10) / 10; };
const px = (v) => parseFloat(String(v));

/* ---- small pieces ---- */
const ic = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
const I = { search: ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>'), out: ic('<path d="M8 16 17 7m-8 0h8v8"/>'), copy: ic('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9"/>'), down: ic('<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/>'), link: ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'), menu: ic('<path d="M4 8h16M4 16h16"/>'), gt: ic('<path d="m9 5 7 7-7 7"/>'), arrow: ic('<path d="M5 12h14m-6-6 6 6-6 6"/>') };
const AG = { "Claude Code": [url(path.join(MARKS, "claude.svg"))], Claude: [url(path.join(MARKS, "claude.svg"))], ChatGPT: [url(path.join(AGENTS, "chatgpt.jpg")), 1], Codex: [url(path.join(AGENTS, "chatgpt.jpg")), 1], dots: [url(path.join(MARKS, "dots.svg"))], Cursor: [url(path.join(MARKS, "cursor.svg"))], Muse: [url(path.join(AGENTS, "muse.jpg")), 1], "Grok Bot": [url(path.join(AGENTS, "grok-bot.jpg")), 1], "피클": [url(path.join(AGENTS, "pickle.jpg")), 1] };
/* two companies use one symbol for two products: keep those apart, in three columns as well as in a row */
const ORDER = ["Claude Code", "ChatGPT", "Muse", "Codex", "Cursor", "Claude", "dots", "Grok Bot", "피클"];
const ag = (n, s) => '<span class="ag' + (AG[n][1] ? " app" : "") + '"' + (s ? ' style="--s:' + s + 'px"' : "") + '><img src="' + AG[n][0] + '" alt=""></span>';
const logoFile = (id, v) => { const l = logos.get(id); return l && l.risk_tier !== "high" && l.variants[v] ? path.join(PUB, l.variants[v].ref) : null; };
const iconFile = (id) => (logos.get(id)?.risk_tier !== "high" && icons.get(id) ? path.join(PUB, icons.get(id).file) : null);
/* a mark drawn for a dark background would vanish on the page */
const pale = async (f) => { const { data } = await sharp(f, { density: 200 }).resize(64, 64, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); let k = 0, w = 0; for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 160) { k++; if (Math.min(data[i], data[i + 1], data[i + 2]) > 225) w++; } return w / k > 0.8; };
/* a picture that fills its square is an app icon and fills the tile */
const fills = async (f) => { const { data } = await sharp(f, { density: 200 }).resize(48, 48, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); let k = 0; for (let i = 3; i < data.length; i += 4) if (data[i] > 200) k++; return k / 2304 > 0.86; };
const mark = async (id, s, rings = [10, 22, 38]) => {
  const sym = logoFile(id, "symbol") ?? iconFile(id), wide = !sym && (logoFile(id, "wordmark") ?? logoFile(id, "combined")), f = sym || wide;
  if (!f) return "";
  return '<span class="mk' + (wide ? " wd" : "") + '"' + (s ? ' style="--s:' + s + 'px"' : "") + ">" + rings.map((k, i) => '<i style="--k:' + k + "px;--o:" + [1, 0.7, 0.42][i] + '"></i>').join("") + '<span class="t' + (!wide && (await fills(f)) ? " cv" : "") + '"><img src="' + url(f) + '" alt=""></span></span>';
};
/* a value; words are set in the text face, because a fixed-width space tears Hangul apart */
const val = (v, tag = "code") => "<" + tag + (/[가-힣]/.test(v) ? ' class="w"' : "") + ">" + v + "</" + tag + ">";
const btn = (t, cls = "") => '<span class="btn ' + cls + '">' + t + "</span>";
const header = (at) => '<header><div class="in"><a class="lg"><img src="' + LIVE + '/brand/header-icon.svg" alt="">oh-my-design</a>' + ["브랜드", "로고", "화면", "스킬", "문서", "블로그"].map((n) => (n === at ? '<b class="nv">' : '<span class="nv">') + n + (n === at ? "</b>" : "</span>")).join("") + '<span class="r">' + I.search + '<span class="nv">한국어</span>' + btn("에이전트 연결", "s") + '<span class="mn">' + I.menu + "</span></span></div></header>";
const footer = "<footer><div><span>로고와 디자인은 각 회사의 것입니다. 공개된 화면에서 잰 값이고, 회사가 만들거나 확인한 자료가 아닙니다.</span><b>내려 달라고 요청하기</b></div></footer>";
const still = (slug, key, w = 390) => LIVE + "/screens-img/" + slug + "/" + w + "-" + key + ".jpg";
const h = (t, p, n) => '<div class="h"><div><h2>' + t + "</h2>" + (p ? "<p>" + p + "</p>" : "") + "</div>" + (n ? '<span class="n num">' + n + "</span>" : "") + "</div>";
const sec = (inner) => '<section class="s">' + inner + "</section>";

/* ---- the parts of a brand's page ---- */
const swatch = ([name, v, big]) => { const w = ratio(v, 1), k = ratio(v, lumi("#0f0f13")); return '<div' + (big ? ' class="big"' : "") + '><div class="c" style="background:' + v + '"></div><div class="m"><b>' + name + "</b><code>" + v + I.copy + '</code><p><span' + (w < 4.5 ? '' : ' class="ok"') + "><i></i>" + w.toFixed(1) + '</span><span class="k' + (k < 4.5 ? "" : " ok") + '"><i></i>' + k.toFixed(1) + "</span></p></div></div>"; };
const colours = (b, n) => sec(h("색", "", b.colourCount + "가지") + b.colours.map(([g, note, list]) => '<div class="sub"><b>' + g + "</b><span>" + note + '</span></div><div class="sw" style="--n:' + n + '">' + list.map(swatch).join("") + "</div>").join("") + '<p class="cap"><i></i>흰 글자, <i class="k"></i>검은 글자를 올렸을 때의 대비입니다. 4.5 이상이면 본문에 쓸 수 있습니다.</p>');
const typo = (b) => { const f = b.face; return sec(h("타이포그래피", "", b.type.length + "단계") + '<div class="box">' + (f ? '<div class="face"><div><small>' + f.label + '</small><strong style="font-family:' + f.css + '">' + f.name + "</strong><p>" + f.note + '</p></div><div class="gl" style="font-family:' + f.css + '">' + f.glyphs + "</div></div>" : "") + '<div class="spec">' + b.typeSpec.map(([l, v]) => "<div><small>" + l + "</small><b>" + v + "</b></div>").join("") + '</div><div class="ty">' + b.type.map(([n, s, w, lh, x]) => '<div><div><b>' + n + "</b><code>" + s + "px · " + w + (lh ? " · " + lh : "") + '</code></div><div class="x" style="--fz:' + s + "px;font-size:" + s + "px;font-weight:" + w + ";font-family:" + (f?.css ?? "inherit") + '">' + x + "</div></div>").join("") + "</div></div>"); };
const space = (b) => sec(h("간격과 모서리") + '<div class="box half" style="--c:' + b.c + '"><div><h3>간격<em>' + b.space.length + '</em></h3><ul class="sp num">' + b.space.map(([n, v]) => "<li><b>" + n + "</b><code>" + v + 'px</code><i style="width:' + v * 2.6 + 'px"></i></li>').join("") + "</ul></div><div><h3>모서리<em>" + b.round.length + '</em></h3><div class="rd">' + b.round.map(([n, v]) => '<div><i style="border-top-left-radius:' + Math.min(72, v) + 'px"></i><b>' + n + "</b>" + val(v > 999 ? "완전히 둥글게" : v + "px") + "</div>").join("") + "</div></div></div>");
const edges = (b) => (b.edges ? sec(h("보더와 그림자") + '<div class="box ed" style="--n:' + b.edges.length + '">' + b.edges.map(([n, spec, css]) => '<div><div class="p"><i style="' + css + '"></i></div><b>' + n + "</b>" + val(spec) + "</div>").join("") + "</div>") : "");
const parts = (b) => sec(h("버튼과 부품", b.partsNote, b.partCount + "개") + '<div class="pt">' + b.parts.map(([n, id, st, dl]) => '<div><div class="st brandown">' + st.map(([s, css, t]) => '<span><span class="bt" style="' + css + '">' + t + "</span>" + s + "</span>").join("") + "</div><h3>" + n + "<code>" + id + "</code></h3><dl>" + dl.map(([k, v]) => "<div><dt>" + k + "</dt>" + val(v, "dd") + "</div>").join("") + "</dl></div>").join("") + "</div>" + (b.rest ? '<div class="more"><span><b>' + b.rest[0] + "</b> " + b.rest[1] + "</span>" + btn("모두 보기", "s") + "</div>" : ""));
const logoRow = (b) => sec(h("로고", b.logoNote) + '<div class="box lgs">' + b.logo.map(([v, n, k]) => '<div><div class="p' + (k ? " k" : "") + '"><img src="' + url(v === "icon" ? iconFile(b.id) : logoFile(b.id, v)) + '" alt=""></div><p>' + n + "<span><u>" + I.copy + "복사</u><u>" + I.down + (v === "icon" ? "PNG" : "SVG") + "</u></span></p></div>").join("") + "</div>");
const screens = (b) => (b.screens ? sec(h("실제 화면", b.screens.note, b.screens.n + "장") + '<div class="ph">' + b.screens.list.map(([k, n]) => '<div><div class="f"><img src="' + still(b.id, k) + '" alt=""></div><p>' + n + "</p></div>").join("") + "</div>") : "");
const near = async (b) => sec(h("비슷한 기업", CAT[byId.get(b.id).cat] + " 분야입니다.") + '<div class="near">' + (await Promise.all(b.near.map(async (i) => "<div><b>" + byId.get(i).name + "</b><small>" + CAT[byId.get(i).cat] + "</small>" + (await mark(i)) + "</div>"))).join("") + "</div>");
const facts = (b) => '<div class="facts">' + b.facts.map(([l, v, c]) => "<div><small>" + l + '</small><strong class="num">' + (c ? '<i style="background:' + c + '"></i>' : "") + v + "</strong></div>").join("") + "</div>";
const srcs = (b) => '<div class="srcs">' + b.src.map((s) => "<a>" + s + I.out + "</a>").join("") + "<span>" + b.checked + " 확인</span></div>";
const crumb = (b) => '<div class="crumb"><span>브랜드</span>' + I.gt + "<span>" + CAT[byId.get(b.id).cat] + "</span>" + I.gt + "<b>" + b.name + "</b></div>";
/* the hand-off: the file, then the connection. Nothing to read before pressing a button. */
const file = (b) => '<div><div class="fl" style="--c:' + b.c + '"><span class="d">.md</span><div><b>' + b.name + " DESIGN.md</b><small>" + b.fileNote + "</small></div></div>" + btn(I.copy + "DESIGN.md 복사", "pri w") + '<div class="r2">' + btn(I.down + "내려받기") + btn(I.link + "링크 복사") + "</div></div>";
const GO = { "Claude Code": ["연결 명령 복사", "터미널에 한 번 붙여 넣으면 됩니다."], Claude: ["Claude에 추가", "이름과 주소가 채워진 창이 열립니다."] };
const conn = (on, b) => "<div><h3>한 번 연결하면 이름만 말해도 됩니다</h3><p>“" + b.name + ' 느낌으로 만들어 줘”</p><div class="ags">' + ORDER.map((n) => '<div class="' + (n === on ? "on" : "") + '">' + ag(n) + n + "</div>").join("") + '</div><div class="go">' + btn(ag(on, 20) + GO[on][0], "pri w") + '<div class="url"><code>oh-my-design.kr/api/mcp</code><span>' + I.copy + "복사</span></div><p>" + GO[on][1] + " 로그인 없이 무료입니다.</p></div></div>";
const hand = (b, on) => '<div class="hand">' + file(b) + conn(on, b) + "</div>";
const body = async (b, n) => colours(b, n) + typo(b) + space(b) + edges(b) + parts(b) + logoRow(b) + screens(b) + (await near(b));
const dock = '<div class="dock">' + btn(I.copy + "복사", "") + btn(ag("Claude", 20) + "에이전트 연결", "pri") + "</div>";
const pageA = async (b) => header("브랜드") + '<div class="two withdock"><main>' + crumb(b) + '<div class="cover">' + (b.screens ? '<div class="win"><div class="bar"><i></i><i></i><i></i><span>' + b.screens.host + '</span></div><img src="' + still(b.id, "home", 1440) + '" alt=""></div>' : '<div class="plain" style="--c:' + b.c + '">' + (await mark(b.id, 0, [16, 38, 68])) + "</div>") + '</div><div class="id">' + (await mark(b.id, 0, [])) + "<div><h1>" + b.name + " DESIGN.md</h1><p>" + b.line + "</p></div></div>" + srcs(b) + "<!--hand-->" + facts(b) + '<div class="toc">' + b.toc.map(([t, n], i) => '<span class="' + (i ? "" : "on") + '">' + t + (n ? "<em>" + n + "</em>" : "") + "</span>").join("") + "</div>" + (await body(b, 4)) + "</main><aside>" + hand(b, "Claude") + '<p class="fine">oh-my-design이 공개된 화면에서 잰 값입니다. ' + b.name + "에서 만들거나 확인한 파일이 아닙니다.</p></aside></div>" + dock + footer;
const pageB = async (b) => header("브랜드") + '<div class="one"><div class="top">' + crumb(b) + (await mark(b.id, 0, [14, 32, 54])) + "<h1>" + b.name + " DESIGN.md</h1><p>" + b.line + "</p>" + srcs(b) + "</div>" + hand(b, "Claude") + facts(b) + (await body(b, 5)) + "</div>" + footer;

/* ---- three brands: one rich, one with a face that can be shown, one thin ---- */
const K = fmOf("karrot"), kc = K.colors, N = fmOf("29cm"), nc = N.colors, Q = fmOf("pinkoi"), qc = Q.colors;
const SYS = "-apple-system,'Apple SD Gothic Neo',sans-serif", PRE = "'Pretendard Variable',Pretendard,sans-serif";
const kb = K.components, mp = kb["marketing-primary"], ms = kb["marketing-secondary"], bb = kb["box-button"], sfd = kb["search-field"], fmn = kb["flag-menu"];
const pill = (c, x = "") => "background:" + c.backgroundColor + ";color:" + c.textColor + ";border-radius:" + Math.min(99, px(c.rounded)) + "px;height:" + c.height + ";padding:0 14px;font:" + (String(c.typography).match(/\/\s*(\d{3})/)?.[1] ?? 500) + " " + px(c.typography) + "px/1 " + SYS + ";" + x;
const mix = (c, a, w = "#fff") => "color-mix(in srgb," + w + " " + a + "%," + c + ")";
const fieldK = "background:#fff;color:#868b94;border-radius:99px;height:60px;width:132px;justify-content:flex-start;padding:0 20px;font:400 18px/1 " + SYS + ";box-shadow:0 5px 10px rgba(0,0,0,.05),0 15px 25px rgba(0,0,0,.07),0 0 0 2px ";
const nT = (k) => N.typography[k], nb = N.components;
const cm = (c, x = "") => "background:" + c.backgroundColor + ";color:" + c.textColor + ";border-radius:" + c.rounded + ";height:" + c.height + ";padding:0 18px;font:" + String(c.typography).match(/\/\s*(\d{3})/)[1] + " " + px(c.typography) + "px/1 " + PRE + ";" + (c.border ? "border:" + c.border + ";" : "") + x;
const kb1 = (id) => Math.round(Buffer.byteLength(text(id)) / 1024) + "KB";
const BR = {
  karrot: { id: "karrot", name: "당근", c: kc.primary, line: "흰 바탕에 주황 하나만 씁니다. 버튼과 검색창은 양 끝이 둥급니다.", src: ["daangn.com", "karrotmarket.com", "seed-design.io"], checked: "2026. 9. 29.", fileNote: "색 " + Object.keys(kc).length + ", 글자 6단계, 부품 " + Object.keys(kb).length + ". " + kb1("karrot"),
    facts: [["대표색", kc.primary, kc.primary], ["서체", "기기의 시스템 서체"], ["버튼", "36px, 완전히 둥글게"], ["본문", "16px, 굵기 400"]],
    toc: [["색", 15], ["타이포그래피", 6], ["간격과 모서리"], ["보더와 그림자"], ["버튼과 부품", 16], ["로고"], ["실제 화면", 10]],
    colourCount: Object.keys(kc).length,
    colours: [["브랜드", "버튼과 강조", [["대표", kc.primary, 1], ["올림, 누름", kc["primary-hover"]], ["홍보 화면 버튼", kc.marketing]]], ["바탕과 선", "화면, 카드, 구분선", [["바탕", kc.canvas], ["회색 바탕", kc.background], ["면", kc.surface], ["선", kc.hairline]]], ["글자", "본문과 보조 글자", [["글자", kc.foreground], ["흐린 글자", kc.muted], ["대표색 위 글자", kc["on-primary"]], ["옅은 브랜드색", kc["brand-tint"]]]], ["상태", "성공, 안내, 오류", [["성공", kc.success], ["안내", kc.info], ["오류", kc.error]]]],
    face: { label: "서체", name: "시스템 서체", css: SYS, note: "보는 기기의 기본 서체를 그대로 씁니다. 그림은 macOS에서 보이는 모습입니다.", glyphs: "가나Aa" },
    typeSpec: [["크기", "14~48px"], ["굵기", "400, 700"], ["본문", "16px"]],
    type: [["h1", 48, 700, "", "우리 동네 중고거래"], ["h2", 42, 700, "", "가까운 이웃과 거래"], ["h3", 34, 700, "", "걸어서 만나는 이웃"], ["title", 24, 700, "", "오늘 올라온 물건을 모았어요"], ["body", 16, 400, "", "가격을 정하고 사진을 올리면 이웃에게 보입니다."], ["body-small", 14, 400, "", "서초동 3분 전, 관심 12"]],
    space: Object.entries(K.spacing), round: Object.entries(K.rounded).map(([n, v]) => [n, px(v)]),
    edges: [["구분선", "1px " + kc.hairline, "border:1px solid " + kc.hairline], ["보조 버튼 선", "1px, 먹색 11.8%", "border:" + ms.border], ["검색창", "2px #1a1c20", "box-shadow:0 5px 10px rgba(0,0,0,.05),0 15px 25px rgba(0,0,0,.07),0 0 0 2px #1a1c20"], ["메뉴", "그림자 두 겹", "box-shadow:" + fmn.shadow]],
    partCount: Object.keys(kb).length, partsNote: "평소, 올렸을 때, 눌렀을 때, 키보드 초점을 따로 쟀습니다.",
    parts: [["홍보 화면의 기본 버튼", "marketing-primary", [["평소", pill(mp), "앱 받기"], ["올렸을 때", pill(mp, "background:" + mix(mp.backgroundColor, 8)), "앱 받기"], ["초점", pill(mp, "box-shadow:0 0 0 2px #fff,0 0 0 4px #e14d00"), "앱 받기"]], [["높이", mp.height], ["안쪽 여백", mp.padding], ["글자", mp.typography], ["올렸을 때", "흰색 8% 덮기"]]],
      ["메뉴", "flag-menu", [["", "display:grid;width:219px;height:80px;padding:4px;background:#fff;border-radius:8px;box-shadow:" + fmn.shadow, '<u style="background:#f3f4f5">한국</u><u>일본</u>']], [["크기", "219 × 80px"], ["안쪽 여백", fmn.padding], ["모서리", fmn.rounded], ["줄", "36px, 14px / 400"]]],
      ["보조 버튼", "marketing-secondary", [["평소", pill(ms, "border:" + ms.border), "회사 소개"], ["올렸을 때", pill(ms, "border:" + ms.border + ";background:rgba(238,239,241,.24)"), "회사 소개"], ["초점", pill(ms, "border:" + ms.border + ";box-shadow:0 0 0 2px #fff,0 0 0 4px #e14d00"), "회사 소개"]], [["높이", ms.height], ["선", "1px, 먹색 11.8%"], ["안쪽 여백", ms.padding], ["글자", "14px / 500"]]],
      ["검색창", "search-field", [["평소", fieldK + "#1a1c20", "검색"], ["초점", fieldK + "#e14d00", "검색"]], [["높이", sfd.height], ["선", "2px #1a1c20"], ["초점", "2px #e14d00"], ["글자", "18px / 400"]]]],
    rest: ["제품 버튼, 탭, 스낵바 외 12개.", "크기를 재지 못한 것은 그리지 않습니다. 확인한 값은 DESIGN.md에 있습니다."],
    logoNote: "daangn.com에서 받은 SVG입니다. 모양과 색은 바꾸지 마세요.", logo: [["symbol", "심볼"], ["combined", "심볼과 이름"], ["symbol", "어두운 바탕", 1]],
    screens: { host: "daangn.com", n: 10, note: "로그인하지 않은 상태로 담았습니다.", list: [["home", "홈"], ["search-results", "검색 결과"], ["local", "동네업체"], ["search-empty", "결과 없음"]] }, near: ["kakao", "samsung", "baemin", "naver"] },
  "29cm": { id: "29cm", name: "29CM", c: nc.primary, line: "흑백 화면에 할인만 주황으로 표시합니다. 큰 제목과 작은 상품 글자의 차이가 큽니다.", src: ["29cm.co.kr"], checked: "2026. 9. 29.", fileNote: "색 " + Object.keys(nc).length + ", 글자 7단계, 부품 " + Object.keys(nb).length + ". " + kb1("29cm"),
    facts: [["대표색", nc.primary, nc.primary], ["서체", "Pretendard Variable"], ["구매 버튼", "44px, 모서리 4px"], ["본문", "16px, 행간 1.5"]],
    toc: [["색", 9], ["타이포그래피", 7], ["간격과 모서리"], ["보더와 그림자"], ["버튼과 부품", Object.keys(nb).length], ["로고"], ["실제 화면", 22]],
    colourCount: Object.keys(nc).length,
    colours: [["브랜드", "버튼과 할인", [["대표", nc.primary, 1], ["할인", nc.accent], ["키보드 초점", nc["focus-outline"]]]], ["글자", "진한 순서", [["글자", nc.foreground], ["둘째 글자", nc["ink-secondary"]], ["셋째 글자", nc["ink-tertiary"]], ["흐린 글자", nc.muted]]], ["바탕과 선", "화면과 구분선", [["바탕", nc.canvas], ["선", nc.border]]]],
    face: { label: "서체", name: "Pretendard Variable", css: PRE, note: "다섯 화면의 글자 1,562곳에서 불러온 것을 확인했습니다.", glyphs: "가나Aa" },
    typeSpec: [["크기", "10~40px"], ["굵기", "400, 500, 600, 700"], ["행간", "1.2~1.5"]],
    type: [["nav-display", 40, 700, 1.5, "BEST Showcase"], ["editorial-title", 23, 600, 1.3, "겨울을 나는 니트 고르는 법"], ["body", 16, 400, 1.5, "좋은 물건을 고르는 기준을 이야기합니다."], ["product-price", 13, 700, 1.4, "30% 89,000"], ["product-name", 12, 400, 1.36, "램스울 라운드 니트 (4색)"], ["product-brand", 11, 700, 1.36, "브랜드 이름"], ["caption", 10, 500, 1.2, "무료배송"]],
    space: Object.entries(N.spacing), round: Object.entries(N.rounded).map(([n, v]) => [n, px(v)]),
    edges: [["구분선과 버튼 선", "1px " + nc.border, "border:1px solid " + nc.border + ";border-radius:4px"], ["고른 옵션", "1px #000000", "border:1px solid #000;border-radius:2px"], ["글 분류 이름표", "1px #d4d4d4", "border:1px solid #d4d4d4;border-radius:2px"], ["키보드 초점", "1px #375fff, 2px 띄움", "border:1px solid #ddd;border-radius:4px;outline:1px solid #375fff;outline-offset:2px"]],
    partCount: Object.keys(nb).length, partsNote: "평소, 눌렀을 때, 키보드 초점을 따로 쟀습니다.",
    parts: [["구매 버튼", "buy-cta", [["평소", cm(nb["buy-cta"]), "바로 구매하기"]], [["높이", nb["buy-cta"].height], ["안쪽 여백", nb["buy-cta"].padding], ["모서리", "4px"], ["글자", "14px / 700"]]],
      ["더보기 버튼", "ghost-outline", [["평소", cm(nb["ghost-outline"]), "더보기"], ["눌렀을 때", cm(nb["ghost-outline"], "background:#f4f4f4;color:#474747"), "더보기"], ["초점", cm(nb["ghost-outline"], "outline:1px solid #375fff;outline-offset:2px"), "더보기"]], [["높이", nb["ghost-outline"].height], ["선", "1px #dddddd"], ["눌렀을 때", "#f4f4f4"], ["글자", "14px / 700"]]],
      ["기간 고르기", "period-chip", [["평소", cm({ ...nb["period-chip"], typography: "13px / 400" }, "padding:0 10px"), "일간"], ["고름", cm({ ...nb["period-chip"], typography: "13px / 400" }, "padding:0 10px;background:#000;color:#fff"), "실시간"], ["초점", cm({ ...nb["period-chip"], typography: "13px / 400" }, "padding:0 10px;outline:1px solid #375fff;outline-offset:1px"), "일간"]], [["높이", nb["period-chip"].height], ["모서리", nb["period-chip"].rounded], ["안쪽 여백", nb["period-chip"].padding], ["글자", "13px / 400"]]],
      ["사진 넘기기", "carousel-control", [["평소", "background:rgba(0,0,0,.5);color:#fff;border-radius:99px;width:52px;height:52px", I.gt], ["올렸을 때", "background:rgba(0,0,0,.9);color:#fff;border-radius:99px;width:52px;height:52px", I.gt], ["눌렀을 때", "background:#27272a;color:#fff;border-radius:99px;width:52px;height:52px", I.gt]], [["크기", "52px"], ["평소", "검정 50%"], ["올렸을 때", "검정 90%"], ["눌렀을 때", "#27272a"]]]],
    rest: ["상품 목록, 수량, 옵션 사진 외 " + (Object.keys(nb).length - 4) + "개.", "값은 DESIGN.md에 모두 있습니다."],
    logoNote: "공식 사이트의 아이콘입니다. 벡터 로고는 아직 찾지 못했습니다.", logo: [["icon", "사이트 아이콘"]],
    screens: { host: "29cm.co.kr", n: 22, note: "로그인하지 않은 상태로 담았습니다.", list: [["home", "홈"], ["best", "랭킹"], ["detail", "상품 상세"], ["magazine", "29Magazine"]] }, near: ["musinsa", "coupang", "oliveyoung", "pinkoi"] },
  pinkoi: { id: "pinkoi", name: "Pinkoi", c: qc.primary, line: "짙은 청록 하나로 검색과 버튼을 묶고, 상품 사진에 자리를 내줍니다.", src: ["pinkoi.com"], checked: "2026. 9. 29.", fileNote: "색 " + Object.keys(qc).length + ", 글자 3단계, 부품 5. " + kb1("pinkoi"),
    facts: [["대표색", qc.primary, qc.primary], ["구매 색", qc.purchase, qc.purchase], ["검색 버튼", "40px, 오른쪽만 8px"], ["글자", "13~16px"]],
    toc: [["색", Object.keys(qc).length], ["타이포그래피", 3], ["간격과 모서리"], ["버튼과 부품", 5], ["로고"]],
    colourCount: Object.keys(qc).length,
    colours: [["브랜드", "버튼, 링크, 구매", [["대표", qc.primary, 1], ["올렸을 때", qc["primary-hover"]], ["눌렀을 때", qc["primary-active"]], ["링크", qc.link], ["구매", qc.purchase]]], ["글자", "본문과 보조 글자", [["글자", qc.foreground], ["화면 글자", qc["ui-ink"]], ["흐린 글자", qc.muted], ["대표색 위 글자", qc["on-primary"]]]], ["바탕과 선", "화면과 구분선", [["바탕", qc.canvas], ["옅은 바탕", qc["surface-soft"]], ["옅은 선", qc["border-light"]], ["선", qc["border-mid"]]]]],
    face: null, typeSpec: [["크기", "13~16px"], ["굵기", "400, 500"]],
    type: [["overlay-title", 16, 500, "", "手工陶杯 / 손으로 빚은 컵"], ["control", 14, 400, "20px", "時尚潮流"], ["meta", 13, 400, "", "關於 Pinkoi"]],
    space: Object.entries(Q.spacing), round: Object.entries(Q.rounded).map(([n, v]) => [n, px(v)]), edges: null,
    partCount: 5, partsNote: "크기와 상태를 잰 두 가지입니다.",
    parts: [["검색 버튼", "search-cta", [["평소", "background:#10567b;color:#fff;width:68px;height:40px;border-radius:0 8px 8px 0", I.search], ["올렸을 때", "background:#064162;color:#fff;width:68px;height:40px;border-radius:0 8px 8px 0", I.search], ["눌렀을 때", "background:#003354;color:#fff;width:68px;height:40px;border-radius:0 8px 8px 0", I.search]], [["높이", "40px"], ["안쪽 여백", "8px 20px"], ["올렸을 때", "#064162"], ["눌렀을 때", "#003354"]]],
      ["검색창", "search-input", [["평소", "background:#fff;color:#66666a;height:40px;width:112px;justify-content:flex-start;padding:0 14px;font:400 14px/1 sans-serif;border:1px solid #d3d3d5;border-right:0;border-radius:8px 0 0 8px", "搜尋"], ["초점", "background:#fff;color:#66666a;height:40px;width:112px;justify-content:flex-start;padding:0 14px;font:400 14px/1 sans-serif;border:1px solid #10567b;border-right:0;box-shadow:inset 0 0 0 1px #10567b;border-radius:8px 0 0 8px", "搜尋"]], [["높이", "40px"], ["선", "1px #d3d3d5"], ["초점", "#10567b 안쪽 1px"], ["글자", "14px / 400"]]]],
    rest: null, logoNote: "공식 사이트의 SVG입니다. 모양과 색은 바꾸지 마세요.", logo: [["symbol", "심볼"], ["wordmark", "이름"]], screens: null, near: ["29cm", "musinsa", "muji", "mercari"] },
};
for (const b of Object.values(BR)) b.near = b.near.filter((i) => byId.has(i));

/* ---- the collection ---- */
const have = [...new Set([...logos.keys(), ...icons.keys()])].filter((i) => byId.has(i) && logos.get(i)?.risk_tier !== "high");
const nC = (c) => have.filter((i) => byId.get(i).country === c).length;
const FIRST = ["karrot", "toss", "kakao", "naver", "baemin", "samsung", "coupang", "29cm", "musinsa", "oliveyoung", "kia", "shinhanbank", "kakaobank", "ohouse", "wanted", "yanolja", "mercari", "muji", "rakuten", "sony", "zozo", "cookpad", "smarthr", "freee", "pinkoi", "asus", "91app", "kkbox", "momoshop", "cathaybk", "acer", "china-airlines", "apple", "airbnb", "spotify", "notion", "stripe", "figma", "slack", "netflix"];
const cell = async (i) => { const sym = logoFile(i, "symbol") ?? logoFile(i, "wordmark") ?? logoFile(i, "combined"), f = sym ?? iconFile(i); return '<div class="' + (i === "karrot" ? "on a" : "") + '"><div class="g' + (sym ? "" : " ic") + (!(await fills(f)) && (await pale(f)) ? " k" : "") + '"><img src="' + url(f) + '" alt=""></div><span>' + byId.get(i).name + "</span></div>"; };
const cellIds = [...FIRST.filter((i) => have.includes(i)), ...have.filter((i) => !FIRST.includes(i) && ["KR", "JP", "TW"].includes(byId.get(i).country) && logos.has(i))].slice(0, 63);
const lib = header("로고") + '<div class="lib"><h1>로고와 아이콘</h1><p class="lead">회사 ' + have.length + "곳의 공식 로고와 아이콘입니다. 복사하거나 내려받고, 에이전트에게 바로 달라고 해도 됩니다.</p>" +
  '<div class="tools"><span class="q">' + I.search + "회사 이름으로 찾기<kbd>/</kbd></span><div class=\"seg num\">" + [["모두", have.length], ["한국", nC("KR")], ["일본", nC("JP")], ["대만", nC("TW")], ["미국", nC("US")]].map(([n, c], i) => '<span class="' + (i ? "" : "on") + '">' + n + "<em>" + c + "</em></span>").join("") + '</div><div class="seg"><span class="on">모두</span><span>심볼</span><span>글자 로고</span><span>앱 아이콘</span></div></div>' +
  '<div class="cols"><div class="cells">' + (await Promise.all(cellIds.map(cell))).join("") + '</div><aside class="hand det" style="margin-top:0"><div><div class="p"><img src="' + url(logoFile("karrot", "combined")) + '" alt=""><u><i></i><i></i></u></div><div class="nm"><b>당근</b><small>생활 서비스, 한국</small></div><ul class="fs">' + ["심볼과 이름", "심볼"].map((n) => "<li>" + n + "<span>" + btn(I.copy + "SVG", "s") + btn(I.down + "받기", "s") + "</span></li>").join("") + "</ul><dl><div><dt>받은 곳</dt><dd>공식 사이트 daangn.com</dd></div><div><dt>쓰는 법</dt><dd>당근을 가리킬 때만, 모양과 색 그대로</dd></div><div><dt>권리</dt><dd>당근마켓의 상표. 공개 라이선스는 찾지 못함</dd></div></dl></div><div><div class=\"ask\"><q>“당근이랑 토스 로고 줘”</q>" + btn(I.copy + "복사", "s") + '</div><div class="row9">' + ORDER.filter((n) => n !== "Codex" && n !== "Claude Code").map((n) => ag(n, 34)).join("") + "</div></div></aside></div></div>" + footer;

/* ---- connecting ---- */
const WAY = { "Claude Code": "명령 한 줄", Claude: "버튼 하나", ChatGPT: "플러그인", Codex: "명령 한 줄", Cursor: "설정 파일", dots: "ChatGPT를 통해", Muse: "글 하나", "Grok Bot": "글 하나", "피클": "글 하나" };
const amk = (n) => '<span class="mk">' + [9, 21, 36].map((k, i) => '<i style="--k:' + k + "px;--o:" + [1, 0.7, 0.42][i] + '"></i>').join("") + '<span class="t' + (AG[n][1] ? " cv" : "") + '"><img src="' + AG[n][0] + '" alt=""></span></span>';
const connect = header("") + '<div class="con"><div class="top"><h1>쓰던 에이전트에<br>한 번만 연결하세요</h1><p>그다음부터는 “당근 느낌으로”라고만 말하면 됩니다. 로그인 없이 무료입니다.</p><div class="url"><code>oh-my-design.kr/api/mcp</code><span>' + I.copy + '주소 복사</span></div></div><div class="g9">' + ORDER.map((n) => '<div class="' + (n === "Claude" ? "on" : "") + '"><b>' + n + "</b><small>" + WAY[n] + "</small>" + amk(n) + "</div>").join("") + '</div><div class="stp"><div class="l">' + ag("Claude", 56) + "<h3>Claude</h3><p>이름과 주소가 채워진 창이 열립니다.</p>" + btn("Claude에 추가" + I.out, "pri") + "</div><div><ol><li><span><b>계속</b>을 누르고, 다음 창에서 <b>확인 후 추가</b>를 누릅니다.</span></li><li><span>열린 화면에서 <b>연결</b>을 누릅니다.</span></li><li><span>처음 쓸 때 한 번 허용을 묻습니다. <b>항상 허용</b>을 고르면 다시 묻지 않습니다.</span></li></ol><div class=\"say\"><span><small>연결한 뒤에 이렇게</small>토스와 당근의 버튼을 나란히 비교해 줘</span>" + btn(I.copy + "복사", "s") + "</div></div></div></div>" + footer;

const pages = { "a-karrot": () => pageA(BR.karrot), "b-karrot": () => pageB(BR.karrot), "a-29cm": () => pageA(BR["29cm"]), "a-pinkoi": () => pageA(BR.pinkoi), logos: () => lib, connect: () => connect };

/* ---- shoot ---- */
const fontCss = ["wanted-sans-latin.css", "wanted-sans-cjk.css"].map((f) => fs.readFileSync(path.join(WEB, "src/styles", f), "utf8").replace(/url\((["']?)\/fonts\//g, (_, q) => "url(" + q + url(path.join(WEB, "public/fonts")) + "/")).join("\n");
const css = fs.readFileSync(path.join(HERE, "mock-pages.css"), "utf8");
const { chromium } = require("playwright-core");
const br = await chromium.launch({ headless: true });
const kept = new Map();
const once = async (route) => { const u = route.request().url(); if (!kept.has(u)) kept.set(u, route.fetch().then(async (r) => ({ status: r.status(), headers: r.headers(), body: await r.body() })).catch(() => null)); const r = await kept.get(u); return r ? route.fulfill(r) : route.abort(); };
const contrast = () => { const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; }; const L = (c) => { const [r, g, b] = c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const out = { page: [], brand: [], n: 0 }; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode.nodeValue.trim(), e = w.currentNode.parentElement; if (!t || !e.getClientRects().length) continue; const s = getComputedStyle(e); let bg = [255, 255, 255], chain = []; for (let p = e; p; p = p.parentElement) { const c = rgba(getComputedStyle(p).backgroundColor); if (c[3] > 0) chain.push(c); if (c[3] === 1) break; } for (const c of chain.reverse()) bg = bg.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); const f = rgba(s.color), fg = f.slice(0, 3).map((v, i) => v * f[3] + bg[i] * (1 - f[3])); const a = L(fg) + 0.05, b = L(bg) + 0.05, r = a > b ? a / b : b / a, z = parseFloat(s.fontSize); out.n++; if (r < (z >= 24 || (z >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5)) out[e.closest(".bt") ? "brand" : "page"].push(t.slice(0, 18) + " " + r.toFixed(2)); } out.page = [...new Set(out.page)]; out.brand = [...new Set(out.brand)]; return out; };
const run = async ([k, t, w]) => {
  const f = path.join(OUT, k + "-" + t + ".html");
  fs.writeFileSync(f, '<!doctype html><html lang="ko" data-theme="' + t + '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + k + '</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/geist-mono@5/index.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><style>' + css + "\n" + fontCss + "</style><body>" + (await pages[k]()));
  const small = w < 600, ctx = await br.newContext({ viewport: { width: w, height: small ? 844 : 900 }, deviceScaleFactor: small ? 2 : 1.5, reducedMotion: "reduce" }), p = await ctx.newPage(); await ctx.route(/^https:/, once);
  try {
    await p.goto(url(path.resolve(f)), { waitUntil: "load", timeout: 60000 });
    if (small) await p.evaluate(() => { const a = document.querySelector(".two aside"), s = document.querySelector(".two .srcs"); if (a && s) s.after(a); });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
    const m = await p.evaluate(() => { const vw = document.documentElement.clientWidth; return { h: document.documentElement.scrollHeight, over: [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > vw + 1 && !e.closest(".toc,.ph,.mk,.seg,.x"); }).slice(0, 5).map((e) => e.className || e.tagName), cut: [...document.querySelectorAll(".x,.cells span,.btn,.facts strong,.near b")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 20)), broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src.slice(-60)) }; });
    m.contrast = await p.evaluate(contrast);
    await p.screenshot({ path: path.join(OUT, k + "-" + t + "-" + w + "-first.jpg"), type: "jpeg", quality: 88 });
    /* the page as it is scrolled: the hand-off stays in view, which one long picture cannot show */
    if (!small && k.startsWith("a-")) for (let i = 1; i * 820 < m.h - 400; i++) { await p.evaluate((y) => scrollTo(0, y), i * 820); await p.waitForTimeout(120); await p.screenshot({ path: path.join(OUT, k + "-" + t + "-" + w + "-s" + i + ".jpg"), type: "jpeg", quality: 88 }); }
    await p.evaluate(() => { scrollTo(0, 0); document.querySelector(".dock")?.remove(); document.querySelector("header").style.position = "static"; });
    await p.screenshot({ path: path.join(OUT, k + "-" + t + "-" + w + ".jpg"), type: "jpeg", quality: 84, fullPage: true, timeout: 90000 });
    console.log(k, t, w, JSON.stringify(m));
  } catch (e) { console.log(k, t, w, "ERR", String(e).slice(0, 300)); }
  await ctx.close();
};
const jobs = Object.keys(pages).filter((k) => opt("only", Object.keys(pages)).includes(k)).flatMap((k) => opt("theme", ["light"]).flatMap((t) => opt("width", ["1440", "390"]).map((w) => [k, t, +w])));
for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(run));
await br.close();
