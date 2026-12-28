import Link from "next/link";
import { getCopy } from "@/components/brand-a/copy";
import { LocaleSwitch } from "@/components/brand-a/locale-switch";
import { Logo } from "@/components/brand-a/logo";
import { DOCS_LOCALE_OF, skillsHrefFor } from "@/components/brand-a/site-header";
import { SCREENS_PATH } from "@/components/screens/copy";
import { docsHref } from "@/lib/docs/locales";
import { catalogPathFor } from "@/lib/i18n/ko-detail";
import { SITE_LOCALE_META } from "@/lib/i18n/site-locales";
import { screensPublished } from "@/lib/screens/source.server";
import { CONNECT_PATH, type PageLocale } from "./paths";
import { Icon } from "./icons";
import "@/components/brand-a/chrome.css";
import "./kit.css";
import "./top-bar.css";

const COPY = {
  en: { brands: "Brands", screens: "Screens", skills: "Skills", docs: "Docs", connect: "Connect an agent", find: "Find a brand", menu: "Menu" },
  ko: { brands: "브랜드", screens: "화면", skills: "스킬", docs: "문서", connect: "에이전트 연결", find: "브랜드 찾기", menu: "메뉴" },
} as const;

/**
 * The header of the pages of cards (brand and connect pages; the home page follows). The other pages keep SiteHeaderA
 * until each has its own approved mock-up. The blog and the GitHub link are in the footer of every page.
 */
export function TopBar({ locale, section, hrefs }: {
  locale: PageLocale;
  /** The section this page belongs to. */
  section?: "brands" | "connect";
  /** This page in both languages; a page that exists only in English names only that. */
  hrefs: { en: string; ko?: string };
}) {
  const t = COPY[locale];
  const nav = getCopy(locale).nav;
  const links = [
    { href: catalogPathFor(locale), label: t.brands, on: section === "brands" },
    ...(screensPublished() ? [{ href: SCREENS_PATH[locale], label: t.screens, on: false }] : []),
    { href: skillsHrefFor(locale), label: t.skills, on: false },
    { href: docsHref(DOCS_LOCALE_OF[locale]), label: t.docs, on: false },
  ];
  const list = links.map((l) => (
    <Link key={l.href} href={l.href} prefetch={false} data-on={l.on || undefined}>{l.label}</Link>
  ));
  const connect = (
    <Link className="kit-pill kit-pill-primary kit-pill-small" href={CONNECT_PATH[locale]} prefetch={false} aria-current={section === "connect" ? "page" : undefined}>
      {t.connect}
    </Link>
  );
  return (
    <header className="kit kit-top" lang={locale}>
      <a className="sq-skip" href="#main">{nav.skip}</a>
      <div className="kit-top-in">
        <Link className="kit-top-logo" href={SITE_LOCALE_META[locale].path} prefetch={false} aria-label="oh-my-design"><Logo /></Link>
        <nav className="kit-top-nav" aria-label={t.menu}>{list}</nav>
        <div className="kit-top-tools">
          <Link className="kit-top-icon" href={catalogPathFor(locale)} prefetch={false} aria-label={t.find}><Icon name="search" /></Link>
          <LocaleSwitch current={locale} t={nav} hrefs={hrefs} />
          {connect}
          <details className="kit-top-more">
            <summary aria-label={t.menu}><Icon name="menu" /></summary>
            <div className="kit-top-sheet">
              <nav aria-label={t.menu}>
                {list}
                {(["ko", "en"] as const).filter((l) => l !== locale && hrefs[l]).map((l) => (
                  <a key={l} href={hrefs[l]} hrefLang={l} lang={l}>{SITE_LOCALE_META[l].label}</a>
                ))}
              </nav>
              {connect}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
