/**
 * The brand page's sentences that are built from recorded values, in English and Korean: what the colours are, where
 * the values come from, and the text a person hands to an agent. A value that is not recorded leaves its words out.
 * The Korean avoids a particle right after a name or a value, because the right one depends on how it is read.
 */
import type { PageLocale } from "@/components/kit/paths";
import { colorFamilyForHex, type ColorFamily } from "@/lib/color-family";
import { contrastRatio } from "@/lib/contrast";
import type { Brief } from "@/lib/brief/brief";

/* ─────────── colours in words ─────────── */

type Tone = "white" | "lightGrey" | "grey" | "darkGrey" | "black";
type Hue = Exclude<ColorFamily, "neutral"> | "indigo";
interface Shade { tone?: Tone; family?: Hue; depth?: "light" | "dark" }

/** A colour as a person would name it at a glance. Almost no colour in it: a grey, by lightness. */
export function shadeOf(hex: string): Shade {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), light = (max + min) / 2;
  const family = colorFamilyForHex(hex);
  if (max - min < 0.1 || !family || family === "neutral") {
    return { tone: light >= 0.97 ? "white" : light >= 0.85 ? "lightGrey" : light >= 0.42 ? "grey" : light >= 0.2 ? "darkGrey" : "black" };
  }
  // The catalog's colour filter has no word between blue and purple; a sentence next to the swatch needs one (#533afd).
  const hue = max === b ? 240 + (60 * (r - g)) / (max - min) : 0;
  return { family: hue >= 243 && hue <= 262 ? "indigo" : family, ...(light >= 0.85 ? { depth: "light" as const } : light <= 0.3 ? { depth: "dark" as const } : {}) };
}

const KO_NOUN = { red: "빨강", orange: "주황", yellow: "노랑", green: "초록", teal: "청록", blue: "파랑", indigo: "남보라", purple: "보라", pink: "분홍", white: "흰색", lightGrey: "옅은 회색", grey: "회색", darkGrey: "짙은 회색", black: "검정" } as const;
const KO_BEFORE = { red: "빨간", orange: "주황", yellow: "노란", green: "초록", teal: "청록", blue: "파란", indigo: "남보라", purple: "보라", pink: "분홍", white: "흰", lightGrey: "옅은 회색", grey: "회색", darkGrey: "짙은 회색", black: "검은" } as const;
const EN_NAME = { red: "red", orange: "orange", yellow: "yellow", green: "green", teal: "teal", blue: "blue", indigo: "indigo", purple: "purple", pink: "pink", white: "white", lightGrey: "light gray", grey: "gray", darkGrey: "dark gray", black: "black" } as const;

function named(hex: string, words: Record<keyof typeof EN_NAME, string>, depth: { light: string; dark: string }): string {
  const s = shadeOf(hex);
  return [s.depth ? depth[s.depth] : "", words[(s.tone ?? s.family)!]].filter(Boolean).join(" ");
}
const KO_DEPTH = { light: "옅은", dark: "짙은" };
const EN_DEPTH = { light: "light", dark: "dark" };

/** One line about the colours: the main one, then text on ground. Null when neither is recorded. */
export function colourLine(locale: PageLocale, c: { lead?: string; canvas?: string; text?: string }): string | null {
  const ground = c.canvas && c.text ? { canvas: c.canvas, text: c.text } : null;
  if (!c.lead && !ground) return null;
  if (locale === "ko") {
    return [
      c.lead ? `대표색은 ${named(c.lead, KO_NOUN, KO_DEPTH)}입니다.` : null,
      ground ? `${named(ground.canvas, KO_BEFORE, KO_DEPTH)} 바탕에 ${named(ground.text, KO_BEFORE, KO_DEPTH)} 글자를 씁니다.` : null,
    ].filter(Boolean).join(" ");
  }
  const lead = c.lead ? `The main color is ${named(c.lead, EN_NAME, EN_DEPTH)}` : null;
  const page = ground ? `${named(ground.text, EN_NAME, EN_DEPTH)} text on a ${named(ground.canvas, EN_NAME, EN_DEPTH)} page` : null;
  return lead && page ? `${lead}, with ${page}.` : lead ? `${lead}.` : `${page![0].toUpperCase()}${page!.slice(1)}.`;
}

/* ─────────── colour names ─────────── */

/** Role names that mean the same in every file, in Korean. Any other key is shown as the file writes it. */
const KO_COLOR_ROLES: Record<string, string> = {
  primary: "대표", brand: "브랜드", accent: "강조", secondary: "보조",
  "primary-hover": "대표 올림", "primary-pressed": "대표 누름", "primary-active": "대표 누름",
  canvas: "바탕", background: "바탕", surface: "면",
  border: "선", hairline: "옅은 선", divider: "구분선", outline: "외곽선", line: "선",
  success: "성공", positive: "성공", error: "오류", danger: "위험", negative: "오류", warning: "주의", info: "안내",
  white: "흰색", black: "검정",
};
/** These name text. In some files the same word names a ground, so the colour has to be readable on the page first. */
const KO_TEXT_ROLES: Record<string, string> = {
  foreground: "글자", ink: "글자", text: "글자", "text-primary": "글자", body: "본문", heading: "제목", link: "링크",
  muted: "흐린 글자", "text-muted": "흐린 글자", faint: "흐린 글자", "text-secondary": "보조 글자", "on-primary": "대표 위 글자",
};

