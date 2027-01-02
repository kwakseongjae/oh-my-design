/**
 * The measuring tools say what they are (2026-12-29). Nine of them had switched off Chrome's automation flag and posed as
 * an ordinary Chrome, and sites that refuse automated readers were read that way without anyone noticing.
 *
 * Here: what is handed to the browser, and that no script goes round the one place that hands it over. The tools
 * themselves, against a server that refuses: scripts/check-refusals.mjs.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Page, Response } from "playwright-core";
import { REGISTRY_BY_ID } from "../src/data/registry.generated";
import record from "../src/data/refusing-sites.json";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { groupsOf, NAMES, refusalIn, shutFor, shutOut } from "../scripts/lib/robots.mjs";
import { fetchUrl, launchBrowser, openUrl, phoneAgent, refusal, refusalOf, refusing, Refused, REFUSED_EXIT, siteOf } from "../scripts/lib/open-browser.mjs";

const handed = vi.hoisted(() => ({ launch: [] as unknown[], context: [] as unknown[], listeners: [] as ((response: unknown) => void)[], cdp: [] as [string, unknown][], paused: null as null | ((event: unknown) => Promise<void>), failed: null as null | ((request: unknown) => void) }));
vi.mock("playwright-core", () => ({
  chromium: {
    launch: async (options: unknown) => {
      handed.launch.push(options);
      return {
        version: () => "159.0.1.2",
        newBrowserCDPSession: async () => ({
          on: (_: string, listener: typeof handed.paused) => { handed.paused = listener; },
          send: async (...call: [string, unknown]) => {
            if (call[0] === "Target.getTargets") return { targetInfos: [{ type: "page", targetId: "main" }, { type: "page", targetId: "popup" }, { type: "iframe", targetId: "other" }] };
            handed.cdp.push(call);
          },
        }),
        newContext: async (context: unknown) => { handed.context.push(context); return { on: (event: string, listener: (response: unknown) => void) => { if (event === "response") handed.listeners.push(listener); if (event === "requestfailed") handed.failed = listener; } }; },
      };
    },
  },
}));

beforeEach(() => { handed.cdp.length = handed.launch.length = handed.context.length = handed.listeners.length = 0; vi.spyOn(console, "error").mockImplementation(() => {}); });
afterEach(() => { process.exitCode = undefined; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("what the browser is given", () => {
  it("is a launch with no switch, and nothing else can be passed", async () => {
    vi.stubEnv("OMD_CHROME_PATH", undefined);
    await launchBrowser();
    await launchBrowser({ headless: false, args: ["--disable-blink-features=AutomationControlled"], ignoreDefaultArgs: true } as object);
    await launchBrowser({ bundled: true });
    await launchBrowser({ executablePath: "/opt/chrome" });
    expect(handed.launch).toEqual([{ headless: true, channel: "chrome" }, { headless: false, channel: "chrome" }, { headless: true }, { headless: true, executablePath: "/opt/chrome" }]);
    vi.unstubAllEnvs();
  });

  it("never carries a user agent that does not say HeadlessChrome, whatever it is called on the way", async () => {
    const browser = await launchBrowser();
    const ordinary = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";
    await expect(browser.newContext({ userAgent: ordinary })).rejects.toThrow("says what it is");
    await expect(browser.newContext({ extraHTTPHeaders: { "User-Agent": ordinary } })).rejects.toThrow("says what it is");
    expect(handed.context).toEqual([]);
    await browser.newContext({ userAgent: phoneAgent(browser), locale: "ko-KR" });
    await browser.newContext();
    expect(handed.context).toEqual([{ userAgent: expect.stringMatching(/Android.*HeadlessChrome\/159\.0\.0\.0 Mobile/), locale: "ko-KR" }, {}]);
  });
});

const ROOT = resolve(__dirname, "../..");
const HIDING: [string, RegExp][] = [
  ["switches off the automation flag", /AutomationControlled|enable-automation|ignoreDefaultArgs/],
  ["patches navigator.webdriver", /defineProperty\([^)]*navigator[^)]*webdriver|navigator\.webdriver\s*=[^=]/],
  ["uses a stealth package", /(?:puppeteer|playwright)-extra|stealth-plugin/],
  ["sends the user agent of an ordinary browser", /Mozilla\/5\.0 \((?:Macintosh|Windows|X11|Linux|iPhone|iPad)(?![^\n]*HeadlessChrome)/],
  ["sets a user agent of its own", /\buserAgent:(?!\s*(?:navigator|info)\.userAgent\b|\s*phoneAgent\()|setUserAgent\w*\(|--user-agent|\bdevices\[/],
];
const hidingIn = (code: string) => HIDING.filter(([, pattern]) => pattern.test(code)).map(([what]) => what);
const LAUNCHES = /\.launch(?:PersistentContext|Server)?\(|connectOverCDP\(/;

/** They open a page of ours, or of whoever runs the skill, and no company's site for the catalog. */
const OWN_PAGES = [
  "scripts/content/state-reel.mjs", "scripts/readme/record-genui.cjs", "scripts/site-audit/controls.mjs", "scripts/site-audit/designmd-specimen.mjs",
  "scripts/site-audit/item-hero-stills.mjs", "scripts/site-audit/overflow-sweep.mjs", "web/scripts/blog-covers/render.mjs", "web/scripts/brand-logo.mjs",
  "web/scripts/hero-posters.mjs", "web/scripts/moa-art/render.mjs", "web/scripts/restraint-measure.mjs", "web/scripts/token-sheet.mjs",
  "skills/hangul/scripts/render-check.mjs", "skills/omd-3d-hero/scripts/verify.mjs", "skills/omd-brand-look/scripts/browser.mjs",
  "skills/omd-cjk-type-shader/scripts/verify.mjs", "skills/omd-restraint/scripts/audit.mjs", "skills/omd-shader-hero/scripts/verify.mjs",
];
/** Opens the one page that whoever runs the skill names, after its robots.txt has been asked (mayRead), and refuses as the site does. */
const NAMED_PAGE = "skills/omd-like/scripts/common.mjs";
const COLLECTOR = "skills/omd-reference-capture/scripts/capture-reference-evidence.mjs";
/** Drives the user's own claude.ai window, and still hides. */
const CLAUDE_DESIGN = "skills/claude-design/scripts/drive_claude_design.cjs";

