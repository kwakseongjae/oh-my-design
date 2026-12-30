/**
 * get_logo and search_logos: what this site holds of a company's mark, where it came from, what the company says about
 * showing it and how it asks for removal. Both read lib/logo-index.server.ts, the module the logo page reads. Nothing is
 * redrawn or guessed, and a company whose rule keeps its mark off this site gets no file here, only its rule.
 *
 * Two tools and not one wider get_logo, because one id has one fixed answer and a list needs another: folded together, an
 * agent sent an id with a filter and was refused (docs/agent-doors/E2E.md, "Logos").
 */
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { guidelineOf, ICON_BY_ID, LOGO_BY_ID, LOGO_REMOVAL_URL, refusedBy } from "@/lib/brand-logos";
import { companiesNamed, LOGO_INDEX, logoEntry, TERMS, type LogoEntry } from "@/lib/logo-index.server";
import { survivingReferenceId } from "@/lib/merged-references";
import { summaryFor } from "./catalog";
import { CatalogError, envelope, type ToolInput } from "./contracts";

const SITE = "https://oh-my-design.kr";
const REMOVAL = { how: "A company can ask for its mark to be removed or shown differently with this form.", url: LOGO_REMOVAL_URL };
const urlOf = (file: string) => `${SITE}/${file}`;

export function getLogo({ id: asked }: ToolInput<"get_logo">) {
  const id = survivingReferenceId(asked), entry = logoEntry(id);
  if (!entry) throw new CatalogError("unknown_reference", `Unknown id '${asked}'. Use search_logos with the company's name.`);
  const refused = refusedBy(id);
  const record = refused ?? LOGO_BY_ID.get(id);
  const icon = ICON_BY_ID.get(id);
  const guideline_url = (record && guidelineOf(record)) ?? entry.files.find((f) => f.terms.status !== TERMS.open)?.terms.rule_url;
  const logos = entry.files.filter((f) => f.kind !== "app_icon").map(({ kind, file, ...f }) => ({ variant: kind, url: urlOf(file), default: kind === entry.default_kind, ...f }));
  const app = entry.files.find((f) => f.kind === "app_icon");
  const absent = [...(logos.length ? [] : ["logos"]), ...(app ? [] : ["icon"]), ...(guideline_url ? [] : ["guideline_url"])];
  return envelope({
    reference: { id, name: entry.name, ...(REGISTRY_BY_ID[id] ? { urls: summaryFor(id).urls } : {}) },
    logos,
    ...(app && icon ? { icon: { url: urlOf(app.file), format: icon.format, width: icon.width, height: icon.height, source_url: icon.source_url, page_url: icon.page_url, captured: icon.captured, note: "The icon the company's own site declares. It is not the full logo.", terms: app.terms } } : {}),
    ...(guideline_url ? { guideline_url } : {}),
    ...(refused ? { withheld: "The company's guideline asks for its permission before its mark is shown, so no file is given here. Read guideline_url and ask the company." } : {}),
    ownership: `The mark belongs to ${refused && refused.id !== id ? "the company that owns " : ""}${entry.name}. It is here to identify the company; that gives you no permission to use it. Follow the company's guideline, and do not redraw, recolour or combine it.`,
    removal: REMOVAL,
  }, absent);
}

const naming = ({ id, name, display_name_ko }: LogoEntry) => ({ id, name, ...(display_name_ko ? { display_name_ko } : {}) });
const DEFAULT_LIMIT = 10;

const COUNTRIES_HELD = [...new Set(LOGO_INDEX.map((e) => e.country))].sort();
/** Agents write "Korea" as readily as "KR" (docs/agent-doors/E2E.md, "Logos"), so a country is known by its names too. */
const COUNTRY_CODES = new Map([
  ...["en", "ko", "ja"].flatMap((language) => {
    const names = new Intl.DisplayNames([language], { type: "region" });
    return COUNTRIES_HELD.map((code) => [names.of(code === "UK" ? "GB" : code)!.toLowerCase(), code] as const);
  }),
  ...COUNTRIES_HELD.map((code) => [code.toLowerCase(), code] as const),
  ["korea", "KR"], ["한국", "KR"], ["gb", "UK"], ["usa", "US"], ["hong kong", "HK"], ["홍콩", "HK"], ["香港", "HK"],
] as const);

