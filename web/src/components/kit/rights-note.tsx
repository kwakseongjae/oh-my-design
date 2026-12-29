import type { ReactNode } from "react";
import { LOGO_REMOVAL_URL } from "@/lib/brand-logos";
import type { PageLocale } from "./paths";

const COPY = {
  en: { rights: "Logos and designs belong to their companies.", values: "The values were collected from public screens and documents; the companies did not make or check them.", ask: "Ask for a removal" },
  ko: { rights: "로고와 디자인은 각 회사의 것입니다.", values: "공개된 화면과 문서에서 모은 값이고, 회사가 만들거나 확인한 자료가 아닙니다.", ask: "내려 달라고 요청하기" },
} as const;

/** Whose the designs are and how to have one taken down, above the site footer. */
export function RightsNote({ locale, values = true, source }: { locale: PageLocale; /** False on a page that shows no value: it says nothing of where values come from. */ values?: boolean; /** On a brand's page: where its values were read, and when. */ source?: ReactNode }) {
  const t = COPY[locale];
  return (
    <aside className="kit kit-rights" lang={locale}>
      <div>
        <p>{t.rights}{values ? ` ${t.values}` : null}{source ? <> {source}</> : null}</p>
        <a href={LOGO_REMOVAL_URL} target="_blank" rel="noopener noreferrer">{t.ask}</a>
      </div>
    </aside>
  );
}
