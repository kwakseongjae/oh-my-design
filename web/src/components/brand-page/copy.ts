/**
 * Words of the brand page, in English and Korean (plain; Korean 합니다체, as in the mock-up the owner approved on
 * 2026-12-29). Only the frame around a reference: its values, its font and component names stay as the file writes them.
 * Client-safe: strings and formatters only. What a page says about one brand in sentences is data/brand-notes.
 */
import type { CopyLabels } from "@/components/brand-a/copy-button";
import { COPY_SAID } from "@/components/kit/copy-said";
import type { PageLocale } from "@/components/kit/paths";
import type { NoteValue } from "@/lib/brand-page/notes";
import type { Alternative, AskKind, FaceTerms, PartKind, ShapeSection, ShownFace, ToldPart, TypeSection } from "@/lib/brand-page/page.server";
import type { RoleKey } from "@/lib/brand-page/record";
import type { ShutPlaces } from "@/lib/refusing-sites";
import { firstFamily, plainName, type ComponentSample, type Face, type Paint, type StateKey } from "@/lib/brand-page/recorded";
import { isRound } from "@/lib/brand-page/words";
import type { FontScript } from "@/lib/fonts/substitutes";
import type { ReadDays } from "@/lib/references/read-days.server";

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
    terms: Record<Exclude<FaceTerms, null>, string>; edition: (name: string, from: string) => string; usedIn: (places: string) => string; seen: (device: NonNullable<Face["device"]>) => string; unseen: string;
    /** In which faces the sizes are shown; `parts`: of the words in the drawn parts. */ set: (type: TypeSection, parts?: { /** Some of their texts name no step. */ rest: boolean }) => string | null; /** While the faces are on their way, and where they do not come. */ onlySizes: string;
    role: Record<string, string>; step: (key: string, weight?: number) => string;
    alternatives: string; instead: (names: readonly string[]) => string; off: (off: { height: number; width: number }) => string; scripts: Record<FontScript, string>; free: string; code: CopyLabels;
  };
  shape: { spacing: string; corners: string; shadows: string; pill: string; kinds: (n: number) => string };
  /** The sections of a filled reference (record.tsx). */
  record: { colours: string; role: Record<RoleKey, string>; /** One letter, to show a text colour as text. */ letter: string; parts: string; note: string; /** While the faces are on their way, and where they do not come. */ waiting: string; /** Where a logo stands and no genuine file of it is kept. */ noLogo: string };
  parts: {
    title: string; kind: Record<PartKind, string>; sample: Record<PartKind, string>; spec: (s: Partial<Pick<ComponentSample, "height" | "border" | "radius">>) => string;
    /** The face a part is seen in; null: the device's own. */ face: (name: string | null) => string; seen: (device: NonNullable<Face["device"]>) => string;
    /** Of a button given in numbers. */ told: string; value: Record<"fill" | "text" | "border" | "padding", string>; state: Record<StateKey, string>; paint: Record<Exclude<keyof Paint, "outlineOffset">, string>;
    own: (parts: readonly string[]) => string; ownParts: Record<OwnPart, string>;
  };
  logo: { title: string; copy: CopyLabels; get: string };
  screens: { title: string; alt: (title: string) => string };
  ask: { title: string; kind: Record<AskKind, string>; copy: CopyLabels };
  agents: { title: string; list: string };
  near: string;
  source: ReadCopy & { between: string; official: string;
    /** Where the site refuses automated reading: that first, with the day it was seen, then the same sentence in its own words. */
    refuses: ReadCopy & { said: (day: string) => string }; shut: (at: ShutPlaces) => string };
}

/** The sentence on where and when the values were read: what stands before the sites, what ends it (how many more, and the days), and the whole of it where no site is on record. */
interface ReadCopy { before: string; after: (more: number, days: ReadDays | null) => string; bare: (days: ReadDays) => string }

type OwnPart = "face" | "size" | "weight" | "padding" | "width";

/** How far the recorded padding keeps a control's label from its sides; null when none is recorded. Zero is a value: the width is then the control's own. */
export const sidePadding = (s: ComponentSample): number | null => {
  const parts = s.padding?.split(/\s+/) ?? [];
  return parts.length ? parseFloat(parts[1] ?? parts[0]) : null;
};

