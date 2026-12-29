/**
 * Words of the brand page, in English and Korean (plain; Korean 합니다체, as in the mock-up the owner approved on
 * 2026-12-29). Only the frame around a reference: its values, its font and component names stay as the file writes them.
 * Client-safe: strings and formatters only. What a page says about one brand in sentences is data/brand-notes.
 */
import type { CopyLabels } from "@/components/brand-a/copy-button";
import { COPY_SAID } from "@/components/kit/copy-said";
import type { PageLocale } from "@/components/kit/paths";
import type { NoteValue } from "@/lib/brand-page/notes";
import type { Alternative, AskKind, FaceTerms, PartKind, ShapeSection, ShownFace, TypeSection } from "@/lib/brand-page/page.server";
import { firstFamily, type ComponentSample } from "@/lib/brand-page/recorded";
import { isRound } from "@/lib/brand-page/words";
import type { FontScript } from "@/lib/fonts/substitutes";

export interface BrandPageCopy {
  h1: (name: string) => string;
  use: string;
  copyMd: CopyLabels;
  /** On the bar that follows, where the name stands beside it. */
  copyShort: CopyLabels;
  connect: string;
  copyColor: (label: string, hex: string) => string;
  copied: string;
  facts: { lead: string; faces: string; body: string };
  system: string;
  ours: string;
  range: (from: string, to: string) => string;
  /** Before a value that does not say by itself what it measures. */
  field: Record<string, string>;
  type: {
    title: string;
    terms: Record<Exclude<FaceTerms, null>, string>; edition: (name: string, from: string) => string; usedIn: (places: string) => string; onlyThere: string; unseen: string;
    set: (type: TypeSection) => string | null;
    role: Record<string, string>; step: (key: string, weight?: number) => string;
    alternatives: string; instead: (names: readonly string[]) => string; off: (off: { height: number; width: number }) => string; scripts: Record<FontScript, string>; free: string; code: CopyLabels;
  };
  shape: { spacing: string; corners: string; shadows: string; pill: string; kinds: (n: number) => string };
  parts: {
    title: string; kind: Record<PartKind, string>; sample: Record<PartKind, string>; spec: (s: ComponentSample) => string;
    own: (parts: readonly string[]) => string; ownParts: Record<OwnPart, string>;
  };
  logo: { title: string; copy: CopyLabels; get: string };
  screens: { title: string; alt: (title: string) => string };
  ask: { title: string; kind: Record<AskKind, string>; copy: CopyLabels };
  agents: { title: string; list: string };
  near: string;
  source: { before: string; between: string; after: (more: number, checked: string | null) => string; official: string };
}

type OwnPart = "face" | "size" | "weight" | "padding";

/** True when a control's recorded padding says how far its label stands from the sides. A zero means its width is fixed. */
export const hasSidePadding = (s: ComponentSample) => {
  const parts = s.padding?.split(/\s+/) ?? [];
  return parseFloat(parts[1] ?? parts[0] ?? "") > 0;
};

/** What the page had to choose itself to draw these parts, said in one sentence; undefined when nothing. */
export function ownLine(t: BrandPageCopy["parts"], samples: readonly ComponentSample[]): string | undefined {
  const own: OwnPart[] = [
    ...(samples.some((s) => !s.family) ? ["face" as const] : []),
    ...(samples.some((s) => !s.fontSize) ? ["size" as const] : []),
    ...(samples.some((s) => !s.fontWeight) ? ["weight" as const] : []),
    ...(samples.some((s) => s.type === "input" || !hasSidePadding(s)) ? ["padding" as const] : []),
  ];
  return own.length ? t.own(own.map((part) => t.ownParts[part])) : undefined;
}

/** Under the name of the large face: who may use it, and what a visitor really sees when that is not simply the face. */
export function faceLine(t: BrandPageCopy["type"], face: ShownFace, type: TypeSection): string {
  return [
    face.placed ? t.usedIn(roleLine(t, face, true)) : null,
    face.terms ? t.terms[face.terms] : null,
    face.edition ? t.edition(face.edition.name, face.edition.from) : null,
    face.device && face.live ? t.onlyThere : null,
    // With sizes under it, the line above those says it.
    !face.live && !type.rows.length ? t.unseen : null,
  ].filter(Boolean).join(" ");
}

/** What a stand-in shares with the brand's face and what it loses: the words written for it, else the measured difference. */
export const alternativeLine = (t: BrandPageCopy["type"], a: Alternative): string | null => a.reason ?? (a.off ? t.off(a.off) : null);

