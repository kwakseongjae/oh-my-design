// Next's server testing helpers expect the same AsyncLocalStorage global as next start.
import "next/dist/server/node-environment-baseline";
import { unstable_doesMiddlewareMatch as matches } from "next/experimental/testing/server";
import { NextRequest, NextResponse } from "next/server";
import { describe, expect, it } from "vitest";
import { BLOG_HOST } from "@/lib/site";
import {
  landingRedirectFor,
  LOCALE_COOKIE,
  LOCALE_PATH_ALIASES,
  SITE_LOCALE_META,
  SITE_LOCALES,
} from "@/lib/i18n/site-locales";
import { config, proxy } from "./proxy";

const main = "oh-my-design.kr";
const previous = { matcher: ["/((?!_next/|api/).*)"] };
const font = "/fonts/wanted-sans/WantedSansVariable.split.1.woff2";
const post = "/korean-brand-colors-measured";
const aliases = Object.keys(LOCALE_PATH_ALIASES);

describe("proxy matcher", () => {
  it("lists exactly the locale aliases and cookie-redirectable landings", () => {
    const paths = SITE_LOCALES.map((locale) => SITE_LOCALE_META[locale].path);
    const landings = paths.filter((path) => SITE_LOCALES.some((locale) => landingRedirectFor(path, locale)));
    expect(config.matcher.filter((rule) => typeof rule === "string").sort()).toEqual([...aliases].sort());
    expect(config.matcher.filter((rule) => typeof rule !== "string" && rule.has.some((h) => h.type === "cookie")))
      .toEqual(landings.map((source) => ({ source, has: [{ type: "cookie", key: LOCALE_COOKIE }] })));
  });

  type Case = [host: string, path: string, runs: boolean, cookie?: string];
  const cases: Case[] = [
    [main, "/", false],
    [main, "/", true, "ko"],
    [main, "/", true, "ja"],
    [main, "/", true, "zh-tw"],
    [main, "/", true, "en"],
    ...aliases.map((path): Case => [main, path, true]),
    [main, "/en?from=nav", true, "ko"],
    [main, "/ko", false, "ja"],
    [main, "/ja", false, "ko"],
    [main, "/zh-tw", false, "ko"],
    [main, "/design-systems/toss", false],
    [main, "/ko/design-systems/toss", false, "ko"],
    [main, "/toss/design.md", false],
    [main, "/logos/icons/figma.svg", false],
    [main, font, false],
    [main, "/robots.txt", false],
    [main, "/sitemap.xml", false],
    [main, "/screens-img/29cm/1440-home.thumb.jpg", false],
    [main, "/blog" + post, false],
    [BLOG_HOST, "/", true],
    [BLOG_HOST, "/", true, "ko"],
    [BLOG_HOST, "/en", true],
    [BLOG_HOST, post, true],
    [BLOG_HOST, "/en" + post, true],
    [BLOG_HOST, "/blog" + post, true],
    [BLOG_HOST, "/feed.xml", true],
    [BLOG_HOST, "/en/feed.xml", true],
    [BLOG_HOST, "/robots.txt", true],
    [BLOG_HOST, "/sitemap.xml", true],
    [BLOG_HOST, "/blog-assets/cover-home-ko.png", false],
    [BLOG_HOST, font, false],
    [BLOG_HOST, "/og/blog", false],
    [BLOG_HOST, "/api/track", false],
    [BLOG_HOST, "/_next/static/main.js", false],
    [BLOG_HOST, "/v1.2/post", true],
    ["blog.localhost:3000", post, true],
    ["BLOG.Oh-My-Design.KR:443", post, true],
    ["blog.oh-my-design.kr.example.org", post, false],
    ["oh-my-design-git-preview.vercel.app", post, false],
  ];

  it.each(cases)("%s%s runs=%s cookie=%s and preserves the response", (host, path, runs, cookie) => {
    const url = `https://${host}${path}`;
    const input = { url, headers: { host }, cookies: cookie ? { [LOCALE_COOKIE]: cookie } : undefined };
    const matched = matches({ config, ...input });
    expect(matched).toBe(runs);

    // Skipping the proxy must be equivalent to NextResponse.next(), including
    // Location, Set-Cookie and the internal rewrite header.
    const request = new NextRequest(url, { headers: { host } });
    if (cookie) request.cookies.set(LOCALE_COOKIE, cookie);
    const response = (run: boolean) => {
      const res = run ? proxy(request) : NextResponse.next();
      return { status: res.status, headers: Object.fromEntries(res.headers) };
    };
    expect(response(matched)).toEqual(response(matches({ config: previous, ...input })));
  });

  it("keeps the language choice when the home page is reached by a client navigation", () => {
    for (const url of ["/index.rsc", "/index.segments/_tree.segment.rsc", "/?_rsc=1abcd"]) {
      const input = { url, headers: { host: main } };
      expect(matches({ config, ...input })).toBe(false);
      const chosen = { ...input, cookies: { [LOCALE_COOKIE]: "ko" } };
      expect(matches({ config, ...chosen })).toBe(matches({ config: previous, ...chosen }));
    }
  });

  it("keeps Next's transport requests for blog pages", () => {
    for (const suffix of [".rsc", ".segments/_tree.segment.rsc"]) {
      expect(matches({ config, url: post + suffix, headers: { host: BLOG_HOST } })).toBe(true);
    }
  });
});
