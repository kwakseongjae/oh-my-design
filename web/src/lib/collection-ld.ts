/** A page that collects things, as search engines and agents read it: what it is, and what is on it in the page's order. */
import type { PageLocale } from "@/components/kit/paths";
import { SITE_ORIGIN } from "@/lib/site";

export const collectionLd = ({ name, description, path, locale, items }: {
  name: string;
  description: string;
  path: string;
  locale: PageLocale;
  items: readonly { name: string; path?: string }[];
}) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name,
  description,
  url: `${SITE_ORIGIN}${path}`,
  inLanguage: locale,
  isPartOf: { "@type": "WebSite", name: "oh-my-design", url: SITE_ORIGIN },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, ...(item.path ? { url: `${SITE_ORIGIN}${item.path}` } : {}) })),
  },
});