export function spacingLine(t: BrandPageCopy, s: NonNullable<ShapeSection["spacing"]>): string {
  return s.from === s.to ? `${s.from}px` : t.range(`${s.from}px`, `${s.to}px`);
}
export function cornerLine(t: BrandPageCopy, c: NonNullable<ShapeSection["corners"]>): string {
  const plain = c.shown.filter((css) => !isRound(css) && parseFloat(css) <= 40);
  return [...(plain.length > 3 ? [t.range(c.from, c.to)] : plain), ...(c.round ? [t.shape.pill] : [])].join(", ");
}

/** A value a sentence of ours rests on, as text; null where it is drawn or there is nothing to show. */
export function valueLine(t: BrandPageCopy, value: NoteValue): string | null {
  switch (value.kind) {
    case "value": return value.of && t.field[value.of] ? `${t.field[value.of]} ${value.text}` : value.text;
    case "range": return t.range(value.from, value.to);
    case "names": return value.names.map((n) => (/^system$/i.test(n) ? t.system : firstFamily(n))).join(", ");
    default: return null;
  }
}

const list = (names: readonly string[], and: string) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")}${and}${names[names.length - 1]}`);

export const BRAND_PAGE_COPY: Record<PageLocale, BrandPageCopy> = {
  en: {
    h1: (name) => `${name} DESIGN.md`,
    use: "Use this DESIGN.md",
    copyMd: { copy: "Copy DESIGN.md", ...COPY_SAID.en }, copyShort: { copy: "Copy", ...COPY_SAID.en },
    connect: "Connect an agent",
    copyColor: (label, hex) => `Copy ${label} ${hex}`, copied: "Copied",
    facts: { lead: "Main color", faces: "Typeface", body: "Body text" },
    system: "System font",
    ours: "This is our reading of the file, not the company's own words.",
    range: (from, to) => `${from} to ${to}`,
    field: { letterSpacing: "letter-spacing", lineHeight: "line height", fontWeight: "weight", height: "height", padding: "padding", rounded: "corners" },
    type: {
      title: "Typography",
      terms: {
        open: "An open font: anyone may use it for free.", device: "It comes with the device.", apple: "It comes with Apple's devices, and may be used only to design for them.", paid: "A commercial font: it needs a license.",
        own: "Used by the company itself. We found no permission for others to use it.", mixed: "Its terms depend on how it is used.",
      },
      edition: (name, from) => `Drawn here as ${name}, the edition on ${from}.`, usedIn: (places) => `Where it is used: ${places}.`, onlyThere: "It shows as itself only on a device that has it.", unseen: "It cannot be drawn here.",
      set: ({ set, lead }) =>
        set.by === "lead" ? null
          : set.by === "recorded" ? `The lines below are set in ${list(set.names.map((n) => n || "the system font of your device"), " and ")}.`
            : set.by === "alternatives" ? `This face cannot be drawn here, so the lines below are set in faces that can stand in for it: ${list(set.names, " and ")}.`
              : lead?.live ? "The file does not say which face each size is set in, so only the sizes are shown." : lead ? "This face cannot be drawn here, so only the sizes are shown." : "The typeface is not confirmed, so only the sizes are shown.",
      role: { sans: "Main typeface", ui: "Interface", product: "Product", body: "Body text", text: "Body text", primary: "Main typeface", display: "Headings", heading: "Headings", brand: "Brand", mono: "Code", code: "Code", serif: "Serif", fallback: "Next in the stack", latin: "Latin letters", cjk: "Chinese, Japanese, Korean", marketing: "Marketing site", docs: "Documentation", corporate: "Company site", campaign: "Campaigns", owners: "Site for owners", login: "Sign-in", "mobile-tabs": "Tabs on phones", web: "Web", app: "App",
        ios: "iPhone", macos: "Mac", android: "Android", windows: "Windows", watchos: "Apple Watch", tvos: "Apple TV", visionos: "Vision Pro",
        korean: "Korean", japanese: "Japanese", chinese: "Chinese", "traditional-chinese": "Traditional Chinese", "simplified-chinese": "Simplified Chinese", thai: "Thai", english: "English", hangul: "Korean", kr: "Korean", tc: "Traditional Chinese", zh: "Chinese",
        base: "Main typeface", secondary: "Second typeface", title: "Titles", button: "Buttons", form: "Forms", navigation: "Menus", icon: "Icons", accent: "Emphasis", emphasis: "Emphasis", editorial: "Editorial", blog: "Blog",
        numerals: "Numerals", numeral: "Numerals", numeric: "Numerals", alphanumeric: "Latin letters and numerals", light: "Light text", bold: "Bold text" },
      step: (key, weight) => (weight ? `${key}, ${weight}` : key),
      alternatives: "Faces you can use instead", instead: (n) => `for ${n.join(", ")}`, off: (o) => `Its letters differ by ${o.height}% in height and ${o.width}% in width.`,
      scripts: { latin: "Latin letters and digits", hangul: "Hangul", kana: "Kana", "han-hans": "Simplified Chinese", "han-hant": "Traditional Chinese" }, free: "free", code: { copy: "Copy install code", ...COPY_SAID.en },
    },
    shape: { spacing: "Spacing", corners: "Corners", shadows: "Shadows", pill: "pill", kinds: (n) => (n === 1 ? "One" : n === 2 ? "Two" : n === 3 ? "Three" : String(n)) },
    parts: {
      title: "Buttons and parts",
      kind: { main: "Main button", secondary: "Second button", danger: "Delete button", button: "Button", input: "Field", badge: "Badge", tab: "Tab" },
      sample: { main: "Continue", secondary: "Cancel", danger: "Delete", button: "Continue", input: "Search", badge: "New", tab: "Home" },
      spec: (s) => [s.height, s.border ? `${s.border.split(/\s/)[0]} line` : isRound(s.radius, s.height) ? "pill" : `corners ${s.radius}`].filter(Boolean).join(", "),
      own: (p) => `Not recorded, or not possible to draw here, and so this site's own: ${p.join(", ")}.`, ownParts: { face: "typeface", size: "15px text", weight: "weight", padding: "side padding" },
    },
    logo: { title: "Logo", copy: { copy: "SVG", ...COPY_SAID.en }, get: "Download" },
    screens: { title: "Real screens", alt: (t) => `${t}, as it first opens` },
    ask: { title: "Ask like this", kind: { screen: "Screen", cards: "Card post", slides: "Slides" }, copy: { copy: "Copy", ...COPY_SAID.en } },
    agents: { title: "Connect the agent you use", list: "Agents" },
    near: "Similar companies",
    source: { before: "Read on ", between: ", ", after: (more, checked) => `${more ? ` and ${more} more` : ""}${checked ? `, last on ${checked}` : ""}.`, official: "Official design site" },
  },
  ko: {
    h1: (name) => `${name} DESIGN.md`,
    use: "이 DESIGN.md 쓰기",
    copyMd: { copy: "DESIGN.md 복사", ...COPY_SAID.ko }, copyShort: { copy: "복사", ...COPY_SAID.ko },
    connect: "에이전트에 연결",
    copyColor: (label, hex) => `${label} ${hex} 복사`, copied: "복사됨",
    facts: { lead: "대표색", faces: "서체", body: "본문" },
    system: "시스템 서체",
    ours: "회사의 설명이 아니라 저희가 파일을 읽고 쓴 글입니다.",
    range: (from, to) => `${from}에서 ${to}까지`,
    field: { letterSpacing: "자간", lineHeight: "행간", fontWeight: "굵기", height: "높이", padding: "여백", rounded: "모서리" },
    type: {
      title: "타이포그래피",
      terms: {
        open: "누구나 무료로 쓸 수 있는 서체입니다.", device: "기기에 들어 있는 서체입니다.", apple: "Apple 기기에 들어 있는 서체이고, Apple 기기에 쓸 화면을 그릴 때만 쓸 수 있습니다.", paid: "사용권을 사서 쓰는 서체입니다.",
        own: "회사가 자기 화면에 쓰는 서체입니다. 누구나 써도 된다는 허가는 찾지 못했습니다.", mixed: "쓰임에 따라 조건이 다른 서체입니다.",
      },
      edition: (name, from) => `여기서는 ${from}에 있는 ${name} 판으로 그렸습니다.`, usedIn: (places) => `${places}에 씁니다.`, onlyThere: "이 서체가 있는 기기에서만 제 모양으로 보입니다.", unseen: "여기서는 이 서체를 그릴 수 없습니다.",
      set: ({ set, lead }) =>
        set.by === "lead" ? null
          : set.by === "recorded" ? `아래 글은 ${set.names.map((n) => n || "보는 기기의 시스템").join(", ")} 서체로 그렸습니다.`
            : set.by === "alternatives" ? `이 서체는 여기서 그릴 수 없어서, 아래 글은 대신 쓸 수 있는 ${set.names.join(", ")} 서체로 그렸습니다.`
              : lead?.live ? "크기마다 어느 서체를 쓰는지 확인되지 않아서 크기만 보여 줍니다." : lead ? "이 서체는 여기서 그릴 수 없어서 크기만 보여 줍니다." : "어떤 서체인지 확인되지 않아서 크기만 보여 줍니다.",
      role: { sans: "기본 서체", ui: "화면", product: "제품", body: "본문", text: "본문", primary: "기본 서체", display: "제목", heading: "제목", brand: "브랜드", mono: "코드", code: "코드", serif: "명조 계열", fallback: "다음 순서", latin: "라틴 문자", cjk: "한중일 문자", marketing: "홍보 화면", docs: "문서", corporate: "회사 사이트", campaign: "캠페인", owners: "사장님 사이트", login: "로그인", "mobile-tabs": "모바일 탭", web: "웹", app: "앱",
        ios: "iPhone", macos: "Mac", android: "Android", windows: "Windows", watchos: "Apple Watch", tvos: "Apple TV", visionos: "Vision Pro",
        korean: "한국어", japanese: "일본어", chinese: "중국어", "traditional-chinese": "번체 중국어", "simplified-chinese": "간체 중국어", thai: "태국어", english: "영어", hangul: "한글", kr: "한국어", tc: "번체 중국어", zh: "중국어",
        base: "기본 서체", secondary: "보조 서체", title: "제목", button: "버튼", form: "입력칸", navigation: "메뉴", icon: "아이콘", accent: "강조", emphasis: "강조", editorial: "읽을거리", blog: "블로그",
        numerals: "숫자", numeral: "숫자", numeric: "숫자", alphanumeric: "영문과 숫자", light: "가는 글자", bold: "굵은 글자" },
      step: (key, weight) => (weight ? `${key}, 굵기 ${weight}` : key),
      alternatives: "대신 쓸 수 있는 서체", instead: (n) => `${n.join(", ")} 대신`, off: (o) => `글자 높이는 ${o.height}%, 폭은 ${o.width}% 다릅니다.`,
      scripts: { latin: "영문과 숫자", hangul: "한글", kana: "가나", "han-hans": "중국어 간체", "han-hant": "중국어 번체" }, free: "무료", code: { copy: "설치 코드 복사", ...COPY_SAID.ko },
    },
    shape: { spacing: "간격", corners: "모서리", shadows: "그림자", pill: "알약 모양", kinds: (n) => (n === 1 ? "한 가지" : n === 2 ? "두 가지" : n === 3 ? "세 가지" : `${n}가지`) },
    parts: {
      title: "버튼과 부품",
      kind: { main: "기본 버튼", secondary: "보조 버튼", danger: "삭제 버튼", button: "버튼", input: "입력칸", badge: "배지", tab: "탭" },
      sample: { main: "계속하기", secondary: "취소", danger: "삭제", button: "계속하기", input: "검색", badge: "새 글", tab: "홈" },
      spec: (s) => [s.height, s.border ? `선 ${s.border.split(/\s/)[0]}` : isRound(s.radius, s.height) ? "알약 모양" : `모서리 ${s.radius}`].filter(Boolean).join(", "),
      own: (p) => `${p.join(", ")}: 확인되지 않았거나 여기서 그릴 수 없어 이 사이트의 값으로 그렸습니다.`, ownParts: { face: "서체", size: "글자 크기 15px", weight: "굵기", padding: "좌우 여백" },
    },
    logo: { title: "로고", copy: { copy: "SVG", ...COPY_SAID.ko }, get: "받기" },
    screens: { title: "실제 화면", alt: (t) => `${t} 첫 화면` },
    ask: { title: "이렇게 부탁해 보세요", kind: { screen: "화면", cards: "카드뉴스", slides: "PPT" }, copy: { copy: "복사", ...COPY_SAID.ko } },
    agents: { title: "쓰던 에이전트에 연결하세요", list: "에이전트" },
    near: "비슷한 기업",
    source: { before: "값은 ", between: ", ", after: (more, checked) => `${more ? ` 외 ${more}곳` : ""}에서 확인했습니다.${checked ? ` 마지막으로 본 날은 ${checked.replace(/^(\d+)-0?(\d+)-0?(\d+).*$/, "$1년 $2월 $3일")}입니다.` : ""}`, official: "공식 디자인 사이트" },
  },
};

