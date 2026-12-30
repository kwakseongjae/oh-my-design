import { unstable_cache } from "next/cache";
import { fetchInstallCounts } from "./install-counts.server";
import type { Popularity } from "./popularity";
import { fetchViewCounts } from "./view-counts.server";

/** A deployment reads the counts once; its key keeps the next one from getting this one's. */
const DEPLOYMENT = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? new Date().toISOString().slice(0, 10);

type Counts = Record<string, number>;
/** Only counts are kept. A failed read, or an empty one (no credentials), throws inside the cache; the caller has none. */
const kept = (key: string, read: () => Promise<Counts>) => {
  const cached = unstable_cache(async () => {
    const counts = await read();
    if (!Object.keys(counts).length) throw new Error(`${key}: nothing to keep`);
    return counts;
  }, [key, DEPLOYMENT], { revalidate: false });
  return () => cached().catch((): Counts => ({}));
};
const installsOf = kept("omd-popularity-installs-v1", fetchInstallCounts);
const viewsOf = kept("omd-popularity-views-v1", fetchViewCounts);

let once: Promise<Popularity> | undefined;

/**
 * The counts as they stood when the site was built, for pages that stay static: the 1,100 item pages use them only to
 * choose four neighbours, which is not worth rebuilding each of them every hour. The archive, which prints the numbers,
 * reads them hourly. Asked once per process, so a source that does not answer costs one timeout and not one per page.
 * Empty without credentials (local and CI builds).
 */
export function getPopularity(): Promise<Popularity> {
  return (once ??= Promise.all([installsOf(), viewsOf()]).then(([installs, views]) => ({ installs, views })));
}
