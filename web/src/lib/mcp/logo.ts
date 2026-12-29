/**
 * get_logo: what this site holds of a company's mark, where it came from and whose it is. Nothing is redrawn or guessed:
 * a file is the company's own SVG (data/brand-logos.json, each with its source) or the icon its own site declares
 * (data/brand-icons.json). A company whose guideline forbids showing its mark here gets no file, only its guideline.
 */
import { ICON_BY_ID, LOGO_BY_ID, refusedBy, type LogoRecord } from "@/lib/brand-logos";
import { summaryFor } from "./catalog";
import { envelope, type ToolInput } from "./contracts";

const SITE = "https://oh-my-design.kr";
const REMOVAL_URL = "https://github.com/kwakseongjae/oh-my-design/issues/new?template=brand-owner.yml";

/** What the collection's licence codes mean, in words. */
const LICENCES: Record<string, string> = {
  "brand-asset-official": "The company's own brand asset. No open licence was found.",
  "proprietary-fair-use": "The company's own brand asset. No open licence was found.",
  PD: "Wikimedia Commons lists the drawing as public domain. It is still the company's trademark.",
  "CC-BY-SA-4.0": "CC BY-SA 4.0 on Wikimedia Commons: credit the author and share alike. It is still the company's trademark.",
};

/** The recorded licence address when it is a page about using the mark, not the home page or the file itself. */
function guidelineOf(record: LogoRecord): string | undefined {
  return [record, ...Object.values(record.variants)].map((v) => v.license_url).find((url) => !!url && !/\.svg$|wikimedia\.org|creativecommons\.org/i.test(url) && /logo|brand|guideline|press-kit|mediakit|\/legal\//i.test(new URL(url).pathname));
}

export function getLogo({ id }: ToolInput<"get_logo">) {
  const reference = summaryFor(id);
  const refused = refusedBy(id);
  const record = refused ?? LOGO_BY_ID.get(id);
  const icon = refused ? undefined : ICON_BY_ID.get(id);
  const guideline_url = record ? guidelineOf(record) : undefined;
  const logos = refused || !record ? [] : Object.entries(record.variants).filter(([, v]) => v.source && v.license).map(([variant, v]) => ({
    variant, url: `${SITE}/${v.ref}`, format: "svg" as const, default: variant === record.default_variant,
    ...(v.dark_bg ? { for_dark_background: true } : {}),
    source: v.source!, ...(v.source_url ? { source_url: v.source_url } : {}),
    licence: LICENCES[v.license!] ?? v.license!, ...(v.license_note ? { licence_note: v.license_note } : {}),
    ...(v.attribution ? { attribution: v.attribution } : {}),
  }));
  const absent = [...(logos.length ? [] : ["logos"]), ...(icon ? [] : ["icon"]), ...(guideline_url ? [] : ["guideline_url"])];
  return envelope({
    reference: { id, name: reference.name, urls: reference.urls },
    logos,
    ...(icon ? { icon: { url: `${SITE}/${icon.file}`, format: icon.format, width: icon.width, height: icon.height, source_url: icon.source_url, page_url: icon.page_url, captured: icon.captured, note: "The icon the company's own site declares. It is not the full logo." } } : {}),
    ...(guideline_url ? { guideline_url } : {}),
    ...(refused ? { withheld: "The company's guideline asks for its permission before its mark is shown, so no file is given here. Read guideline_url and ask the company." } : {}),
    ownership: `The mark belongs to ${refused && refused.id !== id ? "the company that owns " : ""}${reference.name}. It is here to identify the company; that gives you no permission to use it. Follow the company's guideline, and do not redraw, recolour or combine it.`,
    removal: { how: "A company can ask for its mark to be removed or shown differently with this form.", url: REMOVAL_URL },
  }, absent);
}
