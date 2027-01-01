/** /ko/try/print: the requests on one sheet of A4, for a class (owner-approved mock-up, 2026-12-30). */
import type { ReactNode } from "react";
import { REFERENCE_COUNT } from "@/lib/catalog-count";
import { SHEET_COPY, TRY_PATH } from "./copy";
import { PrintButton } from "./print-button";
import { pictureOf, runOf } from "./runs";
import "@/components/kit/kit.css";
import "./sheet.css";

const Pictures = ({ ids, kind }: { ids: readonly string[]; kind: string }) => <div className="sheet-pic" data-kind={kind}>{ids.map((id) => <img key={id} src={pictureOf(id)} alt="" />)}</div>;
const Blank = ({ wide = false }: { wide?: boolean }) => <span className="sheet-blank" data-wide={wide || undefined} />;

export function Sheet() {
  const t = SHEET_COPY;
  const rows: [title: string, text: ReactNode, picture: ReactNode][] = [
    [t.rows.connect[0], t.rows.connect[1], <div key="connect" className="sheet-pic" data-kind="address">oh-my-design.kr</div>],
    [t.rows.phone, runOf("phone").sentence, <Pictures key="phone" kind="screens" ids={["phone"]} />],
    [t.rows.shop[0], <>{runOf("baemin").sentence}<br />{t.rows.shop[1]}</>, <Pictures key="shop" kind="screens" ids={["baemin", "toss", "apple"]} />],
    [t.rows.poster, runOf("poster").sentence, <Pictures key="poster" kind="poster" ids={["poster"]} />],
    [t.rows.own[0], <><Blank /> {t.rows.own[1]} <Blank wide /> {t.rows.own[2]}<br />{t.rows.own[3]} <Blank wide /></>, <Pictures key="own" kind="slide" ids={["deck-1"]} />],
  ];
  return (
    <main id="main" className="kit sheet-page" lang="ko">
      <div className="sheet-tools">
        <a className="kit-pill" href={TRY_PATH}>{t.back}</a>
        <PrintButton label={t.print} />
      </div>
      <article className="sheet">
        <header>
          <h1>{t.h1[0]}<br />{t.h1[1]}</h1>
          <p>{t.how[0]}<br />{t.how[1]}</p>
        </header>
        <ol>
          {rows.map(([title, text, picture], i) => (
            <li key={title}>
              <em>{i + 1}</em>
              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
              {picture}
            </li>
          ))}
        </ol>
        <footer>
          <b>oh-my-design.kr{TRY_PATH}</b>
          <span>{t.foot(REFERENCE_COUNT)}</span>
        </footer>
      </article>
    </main>
  );
}
