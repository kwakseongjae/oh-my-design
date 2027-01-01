/** /ko/motion: how things move, found by the word for the feeling (owner-approved mock-up, 2027-01-01). Korean only. */
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { TopBar } from "@/components/kit/top-bar";
import { MOTION_COPY, MOTION_PATH, RULE_COPY, WORD_COPY } from "./copy";
import { ROWS } from "./rows";
import { StopAll } from "./stop-all";
import { OURS, WORDS } from "./values";
import { Word } from "./word";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./motion.css";

export function MotionPage() {
  const t = MOTION_COPY;
  return (
    <>
      <TopBar locale="ko" hrefs={{ ko: MOTION_PATH }} />
      <main id="main" className="kit" lang="ko">
        <div className="kit-w kit-end">
          <div className="mo-head">
            <h1>{t.h1[0]}<br />{t.h1[1]}</h1>
            <p>{t.sub.map((line) => <span key={line}>{line} </span>)}</p>
          </div>
          <div className="mo-bar">
            <nav className="kit-chips" aria-label={t.words}>
              {WORDS.map(({ id }) => <a key={id} className="kit-pill kit-pill-small" href={`#${id}`}>{WORD_COPY[id].word}</a>)}
            </nav>
            <StopAll />
          </div>
          {WORDS.map(({ id, limits }) => <Word key={id} id={id} rows={ROWS[id]} rule={RULE_COPY[id](limits)} ours={OURS} />)}
          <footer className="mo-notes">{t.notes.map((note) => <p key={note} className="kit-note">{note}</p>)}</footer>
        </div>
      </main>
      <SiteFooterA locale="ko" current="ko" />
    </>
  );
}
