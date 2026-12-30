/**
 * A colour key in plain words, in English and Korean: "text-muted" is Muted text / 흐린 글자. Every word of the label is a
 * word of the key. A key with a word that is not listed here gets no label, and the page shows its value alone: a role is
 * never guessed, and a key is never cut to fit.
 *
 * Words are kept short because a colour's place on the page is narrow; "\u00ad" marks where a long one may break.
 */
import type { PageLocale } from "@/components/kit/paths";
import { contrastRatio } from "@/lib/contrast";

/** What a word does in a label. Their order here is the order of the words: place, brand, manner, hue, thing, state. */
type Part = "place" | "brand" | "manner" | "hue" | "thing" | "state";
const ORDER: readonly Part[] = ["place", "brand", "manner", "hue", "thing", "state"];

const WORDS: Readonly<Record<Part, Readonly<Record<string, readonly [en: string, ko: string]>>>> = {
  place: {
    nav: ["menu", "메뉴"], navigation: ["menu", "메뉴"], gnb: ["menu", "메뉴"], lnb: ["menu", "메뉴"], menu: ["menu", "메뉴"], sidebar: ["side\u00adbar", "옆 메뉴"],
    header: ["header", "머리글"], footer: ["footer", "바닥글"], hero: ["hero", "첫 화면"], banner: ["banner", "배너"], section: ["section", "구역"], page: ["page", "페이지"],
    card: ["card", "카드"], chip: ["chip", "칩"], badge: ["badge", "배지"], tag: ["tag", "태그"], tab: ["tab", "탭"], tile: ["tile", "타일"], input: ["input", "입력칸"], field: ["field", "입력칸"], form: ["form", "양식"], checkbox: ["check\u00adbox", "체크칸"], table: ["table", "표"], chart: ["chart", "차트"],
    search: ["search", "검색"], login: ["sign-in", "로그인"], account: ["account", "계정"], price: ["price", "가격"], sale: ["sale", "할인"], discount: ["dis\u00adcount", "할인"], category: ["cate\u00adgory", "분류"], map: ["map", "지도"],
    corporate: ["company", "회사"], corp: ["company", "회사"], company: ["company", "회사"], marketing: ["market\u00ading", "홍보"], promo: ["promo", "행사"], promotion: ["promo", "행사"], campaign: ["cam\u00adpaign", "캠페인"], product: ["product", "제품"], service: ["service", "서비스"], docs: ["docs", "문서"], blog: ["blog", "블로그"], news: ["news", "뉴스"], portal: ["portal", "포털"], shop: ["shop", "가게"], app: ["app", "앱"], web: ["web", "웹"], android: ["Android", "안드로이드"], editorial: ["edito\u00adrial", "기사"],
    action: ["action", "동작"], control: ["control", "조작"], content: ["content", "내용"],
  },
  brand: {
    primary: ["primary", "대표"], brand: ["brand", "브랜드"], accent: ["accent", "강조"], secondary: ["second\u00adary", "보조"], tertiary: ["third", "셋째"], quaternary: ["fourth", "넷째"], main: ["main", "주요"], sub: ["sub", "보조"], point: ["point", "포인트"],
  },
  manner: {
    muted: ["muted", "흐린"], mute: ["muted", "흐린"], subdued: ["sub\u00addued", "흐린"], dim: ["dim", "흐린"], subtle: ["subtle", "은은한"], soft: ["soft", "부드러운"], weak: ["weak", "약한"], faint: ["faint", "옅은"], pale: ["pale", "옅은"], tint: ["pale", "옅은"], quiet: ["quiet", "차분한"],
    strong: ["strong", "진한"], bold: ["bold", "진한"], deep: ["deep", "짙은"], deeper: ["deeper", "더 짙은"], dark: ["dark", "어두운"], darker: ["darker", "더 어두운"], light: ["light", "밝은"], lighter: ["lighter", "더 밝은"], bright: ["bright", "밝은"], vivid: ["vivid", "선명한"], warm: ["warm", "따뜻한"], cool: ["cool", "차가운"], pure: ["pure", "순수"], mid: ["mid", "중간"], medium: ["mid", "중간"],
    alt: ["other", "다른"], alternative: ["other", "다른"], inverse: ["inverse", "반전"], invert: ["inverse", "반전"], raised: ["raised", "띄운"], elevated: ["raised", "띄운"], sunken: ["sunken", "들어간"], inset: ["inset", "들어간"], base: ["base", "기본"], basic: ["basic", "기본"], default: ["default", "기본"],
  },
  hue: {
    white: ["white", "흰색"], black: ["black", "검정"], gray: ["gray", "회색"], grey: ["gray", "회색"], neutral: ["neutral", "무채색"], charcoal: ["char\u00adcoal", "먹색"], slate: ["slate", "청회색"], silver: ["silver", "은색"],
    red: ["red", "빨강"], crimson: ["crimson", "진홍"], coral: ["coral", "코랄"], orange: ["orange", "주황"], amber: ["amber", "호박색"], gold: ["gold", "금색"], yellow: ["yellow", "노랑"], lime: ["lime", "라임"], green: ["green", "초록"], mint: ["mint", "민트"], teal: ["teal", "청록"], cyan: ["cyan", "청록"], aqua: ["aqua", "물색"], sky: ["sky", "하늘색"], blue: ["blue", "파랑"], navy: ["navy", "남색"], indigo: ["indigo", "남보라"], purple: ["purple", "보라"], violet: ["violet", "보라"], lavender: ["laven\u00adder", "연보라"], lilac: ["lilac", "연보라"], magenta: ["magenta", "자홍"], pink: ["pink", "분홍"], brown: ["brown", "갈색"], cream: ["cream", "크림색"], beige: ["beige", "베이지"], ivory: ["ivory", "상아색"], sand: ["sand", "모래색"],
  },
  thing: {
    canvas: ["canvas", "바탕"], ground: ["ground", "바탕"], background: ["back\u00adground", "배경"], bg: ["back\u00adground", "배경"], backdrop: ["back\u00addrop", "배경"], surface: ["surface", "면"], layer: ["layer", "층"], panel: ["panel", "패널"], sheet: ["sheet", "시트"], paper: ["paper", "종이"], band: ["band", "띠"], fill: ["fill", "채움"], overlay: ["overlay", "덮개"], scrim: ["overlay", "덮개"], shadow: ["shadow", "그림자"],
    text: ["text", "글자"], foreground: ["text", "글자"], fg: ["text", "글자"], ink: ["text", "글자"], body: ["body", "본문"], heading: ["heading", "제목"], headline: ["head\u00adline", "제목"], title: ["title", "제목"], label: ["label", "이름표"], caption: ["caption", "설명"], placeholder: ["place\u00adholder", "입력 안내"], link: ["link", "링크"],
    border: ["border", "테두리"], ring: ["ring", "테두리"], outline: ["outline", "외곽선"], stroke: ["line", "선"], line: ["line", "선"], hairline: ["hair\u00adline", "가는 선"], divider: ["divider", "구분선"], separator: ["divider", "구분선"], underline: ["under\u00adline", "밑줄"],
    button: ["button", "버튼"], icon: ["icon", "아이콘"], logo: ["logo", "로고"], highlight: ["high\u00adlight", "돋보임"], emphasis: ["empha\u00adsis", "강조"],
    success: ["success", "성공"], positive: ["positive", "긍정"], error: ["error", "오류"], danger: ["danger", "위험"], destructive: ["delete", "삭제"], critical: ["critical", "심각"], negative: ["negative", "부정"], warning: ["warning", "주의"], warn: ["warning", "주의"], caution: ["caution", "주의"], attention: ["caution", "주의"], alert: ["alert", "경고"], info: ["info", "안내"], informative: ["info", "안내"], information: ["info", "안내"], notice: ["notice", "알림"],
  },
  state: {
    hover: ["hover", "올림"], hovered: ["hover", "올림"], pressed: ["pressed", "누름"], press: ["pressed", "누름"], active: ["active", "활성"], inactive: ["in\u00adactive", "비활성"], focus: ["focus", "초점"], focused: ["focus", "초점"], selected: ["selected", "선택"], select: ["selected", "선택"], disabled: ["dis\u00adabled", "꺼짐"], off: ["off", "꺼짐"], current: ["current", "현재"], idle: ["idle", "평소"], rest: ["idle", "평소"],
  },
};
/** Words that say nothing about the colour. */
const SILENT = new Set(["color", "colour", "clr", "col", "ui", "token"]);
const PART_OF = new Map(ORDER.flatMap((part) => Object.entries(WORDS[part]).map(([word, names]) => [word, { part, names }] as const)));
const TEXT = new Set(["text", "foreground", "fg", "ink", "body", "heading", "headline", "title", "label", "caption", "placeholder", "link"]);

