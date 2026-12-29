/**
 * Next 16 proxy (the former `middleware.ts` convention: that filename is
 * deprecated in 16, and having both files is a build error).
 *
 * Two jobs. On blog.oh-my-design.kr it maps bare paths onto the /blog routes of
 * this same app (the decision table is @/lib/blog/host-routing, a pure function
 * with its own tests). On the main host it sends alternate locale spellings to
 * their landing, and `/` to the language a visitor chose.
 *
 * Every run is billed, so `config.matcher` below names only those requests.
 * Until 2026-12-29 it matched every file, and almost every run did nothing.
 */

import { NextResponse, type NextRequest, type ProxyConfig } from "next/server";
import { resolveBlogHostRouting } from "@/lib/blog/host-routing";
import { LOCALE_COOKIE, LOCALE_PATH_ALIASES, landingRedirectFor } from "@/lib/i18n/site-locales";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? request.nextUrl.host;
  const action = resolveBlogHostRouting(host, request.nextUrl.pathname);
  if (!action) return localeRouting(request);

  const url = request.nextUrl.clone();
  url.pathname = action.pathname;

  if (action.type === "rewrite") return NextResponse.rewrite(url);

  // Pin the redirect to the host we actually matched. `nextUrl.host` is derived
  // from the request URL and does not always agree with the Host header (it
  // reads `localhost` behind a forged header in dev), and a Location that
  // silently changes host would bounce readers off the blog onto the main site.
  url.host = host;

  // 308 rather than the 307 default: /blog/<slug> on this host is a permanent
  // duplicate of /<slug>, and crawlers should consolidate on the bare path.
  return NextResponse.redirect(url, 308);
}

/**
 * Landing locales (src/lib/i18n/site-locales.ts). Two jobs, both on the main
 * host only: alternate spellings (/zh-TW, /en …) 308 to the canonical
 * landing, and `/` follows an explicit switcher choice stored in a cookie.
 * Accept-Language is never consulted, so crawlers always see x-default.
 */
function localeRouting(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const alias = LOCALE_PATH_ALIASES[pathname];
  if (alias) {
    const url = request.nextUrl.clone();
    url.pathname = alias;
    const res = NextResponse.redirect(url, 308);
    // Typing /en is a choice of English; remember it so `/` stops redirecting.
    if (alias === "/") res.cookies.set(LOCALE_COOKIE, "en", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return res;
  }
  const to = landingRedirectFor(pathname, request.cookies.get(LOCALE_COOKIE)?.value);
  if (to) {
    const url = request.nextUrl.clone();
    url.pathname = to;
    // 307: the destination depends on this visitor's cookie; never cache it.
    return NextResponse.redirect(url, 307);
  }
  return NextResponse.next();
}

export const config = {
  // Next extracts literals at build time. proxy.test.ts checks these against
  // the locale rules. Blog routing still takes precedence on overlapping paths.
  matcher: [
    "/en",
    "/zh-TW",
    "/zh-Hant",
    "/zh-hant",
    "/zh-Hant-TW",
    "/zh-hant-tw",
    "/tw",
    "/jp",
    "/kr",
    { source: "/", has: [{ type: "cookie", key: "omd-lang" }] },
    {
      // Mirror host-routing.ts: keep the four blog files and extensionless
      // routes. Next also uses .rsc for page navigation and segment prefetch.
      source: "/(feed\\.xml|en/feed\\.xml|sitemap\\.xml|robots\\.txt|(?!_next/|api/|og/|.*\\.(?!rsc$)[a-zA-Z0-9]+$).*)",
      has: [{ type: "host", value: "blog\\.(?:oh-my-design\\.kr|localhost)" }],
    },
  ],
} satisfies ProxyConfig;
