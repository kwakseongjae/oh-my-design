import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import EnScreensPage, { metadata as enMetadata } from "@/app/(en)/screens/page";
import KoScreensPage, { metadata as koMetadata } from "@/app/(ko)/ko/screens/page";
import EnServicePage, { generateStaticParams as enServiceParams, generateMetadata as enServiceMetadata } from "@/app/(en)/screens/[id]/page";
import KoServicePage, { generateStaticParams as koServiceParams } from "@/app/(ko)/ko/screens/[id]/page";
import { Home } from "@/components/home/home";
import { homeModel } from "@/lib/home.server";
import { NO_COUNTS } from "@/lib/popularity";
import { makeGalleryFixture } from "@/lib/screens/test-fixture";
import { ScreensGallery } from "@/components/screens/screens-gallery";
import type { GalleryModel } from "@/lib/screens/gallery";

// The shut state is what this file proves, whatever the committed manifest holds: pin it to empty here (the published
// state has its own file, screens-published.test.ts, and the committed manifest is checked there).
vi.mock("@/data/screens-public.generated.json", () => ({ default: { generated: "", base: "", services: [] } }));
// next/font/local only works inside the Next compiler; the landing needs nothing from it but the class.
vi.mock("next/font/google", () => ({
  Inter: () => ({ variable: "t-inter", className: "t-inter", style: { fontFamily: "Inter" } }),
}));
vi.mock("@/components/brand-a/journey/faces", () => ({
  pretendard: { variable: "t-pretendard", style: { fontFamily: "Pretendard" } },
  ibmPlexSans: { variable: "t-plex", style: { fontFamily: "IBM Plex Sans" } },
  notoSansJP: { variable: "t-noto-jp", style: { fontFamily: "Noto Sans JP" } },
}));

/**
 * The /screens gallery and the landing section that leads to it (2026-11-21). The screens are other companies' and
 * their publication is not decided, so what is tested first is the gate (lib/screens/local.server.ts screensRoot):
 * shut, both pages are not found, the landing is byte for byte what it is without this feature, and nothing points
 * at /screens from a sitemap, the header or the footer. Open (a local folder in development), the pages draw.
 */

