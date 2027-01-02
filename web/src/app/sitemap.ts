import type { MetadataRoute } from "next";
import { REFERENCE_QUALITY_BY_ID } from "@/data/reference-quality.generated";
import { REGISTRY } from "@/data/registry.generated";
import iconFiles from "@/data/brand-icons.json";
import logoFiles from "@/data/brand-logos.json";
import { ENGLISH_REFERENCE_IDS } from "@/lib/references/editorial";
import { PART_BRANDS } from "@/lib/parts/kinds";
import { lastRead } from "@/lib/references/read-days.server";
import { DOC_LOCALES, DOC_PAGES, docsHref } from "@/lib/docs/locales";
import { getAllPosts, lastModified } from "@/lib/blog/posts";
import { getChangelog } from "@/lib/changelog";
import { BLOG_ON_SUBDOMAIN, blogIndexUrl, blogPostUrl } from "@/lib/site";
import { LANDING_LANGUAGE_ALTERNATES, SITE_LOCALES, SITE_LOCALE_META } from "@/lib/i18n/site-locales";
import { hasKoDetailId } from "@/lib/i18n/ko-detail.server";
import { KO_CATALOG_PATH, koDetailPath } from "@/lib/i18n/ko-detail";
import { HANGUL_PATH } from "@/components/hangul/copy";
import { HANGUL_LANGUAGES } from "@/components/hangul/metadata";
import { CONNECT_LANGUAGES } from "@/components/connect/metadata";
import { COMPONENTS_LANGUAGES } from "@/components/components-page/metadata";
import { COMPONENTS_PATH, CONNECT_PATH, FAQ_PATH, LOGOS_PATH, SUPPORT_PATH } from "@/components/kit/paths";
import { FAQ_LANGUAGES } from "@/components/faq/metadata";
import { LOGOS_LANGUAGES } from "@/components/logos/metadata";
import { SUPPORT_LANGUAGES } from "@/components/support/metadata";
import { TRY_PATH } from "@/components/try/copy";
import { MOTION_PATH } from "@/components/motion/copy";
import { SCREENS_PATH, screensServicePath } from "@/components/screens/copy";
import { publicManifest } from "@/lib/screens/public.server";
import { screensPublished } from "@/lib/screens/source.server";
import { screenServiceIds } from "@/lib/screens/gallery.server";

const siteUrl = "https://oh-my-design.kr";

const LANDING_ALTERNATES_ABS: Record<string, string> = Object.fromEntries(
  Object.entries(LANDING_LANGUAGE_ALTERNATES).map(([lang, path]) => [lang, path === "/" ? siteUrl : `${siteUrl}${path}`]),
);

const ARCHIVE_ALTERNATES: Record<string, string> = {
  en: `${siteUrl}/design-systems`,
  ko: `${siteUrl}${KO_CATALOG_PATH}`,
  "x-default": `${siteUrl}/design-systems`,
};

// The /hangul launch page pair (components/hangul/metadata.ts): Korean is the default, English x-default.
const HANGUL_ALTERNATES: Record<string, string> = Object.fromEntries(
  Object.entries(HANGUL_LANGUAGES).map(([lang, path]) => [lang, `${siteUrl}${path}`]),
);

const absolute = (languages: Readonly<Record<string, string>>): Record<string, string> =>
  Object.fromEntries(Object.entries(languages).map(([lang, path]) => [lang, `${siteUrl}${path}`]));

const CONNECT_ALTERNATES = absolute(CONNECT_LANGUAGES);
const COMPONENTS_ALTERNATES = absolute(COMPONENTS_LANGUAGES);
const LOGOS_ALTERNATES = absolute(LOGOS_LANGUAGES);
const SUPPORT_ALTERNATES = absolute(SUPPORT_LANGUAGES);
const FAQ_ALTERNATES = absolute(FAQ_LANGUAGES);

/** The newest of some days, or nothing at all: a field left out says less than a wrong one. */
const newest = (days: readonly (string | null | undefined)[]): { lastModified?: Date } => {
  const last = days.filter((d): d is string => Boolean(d)).sort().at(-1);
  return last ? { lastModified: new Date(last) } : {};
};

