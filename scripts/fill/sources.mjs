#!/usr/bin/env node
/**
 * Where a company itself publishes its design: guides, design systems, repositories, packages, files for agents, apps.
 * No model. It starts from a name and a home page only, and keeps a find only with the reason why it is the company's own.
 *
 *   node scripts/fill/sources.mjs <id>... | --all | --top <file with ids>   [--out <dir>] [--jobs 4]
 *
 * Some guides hang on no link (tossmini-docs.toss.im). One web search limited to the company's own sites finds them: put the
 * addresses it gives into <out>/<id>.search.json as { "own": [...], "about": [...] } and run again. "about" is what others wrote.
 *
 * Writes <out>/<id>.json and <out>/sources.md, the richest first. A DESIGN.md or a kit made by someone else is a "lead",
 * never a source. A site that refuses automated reading is not read (src/data/refusing-sites.json, open-browser.mjs).
 */
import { execFile } from "node:child_process";
import { promises as dns } from "node:dns";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { launchBrowser, refusal, refusing, siteOf } from "../../web/scripts/lib/open-browser.mjs";
import { shutOut } from "./robots.mjs";

const run = promisify(execFile), REFS = "web/references", UA = "design-source-finder/0.1 (automated)";
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args.splice(i, 2)[1]; };
const out = opt("--out", ".sources"), jobs = Number(opt("--jobs", 4)), top = opt("--top", null), all = args.includes("--all");
const ids = all ? readdirSync(REFS) : top ? readFileSync(top, "utf8").split(/\s+/).filter(Boolean) : args.filter((a) => !a.startsWith("--"));

