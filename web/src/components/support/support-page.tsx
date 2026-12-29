/**
 * Support and contact page: /support and /ko/support (owner-approved layout "가", 2026-12-29).
 */
import Link from "next/link";
import { CONTACT_EMAIL } from "@/components/brand-a/copy/r11-chrome";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { GITHUB_URL } from "@/components/brand-a/site-header";
import { CONNECT_PATH, SUPPORT_PATH, type PageLocale } from "@/components/kit/paths";
import { TopBar } from "@/components/kit/top-bar";
import { SUPPORT_COPY } from "./copy";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./support.css";

export function SupportPage({ locale }: { locale: PageLocale }) {
  const t = SUPPORT_COPY[locale];
  return (
    <>
      <TopBar locale={locale} hrefs={SUPPORT_PATH} />
      <main id="main" className="kit" lang={locale}>
        <div className="kit-w kit-end">
          <section className="su-hero">
            <h1>{t.h1}</h1>
            <p>{t.sub}</p>
          </section>
          <div className="kit-panel su-cells">
            {t.cells.map((cell) => (
              <section key={cell.title} className="kit-card">
                <h2>{cell.title}</h2>
                <p>{cell.text}</p>
                <div className="su-acts">
                  {cell.actions.map((action) => {
                    const key = action.kind === "github" ? action.template : action.kind;
                    if (action.kind === "mail") {
                      return (
                        <a
                          key={key}
                          className="kit-pill kit-pill-small"
                          href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(action.subject)}`}
                          aria-label={`${t.labels.mail}: ${cell.title}`}
                        >
                          {t.labels.mail}
                        </a>
                      );
                    }
                    if (action.kind === "github") {
                      return (
                        <a
                          key={key}
                          className="kit-pill kit-pill-small"
                          href={`${GITHUB_URL}/issues/new?template=${action.template}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${t.labels.github}: ${cell.title}`}
                        >
                          {t.labels.github}
                        </a>
                      );
                    }
                    return (
                      <Link
                        key={key}
                        className="kit-pill kit-pill-small"
                        href={CONNECT_PATH[locale]}
                        prefetch={false}
                      >
                        {t.labels.connect}
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}
