import mostUsed from "@/data/most-used.json";

/** How often each reference is taken (copied, downloaded, installed) and opened: the two numbers the archive sorts by. */
export interface Popularity {
  readonly installs: Readonly<Record<string, number>>;
  readonly views: Readonly<Record<string, number>>;
}
export const NO_COUNTS: Popularity = { installs: {}, views: {} };

const LAST_SEEN = new Map(mostUsed.ids.map((id, i) => [id, i]));
const lastSeen = (id: string) => LAST_SEEN.get(id) ?? mostUsed.ids.length;

/**
 * Installs first, then views, as on the archive (owner, 2026-11-02). When nothing can be counted (a preview without the
 * store, or the store is down) the first hundred stand as the live list showed them on the day in data/most-used.json:
 * the pages call them the most used, and an alphabet is not that. Only their order is kept, never a number.
 */
export const byPopularity = ({ installs, views }: Popularity) => (Object.keys(installs).length + Object.keys(views).length ? (a: string, b: string) =>
  (installs[b] ?? 0) - (installs[a] ?? 0) || (views[b] ?? 0) - (views[a] ?? 0) : (a: string, b: string) => lastSeen(a) - lastSeen(b));
