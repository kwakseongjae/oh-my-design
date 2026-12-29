import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getAllPosts, getPost, getPostLocales, POST_LOCALES } from "@/lib/blog/posts";
import { siteHref } from "@/lib/site";
import { renderArticle } from "./article-markdown";
import { BlogPostView } from "./post-view";

describe("service strip", () => {
  const body = `
[editorial name](https://oh-my-design.kr/ko/design-systems/musinsa#use)
[elsewhere](https://example.org/design-systems/wanted)
[unknown](/design-systems/unknown-test-service)
[repeat](/design-systems/musinsa?test=1)

<!-- [example](/design-systems/karrot) -->
\`[example](/design-systems/baemin)\`

| Service |
| --- |
| [T][ref] |

[ref]: https://oh-my-design.kr/design-systems/toss/
`;
  it("follows real links in reading order and uses the registry for names and localized targets", () => {
    const post = getPost("baemin-typography-decisions")!;
    expect(renderArticle({ ...post, locale: "ko", body }).services).toEqual([
      { name: "무신사", href: siteHref("/ko/design-systems/musinsa") },
      { name: "토스", href: siteHref("/ko/design-systems/toss") },
    ]);
    expect(renderArticle({ ...post, locale: "en", body }).services).toEqual([
      { name: "Musinsa", href: siteHref("/design-systems/musinsa") },
      { name: "Toss", href: siteHref("/design-systems/toss") },
    ]);
  });

  it("gives formatted and repeated headings distinct addresses", () => {
    const post = getPost("baemin-typography-decisions")!;
    const result = renderArticle({ ...post, body: "## **한글** 제목\n\n## 한글 제목\n\n### 작은 제목" });
    expect(result.headings.map((h) => h.id)).toEqual(["section-한글-제목", "section-한글-제목-2"]);
    expect(renderToStaticMarkup(result.body)).toContain('id="section-작은-제목"');
  });
});

for (const locale of POST_LOCALES) {
  for (const post of getAllPosts(locale)) {
    it(`renders ${post.slug}/${locale} with its own sections and one closing link`, () => {
      const html = renderToStaticMarkup(
        <BlogPostView post={post} locale={locale} availableLocales={getPostLocales(post.slug)} />,
      );
      const data = post.slug.startsWith("korean-");
      for (const key of ["post-answer", "post-record"]) {
        expect(html.includes(`post-box ${key}`)).toBe(data);
      }
      expect(html.includes("post-box post-services")).toBe(renderArticle({ ...post, locale }).services.length > 0);
      if (data) {
        const { answer, measurement } = post;
        expect(answer?.value).toBe(post.slug.includes("body-text") ? "16px" : "35.5%");
        expect(post.body).not.toContain(answer!.text);
        expect(answer?.figure).toContain("<picture>");
        expect(html.split(answer!.text)).toHaveLength(2);
        expect(html.split(answer!.figure!.match(/<img src="([^"]+)"/)![1])).toHaveLength(2);
        expect(html).toContain(measurement!.calculation);
      }
      const closing = html.split('class="post-box post-connect"')[1].split("</footer>")[0];
      expect(closing.match(/<a /g)).toHaveLength(1);
      expect(closing).toContain(siteHref(locale === "ko" ? "/ko/connect" : "/connect"));
    });
  }
}
