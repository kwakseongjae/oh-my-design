/**
 * Words of the list of brands, in English and Korean (plain; Korean 합니다체), as in the mock-up the owner approved on
 * 2026-12-29. The names of the fields are data/brand-fields.ts; what search engines are told is brand-a/copy/r11-archive.
 */
import type { PageLocale } from "@/components/kit/paths";

export interface ListCopy {
  h1: string;
  sub: (count: number) => string;
  popular: string;
  fields: string;
  count: (n: number) => string;
  /** The way out of one field, back to all of them. */
  all: string;
  find: { label: string; placeholder: string; clear: string; suggest: string; seeAll: (n: number, q: string) => string; found: (n: number, q: string) => string; none: (q: string) => string };
}

export const LIST_COPY: Record<PageLocale, ListCopy> = {
  en: {
    h1: "Brands",
    sub: (n) => `Find any of ${n} DESIGN.md files by name or by field.`,
    popular: "Most used", fields: "Browse by field", count: (n) => (n === 1 ? "1 company" : `${n} companies`), all: "All fields",
    find: {
      label: "Find a company", placeholder: "Find a company", clear: "Clear", suggest: "Try",
      seeAll: (n, q) => `See all ${n} ${n === 1 ? "result" : "results"} for “${q}”`, found: (n, q) => `${n === 1 ? "1 company" : `${n} companies`} for “${q}”`, none: (q) => `We have no company for “${q}” yet.`,
    },
  },
  ko: {
    h1: "브랜드",
    sub: (n) => `${n}곳의 DESIGN.md를 이름이나 분야로 찾아보세요.`,
    popular: "많이 찾는 기업", fields: "분야로 찾기", count: (n) => `${n}곳`, all: "모든 분야",
    find: {
      label: "회사 이름으로 찾기", placeholder: "회사 이름으로 찾기", clear: "지우기", suggest: "이렇게 찾아보세요",
      seeAll: (n, q) => `‘${q}’ 결과 ${n}곳 모두 보기`, found: (n, q) => `‘${q}’ 결과 ${n}곳`, none: (q) => `‘${q}’에 맞는 회사는 아직 없습니다.`,
    },
  },
};
