import { LOGO_REMOVAL_URL } from "@/lib/brand-logos";
import type { PageLocale } from "./paths";

const COPY = {
  en: { text: "Logos and designs belong to their companies. The values were measured on public screens; the companies did not make or check them. If a company asks, its logo comes down right away.", ask: "Ask for a removal" },
  ko: { text: "로고와 디자인은 각 회사의 것입니다. 공개된 화면에서 잰 값이고, 회사가 만들거나 확인한 자료가 아닙니다. 로고를 내려야 하면 바로 내립니다.", ask: "내려 달라고 요청하기" },
} as const;

/** Whose the designs are and how to have one taken down, above the site footer. */
export function RightsNote({ locale }: { locale: PageLocale }) {
  const t = COPY[locale];
  return (
    <aside className="kit kit-rights">
      <div className="kit-w"><p>{t.text} <a href={LOGO_REMOVAL_URL} target="_blank" rel="noopener noreferrer">{t.ask}</a></p></div>
    </aside>
  );
}
