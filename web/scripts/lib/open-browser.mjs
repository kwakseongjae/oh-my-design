/**
 * How a measuring tool here opens a browser, and how it reads a site that is not ours.
 *
 * The browser says what it is: no switch that hides automation, no patched navigator.webdriver, and where a tool sets a user
 * agent, one with the word HeadlessChrome. (A visible window has Chrome's ordinary name; there only navigator.webdriver
 * tells.) A site that refuses such a browser is not read by these tools: not again, not under another name,
 * not at a second address (2026-12-29; until then they posed as an ordinary Chrome). Whether a refused site may be opened
 * in the owner's own browser (docs/ASIDE_PIPELINE_2026-09-22.md) or in a visible window at night (docs/ROADMAP.md T0) is the
 * owner's decision, not a tool's.
 *
 * Sites already known to refuse are on a list (web/src/data/refusing-sites.json) and are not opened at all, whatever leads to
 * them: an address, a redirect, a click, a new window or a frame. The list is part of this module, so the collector that
 * ships as a skill carries it, and a tool without it does not start. What another company's page loads into itself from
 * such a site (a picture, a script) is that page's own and is not stopped. For robots.txt the same goes for frames:
 * only the address of a top-level document is checked, and only that address can be shut.
 *
 * web/__tests__/open-browser.test.ts holds what is handed to the browser; scripts/check-refusals.mjs runs the tools against
 * a server that refuses.
 */
import { shutOut } from "./robots.mjs";
import { chromium } from "playwright-core";
import list from "../../src/data/refusing-sites.json" with { type: "json" };

/** What a run ends with when a site refused. */
export const REFUSED_EXIT = 3;

/**
 * The installed Chrome under its own name, or the one at OMD_CHROME_PATH; with `bundled` Playwright's own Chromium, which
 * the font measurements were made in. There is no way to pass a switch, and a context with another user agent throws.
 */
export async function launchBrowser({ headless = true, executablePath = process.env.OMD_CHROME_PATH, bundled = false } = {}) {
  const browser = await chromium.launch({ headless, ...(bundled ? {} : executablePath ? { executablePath } : { channel: "chrome" }) });
  await keepAway(browser);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options = {}) => {
    const header = Object.entries(options.extraHTTPHeaders ?? {}).find(([name]) => name.toLowerCase() === "user-agent");
    for (const agent of [options.userAgent, header?.[1]]) {
      if (agent !== undefined && !agent.includes("HeadlessChrome")) throw new Error(`a measuring tool says what it is; this user agent does not: ${agent}`);
    }
    const context = await newContext(options);
    context.on("response", noticeRefusal);
    context.on("requestfailed", noticeStop);
    return context;
  };
  return browser;
}

/** For a site that picks its phone page by user agent: what Chrome sends on a phone, with the word headless in it. */
export const phoneAgent = (browser) =>
  `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/${browser.version().split(".")[0]}.0.0.0 Mobile Safari/537.36`;

/** Not 401: that asks for a sign-in, also from a person. */
const REFUSING_STATUS = new Set([403, 429]);
const REFUSING_WORDS = /access denied|forbidden|just a moment|attention required|captcha|are you (a )?robot|unusual traffic|request blocked|request unsuccessful|비정상적인 접근|접근이 거부|접근 제한/i;

/**
 * Why an answer is a refusal, or null. A page that is missing (404, 410) or broken (5xx) is not one, and neither is a
 * full page that mentions a captcha: the words count in a title, or on a page with little else on it.
 * @param {{ status?: number | null, headers?: Record<string, string>, title?: string, text?: string }} answer
 */
export function refusal({ status = null, headers = {}, title = "", text = "" }) {
  if (REFUSING_STATUS.has(status)) return `HTTP ${status}`;
  if (headers["cf-mitigated"] === "challenge") return "a challenge page";
  if (REFUSING_WORDS.test(title) || (text.length < 800 && REFUSING_WORDS.test(text))) return `a page titled "${title.slice(0, 60)}"`;
  return null;
}

/** The part of an address one owner holds: www.a.co.kr and shop.a.co.kr are both a.co.kr, a.github.io and b.github.io are two. */
export function siteOf(url) {
  // "a.com." is a.com to every server.
  const hostname = new URL(url).hostname.replace(/\.+$/, "");
  if (/\.(?:github\.io|notion\.site)$|^[\d.]+$/.test(hostname)) return hostname;
  const labels = hostname.split(".");
  const [second, top] = labels.slice(-2);
  return labels.slice(/^(ac|co|com|edu|go|gov|ne|net|or|org)$/.test(second) && top?.length === 2 ? -3 : -2).join(".");
}

