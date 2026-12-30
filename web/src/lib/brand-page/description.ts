/**
 * What a search result and the Article say about a brand's page. It is made from the model the page is drawn with, so every
 * colour, size and typeface in it also stands on the page (description.test.tsx checks all of them), and each says what it
 * measures: "main button 56px tall with 16px corners", never a bare "16px". A value the page does not show is left out.
 */
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import type { PageLocale } from "@/components/kit/paths";
import type { BrandPageModel } from "./page.server";
import { isRound } from "./words";

/** One length, as the page prints it beside the part; "8px 8px 0 0" is no size to quote. */
const single = (length: string | undefined) => (length && /^\d+(?:\.\d+)?px$/.test(length) ? length : null);

export const mainSample = (page: BrandPageModel) => page.parts.find((p) => p.kind === "main" && p.sample.type === "button")?.sample ?? null;

/** Its size as the page gives it. */
export function mainButton(page: BrandPageModel): { height: string | null; corners: string | null; pill: boolean } | null {
  const sample = mainSample(page);
  if (!sample) return null;
  // Beside a button with a line the page prints the line and not the corners.
  const pill = !sample.border && isRound(sample.radius, sample.height), corners = sample.border || pill ? null : single(sample.radius), height = single(sample.height);
  return height || corners || pill ? { height, corners, pill } : null;
}

const VALUE = /#[0-9a-f]{3,8}\b|\d\s*(?:px|pt|rem|em|dp|%)/i;
/** The sentence of its file that says what the company is, unless it names a value: the page does not show that sentence. */
function plainSentence(id: string, sentence: string): string {
  const families = Object.values((REGISTRY_BY_ID[id]?.tokens?.typography as { family?: Record<string, unknown> } | undefined)?.family ?? {}).filter((f): f is string => typeof f === "string");
  if (VALUE.test(sentence) || families.some((f) => sentence.includes(f.split(",")[0].replace(/["']/g, "").trim()))) return "";
  return sentence.length <= 220 ? sentence : `${sentence.slice(0, 219).replace(/[\s,;:]+\S*$/, "")}…`;
}

const WORDS = {
  en: {
    system: "the system font",
    lead: (hex: string) => `main color ${hex}`, faces: (names: string[]) => `${names.length > 1 ? "typefaces" : "typeface"} ${names.join(" and ")}`, body: (size: string) => `body text ${size}`,
    button: (h: string | null, c: string | null, pill: boolean) => `main button${h ? ` ${h} tall` : ""}${pill ? (h ? ", pill-shaped" : " pill-shaped") : c ? ` with ${c} corners` : ""}`,
    all: (name: string, facts: string[]) => (facts.length ? `${name} design system: ${facts.join(", ")}.` : `${name} DESIGN.md, for your coding agent.`),
    use: "Copy the file or connect the agent you use.",
  },
  ko: {
    system: "시스템 서체",
    lead: (hex: string) => `대표색은 ${hex}`, faces: (names: string[]) => `서체는 ${names.join(", ")}`, body: (size: string) => `본문은 ${size}`,
    button: (h: string | null, c: string | null, pill: boolean) => `기본 버튼은 ${[h && `높이 ${h}`, pill ? "알약 모양" : c && `모서리 ${c}`].filter(Boolean).join("에 ")}`,
    all: (name: string, facts: string[]) => (facts.length ? `${name}의 ${facts.join(", ")}입니다.` : `${name} DESIGN.md입니다.`),
    use: "파일을 복사하거나 쓰던 에이전트에 연결해 쓸 수 있습니다.",
  },
} as const satisfies Record<PageLocale, unknown>;

/** `about`: the first sentence of its file, in English; a Korean page has none. */
export function pageDescription(page: BrandPageModel, about = ""): string {
  const t = WORDS[page.locale], button = mainButton(page);
  // A result shows two lines: the size of body text gives way to the button.
  const facts = page.facts.filter((f) => f.kind !== "body" || !button).map((f) =>
    f.kind === "lead" ? t.lead(f.hex) : f.kind === "faces" ? t.faces([...new Set(f.names.map((n) => n || t.system))]) : t.body([f.size, f.line].filter(Boolean).join(" / ")));
  // Our own sentence on the design, where there is one; the sentence made of the colours would only say them twice.
  const said = page.about && page.line ? page.line : page.locale === "en" ? plainSentence(page.id, about) : "";
  return [t.all(page.name, [...facts, ...(button ? [t.button(button.height, button.corners, button.pill)] : [])]), said || t.use].filter(Boolean).join(" ");
}
