import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { describe, expect, it } from "vitest";
import { REGISTRY } from "@/data/registry.generated";
import { fullText } from "./full-text";

const file = (id: string) => readFileSync(join(process.cwd(), "references", id, "DESIGN.md"), "utf8");
const drawn = (md: string) => renderToStaticMarkup(createElement("div", null, ...fullText(md))).slice(5, -6);
const usual = (md: string) => renderToStaticMarkup(createElement(ReactMarkdown, { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeRaw] }, md.replace(/^---\n[\s\S]*?\n---\n/, "")));

/** What may differ: the level of a heading, attributes that only style, how an address is escaped, a mail address as a link, and space between blocks. */
const bare = (html: string) => html
  .replace(/<(\/?)h[1-6]/g, "<$1h")
  .replace(/<a href="mailto:[^"]*">([^<]*)<\/a>/g, "$1")
  .replace(/href="([^"]*)"/g, (_, url: string) => { try { return `href="${decodeURI(url)}"`; } catch { return `href="${url}"`; } })
  .replace(/ (?:target|rel|class|style|start|align|title)="[^"]*"/g, "")
  .replace(/\s+/g, " ").replace(/ ?([<>]) ?/g, "$1");

/** The nine files of 2026-12-29 where the two differ: most for the reasons in the second test, two over the order or the number of marks. */
const CLOSER = ["coinbase", "jumpit", "krds", "melon", "moze", "replicate", "scatterlab", "spoqa", "wired"];

describe("the whole file as HTML", () => {
  it("is what the site's usual renderer makes of it", () => {
    for (const { id } of [...REGISTRY.filter(({ id }, i) => i % 12 === 0 && !CLOSER.includes(id)), ...["toss", "karrot", "apple", "line", "queenit"].map((id) => ({ id }))]) expect(bare(drawn(file(id))), id).toBe(bare(usual(file(id))));
  }, 120_000);

  it("keeps closer to what is written in three places", () => {
    // Bold that ends in a quotation mark before a Korean particle, and a tag a sentence speaks of.
    expect(drawn("요약하면 **\"읽기 쉽고\"**입니다.")).toBe("<p>요약하면 <strong>&quot;읽기 쉽고&quot;</strong>입니다.</p>");
    expect(drawn("- No <h1> on the home page. \"Model failed: <reason>.\"")).toBe("<ul><li>No &lt;h1&gt; on the home page. &quot;Model failed: &lt;reason&gt;.&quot;</li></ul>");
    // A link to a file that is not on this site is its words.
    expect(drawn("see [verification.md](verification.md)")).toBe("<p>see verification.md</p>");
  });

  it("links only to web addresses, and never inside a link", () => {
    expect(drawn("[a](javascript:alert(1)) <script>x</script>")).toBe("<p>a &lt;script&gt;x&lt;/script&gt;</p>");
    expect(drawn("[company, www.sionic.ai/en](https://www.sionic.ai/en)")).toBe('<p><a href="https://www.sionic.ai/en" target="_blank" rel="noopener noreferrer">company, www.sionic.ai/en</a></p>');
    expect(drawn("(https://a.com/b_(c); www.b.com)")).toContain('href="http://www.b.com"');
  });

  it("starts below the page's own headings and leaves out the notes for editors", () => {
    expect(drawn("---\nid: x\n---\n# Title\n<!-- verified -->\n## 1. Theme\ntext")).toBe("<h3>Title</h3><h4>1. Theme</h4><p>text</p>");
  });
});
