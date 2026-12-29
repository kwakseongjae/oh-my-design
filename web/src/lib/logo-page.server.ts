/**
 * The collection of logos as its page shows it (/logos, /ko/logos): one row per company with a file, read from the same
 * index the agents' tools read (lib/logo-index.server.ts). The files a person can take are the drawn logos, whose source and
 * licence are on record; an icon a site declares is shown, not handed out.
 */
import type { PageLocale } from "@/components/kit/paths";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { textLang } from "@/app/(en)/design-systems/archive-rows.server";
import { brandCard } from "@/lib/brand-card.server";
import { ICON_BY_ID } from "@/lib/brand-logos";
import { rankedIds } from "@/lib/brand-list.server";
import { LOGO_INDEX, logoEntry, TERMS, type LogoFile } from "@/lib/logo-index.server";
import { logoPicture, shiftOf, type LogoPicture } from "@/lib/logo-picture.server";
import type { Popularity } from "@/lib/popularity";
import { SEARCH_ALIASES } from "@/lib/search-aliases";

/** What has to be said beside a company's files. */
export interface LogoNote {
  /** Where they were taken from. */
  from: string[];
  /** Drawings whose licence asks for their author's name. */
  credits: { author: string; licence: string; url: string }[];
  /** The company's rule for its logo; `asks`: it wants to be asked for permission before the logo is used. */
  rule?: { url: string; asks: boolean };
}
export interface LogoRow {
  id: string;
  name: string;
  nameLang?: string;
  /** Its page here, where it has one. */
  href?: string;
  country: string;
  picture: LogoPicture;
  files: { key: string; src: string; onDark: boolean; shift?: number }[];
  note: LogoNote;
  /** Other names the search knows it by. */
  terms: string[];
}

/** The company's site, not the server its icon is kept on. */
function placeOf(id: string, { kind, source_url, terms }: LogoFile, locale: PageLocale): string | null {
  const url = kind === "app_icon" ? ICON_BY_ID.get(id)!.page_url : source_url;
  if (!url) return null;
  const host = new URL(url).hostname.replace(/^www\./, "");
  return /wikimedia\.org$/.test(host) || terms.status === TERMS.open ? (locale === "ko" ? "위키미디어 공용" : "Wikimedia Commons") : host;
}

/** About these files of a company; null when nothing is held. */
export function logoNote(id: string, locale: PageLocale): LogoNote | null {
  const all = logoEntry(id)?.files ?? [];
  const drawn = all.filter((f) => f.kind !== "app_icon"), files = drawn.length ? drawn : all;
  if (!files.length) return null;
  const ruled = files.find((f) => f.terms.status !== TERMS.open && f.terms.rule_url)?.terms;
  return {
    from: [...new Set(files.flatMap((f) => placeOf(id, f, locale) ?? []))],
    credits: files.filter((f) => f.terms.status === TERMS.open && f.attribution && f.licence?.startsWith("CC")).map((f) => ({ author: f.attribution!, licence: f.licence!.split(" on ")[0], url: f.terms.rule_url ?? f.source_url! })),
    ...(ruled ? { rule: { url: ruled.rule_url!, asks: ruled.status === TERMS["asks-permission"] } } : {}),
  };
}

/** Every company with a picture to show, the most used first; those without a page here come last. */
export function logoRows(locale: PageLocale, popularity: Popularity): LogoRow[] {
  const held = new Set(LOGO_INDEX.filter((e) => e.files.length).map((e) => e.id));
  const order = [...rankedIds(locale, popularity).filter((id) => held.has(id)), ...[...held].filter((id) => !REGISTRY_BY_ID[id])];
  return order.map((id) => {
    const entry = logoEntry(id)!, reference = REGISTRY_BY_ID[id];
    const card = reference ? brandCard(id, locale) : null;
    const name = card?.name ?? entry.name, lang = card ? card.nameLang : textLang(name, entry.country);
    // The symbol with its name first; without one, the file the collection shows first.
    const rank = (f: LogoFile) => (f.kind === "combined" ? 0 : f.kind === entry.default_kind ? 1 : 2);
    const files = entry.files.filter((f) => f.kind !== "app_icon").sort((a, b) => rank(a) - rank(b));
    return {
      id, name, ...(lang && lang !== locale ? { nameLang: lang } : {}), ...(card ? { href: card.href } : {}),
      country: entry.country, picture: logoPicture(id)!,
      files: files.map((f) => ({ key: f.kind, src: "/" + f.file, onDark: Boolean(f.for_dark_background), ...(shiftOf(f.file) ? { shift: shiftOf(f.file) } : {}) })),
      note: logoNote(id, locale)!,
      terms: [...new Set([id, entry.name, reference?.displayName ?? "", ...(SEARCH_ALIASES[id] ?? [])])].filter((t) => t && t !== name),
    };
  });
}
