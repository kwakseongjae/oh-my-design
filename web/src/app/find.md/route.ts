/**
 * GET /find.md?q=calm+blue+fintech — the catalogue's search for an agent that can only open an address. The same search
 * as the search_references tool, answered as a short Markdown list whose links are briefs.
 *
 * Outside /api/ on purpose: robots.txt keeps that path from fetchers that follow it. Same per-address limit as the MCP
 * endpoint; the CDN keeps an answer for an hour. This code does not log or count the query, or write it back into the
 * page. It is part of the address, though, so unlike a tool call's it can appear in the host's request logs.
 */
import { clientIp } from "@/lib/client-ip";
import { mcpRateLimit } from "@/lib/mcp/operations";
import { searchReferences } from "@/lib/mcp/catalog";

export const runtime = "nodejs";
/** The first search reads every reference, as in the MCP route. */
export const maxDuration = 60;

const MAX_QUERY = 200;
const LIMIT = 8;
const SITE = "https://oh-my-design.kr";
const HEADERS = { "Content-Type": "text/markdown; charset=utf-8", "X-Robots-Tag": "noindex" };
const CACHED = "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";

const markdown = (body: string, status = 200, headers: Record<string, string> = { "Cache-Control": CACHED }) =>
  new Response(`${body.trim()}\n`, { status, headers: { ...HEADERS, ...headers } });

const HOW = `Search with words in English, Korean, Japanese or Chinese: a company, a kind of product, a mood or a colour.

- ${SITE}/find.md?q=toss
- ${SITE}/find.md?q=calm+blue+fintech
- ${SITE}/find.md?q=따뜻한+커머스

Everything an agent can open here: ${SITE}/agents.md`;

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim().slice(0, MAX_QUERY) ?? "";
  if (!q) return markdown(`# Find a design reference\n\n${HOW}`);
  const rate = await mcpRateLimit(clientIp(request));
  if (!rate.ok) return markdown(`Too many requests from this address. Try again in ${rate.retryAfterSec} seconds.`, 429, { "Cache-Control": "no-store", "Retry-After": String(rate.retryAfterSec) });

  const { results } = searchReferences({ query: q, limit: LIMIT });
  if (!results.length) return markdown(`# No reference matches\n\nNothing in the catalogue matches these words. A company that is not listed is not here: do not make up its values.\n\n${HOW}`);
  const korean = /\p{Script=Hangul}/u.test(q);
  const items = results.map((r) => [
    `## ${r.name}${r.display_name_ko ? ` (${r.display_name_ko})` : ""}`,
    `${r.category}, ${r.country}, ${r.status === "verified_v2" ? `verified${r.verified_at ? ` ${r.verified_at}` : ""}` : "unverified"}`,
    `- Brief (start here): ${SITE}/${r.id}/brief.md${korean ? "?lang=ko" : ""}`,
    `- Full file: ${r.urls.raw}`,
  ].join("\n"));
  return markdown(`# ${results.length} design reference${results.length === 1 ? "" : "s"}\n\nVerified ones first, then the closest match. Open a brief, and use only the values it lists.\n\n${items.join("\n\n")}`);
}