/** The part of a host that a company registers; "" for what is no address. */
const site = (host) => { try { return host ? siteOf("https://" + host) : ""; } catch { return ""; } };
/** Sites everybody links to; none of them is a sister of anyone. */
const COMMON = /^(facebook|instagram|youtube|youtu|twitter|x|linkedin|tiktok|threads|pinterest|apple|google|goo|github|npmjs|medium|notion|naver|kakao|line|vimeo|discord|slack|telegram|whatsapp|wa|t|bit|gov|ftc|greenhouse|lever|ashbyhq|zendesk|intercom|typeform|onelink|app|page|adjust|appsflyer|branch|wikipedia|apache|w3|figma|vercel|cloudflare)\./;
const hostOf = (u) => { try { return u ? new URL(u).hostname : ""; } catch { return ""; } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** What a link, a repository or a package is about. The first that fits. */
const KINDS = [
  ["design-system", /design[-_ ]?(system|token|guide|language)|디자인 ?(시스템|가이드|토큰)|デザイン(システム|ガイド)|設計系統|设计(系统|体系)|styleguide|style-guide|storybook|human-interface|\b(tds|wds|seed-design|krds)\b|component[-_ ]?(library|kit)|\bui[-_]?(kit|components?|library)\b/i],
  ["brand-guide", /brand[-_ ]?(guide|identity|asset|center|resource|kit)|브랜드 ?(가이드|리소스|센터|자산)|ブランド(ガイド|アセット)|品牌(指南|資源|规范|識別)|logo[-_ ]?(guide|download|usage)|media[-_ ]?kit|press[-_ ]?kit|\bbi\b.{0,6}\bci\b|\bci\b.{0,6}\bbi\b|\/(brand|ci|bi|logo)s?\/?$/i],
  ["font", /서체|폰트|フォント|字體|字体|typeface|\bfonts?\b/i],
  ["icons", /\bicons?\b|아이콘/i],
  ["tokens", /\bdesign[-_ ]?tokens?\b|\b(css|colou?r|style|figma)[-_ ]?tokens?\b|(^|[\s/@-])tokens?($|\s*[-:(]).*\b(design|css|colou?r)|\btheme\b(?![=&])/i], // never an access token
  ["agent-file", /design\.md|llms(-full)?\.txt/i],
];
const kindOf = (text) => (/\b(access|auth\w*|api|personal|bearer|refresh|counting)[-_ ]tokens?\b|token-(lifecycle|issuance)|\/(sso|saml|oauth)\b/i.test(text) ? undefined : KINDS.find(([, re]) => re.test(text))?.[0]);

/** Services made to be asked by programs. Every other address is asked for its robots.txt first. */
const OPEN = /^https:\/\/(itunes\.apple\.com|registry\.npmjs\.org|(cdn|data)\.jsdelivr\.net|data\.jsdelivr\.com)\//;

async function get(url, { ms = 12000, head = false } = {}) {
  try {
    const shut = OPEN.test(url) ? null : await shutOut(url); if (shut) return { status: 0, url, type: "", text: "", refused: shut };
    const r = await fetch(url, { redirect: "follow", method: head ? "HEAD" : "GET", headers: { "user-agent": UA, accept: "*/*" }, signal: AbortSignal.timeout(ms) });
    const text = head ? "" : (await r.text()).slice(0, 400_000); return { status: r.status, url: r.url, type: r.headers.get("content-type") ?? "", text, refused: refusal({ status: r.status, title: /<title[^>]*>([^<]*)/i.exec(text)?.[1] ?? "", text: text.length < 3000 ? text : "" }) };
  } catch (e) { return { status: 0, url, type: "", text: "", error: e.name }; }
}
const json = async (url) => { const r = await get(url); try { return JSON.parse(r.text); } catch { return null; } };
let ghLast = 0;
/** GitHub through the signed-in command line; searches keep to 30 a minute. */
async function gh(path, search = false) {
  if (search) { const due = ghLast + 2100 - Date.now(); ghLast = Math.max(Date.now(), ghLast + 2100); if (due > 0) await wait(due); }
  try { return JSON.parse((await run("gh", ["api", path], { maxBuffer: 3e7 })).stdout); } catch { return null; }
}

/** The links of a page as a visitor gets it, after the scripts have run. */
async function linksOf(context, url) {
  const shut = await shutOut(url); if (shut) return { status: 0, url, links: [], refused: shut };
  const page = await context.newPage();
  try {
    const r = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 }); await page.waitForTimeout(1800);
    const moved = page.url() !== url && await shutOut(page.url()); if (moved) return { status: 0, url: page.url(), links: [], refused: moved };
    const seen = await page.evaluate(() => ({ title: document.title, text: (document.body?.innerText ?? "").slice(0, 2500), links: [...document.querySelectorAll("a[href]")].slice(0, 900).map((a) => [a.href, (a.innerText || a.getAttribute("aria-label") || a.title || "").trim().replace(/\s+/g, " ").slice(0, 80)]) }));
    return { status: r?.status() ?? 0, url: page.url(), ...seen, refused: refusal({ status: r?.status(), title: seen.title, text: seen.text.length < 400 ? seen.text : "" }) };
  } catch (e) { return { status: 0, url, links: [], error: String(e.message ?? e).slice(0, 90) }; } finally { await page.close(); }
}

/** An hour holds 5,000 questions to GitHub; near the end of them this waits for the next hour instead of finding nothing. */
async function room() { const c = (await gh("rate_limit"))?.resources?.core; if (c && c.remaining < 250) { console.log("GitHub: waiting until", new Date(c.reset * 1000).toLocaleTimeString()); await wait(c.reset * 1000 - Date.now() + 5000); } }

