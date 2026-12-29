/**
 * The days on which a reference's values were read. A reference is read in parts, on different days, and
 * `verification_v2.checked` is only the last of them: printed alone it stands over values that were read months before.
 */
import { REFERENCE_QUALITY_BY_ID } from "@/data/reference-quality.generated";
import { REFERENCE_VERIFICATION_BY_ID } from "@/data/reference-verification.generated";

/** The first day and the last, as "2026-07-11"; the same one twice when there is only one. */
export interface ReadDays { from: string; to: string }

export function spanOf(days: readonly string[]): ReadDays | null {
  const known = days.filter((day) => /^\d{4}-\d\d-\d\d$/.test(day)).sort();
  return known.length ? { from: known[0], to: known.at(-1)! } : null;
}

/** Of every claim in a reference's file: for what counts them all. */
export const daysOf = (id: string): ReadDays | null => spanOf(Object.values(REFERENCE_VERIFICATION_BY_ID[id]?.claims ?? {}).map((c) => c.captured));

export const isoDays = ({ from, to }: ReadDays, between = " to ") => (from === to ? from : from + between + to);

/** The last day anything on the page of a reference was read, for crawlers; null when no value has a day of its own. */
export const lastRead = (id: string): string | null => daysOf(id)?.to ?? REFERENCE_QUALITY_BY_ID[id]?.tokensExtractedAt ?? null;
