import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CONNECT_PATH } from "@/components/kit/paths";
import { TopBar } from "@/components/kit/top-bar";
import { BLOG_CHROME, formatPostDate } from "@/lib/blog/i18n";
import type { PostLocale } from "@/lib/blog/locales";
import type { BlogPost } from "@/lib/blog/posts";
import { topicsOf } from "@/lib/blog/topics";
import { blogIndexHref, blogPostHref, siteHref } from "@/lib/site";
import { renderArticle } from "./article-markdown";
import { BlogFooter } from "./blog-footer";
import { Contents } from "./contents";
import "./post.css";

export function BlogPostView({ post, locale, availableLocales }: {
  post: BlogPost;
  locale: PostLocale;
  availableLocales: PostLocale[];
}) {
  const t = BLOG_CHROME[locale];
  const hrefs = Object.fromEntries(availableLocales.map((l) => [l, blogPostHref(post.slug, l)]));
  const { answer, measurement } = post;
  const { body, figure, headings, services } = renderArticle(post);

  return (
    <>
      <TopBar locale={locale} section="blog" origin={siteHref("")} hrefs={hrefs} />
      <main id="main" className="kit post" lang={post.locale}>
        <article>
          <header className="post-meta">
            <Link href={blogIndexHref(locale)}><ArrowLeft aria-hidden /> {t.allPosts}</Link>
            <div>
              <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>
              {post.updated && <span>{t.updated} <time dateTime={post.updated}>{formatPostDate(post.updated, locale)}</time></span>}
              {topicsOf(post.tags).map((topic) => <span key={topic.id}>{topic.label[locale]}</span>)}            </div>
          </header>
          {headings.length > 0 && <Contents headings={headings} label={t.contents} />}
          <div className="post-content">
            <h1>{post.title}</h1>
            <p className="post-lede">{post.description}</p>
            {answer && (
              <section className="post-box post-answer" aria-label={t.answer}>
                <p className="post-label">{t.answer}</p>
                <p className="post-value">{answer.value}</p>
                <p className="post-finding">{answer.text}</p>
                {answer.note && <p className="post-note">{answer.note}</p>}
                {figure}
              </section>
            )}
            <div className="post-body">{body}</div>
            <footer>
              {services.length > 0 && (
                <section className="post-box post-services" aria-label={t.services}>
                  <p className="post-label">{t.services}</p>
                  <ul>{services.map(({ name, href }) => (
                    <li key={href}><a href={href}>{name}</a></li>
                  ))}</ul>
                </section>
              )}
              {measurement && (
                <section className="post-box post-record" aria-label={t.measurement}>
                  <p className="post-label">{t.measurement}</p>
                  <dl>
                    <dt>{t.measured}</dt><dd><time dateTime={measurement.date}>{formatPostDate(measurement.date, locale)}</time></dd>
                    <dt>{t.folder}</dt><dd><code>{measurement.folder}</code></dd>
                    <dt>{t.calculation}</dt><dd><code>{measurement.calculation}</code></dd>
                    <dt>{t.figures}</dt><dd><code>{measurement.figures}</code></dd>
                  </dl>
                </section>
              )}
              <div className="post-box post-connect">
                <p>{t.ctaTitle}</p>
                <Link href={siteHref(CONNECT_PATH[locale])}>{t.ctaLink} <ArrowRight aria-hidden /></Link>
              </div>
            </footer>
          </div>
        </article>
      </main>
      <BlogFooter locale={locale} />
    </>
  );
}
