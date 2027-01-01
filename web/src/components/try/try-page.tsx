/** /ko/try: sentences to paste into Claude or ChatGPT (owner-approved mock-ups "가", 2026-12-31 and 2027-01-02). Korean only. */
import Link from "next/link";
import { CopyButton } from "@/components/brand-a/copy-button";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { COPY_SAID } from "@/components/kit/copy-said";
import { Icon } from "@/components/kit/icons";
import { CONNECT_PATH } from "@/components/kit/paths";
import { TopBar } from "@/components/kit/top-bar";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { PDF_PATH, TRY_COPY, TRY_PATH } from "./copy";
import { linesOf, pictureOf, previewOf, runOf, SHOPS } from "./runs";
import { ShopChooser } from "./shop-chooser";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./try.css";

const LABELS = { copy: TRY_COPY.copy, ...COPY_SAID.ko };

export function TryPage() {
  const t = TRY_COPY;
  const poster = runOf(t.others.poster.id);
  const cards = runOf(t.others.cards.id);
  return (
    <>
      <TopBar locale="ko" hrefs={{ ko: TRY_PATH }} />
      <main id="main" className="kit" lang="ko">
        <div className="kit-w kit-end">
          <section className="try-hero">
            <h1>{t.h1[0]}<br />{t.h1[1]}</h1>
            <p>{t.sub}</p>
            <div className="try-btns">
              <a href={PDF_PATH} download className="kit-pill"><Icon name="down" /><span>{t.pdf}</span></a>
            </div>
          </section>
          <ShopChooser
            shops={SHOPS.map(({ id, name, kind, ground, tile, photo, page }) => ({
              id, name, kind, ground, tile,
              small: pictureOf(id, "-small"),
              photo: { sentence: photo.sentence, ...linesOf(photo), size: photo.size, picture: pictureOf(id, "-photo"), alt: t.shops.alt[id].photo },
              page: { sentence: page.sentence, ...linesOf(page), picture: pictureOf(id), alt: t.shops.alt[id].page },
            }))}
            steps={t.shops.steps}
            hint={t.shops.hint}
            names={t.shops.names}
            said={COPY_SAID.ko}
          />
          <section className="kit-sec">
            <h2>{t.others.title}</h2>
            <div className="kit-panel try-more">
              <div className="kit-card try-one" data-kind="poster">
                <div className="try-pic" role="img" aria-label={t.others.poster.alt}>
                  <img src={pictureOf(t.others.poster.id)} alt="" width={640} height={960} loading="lazy" />
                </div>
                <h3>{t.others.poster.name}</h3>
                <p>{previewOf(poster.sentence)}</p>
                <CopyButton text={poster.sentence} labels={LABELS} icon className="kit-pill kit-pill-small" aria-label={`${t.others.poster.name} ${t.copy}`} />
              </div>
              <div className="kit-card try-one" data-kind="card">
                <div className="try-pic" role="img" aria-label={t.others.cards.alt}>
                  {t.others.cards.files.map((file) => <img key={file} src={pictureOf(file)} alt="" width={480} height={600} loading="lazy" />)}
                </div>
                <h3>{t.others.cards.name}</h3>
                <p>{previewOf(cards.sentence)}</p>
                <CopyButton text={cards.sentence} labels={LABELS} icon className="kit-pill kit-pill-small" aria-label={`${t.others.cards.name} ${t.copy}`} />
              </div>
              <div className="kit-card try-one" data-kind="guide">
                <div className="try-pic" role="img" aria-label={t.others.guide.alt}>
                  <img src={pictureOf(t.others.guide.file)} alt="" width={560} height={700} loading="lazy" />
                </div>
                <h3>{t.others.guide.name}</h3>
                <p>{t.others.guide.text}</p>
                <a href={PDF_PATH} download className="kit-pill kit-pill-small"><Icon name="down" /><span>{t.pdf}</span></a>
              </div>
            </div>
          </section>
          <section className="kit-sec">
            <h2>{t.rules.title}</h2>
            <ol className="kit-panel try-six">
              {t.rules.items.map(([name, text], i) => (
                <li key={name} className="kit-card try-rule">
                  <em>{i + 1}</em>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>
          <p className="kit-note try-end">
            {t.end.before}<Link href={CONNECT_PATH.ko} prefetch={false}>{t.end.connect}</Link>{t.end.after(REFERENCE_COUNT)}
          </p>
          <p className="kit-note">{t.made}</p>
        </div>
      </main>
      <SiteFooterA locale="ko" current="ko" />
    </>
  );
}
