/** How often each reference is taken (copied, downloaded, installed) and opened: the two numbers the archive sorts by. */
export interface Popularity {
  readonly installs: Readonly<Record<string, number>>;
  readonly views: Readonly<Record<string, number>>;
}
export const NO_COUNTS: Popularity = { installs: {}, views: {} };

/** Installs first, then views, as on the archive (owner, 2026-11-02). Without counts every pair is a tie. */
export const byPopularity = ({ installs, views }: Popularity) => (a: string, b: string) =>
  (installs[b] ?? 0) - (installs[a] ?? 0) || (views[b] ?? 0) - (views[a] ?? 0);
