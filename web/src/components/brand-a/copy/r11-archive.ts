/**
 * What the list of brands is called for search engines, and the names of the registry's regions and categories, in the
 * four site languages. The page's own words are components/brand-list/copy.ts, and the fields it shows are
 * data/brand-fields.ts. Client-safe: plain strings and formatters, no generated data.
 *
 * Each language is written, not converted from English. Counts arrive as numbers, never typed into the copy
 * (scripts/check-counts.mjs).
 */

import type { SiteLocale } from "@/lib/i18n/site-locales";

export type ArchiveRegionKey = "all" | "KR" | "JP" | "TW" | "CN" | "other";

export interface ArchiveCopy {
  /** The name of the collection in structured data. */
  h1: string;
  meta: { title: (count: number) => string; description: (count: number) => string };
  regions: Record<ArchiveRegionKey, string>;
  /** Registry `category` slug → label (the screens gallery, and the older ?domain= addresses). */
  domains: Record<string, string>;
}

const EN: ArchiveCopy = {
  h1: "DESIGN.md archive",
  meta: {
    title: (n) => `DESIGN.md Archive — ${n} Real-Company Design Systems`,
    description: (n) =>
      `Browse ${n} real-company design systems as DESIGN.md files: colors, typography and components your coding agent can follow, filtered by region and domain.`,
  },
  regions: { all: "All", KR: "Korea", JP: "Japan", TW: "Taiwan", CN: "China", other: "Other" },
  domains: {
    "consumer-tech": "Consumer tech",
    fintech: "Fintech",
    ecommerce: "Commerce",
    ai: "AI",
    saas: "SaaS",
    productivity: "Productivity",
    "developer-tools": "Developer tools",
    education: "Education",
    "design-tools": "Design tools",
    "backend-devops": "Backend & DevOps",
    marketing: "Marketing",
    automotive: "Mobility",
    healthcare: "Healthcare",
    government: "Government",
  },
};

const KO: ArchiveCopy = {
  h1: "DESIGN.md 아카이브",
  meta: {
    title: (n) => `DESIGN.md 아카이브 — 기업 ${n}곳의 디자인 시스템`,
    description: (n) =>
      `기업 ${n}곳의 디자인 시스템을 DESIGN.md로 둘러보세요. 지역과 분야로 골라 색상·글꼴·컴포넌트를 코딩 에이전트에 바로 건넬 수 있어요.`,
  },
  regions: { all: "전체", KR: "한국", JP: "일본", TW: "대만", CN: "중국", other: "기타" },
  domains: {
    "consumer-tech": "생활 서비스",
    fintech: "금융",
    ecommerce: "쇼핑",
    ai: "AI",
    saas: "업무용 서비스",
    productivity: "생산성",
    "developer-tools": "개발 도구",
    education: "교육",
    "design-tools": "디자인 도구",
    "backend-devops": "백엔드·데브옵스",
    marketing: "마케팅",
    automotive: "모빌리티",
    healthcare: "헬스케어",
    government: "공공",
  },
};

const JA: ArchiveCopy = {
  h1: "DESIGN.md アーカイブ",
  meta: {
    title: (n) => `DESIGN.md アーカイブ — 実在する${n}社のデザインシステム`,
    description: (n) =>
      `実在する${n}社のデザインシステムを DESIGN.md で探せます。地域と分野で絞り込み、色・書体・コンポーネントをそのままコーディングエージェントに渡せます。`,
  },
  regions: { all: "すべて", KR: "韓国", JP: "日本", TW: "台湾", CN: "中国", other: "その他" },
  domains: {
    "consumer-tech": "コンシューマー",
    fintech: "フィンテック",
    ecommerce: "コマース",
    ai: "AI",
    saas: "SaaS",
    productivity: "生産性",
    "developer-tools": "開発ツール",
    education: "教育",
    "design-tools": "デザインツール",
    "backend-devops": "バックエンド・DevOps",
    marketing: "マーケティング",
    automotive: "モビリティ",
    healthcare: "ヘルスケア",
    government: "行政",
  },
};

const ZH_TW: ArchiveCopy = {
  h1: "DESIGN.md 典藏",
  meta: {
    title: (n) => `DESIGN.md 典藏 — ${n} 家真實企業的設計系統`,
    description: (n) =>
      `以 DESIGN.md 瀏覽 ${n} 家真實企業的設計系統。依地區與領域篩選，把色彩、字體與元件直接交給你的程式代理。`,
  },
  regions: { all: "全部", KR: "韓國", JP: "日本", TW: "台灣", CN: "中國", other: "其他" },
  domains: {
    "consumer-tech": "消費科技",
    fintech: "金融科技",
    ecommerce: "電商",
    ai: "AI",
    saas: "SaaS",
    productivity: "生產力",
    "developer-tools": "開發工具",
    education: "教育",
    "design-tools": "設計工具",
    "backend-devops": "後端與 DevOps",
    marketing: "行銷",
    automotive: "移動出行",
    healthcare: "醫療健康",
    government: "政府",
  },
};

export const ARCHIVE_COPY: Readonly<Record<SiteLocale, ArchiveCopy>> = { en: EN, ko: KO, ja: JA, "zh-tw": ZH_TW };