export async function find(context, id, { name, display_name_kr: local, homepage, country }) {
  const t0 = Date.now(), finds = new Map(), leads = [], notes = [], claims = new Map(), keep = (f) => { const k = f.url.replace(/[#?].*$/, "").replace(/\/$/, "").toLowerCase(); const old = finds.get(k); if (!old) finds.set(k, f); else if (!old.via.includes(f.via)) old.via += "; " + f.via; };
  const home = site(hostOf(homepage)), own = new Set([home]);
  const orgs = new Map(), linked = new Map(), market = { KR: "kr", JP: "jp", TW: "tw", HK: "hk", CN: "cn" }[country] ?? "us", store = [];
  for (const term of new Set([local, name].filter(Boolean))) for (const r of (await json("https://itunes.apple.com/search?entity=software&limit=25&country=" + market + "&term=" + encodeURIComponent(term)))?.results ?? []) if (!store.some((a) => a.bundleId === r.bundleId)) store.push(r);
  const file = join(out, id + ".search.json"), searched = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {}, called = (a) => [name, local].some((n) => n && a.trackName.toLowerCase().split(/[^\p{L}\p{N}]+/u)[0] === n.toLowerCase());
  if (refusing(homepage)) notes.push("the site refuses automated reading: not opened");
  else {
    let first = await linksOf(context, homepage); if (first.refused) notes.push("refused: " + first.refused); if (first.error) notes.push(first.error);
    // A front page that is shut says nothing about the company's other doors: where its app's seller lives, and what the search on its own sites found.
    if (first.refused) for (const u of new Set([...store.filter(called).map((a) => a.sellerUrl), "https://about." + home + "/", ...(searched.own ?? [])].filter((u) => /^https?:/.test(u ?? "")).map((u) => "https://" + hostOf(u) + "/"))) {
      if (refusing(u)) continue; const p = await linksOf(context, u); if (p.status !== 200 || p.refused) continue;
      // An app of the same name can be anybody's (ZigZag is a game, too): its seller counts when the page leads back to the company.
      const ours = site(hostOf(u)) === home || (searched.own ?? []).some((v) => site(hostOf(v)) === site(hostOf(u))) || p.links.some(([v]) => site(hostOf(v)) === home); if (!ours) continue; first = p; notes.push("read from " + hostOf(p.url)); break;
    }
    if (first.status && !first.refused) { own.add(site(hostOf(first.url)));
      // Sister sites (karrotmarket.com and daangn.com, kakaocorp.com and kakao.com): linked from the home page, and linking back to it.
      // An app of that very name leads to one too, by its seller's address.
      const word = home.split(".")[0], alike = (s) => { const w = s.split(".")[0]; return w.length > 3 && (word.includes(w) || w.includes(word)); };
      const pages = [first], far = {}; for (const a of store) { const s = site(hostOf(a.sellerUrl)); if (s && !own.has(s) && called(a)) far[s] = [a.sellerUrl]; }
      // The search was limited to the company's own sites, so each of them is one.
      const given = new Set((searched.own ?? []).map((u) => site(hostOf(u))).filter((s) => s && !own.has(s))); for (const s of given) far[s] ??= ["https://www." + s + "/"];
      for (const [u] of first.links) { const s = site(hostOf(u)); if (/^https?:/.test(u) && !own.has(s) && (alike(s) || !COMMON.test(s))) (far[s] ??= []).push(u); }
      for (const [s, urls] of Object.entries(far).sort((a, b) => alike(b[0]) - alike(a[0]) || b[1].length - a[1].length).slice(0, 5)) { const u = "https://" + hostOf(urls[0]) + "/"; if (refusing(u)) continue; let p = await linksOf(context, u); if (p.refused) p = await linksOf(context, "https://about." + s + "/"); if (given.has(s) || [...p.links, [p.url, ""]].some(([v]) => own.has(site(hostOf(v))))) { own.add(s); pages.push(p); } }
      // The pages of these sites where a company speaks of its design, its makers first.
      const RANK = [/design|디자인|デザイン/i, /developers?|개발자|開発者|開發/i, /brand|브랜드|ブランド|品牌|press|media-?kit/i, /tech|about|company|corp|회사|会社|公司|關於/i], rank = ([u, t]) => { const i = RANK.findIndex((re) => re.test(u.replace(/^https?:\/\//, "") + " " + t)); return i < 0 ? 9 : i; };
      const queue = pages.flatMap((p) => p.links).filter(([u]) => /^https?:/.test(u) && own.has(site(hostOf(u)))).map((l) => [l[0].replace(/#.*/, ""), l[1]]).filter((l) => rank(l) < 9).sort((a, b) => rank(a) - rank(b) || a[0].length - b[0].length), took = new Set(pages.map((p) => p.url)), per = {};
      for (const l of queue) { if (took.size > 11) break; const r = rank(l); if (took.has(l[0]) || (per[r] = (per[r] ?? 0) + 1) > 3) continue; took.add(l[0]); pages.push(await linksOf(context, l[0])); }
      for (const s of own) for (const h of ["developers", "developer"]) { const u = "https://" + h + "." + s + "/"; if (!pages.some((p) => hostOf(p.url) === h + "." + s) && (await dns.lookup(h + "." + s).then(() => true, () => false))) { const p = await linksOf(context, u); if (p.status === 200) pages.push(p); } }
      const words0 = [name, local, id].filter(Boolean).map((w) => w.toLowerCase()); for (const p of pages) for (const [u, t] of p.links ?? []) {
        const h = hostOf(u), s = site(h); if (!/^https?:/.test(u)) continue;
        for (const f of [u]) { const k = kindOf(f.replace(/^https?:\/\//, "")); if (k === "design-system" && !own.has(s) && !COMMON.test(s) && words0.some((w) => (p.title + " " + t).toLowerCase().includes(w))) leads.push({ kind: k, url: u, why: "linked from " + h }); } const g = /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9-]+)(?:\/|$)/.exec(u); if (g && !/^(features|about|login|sponsors|orgs|topics)$/i.test(g[1])) { linked.set(g[1].toLowerCase(), hostOf(p.url)); continue; }
        const k = kindOf(u.replace(/^https?:\/\/[^/]+/, "") + " " + t) ?? (/^(design|brand|storybook|ds|seed)\b/.test(h) ? "design-system" : undefined);
        if (k && own.has(s)) keep({ kind: k, url: u, title: t, via: "link on " + hostOf(p.url) });
      }
    }
    // Hosts and files by their usual names. A name nobody uses is asked for first, so that a site that answers everything is noticed.
    for (const s of own) {
      const any = await dns.lookup("zz-no-such-name." + s).then(() => true, () => false); if (any) notes.push(s + " answers every host name");
      if (!any) await Promise.all(["design", "designsystem", "design-system", "ds", "storybook", "ui", "brand", "style", "developers", "developer", "seed"].map(async (n) => {
        if (!(await dns.lookup(n + "." + s).then(() => true, () => false))) return; const r = await get("https://" + n + "." + s + "/"); if (r.status !== 200 || r.refused) return;
        const title = (/<title[^>]*>([^<]*)/i.exec(r.text)?.[1] ?? "").trim().slice(0, 90), k = /^(developers?|style|ui|ds|seed)$/.test(n) ? kindOf(title) : n === "brand" ? "brand-guide" : "design-system"; if (k) keep({ kind: k, url: r.url, title, via: "host " + n + "." + s });
      }));
      const root = "https://" + s, control = await get(root + "/zz-no-such-file.md"), open = control.status === 200;
      for (const f of ["/DESIGN.md", "/design.md", "/llms.txt"]) { const r = await get(root + f); if (r.status === 200 && !r.refused && !/text\/html/.test(r.type) && !/^\s*</.test(r.text) && !(open && r.text === control.text)) { keep({ kind: "agent-file", url: r.url, title: r.text.split("\n")[0].slice(0, 80), via: "file" }); break; } }
    }
  }
  await room();
  for (const u of searched.own ?? []) { const k = kindOf(u.replace(/^https?:\/\//, "")); if (k && own.has(site(hostOf(u))) && !/devtalk|forum|community|\/(news|blog)\//.test(u)) keep({ kind: k, url: u, title: "", via: "search limited to its own sites" }); }
  for (const u of searched.about ?? []) if (!own.has(site(hostOf(u)))) leads.push({ kind: "article", url: u, why: "search" });
  // GitHub: an organisation counts when GitHub has verified the company's domain for it, or when the company links to it and the
  // two carry the same name. Anybody can write a company's address in a profile, so that alone makes a lead.
  const words = [...new Set([...own].map((s) => s.split(".")[0]).concat(id.replace(/[^a-z0-9]/g, "")))].filter((w) => w.length > 2), seen = new Set();
  for (const login of [...linked.keys(), ...(await Promise.all(words.slice(0, 3).map((w) => gh("search/users?per_page=3&q=" + encodeURIComponent(w + " in:login type:org"), true)))).flatMap((r) => (r?.items ?? []).map((u) => u.login.toLowerCase()))]) {
    if (seen.has(login)) continue; seen.add(login); const o = await gh("users/" + login); if (!o) continue;
    const names = own.has(site(hostOf(/^https?:/.test(o.blog ?? "") ? o.blog : "https://" + (o.blog || "none.invalid")))), verified = names && (await gh("orgs/" + login))?.is_verified === true, alike = words.some((w) => login.includes(w) || w.includes(login));
    if (verified) orgs.set(login, "verified by GitHub for " + site(hostOf(o.blog))); else if (linked.has(login) && (alike || names)) orgs.set(login, "linked from " + linked.get(login)); else if (names && alike) claims.set(login, o);
  }
  // One that only says so itself is believed when its name is the site's own name and nobody better was found.
  if (!orgs.size) for (const [login, o] of claims) if (words.includes(login)) orgs.set(login, "same name, and its profile names " + o.blog);
  for (const login of claims.keys()) if (!orgs.has(login)) leads.push({ kind: "organisation", url: "https://github.com/" + login, why: "only its own profile names the company" });
  const scopes = new Set(words);
  for (const [org, why] of [...orgs].slice(0, 6)) {
    scopes.add(org); const repos = (await gh("users/" + org + "/repos?per_page=100&sort=pushed")) ?? [];
    for (const r of repos) { if (r.fork) continue; const k = kindOf([r.name, r.description, ...(r.topics ?? [])].join(" ")); if (!k) continue;
      keep({ kind: k, url: r.html_url, title: (r.description ?? r.name).slice(0, 90), via: "GitHub " + org + " (" + why + ")", stars: r.stargazers_count, pushed: r.pushed_at.slice(0, 10), archived: r.archived || undefined, licence: r.license?.spdx_id ?? "none named" });
      if (r.homepage && !/github\.com|npmjs/.test(r.homepage) && k !== "font") keep({ kind: k, url: /^https?:/.test(r.homepage) ? r.homepage : "https://" + r.homepage, title: r.name + ", its site", via: "home page of " + r.full_name }); }
  }
  // A design system often has a scope of its own (@seed-design): the repository's name leads to it.
  for (const f of finds.values()) if (/^https:\/\/github\.com\//.test(f.url) && /^(design-system|tokens)$/.test(f.kind)) scopes.add(f.url.split("/")[4].toLowerCase());
  // npm: a scope counts when its packages point to those organisations or to the company's site.
  for (const s of scopes) { const found = (await json("https://registry.npmjs.org/-/v1/search?size=100&text=" + encodeURIComponent("@" + s)))?.objects ?? [];
    // A scope has one owner, so one package that is the company's makes all of them its own.
    const ties = (p) => { const links = Object.values(p.links ?? {}).join(" ").toLowerCase(); return [...orgs.keys()].some((o) => links.includes("github.com/" + o + "/")) || [p.publisher, ...(p.maintainers ?? [])].some((m) => own.has(site((m?.email ?? "").split("@")[1] ?? ""))); }, mine = found.some(({ package: p }) => p.name.startsWith("@" + s + "/") && ties(p));
    for (const { package: p } of found) { if (!p.name.startsWith("@" + s + "/")) continue;
      const k = kindOf([p.name, p.description, ...(p.keywords ?? [])].join(" ")) ?? (/\b(css|styles?|vanilla|react|mobile)\b/.test(p.name) && /design|component|ui\b|디자인/i.test(p.description ?? "") ? "design-system" : undefined); if (!k) continue;
      const f = { kind: k, url: "https://www.npmjs.com/package/" + p.name, title: (p.description ?? p.name).slice(0, 90), via: "npm @" + s, version: p.version, pushed: (p.date ?? "").slice(0, 10), licence: p.license ?? "none named" }; if (mine) { keep(f); if (p.links?.homepage && !/github\.com|npmjs/.test(p.links.homepage)) keep({ kind: k, url: p.links.homepage, title: p.name + ", its site", via: "home page of " + p.name }); } else leads.push({ ...f, why: "nothing ties this scope to the company" }); } }
  // What a design system's site offers to programs: a list for agents, a Storybook index, token files. These need no model to read.
  for (const h of new Set([...finds.values()].filter((f) => f.kind === "design-system" && !/github\.com|npmjs\.com/.test(f.url)).map((f) => { const u = new URL(f.url), m = /^\/[^/]*(design|tds|storybook|system)[^/]*\//i.exec(u.pathname); return [u.origin, ...(m ? [u.origin + m[0].replace(/\/$/, "")] : [])]; }).flat())) {
    if (refusing(h)) continue; const control = await get(h + "/zz-no-such-file.txt");
    for (const f of ["/llms.txt", "/llms-full.txt", "/index.json", "/tokens.json", "/sitemap.xml"]) { const r = await get(h + f); if (r.status !== 200 || r.refused || /text\/html/.test(r.type) || /^\s*<!doctype/i.test(r.text) || (control.status === 200 && r.text === control.text)) continue; keep({ kind: f.includes("sitemap") ? "page-list" : "machine-readable", url: r.url, title: r.text.trim().split("\n")[0].slice(0, 80), via: "file on the design system's site", bytes: r.text.length }); }
  }
  // The company's apps, by the seller's own site. Pictures are for our own reading only.
  const apps = store.filter((r) => own.has(site(hostOf(r.sellerUrl)))).map((r) => ({ name: r.trackName, bundle: r.bundleId, seller: r.sellerName, updated: r.currentVersionReleaseDate?.slice(0, 10), ratings: r.userRatingCount, url: r.trackViewUrl?.split("?")[0], shots: r.screenshotUrls ?? [] }));
  const list = [...finds.values()], WEIGHT = { "machine-readable": 6, "design-system": 5, tokens: 5, "agent-file": 3, "brand-guide": 3, icons: 2, font: 2 };
  return { id, name, homepage, own: [...own], orgs: Object.fromEntries(orgs), score: Object.entries(WEIGHT).reduce((n, [k, w]) => n + (list.some((f) => f.kind === k) ? w : 0), 0), finds: list.sort((a, b) => (WEIGHT[b.kind] ?? 0) - (WEIGHT[a.kind] ?? 0) || (b.pushed ?? "").localeCompare(a.pushed ?? "")), apps: apps.sort((a, b) => b.ratings - a.ratings), leads: leads.slice(0, 20), notes, seconds: Math.round((Date.now() - t0) / 1000) };
}

if (import.meta.main ?? process.argv[1]?.endsWith("sources.mjs")) {
  mkdirSync(out, { recursive: true });
  const browser = await launchBrowser(), context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "ko-KR" }), queue = [...ids], done = [];
  await context.route(/\.(png|jpe?g|webp|gif|mp4|webm|woff2?|avif)(\?|$)/i, (r) => r.abort());
  await Promise.all(Array.from({ length: jobs }, async () => { for (let id; (id = queue.shift()); ) { try { const c = JSON.parse(readFileSync(join(REFS, id, "reference.json"), "utf8")).catalog, r = await find(context, id, c); done.push(r); writeFileSync(join(out, id + ".json"), JSON.stringify(r, null, 1)); console.log(id.padEnd(16), "score", r.score, "finds", r.finds.length, "orgs", Object.keys(r.orgs).join(",") || "-", "apps", r.apps.length, r.seconds + "s", r.notes.join(" · ")); } catch (e) { console.log(id, "failed", String(e).slice(0, 160)); } } }));
  await browser.close();
  done.sort((a, b) => b.score - a.score || b.finds.length - a.finds.length);
  writeFileSync(join(out, "sources.md"), "# What companies publish about their own design\n\n" + done.map((r) => "## " + r.name + " (" + r.id + "), score " + r.score + "\n" + [...r.finds.slice(0, 25).map((f) => "- " + f.kind + ": " + f.url + " — " + (f.title || "") + " [" + [f.via, f.pushed, f.licence, f.archived ? "archived" : ""].filter(Boolean).join(", ") + "]"), ...r.apps.slice(0, 3).map((a) => "- app: " + a.name + " (" + a.bundle + "), " + a.shots.length + " store pictures, updated " + a.updated), ...r.notes.map((n) => "- note: " + n)].join("\n")).join("\n\n") + "\n");
  process.exit(0);
}
