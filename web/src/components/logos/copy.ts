/** Words of the collection of logos, in English and Korean, as in the mock-up the owner approved on 2026-12-29. */
import type { PageLocale } from "@/components/kit/paths";

export interface LogosCopy {
  meta: { title: string; description: string };
  h1: string;
  sub: (count: number) => string;
  /** The countries with a chip of their own; every other company is under "all". */
  countries: { all: string; KR: string; JP: string; TW: string; US: string };
  country: string;
  find: { label: string; clear: string; none: (q: string) => string };
  copy: string;
  get: string;
}

export const LOGOS_COPY: Record<PageLocale, LogosCopy> = {
  en: {
    meta: { title: "Company logos as SVG — with sources and terms", description: "Company logos as SVG files, each with where it came from and what its company asks. Copy one, download it, or ask your agent for it." },
    h1: "Logos and icons",
    sub: (n) => `The logos of ${n} companies. Or tell your agent “Give me the Karrot and Toss logos”.`,
    countries: { all: "All", KR: "Korea", JP: "Japan", TW: "Taiwan", US: "United States" }, country: "Country",
    find: { label: "Find a company", clear: "Clear", none: (q) => `There is no logo here for “${q}”.` },
    copy: "Copy SVG", get: "Download",
  },
  ko: {
    meta: { title: "기업 로고 SVG 모음 — 출처와 사용 조건까지", description: "회사 로고를 SVG 파일로 모았습니다. 어디에서 받았는지, 그 회사가 무엇을 부탁하는지 함께 적었습니다. 복사하거나 받거나, 에이전트에게 달라고 하세요." },
    h1: "로고와 아이콘",
    sub: (n) => `회사 ${n}곳의 로고를 모았습니다. 에이전트에게 “당근이랑 토스 로고 줘”라고 해도 됩니다.`,
    countries: { all: "모두", KR: "한국", JP: "일본", TW: "대만", US: "미국" }, country: "나라",
    find: { label: "회사 이름으로 찾기", clear: "지우기", none: (q) => `‘${q}’에 맞는 로고는 없습니다.` },
    copy: "SVG 복사", get: "받기",
  },
};