/** A company with a drawn logo before one with only an icon, then by id: the same question always gets the same answer. */
const drawn = (entry: LogoEntry) => Number(entry.files.some((f) => f.kind !== "app_icon"));
const inOrder = (a: LogoEntry, b: LogoEntry) => drawn(b) - drawn(a) || a.id.localeCompare(b.id);

/**
 * With names: one outcome for every name asked, never a silent gap. Without: everyone the filters leave. `names` decides
 * alone when it is given, so a country or category beside it that does not fit the company loses nobody.
 */
export function searchLogos({ names, country, category, kind, format, limit = DEFAULT_LIMIT }: ToolInput<"search_logos">) {
  const wanted = (entry: LogoEntry) => entry.files.filter((f) => (!kind || f.kind === kind) && (!format || f.format === format));
  let found: LogoEntry[] = [];
  /** The names that led to a company: two of them can be one company, and an answer has to say which is which. */
  const asked = new Map<LogoEntry, string[]>();
  const not_found: object[] = [];
  if (names?.length) {
    for (const name of new Set(names)) {
      const { exact, similar } = companiesNamed(name);
      if (!exact.length) not_found.push({ asked: name, ...(similar.length ? { similar: similar.map(naming) } : {}) });
      for (const entry of exact) asked.set(entry, [...(asked.get(entry) ?? []), name]);
    }
    found = [...asked.keys()];
  } else {
    const unknown = country?.filter((c) => !COUNTRY_CODES.has(c.trim().toLowerCase()));
    if (unknown?.length) throw new CatalogError("unknown_country", `No logo is held for ${unknown.join(", ")}. Countries held: ${COUNTRIES_HELD.join(", ")}.`);
    const countries = country?.map((c) => COUNTRY_CODES.get(c.trim().toLowerCase()));
    found = LOGO_INDEX.filter((e) => (!countries?.length || countries.includes(e.country)) && (!category?.length || category.some((c) => c === e.category))).sort(inOrder);
  }
  const called = (entry: LogoEntry) => ({ ...(asked.has(entry) ? { asked: asked.get(entry)! } : {}), ...naming(entry) });
  const shown = found.filter((e) => wanted(e).length);
  const withheld = found.filter((e) => e.withheld);
  // Only a name asks for one company; a filter that leaves a company without a file has simply done its work.
  const no_file = found.filter((e) => asked.has(e) && !e.withheld && !wanted(e).length);
  return envelope({
    total: shown.length,
    companies: (names?.length ? shown : shown.slice(0, limit)).map((entry) => ({
      ...called(entry), country: entry.country, ...(entry.category ? { category: entry.category, page: `${SITE}/design-systems/${entry.id}` } : {}),
      files: wanted(entry).map(({ file, ...f }) => ({ url: urlOf(file), ...f })),
    })),
    ...(withheld.length ? { withheld: withheld.map((entry) => ({ ...called(entry), ...entry.withheld! })) } : {}),
    ...(no_file.length ? { no_file: no_file.map((entry) => ({ ...called(entry), ...(entry.files.length ? { held_instead: entry.files.map((f) => `${f.kind} ${f.format}`) } : {}) })) } : {}),
    ...(not_found.length ? { not_found } : {}),
    note: "An app_icon is the icon the company's own site declares, not its full logo. An SVG's width and height only give its proportions.",
    ownership: "Each mark belongs to its company. It is here to identify the company; that gives you no permission to use it. Read each file's terms, and do not redraw, recolour or combine a mark.",
    removal: REMOVAL,
  });
}
