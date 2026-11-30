/**
 * /blog/ja — Japanese index. On the blog host: /ja. It exists once a post has a Japanese edition
 * (getBlogLocales); until then it is a 404 and no other page links to it.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndexView } from "@/components/blog/index-view";
import { blogIndexMetadata } from "@/lib/blog/metadata";
import { getBlogLocales } from "@/lib/blog/posts";

export const metadata: Metadata = blogIndexMetadata("ja");

export default function BlogIndexJaPage() {
  if (!getBlogLocales().includes("ja")) notFound();
  return <BlogIndexView locale="ja" />;
}
