/**
 * Words of the brand page, in English and Korean (plain; Korean 합니다체, as in the mock-ups the owner approved on
 * 2026-12-28). Only the frame around a reference: its DESIGN.md, its values, its font and component names stay as the
 * file writes them. Client-safe: strings and formatters only. Sentences built from values: lib/brand-page/words.ts.
 */
import type { CopyLabels } from "@/components/brand-a/copy-button";
import type { PageLocale } from "@/components/kit/paths";
import type { FactKind, PartKind, TypeSection } from "@/lib/brand-page/page.server";
import { firstFamily, isSystemFace, type ComponentSample, type StateKey } from "@/lib/brand-page/recorded";
import { isRound } from "@/lib/brand-page/words";
import type { FontLicense } from "@/lib/font-registry";
import type { ShareLabels } from "@/components/reference-share-button";

export interface BrandPageCopy {
  h1: (name: string) => string;
  trail: string;
  use: string;
  copyMd: CopyLabels;
  download: string;
  official: string;
  share: ShareLabels;
  copyColor: (label: string | null, hex: string) => string;
  copied: string;
  fact: (kind: FactKind, value: string, place?: string) => { value: string; label: string };
  agents: {
    title: string; lead: string; rest: string; list: string;
    any: string; anyWay: string;
    messageFor: (name: string) => string; messageForAny: string; commandFor: (name: string) => string; fileFor: (name: string) => string;
    askFor: (name: string, id: string) => string; askLabel: string;
    copyText: CopyLabels; copyCommand: CopyLabels; connect: string;
  };
  logo: {
    title: string;
    lead: (from: string, icon: boolean) => string; rest: (icon: boolean) => string;
    refusedLead: (name: string) => string; refusedWhy: (by: string) => string; guideline: string;
    card: (key: string, onDark: boolean) => string;
    note: string; ask: string;
  };
  parts: {
    title: string; states: (keys: readonly StateKey[]) => string; still: string; own: (parts: readonly string[]) => string; ownParts: Record<OwnPart, string>; more: (n: number) => string;
    kind: Record<PartKind, string>; sample: Record<PartKind, string>;
    rest: string; state: Record<StateKey, string>;
    spec: (s: ComponentSample) => string;
  };
  screens: { title: string; lead: (n: number) => string; rest: string; all: (n: number) => string; alt: (title: string) => string };
  type: {
    /** `sizes`: the title when the file names no face. */
    title: string; sizes: string;
    system: string; alsoSystem: (role: string | null) => string; faces: (names: readonly string[]) => string;
    drawn: string; drawnIn: (names: readonly string[]) => string; systemName: string; bars: (n: number) => string; noSample: string;
    edition: (recorded: string, loaded: string, from: string) => string; onlyThere: (names: readonly string[]) => string;
    role: Record<string, string>; tier: (key: string) => { label: string; lang?: "en" }; weight: (n: number) => string;
    license: Record<FontLicense, string>; get: (where: string) => string;
  };
  doc: { title: string; lead: string; rest: (kb: number) => string; open: string; close: string };
  near: { title: string; rest: (kind: string) => string };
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


/**
 * What the type section says above its samples: the recorded faces, and in which face each sample is really set. The
 * second half is read from the samples themselves, so the page never says "set in it" over another face.
 */
export function typeLines(t: BrandPageCopy["type"], type: TypeSection): { lead?: string; rest?: string } {
  const named = [...new Map(type.faces.filter((f) => !isSystemFace(f.family)).map((f) => [f.name, f])).values()];
  const system = type.faces.find((f) => isSystemFace(f.family));
  const sets = [...new Set(type.rows.flatMap((r) => (r.specimen ? [r.specimen.css] : [])))].map((css) => {
    const face = type.faces.find((f) => f.live === css);
    return isSystemFace(css) ? { name: t.systemName } : { face, name: face?.name ?? firstFamily(css) };
  });
  // Without a sample per size, each face that loads shows its own name.
  const drawn = sets.length ? sets.flatMap((s) => (s.face ? [s.face] : [])) : named.filter((f) => f.live);
  const only = named.length === 1 && !system && sets.length === 1 && sets[0].face === named[0];
  const there = drawn.flatMap((f) => (f.device && f.live ? [firstFamily(f.live)] : []));
  return {
    lead: named.length ? t.faces(named.map((f) => f.name)) : system ? t.system : undefined,
    rest: [
      named.length && system ? t.alsoSystem(t.role[system.role] ?? null) : null,
      !sets.length || !named.length ? null : only ? t.drawn : t.drawnIn(sets.map((s) => s.name)),
      ...drawn.flatMap((f) => (f.edition ? [t.edition(f.name, f.edition.name, f.edition.from)] : [])),
      there.length ? t.onlyThere(there) : null,
      !sets.length && named.length && !drawn.length ? t.bars(named.length) : null,
    ].filter(Boolean).join(" ") || undefined,
  };
}

export const BRAND_PAGE_COPY: Record<PageLocale, BrandPageCopy> = {
  en: {
    h1: (name) => `${name} DESIGN.md`,
    trail: "Where this page is",
    use: "Use this DESIGN.md",
    copyMd: { copy: "Copy DESIGN.md", copied: "Copied", failed: "Copy failed" },
    download: "Download",
    official: "Official site",
    share: { share: "Share", copied: "Copied", aria: "Copy share link", ariaCopied: "Share link copied" },
    copyColor: (label, hex) => (label ? `Copy ${label} ${hex}` : `Copy ${hex}`),
    copied: "Copied",
    fact: (kind, value, place) => {
      const at = place ? ` (${place})` : "";
      switch (kind) {
        case "lead": return { value, label: "Main color" };
        case "height": return { value, label: `Button height${at}` };
        case "radius": return { value: value === "round" ? "Fully round" : value, label: `Button corners${at}` };
        case "face": return { value: value === "system" ? "System font" : value, label: "Typeface" };
        case "heading": return { value, label: "Heading typeface" };
        case "colors": return { value, label: value === "1" ? "Color" : "Colors" };
        case "sizes": return { value, label: value === "1" ? "Text size" : "Text sizes" };
        case "components": return { value, label: value === "1" ? "Component" : "Components" };
        case "screens": return { value, label: value === "1" ? "Real screen" : "Real screens" };
      }
    },
    agents: {
      title: "Give it to my agent", lead: "Pick your agent and copy what it needs.", rest: "A message carries the key values in it.", list: "Agents",
      any: "Any agent", anyWay: "one message",
      messageFor: (n) => `Message for ${n}`, messageForAny: "Message for any agent", commandFor: (n) => `Command for ${n}`, fileFor: (n) => `Settings for ${n}`,
      askFor: (n, id) => `Get the ${n} (${id}) brief from oh-my-design and follow it on this project's screen. If a value is missing, tell me; do not make it up.`, askLabel: "Then say",
      copyText: { copy: "Copy message", copied: "Copied", failed: "Copy failed" }, copyCommand: { copy: "Copy", copied: "Copied", failed: "Copy failed" }, connect: "Connect it for good",
    },
    logo: {
      title: "Logo",
      lead: (from, icon) => (icon ? `The icon ${from} names as its own.` : `SVG files from ${from}.`),
      rest: (icon) => (icon ? "It is not the full logo. Do not change its shape or color, and use it only to name the company." : "Do not change their shape or color, and use them only to name the company."),
      refusedLead: (n) => `The ${n} logo is not shown here.`, refusedWhy: (by) => ({ line: "The company forbids changing it or adding effects, and asks to be contacted about some uses.", cybozu: "The company asks for an application and a review before its logo is used.", loglass: "The company asks to be contacted before its logo is used on the web." })[by] ?? "The company's guideline does not allow it.", guideline: "Official guideline",
      card: (key, onDark) => (onDark ? "On a dark ground" : key === "symbol" ? "Symbol" : key === "combined" ? "Symbol and name" : key === "icon" ? "Icon" : "Name"),
      note: "The mark belongs to the company. If it asks, the mark comes down right away.", ask: "Ask for a removal",
    },
    parts: {
      title: "Buttons and parts",
      states: (keys) => `At rest, ${keys.map((k) => ({ hover: "on hover", pressed: "pressed", active: "active", focus: "focused", disabled: "disabled", selected: "selected", checked: "checked", error: "in error" })[k]).join(", ")}: each has its own recorded values.`,
      still: "Parts whose size is recorded.", own: (p) => `What is not recorded, or cannot be drawn here, is this site's own: ${p.join(", ")}.`, ownParts: { face: "typeface", size: "15px text", weight: "weight", padding: "side padding" }, more: (n) => (n === 1 ? "1 component" : `${n} components`),
      kind: { main: "Main button", secondary: "Second button", danger: "Delete button", button: "Button", input: "Field", badge: "Badge", tab: "Tab" },
      sample: { main: "Continue", secondary: "Cancel", danger: "Delete", button: "Continue", input: "Search", badge: "New", tab: "Home" },
      rest: "At rest", state: { hover: "Hover", pressed: "Pressed", active: "Active", focus: "Focus", disabled: "Disabled", selected: "Selected", checked: "Checked", error: "Error" },
      spec: (s) => [
        s.fill ? (s.fill === "transparent" ? "clear" : s.fill.includes("gradient") ? "gradient" : s.fill) : null,
        s.border ? `${s.border.split(/\s/)[0]} line` : null, s.height ? `${s.height} tall` : null, isRound(s.radius) ? "fully round" : `corners ${s.radius}`,
        s.fontSize ? `text ${s.fontSize}px${s.fontWeight ? ` ${s.fontWeight}` : ""}` : null,
      ].filter(Boolean).join(", "),
    },
    screens: { title: "Real screens", lead: (n) => (n === 1 ? "1 screen of the service." : `${n} screens of the service.`), rest: "Desktop and phone side by side.", all: (n) => `All ${n}`, alt: (t) => `${t}, as it first opens` },
    type: {
      title: "Typeface", sizes: "Text sizes",
      system: "It uses the system font of the device.", faces: (n) => `${n.join(", ")}.`, alsoSystem: (role) => (role ? `The ${/^[A-Z][a-z]/.test(role) ? role[0].toLowerCase() + role.slice(1) : role} is the system font of the device.` : "It also uses the system font of the device."),
      drawn: "The samples are set in it.", drawnIn: (n) => `The samples are set in ${n.join(" and ")}.`, systemName: "the system font of your device", bars: (n) => `${n > 1 ? "They" : "It"} cannot be drawn here, so bars show the sizes.`, noSample: "no sample",
      edition: (a, b, from) => `${a} is drawn as ${b}, the edition on ${from}.`, onlyThere: (n) => `${n.join(", ")} shows only on a device that has it.`,
      role: { sans: "Main typeface", ui: "Interface typeface", product: "Product typeface", body: "Body typeface", text: "Text typeface", primary: "Main typeface", display: "Heading typeface", heading: "Heading typeface", brand: "Brand typeface", mono: "Code typeface", code: "Code typeface", serif: "Serif typeface", fallback: "Next in the stack", latin: "Latin typeface", cjk: "CJK typeface" },
      tier: (key) => ({ label: key }), weight: (n) => String(n),
      license: { OFL: "Open font, OFL", "Apache 2.0": "Open font, Apache 2.0", Proprietary: "Commercial font", "Brand-proprietary": "Brand face, not distributed", System: "System font", Mixed: "Mixed licences" },
      get: (w) => `Get it from ${w}`,
    },
    doc: { title: "The whole DESIGN.md", lead: "Everything above comes from this file.", rest: (kb) => `${kb} KB, in English.`, open: "Show all of it", close: "Fold" },
    near: { title: "Similar brands", rest: (kind) => `More in ${/^[A-Z][a-z -]+$/.test(kind) ? kind.toLowerCase() : kind}.` },
  },
  ko: {
    h1: (name) => `${name} DESIGN.md`,
    trail: "이 페이지의 위치",
    use: "이 DESIGN.md 쓰기",
    copyMd: { copy: "DESIGN.md 복사", copied: "복사했습니다", failed: "복사하지 못했습니다" },
    download: "내려받기",
    official: "공식 사이트",
    share: { share: "공유", copied: "복사했습니다", aria: "공유 링크 복사", ariaCopied: "공유 링크를 복사했습니다" },
    copyColor: (label, hex) => (label ? `${label} ${hex} 복사` : `${hex} 복사`),
    copied: "복사됨",
    fact: (kind, value, place) => {
      const at = place ? `${place} ` : "";
      switch (kind) {
        case "lead": return { value, label: "대표색" };
        case "height": return { value, label: `${at}버튼 높이` };
        case "radius": return { value: value === "round" ? "완전히 둥글게" : value, label: `${at}버튼 모서리` };
        case "face": return { value: value === "system" ? "시스템 글꼴" : value, label: "글꼴" };
        case "heading": return { value, label: "제목 글꼴" };
        case "colors": return { value: `${value}개`, label: "색" };
        case "sizes": return { value: `${value}단계`, label: "글자 크기" };
        case "components": return { value: `${value}개`, label: "부품" };
        case "screens": return { value: `${value}장`, label: "실제 화면" };
      }
    },
    agents: {
      title: "내 에이전트에 주기", lead: "쓰는 에이전트를 고르면 보낼 글이나 명령이 나옵니다.", rest: "글에는 핵심 값이 들어 있습니다.", list: "에이전트",
      any: "아무 에이전트나", anyWay: "글 하나",
      messageFor: (n) => `${n}에 보낼 글`, messageForAny: "에이전트에 보낼 글", commandFor: (n) => `${n}에 넣을 명령`, fileFor: (n) => `${n}에 넣을 설정`,
      askFor: (n, id) => `oh-my-design에서 ${n}(${id}) 요약을 받아서 이 프로젝트의 화면에 적용해 줘. 없는 값은 지어내지 말고 알려 줘.`, askLabel: "그다음 이렇게",
      copyText: { copy: "글 복사", copied: "복사했습니다", failed: "복사하지 못했습니다" }, copyCommand: { copy: "복사", copied: "복사했습니다", failed: "복사하지 못했습니다" }, connect: "계속 쓰게 연결하기",
    },
    logo: {
      title: "로고",
      lead: (from, icon) => (icon ? `${from}에서 사이트 아이콘으로 쓰는 그림입니다.` : `${from}에서 받은 SVG입니다.`),
      rest: (icon) => (icon ? "로고 전체는 아닙니다. 모양과 색을 바꾸지 말고, 그 회사를 가리킬 때만 쓰세요." : "모양과 색을 바꾸지 말고, 그 회사를 가리킬 때만 쓰세요."),
      refusedLead: (n) => `${n}의 로고는 싣지 않습니다.`, refusedWhy: (by) => ({ line: "회사가 변형과 효과를 금지하고 쓰임에 따라 문의를 요구합니다.", cybozu: "회사가 로고를 쓰기 전에 신청과 심사를 요구합니다.", loglass: "회사가 웹에 쓰기 전에 먼저 문의하라고 안내합니다." })[by] ?? "회사의 로고 안내가 허용하지 않습니다.", guideline: "공식 안내",
      card: (key, onDark) => (onDark ? "어두운 바탕" : key === "symbol" ? "심볼" : key === "combined" ? "심볼과 이름" : key === "icon" ? "아이콘" : "이름"),
      note: "상표는 그 회사의 것입니다. 회사에서 내려 달라고 하면 바로 내립니다.", ask: "내려 달라고 요청하기",
    },
    parts: {
      title: "버튼과 부품",
      states: (keys) => `평소, ${keys.map((k) => ({ hover: "올렸을 때", pressed: "눌렀을 때", active: "눌렀을 때", focus: "키보드 초점", disabled: "꺼졌을 때", selected: "골랐을 때", checked: "체크했을 때", error: "오류일 때" })[k]).filter((k, i, all) => all.indexOf(k) === i).join(", ")}의 값이 따로 있습니다.`,
      still: "크기까지 확인된 부품입니다.", own: (p) => `확인되지 않았거나 여기서 그릴 수 없는 것은 이 사이트의 값입니다: ${p.join(", ")}.`, ownParts: { face: "글꼴", size: "글자 크기 15px", weight: "굵기", padding: "좌우 여백" }, more: (n) => `부품 ${n}개`,
      kind: { main: "기본 버튼", secondary: "보조 버튼", danger: "삭제 버튼", button: "버튼", input: "입력칸", badge: "배지", tab: "탭" },
      sample: { main: "계속하기", secondary: "취소", danger: "삭제", button: "계속하기", input: "검색", badge: "새 글", tab: "홈" },
      rest: "평소", state: { hover: "올렸을 때", pressed: "눌렀을 때", active: "눌렀을 때", focus: "키보드 초점", disabled: "꺼졌을 때", selected: "골랐을 때", checked: "체크했을 때", error: "오류일 때" },
      spec: (s) => [
        s.fill ? (s.fill === "transparent" ? "투명" : s.fill.includes("gradient") ? "그러데이션" : s.fill) : null,
        s.border ? `선 ${s.border.split(/\s/)[0]}` : null, s.height ? `높이 ${s.height}` : null, isRound(s.radius) ? "완전히 둥글게" : `모서리 ${s.radius}`,
        s.fontSize ? `글자 ${s.fontSize}px${s.fontWeight ? ` 굵기 ${s.fontWeight}` : ""}` : null,
      ].filter(Boolean).join(", "),
    },
    screens: { title: "실제 화면", lead: (n) => `이 서비스의 화면 ${n}장.`, rest: "데스크톱과 폰을 함께 봅니다.", all: (n) => `${n}장 모두`, alt: (t) => `${t} 첫 화면` },
    type: {
      title: "글꼴", sizes: "글자 크기",
      system: "보는 기기의 시스템 글꼴을 씁니다.", faces: (n) => `${n.join(", ")}.`, alsoSystem: (role) => (role ? `${role}은 보는 기기의 시스템 글꼴입니다.` : "보는 기기의 시스템 글꼴도 씁니다."),
      drawn: "견본은 이 글꼴로 그렸습니다.", drawnIn: (n) => `견본은 ${n.join(", ")} 글꼴로 그렸습니다.`, systemName: "보는 기기의 시스템", bars: () => "여기서는 이 글꼴을 그릴 수 없어서 크기를 막대로 보여 줍니다.", noSample: "견본 없음",
      edition: (a, b, from) => `${a}의 견본은 ${from}에 있는 ${b} 판입니다.`, onlyThere: (n) => `${n.join(", ")} 글꼴은 그 글꼴이 있는 기기에서만 제 모양으로 보입니다.`,
      role: { sans: "기본 글꼴", ui: "화면 글꼴", product: "제품 글꼴", body: "본문 글꼴", text: "본문 글꼴", primary: "기본 글꼴", display: "제목 글꼴", heading: "제목 글꼴", brand: "브랜드 글꼴", mono: "코드 글꼴", code: "코드 글꼴", serif: "명조 계열", fallback: "다음 순서 글꼴", latin: "라틴 글꼴", cjk: "한중일 글꼴" },
      tier: (key) => {
        const h = /^h([1-6])$/i.exec(key);
        const word = h ? `H${h[1]}` : ({ title: "제목", heading: "제목", body: "본문", caption: "설명", label: "이름표", button: "버튼", display: "큰 제목" } as Record<string, string>)[key.toLowerCase()];
        return word ? { label: word } : { label: key, lang: "en" as const };
      },
      weight: (n) => `굵기 ${n}`,
      license: { OFL: "공개 글꼴, OFL", "Apache 2.0": "공개 글꼴, Apache 2.0", Proprietary: "상용 글꼴", "Brand-proprietary": "브랜드 전용, 배포 안 함", System: "시스템 글꼴", Mixed: "라이선스 여럿" },
      get: (w) => `${w}에서 받기`,
    },
    doc: { title: "DESIGN.md 전문", lead: "위의 모두가 이 파일에서 나왔습니다.", rest: (kb) => `${kb}KB이고 원문은 영어입니다.`, open: "전체 펼치기", close: "접기" },
    near: { title: "비슷한 곳", rest: (kind) => `${kind} 분야의 다른 곳입니다.` },
  },
};
