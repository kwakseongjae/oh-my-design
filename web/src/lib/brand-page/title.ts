/**
 * The title of a brand's page in a search result, in the words people look for it with (owner, 2026-12-30: "toss design
 * system", "토스 컬러 코드", "토스 폰트"). It promises only what the page has. The page's own h1 stays "{Name} DESIGN.md".
 */
import type { PageLocale } from "@/components/kit/paths";
import type { BrandPageModel } from "./page.server";

const WORDS = {
  en: { of: (name: string) => `${name} design system`, colors: "colors", fonts: "fonts", buttons: "buttons" },
  ko: { of: (name: string) => `${name} 디자인 시스템`, colors: "컬러 코드", fonts: "폰트", buttons: "버튼" },
} as const satisfies Record<PageLocale, unknown>;

/** A result shows about this many characters; Hangul is twice as wide. */
const ROOM = 60;
const widthOf = (text: string) => [...text].reduce((sum, ch) => sum + (ch > "\u1100" ? 2 : 1), 0);

export function pageTitle(page: BrandPageModel): string {
  const t = WORDS[page.locale];
  const has = ([
    [t.colors, page.strip.length > 0],
    [t.fonts, page.facts.some((f) => f.kind === "faces")],
    [t.buttons, page.parts.some((p) => p.sample.type === "button")],
  ] as const).flatMap(([word, there]) => (there ? [word] : []));
  for (let n = has.length; n > 0; n--) {
    const title = `${t.of(page.name)} — ${has.slice(0, n).join(", ")} (DESIGN.md)`;
    if (widthOf(title) <= ROOM) return title;
  }
  return `${t.of(page.name)} (DESIGN.md)`;
}
