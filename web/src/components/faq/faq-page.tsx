/** What people ask: /faq and /ko/faq (owner-approved mock-up "가", 2026-12-30). */
import Link from "next/link";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { JsonLd } from "@/components/kit/json-ld";
import { FAQ_PATH, type PageLocale } from "@/components/kit/paths";
import { TopBar } from "@/components/kit/top-bar";
import { FAQ_COPY, type FaqItem } from "./copy";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./faq.css";

const MARK = /\[([^\]]+)\]\((\/[^)]*)\)|`([^`]+)`/g;
const plain = (answer: string) => answer.replace(MARK, (_, label, path, code) => label ?? code);

function Answer({ text }: { text: string }) {
  const parts = [];
  let at = 0;
  for (const m of text.matchAll(MARK)) {
    parts.push(text.slice(at, m.index), m[3] ? <code key={m.index}>{m[3]}</code> : <Link key={m.index} href={m[2]} prefetch={false}>{m[1]}</Link>);
    at = m.index + m[0].length;
  }
  return <p>{parts}{text.slice(at)}</p>;
}

const questionsLd = (items: readonly FaqItem[], locale: PageLocale) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  inLanguage: locale,
  mainEntity: items.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plain(a) } })),
});

export function FaqPage({ locale }: { locale: PageLocale }) {
  const { h1, groups } = FAQ_COPY[locale];
  return (
    <>
      <TopBar locale={locale} hrefs={FAQ_PATH} />
      <main id="main" className="kit" lang={locale}>
        <JsonLd data={questionsLd(groups.flatMap((g) => g.items), locale)} />
        <div className="kit-w kit-end">
          <h1 className="fq-h1">{h1}</h1>
          {groups.map(({ title, items }, g) => (
            <section key={title} className="fq-group">
              <h2>{title}</h2>
              <div className="kit-panel">
                <div className="kit-card">
                  {items.map(({ q, a }, i) => (
                    <details key={q} open={g + i === 0}>
                      <summary>
                        {q}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                      </summary>
                      <Answer text={a} />
                    </details>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      </main>
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}
