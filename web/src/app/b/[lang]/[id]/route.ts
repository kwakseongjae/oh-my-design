/**
 * A reference's brief: at most 1,000 characters of Markdown, for an agent that can open an address or be handed a text
 * but does not speak MCP (lib/brief/brief.ts has the rules).
 *
 * Public URLs: /<id>/brief.md and /<id>/brief.md?lang=ko (rewritten here in next.config.ts). A static handler cannot
 * read the query, so each language is its own path and the rewrite picks it. Every reference is built ahead, like the
 * raw file at /r/<id>. Not in the sitemap, and noindex: the HTML page is the canonical one.
 */
import { REGISTRY } from "@/data/registry.generated";
import { briefOf, knownReference } from "@/lib/mcp/catalog";

const LANGS = ["en", "ko"] as const;
type Lang = (typeof LANGS)[number];

/** Only the paths built ahead answer: anything else is a 404 without touching the disk. */
export const dynamicParams = false;
export function generateStaticParams() {
  return LANGS.flatMap((lang) => REGISTRY.map(({ id }) => ({ lang, id })));
}

export async function GET(_request: Request, { params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!LANGS.includes(lang as Lang) || !knownReference(id)) return new Response("Not found", { status: 404 });
  return new Response(briefOf(id, { lang: lang as Lang }).text, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Content-Language": lang, "X-Robots-Tag": "noindex" },
  });
}
