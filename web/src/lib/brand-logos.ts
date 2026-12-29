/**
 * The logo collection (data/brand-logos.json) and the one rule about which marks this site may show. Shared by the
 * archive (app/(en)/design-systems/archive-rows.server.ts) and the get_logo tool (lib/mcp/logo.ts), so a company whose
 * guideline forbids it is refused in both.
 */
import logoCollection from "@/data/brand-logos.json";
import iconCollection from "@/data/brand-icons.json";

export interface LogoVariant {
  ref: string;
  /** The drawing's own size, from its viewBox (scripts/logo-sizes.mjs). An SVG scales: it says the proportions. */
  width: number;
  height: number;
  source?: string;
  source_url?: string;
  license?: string;
  license_url?: string;
  license_note?: string;
  attribution?: string;
  dark_bg?: boolean;
}
export interface LogoRecord {
  id: string;
  name: string;
  country: string;
  risk_tier?: string;
  /** On the record itself only when no file is kept (`variants` is empty): the rule that is the reason. */
  license_url?: string;
  license_note?: string;
  default_variant?: string;
  variants: Record<string, LogoVariant>;
}

/** The form a company uses to have its mark removed or shown differently (.github/ISSUE_TEMPLATE/brand-owner.yml). */
export const LOGO_REMOVAL_URL = "https://github.com/kwakseongjae/oh-my-design/issues/new?template=brand-owner.yml";

/** The recorded licence address when it is a page about using the mark, not the home page or the file itself. */
export function guidelineOf(record: LogoRecord): string | undefined {
  return [record, ...Object.values(record.variants)].map((v) => v.license_url).find((url) => !!url && !/\.svg$|wikimedia\.org|creativecommons\.org/i.test(url) && /logo|brand|guideline|press-kit|mediakit|\/legal\//i.test(new URL(url).pathname));
}

export const LOGO_RECORDS = (logoCollection as unknown as { records: LogoRecord[] }).records;
export const LOGO_BY_ID = new Map(LOGO_RECORDS.map((r) => [r.id, r]));

/** One harvested icon (data/brand-icons.json); `file` is relative to public/. */
export interface IconRecord {
  id: string;
  file: string;
  source_url: string;
  page_url: string;
  host: string;
  declared: string;
  width: number;
  height: number;
  format: string;
  captured: string;
  source_width?: number;
  source_height?: number;
}
export const ICON_RECORDS = (iconCollection as unknown as { records: IconRecord[] }).records;
export const ICON_BY_ID = new Map(ICON_RECORDS.map((r) => [r.id, r]));

/**
 * Products with no record of their own whose logo is governed by a `risk_tier: "high"` company
 * record (product id → company id). kintone (owner, 2026-11-04): Cybozu's logo page
 * (cybozu.co.jp/logotypes/) puts kintone's logo under the same application-and-review rule
 * and offers a kintone-logo self-check before applying.
 */
const UNDER_HIGH_RISK: Record<string, string> = { kintone: "cybozu" };

/** The record of the company whose guideline forbids showing this reference's mark here, or null. */
export function refusedBy(id: string): LogoRecord | null {
  for (const record of [LOGO_BY_ID.get(id), LOGO_BY_ID.get(UNDER_HIGH_RISK[id])]) if (record?.risk_tier === "high") return record;
  return null;
}
