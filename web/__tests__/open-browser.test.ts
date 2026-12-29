/**
 * The measuring tools say what they are (2026-12-29). Nine of them had switched off Chrome's automation flag and posed as
 * an ordinary Chrome, and sites that refuse automated readers were read that way without anyone noticing.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join, resolve } from "node:path";
import type { Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openUrl, refusal, Refused, siteOf } from "../scripts/lib/open-browser.mjs";

const ROOT = resolve(__dirname, "../..");

const HIDING: [string, RegExp][] = [
  ["switches off the automation flag", /AutomationControlled|enable-automation|ignoreDefaultArgs/],
  ["patches navigator.webdriver", /defineProperty\([^)]*navigator[^)]*webdriver|navigator\.webdriver\s*=[^=]/],
  ["uses a stealth package", /(?:puppeteer|playwright)-extra|stealth-plugin/],
  ["sends the user agent of an ordinary browser", /Mozilla\/5\.0 \((?:Macintosh|Windows|X11|Linux|iPhone|iPad)/],
  ["overrides the browser's user agent", /userAgent:\s*["'`A-Z]|setUserAgent\w*\(|--user-agent|\bdevices\[/],
];
const hidingIn = (code: string) => HIDING.filter(([, pattern]) => pattern.test(code)).map(([what]) => what);

const NOT_A_READER = new Set([
  // Built from web/scripts/capture-reference-evidence.ts, with the whole of Playwright in it.
  "skills/omd-reference-capture/scripts/capture-reference-evidence.mjs",
  // Drives the user's own claude.ai window, and reads no site for the catalog.
  "skills/claude-design/scripts/drive_claude_design.cjs",
]);

describe("measuring tools do not hide", () => {
  const tools = execFileSync("git", ["ls-files", "scripts", "web/scripts", "skills"], { cwd: ROOT, encoding: "utf8" })
    .split("\n").filter((path) => /\.(?:[cm]?js|ts|py|sh)$/.test(path) && !NOT_A_READER.has(path));

  it("no script hides that it is automated", () => {
    expect(tools.length).toBeGreaterThan(200);
    expect(tools.flatMap((path) => hidingIn(readFileSync(join(ROOT, path), "utf8")).map((what) => `${path} ${what}`))).toEqual([]);
  });

  it("would see each way of hiding", () => {
    for (const code of [
      'args: ["--disable-blink-features=AutomationControlled"]',
      'Object.defineProperty(navigator, "webdriver", { get: () => undefined })',
      'import { chromium } from "playwright-extra";',
      'const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36";',
      "newContext({ userAgent: UA })",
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
    expect(refusal({ status: 500 })).toBeNull();
    expect(refusal({ status: 200, title: "How we built our sign-up", text: `We dropped the captcha. ${"More words. ".repeat(80)}` })).toBeNull();
  });

  it("holds for the whole site, and not for its neighbours on a shared host", () => {
    expect(siteOf("https://www.example.co.kr/a")).toBe(siteOf("https://shop.example.co.kr/"));
    expect(siteOf("https://www.example.com/")).toBe("example.com");
    expect(siteOf("https://one.com/")).not.toBe(siteOf("https://two.com/"));
    expect(siteOf("https://one.github.io/")).not.toBe(siteOf("https://two.github.io/"));
  });

  describe("ends the reading", () => {
    let server: Server, base: string;
    const asked: string[] = [];
    beforeAll(async () => {
      server = createServer((request, response) => { asked.push(request.url ?? ""); response.writeHead(403).end("no"); });
      await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
      base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });
    afterAll(() => new Promise((done) => server.close(done)));

    it("before the wait, and without asking the site a second time", async () => {
      let waited = false;
      const page = {
        goto: async (url: string) => { const answer = await fetch(url); return { status: () => answer.status, headers: () => ({}) }; },
        evaluate: async () => ({ title: "", text: "no" }),
        waitForTimeout: async () => { waited = true; },
      } as unknown as Page;
      const first = await openUrl(page, `${base}/first`, { wait: 5000 }).catch((error: unknown) => error);
      expect(first).toBeInstanceOf(Refused);
      expect((first as Refused).message).toBe("127.0.0.1 refuses an automated browser (HTTP 403); its reading ends here");
      expect(waited).toBe(false);
      await expect(openUrl(page, `${base}/second`)).rejects.toBeInstanceOf(Refused);
      expect(asked).toEqual(["/first"]);
    });
  });
});