/** The general words for text give way to the kind of text: "text-body" is body text, "label-ink" a label. */
const GENERAL = new Set(["text", "foreground", "fg", "ink"]);

const wordsOf = (key: string) => key.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([a-z])(\d)/gi, "$1-$2").toLowerCase().split(/[^\p{L}\d]+/u).filter((word) => word && !SILENT.has(word));

export function colourLabel(locale: PageLocale, key: string, hex: string, canvas = "#ffffff"): string | null {
  const i = locale === "ko" ? 1 : 0;
  let words = wordsOf(key);
  // "on-primary": the text that stands on that colour.
  if (words[0] === "on" && words.length > 1) {
    const under = colourLabel(locale, words.slice(1).join("-"), hex, hex);
    if (!under) return null;
    return locale === "ko" ? `${under} 위 글자` : `On ${under[0].toLowerCase()}${under.slice(1)}`;
  }
  const step = /^\d+$/.test(words.at(-1) ?? "") ? words.at(-1)! : null;
  if (step) words = words.slice(0, -1);
  if (words.some((word) => TEXT.has(word) && !GENERAL.has(word))) words = words.filter((word) => !GENERAL.has(word));
  const found = words.map((word) => PART_OF.get(word));
  if (!found.length || found.some((f) => !f)) return null;
  const of = (part: Part) => [...new Set(found.filter((f) => f!.part === part).map((f) => f!.names[i]))];
  // Two hues or two things in one key: which one the colour is, the key does not say.
  if (of("hue").length > 1 || of("thing").length > 1 || (step && of("place").length)) return null;
  // The same word names text in one file and a ground in another: on its page it has to be possible to read.
  if (words.some((word) => TEXT.has(word)) && !words.some((word) => /^(?:inverse|invert|dark|light|white)$/.test(word)) && contrastRatio(hex, canvas) < 1.3) return null;

  const [brand, manner, hue, thing] = [of("brand"), of("manner"), of("hue"), of("thing")];
  // A manner needs something to describe: the brand colour it changes, or the colour itself.
  const bare = manner.length > 0 && !hue.length && !thing.length;
  const core = bare
    ? locale === "ko" ? [...manner, brand.length ? `${brand.join(" ")}색` : "색"] : [...manner, ...(brand.length ? brand : ["color"])]
    : [...brand, ...manner, ...hue, ...thing];
  const label = [...of("place"), ...core, ...of("state"), ...(step ? [step] : [])].join(" ");
  if (label.split(" ").length > 3) return null;
  return label[0].toUpperCase() + label.slice(1);
}