const DEVICES = ["ios", "macos", "android", "windows", "watchos", "tvos", "visionos"];
/** Where a face is used, in a few words: the devices its file places it on, then what it is for there; "web" only when that is all, or `withWeb`. */
export function roleLine(t: BrandPageCopy["type"], face: ShownFace, withWeb = false): string {
  // "ios-japanese" is a device and a language; a key in one piece ("mobile-tabs") has words of its own.
  const parts = face.roles.map((r) => r.toLowerCase()).flatMap((r) => (r in t.role ? [r] : [...DEVICES.filter((d) => r.startsWith(d + "-")).map((d) => [d, r.slice(d.length + 1)]).flat(), ...(DEVICES.some((d) => r.startsWith(d + "-")) ? [] : [r])]));
  const devices = face.platforms.some((p) => DEVICES.includes(p)) ? face.platforms.filter((p) => p !== "web") : parts.filter((p) => DEVICES.includes(p));
  const uses = parts.filter((p) => p !== "web" && !DEVICES.includes(p)), web = withWeb && [...parts, ...face.platforms].includes("web") ? ["web"] : [];
  // "latin-display" has no words of its own: what comes first says the most.
  const words = [...devices, ...web, ...uses].map((p) => t.role[p] ?? t.role[p.split("-")[0]] ?? p);
  return words.length ? [...new Set(words)].join(", ") : t.role.web;
}