/** What the page had to choose itself to draw these parts, said in one sentence; undefined when nothing. `faces`: whether their own have arrived. */
export function ownLine(t: BrandPageCopy["parts"], samples: readonly ComponentSample[], faces = true): string | undefined {
  const own: OwnPart[] = [
    ...(!faces || samples.some((s) => !s.family) ? ["face" as const] : []),
    ...(samples.some((s) => !s.fontSize) ? ["size" as const] : []),
    ...(samples.some((s) => !s.fontWeight) ? ["weight" as const] : []),
    ...(samples.some((s) => sidePadding(s) === null) ? ["padding" as const] : []),
    ...(samples.some((s) => s.type === "input" || sidePadding(s) === 0) ? ["width" as const] : []),
  ];
  return own.length ? t.own(own.map((part) => t.ownParts[part])) : undefined;
}

/** On a part's card: the face its label is seen in, where that is not simply the large one above. */
export function partFaceLine(t: BrandPageCopy["parts"], face: Face | undefined, large: Face | undefined): string | null {
  if (!face) return null; // this site's own, which the line under the parts says
  return face.device ? t.seen(face.device) : face.css === large?.css ? null : t.face(face.needs.length ? plainName(face.needs[0]) : null);
}

/** What the file records of a button that is not drawn, a line for each value; two states that change the same share one. */
export function toldLines(t: BrandPageCopy["parts"], { button }: ToldPart): { what: string; value: string }[] {
  const states = new Map<string, Set<string>>();
  for (const { key, paint } of button.states) {
    const value = typeof paint === "string" ? paint : (Object.keys(t.paint) as (keyof typeof t.paint)[]).flatMap((k) => {
      const v = paint[k];
      if (v === undefined) return [];
      return [k === "underline" ? (v === "underline" ? t.paint[k] : `${t.paint[k]} ${String(v).replace(/^underline\s+/i, "")}`) : `${t.paint[k]} ${v}`];
    }).join(", ");
    if (value) states.set(value, (states.get(value) ?? new Set()).add(t.state[key]));
  }
  return [
    ...(["fill", "text", "border", "padding"] as const).flatMap((key) => (button[key] ? [{ what: t.value[key], value: button[key] }] : [])),
    ...[...states].slice(0, 3).map(([value, keys]) => ({ what: [...keys].join(", "), value })),
  ];
}

