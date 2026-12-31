#!/usr/bin/env node
/**
 * Read the token files a company publishes itself, and write every value with the place it stands in. No model, nothing
 * installed, nothing run: files are read as text through jsDelivr's public listing of npm packages and GitHub repositories.
 *
 *   node scripts/fill/official.mjs --from <sources.json of sources.mjs> --out <file>          the packages and repositories found there
 *   node scripts/fill/official.mjs npm:@seed-design/css gh:KRDS-uiux/krds-uiux --out <file>   these ones
 *
 * Reads: custom properties in CSS (per theme), design-token JSON (W3C "$value", Style Dictionary "value"), objects of values
 * written in JavaScript or TypeScript (parsed, never run), and SEED's own
 * component files ("rootage"), which hold size, colour and states of every component. A value keeps a pointer
 * "npm:@seed-design/css@3.7.1/vars.css#--seed-color-bg-brand-solid", so that a patch can point at it and never copy by hand.
 */
import { execFile } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dayOf } from "./day.mjs";
import { ask } from "./fetch.mjs";

const need = createRequire(new URL("../../web/package.json", import.meta.url)), postcss = need("postcss"), ts = need("typescript");
const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; }, from = opt("--from"), out = opt("--out");
const UA = { "user-agent": "design-source-finder/0.1 (automated)" };
/** Null for what is not there and for what refuses; a refusal is said on the way (open-browser.mjs). */
const text = async (u) => { try { const r = await ask(u, { headers: UA }); return r.ok ? await r.text() : null; } catch { return null; } };
const json = async (u) => { const t = await text(u); try { return t && JSON.parse(t.replace(/^\uFEFF/, "")); } catch { return null; } };

/** GitHub through the signed-in command line: without it an hour holds sixty questions, and then a repository looks as if it were not there. */
const gh = (path) => new Promise((done) => execFile("gh", ["api", path], { maxBuffer: 6e7 }, (e, o) => { try { done(e ? null : JSON.parse(o)); } catch { done(null); } }));

/** The files of a package or a repository, at one fixed version. */
export async function files(ref) {
  const [, kind, name, at] = /^(npm|gh):(@?[^@]+)(?:@(.+))?$/.exec(ref) ?? []; if (!kind) return null;
  let version = at; if (!version) version = kind === "npm" ? (await json("https://registry.npmjs.org/" + name.replace("/", "%2f")))?.["dist-tags"]?.latest : (await gh("repos/" + name + "/commits?per_page=1"))?.[0]?.sha;
  if (!version) return null;
  const list = kind === "npm" ? (await json("https://data.jsdelivr.com/v1/packages/npm/" + name + "@" + version + "?structure=flat"))?.files : (await gh("repos/" + name + "/git/trees/" + version + "?recursive=1"))?.tree?.filter((f) => f.type === "blob").map((f) => ({ name: "/" + f.path, size: f.size }));
  return list && { ref: kind + ":" + name + "@" + version.slice(0, 12), base: "https://cdn.jsdelivr.net/" + kind + "/" + name + "@" + version, list };
}

