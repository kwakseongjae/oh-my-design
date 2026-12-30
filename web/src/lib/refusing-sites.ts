/**
 * The references whose own site refuses automated reading, for the item page and the brief. The list, and what it is made
 * of, is data/refusing-sites.json; the measuring tools ask the same file before they open a site. They also keep off the
 * sites under `removed`, whose references have left the catalogue and have no page to say it on.
 */
import record from "../data/refusing-sites.json" with { type: "json" };

const references: Readonly<Record<string, { sites: string[]; region?: boolean }>> = record.references;

/** The day the refusal was seen, or null. A site that serves other countries only refused a place and not a reader: nothing is said of it. */
export const refusalSeen = (id: string): string | null => (Object.hasOwn(references, id) && !references[id].region ? record.seen : null);

export interface ShutPlaces { places: readonly string[]; day: string }
const shut: Readonly<Record<string, string[]>> = record.shut.references;
/** Places a reference has values from that robots.txt closes, with the day that was seen; null for a site that refuses as a whole, which is said instead. */
export const shutPlaces = (id: string): ShutPlaces | null => (Object.hasOwn(shut, id) && !Object.hasOwn(references, id) ? { places: shut[id], day: record.shut.seen } : null);
