import Link from "next/link";
import { getCopy } from "@/components/brand-a/copy";
import { GITHUB_MARK } from "@/components/brand-a/copy/r11-chrome";
import { LocaleLink, LocaleSwitch } from "@/components/brand-a/locale-switch";
import { Logo } from "@/components/brand-a/logo";
import { GITHUB_URL } from "@/components/brand-a/site-header";
import { siteLinks } from "@/components/site-links";
import { SITE_LOCALE_META, SITE_LOCALES, type SiteLocale } from "@/lib/i18n/site-locales";
import { AgentRow } from "./agent-mark";
import { CONNECT_PATH, type PageLocale } from "./paths";
import { Icon } from "./icons";
import "@/components/brand-a/chrome.css";
import "./kit.css";
import "./top-bar.css";

const COPY = {
  en: { brands: "Brands", components: "Components", logos: "Logos", screens: "Screens", skills: "Skills", docs: "Docs", blog: "Blog", connect: "Connect an agent", menu: "Menu" },
  ko: { brands: "브랜드", components: "컴포넌트", logos: "로고", screens: "화면", skills: "스킬", docs: "문서", blog: "블로그", connect: "에이전트 연결", menu: "메뉴" },
} as const;

/**
 * The header of the pages of trays (brand, list, components, logos, connect, home). The other pages keep SiteHeaderA until each has
 * its own approved mock-up; both take their links from components/site-links.ts. GitHub in place of a search button, and
 * the three agents on the connect button: owner, 2026-12-30. Search is on the home and the brand list.
 */
export function TopBar({ locale, section, hrefs, origin = "" }: {
  locale: PageLocale;
  /** The section this page belongs to. */
  section?: "brands" | "components" | "logos" | "screens" | "connect" | "blog";
  /** Prefix main-site paths when the blog lives on another host. */
  origin?: string;
  /** This page in both languages; a page that exists only in English names only that. Left out on the home, which every language has. */
  hrefs?: Partial<Record<PageLocale, string>>;
}) {
  const t = COPY[locale];
  const nav = getCopy(locale).nav;
  const blogLocales = section === "blog" && hrefs ? SITE_LOCALES.filter((l) => l in hrefs) : undefined;
  const list = siteLinks(locale, { origin }).map(({ key, href, external }) =>
    external ? <a key={key} href={href} data-on={key === section || undefined}>{t[key]}</a> : <Link key={key} href={href} prefetch={false} data-on={key === section || undefined}>{t[key]}</Link>,
  );
  const connect = (
    <Link className="kit-pill kit-pill-small" href={origin + CONNECT_PATH[locale]} prefetch={false} aria-current={section === "connect" ? "page" : undefined}>
      <AgentRow />{t.connect}
    </Link>
  );
  return (
    <header className="kit kit-top" lang={locale}>
      <a className="sq-skip" href="#main">{nav.skip}</a>
      <div className="kit-top-in">
        <Link className="kit-top-logo" href={origin + SITE_LOCALE_META[locale].path} prefetch={false} aria-label="oh-my-design"><Logo /></Link>
        <nav className="kit-top-nav" aria-label={t.menu}>{list}</nav>
        <div className="kit-top-tools">
          <a className="kit-top-icon" href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label={nav.github}>
            <svg viewBox={GITHUB_MARK.viewBox} fill="currentColor" aria-hidden="true" focusable="false"><path d={GITHUB_MARK.d} /></svg>
          </a>
          {blogLocales?.length !== 1 && (
            <LocaleSwitch current={locale} t={nav} hrefs={hrefs} locales={blogLocales} />
          )}
          {connect}
          <details className="kit-top-more">
            <summary aria-label={t.menu}><Icon name="menu" /></summary>
            <div className="kit-top-sheet">
              <nav aria-label={t.menu}>
                {list}
                {SITE_LOCALES.filter((l) => l !== locale).flatMap((l) => {
                  const href = hrefs ? (hrefs as Partial<Record<SiteLocale, string>>)[l] : SITE_LOCALE_META[l].path;
                  return href ? [<LocaleLink key={l} to={l} from={locale} href={href} />] : [];
                })}
              </nav>
              {connect}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
