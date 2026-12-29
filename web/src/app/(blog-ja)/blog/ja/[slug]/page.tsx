/**
 * /blog/ja/[slug] — post detail in Japanese. On the blog host: /ja/<slug>.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogPostView } from "@/components/blog/post-view";
import { getAllPosts, getPost, getPostLocales } from "@/lib/blog/posts";
import { blogPostJsonLd, blogPostMetadata } from "@/lib/blog/metadata";

export function generateStaticParams() {
  return getAllPosts("ja").map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return blogPostMetadata(slug, "ja");
}

export default async function BlogPostJaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug, "ja");
  if (!post) notFound();

  const jsonLd = blogPostJsonLd(slug, "ja");

  return (
    <>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
      <BlogPostView post={post} locale="ja" availableLocales={getPostLocales(slug)} />
    </>
  );
}
