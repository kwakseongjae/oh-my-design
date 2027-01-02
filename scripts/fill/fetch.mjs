/**
 * How the tools here ask for a file without a browser: through the shared reader, which asks for the robots.txt of an address first,
 * and of every address it is led to (web/scripts/lib/open-browser.mjs). Throws Refused. Services for programs are asked like any
 * other: npm's registry and jsDelivr let robots in, the app store shuts its search.
 */
import { beforeOpening, fetchUrl, Refused } from "../../web/scripts/lib/open-browser.mjs";
import { asking } from "./visits.mjs";

export { Refused };
export async function ask(url, { ms = 20000, ...options } = {}) {
  // The rules are read before the clock of the request itself starts.
  return asking(url, async (heed) => { const shut = await beforeOpening(url); if (shut) throw shut; const r = await fetchUrl(url, { ...options, signal: AbortSignal.timeout(ms) }); heed(r.url); return r; });
}