const WEB = path.resolve(__dirname, "..");
const fx = makeGalleryFixture([
  { slug: "karrot", platform: "both" },
  { slug: "wanted", platform: "web", tokens: false },
  { slug: "29cm", platform: "both" },
]);
afterAll(fx.cleanup);
// Hermetic: a folder exported in the shell must not change what these assertions see; the star pill stays offline.
beforeEach(() => {
  vi.stubEnv("OMD_SCREENS_DIR", "");
  vi.stubGlobal("fetch", () => Promise.reject(new Error("offline in tests")));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
const open = () => {
  vi.stubEnv("OMD_SCREENS_DIR", fx.root);
  vi.stubEnv("NODE_ENV", "development");
};
const shutInProduction = () => {
  vi.stubEnv("OMD_SCREENS_DIR", fx.root);
  vi.stubEnv("NODE_ENV", "production");
};

const NOT_FOUND = /NEXT_HTTP_ERROR_FALLBACK;404/;
const pages = [
  ["/screens", EnScreensPage],
  ["/ko/screens", KoScreensPage],
] as const;

const home = (locale: "en" | "ko") => renderToStaticMarkup(createElement(Home, { home: homeModel(locale, NO_COUNTS) }));

describe("gate shut", () => {
  it("both pages are not found without a folder, and in production even with one", () => {
    for (const [route, Page] of pages) {
      expect(() => renderToStaticMarkup(createElement(Page)), route).toThrow(NOT_FOUND);
      shutInProduction();
      expect(() => renderToStaticMarkup(createElement(Page)), route).toThrow(NOT_FOUND);
      vi.stubEnv("OMD_SCREENS_DIR", "");
    }
  });

  it("the home shows no screens: no section, no picture, no link", () => {
    for (const locale of ["en", "ko"] as const) for (const shut of [() => {}, shutInProduction]) {
      shut();
      const html = home(locale);
      expect(html, locale).not.toMatch(/screens-local|screens-img|\/screens|screens-heading|hm-shots/);
      // the example keeps its other cells
      expect(html.match(/hm-cell/g), locale).toHaveLength(5);
      vi.stubEnv("OMD_SCREENS_DIR", "");
    }
  }, 120_000); // the first home of a run reads every reference once

  it("is in no sitemap and linked from no shared header or footer, even with the gate open", () => {
    open();
    expect(sitemap().some((r) => r.url.includes("/screens"))).toBe(false);
    const chrome = ["site-header.tsx", "site-footer.tsx", ...fs.readdirSync(path.join(WEB, "src/components/brand-a/copy")).map((f) => `copy/${f}`)];
    for (const f of chrome) expect(fs.readFileSync(path.join(WEB, "src/components/brand-a", f), "utf8"), f).not.toMatch(/["'`]\/(ko\/)?screens\b/);
  });

  it("never indexed or followed", () => {
    for (const m of [enMetadata, koMetadata]) expect(m.robots).toEqual({ index: false, follow: false });
  });

  it("no service has a screens page: no params to prerender, and any id is not found", async () => {
    for (const shut of [() => {}, shutInProduction]) {
      shut();
      for (const params of [enServiceParams, koServiceParams]) expect(params()).toEqual([]);
      for (const Page of [EnServicePage, KoServicePage]) {
        const el = await Page({ params: Promise.resolve({ id: "karrot" }) });
        expect(() => renderToStaticMarkup(el)).toThrow(NOT_FOUND);
      }
    }
  });
});

describe("gate open (a local folder in development)", () => {
  const plain = (html: string, of: string) => [...html.matchAll(new RegExp(of, "g"))].map((m) => m[1]);

  it("/ko/screens: one kind of screen across the services, on the phone first; a tile opens its service at that screen", () => {
    open();
    const html = renderToStaticMarkup(createElement(KoScreensPage));
    expect(html).toContain("<h1>실제 화면</h1><p>서비스 3곳의 화면 9개를 종류별로 모았습니다.</p>");
    // the kinds with their counts, the first chosen; the devices by word, no width in any label
    const bar = html.slice(html.indexOf('class="sg-bar"'), html.indexOf('class="kit-panel sg-wall"'));
    expect(plain(bar, "<button[^>]*>([^<]+)")).toEqual(["홈", "검색", "휴대폰", "PC"]);
    expect(bar.match(/aria-checked="true"[^>]*>([^<]+)/g)!.map((s) => s.replace(/.*>/, ""))).toEqual(["홈", "휴대폰"]);
    expect(html).not.toMatch(/>[^<]*(390|1440)[^<]*</);
    const wall = html.slice(html.indexOf('class="kit-panel sg-wall"'), html.indexOf("</main>"));
    expect(plain(wall, 'href="([^"]+)"')).toEqual(["/ko/screens/29cm#home", "/ko/screens/karrot#home", "/ko/screens/wanted#home"]);
    expect(plain(wall, 'src="(/screens-local[^"]+)"')).toEqual(["/screens-local/29cm/390-home.jpg", "/screens-local/karrot/390-home.jpg", "/screens-local/wanted/390-home.jpg"]);
    expect(wall).toContain('width="390" height="844" loading="eager"');
    expect(wall).toContain("당근</span>");
    expect(html).not.toContain("/screens-local/not-a-reference");
    // nothing published: no rights lines
    expect(html).not.toContain("sg-note");
  });

  it("says how many screens there are on one device too, with no switch to a device nobody shot", () => {
    const model: GalleryModel = {
      services: [
        {
          slug: "karrot",
          name: "당근",
          href: "/ko/design-systems/karrot",
          screensHref: "/ko/screens/karrot",
          country: "KR",
          category: null,
          categoryName: null,
          logo: null,
          count: 1,
          devices: ["desktop"],
        },
      ],
      shots: [{ slug: "karrot", key: "home", type: "홈", title: "홈", state: null, stills: [{ width: 1440, still: "/s/1440-home.jpg", thumb: null, full: null }] }],
      shot: null,
      signedOut: true,
      devices: ["desktop"],
      published: false,
    };
    const html = renderToStaticMarkup(createElement(ScreensGallery, { model, locale: "ko" }));
    expect(html).toContain('data-device="desktop"');
    expect(html).toContain('href="/ko/screens/karrot#home"');
    expect(html).not.toContain("sg-devices");
    expect(renderToStaticMarkup(createElement(ScreensGallery, { model, locale: "en" }))).toContain("<p>1 screen of 1 service, gathered by kind.</p>");
  });

  it("/screens: English chrome and registry names", () => {
    open();
    const html = renderToStaticMarkup(createElement(EnScreensPage));
    expect(html).toContain("<h1>Real screens</h1><p>9 screens of 3 services, gathered by kind.</p>");
    expect(html).toContain('href="/screens/karrot#home"');
    expect(html).toContain("Karrot</span>");
    expect(html).not.toContain("당근");
  });

  it("every service with screens has a screens page in both languages; any other id has none", async () => {
    open();
    expect(enServiceParams()).toEqual([{ id: "29cm" }, { id: "karrot" }, { id: "wanted" }]);
    expect(koServiceParams()).toEqual(enServiceParams());
    const missing = await EnServicePage({ params: Promise.resolve({ id: "not-a-reference" }) });
    expect(() => renderToStaticMarkup(missing)).toThrow(NOT_FOUND);
    expect((await enServiceMetadata({ params: Promise.resolve({ id: "karrot" }) })).robots).toEqual({ index: false, follow: false });
  });

  it("/ko/screens/karrot: back to the gallery, the name, the facts, DESIGN.md, the downloads, one device, types in order", async () => {
    open();
    const html = renderToStaticMarkup(await KoServicePage({ params: Promise.resolve({ id: "karrot" }) }));
    expect(html).toMatch(/<a class="sq-svc-back" href="\/ko\/screens">.*실제 화면<\/a>/);
    expect(html).toContain('<h1 class="sq-page-title">당근 서비스 화면</h1>');
    expect(html).toContain('<p class="sq-svc-facts">생활 서비스 · 화면 3개 · 2026년 11월 21일 촬영 · 로그아웃 상태</p>');
    expect(html).toContain('<a class="sq-svc-btn sq-svc-btn-primary" href="/ko/design-systems/karrot">DESIGN.md 보기</a>');
    expect(html).toContain(">전체 내려받기</button>");
    expect(html).toContain("화면의 권리는 각 회사에 있습니다. 묶음 파일에 든 README.txt에 출처와 찍은 날, 내려 달라는 요청 방법을 적었습니다.");
    // one device at a time, named by word: mobile opens; no desktop still, no width in any label
    expect(html).toMatch(/<div class="sq-scr-seg" role="group" aria-label="기기"><button type="button" aria-pressed="true">휴대폰<\/button><button type="button" aria-pressed="false">PC<\/button><\/div>/);
    expect(html).toContain('src="/screens-local/karrot/390-home.jpg"');
    expect(html).not.toContain("1440-");
    expect(html).not.toMatch(/>[^<]*(390|1440)[^<]*</);
    // types in the fixed order; the empty search with its type; the blocked detail says so; withheld never appears
    expect(html.match(/<h2 id="g-[^"]+">[^<]+/g)!.map((s) => s.replace(/.*>/, "").trim())).toEqual(["홈", "검색 결과", "상세"]);
    expect(html).toContain('aria-label="검색 결과 화면 내려받기"');
    expect(html).toContain("막혀서 찍지 못했습니다");
    expect(html).toContain('<span class="sq-scr-chip">빈 상태</span>');
    // similar services: the gallery's cards, to their own screens pages
    expect(html).toContain('<h2 id="sq-svc-similar">비슷한 서비스</h2>');
    expect(html.match(/<a class="sq-gal-link" href="[^"]+"/g)).toEqual(['<a class="sq-gal-link" href="/ko/screens/29cm"', '<a class="sq-gal-link" href="/ko/screens/wanted"']);
    // nothing published: no rights lines, no masked line
    expect(html).not.toContain("sq-scr-notice");
  });

  it("/screens/karrot: English names, the English item page", async () => {
    open();
    const html = renderToStaticMarkup(await EnServicePage({ params: Promise.resolve({ id: "karrot" }) }));
    expect(html).toContain('<h1 class="sq-page-title">Karrot product screens</h1>');
    expect(html).toContain('<p class="sq-svc-facts">Consumer tech · 3 screens · shot on 2026-11-21 · signed out</p>');
    expect(html).toContain('href="/design-systems/karrot">View DESIGN.md</a>');
    expect(html).toContain('aria-label="Download the Search results screens"');
    expect(html).toContain(">Mobile</button>");
    expect(html).not.toContain("당근");
  });

  it("the home shows a screen of each service it names, small, with the way to all of them (en and ko only)", () => {
    open();
    const ko = home("ko"), section = ko.slice(ko.indexOf('id="screens-heading"'), ko.indexOf('id="agents-heading"'));
    expect(section).toContain("서비스 3곳, 9장.");
    // the fixture has one of the five; a screen that is not there leaves no gap and no broken picture
    expect(section.match(/<li>/g)).toHaveLength(1);
    expect(section).toContain('<a href="/ko/screens/karrot#home"><img src="/screens-local/karrot/390-home.jpg" alt="당근 홈 화면"');
    expect(section).toContain('href="/ko/screens"');
    expect(ko.match(/hm-cell/g)).toHaveLength(6);
    const en = home("en");
    expect(en).toContain('<a href="/screens/karrot#home"><img src="/screens-local/karrot/390-home.jpg" alt="Karrot, Home"');
    expect(en.slice(en.indexOf('id="screens-heading"'), en.indexOf('id="agents-heading"'))).not.toMatch(/[가-힣]/);
  });
});
