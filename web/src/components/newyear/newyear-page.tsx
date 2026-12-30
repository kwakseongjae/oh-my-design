import type { ReactNode } from "react";
import { getCopy } from "@/components/brand-a/copy";
import { LocaleSwitch } from "@/components/brand-a/locale-switch";
import { Logo } from "@/components/brand-a/logo";
import { SITE_LOCALE_META } from "@/lib/i18n/site-locales";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { swatches } from "@/lib/newyear/swatches.server";
import { COPY, NEWYEAR_PATH } from "./copy";
import { Maker } from "./maker";
import { Notice } from "./notice";
import "@/components/brand-a/chrome.css";
import "./newyear.css";

/** The page exists in Korean only, so another language in the header leads to that language's home, as on every page without a twin. */
function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="ny" lang="ko">
      <a className="sq-skip" href="#main">{COPY.skip}</a>
      <header className="ny-top">
        <a href={SITE_LOCALE_META.ko.path} aria-label="oh-my-design"><Logo /></a>
        <LocaleSwitch current="ko" t={getCopy("ko").nav} />
      </header>
      <main id="main">{children}</main>
    </div>
  );
}

/** /2027: one photo becomes a New Year poster (owner-approved mock-ups, 2026-12-30). */
export function NewYearPage() {
  return <Frame><Maker swatches={swatches()} count={REFERENCE_COUNT} onVercel={Boolean(process.env.VERCEL)} notice={<Notice heading="h2" />} /></Frame>;
}

/** /2027/notice: the notice alone, to read later. */
export function NewYearNotice() {
  return (
    <Frame>
      <div className="ny-page">
        <Notice heading="h1" />
        <a className="ny-btn" href={NEWYEAR_PATH}>{COPY.notice.back}</a>
      </div>
    </Frame>
  );
}
