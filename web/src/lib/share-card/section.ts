/** The share pictures of the home and of the pages that collect things, made by scripts/build-share-cards.mjs. */
import data from "@/data/share-cards.json";
import type { SiteLocale } from "@/lib/i18n/site-locales";

type Cards = typeof data.cards;
export type ShareCardKey = keyof Cards;
export interface ShareImage { url: string; width: number; height: number; alt: string }

const ORIGIN = "https://oh-my-design.kr";
/** In a language the picture was not made in, the home's; and English where there is not even that. */
export function shareImage(card: ShareCardKey, locale: SiteLocale = "en"): ShareImage {
  const own = (key: ShareCardKey) => (data.cards[key] as Partial<Record<SiteLocale, string[]>>)[locale];
  const [key, lang, lines] = own(card) ? [card, locale, own(card)!] as const : own("home") ? ["home", locale, own("home")!] as const : ["home", "en", data.cards.home.en] as const;
  return { url: `${ORIGIN}/og/${key}-${lang}.jpg?v=${data.edition}`, width: 1200, height: 630, alt: `oh-my-design: ${lines.join(lang === "ja" || lang === "zh-tw" ? "" : " ")}` };
}
