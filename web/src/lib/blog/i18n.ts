/**
 * Blog chrome copy, per locale.
 *
 * Post bodies come from src/content/blog; this is everything around them —
 * headings, labels, the CTA. Written per locale rather than translated, so the
 * Korean reads like Korean instead of like an English sentence in Korean words.
 */

import type { PostLocale } from "./locales";

export interface BlogChrome {
  /** <html lang> equivalent for the article, and the date formatting locale. */
  dateLocale: string;
  indexTitle: string;
  indexIntro: string;
  /** aria-label of the home's topic chips, and their first chip. */
  topicsLabel: string;
  allTopics: string;
  allPosts: string;
  /**
   * Label of a link that opens this locale's edition, written in this locale ("Read in English"):
   * the accessible name of the language switch on another locale's page.
   */
  readInThisLocale: string;
  /**
   * This locale's short code: the text of the language switch that leads here, and the badge on a
   * card in another locale's index whose post is shown in this locale.
   */
  localeShort: string;
  ctaTitle: string;
  ctaLink: string;
  feedLabel: string;
}

export const BLOG_CHROME: Record<PostLocale, BlogChrome> = {
  ko: {
    dateLocale: "ko-KR",
    indexTitle: "oh-my-design 블로그",
    indexIntro:
      "실제 서비스의 컬러, 타이포그래피, 디자인 시스템을 살펴보고, AI로 화면을 만드는 이야기를 씁니다.",
    topicsLabel: "주제",
    allTopics: "전체",
    allPosts: "글 목록",
    readInThisLocale: "한국어로 읽기",
    localeShort: "KO",
    ctaTitle: "직접 해보기",
    ctaLink: "CLI가 에이전트에게 무엇을 주는지 →",
    feedLabel: "RSS",
  },
  en: {
    dateLocale: "en-US",
    indexTitle: "oh-my-design Blog",
    indexIntro:
      "We look at the color, typography and design systems of real products, and write about building interfaces with AI.",
    topicsLabel: "Topics",
    allTopics: "All",
    allPosts: "All posts",
    readInThisLocale: "Read in English",
    localeShort: "EN",
    ctaTitle: "Try it",
    ctaLink: "What the CLI gives your agent →",
    feedLabel: "RSS",
  },
  // Written in です・ます, labels as nouns; ブログ and 使い方 are the /ja landing's own words
  // (components/brand-a/copy/ja.ts), and like that copy no space is typed between Latin and
  // Japanese: the page's text-autospace adds it.
  ja: {
    dateLocale: "ja-JP",
    indexTitle: "oh-my-designブログ",
    indexIntro:
      "実在するサービスのカラー、タイポグラフィ、デザインシステムを読み解き、AIで画面をつくる話を書いています。",
    topicsLabel: "トピック",
    allTopics: "すべて",
    allPosts: "記事一覧",
    readInThisLocale: "日本語版",
    localeShort: "JA",
    ctaTitle: "使い方",
    ctaLink: "CLIがエージェントに渡すもの →",
    feedLabel: "RSS",
  },
};

/** Publication date, formatted for the reader's locale. Always UTC. */
export function formatPostDate(iso: string, locale: PostLocale): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(BLOG_CHROME[locale].dateLocale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
