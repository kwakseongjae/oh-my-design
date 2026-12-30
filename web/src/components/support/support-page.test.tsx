import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import sitemap from "@/app/sitemap";
import { CONTACT_EMAIL } from "@/components/brand-a/copy/r11-chrome";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { GITHUB_URL } from "@/components/brand-a/site-header";
import { CONNECT_PATH } from "@/components/kit/paths";
import { SUPPORT_COPY } from "./copy";
import { supportMetadata } from "./metadata";
import { SupportPage } from "./support-page";

const render = (locale: "en" | "ko") => renderToStaticMarkup(<SupportPage locale={locale} />);
const mainOf = (html: string) => html.split("<main")[1].split("</main>")[0];

describe("the support page", () => {
  it("renders one h1, six cells, and distinct accessible names in both languages", () => {
    for (const locale of ["en", "ko"] as const) {
      const html = render(locale);
      const main = mainOf(html);
      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
      expect(main.match(/class="kit-card"/g)).toHaveLength(6);
      expect(main).toContain(`href="${CONNECT_PATH[locale]}"`);

      const mailLinks = [...main.matchAll(/<a[^>]+href="mailto:([^"]+)"[^>]*>/g)];
      expect(mailLinks).toHaveLength(6);
      for (const [tag, target] of mailLinks) {
        expect(target.startsWith(`${CONTACT_EMAIL}?subject=`)).toBe(true);
        const subject = decodeURIComponent(target.split("?subject=")[1]);
        expect(subject.length).toBeGreaterThan(0);
        expect(tag).toMatch(/aria-label="[^"]+"/);
      }

      const labels = [...main.matchAll(/aria-label="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(labels).size).toBe(labels.length);
    }
  });

  it("links only to GitHub issue templates that exist on disk", () => {
    const templateDir = path.resolve(process.cwd(), "..", ".github", "ISSUE_TEMPLATE");
    for (const locale of ["en", "ko"] as const) {
      const main = mainOf(render(locale));
      const templates = SUPPORT_COPY[locale].cells.flatMap((c) =>
        c.actions.filter((a) => a.kind === "github").map((a) => a.template),
      );
      expect(templates).toHaveLength(3);
      for (const template of templates) {
        expect(fs.existsSync(path.join(templateDir, template)), template).toBe(true);
        const expected = `${GITHUB_URL}/issues/new?template=${template}`;
        const match = main.match(new RegExp(`<a[^>]+href="${expected.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`));
        expect(match, template).not.toBeNull();
        expect(match![0]).toContain('target="_blank"');
        expect(match![0]).toContain('rel="noopener noreferrer"');
      }
    }
  });

  it("declares the complete hreflang pair and appears in the sitemap", () => {
    const languages = { en: "/support", ko: "/ko/support", "x-default": "/support" };
    expect(supportMetadata("en").alternates).toEqual({ canonical: "/support", languages });
    expect(supportMetadata("ko").alternates).toEqual({ canonical: "/ko/support", languages });

    const routes = sitemap();
    const en = routes.find((r) => r.url === "https://oh-my-design.kr/support");
    const ko = routes.find((r) => r.url === "https://oh-my-design.kr/ko/support");
    const absLanguages = {
      en: "https://oh-my-design.kr/support",
      ko: "https://oh-my-design.kr/ko/support",
      "x-default": "https://oh-my-design.kr/support",
    };
    expect(en?.alternates?.languages).toEqual(absLanguages);
    expect(ko?.alternates?.languages).toEqual(absLanguages);
    expect(en).not.toHaveProperty("lastModified");
    expect(ko).not.toHaveProperty("lastModified");
  });

  it("is the last item of the footer Product column in all four languages", () => {
    const cases = [
      { locale: "en", label: "Contact", href: "/support" },
      { locale: "ko", label: "문의하기", href: "/ko/support" },
      { locale: "ja", label: "お問い合わせ", href: "/support" },
      { locale: "zh-tw", label: "聯絡我們", href: "/support" },
    ] as const;

    for (const { locale, label, href } of cases) {
      const html = renderToStaticMarkup(<SiteFooterA locale={locale} current={locale} />);
      const productCol = html.split('id="sq-foot-product"')[1].split("</nav>")[0];
      const items = [...productCol.matchAll(/<li>(<a[^>]+>[^<]+<\/a>)<\/li>/g)].map((m) => m[1]);
      const last = items.at(-1);
      expect(last, locale).toContain(`href="${href}"`);
      expect(last, locale).toContain(`>${label}</a>`);
    }
  });
});
