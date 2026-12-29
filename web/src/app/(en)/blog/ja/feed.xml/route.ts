import { buildFeed, FEED_HEADERS } from "@/lib/blog/feed";
import { getBlogLocales } from "@/lib/blog/posts";

/**
 * /blog/ja/feed.xml — Japanese feed. On the blog host: /ja/feed.xml. A 404 until a post has a
 * Japanese edition, like the index it belongs to.
 */
export function GET() {
  if (!getBlogLocales().includes("ja")) return new Response("Not found", { status: 404 });
  return new Response(buildFeed("ja"), { headers: FEED_HEADERS });
}
