/**
 * How the tools here ask for a file without a browser. A company's address is asked through the shared reader, which asks for its
 * robots.txt first and again for every address it is led to (web/scripts/lib/open-browser.mjs); it throws Refused.
 */
import { beforeOpening, fetchUrl, Refused } from "../../web/scripts/lib/open-browser.mjs";

export { Refused };
/** Services that are made to be asked by programs: the app store's search, npm's registry, and the public copies of packages. */
const OPEN = /^https:\/\/(itunes\.apple\.com|registry\.npmjs\.org|(cdn|data)\.jsdelivr\.(net|com))\//;

export async function ask(url, { ms = 20000, ...options } = {}) {
  if (OPEN.test(url)) return fetch(url, { ...options, signal: AbortSignal.timeout(ms) });
  // The rules are read before the clock of the request itself starts.
  const shut = await beforeOpening(url); if (shut) throw shut;
  return fetchUrl(url, { ...options, signal: AbortSignal.timeout(ms) });
}
