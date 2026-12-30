/** /ko/try: first requests for people who do not write code (owner-approved mock-up, 2026-12-30). Korean only. */
import Link from "next/link";
import { CopyButton } from "@/components/brand-a/copy-button";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { COPY_SAID } from "@/components/kit/copy-said";
import { CONNECT_PATH } from "@/components/kit/paths";
import { TopBar } from "@/components/kit/top-bar";
import { SHEET_PATH, TRY_COPY, TRY_PATH } from "./copy";
import { pictureOf, runOf, SHOPS } from "./runs";
import { ShopChooser } from "./shop-chooser";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./try.css";

const LABELS = { copy: TRY_COPY.copy, ...COPY_SAID.ko };
/** The slides a card fans out, the front one last. */
const DECK = ["deck-4", "deck-2", "deck-1"];

export function TryPage() {
  const t = TRY_COPY;
  return (
    <>
      <TopBar locale="ko" hrefs={{ ko: TRY_PATH }} />
      <main id="main" className="kit" lang="ko">
        <div className="kit-w kit-end">
          <section className="try-hero">
            <h1>{t.h1[0]}<br />{t.h1[1]}</h1>
            <p>{t.sub}</p>
          </section>
          <ShopChooser
            shops={SHOPS.map(({ id, name, sentence, ground }) => ({ id, name, sentence, ground, picture: pictureOf(id), small: pictureOf(id, true), alt: t.shops.alt(name) }))}
            label={t.shops.label}
            names={t.shops.names}
            copy={LABELS}
          />
          <section className="kit-sec">
            <h2>{t.others.title}</h2>
            <div className="kit-panel try-more">
              {t.others.items.map((item) => {
                const { sentence } = runOf(item.id);
                return (
                  <div key={item.id} className="kit-card try-one" data-kind={item.id}>
                    <div className="try-pic" role="img" aria-label={item.alt}>
                      {(item.id === "deck" ? DECK : [item.id]).map((file) => <img key={file} src={pictureOf(file)} alt="" loading="lazy" />)}
                    </div>
                    <h3>{item.name}</h3>
                    <p>{"shown" in item ? item.shown.join(" … ") : sentence}</p>
                    {"note" in item ? <small>{item.note}</small> : null}
                    <CopyButton text={sentence} labels={LABELS} icon className="kit-pill kit-pill-small" aria-label={`${item.name} ${t.copy}`} />
                  </div>
                );
              })}
            </div>
          </section>
          <section className="kit-sec">
            <h2>{t.own.title}</h2>
            <div className="kit-panel try-three">
              <p className="kit-card kit-all try-line">
                {t.own.line.map(([text, n]) => <span key={text} data-n={n}>{text} </span>)}
              </p>
              {t.own.rules.map(([name, text], i) => (
                <div key={name} className="kit-card try-rule">
                  <em>{i + 1}</em>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>
          {/* The sheet has print rules of its own for the whole document, so it is opened as a new one. */}
          <p className="kit-note try-end">
            {t.end.before}<Link href={CONNECT_PATH.ko} prefetch={false}>{t.end.connect}</Link>{t.end.between}<a href={SHEET_PATH}>{t.end.print}</a>{t.end.after}
          </p>
          <p className="kit-note">{t.made}</p>
        </div>
      </main>
      <SiteFooterA locale="ko" current="ko" />
    </>
  );
}