/** Under the name of the large face: who may use it, and what a visitor really sees when that is not simply the face. `here`: whether it has arrived. */
export function faceLine(t: BrandPageCopy["type"], face: ShownFace, type: TypeSection, here = true): string {
  return [
    face.placed ? t.usedIn(roleLine(t, face, true)) : null,
    face.terms ? t.terms[face.terms] : null,
    here && face.edition ? t.edition(face.edition.name, face.edition.from) : null,
    here && face.live?.device ? t.seen(face.live.device) : null,
    // Unless the line above the sizes says it of this same face.
    !face.live && (!type.rows.length || type.set.web.length || (type.set.standins.length > 0 && !type.set.standins.some((s) => s.face === face.name))) ? t.unseen : null,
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

/** Every line is set in the large face, which is what a reader takes for granted: nothing has to be said. */
const onlyLead = ({ set, lead }: TypeSection) => !set.left && !set.device.length && !set.standins.length && set.web.length === 1 && Boolean(lead?.live) && !lead!.live!.device && set.web[0] === lead!.name;

const list = (names: readonly string[], and: string) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")}${and}${names[names.length - 1]}`);

/* The days are plain numbers in the files, so they are written out here without a time zone in the way. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const day = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return { y, m, d }; };
const enDay = (iso: string) => { const { y, m, d } = day(iso); return `${MONTHS[m - 1]} ${d}, ${y}`; };
function enDays({ from, to }: ReadDays): string {
  const a = day(from);
  return from === to ? `on ${enDay(to)}` : `from ${a.y === day(to).y ? `${MONTHS[a.m - 1]} ${a.d}` : enDay(from)} to ${enDay(to)}`;
}
const koDay = (iso: string) => { const { y, m, d } = day(iso); return `${y}년 ${m}월 ${d}일`; };
function koDays({ from, to }: ReadDays): string {
  const a = day(from), b = day(to), first = koDay(from);
  return from === to ? `${first}에 ` : `${first}부터 ${a.y === b.y ? "" : `${b.y}년 `}${b.m}월 ${b.d}일까지 `;
}

const enRead = (read: string): ReadCopy => ({
  before: `${read} on `,
  after: (more, days) => `${more ? ` and ${more} more` : ""}${days ? `${days.from === days.to ? "" : ","} ${enDays(days)}` : ""}.`,
  bare: (days) => `${read} ${enDays(days)}.`,
});
const koRead = (read: string): ReadCopy => ({
  before: "값은 ",
  after: (more, days) => `${more ? ` 외 ${more}곳` : ""}에서 ${days ? koDays(days) : ""}${read}`,
  bare: (days) => `값은 ${koDays(days)}${read}`,
});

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
      edition: (name, from) => `Drawn here as ${name}, the edition on ${from}.`, usedIn: (places) => `Where it is used: ${places}.`, seen: (d) => `${d.on === "apple" ? "Apple devices show it here" : "Devices that have it show it here"}, others ${d.instead}.`, unseen: "It cannot be drawn here.",
      set: (type, parts) => {
        const { set, lead, rows } = type;
        const lines = parts ? "The words in the components" : "The lines below";
        if (parts && set.left === rows.length) return "The words in the components are set in this site's own typeface: the company's cannot be drawn here.";
        if (set.left === rows.length) return lead?.live ? "The file does not say which face each size is set in, so only the sizes are shown." : lead ? "This face cannot be drawn here, so only the sizes are shown." : "The typeface is not confirmed, so only the sizes are shown.";
        const web = list(set.web.map((n) => n || "the system font of your device"), " and "), names = list([...new Set(set.standins.flatMap((s) => s.names))], " and "), one = set.standins.length === 1 ? set.standins[0].face : null;
        const where = (on: "apple" | "some") => (on === "apple" ? "Apple devices" : "devices that have it");
        return [
          !parts && onlyLead(type) ? null
            : set.device.length === 1 && !set.device[0].partly ? `${lines} show in ${list(set.device[0].names, " and ")} on ${where(set.device[0].on)}, and in ${web} on others.`
              : [web ? `${lines} are set in ${web}.` : null, ...set.device.map((d) => `On ${where(d.on)}, ${d.partly ? "some of them show" : "they show"} in ${list(d.names, " and ")}.`)].filter(Boolean).join(" ") || null,
          !names ? null
            : web ? `Faces that cannot be drawn here are shown in ones that can stand in for them: ${names}.`
              : one && one !== lead?.name ? `${one} cannot be drawn here, so its lines are set in faces that can stand in for it: ${names}.`
                : `${one ? "This face" : "These faces"} cannot be drawn here, so ${lines[0].toLowerCase()}${lines.slice(1)} are set in faces that can stand in for ${one ? "it" : "them"}: ${names}.`,
          parts ? (set.left || parts.rest ? "The rest are set in this site's own typeface." : null) : set.left ? "Of the rest only the size is shown." : null,
        ].filter(Boolean).join(" ") || null;
      },
      onlySizes: "Only the sizes are shown.",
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
    record: { colours: "Colours", role: { grounds: "Grounds", text: "Text", lines: "Lines", accents: "Accents", status: "Status" }, letter: "A", parts: "What its screens are made of", note: "Drawn from the values in the file. The words, pictures and icons in them are ours, not the company's.", waiting: "Words whose typeface has not arrived are set in this site's own.", noLogo: "Where a logo stands and we have no file of it, the place is empty." },
    parts: {
      title: "Components",
      kind: { main: "Main button", secondary: "Second button", danger: "Delete button", button: "Button", input: "Field", badge: "Badge", tab: "Tab" },
      sample: { main: "Continue", secondary: "Cancel", danger: "Delete", button: "Continue", input: "Search", badge: "New", tab: "Home" },
      spec: (s) => [s.height, s.border ? `${s.border.split(/\s/)[0]} line` : !s.radius ? null : isRound(s.radius, s.height) ? "pill" : `corners ${s.radius}`].filter(Boolean).join(", "),
      face: (name) => (name ? `Set in ${name}` : "Set in your device's system font"), seen: (d) => `${d.name} ${d.on === "apple" ? "on Apple devices" : "where the device has it"}, ${d.instead} elsewhere`,
      told: "Where a button is given only in numbers, a value needed to draw it is not on record or cannot be drawn here.", value: { fill: "Background", text: "Label", border: "Line", padding: "Padding" },
      state: { hover: "Hovered", pressed: "Pressed", active: "Pressed", focus: "Focused", disabled: "Disabled", selected: "Selected", checked: "Checked", error: "Error" },
      paint: { fill: "background", text: "label", border: "line", shadow: "shadow", outline: "outline", opacity: "opacity", transform: "transform", filter: "brightness", underline: "underline" },
      own: (p) => `Not recorded, or not possible to draw here, and so this site's own: ${p.join(", ")}.`, ownParts: { face: "typeface", size: "15px text", weight: "weight", padding: "side padding", width: "width" },
    },
    logo: { title: "Logo", copy: { copy: "SVG", ...COPY_SAID.en }, get: "Download" },
    screens: { title: "Screens", alt: (t) => `${t}, as it first opens` },
    ask: { title: "Ask like this", kind: { screen: "Screen", cards: "Card post", slides: "Slides" }, copy: { copy: "Copy", ...COPY_SAID.en } },
    agents: { title: "Connect the agent you use", list: "Agents" },
    near: "Similar companies",
    source: {
      ...enRead("Read"), between: ", ", official: "Official design site",
      refuses: { ...enRead("The values were read"), said: (day) => `This site refuses automated reading (seen on ${enDay(day)}). ` },
      shut: ({ places, day }) => `Closed to automated reading: ${places.join(", ")} (seen on ${enDay(day)}).`,
    },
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
      edition: (name, from) => `여기서는 ${from}에 있는 ${name} 판으로 그렸습니다.`, usedIn: (places) => `${places}에 씁니다.`, seen: (d) => `${d.on === "apple" ? "Apple 기기" : "이 서체가 있는 기기"}에서는 이 서체로, 다른 기기에서는 ${d.instead} 서체로 보입니다.`, unseen: "여기서는 이 서체를 그릴 수 없습니다.",
      set: (type, parts) => {
        const { set, lead, rows } = type;
        const lines = parts ? "컴포넌트 안의 글" : "아래 글";
        if (parts && set.left === rows.length) return "회사의 서체를 여기서 그릴 수 없어서, 컴포넌트 안의 글은 이 사이트의 서체로 그렸습니다.";
        if (set.left === rows.length) return lead?.live ? "크기마다 어느 서체를 쓰는지 확인되지 않아서 크기만 보여 줍니다." : lead ? "이 서체는 여기서 그릴 수 없어서 크기만 보여 줍니다." : "어떤 서체인지 확인되지 않아서 크기만 보여 줍니다.";
        const web = set.web.map((n) => n || "보는 기기의 시스템").join(", "), names = [...new Set(set.standins.flatMap((s) => s.names))].join(", "), one = set.standins.length === 1 ? set.standins[0].face : null;
        return [
          !parts && onlyLead(type) ? null
            : set.device.length === 1 && !set.device[0].partly ? `${lines}은 ${set.device[0].on === "apple" ? "Apple 기기" : "이 서체가 있는 기기"}에서는 ${set.device[0].names.join(", ")} 서체로, 다른 기기에서는 ${web} 서체로 보입니다.`
              : [web ? `${lines}은 ${web} 서체로 그렸습니다.` : null, ...set.device.map((d) => `${d.on === "apple" ? "Apple 기기" : `${d.names.join(", ")} 서체가 있는 기기`}에서는 ${d.partly ? "일부가 " : ""}${d.on === "apple" ? `${d.names.join(", ")} 서체` : "그 서체"}로 보입니다.`)].filter(Boolean).join(" ") || null,
          !names ? null
            : web ? `여기서 그릴 수 없는 서체는 대신 쓸 수 있는 ${names} 서체로 그렸습니다.`
              : one && one !== lead?.name ? `${one} 서체는 여기서 그릴 수 없어서, 그 줄은 대신 쓸 수 있는 ${names} 서체로 그렸습니다.`
                : `${one ? "이 서체는" : "이 서체들은"} 여기서 그릴 수 없어서, ${lines}은 대신 쓸 수 있는 ${names} 서체로 그렸습니다.`,
          parts ? (set.left || parts.rest ? "나머지는 이 사이트의 서체로 그렸습니다." : null) : set.left ? "나머지는 크기만 보여 줍니다." : null,
        ].filter(Boolean).join(" ") || null;
      },
      onlySizes: "크기만 보여 줍니다.",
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
    record: { colours: "색", role: { grounds: "바탕", text: "글자", lines: "선", accents: "강조", status: "상태" }, letter: "가", parts: "화면을 이루는 컴포넌트", note: "파일에 적힌 값으로 그렸습니다. 안에 든 글과 사진, 아이콘은 회사의 것이 아니라 저희가 넣은 것입니다.", waiting: "서체가 아직 오지 않은 글은 이 사이트의 서체로 보입니다.", noLogo: "로고 파일이 없는 자리는 비워 두었습니다." },
    parts: {
      title: "컴포넌트",
      kind: { main: "기본 버튼", secondary: "보조 버튼", danger: "삭제 버튼", button: "버튼", input: "입력칸", badge: "배지", tab: "탭" },
      sample: { main: "계속하기", secondary: "취소", danger: "삭제", button: "계속하기", input: "검색", badge: "새 글", tab: "홈" },
      spec: (s) => [s.height, s.border ? `선 ${s.border.split(/\s/)[0]}` : !s.radius ? null : isRound(s.radius, s.height) ? "알약 모양" : `모서리 ${s.radius}`].filter(Boolean).join(", "),
      face: (name) => (name ? `${name} 서체` : "기기의 시스템 서체"), seen: (d) => (d.on === "apple" ? `Apple 기기에서는 ${d.name}, 다른 기기에서는 ${d.instead} 서체` : `기기에 따라 ${d.name} 또는 ${d.instead} 서체`),
      told: "수치로만 적은 버튼은 그리는 데 필요한 값이 기록에 없거나, 여기서 그릴 수 없는 값입니다.", value: { fill: "배경", text: "글자색", border: "선", padding: "여백" },
      state: { hover: "올렸을 때", pressed: "눌렀을 때", active: "눌렀을 때", focus: "초점이 왔을 때", disabled: "쓸 수 없을 때", selected: "골랐을 때", checked: "표시했을 때", error: "오류일 때" },
      paint: { fill: "배경", text: "글자", border: "선", shadow: "그림자", outline: "바깥선", opacity: "불투명도", transform: "변형", filter: "밝기", underline: "밑줄" },
      own: (p) => `${p.join(", ")}: 확인되지 않았거나 여기서 그릴 수 없어 이 사이트의 값으로 그렸습니다.`, ownParts: { face: "서체", size: "글자 크기 15px", weight: "굵기", padding: "좌우 여백", width: "너비" },
    },
    logo: { title: "로고", copy: { copy: "SVG", ...COPY_SAID.ko }, get: "받기" },
    screens: { title: "화면", alt: (t) => `${t} 첫 화면` },
    ask: { title: "이렇게 부탁해 보세요", kind: { screen: "화면", cards: "카드뉴스", slides: "PPT" }, copy: { copy: "복사", ...COPY_SAID.ko } },
    agents: { title: "쓰던 에이전트에 연결하세요", list: "에이전트" },
    near: "비슷한 기업",
    source: {
      ...koRead("확인했습니다."), between: ", ", official: "공식 디자인 사이트",
      refuses: { ...koRead("읽은 것입니다."), said: (day) => `이 사이트는 자동 읽기를 막습니다(${koDay(day)} 확인). ` },
      shut: ({ places, day }) => `자동 읽기를 막는 곳: ${places.join(", ")}(${koDay(day)} 확인).`,
    },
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