export class Refused extends Error {
  /** @param {string} asked @param {string} answered the address that refused, after any redirect */
  constructor(asked, answered, why, status = null, day = new Date().toLocaleDateString("en-CA")) {
    const host = new URL(answered).hostname, from = new URL(asked).hostname;
    super(`${host} refuses an automated browser (${why}, ${day})${from === host ? "" : `, asked for ${from}`}; its reading ends here`);
    this.name = "Refused";
    /** For the record, and for the program that started this one. */
    this.record = { message: this.message, sites: [...new Set([siteOf(asked), siteOf(answered)])], status, day };
  }
}

/** The sites on the list, with the day; those of a reference that left the catalogue too. */
export const onRecord = new Map(Object.values({ ...list.references, ...list.removed }).flatMap(({ sites }) => sites.map((site) => [site, list.seen])));
if (!onRecord.size) throw new Error("the list of sites that refuse (web/src/data/refusing-sites.json) is empty: nothing is opened without it");
const refused = new Map(), refusedPages = new Map();
const pageAddress = (url) => new URL(url).href.split("#")[0];
/** Whether a site refused in this run or is on the list; says nothing and ends nothing. */
export const refusing = (url) => { const site = siteOf(url); return refused.has(site) || onRecord.has(site); };

/** A site on the list, a site that refused, or just the address robots.txt shut. */
export function refusalOf(...urls) {
  for (const url of urls.filter(Boolean)) {
    const site = siteOf(url);
    if (!refused.has(site) && onRecord.has(site)) refuse(new Refused(url, url, "on record", null, onRecord.get(site)));
    if (refused.has(site)) return refused.get(site);
    const page = refusedPages.get(pageAddress(url));
    if (page) return page;
  }
  return null;
}

/** One line per refusal. A caller that keeps its own list of sites must not add one for a robots rule. */
export function refuse(error) {
  if (error.record.address) {
    if (refusedPages.has(error.record.address)) return;
    refusedPages.set(error.record.address, error);
  } else {
    if (error.record.sites.every((site) => refused.has(site))) return;
    for (const site of error.record.sites) if (!refused.has(site)) refused.set(site, error);
  }
  console.error(error.message);
  process.exitCode = REFUSED_EXIT;
}

// A paused request has no Playwright page yet. Keep its reason for requestfailed, including on redirects.
const shut = new Map();
function ledTo(asked, target) {
  const key = pageAddress(target);
  if (!refusing(target) && shut.has(key)) {
    if (refusedPages.has(key)) return refusedPages.get(key);
    const error = new Refused(asked, target, shut.get(key));
    error.record = { ...error.record, sites: [], address: key };
    refuse(error);
    return error;
  }
  const site = siteOf(target), error = refused.get(site) ?? new Refused(asked, target, "on record", null, onRecord.get(site));
  refuse(error);
  refused.set(siteOf(asked), error);
  return error;
}

async function barred(url) {
  if (refusing(url)) return true;
  const why = await shutOut(url);
  if (why) shut.set(pageAddress(url), why);
  return !!why || refusing(url);
}

/** Also used by the standalone collector before starting Chrome. */
export async function beforeOpening(url, asked = url) {
  return await barred(url) ? ledTo(asked, url) : null;
}

async function keepAway(browser) {
  const session = await browser.newBrowserCDPSession();
  session.on("Fetch.requestPaused", async ({ requestId, request, frameId }) => {
    let stop = refusing(request.url);
    if (!stop) {
      // Chromium uses the page target id as its main frame id, even on a popup's first request.
      // A child frame has no target or an "iframe" target. Ask while paused, before Playwright has a Page.
      const targets = await session.send("Target.getTargets").catch(() => null);
      const main = !targets || !frameId || targets.targetInfos.some((t) => t.type === "page" && t.targetId === frameId);
      if (main) stop = await barred(request.url);
    }
    const [method, more] = stop ? ["Fetch.failRequest", { errorReason: "BlockedByClient" }] : ["Fetch.continueRequest", {}];
    await session.send(method, { requestId, ...more }).catch(() => {}); // a page that is already gone
  });
  await session.send("Fetch.enable", { patterns: [{ urlPattern: "*", resourceType: "Document", requestStage: "Request" }] });
}

