import type { Element, Root } from "hast";
import renderMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { articleServices } from "@/lib/blog/services.server";
import type { BlogPost } from "@/lib/blog/posts";

function headingText(element: Element): string {
  return element.children.map((child) =>
    child.type === "text" ? child.value : child.type === "element" ? headingText(child) : "",
  ).join("");
}

/** Index the same sanitized tree that becomes HTML, including GFM tables and reference
 * links. A link or heading inside a code example or an editorial comment never enters it. */
export function renderArticle(post: BlogPost) {
  const headings: { id: string; text: string }[] = [];
  const ids = new Set<string>();
  const links: string[] = [];

  function index(tree: Root | Element) {
    for (const node of tree.children) {
      if (node.type !== "element") continue;
      if (node.tagName === "a" && typeof node.properties.href === "string") {
        links.push(node.properties.href);
      }
      if (/^h[2-6]$/.test(node.tagName)) {
        const text = headingText(node).trim();
        const slug = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
        const base = `section-${slug || "heading"}`;
        let id = base;
        for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
        node.properties.id = id;
        ids.add(id);
        if (node.tagName === "h2") headings.push({ id, text });
      }
      index(node);
    }
  }

  const render = (children: string) => renderMarkdown({
    children,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeRaw, rehypeSanitize, () => index],
    components: {
      a: ({ href, children, title }) => (
        <a href={href} title={title} {...(href?.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>
          {children}
        </a>
      ),
      table: ({ children }) => <div className="post-table"><table>{children}</table></div>,
    },
  });
  const figure = post.answer?.figure && render(post.answer.figure);
  const body = render(post.body);
  return { figure, body, headings, services: articleServices(links, post.locale) };
}
