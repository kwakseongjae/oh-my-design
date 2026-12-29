/**
 * Every logo and icon this site holds, one entry per company: the SVGs (data/brand-logos.json), the icons the companies'
 * own sites declare (data/brand-icons.json) and what each company says about showing its mark (data/brand-terms.json).
 * The logo page and the MCP tools (lib/mcp/logo.ts) both read this module, so a mark is described, and withheld, the
 * same way in both. Server only: it reads the registry. It opens no file while serving; sizes are in the data.
 */
import termsData from "@/data/brand-terms.json";
import { REGISTRY, REGISTRY_BY_ID } from "@/data/registry.generated";
import { guidelineOf, ICON_BY_ID, LOGO_BY_ID, LOGO_RECORDS, refusedBy, type LogoRecord } from "@/lib/brand-logos";
import { hasHangul } from "@/lib/mcp/search-data.mjs";
import { otherNames } from "@/lib/search-aliases";

export const LOGO_KINDS = ["symbol", "wordmark", "combined", "app_icon"] as const;
export const LOGO_FORMATS = ["svg", "png", "webp", "avif"] as const;
export type LogoKind = (typeof LOGO_KINDS)[number];
export type LogoFormat = (typeof LOGO_FORMATS)[number];

export const TERMS = {
  open: "open licence",
  own: "company's own, no licence found",
  "asks-permission": "company asks for permission first",
  "not-checked": "not checked",
} as const;

/** What is known about showing one file. `rule` sums the company's words up; `read` is the day someone looked. */
export interface LogoTerms {
  status: (typeof TERMS)[keyof typeof TERMS];
  rule?: string;
  rule_url?: string;
  read?: string;
}

export interface LogoFile {
  kind: LogoKind;
  /** Relative to public/, without a leading slash. */
  file: string;
  format: LogoFormat;
  /** Pixels; for an SVG the drawing's own units, so only the proportions matter. */
  width: number;
  height: number;
  /** White artwork the company published for dark grounds. */
  for_dark_background?: true;
  source: string;
  source_url?: string;
  /** As recorded, in words. Nothing is recorded for an icon beyond its terms. */
  licence?: string;
  licence_note?: string;
  attribution?: string;
  terms: LogoTerms;
}

export interface LogoEntry {
  id: string;
  name: string;
  /** Only where the registry records one in Hangul. */
  display_name_ko?: string;
  country: string;
  /** Absent for the companies whose logo is held but which the catalog does not cover: they have no item page either. */
  category?: string;
  files: LogoFile[];
  /** The drawn logo the collection shows first. */
  default_kind?: LogoKind;
  /** Set when the company's rule keeps its mark off this site; `files` is then empty. */
  withheld?: { reason: string; rule_url: string };
}

/** What the collection's licence codes mean, in words. */
const LICENCES: Record<string, string> = {
  "brand-asset-official": "The company's own brand asset. No open licence was found.",
  "proprietary-fair-use": "The company's own brand asset. No open licence was found.",
  PD: "Wikimedia Commons lists the drawing as public domain. It is still the company's trademark.",
  "CC-BY-SA-4.0": "CC BY-SA 4.0 on Wikimedia Commons: credit the author and share alike. It is still the company's trademark.",
};
const OPEN = new Set(["PD", "CC-BY-SA-4.0"]);

interface TermsRecord { id: string; status: "own" | "asks-permission" | "not-checked"; rule: string; url?: string; read: string }
export const TERMS_RECORDS = (termsData as unknown as { records: TermsRecord[] }).records;
const TERMS_BY_ID = new Map(TERMS_RECORDS.map((r) => [r.id, r]));

function companyTerms(id: string): LogoTerms | undefined {
  const known = TERMS_BY_ID.get(id);
  return known && { status: TERMS[known.status], rule: known.rule, ...(known.url ? { rule_url: known.url } : {}), read: known.read };
}

/** Collection ids that are not the registry's id for the same company: "ohou" is ohou.se, the reference "ohouse". */
const REFERENCE_OF: Record<string, string> = { ohou: "ohouse" };
const recordFor = (id: string) => LOGO_BY_ID.get(id) ?? LOGO_RECORDS.find((r) => REFERENCE_OF[r.id] === id);

function svgFiles(id: string, record: LogoRecord): LogoFile[] {
  const guideline = guidelineOf(record);
  return Object.entries(record.variants).filter(([, v]) => v.source && v.license).map(([kind, v]) => ({
    kind: kind as LogoKind, file: v.ref, format: "svg", width: v.width, height: v.height,
    ...(v.dark_bg ? { for_dark_background: true as const } : {}),
    source: v.source!, ...(v.source_url ? { source_url: v.source_url } : {}),
    licence: LICENCES[v.license!] ?? v.license!, ...(v.license_note ? { licence_note: v.license_note } : {}),
    ...(v.attribution ? { attribution: v.attribution } : {}),
    // A drawing can be free while the company's other files are not, so the terms belong to the file.
    terms: OPEN.has(v.license!) ? { status: TERMS.open, ...(v.license_url ? { rule_url: v.license_url } : {}) }
      : companyTerms(id) ?? { status: TERMS.own, ...(guideline ? { rule_url: guideline } : {}) },
  }));
}

function iconFile(id: string): LogoFile[] {
  const icon = ICON_BY_ID.get(id);
  return icon ? [{
    kind: "app_icon", file: icon.file, format: icon.file.split(".").pop() as LogoFormat, width: icon.width, height: icon.height,
    source: `The icon ${icon.page_url} declares`, source_url: icon.source_url,
    terms: companyTerms(id) ?? { status: TERMS["not-checked"] },
  }] : [];
}