const WANT = /token|theme|vars?\b|variables|colou?rs?\b|palette|typograph|radius|spacing|shadow|elevation|foundation|semantic|primitive|(^|\/)(global|root|base|index|style|styles|all)[^/]*\.css$/i, NOT = /node_modules|\.(test|spec|stories|config)\.|\/(scripts|codemods?|migrations?)\/|\.min\.|\.map$|\/(test|tests|__tests__|stories|example|examples|demo|docs?|fixtures|locales?|i18n|\.github|\.storybook)\/|package(-lock)?\.json|tsconfig|eslint|\.d\.ts/i;
/** Which files are worth reading: token files first, small before large, one of each name. */
export const pick = (list, max = 40) => { const seen = new Set(); return list.filter((f) => /\.(css|json|[mc]?[jt]s)$/.test(f.name) && !NOT.test(f.name) && WANT.test(f.name) && f.size > 60 && f.size < 900_000).sort((a, b) => /[jt]s$/.test(a.name) - /[jt]s$/.test(b.name) || /token|vars|variable|theme/i.test(b.name) - /token|vars|variable|theme/i.test(a.name) || a.name.length - b.name.length).filter((f) => { const k = f.name.split("/").slice(-2).join("/").replace(/\.[a-z]+$/, "").replace(/^(cjs|esm|es|lib|dist|mjs|lib-\w+)\//, ""); return !seen.has(k) && seen.add(k); }).slice(0, max); };

export function readCss(css, at) {
  const rows = []; let root; try { root = postcss.parse(css); } catch { return rows; }
  root.walkDecls(/^--/, (d) => { const sel = d.parent.selector ?? "", media = d.parent.parent?.type === "atrule" ? d.parent.parent.params : ""; if (/^(from|to|\d)/.test(sel)) return; rows.push({ name: d.prop, value: d.value.trim(), theme: /dark/i.test(sel + media) ? "dark" : /light|:root|:host|^html|^\*|^body/i.test(sel) || !sel ? "" : sel.slice(0, 60), at: at + "#" + d.prop }); });
  return rows;
}
export function readTokens(data, at) {
  const rows = []; const walk = (n, path, type) => { if (!n || typeof n !== "object") return; const t = n.$type ?? n.type ?? type, v = n.$value ?? (typeof n.type === "string" || n.attributes || n.original || n.filePath ? n.value : undefined);
    if (v !== undefined && typeof v !== "function") { rows.push({ name: path.join("."), value: typeof v === "string" ? v : JSON.stringify(v), type: typeof t === "string" ? t : undefined, theme: /dark/i.test(path.join(".") + at) ? "dark" : "", at: at + "#" + path.join(".") }); return; }
    if (Array.isArray(n)) return; for (const [k, c] of Object.entries(n)) if (!k.startsWith("$")) walk(c, [...path, k], t); };
  walk(data, []); return rows;
}
const VALUE = /^(#[0-9a-f]{3,8}|(rgb|hsl|oklch|color-mix|var|cubic-bezier|linear-gradient)a?\(.*\)|-?[\d.]+(px|rem|em|ms|s|%)?)$/i, ABOUT = /colou?r|palette|space|spacing|radi|size|font|weight|line|letter|shadow|elevation|breakpoint|duration|easing|theme|token|foundation|typograph|text|semantic|primitive/i;
/** Values written as objects in code: const colors = { gray: { 100: "#f7f8f9" } }. Parsed as text; what is computed stays unread. */
export function readCode(code, at) {
  const rows = [], tree = ts.createSourceFile("a.ts", code, ts.ScriptTarget.Latest, false), key = (n) => (n && (ts.isIdentifier(n) || ts.isStringLiteral(n) || ts.isNumericLiteral(n)) ? n.text : null), bare = (n) => { while (n && (ts.isAsExpression(n) || ts.isParenthesizedExpression(n) || ts.isSatisfiesExpression?.(n) || (ts.isCallExpression(n) && n.arguments.length === 1 && /freeze/.test(n.expression.getText?.(tree) ?? "")))) n = n.expression && !ts.isCallExpression(n) ? n.expression : n.arguments[0]; return n; };
  const take = (n, path) => { n = bare(n); if (!n) return; if (ts.isObjectLiteralExpression(n)) { for (const p of n.properties) if (ts.isPropertyAssignment(p)) { const k = key(p.name); if (k !== null) take(p.initializer, [...path, k]); } return; }
    const v = ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text : ts.isNumericLiteral(n) ? n.text : null; if (v !== null && VALUE.test(v.trim()) && ABOUT.test(path.join(".") + at)) rows.push({ name: path.join("."), value: v.trim(), theme: /dark/i.test(path.join(".") + at) ? "dark" : "", at: at + "#" + path.join(".") }); };
  const walk = (n) => { if (ts.isVariableDeclaration(n) && n.initializer) { const k = key(n.name), i = bare(n.initializer); if (k && (ts.isObjectLiteralExpression(i) || (ts.isStringLiteral(i) && ABOUT.test(k)))) { take(i, [k]); return; } } if (ts.isExportAssignment?.(n)) take(n.expression, ["default"]); ts.forEachChild(n, walk); }; walk(tree); return rows;
}
/** SEED ("rootage"): per component a list of { variants, definitions: [{ states, slots: { root: { color } } }] }, and token collections. */
export function readRootage(data, at) {
  if (data?.kind === "ComponentSpec") { const parts = [], say = (v) => (typeof v !== "object" || v === null ? v : v.value !== undefined && typeof v.value !== "object" ? String(v.value) + (v.unit ?? "") : v.value && "value" in v.value ? String(v.value.value) + (v.value.unit ?? "") : JSON.stringify(v.value ?? v));
    (data.data.definitions ?? []).forEach((d, i) => (d.definitions ?? []).forEach((s, j) => { for (const [slot, props] of Object.entries(s.slots ?? {})) for (const [prop, v] of Object.entries(props)) parts.push({ component: data.metadata.id, variant: Object.entries(d.variants ?? {}).map(([k, x]) => k + "=" + x).join(" "), state: (s.states ?? []).join("+") || "enabled", slot, prop, value: say(v), at: at + "#/data/definitions/" + i + "/definitions/" + j + "/slots/" + slot + "/" + prop }); })); return { parts }; }
  if (data?.kind === "Tokens" || data?.kind === "TokenCollections") { const rows = []; for (const [name, t] of Object.entries(data.data?.tokens ?? {})) for (const [mode, v] of Object.entries(t.values ?? {})) rows.push({ name, value: typeof v === "object" && v ? (typeof v.value === "object" && v.value ? (v.value.value ?? "") + (v.value.unit ?? "") : String(v.value ?? "")) : String(v), theme: /dark/.test(mode) ? "dark" : "", at: at + "#" + name }); return { rows }; }
  return null;
}
/**
 * Follow var(--a), {a.b} and $a.b to the value at the end. A name means what its own file says in the same theme; where that file
 * is silent, what the others say, if they all say the same; and only then what stands without a theme, in the same order. What
 * leads nowhere, in a circle, or to files that differ stays as it is written.
 */
export function resolve(rows, parts = []) {
  const fileOf = (r) => String(r.at ?? "").split("#")[0], key = (...of) => of.join("\n"), own = new Map(), all = new Map(), POINTS = /var\((--[\w-]+)(?:\s*,[^()]*)?\)|\{([\w.\- ]+)\}|^(\$[\w.-]+)$/g, open = (v) => new RegExp(POINTS.source).test(v);
  for (const r of rows) { const theme = r.theme ?? "", mine = key(fileOf(r), theme, r.name), everyone = key(theme, r.name); for (const [map, k] of [[own, mine], [all, everyone]]) map.set(k, [...(map.get(k) ?? []), r]); }
  /** What a name stands for, seen from a file and a theme; null when nothing settles it, or two things do. */
  const find = (name, file, theme, on) => {
    for (const t of new Set([theme, ""])) {
      const here = own.get(key(file, t, name)), said = [...new Set((here ?? all.get(key(t, name)) ?? []).filter((r) => !on.includes(r)).map((r) => endOf(r, theme, on)))]; if (said.length) return said.length === 1 ? said[0] : null;
    }
    return null;
  };
  const follow = (value, file, theme, on) => String(value).replace(POINTS, (as, a, b, c) => { const v = on.length > 12 ? null : find(a ?? b ?? c, file, theme, on); return v === null || open(v) ? as : v; });
  /** Names in a row are looked up from its own file, and in the theme the way down began in, also where the row itself has none. */
  const endOf = (r, theme, on) => follow(r.value, fileOf(r), theme, [...on, r]);
  const said = (r, v) => { const { end: _, ...bare } = r; return v === String(r.value) ? bare : { ...bare, end: v }; };
  return { rows: rows.map((r) => said(r, endOf(r, r.theme ?? "", []))), parts: parts.map((p) => said(p, follow(p.value, fileOf(p), "", []))) };
}

export async function read(ref) {
  if (ref.startsWith("rootage:")) { const base = ref.slice(8), index = await json(base + "/index.json"), at = "rootage:" + base.replace(/^https?:\/\//, "") + "@" + (index?.version ?? "?"), rows = [], parts = [];
    for (const { path } of index?.resources ?? []) { const got = readRootage(await json(base + path), at + path); if (got?.rows) rows.push(...got.rows); if (got?.parts) parts.push(...got.parts); } return { ref: at, files: index?.resources?.length ?? 0, rows, parts }; }
  const f = await files(ref); if (!f) return { ref, files: 0, rows: [], parts: [], note: "no such package, or no list of its files" };
  const rows = []; let n = 0; for (const p of pick(f.list)) { const t = await text(f.base + encodeURI(p.name)); if (!t) continue; const at = f.ref + p.name, got = p.name.endsWith(".css") ? readCss(t, at) : /[jt]s$/.test(p.name) ? readCode(t, at) : (() => { try { return readTokens(JSON.parse(t.replace(/^\uFEFF/, "")), at); } catch { return []; } })(); if (got.length) n++; rows.push(...got); }
  return { ref: f.ref, files: n, rows, parts: [] };
}

if (process.argv[1]?.endsWith("official.mjs")) {
  const refs = [...args]; if (from) for (const f of JSON.parse(readFileSync(from, "utf8")).finds) if (f.kind === "machine-readable") { const o = new URL(f.url).origin; if ((await json(o + "/rootage/index.json"))?.resources) refs.push("rootage:" + o + "/rootage"); }
  if (from) for (const f of JSON.parse(readFileSync(from, "utf8")).finds) { if (f.archived || !/^(design-system|tokens)$/.test(f.kind) || (f.pushed && Date.now() - Date.parse(f.pushed) > 2.5 * 365 * 864e5) /* untouched for years: an older product */) continue; const g = /^https:\/\/github\.com\/([^/]+\/[^/#?]+)$/.exec(f.url), n = /npmjs\.com\/package\/(.+)$/.exec(f.url); if (n && /css|token|theme|style|foundation|color|core|system|ui(-kit)?$|react$/i.test(n[1])) refs.push("npm:" + n[1]); if (g) refs.push("gh:" + g[1]); }
  const got = []; for (const r of [...new Set(refs)].slice(0, 14)) { const x = { ...(await read(r)), read: dayOf(Date.now()) }; Object.assign(x, resolve(x.rows, x.parts)); got.push(x); console.log(x.ref.padEnd(64), "files", x.files, "values", x.rows.length, "still pointing", x.rows.filter((v) => /var\(|^\{|^\$/.test(v.end ?? v.value)).length, "component values", x.parts.length, "components", new Set(x.parts.map((p) => p.component)).size, x.note ?? ""); }
  if (out) writeFileSync(out, JSON.stringify(got, null, 1));
}
