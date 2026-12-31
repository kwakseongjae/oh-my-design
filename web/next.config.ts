import type { NextConfig } from "next";
import MERGED_REFERENCES from "./src/data/merged-references.json";

// Mirrors src/lib/site.ts. next.config is loaded outside the tsconfig path
// aliases, so it cannot import that module; __tests__/blog-redirects.test.ts
// asserts the two stay in agreement.
const BLOG_ORIGIN = "https://blog.oh-my-design.kr";
const BLOG_ON_SUBDOMAIN = process.env.NEXT_PUBLIC_BLOG_SUBDOMAIN === "1";

// Docs locales, mirrored from src/lib/docs/locales.ts (DOC_LOCALES) for the same
// reason; __tests__/docs-redirects.test.ts asserts they agree.
const DOCS_LOCALE_PATTERN = "en|ko|ja|zh-cn|zh-tw";

const nextConfig: NextConfig = {
  trailingSlash: false,
  outputFileTracingIncludes: {
    // brand-parts: which part opens a brand's page, for its brief.
    "/api/mcp": ["./references/*/DESIGN.md", "./references/*/reference.json", "./src/data/brand-parts/*.json"],
    // Searches the same files at request time.
    "/find.md": ["./references/*/DESIGN.md", "./references/*/reference.json", "./src/data/brand-parts/*.json"],
    "/api/newyear": ["./src/data/newyear/*.jpg"],
    // Draws a brand's share card at request time: its file, its logo and the card's typeface.
    "/og/brand": ["./references/*/DESIGN.md", "./references/*/reference.json", "./public/brand-svg/**/*", "./public/logos/icons/*", "./assets/og/*.ttf"],
  },
  // The Agent Skill is a static copy of skills-for-agents/ (the site build cannot
  // read above web/); src/app/agents.md/doors.test.ts keeps the two equal.
  async headers() {
    return [{
      source: "/skills/:name/SKILL.md",
      headers: [
        { key: "Content-Type", value: "text/markdown; charset=utf-8" },
        { key: "X-Robots-Tag", value: "noindex" },
      ],
    }];
  },
  // Two root layouts — app/(en) renders <html lang="en">, app/(ko) renders
  // <html lang="ko"> — so an unmatched URL has no single layout to build a 404
  // from. global-not-found.tsx is the documented answer for that case.
  experimental: {
    globalNotFound: true,
    // When to upgrade is the owner's decision: no reminders, and no block in AGENTS.md telling agents to follow them.
    agentUpgrade: false,
  },
  // Hide the dev-only on-screen route indicator (the floating "N" badge in
  // bottom-left). Errors still surface normally; this only removes the
  // routing-status pill so it doesn't sit on top of our bottom-right
  // landing-toggle while comparing v1 ↔ v2.
  devIndicators: false,
  // Raw DESIGN.md twins — /<id>/design.md serves clean markdown for agents/LLMs
  // (mirrors vercel.com/design.md). App Router can't express the `design.md`
  // file as a route under a dynamic [id] cleanly, so the handler lives at
  // /r/[id] and this rewrite provides the pretty URL. A plain array defaults to
  // afterFiles, which runs after static files but before dynamic page routes,
  // so `/<id>/design.md` never falls through to a page. `:id` is one segment, so
  // dotted ids still resolve: /linear.app/design.md → /r/linear.app. The literal
  // `/design.md` suffix means top-level static routes (/docs, /faq, …) are never
  // shadowed (an unknown id 404s in the handler).
  async rewrites() {
    return [
      { source: "/:id/design.md", destination: "/r/:id" },
      // The brief is built ahead per language; a static handler cannot read ?lang, so the rewrite does.
      { source: "/:id/brief.md", has: [{ type: "query", key: "lang", value: "ko" }], destination: "/b/ko/:id" },
      { source: "/:id/brief.md", destination: "/b/en/:id" },
    ];
  },
  // Permanent redirect from the previous .md shape so already-published links
  // (llms.txt, npm launch copy, agent caches) keep resolving. Redirects run
  // before rewrites: /design-systems/foo.md → 301 → /foo/design.md → /r/foo.
  async redirects() {
    return [
      // A merged reference's old .md shape goes straight to the survivor's raw
      // twin. It must sit above the generic rule below, which would otherwise
      // send it to /<removed id>/design.md and add a second hop.
      ...Object.entries(MERGED_REFERENCES).map(([removed, kept]) => ({
        source: `/design-systems/${removed}.md`,
        destination: `/${kept}/design.md`,
        permanent: true,
      })),
      {
        source: "/design-systems/:id.md",
        destination: "/:id/design.md",
        permanent: true,
      },
      // Curation quiz + result pages removed (2026-06-23) — the share/viral
      // hypothesis was falsified (0 shares/28d). 301 the indexed URLs to the
      // directory so no link equity is lost. (Both pointed at /builder until
      // the builder was removed on 2026-10-13; they go straight to the catalog
      // now rather than chaining through the /builder redirect.)
      { source: "/curation", destination: "/design-systems", permanent: true },
      // Screens taken down on 2026-12-31, of services that shut robots out. Not for good: they may come back another way.
      ...["", "/ko"].map((locale) => ({
        source: `${locale}/screens/:id(karrot|kyobobook|megabox|musinsa|myrealtrip|inflearn|jobplanet|oliveyoung|wanted|yanolja)`,
        destination: `${locale}/screens`,
        permanent: false,
      })),
      { source: "/result/:typeCode", destination: "/design-systems", permanent: true },
      // Site pruning (2026-10-01, docs/REDESIGN_DECISIONS_2026-10-01.md R4).
      // Deleted pages that still drew human traffic over the prior 30 days
      // go to the closest surviving surface. /playground (404 in prod) and
      // /qa-references (noindex) had none and are left to 404.
      { source: "/font-playground", destination: "/design-systems", permanent: true },
      { source: "/presets", destination: "/docs/en/skills", permanent: true },
      // Pointed at /docs/en/showcase until that page was removed (round 11, below);
      // it goes straight to the docs overview now rather than chaining two hops.
      { source: "/benchmarks", destination: "/docs/en", permanent: true },
      // Merged pages (same decision). Each old URL lands on the content it
      // used to hold: collection slugs become the directory filter, version
      // and comparison pages become anchors on their single page.
      { source: "/collections", destination: "/design-systems", permanent: true },
      { source: "/collections/:slug", destination: "/design-systems?collection=:slug", permanent: true },
      { source: "/changelog/:version", destination: "/changelog#v:version", permanent: true },
      { source: "/alternatives/:slug", destination: "/alternatives#:slug", permanent: true },
      { source: "/cli", destination: "/docs/en", permanent: true },
      // Merged references (owner decision 2026-11-30, tokyo → tokyo-metropolitan;
      // table and reasons in src/lib/merged-references.ts). Every URL that carried
      // the removed id lands on the surviving reference in one hop: the item page
      // in each locale (/ja/design-systems arrives later; the rule is harmless
      // before it), and the raw twin. Redirects run before the /:id/design.md
      // rewrite above, so /<removed>/design.md never reaches /r/<removed>.
      ...Object.entries(MERGED_REFERENCES).flatMap(([removed, kept]) =>
        ["", "/ko", "/ja"]
          .map((locale) => ({
            source: `${locale}/design-systems/${removed}`,
            destination: `${locale}/design-systems/${kept}`,
            permanent: true,
          }))
          .concat(
            { source: `/${removed}/design.md`, destination: `/${kept}/design.md`, permanent: true },
            { source: `/${removed}/brief.md`, destination: `/${kept}/brief.md`, permanent: true },
            { source: `/r/${removed}`, destination: `/r/${kept}`, permanent: true },
            ...["en", "ko"].map((lang) => ({ source: `/b/${lang}/${removed}`, destination: `/b/${lang}/${kept}`, permanent: true })),
          ),
      ),
      // The first MCP connector's docs page (listed in the Connectors Directory
      // submission). It pointed at the docs while there was no connector to
      // describe; since 2026-12-28 the connect page says how to add the new one.
      { source: "/docs/connector", destination: "/connect", permanent: true },
      // Docs pages removed in round 11 (2026-10-20, owner review item 28), in all
      // five locales: the showcase case study goes to the overview; troubleshooting
      // to getting started, whose quick start runs `doctor`; "docs for AI" to the
      // raw-file section that replaced it. Table: DELETED_DOCS_PAGES in
      // src/lib/docs/locales.ts. The /docs-md/<locale>/<page>.md twins of these
      // pages were never linked anywhere, so they are left to 404.
      { source: `/docs/:locale(${DOCS_LOCALE_PATTERN})/showcase`, destination: "/docs/:locale", permanent: true },
      { source: `/docs/:locale(${DOCS_LOCALE_PATTERN})/troubleshooting`, destination: "/docs/:locale/getting-started", permanent: true },
      { source: `/docs/:locale(${DOCS_LOCALE_PATTERN})/ai`, destination: "/docs/:locale/getting-started#without-cli", permanent: true },
      // /builder itself is not here: it is a Route Handler
      // (src/app/builder/route.ts) because an unknown ref must reach the
      // catalog, which a config rule cannot check. A rule here would shadow it.
      // The bare-preview diagnostic route (decision D4, same document). It was
      // noindex with its canonical already on the detail page, and drew one
      // human request in 30 days.
      { source: "/reference/:id", destination: "/design-systems/:id", permanent: true },
      // Links shared before 2026-12-30 name these pictures; they resolve to the ones that took their place.
      { source: "/twitter-image.png", destination: "/og/home-en.jpg", permanent: true },
      { source: "/og-image.png", destination: "/og/home-en.jpg", permanent: true },
      { source: "/og/reference", destination: "/og/brand", permanent: true },
      { source: "/api/og/reference", destination: "/og/brand", permanent: true },
      // Per-page share cards left /api/og/ on 2026-10-14: robots.txt disallows
      // /api/ for every crawler, and Twitterbot, facebookexternalhit and
      // Slackbot honour that, so posted links rendered without an image.
      // Cards already cached under the old path keep resolving; the query
      // string (?id=, ?slug=&locale=) is carried over by Next.
      { source: "/api/og/:path*", destination: "/og/:path*", permanent: true },
      // The blog moved to its own host. Gated on the same flag as the canonical
      // URLs, so this stays off until the domain resolves — turning it on
      // before then would 301 every reader into a host that does not answer.
      ...(BLOG_ON_SUBDOMAIN
        ? [
            { source: "/blog", destination: BLOG_ORIGIN, permanent: true },
            { source: "/blog/:path*", destination: `${BLOG_ORIGIN}/:path*`, permanent: true },
          ]
        : []),
    ];
  },
  // NOTE: the previous commit (4ab523d) added a `www → apex` redirect here
  // to consolidate Google Search Console reports. In production that caused
  // ERR_TOO_MANY_REDIRECTS because Vercel's Domains already enforces a
  // canonical-host redirect at the edge (apex ↔ www) — the two rules chase
  // each other. Canonicalization must be owned by a single layer; removing
  // the app-level rule hands it back to Vercel. The GSC alert about the
  // non-canonical host is the cost, and it's recoverable via the Vercel
  // Domains dashboard (set the intended primary + mark the other as redirect).
};

export default nextConfig;