export function colourRole(locale: PageLocale, key: string, hex: string, canvas = "#ffffff"): { label: string } {
  if (locale === "ko") {
    const k = key.toLowerCase();
    if (KO_COLOR_ROLES[k]) return { label: KO_COLOR_ROLES[k] };
    if (KO_TEXT_ROLES[k] && (k === "on-primary" || contrastRatio(hex, canvas) >= 2)) return { label: KO_TEXT_ROLES[k] };
  }
  return { label: key };
}

/* ─────────── where the values come from ─────────── */

const koDate = (iso: string) => iso.replace(/^(\d+)-0?(\d+)-0?(\d+).*$/, "$1년 $2월 $3일");

export function sourceLine(locale: PageLocale, s: { hosts: readonly string[]; checked: string | null; screens: boolean }): string | null {
  const shown = s.hosts.slice(0, 3), more = s.hosts.length - shown.length;
  const parts = locale === "ko"
    ? [
        shown.length ? `${shown.join(", ")}${more > 0 ? ` 외 ${more}곳` : ""}에서 확인했습니다.` : null,
        shown.length && s.checked ? `마지막으로 확인한 날은 ${koDate(s.checked)}입니다.` : null,
        s.screens ? null : "실제 화면은 아직 모으지 않았습니다.",
      ]
    : [
        shown.length ? `Checked on ${shown.join(", ")}${more > 0 ? ` and ${more} more` : ""}${s.checked ? `, last on ${s.checked}` : ""}.` : null,
        s.screens ? null : "Its real screens are not collected yet.",
      ];
  return parts.filter(Boolean).join(" ") || null;
}

/* ─────────── a shape in words ─────────── */

export const isRound = (radius: string) => /^(?:999+px|50%)$/.test(radius);

/* ─────────── the text for an agent ─────────── */

export interface ButtonWords {
  /** Where it stands, when the file has two main buttons. */
  place: string | null;
  fill: string;
  label: string | null;
  height: string | null;
  radius: string | null;
  size: string | null;
  weight: string | null;
}

/**
 * What a person pastes into any agent: the values themselves, so it works before anything is connected. The values are
 * the brief's (lib/brief), which names where each one is in the file; the words are plain. A reference nobody has
 * re-checked says so.
 */
export function agentMessage(locale: PageLocale, m: { name: string; brief: Pick<Brief, "values">; buttons: readonly ButtonWords[]; lead?: string; verified: boolean; raw: string }): string {
  const value = (role: string) => m.brief.values.find((v) => v.role === role)?.value;
  const [canvas, text, face, heading, body] = ["canvas", "text", "face", "heading_face", "body_size"].map(value);
  const ko = locale === "ko";
  const accent = m.lead && m.lead.toLowerCase() !== text?.toLowerCase() ? m.lead : undefined;
  const list = (parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(", ");
  const system = (family: string) => /^system\b/i.test(family);
  const lines = [
    ko ? `${m.name}의 디자인을 이 값으로 기억해 줘.` : `Remember ${m.name}'s design by these values.`,
    ...(m.verified ? [] : [ko ? "다시 확인하지 않은 값이야." : "These values have not been re-checked."]),
    ko ? list([canvas && `바탕 ${canvas}`, text && `글자 ${text}`, accent && `강조 ${accent}`]) : list([canvas && `Page ${canvas}`, text && `text ${text}`, accent && `accent ${accent}`]),
    ...m.buttons.map((b) => {
      const round = b.radius && isRound(b.radius);
      return ko
        ? list([`버튼${b.place ? `(${b.place})` : ""} ${b.fill}`, b.label && `글자 ${b.label}`, b.height && `높이 ${b.height}`, b.radius && (round ? "완전히 둥글게" : `모서리 ${b.radius}`), b.size, b.weight && `굵기 ${b.weight}`])
        : list([`Button${b.place ? ` (${b.place})` : ""} ${b.fill}`, b.label && `label ${b.label}`, b.height && `height ${b.height}`, b.radius && (round ? "fully round" : `radius ${b.radius}`), b.size, b.weight && `weight ${b.weight}`]);
    }),
    ko
      ? list([body && `본문 ${body}`, face && (system(face) ? "글꼴은 기기의 시스템 글꼴" : `글꼴 ${face}`), heading && `제목 글꼴 ${heading}`])
      : list([body && `Body text ${body}`, face && (system(face) ? "in the device's system font" : `face ${face}`), heading && `heading face ${heading}`]),
    ko ? "여기 없는 값은 확인되지 않은 것이니 지어내지 말고 알려 줘." : "A value that is not here is unknown: tell me, do not make it up.",
    ko ? `더 필요하면 읽기: ${m.raw}` : `Need more? Read ${m.raw}`,
  ];
  return lines.filter((line) => line !== "").map((line) => line[0].toUpperCase() + line.slice(1)).join("\n");
}
