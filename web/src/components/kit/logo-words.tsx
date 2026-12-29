import type { LogoNote } from "@/lib/logo-page.server";
import type { PageLocale } from "./paths";

interface Words {
  kind: (key: string, onDark: boolean) => string;
  from: (places: string) => string;
  icon: (places: string) => string;
  use: string;
  credit: (author: string) => string;
  /** Before the link to the company's rule: it wants to be asked first, or it says how its logo is used. */
  asks: string;
  ruled: string;
  rule: string;
}

/** What the pages say about a logo file: what it is, where it comes from, and what its company asks. */
export const LOGO_WORDS: Record<PageLocale, Words> = {
  en: {
    kind: (key, onDark) => (onDark ? "On dark" : key === "symbol" ? "Symbol" : key === "combined" ? "Symbol and name" : "Name"),
    from: (places) => `From ${places}.`, icon: (places) => `The icon ${places} uses for itself. It is not the whole logo.`,
    use: "Use it only to point to this company, in its own shape and colours.",
    credit: (author) => `Drawn by ${author},`, asks: "This company asks for its permission before its logo is used.", ruled: "This company says how its logo may be used.", rule: "Read its rule",
  },
  ko: {
    kind: (key, onDark) => (onDark ? "어두운 바탕용" : key === "symbol" ? "심볼" : key === "combined" ? "심볼과 이름" : "이름 로고"),
    from: (places) => `${places}에서 받은 파일입니다.`, icon: (places) => `${places}에서 쓰는 사이트 아이콘입니다. 로고 전체는 아닙니다.`,
    use: "이 회사를 가리킬 때만, 모양과 색을 그대로 써 주세요.",
    credit: (author) => `그린 이 ${author},`, asks: "이 회사는 로고를 쓰기 전에 먼저 허락을 구하라고 합니다.", ruled: "이 회사가 정한 로고 사용 규정이 있습니다.", rule: "규정 보기",
  },
};

/** The part of a note that is owed whatever the page: who drew it, and the company's own rule. */
export function LogoDues({ note, locale }: { note: LogoNote; locale: PageLocale }) {
  const t = LOGO_WORDS[locale];
  return (
    <>
      {note.credits.map((c) => <span key={c.author}>{" "}{t.credit(c.author)} <a href={c.url} target="_blank" rel="noopener noreferrer license">{c.licence}</a>.</span>)}
      {note.rule ? <span>{" "}{note.rule.asks ? t.asks : t.ruled} <a href={note.rule.url} target="_blank" rel="noopener noreferrer">{t.rule}</a></span> : null}
    </>
  );
}
