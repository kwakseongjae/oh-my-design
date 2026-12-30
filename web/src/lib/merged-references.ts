/**
 * Reference ids that were removed because another reference covers the same
 * organisation, each mapped to the reference that stayed. Every URL that ever
 * carried a removed id keeps resolving to the survivor: next.config.ts turns
 * this table into permanent redirects (item pages in every locale, the raw
 * /<id>/design.md twin and its /r/<id> handler, the old /design-systems/<id>.md
 * shape), and the legacy /builder table resolves `ref=<removed id>` through it.
 *
 * next.config.ts cannot import TS modules (it is loaded outside the tsconfig
 * path aliases, and Node's native TS resolver would need an explicit
 * extension), so it keeps a literal copy of this table; the test below holds
 * the two in agreement.
 *
 *   tokyo → tokyo-metropolitan  owner decision 2026-11-30: both described the
 *     Tokyo Metropolitan Government (www.metro.tokyo.lg.jp). The older
 *     tokyo-metropolitan (2026-11-03, more sources, spacing tokens) stayed; no
 *     shared token or control disagreed in value, so nothing was merged in.
 *   1111-jobbank → 1111  owner decision 2026-12-30: both described the job site
 *     www.1111.com.tw. 1111 (2026-11-12, 97 claims against 75) stayed; every
 *     value the two shared was the same, and what only the other had was folded
 *     in with the day it was read.
 *
 * Tested in __tests__/merged-reference-redirects.test.ts.
 */
export const MERGED_REFERENCES: Readonly<Record<string, string>> = {
  tokyo: "tokyo-metropolitan",
  "1111-jobbank": "1111",
};

/** The id a request for `id` should be served by: the survivor of a merge, or `id` itself. */
export function survivingReferenceId(id: string): string {
  return Object.hasOwn(MERGED_REFERENCES, id) ? MERGED_REFERENCES[id] : id;
}
