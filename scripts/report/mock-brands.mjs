#!/usr/bin/env node
/**
 * Second round of still mock-ups for the platform direction (2026-12-28): real company logos lead, after the owner turned the
 * first round down. Nothing on the site changes: each page is a static HTML file shot in headless Chrome.
 *
 *   node scripts/report/mock-brands.mjs <out-dir> [--only a-home,b-home] [--theme dark,light] [--width 1440,390]
 *
 * The out dir must be outside any git work tree (the stills show other companies' screens and logos; never committed).
 *
 * Read at run time: colours, button shape and size from web/references/<id>/DESIGN.md; logos from web/src/data/brand-logos.json
 * and brand-icons.json, never recoloured; counts from the registry. A mark that needs the owner company's permission
 * (risk_tier high) is not drawn. Written by hand: sentences, the choice of brands, the sample conversation (labelled 예시).
 * Agent logos: each company's own app icon in the App Store (Pickle, Grok Bot, ChatGPT, Muse), and for dots the outlined face
 * its documentation shows (learn.chatgpt.com/docs/dots). They are read from --agents <dir> and are not committed here.
 * The outline around each logo tile takes the corner of that company's own measured button.
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, "../.."), WEB = path.join(REPO, "web");
const require = createRequire(WEB + "/"), YAML = require("yaml"), sharp = require("sharp");
const args = process.argv.slice(2), OUT = args.find((a) => !a.startsWith("--"));
const opt = (n, d) => (args.includes("--" + n) ? args[args.indexOf("--" + n) + 1].split(",") : d);
if (!OUT) { console.error("usage: mock-brands.mjs <out-dir> [--only a,b] [--theme dark,light] [--width 1440,390]"); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const LIVE = "https://oh-my-design.kr", AGENTS = path.resolve(opt("agents", [path.join(OUT, "../agent-logos")])[0]), MARKS = path.resolve(opt("marks", [path.join(REPO, ".claude/worktrees/brand-pages/web/public/agents")])[0]);
const git = (p) => execFileSync("git", ["-C", REPO, "show", "origin/main:" + p], { encoding: "utf8", maxBuffer: 1 << 28 });

/* ---- catalogue ---- */
const reg = [...git("web/src/data/registry.generated.ts").matchAll(/\{ id: "([^"]+)", name: "([^"]*)", displayName: "([^"]*)", country: "([A-Z]{2})", category: "([a-z-]+)"/g)].map((m) => ({ id: m[1], name: m[3], country: m[4], cat: m[5] }));
const byId = new Map(reg.map((r) => [r.id, r]));
const logos = new Map(JSON.parse(git("web/src/data/brand-logos.json")).records.map((r) => [r.id, r]));
const icons = new Map(JSON.parse(git("web/src/data/brand-icons.json")).records.map((r) => [r.id, r]));
const CAT = { "consumer-tech": "생활 서비스", fintech: "금융", ecommerce: "쇼핑", ai: "AI", saas: "업무용 서비스", productivity: "생산성", "developer-tools": "개발 도구", education: "교육", "design-tools": "디자인 도구", "backend-devops": "백엔드·데브옵스", marketing: "마케팅", automotive: "모빌리티", healthcare: "헬스케어", government: "공공" };
const nCat = (c) => reg.filter((r) => r.cat === c).length, nIn = (c) => reg.filter((r) => r.country === c).length;
const fmOf = (id) => { const t = fs.readFileSync(path.join(WEB, "references", id, "DESIGN.md"), "utf8"); return YAML.parse(t.slice(4, t.indexOf("\n---\n", 4))) ?? {}; };
const px = (v) => { const m = String(v ?? "").match(/^\s*([\d.]+)(px)?(?=\s|$|\/)/); return m ? +m[1] : null; };
const hex = (v) => (/^#[0-9a-f]{6}$/i.test(String(v)) ? String(v).toLowerCase() : null);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lumi = (h) => { const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const sat = (h) => { const c = rgb(h); return (Math.max(...c) - Math.min(...c)) / 255; };
const on = (h) => ((lumi(h) + 0.05) / 0.056 > 1.05 / (lumi(h) + 0.05) ? "#13131a" : "#ffffff");
const NOT_BTN = /link|nav|tab|menu|icon|close|toggle|chip|trigger|arrow|carousel|language|locale|search|gnb|filter|sort|header|footer|cookie|skip|control|float|scroll/;

/* a logo and what kind of picture it is: opaque squares fill the tile, dark marks need a light tile on a dark page */
const pic = async (id, variant = "symbol") => {
  const l = logos.get(id); if (l?.risk_tier === "high") return null;
  const v = l?.variants[variant], i = icons.get(id), file = v ? path.join(WEB, "public", v.ref) : i && path.join(WEB, "public", i.file);
  if (!file) return null;
  const { data } = await sharp(file, { density: 300 }).resize(64, 64, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let l0 = 0, k = 0, dark = 0; for (let p = 0; p < data.length; p += 4) if (data[p + 3] > 200) { const y = (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255; l0 += y; k++; if (y < 0.25) dark++; }
  const a = (x, y) => data[(y * 64 + x) * 4 + 3] > 200, full = a(1, 1) && a(62, 1) && a(1, 62), nearly = k / 4096 > 0.9;
  return { src: pathToFileURL(file).href, cls: full || nearly ? "cv" : dark / k > 0.22 ? "li" : "", lum: l0 / k };
};
const brand = async (id, name) => {
  const fm = fmOf(id), cols = [...new Set(Object.values(fm.colors ?? {}).map(hex).filter(Boolean))];
  const prim = hex(fm.colors?.primary), b = Object.entries(fm.components ?? {}).filter(([n, c]) => c?.type === "button" && hex(c.backgroundColor) && c.rounded && !NOT_BTN.test(n)).map(([, c]) => c).sort((x, y) => (hex(y.backgroundColor) === prim) - (hex(x.backgroundColor) === prim) || !!px(y.height) - !!px(x.height))[0];
  const h = px(b?.height) ?? 44, r = px(b?.rounded), c = [prim, hex(b?.backgroundColor), ...cols].find((x) => x && sat(x) > 0.25) ?? prim ?? "#777777";
  const own = Object.entries(fm.colors ?? {}).filter(([n]) => !/error|danger|warn|success|info|negative|positive|critical|destructive|alert/.test(n)).map(([, v]) => hex(v)).filter(Boolean);
  const pal = [prim, ...own.filter((x) => sat(x) > 0.2), ...own].filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 5);
  return { ...byId.get(id), id, name: name ?? byId.get(id).name, fm, b, ratio: r == null ? 0.24 : Math.min(0.5, r / h), c, pal, pic: (await pic(id)) ?? { quad: [...pal, ...cols].filter((x, i, a) => a.indexOf(x) === i && lumi(x) < 0.85).slice(0, 4), cls: "" } };
};
/* no logo that may be shown: the brand's own measured colours stand in, never a drawn lookalike */
const im = (p) => (p.quad ? '<b class="quad">' + p.quad.map((c) => '<u style="background:' + c + '"></u>').join("") + "</b>" : p.glyph ? p.glyph : '<img src="' + p.src + '" alt="">');
const mark = (b, size) => { const r = Math.round(0.27 * size); return '<span class="mark" style="--r:' + r + 'px"><i class="e" style="--k:13px"></i><i class="e" style="--k:30px"></i><i class="e" style="--k:52px"></i><span class="t ' + b.pic.cls + '">' + im(b.pic) + "</span></span>"; };

/* ---- shared pieces ---- */
const ic = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>";
const I = { search: ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>'), arrow: ic('<path d="M5 12h14m-6-6 6 6-6 6"/>'), theme: ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor"/>'), copy: ic('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9"/>'), file: ic('<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path d="M14 3.5V8h4.5"/>'), pen: ic('<path d="M4 20h4L19 9l-4-4L4 16z"/>'), check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), menu: ic('<path d="M4 8h16M4 16h16"/>'), down: ic('<path d="M12 4v12m-5-5 5 5 5-5M5 20h14"/>') };
const il = (src, mono) => '<img class="il' + (mono ? " mono" : "") + '" src="' + src + '" alt="">';
const LOBE = "https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@1.107.0/icons/";
const header = (onItem) => '<header><div class="in"><a class="lg"><img src="' + LIVE + '/brand/header-icon.svg" alt="">oh-my-design</a>' + ["브랜드", "로고", "화면", "스킬", "문서", "블로그"].map((n) => (n === onItem ? "<b>" + n + "</b>" : '<span class="nv">' + n + "</span>")).join("") + '<span class="r">' + I.search + '<span class="nv">한국어</span><span class="pill s pri">에이전트 연결</span><span class="mn">' + I.menu + "</span></span></div></header>";
const footer = '<footer><div class="w">로고와 디자인은 각 회사의 것입니다. 공개된 화면에서 잰 값이고, 회사가 만들거나 확인한 자료가 아닙니다. 로고를 내려야 하면 바로 내립니다. <b>내려 달라고 요청하기</b></div></footer>';
const still = (slug, key, w = 390) => LIVE + "/screens-img/" + slug + "/" + w + "-" + key + ".jpg";
const head = (h, p, more) => '<div class="head"><div><h2>' + h + "</h2><p>" + p + "</p></div>" + (more ? '<span class="pill line s">' + more + I.arrow + "</span>" : "") + "</div>";

/* ---- home ---- */
const PICKS = [["toss"], ["karrot"], ["baemin"], ["29cm"], ["mercari", "메루카리"], ["pinkoi"], ["muji", "무인양품"], ["line"], ["apple"], ["airbnb"], ["spotify"], ["notion"]];
const ALSO = [["ohouse"]];
const B = Object.fromEntries((await Promise.all([...PICKS, ...ALSO].map(([id, n]) => brand(id, n)))).map((b) => [b.id, b]));
const WHERE = { KR: "한국", JP: "일본", TW: "대만", US: "미국" };
const cardA = (b) => '<div class="card bc" style="--c:' + b.c + '"><h3>' + b.name + "</h3><p>" + CAT[b.cat] + '</p><span class="dots">' + b.pal.slice(0, 4).map((c) => '<i style="background:' + c + '"></i>').join("") + "</span>" + mark(b, 84) + "</div>";
const cardB = (b) => { const c = hex(b.fm.colors?.primary) ?? b.c; return '<div class="card pc" style="--c:' + c + ";--on:" + on(c) + '"><div class="s">' + mark(b, 88) + "</div><h3>" + b.name + "</h3><p>" + CAT[b.cat] + '</p><code>' + c + "</code></div>"; };
const FANS = { "consumer-tech": ["spotify", "karrot", "airbnb"], fintech: ["kakaobank", "toss", "wise"], ecommerce: ["pinkoi", "29cm", "muji"], ai: ["openai", "claude", "elevenlabs"], saas: ["cakeresume", "channeltalk", "lemonbase"], productivity: ["slack", "notion", "raycast"], "developer-tools": ["zenn", "vercel", "cursor"], education: ["inflearn", "duolingo", "class101"] };
const fan = async (c) => '<div class="card cc"><h3>' + CAT[c] + '</h3><p class="num">' + nCat(c) + '곳</p><span class="fan">' + (await Promise.all(FANS[c].map((i) => pic(i)))).map((p) => '<span class="' + (p.cls === "li" ? "li" : "") + '"><img src="' + p.src + '" alt=""></span>').join("") + "</span></div>";
const fans = (await Promise.all(Object.keys(FANS).map(fan))).join("");
const kc = B.karrot.fm.components, k1 = kc["marketing-primary"], k2 = kc["marketing-secondary"];
const btn = (c, t, o = {}) => { const ty = String(c.typography ?? "15px / 600"); return '<span class="b" style="background:' + (o.bg ?? c.backgroundColor) + ";color:" + (o.fg ?? c.textColor) + ";border-radius:" + Math.min(99, px(c.rounded)) + "px;height:" + px(c.height) + "px;font-size:" + px(ty) + "px;font-weight:" + ((ty.match(/\/\s*(\d{3})/) ?? [])[1] ?? 600) + ";padding:0 " + (o.pad ?? 16) + "px" + (c.border ? ";border:" + String(c.border).split(" (")[0] : "") + '">' + t + "</span>"; };
const over = (c, a) => (a ? "color-mix(in srgb,#fff " + a + "%," + c + ")" : c); /* the file records hover and pressed as a white overlay */
const wm = (id, v) => pathToFileURL(path.join(WEB, "public", logos.get(id).variants[v].ref)).href;
const strip = ["#ff6f0f", "#ff9e66", "#fff5f0", "#212124", "#868b94", "#1aa174"];
const bento = '<div class="panel c3 b1">' +
  '<div class="card bx"><h3>로고</h3><p>SVG와 쓰는 법, 출처</p><div class="v lgs"><span class="li"><img src="' + wm("karrot", "symbol") + '" alt=""></span><span class="li" style="flex:1.7"><img src="' + wm("karrot", "combined") + '" alt=""></span></div></div>' +
  '<div class="card bx"><h3>색</h3><p>역할과 함께 적힌 값</p><div class="v cols num">' + strip.map((c, i) => '<span style="background:' + c + ";color:" + on(c) + (i < 1 ? ";flex:2" : "") + '">' + (i < 1 ? c : "") + "</span>").join("") + "</div></div>" +
  '<div class="card bx"><h3>글꼴</h3><p>당근 웹은 기기의 시스템 글꼴입니다</p><div class="v typ"><strong style="font-family:-apple-system,\'Apple SD Gothic Neo\'">가Aa</strong><ul class="num"><li><b>H1</b> 48px 700</li><li><b>H2</b> 42px 700</li><li><b>제목</b> 24px 700</li><li><b>본문</b> 16px 400</li></ul></div></div>' +
  '<div class="card bx"><h3>버튼과 부품</h3><p>상태마다 달라지는 값까지</p><div class="v btns" style="background:#fff;border-radius:16px;padding:18px;align-content:center;justify-content:center;box-shadow:0 0 0 1px var(--tileEdge)">' + [["평소", 0], ["올렸을 때", 8], ["눌렀을 때", 12]].map(([n, a]) => '<span class="st">' + btn(k1, "앱 받기", { bg: over(k1.backgroundColor, a) }) + n + "</span>").join("") + "</div></div>" +
  '<div class="card bx"><h3>실제 화면</h3><p>홈부터 빈 화면까지</p><div class="v scr">' + ["home", "search-results", "search-empty"].map((k) => '<span><img src="' + still("karrot", k) + '" alt=""></span>').join("") + "</div></div>" +
  '<div class="card bx"><h3>DESIGN.md</h3><p>위의 모두를 글 하나로</p><div class="v md"><i>---</i>\n<b>name:</b> Karrot\n<b>colors:</b>\n  <b>primary:</b> \'#ff6f0f\'\n  <b>canvas:</b> \'#ffffff\'</div></div></div>';
const phones = '<div class="phones">' + [["karrot", "home", "당근"], ["29cm", "best", "29CM"], ["oliveyoung", "ranking", "올리브영"], ["musinsa", "category", "무신사"], ["myrealtrip", "home", "마이리얼트립"]].map(([s, k, n], i) => '<div class="ph"><div class="im"><img src="' + still(s, k) + '" alt=""></div><p>' + n + "<small>" + ["홈", "랭킹", "랭킹", "카테고리", "홈"][i] + "</small></p></div>").join("") + "</div>";
/* agents: names and marks only; how each one connects is on the connect page */
const ext = (src, cls = "li") => ({ src, cls }), art = (f) => ext(pathToFileURL(path.join(AGENTS, f)).href, "cv app"), own = (f) => ext(pathToFileURL(path.join(MARKS, f)).href);
const AG = [["Claude Code", "명령 한 줄", own("claude.svg")], ["Cursor", "설정 파일 하나", own("cursor.svg")], ["Codex", "명령 한 줄", art("chatgpt.jpg")], ["ChatGPT", "플러그인 하나", art("chatgpt.jpg")], ["Dots", "ChatGPT를 통해", own("dots.svg")], ["Muse", "말로 부탁하기", art("muse.jpg")], ["Grok Bot", "말로 부탁하기", art("grok-bot.jpg")], ["피클", "주소만 알려 주기", art("pickle.jpg")], ["Claude", "커넥터", own("claude.svg")]];
/* --names: the six whose companies ask for permission before their mark is shown (web/src/data/agent-marks.ts) appear by name */
const NAMED = new Set(args.includes("--names") ? ["Claude Code", "Codex", "ChatGPT", "Dots", "Muse", "Claude"] : []);
const agentCards = AG.map(([n, d, p]) => '<div class="card ac' + (NAMED.has(n) ? " nm" : "") + '" style="--c:#8f8f9c"><h3>' + n + "</h3><p>" + d + "</p>" + (NAMED.has(n) ? "" : mark({ ratio: 0.27, pic: p }, 64)) + "</div>").join("");
const talk = '<div class="card talk"><div class="l"><span class="me">당근 느낌으로 동네 모임 신청 화면 만들어 줘</span><span class="tool">' + I.search + '<span><code>search_references</code> 당근을 찾았어요</span></span><span class="tool">' + I.file + '<span><code>get_design_brief</code> 색, 버튼, 글꼴 값을 받았어요</span></span><span class="tool">' + I.pen + "<span>받은 값으로 화면을 만들었어요</span></span><span class=\"it\">만들었어요. 버튼은 " + k1.backgroundColor + ", 높이 " + px(k1.height) + "px이에요. 앱의 글꼴은 확인된 값이 없어서 시스템 글꼴을 썼어요.</span></div><div class=\"out\"><span class=\"tagx\">예시</span>" +
  '<div style="width:236px;background:#fff;color:#212124;border-radius:24px;padding:22px 20px 20px;box-shadow:0 0 0 1px var(--tileEdge),var(--sh);font:400 14px/1.5 -apple-system,\'Apple SD Gothic Neo\'"><b style="font-size:20px;line-height:1.35;display:block">토요일 아침<br>같이 뛰어요</b><span style="color:#555d6d;display:block;margin:6px 0 14px">서초동 · 6명 모집</span><span style="display:block;background:#f2f3f6;border-radius:8px;padding:11px 12px;color:#555d6d;margin-bottom:8px">이름</span><span style="display:block;background:#f2f3f6;border-radius:8px;padding:11px 12px;color:#555d6d;margin-bottom:14px">한 줄 소개</span><span style="display:flex;height:36px;border-radius:99px;background:' + k1.backgroundColor + ';color:#fff;align-items:center;justify-content:center;font-weight:700;font-size:16px">신청하기</span></div></div></div>';
const P = (id) => il(B[id].pic.src);
const heroText = '<h1>실제 서비스의 디자인을<br>내 에이전트에게</h1><p class="sub">' + reg.length + "곳의 색, 글꼴, 버튼을 쟀습니다. 로고와 실제 화면도 담았습니다.<br><b>" + il(LOBE + "claude-color.svg") + "Claude</b>, <b>" + il(LOBE + "muse-color.svg") + "Muse</b>, <b>" + il(LOBE + "grok.svg", 1) + "Grok</b>에 그대로 건네세요.</p><div class=\"acts\"><span class=\"pill pri\">브랜드 찾기</span><span class=\"pill line\">에이전트 연결</span></div>";
/* logos stay upright, sharp and in their own colours: most brand guides forbid tilting or effects */
const flyers = [["toss", 118, 7, 84, 1], ["spotify", 80, 19.5, 52, 1], ["muji", 72, 2.5, 292, 1], ["karrot", 104, 15, 258, 1], ["pinkoi", 64, 25.5, 392, 1], ["ohouse", 58, 9, 432, 1], ["airbnb", 110, 84.5, 78, 1], ["baemin", 86, 75, 48, 1], ["notion", 74, 93.5, 284, 1], ["29cm", 100, 78.5, 262, 1], ["mercari", 66, 71.5, 400, 1], ["apple", 58, 87.5, 434, 1]];
const PHONE = { toss: [70, 5, 34], karrot: [62, 29, 96], baemin: [56, 47, 24], "29cm": [60, 62, 88], airbnb: [68, 79, 30], spotify: [46, 27, 18], muji: [44, 8, 128], mercari: [46, 82, 124] };
const TABLET = { toss: [92, 3, 84], karrot: [82, 8, 274], airbnb: [88, 88, 78], "29cm": [82, 83, 268] };
const fly = '<div class="fly">' + flyers.map(([id, s, x, y]) => '<span class="f ' + B[id].pic.cls + '" style="--s:' + s + "px;--x:" + x + "%;--y:" + y + "px;--c:" + B[id].c + (PHONE[id] ? ";--ms:" + PHONE[id][0] + "px;--mx:" + PHONE[id][1] + "%;--my:" + PHONE[id][2] + "px" : ";--md:none") + (TABLET[id] ? ";--ts:" + TABLET[id][0] + "px;--tx:" + TABLET[id][1] + "%;--ty:" + TABLET[id][2] + "px" : ";--td:none") + '"><img src="' + B[id].pic.src + '" alt=""></span>').join("") + "</div>";
/* half of B's first screen: one line, half the height, six of the twelve logos. [id, size, left %, top px, phone left %] */
const HALF = [["toss", 74, 5, 44, 4], ["spotify", 50, 14.5, 30, 20.5], ["karrot", 62, 12.5, 142, 36.5], ["airbnb", 72, 90, 40, 52.5], ["baemin", 52, 82.5, 32, 68.5], ["29cm", 62, 83.5, 144, 84.5]];
const flyHalf = '<div class="fly half">' + HALF.map(([id, s, x, y, mx]) => '<span class="f ' + B[id].pic.cls + '" style="--s:' + s + "px;--x:" + x + "%;--y:" + y + "px;--mx:" + mx + "%;--c:" + B[id].c + '"><img src="' + B[id].pic.src + '" alt=""></span>').join("") + "</div>";
const halfText = '<h1>실제 서비스의 디자인을 <br class="ph1">내 에이전트에게</h1><p class="sub">' + reg.length + "곳의 색, 글꼴, 버튼을 쟀습니다. 로고와 실제 화면도 담았습니다.</p><div class=\"acts\"><span class=\"pill pri\">브랜드 찾기</span><span class=\"pill line\">에이전트 연결</span></div>";
/* the first screen of 2026-12-29: the owner found the half height cramped on the web. Ten logos, two lines, and the agents it goes to. */
const TALL = [["toss", 104, 6, 64, 4], ["spotify", 64, 17.5, 40, 0], ["muji", 72, 3.5, 262, 0], ["karrot", 92, 13.5, 372, 20.5], ["pinkoi", 56, 20.5, 226, 0], ["airbnb", 100, 87, 74, 36.5], ["baemin", 74, 77.5, 46, 52.5], ["notion", 68, 92, 288, 0], ["29cm", 90, 81, 366, 68.5], ["mercari", 56, 75.5, 236, 84.5]];
const flyTall = '<div class="fly half tall">' + TALL.map(([id, s, x, y, mx]) => '<span class="f ' + B[id].pic.cls + (mx ? "" : " web") + '" style="--s:' + s + "px;--x:" + x + "%;--y:" + y + "px;--mx:" + mx + "%;--c:" + B[id].c + '"><img src="' + B[id].pic.src + '" alt=""></span>').join("") + "</div>";
const tallText = '<h1>실제 서비스의 디자인을<br>내 에이전트에게</h1><p class="sub">' + reg.length + "곳의 색, 서체, 버튼을 쟀습니다. 로고와 실제 화면도 담았습니다.</p><div class=\"acts\"><span class=\"pill pri\">브랜드 찾기</span><span class=\"pill line\">에이전트 연결</span></div><p class=\"goes\">" + ["Claude Code", "ChatGPT", "Muse", "Grok Bot", "피클"].map((n) => { const p = AG.find((a) => a[0] === n)[2]; return '<span><i class="' + p.cls + '"><img src="' + p.src + '" alt=""></i>' + n + "</span>"; }).join("") + "</p>";
const home = (opt) => header("") + '<main><div class="w"><section class="hero' + (opt === "a" ? "" : opt === "d" ? " hh" : opt === "e" ? " ht" : " hf") + '">' + (opt === "a" ? "" : opt === "d" ? flyHalf + halfText : opt === "e" ? flyTall + tallText : fly + heroText) + (opt === "a" ? heroText : "") + '</section><section class="sec">' +
  head("브랜드 찾기", "<b>" + P("toss") + "토스, " + P("karrot") + "당근, " + P("spotify") + "Spotify 외 " + (reg.length - 3) + "곳.</b> 이름, 분야, 색으로 찾으세요. 한국 " + nIn("KR") + "곳, 일본 " + nIn("JP") + "곳, 대만 " + nIn("TW") + "곳이 있습니다.", "전체 보기") +
  '<div class="find"><span class="search">' + I.search + "브랜드 " + reg.length + '곳 검색<kbd>/</kbd></span><span class="chips num"><span class="on">먼저 볼 곳</span><span>한국<i>' + nIn("KR") + "</i></span><span>일본<i>" + nIn("JP") + "</i></span><span>대만<i>" + nIn("TW") + "</i></span><span>미국<i>" + nIn("US") + '</i></span></span></div><div class="panel">' + PICKS.map(([id]) => ("cde".includes(opt) ? cardB : cardA)(B[id])).join("") + "</div></section>" +
  '<section class="sec">' + head("분야로 찾기", "<b>" + Object.keys(CAT).length + "개 분야, 많은 순서입니다.</b> 하나를 열면 그 분야의 회사가 모두 나옵니다.", "전체 분야") + '<div class="panel">' + fans + "</div></section>" +
  '<section class="sec">' + head("한 곳에서 모두 꺼냅니다", "<b>" + P("karrot") + "당근을 열면 이런 것이 나옵니다.</b> 확인하지 못한 값은 비워 둡니다.") + bento + "</section>" +
  '<section class="sec">' + head("실제 화면", "<b>한국 서비스 12곳, 137장.</b> 홈, 검색, 상세, 빈 화면을 나란히 봅니다.", "화면 보기") + phones + "</section>" +
  '<section class="sec">' + head("쓰던 에이전트에서 그대로", "<b>한 번 연결하면 이름만 말해도 됩니다.</b> oh-my-design은 로그인 없이 무료입니다.", "연결 방법") + '<div class="panel c3 ag">' + agentCards + talk + "</div></section></div></main>" + footer;

/* ---- brand page ---- */
const NM = { primary: "대표", "primary-hover": "앱 버튼 누름", marketing: "웹 버튼", "brand-tint": "옅은 바탕", canvas: "바탕", background: "회색 바탕", foreground: "글자", muted: "흐린 글자", success: "성공", info: "안내", "android-primary": "안드로이드", "text-secondary": "보조 글자", "text-muted": "흐린 글자", border: "선", "action-blue": "파랑", danger: "위험", outline: "버튼 선" };
const strp = (fm, keys) => '<div class="strp num">' + keys.map((k) => { const h = hex(fm.colors[k]); return '<span style="background:' + h + ";color:" + on(h) + '"><b>' + NM[k] + "</b>" + h + "</span>"; }).join("") + "</div>";
const fc = (v, l, c) => '<div class="card fc"><strong class="num">' + (c ? '<i style="background:' + c + '"></i>' : "") + v + "</strong><p>" + l + "</p></div>";
const agi = (p) => '<span class="i ' + p.cls + '">' + im(p) + "</span>";
const WAY = { "Claude Code": "명령 한 줄", Cursor: "설정 파일", Codex: "명령 한 줄", ChatGPT: "플러그인", Dots: "ChatGPT로", Muse: "글 하나", "Grok Bot": "글 하나", "피클": "글 하나", Claude: "버튼" };
const U = (s) => "<u>" + s + "</u>";
const give = (name, lines, url) => '<section class="sec">' + head("내 에이전트에 주기", "<b>쓰는 에이전트를 고르면 보낼 글이나 명령이 나옵니다.</b> 핵심 값이 그 안에 들어 있습니다.") + '<div class="panel gv"><div class="card agl">' + ["Muse", "Grok Bot", "피클", "ChatGPT", "Dots", "Claude", "Claude Code", "Cursor", "Codex"].map((n, i) => { const a = AG.find((x) => x[0] === n); return '<div class="' + (i ? "" : "on") + '">' + agi(a[2]) + n + "<small>" + WAY[n] + "</small></div>"; }).join("") + '</div><div class="card gt"><h3>Muse에 보낼 글</h3><div class="tx num">' + name + "의 디자인을 이 값으로 기억해 줘.<br>" + lines.join("<br>") + "<br>여기 없는 값은 확인되지 않은 것이니 지어내지 말고 알려 줘.<br>더 필요하면 읽기: " + U(url) + '</div><div class="acts"><span class="pill pri">' + I.copy + '글 복사</span><span class="pill line">계속 쓰게 연결하기</span></div></div></div></section>';
const pt = (stage, h, p) => '<div class="card pt"><div class="pl">' + stage + '</div><div class="cp"><h3>' + h + '</h3><p class="num">' + p + "</p></div></div>";
const stt = (x, n) => '<span class="st">' + x + n + "</span>";
const ihero = (cat, name, m, sub, c) => '<section class="ih" style="--c:' + c + '"><div class="crumb">브랜드<span>›</span>' + cat + "<span>›</span><b>" + name + "</b></div>" + (m ? '<div class="halo">' + m + "</div>" : '<div style="height:64px"></div>') + "<h1>" + name + ' DESIGN.md</h1><p class="sub">' + sub + '</p><div class="acts"><span class="pill pri">내 에이전트에 주기</span><span class="pill line">' + I.copy + "DESIGN.md 복사</span></div></section>";
const full = (id) => { const t = fs.readFileSync(path.join(WEB, "references", id, "DESIGN.md"), "utf8"); const i = t.indexOf("## Overview"); return '<section class="sec">' + head("DESIGN.md 전문", "<b>위의 모두가 이 파일에서 나왔습니다.</b> " + Math.round(Buffer.byteLength(t) / 1024) + "KB이고 원문은 영어입니다.", "전체 펼치기") + '<div class="panel one" style="grid-template-columns:1fr"><div class="card full">' + t.slice(i, i + 1500).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/^(#+ .*)$/gm, "<b>$1</b>") + "</div></div></section>"; };
const near = (ids) => '<section class="sec">' + head("비슷한 곳", "생활 서비스의 다른 곳입니다.") + '<div class="panel">' + ids.map((i) => cardA(B[i])).join("") + "</div></section>";
const K = B.karrot, kf = K.fm, sf = kc["search-field"];
const field = (ring) => '<span class="b" style="background:#fff;color:#868b94;border-radius:99px;height:60px;width:134px;justify-content:flex-start;padding:0 20px;font-size:18px;box-shadow:0 5px 10px rgba(0,0,0,.05),0 15px 25px rgba(0,0,0,.07),0 0 0 2px ' + ring + '">검색</span>';
const tyRow = (l, spec, size, w, t) => '<div><span class="num"><b style="font-weight:600;color:var(--ink);font-size:14px">' + l + "</b> " + spec + '</span><b style="--fz:' + size + "px;font-size:" + size + "px;font-weight:" + w + '">' + t + "</b></div>";
const karrot = header("브랜드") + '<main><div class="w">' + ihero("생활 서비스", "당근", mark(K, 104), "주황 하나에 흰색과 회색을 씁니다. 동네 글이 먼저 보이는 화면입니다.", K.c) +
  '<section class="sec"><div class="panel c4k">' + strp(kf, ["primary", "primary-hover", "marketing", "brand-tint", "canvas", "background", "foreground", "muted", "success", "info"]) + fc("#ff6f0f", "대표색", "#ff6f0f") + fc("36px", "웹 버튼 높이") + fc("완전히 둥글게", "웹 버튼 모서리") + fc("시스템 글꼴", "웹의 글꼴") + fc(Object.keys(kf.colors).length + "개", "색") + fc(Object.keys(kf.typography).length + "단계", "글자 크기") + fc(Object.keys(kc).length + "개", "부품") + fc("10장", "실제 화면") + '</div><p class="src">당근의 디자인 시스템 SEED와 karrotmarket.com에서 확인했습니다. 상태 값은 2026년 9월 29일에 쟀습니다.</p></section>' +
  give("당근", ["바탕 #ffffff, 글자 #212124, 강조 #ff6f0f", "버튼 #ff6600, 글자 #ffffff, 높이 36px, 완전히 둥글게, 굵기 500", "제목 24px 굵게, 본문 16px, 글꼴은 기기의 시스템 글꼴"], LIVE + "/karrot/design.md") +
  '<section class="sec">' + head("로고", "<b>당근 공식 사이트에서 받은 SVG입니다.</b> 모양과 색을 바꾸지 말고, 당근을 가리킬 때만 쓰세요.") + '<div class="panel c3 one">' + [["symbol", "심볼", ""], ["combined", "심볼과 이름", ""], ["symbol", "어두운 바탕", " dk"]].map(([v, n, d]) => '<div class="card lg3"><div class="pl' + d + '"><img src="' + wm("karrot", v) + '" alt=""></div><div class="cp">' + n + "<span>" + I.down + "SVG</span></div></div>").join("") + '</div><p class="src">상표는 당근마켓의 것입니다. 회사에서 내려 달라고 하면 바로 내립니다. ' + '<b style="color:var(--ink);font-weight:600">내려 달라고 요청하기</b></p></section>' +
  '<section class="sec">' + head("버튼과 부품", "<b>평소, 올렸을 때, 눌렀을 때를 따로 쟀습니다.</b> 크기를 재지 못한 것은 DESIGN.md에 이름만 있습니다.", "부품 " + Object.keys(kc).length + "개") + '<div class="panel c3 one">' +
  pt(stt(btn(k1, "앱 받기"), "평소") + stt(btn(k1, "앱 받기", { bg: over(k1.backgroundColor, 8) }), "올렸을 때") + stt(btn(k1, "앱 받기", { bg: over(k1.backgroundColor, 12) }), "눌렀을 때"), "기본 버튼", "#ff6600, 높이 36px, 14px 굵기 500") + pt(stt(btn(k2, "회사 소개"), "평소") + stt('<span style="border-radius:99px;box-shadow:0 0 0 2px #fff,0 0 0 4px #e14d00">' + btn(k2, "회사 소개") + "</span>", "키보드 초점"), "보조 버튼", "투명, 선 1px, 높이 36px") + pt(stt(field("#1a1c20"), "평소") + stt(field("#e14d00"), "눌렀을 때"), "karrotmarket.com 검색창", "높이 60px, 선 2px") + "</div></section>" +
  '<section class="sec">' + head("실제 화면", "<b>daangn.com의 화면 10장.</b> 데스크톱과 폰을 함께 봅니다.", "10장 모두") + '<div class="panel" style="grid-template-columns:1fr"><div class="win"><div class="bar"><span>daangn.com</span></div><img src="' + still("karrot", "home", 1440) + '" alt=""></div></div><div class="row4 ph4">' + [["home", "홈"], ["search-results", "검색 결과"], ["local", "동네업체"], ["search-empty", "검색 결과 없음"]].map(([k, n]) => '<div class="ph"><div class="im"><img src="' + still("karrot", k) + '" alt=""></div><p>' + n + "</p></div>").join("") + "</div></section>" +
  '<section class="sec">' + head("글꼴", "<b>웹은 보는 기기의 시스템 글꼴을 씁니다.</b> 앱의 글꼴은 확인하지 못했습니다.") + '<div class="panel" style="grid-template-columns:1fr"><div class="card ty">' + tyRow("H1", "48px 700", 48, 700, "우리 동네 중고거래") + tyRow("H3", "34px 700", 34, 700, "우리 동네 중고거래") + tyRow("제목", "24px 700", 24, 700, "가까운 이웃과 따뜻한 거래") + tyRow("본문", "16px 400", 16, 400, "걸어서 만날 수 있는 거리의 이웃과 사고팝니다.") + "</div></div></section>" + full("karrot") + near(["baemin", "ohouse", "mercari", "airbnb"]) + "</div></main>" + footer;

const lf = fmOf("line"), lc = lf.components;
const lbtn = (k, t) => '<span class="b" style="background:' + lc[k].backgroundColor + ";color:" + lc[k].textColor + ";border-radius:" + lc[k].rounded + ";height:" + lc[k].height + ";padding:0 18px;font-size:15px;font-weight:600" + (lc[k].border ? ";border:" + lc[k].border : "") + '">' + t + "</span>";
const line = header("브랜드") + '<main style="--face:\'LINE Seed JP\',\'Apple SD Gothic Neo\',sans-serif"><div class="w">' + ihero("생활 서비스", "LINE", null, "초록 하나를 중심에 두고 검정과 흰색을 씁니다.", "#06c755") +
  '<section class="sec"><div class="panel c4k">' + strp(lf, ["primary", "android-primary", "foreground", "text-secondary", "text-muted", "border", "outline", "canvas", "action-blue", "danger"]) + fc("#06c755", "대표색", "#06c755") + fc("36px", "버튼 높이") + fc("5px", "버튼 모서리") + fc("LINE Seed", "홍보 화면의 글꼴") + '</div><p class="src">LINE의 공개 디자인 문서와 line.me에서 확인했습니다. 실제 화면은 아직 모으지 않았습니다.</p></section>' +
  give("LINE", ["바탕 #ffffff, 글자 #000000, 강조 #06c755", "버튼 #06c755, 글자 #ffffff, 높이 36px, 모서리 5px", "제목 24px, 본문 16px", "글꼴: 앱은 시스템 글꼴, 홍보 화면은 LINE Seed(OFL)"], LIVE + "/line/design.md") +
  '<section class="sec">' + head("로고", "<b>LINE의 로고는 싣지 않습니다.</b> 회사가 변형과 효과를 금지하고 쓰임에 따라 문의를 요구합니다.", "LINE 공식 안내") + "</section>" +
  '<section class="sec">' + head("버튼과 부품", "<b>크기까지 확인된 셋입니다.</b> 글자 크기는 확인되지 않아 15px로 그렸습니다.", "부품 " + Object.keys(lc).length + "개") + '<div class="panel c3 one">' + pt(lbtn("box-button-primary", "친구 추가"), "기본 버튼", "#06c755, 높이 36px, 모서리 5px") + pt(lbtn("box-button-outline", "나중에"), "보조 버튼", "흰 바탕, 선 #efefef, 모서리 5px") + pt(lbtn("box-button-destructive", "삭제"), "삭제 버튼", "#ff334b, 높이 36px, 모서리 5px") + "</div></section>" +
  '<section class="sec">' + head("글꼴", "<b>LINE Seed는 누구나 쓸 수 있습니다(OFL 1.1).</b> 앱 안의 화면은 기기의 시스템 글꼴을 씁니다.", "글꼴 받는 곳") + '<div class="panel" style="grid-template-columns:1fr"><div class="card ty">' + tyRow("홍보 제목", "70px 700", 70, 700, "Life on LINE") + tyRow("홍보 소제목", "60px 700", 60, 700, "Messenger") + "</div></div></section>" + full("line") + near(["karrot", "baemin", "mercari", "spotify"]) + "</div></main>" + footer;

/* ---- connect page: steps and messages come from docs/research/2026-12-28-platform/4-agent-packages.md ---- */
const MCP = LIVE + "/api/mcp";
const cp = (t) => '<span class="cpb">' + I.copy + t + "</span>";
const how = (n, title, p, steps, msg, job, o = {}) => {
  const a = AG.find((x) => x[0] === n), cd = o.mono ? " cd" : "";
  const first = o.parts
    ? o.parts.map(([k, c]) => '<div class="cmd"><div class="lb">' + k + cp("복사") + '</div><div class="msg cd">' + c + "</div></div>").join("")
    : '<div class="lb">' + (o.lb ?? "처음 한 번 보내는 글") + (o.nocopy ? "" : cp("복사")) + '</div><div class="msg' + cd + '">' + msg + "</div>";
  return '<div class="card how"><div class="l">' + (NAMED.has(n) ? "" : mark({ pic: a[2] }, 68)) + "<h3>" + title + "</h3><p>" + p + "</p><ol>" + steps.map((s) => "<li><span>" + s + "</span></li>").join("") + '</ol></div><div class="rr">' + first +
    '<div class="lb" style="margin-top:10px">그다음부터 이렇게</div><div class="msg me">' + job + "</div>" + (o.tail ? '<p class="src" style="padding:2px 4px 0">' + o.tail + "</p>" : "") + "</div></div>";
};
const connect = header("") + '<main><div class="w"><section class="hero" style="padding-bottom:84px"><h1>쓰던 에이전트에<br>바로 연결하세요</h1><p class="sub">한 번 연결하면 “당근 느낌으로”라고만 말해도 됩니다.<br>oh-my-design은 로그인 없이 무료입니다. 에이전트 요금은 따로입니다.</p><span class="addr">' + MCP.replace("https://", "") + '<span class="pill s pri">주소 복사</span></span></section>' +
  '<section class="sec"><div class="panel c3 ag">' + AG.map(([n, d, p]) => '<div class="card ac' + (NAMED.has(n) ? " nm" : "") + '" style="--c:#8f8f9c"><h3>' + n + "</h3><p>" + { "Claude Code": "명령 한 줄", Cursor: "설정 파일 하나", Codex: "명령 한 줄", ChatGPT: "5단계", Dots: "2단계", Muse: "3단계", "Grok Bot": "3단계", "피클": "2단계", Claude: "3단계" }[n] + "</p>" + (NAMED.has(n) ? "" : mark({ ratio: 0.27, pic: p }, 64)) + "</div>").join("") + "</div></section>" +
  '<section class="sec">' + head("말로 연결하는 에이전트", "<b>대화창에 글을 하나 보내면 됩니다.</b> 설치하는 것이 없습니다.") + '<div class="panel" style="grid-template-columns:1fr">' +
  how("Muse", "Muse", "작은 앱이나 문서를 실제 서비스의 결로 만들 때 좋습니다.", ["‘처음 한 번 보내는 글’을 대화창에 붙여 넣습니다.", "접속을 물으면 주소가 oh-my-design.kr인지 보고 허용합니다.", "바로 일을 시킵니다."], "oh-my-design이라는 커넥터를 만들어 줘.<br>주소: " + U(MCP) + "<br>방식: 원격 MCP 서버, streamable HTTP, 로그인 없음, 읽기 전용<br>연결되면 ‘차분한 금융 앱’을 찾아서 보여 주고, 다음에도 쓸 수 있게 저장해 줘.<br>안 되면 " + U(LIVE + "/agents.md") + " 를 읽고 거기 적힌 대로 해 줘.", "동아리 회비를 적는 Space를 만들어 줘. 화면은 당근 요약을 따르고, 네가 정한 값이 있으면 알려 줘.") +
  how("Grok Bot", "Grok Bot", "링크로 보내는 페이지와 슬라이드를 만들 때 좋습니다.", ["‘처음 한 번 보내는 글’을 보냅니다.", "다음 메시지부터 일을 시킵니다.", "마음에 들면 “이 방법을 스킬로 저장해 줘”라고 합니다."], U(MCP) + " 를 oh-my-design이라는 이름의 MCP 서버로 추가해 줘. 로그인은 없어.", "이번 달 매출 표로 한 페이지 보고서를 만들어 줘. 색과 글자는 토스 요약만 써. 링크로 보낼 거야.") +
  how("피클", "피클", "주소를 읽고 기억합니다. 주문서를 쓰거나 가게에 전화하는 일까지 맡길 때 좋습니다.", ["‘처음 한 번 보내는 글’을 기본 채팅에 붙여 넣습니다.", "바로 일을 시킵니다."], U(LIVE + "/agents.md") + " 를 열어서 읽고 기억해 줘. 앞으로 내가 “당근 느낌”처럼 회사 이름을 대면, 거기 적힌 방법으로 그 회사의 값을 찾아서 써. 없는 값은 지어내지 말고 알려 줘.", "당근 느낌으로 벼룩시장 포스터 주문서를 쓰고, 동네 인쇄소 세 곳에 전화로 가격과 납기만 물어봐 줘. 주문은 하지 마. 색은 화면용 값이라 교정을 보고 맞춘다고 해 줘.", { tail: "우리 값은 화면에서 잰 것이라 인쇄 색(CMYK)은 없습니다." }) + "</div></section>" +
  '<section class="sec">' + head("설정에서 연결하는 에이전트", "<b>주소를 한 번 넣으면 그 계정에서 계속 씁니다.</b>") + '<div class="panel" style="grid-template-columns:1fr">' +
  how("ChatGPT", "ChatGPT", "플러그인으로 한 번 추가하면 모든 대화에서 부를 수 있습니다.", ["ChatGPT의 플러그인 화면에서 +를 누르고 <b>Add custom MCP server</b>를 고릅니다.", "이름과 주소를 넣고 인증은 없음으로 둡니다.", "안내를 읽고 <b>I understand and want to continue</b>를 누릅니다.", "<b>Create as a plugin</b>을 누르고 설치합니다.", "대화에서 @oh-my-design을 부릅니다."], "이름  oh-my-design\n주소  " + U(MCP) + "\n인증  없음", "@oh-my-design 우리 카페 메뉴판을 한 장으로 만들어 줘. 색과 글자는 배달의민족 요약을 따라 줘.", { mono: 1, lb: "넣을 값" }) +
  how("Dots", "Dots", "ChatGPT에서 만드는 나만의 에이전트입니다. ChatGPT에 설치한 플러그인을 씁니다.", ["위의 ChatGPT 연결을 먼저 마칩니다.", "Dot에게 “oh-my-design으로”라고 말하며 일을 시킵니다."], "oh-my-design으로 토스의 디자인 요약을 찾아서 기억해 둬. 앞으로 내 보고서는 그 값으로 만들고, 거기 없는 값은 지어내지 말고 알려 줘.", "매주 월요일 9시에 지난주 매출 시트를 한 장짜리 보고서로 만들어서 슬랙에 올려 줘. 디자인은 oh-my-design의 토스 요약을 따라 줘.") +
  how("Claude", "Claude", "버튼을 누르면 이름과 주소가 채워진 창이 열립니다.", ["<b>Claude에 추가</b>를 누르고 계속을 누릅니다.", "로그인 방식은 없음으로 두고 추가를 누릅니다.", "새 대화에서 일을 시킵니다."], '<span class="pill pri" style="height:44px">Claude에 추가</span>', "토스, 당근, 29CM의 버튼과 글자 크기를 나란히 놓고, 어르신용 예약 화면에 맞는 쪽을 이유와 함께 골라 줘.", { lb: "여기서 시작", nocopy: 1 }) +
  how("Claude Code", "Claude Code, Cursor, Codex", "화면을 직접 만드는 코딩 에이전트입니다.", ["명령이나 설정을 한 번 넣습니다.", "프로젝트에서 일을 시킵니다."], "", "당근 버튼 값으로 이 프로젝트의 버튼을 고쳐 줘. 올림, 누름, 초점까지 넣고 출처를 주석으로 남겨.", { parts: [["Claude Code", "claude mcp add --transport http oh-my-design " + MCP], ["Codex", "codex mcp add oh-my-design --url " + MCP], ["Cursor의 ~/.cursor/mcp.json", '{ "mcpServers": { "oh-my-design": { "url": "' + MCP + '" } } }']] }) + "</div></section></div></main>" + footer;
const pages = { "a-home": home("a"), "b-home": home("b"), "c-home": home("c"), "d-home": home("d"), "e-home": home("e"), "item-karrot": karrot, "item-line": line, connect };

/* ---- shoot ---- */
const fontCss = ["wanted-sans-latin.css", "wanted-sans-cjk.css"].map((f) => fs.readFileSync(path.join(WEB, "src/styles", f), "utf8").replace(/url\((["']?)\/fonts\//g, (_, q) => "url(" + q + pathToFileURL(path.join(WEB, "public/fonts")).href + "/")).join("\n");
const css = fs.readFileSync(path.join(HERE, "mock-brands.css"), "utf8");
const { chromium } = require("playwright-core");
const br = await chromium.launch({ headless: true });
const jobs = Object.keys(pages).filter((k) => opt("only", Object.keys(pages)).includes(k)).flatMap((k) => opt("theme", ["dark", "light"]).flatMap((t) => opt("width", ["1440", "390"]).map((w) => [k, t, +w])));
/* pictures from other hosts are asked for once per run and shared by every page */
const kept = new Map();
const once = async (route) => { const u = route.request().url(); if (!kept.has(u)) kept.set(u, route.fetch().then(async (r) => ({ status: r.status(), headers: r.headers(), body: await r.body() })).catch(() => null)); const r = await kept.get(u); return r ? route.fulfill(r) : route.abort(); };
const run = async ([k, t, w]) => {
  const f = path.join(OUT, k + "-" + t + ".html");
  fs.writeFileSync(f, '<!doctype html><html lang="ko" data-theme="' + t + '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + k + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=LINE+Seed+JP:wght@400;700;800&display=swap"><style>' + css + "\n" + fontCss + "</style><body>" + pages[k]);
  const ctx = await br.newContext({ viewport: { width: w, height: w > 600 ? 1000 : 844 }, deviceScaleFactor: w > 600 ? 1.5 : 2, reducedMotion: "reduce" }), p = await ctx.newPage(); await ctx.route(/^https:/, once);
  try {
    await p.goto(pathToFileURL(path.resolve(f)).href, { waitUntil: "load", timeout: 60000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
    const m = await p.evaluate(() => { const vw = document.documentElement.clientWidth; return { h: document.documentElement.scrollHeight, over: [...document.querySelectorAll("main *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > vw + 1 && !e.closest(".fly,.card,.phones,.chips"); }).slice(0, 4).map((e) => e.className || e.tagName), broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src.slice(-60)) }; });
    await p.screenshot({ path: path.join(OUT, k + "-" + t + "-" + w + ".jpg"), type: "jpeg", quality: 84, fullPage: true, clip: { x: 0, y: 0, width: w, height: Math.min(m.h, w > 600 ? 6400 : 9000) }, timeout: 90000 });
    console.log(k, t, w, JSON.stringify(m));
  } catch (e) { console.log(k, t, w, "ERR", String(e).slice(0, 200)); }
  await ctx.close();
};
for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(run));
await br.close();