describe("no script goes round it", () => {
  const read = (path: string) => readFileSync(join(ROOT, path), "utf8");
  const tools = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "scripts", "web/scripts", "skills"], { cwd: ROOT, encoding: "utf8" })
    .split("\n").filter((path) => /\.(?:[cm]?[jt]s|py|sh)$/.test(path) && path !== COLLECTOR && path !== CLAUDE_DESIGN);

  it("by hiding that it is automated, the landing research tools included", () => {
    const landing = execFileSync("git", ["ls-files", "test-v2/tools", "docs/design-excellence"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter((path) => /\.[cm]?[jt]s$/.test(path));
    expect(tools.length).toBeGreaterThan(200);
    expect(tools.some((path) => path.endsWith(".mts"))).toBe(true);
    expect([...tools, ...landing].flatMap((path) => hidingIn(read(path)).map((what) => `${path} ${what}`))).toEqual([]);
  });

  it("by opening a browser of its own", () => {
    expect(tools.filter((path) => LAUNCHES.test(read(path).replace(/\/\*[\s\S]*?\*\//g, ""))).sort()).toEqual([...OWN_PAGES, NAMED_PAGE, "web/scripts/lib/open-browser.mjs"].sort());
  });

  it("in the collector the skill ships: its own part of the bundle, without Playwright", () => {
    const parts = read(COLLECTOR).split(/^(?=\/\/ (?:\.\.\/)*(?:web|node_modules)\/\S+$)/m).filter((part) => /^\/\/ (?:\.\.\/)*web\/(?!node_modules)/.test(part));
    const own = parts.join("");
    expect(own).toContain("// web/scripts/lib/open-browser.mjs");
    expect(own).toContain("// web/scripts/lib/robots.mjs");
    expect(own).toContain("// web/scripts/capture-reference-evidence.ts");
    expect(hidingIn(own)).toEqual([]);
    expect(own.match(new RegExp(LAUNCHES, "g"))).toHaveLength(1);
  });

  it("and each way of hiding would be seen", () => {
    for (const code of [
      'args: ["--disable-blink-features=AutomationControlled"]',
      'Object.defineProperty(navigator, "webdriver", { get: () => undefined })',
      'import { chromium } from "playwright-extra";',
      'const agent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36";',
      "newContext({ userAgent: UA })", "newContext({ userAgent: agent })",
      'newContext({ ...devices["iPhone 15"] })',
    ]) expect(hidingIn(code), code).not.toEqual([]);
    expect(hidingIn('{ "User-Agent": "Mozilla/5.0 (compatible; OMDBot/1.0)", userAgent: navigator.userAgent }')).toEqual([]);
  });
});

describe("a refusal", () => {
  it("is a status or a challenge page, not a missing or broken page", () => {
    expect(refusal({ status: 403 })).toBe("HTTP 403");
    expect(refusal({ status: 429 })).toBe("HTTP 429");
    expect(refusal({ status: 200, headers: { "cf-mitigated": "challenge" } })).toBe("a challenge page");
    expect(refusal({ status: 503, title: "Just a moment..." })).toContain("Just a moment");
    expect(refusal({ status: 200, title: "shop", text: "Are you a robot? Tick the box." })).toContain("shop");
    expect(refusal({ status: 404, title: "Not found" })).toBeNull();
    expect(refusal({ status: 401, title: "Sign in" })).toBeNull();
    expect(refusal({ status: 500 })).toBeNull();
    expect(refusal({ status: 200, title: "How we built our sign-up", text: `We dropped the captcha. ${"More words. ".repeat(80)}` })).toBeNull();
  });

  it("holds for the whole site, and not for its neighbours on a shared host", () => {
    expect(siteOf("https://www.example.co.kr/a")).toBe(siteOf("https://shop.example.co.kr/"));
    expect(siteOf("https://www.example.com/")).toBe("example.com");
    expect(siteOf("https://www.example.com./")).toBe("example.com");
    expect(siteOf("https://one.com/")).not.toBe(siteOf("https://two.com/"));
    expect(siteOf("https://one.github.io/")).not.toBe(siteOf("https://two.github.io/"));
  });

  /** A page whose address after goto() is what the table says; a 403 unless it is served. */
  const visit = (leadsTo: Record<string, string> = {}, served: string[] = []) => {
    const went: string[] = [], waited: number[] = [];
    let now = "about:blank";
    const page = {
      url: () => now,
      goto: async (url: string) => { went.push(url); now = leadsTo[url] ?? url; const status = served.includes(now) ? 200 : 403; return { status: () => status, headers: () => ({}), url: () => now } as unknown as Response; },
      evaluate: async () => ({ title: "", text: "" }),
      waitForTimeout: async (ms: number) => { waited.push(ms); },
    } as unknown as Page;
    return { page, went, waited };
  };

  it("stops before goto for a robots rule, once for the address, and still reads the front page", async () => {
    const home = "https://shop.example.org/", news = home + "news";
    const { page, went } = visit({}, [home]);
    vi.stubGlobal("fetch", async () => new Response("User-agent: *\nDisallow: /news"));
    await expect(openUrl(page, news)).rejects.toThrow("robots.txt shuts /news for every robot");
    await expect(openUrl(page, news + "#story")).rejects.toBe(refusalOf(news));
    expect(refusalOf(news)?.record).toMatchObject({ sites: [], address: news });
    expect(refusing(news)).toBe(false);
    expect(refusalOf(home)).toBeNull();
    await openUrl(page, home);
    expect(went).toEqual([home]);
    expect(console.error).toHaveBeenCalledExactlyOnceWith(refusalOf(news)?.message);
    expect(process.exitCode).toBe(3);
  });

  it("ends the reading before the wait, with one line and exit code 3, and the site is not asked again", async () => {
    const { page, went, waited } = visit();
    const error = await openUrl(page, "https://shop.refuses.test/first", { wait: 5000 }).catch((thrown: unknown) => thrown);
    expect(error).toBeInstanceOf(Refused);
    expect((error as Refused).message).toMatch(/^shop\.refuses\.test refuses an automated browser \(HTTP 403, \d{4}-\d\d-\d\d\); its reading ends here$/);
    expect(waited).toEqual([]);
    await expect(openUrl(page, "https://www.refuses.test/second")).rejects.toBe(error);
    expect(went).toEqual(["https://shop.refuses.test/first"]);
    expect(vi.mocked(console.error).mock.calls).toEqual([[(error as Refused).message]]);
    expect(process.exitCode).toBe(REFUSED_EXIT);
  });

  it("after a redirect counts for the site that was asked and for the one that refused", async () => {
    const { page, went } = visit({ "https://asked.test/": "https://login.answers.test/" });
    await expect(openUrl(page, "https://asked.test/")).rejects.toThrow("login.answers.test refuses an automated browser");
    await expect(openUrl(page, "https://asked.test/again")).rejects.toBeInstanceOf(Refused);
    await expect(openUrl(page, "https://answers.test/")).rejects.toBeInstanceOf(Refused);
    expect(went).toEqual(["https://asked.test/"]);
    expect(refusalOf("https://asked.test/")?.record).toMatchObject({ sites: ["asked.test", "answers.test"], status: 403 });
  });

  it("is noticed on any later load of the page, not only on ours, and only on the page itself", async () => {
    const { page, went } = visit({}, ["https://later.test/", "https://framed.test/"]);
    const browser = await launchBrowser();
    await browser.newContext();
    const answer = (url: string, parentFrame: object | null) => handed.listeners[0]({
      status: () => 403, headers: () => ({}), url: () => url,
      request: () => ({ isNavigationRequest: () => true, frame: () => ({ parentFrame: () => parentFrame }), redirectedFrom: () => null, url: () => url }),
    });
    await openUrl(page, "https://later.test/");
    answer("https://framed.test/advert", {});
    expect(refusalOf("https://framed.test/")).toBeNull();
    answer("https://later.test/reload", null);
    await expect(openUrl(page, "https://later.test/")).rejects.toBeInstanceOf(Refused);
    expect(went).toEqual(["https://later.test/"]);
  });

  it("on the list of sites that refuse ends a reading before it begins, in the same way and with the day on the list", async () => {
    const [{ sites: [site] }] = Object.values(record.references);
    const { page, went } = visit({}, [`https://www.${site}/`]);
    const error = await openUrl(page, `https://www.${site}/`).catch((thrown: unknown) => thrown);
    expect(error).toBeInstanceOf(Refused);
    expect((error as Refused).message).toBe(`www.${site} refuses an automated browser (on record, ${record.seen}); its reading ends here`);
    await expect(openUrl(page, `https://m.${site}/`)).rejects.toBe(error);
    expect(went).toEqual([]);
    expect(vi.mocked(console.error).mock.calls).toEqual([[(error as Refused).message]]);
    expect(process.exitCode).toBe(REFUSED_EXIT);
  });
});

describe("a site on the list that something leads to", () => {
  const sites = Object.values(record.references).flatMap((entry) => entry.sites);

  it("is not asked for by any browser: each document is held, a listed one fails, any other goes on", async () => {
    const fetch = vi.fn(async () => new Response(null, { status: 404 }));
    vi.stubGlobal("fetch", fetch);
    await launchBrowser();
    expect(handed.cdp).toEqual([["Fetch.enable", { patterns: [{ urlPattern: "*", resourceType: "Document", requestStage: "Request" }] }]]);
    const answer = async (url: string) => { handed.cdp.length = 0; await handed.paused!({ requestId: "1", request: { url } }); return handed.cdp; };
    for (const site of sites) for (const url of [`https://${site}/`, `http://www.${site}:8080/a?b=c`]) expect(await answer(url), url).toEqual([["Fetch.failRequest", { requestId: "1", errorReason: "BlockedByClient" }]]);
    expect(fetch).not.toHaveBeenCalled();
    for (const url of ["https://served.test/", `https://served.test/?next=https://www.${sites[0]}/`, `https://not-${sites[0]}/`]) expect(await answer(url), url).toEqual([["Fetch.continueRequest", { requestId: "1" }]]);
    expect(process.exitCode).toBeUndefined();
  });

  it("is not asked for by a tool without a browser, at the first address or at the end of a redirect", async () => {
    const asked: string[] = [], leads: Record<string, string> = { "https://moved.test/a": "/b", "https://moved.test/b": `https://www.${sites[1]}/x`, "https://dot.test/": `https://${sites[3]}./`, "https://fine.test/": "https://fine.test/home" };
    vi.stubGlobal("fetch", async (url: string, options: RequestInit) => {
      asked.push(url);
      expect(options.redirect).toBe("manual");
      return leads[url] ? new Response(null, { status: 302, headers: { location: leads[url] } }) : new Response("here");
    });
    await expect(fetchUrl(`https://www.${sites[2]}/`)).rejects.toBeInstanceOf(Refused);
    await expect(fetchUrl("https://moved.test/a", { headers: { accept: "*/*" } })).rejects.toThrow(`www.${sites[1]} refuses an automated browser (on record, ${record.seen}), asked for moved.test`);
    await expect(fetchUrl("https://moved.test/c")).rejects.toBeInstanceOf(Refused);
    await expect(fetchUrl("https://dot.test/")).rejects.toBeInstanceOf(Refused);
    expect(await (await fetchUrl("https://fine.test/")).text()).toBe("here");
    expect(asked).toEqual(["https://moved.test/a", "https://moved.test/b", "https://dot.test/", "https://fine.test/", "https://fine.test/home"]);
    vi.unstubAllGlobals();
  });
});

describe("the list of sites that refuse", () => {
  const listed = Object.entries(record.references), removed = Object.entries(record.removed), all = [...listed, ...removed];

  it("names references that exist, each once, by the sites the tools compare with, its homepage among them", () => {
    expect(record.seen).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(listed.length).toBeGreaterThan(0);
    for (const [id, { sites }] of listed) {
      expect(REGISTRY_BY_ID[id], id).toBeDefined();
      expect(sites.map((site) => siteOf(`https://${site}/`)), id).toEqual(sites);
      expect(sites, id).toContain(siteOf(REGISTRY_BY_ID[id].homepage));
    }
    const sites = all.flatMap(([, entry]) => entry.sites);
    expect(new Set(sites).size).toBe(sites.length);
  });

  it("keeps the site of a reference that left the catalogue, and names no such reference as one that exists", () => {
    for (const [id, { sites }] of removed) {
      expect(REGISTRY_BY_ID[id], id).toBeUndefined();
      expect(sites.map((site) => siteOf(`https://${site}/`)), id).toEqual(sites);
      for (const site of sites) expect(refusing(`https://www.${site}/`), site).toBe(true);
    }
  });

  it("is inside the collector that ships as a skill, in both copies", () => {
    for (const path of [COLLECTOR, `.claude/${COLLECTOR}`]) {
      const text = readFileSync(join(ROOT, path), "utf8"), start = text.indexOf("// web/src/data/refusing-sites.json");
      expect(start, path).toBeGreaterThan(0);
      const own = text.slice(start, text.indexOf("\n// ", start + 1));
      for (const [id, { sites }] of all) for (const site of sites) expect(own.includes(JSON.stringify(site)), `${path} ${id} ${site}`).toBe(true);
    }
  });
});

describe("robots.txt", () => {
  const all = "User-agent: *\nDisallow: /";
  const home = "https://www.example.org/";

  it("keeps the rule for everyone even with named exceptions, and checks every Claude name separately", () => {
    expect(NAMES).toEqual(["claude-user", "claudebot", "claude-searchbot", "claude-web", "anthropic-ai"]);
    expect(refusalIn(all + NAMES.map((name) => `\nUser-agent: ${name}\nAllow: /`).join(""), home)).toBe("robots.txt shuts / for every robot");
    for (const name of NAMES) {
      expect(refusalIn(`User-agent: *\nAllow: /\nUser-Agent: ${name.toUpperCase()}\nDisallow: /`, home)).toBe(`robots.txt shuts / for ${name}`);
    }
    expect(refusalIn("User-agent: AnotherBot\nDisallow: /", home)).toBeNull();
  });

  it("joins repeated and shared groups, reads a BOM, CRLF, comments and spaces, and lets the longest rule win", () => {
    const groups = groupsOf("\uFEFFUser-Agent: ClaudeBot # reader\r\nDisallow: /\r\nUser-agent: other\r\nUser-agent: claudebot\r\nAllow : /shop # open\r\nDisallow: /shop/cart\r\nUser-agent: *\r\nDisallow: /x");
    expect(shutFor(groups, "ClaudeBot", "/")).toBe("/");
    expect(shutFor(groups, "claudebot", "/shop")).toBeNull();
    expect(shutFor(groups, "claudebot", "/shop/cart")).toBe("/shop/cart");
    expect(shutFor(groups, "another", "/x")).toBe("/x");
    expect(shutFor(groups, "other", "/")).toBeNull();
  });

  it("allows ties in either order, an empty disallow and the robots file itself", () => {
    for (const rules of ["Allow: /\nDisallow: /", "Disallow: /\nAllow: /", "Disallow:"]) expect(refusalIn("User-agent: *\n" + rules, home)).toBeNull();
    expect(refusalIn(all, home + "robots.txt")).toBeNull();
  });

  it("matches case, stars, the end of the query and literal punctuation, leaving out the fragment", () => {
    const text = all + "A/*/x.y?one=*$\nAllow: /A/public/x.y?one=1$";
    expect(refusalIn(text, home + "A/b/x.y?one=1#two")).toContain("every robot");
    expect(refusalIn(text, home + "A/public/x.y?one=1")).toBeNull();
    expect(refusalIn(text, home + "A/public/x.y?one=12")).toContain("every robot");
    expect(refusalIn(text, home + "a/b/x.y?one=1")).toBeNull();
    expect(refusalIn(text, home + "A/b/xay?one=1")).toBeNull();
  });

  it("compares the same octets on both sides, keeping escaped reserved characters literal", () => {
    for (const [rule, path] of [["한", "%ed%95%9c"], ["%ed%95%9c", "한"], ["%62", "b"], ["b", "%62"], ["a%2fb", "a%2Fb"], ["%2a", "%2A"]]) {
      expect(refusalIn(all + rule, home + path), rule).toContain("every robot");
    }
    expect(refusalIn(all + "a%2fb", home + "a/b")).toBeNull();
    expect(refusalIn(all + "%2A", home + "anything")).toBeNull();
    expect(refusalIn(all + "%61\nAllow: /a", home + "a")).toBeNull();
  });

  it("ignores rules printed inside an HTML response even when served as text", async () => {
    vi.stubGlobal("fetch", async () => new Response(`  <!DOCTYPE html><pre>\n${all}\n</pre>`));
    expect(await shutOut("https://html.example.org/")).toBeNull();
  });

  it("does not ask for local pages, test names or other schemes", async () => {
    const fetch = vi.fn(async () => new Response(all));
    vi.stubGlobal("fetch", fetch);
    for (const url of ["about:blank", "file:///a", "data:text/plain,hi", "ftp://example.org/", "http://localhost:3456", "http://127.0.0.1", "http://[::1]:9876/", "https://a.localhost", "https://a.test./"]) {
      expect(await shutOut(url), url).toBeNull();
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("asks once per origin, even while waiting, follows redirects and gives a short automated name", async () => {
    const fetch = vi.fn(async (_url: string, _options: RequestInit) => new Response(all + "private"));
    vi.stubGlobal("fetch", fetch);
    expect(await Promise.all([shutOut(home), shutOut(home + "private")])).toEqual([null, "robots.txt shuts /private for every robot"]);
    await shutOut("http://www.example.org/");
    await shutOut("https://www.example.org:8443/");
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([home + "robots.txt", "http://www.example.org/robots.txt", "https://www.example.org:8443/robots.txt"]);
    expect(fetch.mock.calls[0][1]).toMatchObject({ redirect: "follow", headers: { "user-agent": "AutomatedReader/1.0" } });
  });

  it("treats any 4xx as missing, without a retry", async () => {
    const fetch = vi.fn(async (url: string) => new Response(all, { status: Number(new URL(url).hostname.split(".")[0]) }));
    vi.stubGlobal("fetch", fetch);
    for (const code of [400, 403, 404, 429, 499]) expect(await shutOut(`https://${code}.example.org/`)).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(5);
  });

  it.each(["503", "offline"])("retries %s once, then keeps the origin shut for the run", async (failure) => {
    const fetch = vi.fn(async () => { if (failure === "offline") throw new TypeError("offline"); return new Response(null, { status: 503 }); });
    vi.stubGlobal("fetch", fetch);
    const origin = `https://failure-${failure}.example.org`;
    for (const path of ["/", "/next"]) await expect(fetchUrl(origin + path)).rejects.toThrow(failure === "offline" ? "robots.txt cannot be read" : "robots.txt answers 503");
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(refusing(origin)).toBe(false);
  });

  it("uses the second answer after a temporary failure", async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValueOnce(new Response(all + "secret"));
    vi.stubGlobal("fetch", fetch);
    expect(await shutOut("https://retry.example.org/secret")).toBe("robots.txt shuts /secret for every robot");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("asks before each fetch redirect and never sends the shut request", async () => {
    const asked: string[] = [], from = "https://from.example.net/", to = "https://to.example.net/";
    vi.stubGlobal("fetch", async (url: string) => {
      asked.push(url);
      if (url === from) return new Response(null, { status: 302, headers: { location: to + "closed" } });
      return new Response(url === to + "robots.txt" ? "User-agent: Claude-User\nDisallow: /closed" : "");
    });
    await expect(fetchUrl(from)).rejects.toThrow("robots.txt shuts /closed for claude-user");
    expect(refusalOf(from, to)).toBeNull();
    expect(asked).toEqual([from + "robots.txt", from, to + "robots.txt"]);
    expect(console.error).toHaveBeenCalledTimes(1);
    expect(process.exitCode).toBe(3);
  });

  it("holds a main frame and a new window, leaving child frames alone even across processes", async () => {
    const fetch = vi.fn(async () => new Response(all));
    vi.stubGlobal("fetch", fetch);
    await launchBrowser();
    for (const frameId of ["child", "other", "main", "popup"]) {
      await handed.paused!({ frameId, requestId: frameId, request: { url: `https://${frameId}.frames.example/` } });
    }
    expect(handed.cdp.slice(1).map(([method]) => method)).toEqual(["Fetch.continueRequest", "Fetch.continueRequest", "Fetch.failRequest", "Fetch.failRequest"]);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("turns a stopped browser redirect into Refused without marking the page it came from", async () => {
    const from = "https://start.example/", target = "https://end.example/news";
    vi.stubGlobal("fetch", async (url: string) => new Response(url === from + "robots.txt" ? "" : all));
    await (await launchBrowser()).newContext();
    const page = {
      opener: async () => null,
      goto: async () => {
        await handed.paused!({ frameId: "main", requestId: "redirect", request: { url: target } });
        if (handed.cdp.at(-1)?.[0] === "Fetch.failRequest") handed.failed!({
          isNavigationRequest: () => true, frame: () => ({ parentFrame: () => null, page: () => page }), url: () => target,
          redirectedFrom: () => ({ url: () => from, redirectedFrom: () => null }),
        });
        throw new Error("navigation failed");
      },
    } as unknown as Page;
    await expect(openUrl(page, from)).rejects.toThrow("robots.txt shuts / for every robot");
    expect(refusalOf(from)).toBeNull();
    expect(refusing(target)).toBe(false);
    expect(console.error).toHaveBeenCalledTimes(1);
    expect(process.exitCode).toBe(3);
  });
});
