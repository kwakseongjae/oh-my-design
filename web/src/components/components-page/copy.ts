/** Words of the page of components, in English and Korean, after the mock-up the owner chose on 2027-01-02. */
import type { PageLocale } from "@/components/kit/paths";
import type { PartKindKey } from "@/lib/parts/kinds";

export interface ComponentsCopy {
  meta: { title: string; description: string };
  h1: string;
  sub: (companies: number) => string;
  nav: string;
  kinds: Record<PartKindKey, string>;
  height: (px: number) => string;
  /** The name of a button that answers a press. */
  press: (company: string, part: string) => string;
  note: string;
  /** A stand-in is named as one wherever it is drawn (owner's rule G3, 2026-10-13); which one it is stands on the brand's page. */
  faces: string;
}

export const COMPONENTS_COPY: Record<PageLocale, ComponentsCopy> = {
  en: {
    meta: { title: "UI components of real companies, by kind", description: "Top bars, buttons, first screens, cards, fields, tabs and lists of real companies, drawn again from their DESIGN.md and stacked by kind." },
    h1: "Components",
    sub: (n) => `Components measured on the screens of ${n} companies, stacked by kind.`,
    nav: "Kinds of components",
    kinds: { bar: "Top bars", button: "Buttons", open: "First screens", card: "Cards", field: "Search and fields", tab: "Tabs", row: "Lists" },
    height: (px) => `Height ${px}`,
    press: (company, part) => `Press it: ${company}, ${part}`,
    note: "Drawn again from the values in each DESIGN.md. The words and pictures in them are ours.",
    faces: "Where a company's typeface cannot be used here, a substitute is shown, not the brand's own. The brand's page names it.",
  },
  ko: {
    meta: { title: "기업 UI 컴포넌트 모음 — 상단 바, 버튼, 카드", description: "실제 회사의 상단 바, 버튼, 첫 화면, 카드, 입력칸, 탭, 목록을 DESIGN.md에 적힌 값으로 다시 그려 종류대로 쌓았습니다." },
    h1: "컴포넌트",
    sub: (n) => `회사 ${n}곳의 화면에서 잰 컴포넌트를 종류대로 쌓았습니다.`,
    nav: "컴포넌트 종류",
    kinds: { bar: "상단 바", button: "버튼", open: "첫 화면", card: "카드", field: "검색과 입력칸", tab: "탭", row: "목록" },
    height: (px) => `높이 ${px}`,
    press: (company, part) => `${company} ${part} 눌러 보기`,
    note: "DESIGN.md에 적힌 값으로 다시 그린 것입니다. 안에 든 글과 사진은 저희가 넣었습니다.",
    faces: "회사 서체를 쓸 수 없는 글은 그 회사의 서체가 아닌 대체 서체로 그렸습니다. 서체 이름은 브랜드 페이지에 있습니다.",
  },
};