function entryOf(id: string): LogoEntry {
  const reference = REGISTRY_BY_ID[id];
  const record = recordFor(id);
  const refused = refusedBy(id);
  return {
    id,
    // The nine without a reference carry their name and country on the logo record.
    name: reference?.name ?? record!.name, ...(reference && hasHangul(reference.displayName) ? { display_name_ko: reference.displayName } : {}),
    country: reference?.country ?? record!.country, ...(reference ? { category: reference.category } : {}),
    files: refused ? [] : [...(record ? svgFiles(id, record) : []), ...iconFile(id)],
    ...(record?.default_variant && !refused ? { default_kind: record.default_variant as LogoKind } : {}),
    ...(refused ? { withheld: { reason: reasonOf(refused, id), rule_url: guidelineOf(refused)! } } : {}),
  };
}

function reasonOf(refused: LogoRecord, id: string): string {
  const note = [refused, ...Object.values(refused.variants)].map((v) => v.license_note).find(Boolean)!;
  return refused.id === id ? note : `Governed by the rule of ${refused.name}, which owns it. ${note}`;
}

/** Every reference, held or not, and the companies the collection holds without one. */
const ENTRIES: readonly LogoEntry[] = [...REGISTRY.map((r) => r.id), ...LOGO_RECORDS.map((r) => r.id).filter((id) => !REGISTRY_BY_ID[id] && !REFERENCE_OF[id])].map(entryOf);
const ENTRY_BY_ID = new Map(ENTRIES.map((e) => [e.id, e]));

/** One entry per company with something to show or a reason not to: what the logo page lists. */
export const LOGO_INDEX: readonly LogoEntry[] = ENTRIES.filter((e) => e.files.length || e.withheld);
/** Any company the catalog or the collection knows; `files` is empty when none is held. */
export const logoEntry = (id: string): LogoEntry | undefined => ENTRY_BY_ID.get(id);

/* ─────────── by name ─────────── */

const key = (name: string) => name.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Search aliases that lead to a reference without being its name: a product, a parent group, a former name or an everyday
 * word. Good for finding a page, wrong for handing out a logo: "신한" is a group with a bank and a card company.
 */
export const NOT_ITS_NAME: Record<string, readonly string[]> = {
  alipay: ["앤트디자인", "ant design", "antd"], cathay: ["國泰", "캐세이"], claude: ["앤트로픽", "Anthropic"],
  devsisters: ["쿠키런"], digitalx: ["코빗", "Korbit"], "docomo-smtb-netbank": ["住信SBIネット銀行"], freee: ["フリー", "프리"],
  genie: ["지니"], gogolook: ["Whoscall", "후스콜"], hyperconnect: ["아자르", "Azar"], kakaot: ["카카오택시", "카카오모빌리티"],
  krafton: ["배틀그라운드", "배그"], lamborghini: ["람보"], lezhin: ["레진"], momoshop: ["momo", "모모"],
  openai: ["챗GPT", "ChatGPT", "챗지피티"], richart: ["台新"], riiid: ["산타"], shinhancard: ["신한"],
  wise: ["트랜스퍼와이즈", "TransferWise"], "x.ai": ["그록", "Grok"], xiaohongshu: ["레드", "redbook", "red"], zozotown: ["ZOZO", "조조"],
};

const isCjk = (text: string) => /[\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(text);

/**
 * `own`: what the company is called. In "Toss Securities (토스증권)" the brackets hold the same name in another script; in
 * "SPEEDA (Uzabase)" they hold another company, which is only `near`, like the aliases above.
 */
const KEYS = new Map(ENTRIES.map((e) => {
  const own = new Set([e.id]);
  const near = new Set(NOT_ITS_NAME[e.id]);
  for (const alias of otherNames(REGISTRY_BY_ID[e.id] ?? e)) if (!near.has(alias)) own.add(alias);
  for (const name of [e.name, REGISTRY_BY_ID[e.id]?.displayName ?? ""]) {
    const [outside, ...inside] = name.split(/[()（）]/);
    own.add(name).add(outside);
    for (const part of inside) (isCjk(part) === isCjk(outside) ? near : own).add(part);
  }
  const keys = (names: Set<string>) => new Set([...names].map(key).filter(Boolean));
  return [e.id, { own: keys(own), near: keys(near) }];
}));

/**
 * The companies called exactly that, in any language the registry or the search aliases record, ignoring case, spaces and
 * punctuation. A name that only begins alike is another company ("Toss" and "Toss Bank"), and a product or a parent is not
 * the company either, so those come back as `similar`.
 */
export function companiesNamed(name: string): { exact: LogoEntry[]; similar: LogoEntry[] } {
  const wanted = key(name);
  if (!wanted) return { exact: [], similar: [] };
  const exact = ENTRIES.filter((e) => KEYS.get(e.id)!.own.has(wanted));
  if (exact.length) return { exact, similar: [] };
  // Two characters say enough in Hangul, kana or Han; in Latin letters they do not.
  const least = /^[\p{Script=Latin}\p{N}]+$/u.test(wanted) ? 3 : 2;
  const alike = (known: string) => known.length >= least && wanted.length >= least && (known.startsWith(wanted) || wanted.startsWith(known));
  const near = ENTRIES.filter((e) => KEYS.get(e.id)!.near.has(wanted));
  return { exact, similar: [...new Set([...near, ...ENTRIES.filter((e) => [...KEYS.get(e.id)!.own].some(alike))])].slice(0, 5) };
}
