import { unstable_cache } from "next/cache";
import { getInstallCounts } from "./install-counts.server";
import { NO_COUNTS, type Popularity } from "./popularity";
import { getViewCounts } from "./view-counts.server";

/** A deployment reads the counts once; its key keeps the next one from getting this one's. */
const DEPLOYMENT = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? new Date().toISOString().slice(0, 10);

const read = unstable_cache(
  async (): Promise<Popularity> => {
    const [installs, views] = await Promise.all([getInstallCounts(), getViewCounts()]);
    return { installs, views };
  },
  ["omd-popularity-v1", DEPLOYMENT],
  { revalidate: false },
);

/**
 * The counts as they stood when the site was built, for pages that stay static: the 1,100 item pages use them only to
 * choose four neighbours, which is not worth rebuilding each of them every hour. The archive, which prints the numbers,
 * reads them hourly. Empty without credentials (local and CI builds).
 */
export async function getPopularity(): Promise<Popularity> {
  try {
    return await read();
  } catch {
    return NO_COUNTS;
  }
}