/**
 * `lastModified` is the day a page's own content last changed, from the data it shows. Pages of plain words have none on
 * record and say none: a build is not a change (every deployment used to make the whole site look new).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // A list changes when a company joins it.
  const listed = newest(REGISTRY.map((r) => r.added));

  const staticRoutes: MetadataRoute.Sitemap = [
    // The four landing locales name each other (and x-default) as hreflang
    // alternates, here as xhtml:link and in each page's <head>.
    ...SITE_LOCALES.map((l) => ({
      url: SITE_LOCALE_META[l].path === "/" ? siteUrl : `${siteUrl}${SITE_LOCALE_META[l].path}`,
      changeFrequency: "weekly" as const,
      priority: l === "en" ? 1 : 0.95,
      alternates: { languages: LANDING_ALTERNATES_ABS },
    })),
    {
      url: `${siteUrl}/design-systems`,
      ...listed,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: { languages: ARCHIVE_ALTERNATES },
    },
    {
      url: `${siteUrl}${KO_CATALOG_PATH}`,
      ...listed,
      changeFrequency: "weekly",
      priority: 0.88,
      alternates: { languages: ARCHIVE_ALTERNATES },
    },
    ...[HANGUL_PATH.ko, HANGUL_PATH.en].map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.85,
      alternates: { languages: HANGUL_ALTERNATES },
    })),
    ...[CONNECT_PATH.en, CONNECT_PATH.ko].map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.85,
      alternates: { languages: CONNECT_ALTERNATES },
    })),
    // In Korean only, so it names no other version; its sheet to print is not listed.
    { url: `${siteUrl}${TRY_PATH}`, changeFrequency: "monthly", priority: 0.85 },
    // In Korean only too: it is made of Korean words for how things move.
    { url: `${siteUrl}${MOTION_PATH}`, changeFrequency: "monthly", priority: 0.85 },
    ...[SUPPORT_PATH.en, SUPPORT_PATH.ko].map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: SUPPORT_ALTERNATES },
    })),
    ...[COMPONENTS_PATH.en, COMPONENTS_PATH.ko].map((path) => ({
      url: `${siteUrl}${path}`,
      ...newest(PART_BRANDS.map(lastRead)),
      changeFrequency: "monthly" as const,
      priority: 0.85,
      alternates: { languages: COMPONENTS_ALTERNATES },
    })),
    ...[LOGOS_PATH.en, LOGOS_PATH.ko].map((path) => ({
      url: `${siteUrl}${path}`,
      ...newest([logoFiles.generated_at, iconFiles.generated_at]),
      changeFrequency: "monthly" as const,
      priority: 0.85,
      alternates: { languages: LOGOS_ALTERNATES },
    })),
    ...[FAQ_PATH.en, FAQ_PATH.ko].map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.85,
      alternates: { languages: FAQ_ALTERNATES },
    })),
    {
      url: `${siteUrl}/what-is-design-md`,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/changelog`,
      ...newest(getChangelog().map((e) => e.date)),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/alternatives`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const cliDocsRoutes: MetadataRoute.Sitemap = DOC_LOCALES.flatMap((locale) =>
    DOC_PAGES.map((page) => ({
      url: `${siteUrl}${docsHref(locale, page)}`,
      changeFrequency: "weekly" as const,
      priority: page === "overview" ? 0.94 : 0.82,
    })),
  );

  const evolutionRoutes: MetadataRoute.Sitemap = ENGLISH_REFERENCE_IDS.map((id) => ({
    url: `${siteUrl}/design-systems/${id}/evolution`,
    ...newest([lastRead(id)]),
    changeFrequency: "monthly" as const,
    priority: 0.78,
  }));

  // Once the blog is on its own host it publishes its own sitemap: a sitemap
  // may only list URLs on the host that serves it. Until then the blog lives
  // here and belongs in this one.
  const blogRoutes: MetadataRoute.Sitemap = BLOG_ON_SUBDOMAIN
    ? []
    : [
        {
          url: blogIndexUrl(),
          ...newest(getAllPosts().map(lastModified)),
          changeFrequency: "weekly" as const,
          priority: 0.75,
        },
        // post.locale, not the canonical default: a post with no Korean
        // version redirects from its Korean URL, and a sitemap that lists a
        // redirect is asking the crawler to discard the entry.
        ...getAllPosts().map((post) => ({
          url: blogPostUrl(post.slug, post.locale),
          lastModified: new Date(`${post.date}T00:00:00Z`),
          changeFrequency: "monthly" as const,
          priority: 0.7,
        })),
      ];

  // lastModified is the last day a value of the reference was read (lib/references/read-days.server.ts), left out
  // where no value has one; priority comes from computed quality.
  // A reference with a Korean page (lib/i18n/ko-detail.ts) lists both URLs, each
  // naming the pair (and x-default → English) as xhtml:link alternates, matching
  // the hreflang in both pages' <head>. Others keep a single English entry.
  const referenceRoutes: MetadataRoute.Sitemap = REGISTRY.flatMap(
    ({ id }) => {
      const quality = REFERENCE_QUALITY_BY_ID[id];
      const priority = quality?.status === "verified_v2" ? 0.85 : quality?.status === "partial" ? 0.75 : 0.6;
      const en = `${siteUrl}/design-systems/${id}`;
      const base = {
        ...newest([lastRead(id)]),
        changeFrequency: quality?.status === "legacy_snapshot" ? "yearly" as const : "monthly" as const,
        priority,
      };
      if (!hasKoDetailId(id)) return [{ url: en, ...base }];
      const ko = `${siteUrl}${koDetailPath(id)}`;
      const alternates = { languages: { en, ko, "x-default": en } };
      return [
        { url: en, ...base, alternates },
        { url: ko, ...base, alternates },
      ];
    },
  );

  // The screens gallery pair, only once screens are published (lib/screens/public.server.ts); until then the pages
  // are noindex and listed nowhere.
  const screensAlternates = { languages: { en: `${siteUrl}${SCREENS_PATH.en}`, ko: `${siteUrl}${SCREENS_PATH.ko}`, "x-default": `${siteUrl}${SCREENS_PATH.en}` } };
  const screensRoutes: MetadataRoute.Sitemap = screensPublished()
    ? [SCREENS_PATH.en, SCREENS_PATH.ko].map((path) => ({
        url: `${siteUrl}${path}`,
        ...newest([publicManifest()?.generated]),
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: screensAlternates,
      }))
    : [];
  // and one screens page per service, the two languages named as each other's versions
  const serviceScreensRoutes: MetadataRoute.Sitemap = screensPublished()
    ? screenServiceIds().flatMap((id) => {
        const en = `${siteUrl}${screensServicePath("en", id)}`;
        const ko = `${siteUrl}${screensServicePath("ko", id)}`;
        const alternates = { languages: { en, ko, "x-default": en } };
        return [en, ko].map((url) => ({ url, ...newest([publicManifest()?.services.find((s) => s.slug === id)?.shot]), changeFrequency: "monthly" as const, priority: 0.6, alternates }));
      })
    : [];

  return [
    ...staticRoutes,
    ...screensRoutes,
    ...serviceScreensRoutes,
    ...cliDocsRoutes,
    ...referenceRoutes,
    ...evolutionRoutes,
    ...blogRoutes,
  ];
}
