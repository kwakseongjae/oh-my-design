/**
 * Post detail, rendered once per locale.
 */

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { BlogFooter } from "./blog-footer";
import { BlogHeader } from "./blog-header";
import { BLOG_CHROME, formatPostDate } from "@/lib/blog/i18n";
import type { PostLocale } from "@/lib/blog/locales";
import type { BlogPost } from "@/lib/blog/posts";
import { blogIndexHref, blogPostHref, siteHref } from "@/lib/site";
import { docsHref } from "@/lib/docs/locales";
import { topicsOf } from "@/lib/blog/topics";

export function BlogPostView({
  post,
  locale,
  availableLocales,
}: {
  post: BlogPost;
  /** The locale of the *route* — may differ from the post's own locale. */
  locale: PostLocale;
  availableLocales: PostLocale[];
}) {
  const chrome = BLOG_CHROME[locale];
  const switchTo = availableLocales
    .filter((l) => l !== locale)
    .map((l) => ({ locale: l, href: blogPostHref(post.slug, l) }));
  const japanese = post.locale === "ja";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <BlogHeader locale={locale} switchTo={switchTo} />

      {/* Korean posts break between words, not syllables (/hangul HG-10: keep-all, paired with
          overflow-wrap so a long token still wraps; klreq §7.1.1 allows it for the whole document).
          Table cells take break-word instead of anywhere (HG-9: "break-word where min-content must
          stay intact"), so a column grows to its longest word and the table's own overflow-x
          wrapper scrolls, rather than splitting 프로|젝트. Scoped to Korean: keep-all would make
          Chinese or Japanese runs unbreakable. A Japanese post takes bp-ja instead (post-ja.css, loaded
          by the (blog-ja) root layout): its face, size, leading and line breaking.
          A <picture> written into a post is a figure; the paragraph right after it is its caption.
          The space before ${ matters: Tailwind reads a class that touches ${ as one unknown token and writes no rule for it. */}
      <article
        id="main"
        className={`mx-auto w-full min-w-0 max-w-3xl px-4 pt-12 pb-24 [overflow-wrap:anywhere] sm:px-6 [&_picture]:mt-8 [&_picture]:block [&_picture+p]:mt-3 [&_picture+p]:mb-8 [&_picture+p]:text-[13px] [&_picture+p]:text-muted-foreground ${post.locale === "ko" ? "[word-break:keep-all] [&_td]:[overflow-wrap:break-word] [&_th]:[overflow-wrap:break-word]" : japanese ? "bp-ja" : ""}`}
        lang={post.locale}
      >
        <Link
          href={blogIndexHref(locale)}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> {chrome.allPosts}
        </Link>

        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <time
            dateTime={post.date}
            className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
          >
            {formatPostDate(post.date, locale)}
          </time>
          {topicsOf(post.tags).map((topic) => (
            <span
              key={topic.id}
              className="rounded-full border border-border/60 px-2 py-0.5 text-[10px] text-muted-foreground"
            >
              {topic.label[locale]}
            </span>
          ))}
        </div>

        <h1
          className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
          style={japanese ? undefined : { fontFamily: "var(--sq-f-en)" }}
        >
          {post.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{post.description}</p>

        <hr className="my-8 border-border/60" />

        <Markdown content={post.body} />

        <div className="mt-12 rounded-xl border border-border/60 bg-card/30 p-5">
          <p className="text-sm font-semibold">{chrome.ctaTitle}</p>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-foreground/[0.04] p-4 font-mono text-[13px]">
            npx oh-my-design-cli@latest
          </pre>
          <Link
            href={siteHref(docsHref(locale))}
            className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
          >
            {chrome.ctaLink}
          </Link>
        </div>
      </article>

      <div className="mt-auto">
        <BlogFooter locale={locale} />
      </div>
    </div>
  );
}
