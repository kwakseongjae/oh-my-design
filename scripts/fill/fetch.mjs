/**
 * How the tools here ask for a file without a browser: through the shared reader, which asks for the robots.txt of an address first,
 * and of every address it is led to (web/scripts/lib/open-browser.mjs). Throws Refused. Services for programs are asked like any
 * other: npm's registry and jsDelivr let robots in, the app store shuts its search.
 */
import { beforeOpening, fetchUrl, refusal, Refused } from "../../web/scripts/lib/open-browser.mjs";
import { asking, refuse } from "./visits.mjs";

export { Refused };
export async function ask(url, { ms = 20000, ...options } = {}) {
  // The rules are read before the clock of the request itself starts.
  return asking(url, async (heed) => { const shut = await beforeOpening(url); if (shut) throw shut; const r = await fetchUrl(url, { ...options, signal: AbortSignal.timeout(ms) }); heed(r.url); const why = refusal({ status: r.status, headers: Object.fromEntries(r.headers) }); /* of this address alone: a store of files says 403 of one it does not have */ if (why) refuse([url, r.url], why); return r; });
}
