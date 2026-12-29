/**
 * How a measuring tool here opens a browser, and how it reads a site that is not ours.
 *
 * The browser says what it is: no user agent of our choosing, no switch that hides automation, no patched
 * navigator.webdriver. A site that refuses such a browser is not read, neither again nor another way (2026-12-29; until
 * then these tools posed as an ordinary Chrome). web/__tests__/open-browser.test.ts fails when a tool hides again.
 */
import { chromium } from "playwright-core";

/** The installed Chrome under its own name, or the one at OMD_CHROME_PATH. */
export function launchBrowser({ headless = true, executablePath = process.env.OMD_CHROME_PATH } = {}) {
  return chromium.launch({ headless, ...(executablePath ? { executablePath } : { channel: "chrome" }) });
}

const REFUSING_STATUS = new Set([401, 403, 407, 429, 451]);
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

export class Refused extends Error {
  constructor(url, why, status = null) {
    super(`${new URL(url).hostname} refuses an automated browser (${why}); its reading ends here`);
    this.name = "Refused";
    this.status = status;
  }
}

/** The part of an address one owner holds: www.a.co.kr and shop.a.co.kr are both a.co.kr, a.github.io and b.github.io are two. */
export function siteOf(url) {
  const { hostname } = new URL(url);
  if (/\.(?:github\.io|notion\.site)$/.test(hostname)) return hostname;
  const labels = hostname.split(".");
  const [second, top] = labels.slice(-2);
  return labels.slice(/^(ac|co|com|edu|go|gov|ne|net|or|org)$/.test(second) && top?.length === 2 ? -3 : -2).join(".");
}

const refused = new Map();

/** Throws Refused when the page in front of us is a refusal, and remembers the site for the rest of this run. */
export async function checkRefusal(page, response, url) {
  const seen = await page.evaluate(() => ({ title: document.title, text: (document.body?.innerText ?? "").slice(0, 800) })).catch(() => ({}));
  const status = response?.status() ?? null;
  const why = refusal({ status, headers: response?.headers(), ...seen });
  if (!why) return;
  const error = new Refused(url, why, status);
  refused.set(siteOf(url), error);
  throw error;
}

/**
 * page.goto that ends at a refusal. It looks before the wait, so that a challenge gets no time to solve itself, and
 * again after it. A site that refused once in this run is not asked again.
 * @param {import("playwright-core").Page} page
 * @param {string} url
 * @param {NonNullable<Parameters<import("playwright-core").Page["goto"]>[1]> & { wait?: number }} [options]
 */
export async function openUrl(page, url, { wait = 0, ...options } = {}) {
  const before = refused.get(siteOf(url));
  if (before) throw before;
  const response = await page.goto(url, options);
  await checkRefusal(page, response, url);
  if (wait) {
    await page.waitForTimeout(wait);
    await checkRefusal(page, response, url);
  }
  return response;
}