/** Where a page was on its way to when it was stopped. */
const stopped = new WeakMap();
/** A page of ours that is stopped has lost what it showed, so the reading ends; a frame in it or a window it opens has not. */
async function noticeStop(request) {
  try {
    if (!request.isNavigationRequest() || request.frame().parentFrame()) return;
    if (!refusing(request.url()) && !shut.has(pageAddress(request.url()))) return;
    const page = request.frame().page();
    stopped.set(page, request.url());
    let first = request;
    while (first.redirectedFrom()) first = first.redirectedFrom();
    if (!(await page.opener())) ledTo(first.url(), request.url());
  } catch { /* a page that is already gone */ }
}

/** Any page of a context can be refused later: by a click, a reload, a second load. */
function noticeRefusal(response) {
  try {
    const request = response.request();
    if (!request.isNavigationRequest() || request.frame().parentFrame()) return;
    const why = refusal({ status: response.status(), headers: response.headers() });
    if (!why) return;
    let first = request;
    while (first.redirectedFrom()) first = first.redirectedFrom();
    refuse(new Refused(first.url(), response.url(), why, response.status()));
  } catch { /* a page that is already gone */ }
}

/**
 * Throws Refused when the page in front of us is a refusal.
 * @param {import("playwright-core").Page} page
 * @param {import("playwright-core").Response | null | undefined} response
 * @param {string} url
 */
export async function checkRefusal(page, response, url) {
  if (stopped.has(page) && !/^https?:/.test(page.url())) throw ledTo(url, stopped.get(page));
  const seen = await page.evaluate(() => ({ title: document.title, text: (document.body?.innerText ?? "").slice(0, 800) })).catch(() => ({}));
  const status = response?.status() ?? null;
  const answered = [page.url(), response?.url(), url].find((at) => at && /^https?:/.test(at)) ?? url;
  const why = refusal({ status, headers: response?.headers(), ...seen });
  if (why) refuse(new Refused(url, answered, why, status));
  const error = refusalOf(url, answered);
  if (!error) return;
  // A page can move on to a site that has refused by itself; then the site that sent us there is not asked again either.
  if (error.record.sites.length) refused.set(siteOf(url), error);
  throw error;
}

/**
 * page.goto that ends at a refusal. It looks before the wait, so that a challenge gets no time to solve itself, and
 * again after it. A site that refused once in this run, or is on the list, is not asked.
 * @param {import("playwright-core").Page} page
 * @param {string} url
 * @param {NonNullable<Parameters<import("playwright-core").Page["goto"]>[1]> & { wait?: number }} [options]
 */
export async function openUrl(page, url, { wait = 0, ...options } = {}) {
  const before = await beforeOpening(url);
  if (before) throw before;
  stopped.delete(page);
  // Chrome puts its own error page where a stopped one was, and that can cut in on the next address: asked for again, a few times.
  const go = (left = 3) => page.goto(url, options).catch(async (error) => {
    if (!left || stopped.has(page) || !/interrupted by another navigation to "chrome-error:/.test(error.message)) throw error;
    await page.waitForTimeout(150);
    return go(left - 1);
  });
  const response = await go()
    .catch((error) => { throw stopped.has(page) ? ledTo(url, stopped.get(page)) : error; });
  await checkRefusal(page, response, url);
  if (wait) {
    await page.waitForTimeout(wait);
    await checkRefusal(page, response, url);
  }
  return response;
}

/**
 * fetch() for the tools that read a site without a browser. It follows redirects itself, asks before each step, and throws
 * Refused instead of going on to a site that refuses.
 * @param {string} url
 * @param {RequestInit} [options]
 */
export async function fetchUrl(url, options = {}) {
  for (let at = url, steps = 0; steps <= 20; steps++) {
    const before = await beforeOpening(at, url);
    if (before) throw before;
    const response = await fetch(at, { ...options, redirect: "manual" });
    const next = [301, 302, 303, 307, 308].includes(response.status) && response.headers.get("location");
    if (!next) return response;
    await response.body?.cancel();
    at = new URL(next, at).href;
  }
  throw new Error(`${url}: more than 20 redirects`);
}
