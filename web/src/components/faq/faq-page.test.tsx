import { existsSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { FAQ_COPY } from "./copy";
import { FaqPage } from "./faq-page";
import { faqMetadata } from "./metadata";

const render = (locale: "en" | "ko") => renderToStaticMarkup(<FaqPage locale={locale} />);
const words = (html: string) => html.replace(/<[^>]+>/g, "").replaceAll("&amp;", "&").replaceAll("&#x27;", "'");

describe("the questions", () => {
  it("are the same thirteen in both languages, the first one open", () => {
    const shape = (locale: "en" | "ko") => FAQ_COPY[locale].groups.map((g) => g.items.length);
    expect(shape("en")).toEqual(shape("ko"));
    for (const locale of ["en", "ko"] as const) {
      const html = render(locale).split("<main")[1].split("</main>")[0];
      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
      expect(html.match(/<details/g)).toHaveLength(13);
      expect(html.match(/<details open/g)).toHaveLength(1);
      expect(html).toContain(String(REFERENCE_COUNT));
    }
  });

  it("tell search engines exactly the answers the page shows", () => {
    for (const locale of ["en", "ko"] as const) {
      const html = render(locale), shown = words(html.split("</script>")[1]);
      const data = JSON.parse(html.split('<script type="application/ld+json">')[1].split("</script>")[0]);
      expect(data["@type"]).toBe("FAQPage");
      expect(data.mainEntity).toHaveLength(13);
      for (const { name, acceptedAnswer } of data.mainEntity) {
        expect(shown, name).toContain(name);
        expect(shown, name).toContain(acceptedAnswer.text);
        expect(acceptedAnswer.text, name).not.toMatch(/[`[\]]/);
      }
    }
  });

  it("link only to pages in the reader's language that exist", () => {
    for (const locale of ["en", "ko"] as const) {
      for (const [, path] of render(locale).split("<main")[1].split("</main>")[0].matchAll(/href="(\/[^"]*)"/g)) {
        if (locale === "ko") expect(path).toMatch(/^\/ko\/|\/ko$/);
        expect(existsSync(join(process.cwd(), "src/app", path.startsWith("/ko/") ? "(ko)" : "(en)", path, "page.tsx")), path).toBe(true);
      }
    }
  });

  it("name each other as language versions, on the page and in the sitemap", () => {
    const languages = { en: "/faq", ko: "/ko/faq", "x-default": "/faq" };
    for (const [locale, path] of [["en", "/faq"], ["ko", "/ko/faq"]] as const) {
      expect(faqMetadata(locale).alternates).toEqual({ canonical: path, languages });
      expect(sitemap().find((r) => r.url === `https://oh-my-design.kr${path}`)?.alternates?.languages).toMatchObject({ ko: "https://oh-my-design.kr/ko/faq" });
    }
  });
});
