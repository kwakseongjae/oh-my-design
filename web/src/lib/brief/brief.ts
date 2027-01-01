/**
 * The brief: one reference in at most 1,000 characters, for an agent that can only be given a short text.
 *
 * Deterministic and pure. Every value is copied from the reference's DESIGN.md with the name it has there, so a person
 * or an agent can check it against the file; a value the file does not have is left out, never filled in. Nothing is
 * mixed: the button's colours, size and weight all come from one component, and that component is named.
 *
 * The rules that choose (which colour is the canvas, which button is the main one, which do/don't lines help someone
 * making something) are below, in the open. They prefer leaving a line out to guessing. Coverage and samples:
 * docs/agent-doors/ (web/scripts/build-brief-samples.ts).
 */
import { contrastRatio } from "../contrast.ts";
import { leadColor } from "../lead-color.ts";
import { isMeasuredSubstitute } from "../mcp/substitutes.ts";
import { partsOf } from "../parts/index.ts";
import { mainButtons, type MainButton, type Surface } from "./main-button.ts";

export const BRIEF_LIMIT = 1000;
export const BRIEF_PURPOSES = ["web", "slides", "poster", "print", "message"] as const;
export type BriefPurpose = (typeof BRIEF_PURPOSES)[number];
export type BriefLang = "en" | "ko";
const KOREAN_WRAP = {
  en: "Our advice, not the company's: break Korean lines only between words (word-break: keep-all; overflow-wrap: break-word).",
  ko: "회사의 값이 아닌 저희 권장: 한글은 띄어쓰기에서만 줄을 바꾸세요 (word-break: keep-all; overflow-wrap: break-word).",
} as const;
export const DO_NOT_INVENT = {
  en: "Values not listed here are unknown; do not invent them.",
  ko: "여기에 없는 값은 확인되지 않은 값이에요. 지어내지 마세요.",
} as const;

type Data = Record<string, unknown>;
export interface BriefSource {
  id: string;
  country: string;
  name: string;
  /** The registry's Hangul name, when it has one. */
  nameKo?: string;
  status: "verified_v2" | "partial" | "legacy";
  verifiedAt?: string;
  /** The day the value at this path of the file was read, from its claim in reference.json. */
  readOn?: (path: string) => string | undefined;
  /** The day the company's site was seen to refuse automated reading. */
  refusedOn?: string;
  /** Places among those the values were read on that robots.txt closes. */
  shut?: { places: readonly string[]; day: string };
  urls: { page: string; page_ko?: string; raw: string };
  frontmatter: Data;
  sections: { title: string; markdown: string }[];
  /** The file's values were taken out of its text, not read on a page: no brand colour is chosen from them, here or on the brand page. */
  fromProse?: boolean;
  /** reference.json's fonts.substitutes: brand face -> script -> measurement. */
  substituteMeasurements?: unknown;
  /** data/brand-parts/<id>.json: `opening` names the part that opens the company's page, and `use` is the Korean of a part's description. */
  words?: { opening?: string; parts: Record<string, { use: string }> };
}
export interface BriefValue { role: string; path: string; value: string }
/** `notInBrief`: what this brief does not say. The full file may still have it, under a name the rules here do not map. */
export interface Brief { text: string; values: BriefValue[]; notInBrief: string[] }

const isMap = (value: unknown): value is Data => !!value && typeof value === "object" && !Array.isArray(value);
const map = (value: unknown): Data => (isMap(value) ? value : {});

// ---- colours -------------------------------------------------------------------------------------------------------

/** Names that mean "the page's ground" and "the page's text" in this catalogue, best first. Anything else is not mapped. */
const CANVAS_NAMES = ["canvas", "background", "body-background"];
const TEXT_NAMES = ["foreground", "ink", "text", "text-primary", "foreground-on-light", "body"];
const HEX = /^#[0-9a-f]{6}$/i;

interface Named { name: string; value: string }
function pick(colors: Data, names: readonly string[], accept: (value: string) => boolean): Named | null {
  for (const name of names) {
    const value = colors[name];
    if (typeof value === "string" && HEX.test(value) && accept(value)) return { name, value };
  }
  return null;
}

// ---- the main button: lib/brief/main-button.ts decides which; here its values are read, all from that one component ----

const px = (value: unknown): string | null => {
  if (typeof value === "number") return String(value);
  const text = String(value ?? "").trim();
  const single = text.match(/^(\d+(?:\.\d+)?(?:px|%))(?=$|\s*\()/);
  return single ? single[1] : null;
};

export interface ButtonValues { label: string | null; height: string | null; radius: string | null; size: string | null; weight: string | null }
export function buttonValues(frontmatter: Data, { id, fill }: MainButton): ButtonValues {
  const c = map(map(frontmatter.components)[id]);
  const type = String(c.typography ?? "").match(/^(\d+(?:\.\d+)?px)?\s*(?:\d+(?:\.\d+)?)?\s*\/\s*(\d{3})\b/);
  const label = typeof c.textColor === "string" && HEX.test(c.textColor) && contrastRatio(c.textColor, fill) >= 2 ? c.textColor : null;
  return { label, height: px(c.height), radius: px(c.rounded), size: type?.[1] ?? null, weight: type?.[2] ?? null };
}

const isButton = (raw: unknown) => map(raw).type === "button";

// ---- type ----------------------------------------------------------------------------------------------------------

const FACE_ROLES = ["ui", "product", "sans", "body", "text", "primary", "default", "base"];
const HEADING_ROLES = ["display", "heading"];
const SYSTEM_FACE = /^(?:system|system-ui|-apple-system|blinkmacsystemfont|ui-sans-serif|sans-serif|serif)\b/i;
const BODY_NAMES = ["body", "base", "body-1", "body1", "body-m", "body-md", "body-medium", "articleBody"];

interface Face { role: string; family: string; system: boolean; note: "public" | "not-installable" | null; licence: string | null; substitutes: { script: string; family: string }[] }
function faceFor(source: BriefSource, roles: readonly string[]): Face | null {
  const fonts = map(source.frontmatter.fonts);
  const declared = map(fonts.roles);
  const role = roles.find((name) => typeof declared[name] === "string" && String(declared[name]).trim() && String(declared[name]).length <= 60);
  if (!role) return null;
  const key = String(declared[role]).trim();
  const face = map(map(fonts.faces)[key]);
  const measured = map(map(source.substituteMeasurements)[key]);
  const substitutes = Object.entries(map(face.substitutes))
    .filter(([script, named]) => isMeasuredSubstitute(named, measured[script]))
    .map(([script, named]) => ({ script, family: String(map(named).family) }));
  return {
    role, family: typeof face.name === "string" ? face.name : key, system: SYSTEM_FACE.test(key),
    note: face.distribution === "public" ? "public" : face.distribution === "none-asserted" ? "not-installable" : null,
    licence: typeof face.licence === "string" && face.licence.length <= 20 ? face.licence : null,
    substitutes,
  };
}

// ---- do and don't --------------------------------------------------------------------------------------------------

/** Words of a note about evidence or about this catalogue, not a rule for someone making something. */
const ABOUT_THE_RECORD = /evidence|captur|observ|measur|verif|record|claim|promot|surface|token|source|provenance|reference|attribut|infer|resolv|declar|histor|fallback|substitut|canonical|export|document|snapshot|selector|proof|treat|packet|suppl|census|invent|assum|authoriz|licen[cs]|legacy|retired|current|captured|scope|hover|focus|pressed|disabled|generic|universal|separate|distinguish|unless|system font|§|\bcites?\b|case study|renderer|--[a-z]|\w_\w|comparable|did not load|reconstruct|specimen|component (?:facts|contract|specification|system)|\bread (?:visible|oklch)|assert|general|fabricat|remember|relabel|unavailable|unknown|average value|retained|inspectab|reclassif|\bcount\b|guess|component default|authority|live face|\bthis\b/i;
const RULE_LENGTH = 130;

/** Up to `max` rules a maker can follow, in the file's order: at least one "don't" when there is one. */
export function rulesOf(source: BriefSource, max = 3): { kind: "do" | "dont"; text: string }[] {
  if (source.status !== "verified_v2") return [];
  const section = source.sections.find((s) => s.title === "Do's and Don'ts");
  if (!section) return [];
  const known = new Set((JSON.stringify(source.frontmatter).match(/#[0-9a-f]{6}\b/gi) ?? []).map((hex) => hex.toLowerCase()));
  let kind: "do" | "dont" | null = null;
  const rules = section.markdown.replace(/\n[ \t]+(?![-*]\s)(?=\S)/g, " ").split("\n").flatMap((line, order) => {
    const heading = line.match(/^###\s+(.*)/);
    if (heading) { kind = /^do$/i.test(heading[1].trim()) ? "do" : /^don['’]t$/i.test(heading[1].trim()) ? "dont" : null; return []; }
    const item = line.match(/^[-*]\s+(.*)/);
    if (!item) return [];
    const raw = item[1].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").trim();
    const negative = raw.match(/^(?:don['’]t|do not|never)\s+(.*)/i);
    const text = negative ? negative[1] : raw;
    const which = negative ? "dont" : kind;
    if (!which || text.length > RULE_LENGTH || ABOUT_THE_RECORD.test(raw)) return [];
    // A line under "Don't" that already forbids something ("… 금지", "Avoid …") would be turned round by the label.
    if (which === "dont" && !negative && /금지|말 것|마세요|않|지양|^(?:avoid|no|not)\b/i.test(text)) return [];
    // A colour in a rule must be one the file lists as a value.
    const hexes = text.match(/#[0-9a-f]{6}\b/gi) ?? [];
    if (hexes.some((hex) => !known.has(hex.toLowerCase()))) return [];
    return [{ kind: which as "do" | "dont", text: text[0].toUpperCase() + text.slice(1), order, concrete: hexes.length > 0 || /\d+px/.test(text) }];
  });
  const best = (which: "do" | "dont") => rules.filter((r) => r.kind === which).sort((a, b) => Number(b.concrete) - Number(a.concrete) || a.order - b.order);
  const donts = best("dont");
  const dos = best("do");
  const taken = [...dos.slice(0, Math.max(max - 1, max - donts.length)), ...donts.slice(0, Math.max(1, max - dos.length))].slice(0, max);
  return taken.sort((a, b) => a.order - b.order).map(({ kind: which, text }) => ({ kind: which, text }));
}

// ---- the first screen ----------------------------------------------------------------------------------------------

/** What the file says of the part that opens the page, word for word. Which part that is was written down by whoever read the page; it is never told from a title. */
function openingOf({ words, sections }: BriefSource, lang: BriefLang): { name: string; said: string } | null {
  const name = words?.opening;
  const part = name && partsOf(sections.find((s) => s.title === "Components")?.markdown ?? "").find((p) => p.name === name);
  if (!part) return null;
  const said = lang === "ko" ? words.parts[name]?.use : part.about;
  return said ? { name, said } : null;
}

// ---- the text ------------------------------------------------------------------------------------------------------

/** Where a main button stands, when the file keeps another one elsewhere. */
export const SURFACE_WORDS: Readonly<Record<BriefLang, Readonly<Record<Surface, string>>>> = {
  en: { app: "in the product", careers: "on the careers pages", blog: "on the blog", marketing: "on the marketing site", corporate: "on the corporate site", studio: "in the studio", docs: "in the documentation", business: "on the business pages", consumer: "on the consumer site", game: "in the game catalogue" },
  ko: { app: "제품 화면", careers: "채용 화면", blog: "블로그", marketing: "마케팅 화면", corporate: "회사 소개 화면", studio: "스튜디오 화면", docs: "문서 화면", business: "기업용 화면", consumer: "소비자 화면", game: "게임 화면" },
};

const COPY = {
  en: {
    title: (name: string) => `# ${name} design brief`,
    page: "Page", raw: "Full file",
    verified: (from?: string, to?: string) => `Values checked${from ? ` ${from}` : ""}${to && to !== from ? ` to ${to}` : ""} by oh-my-design on public screens. Not made or approved by the company.`,
    unverified: "UNVERIFIED: these values have not been re-checked. Not made or approved by the company.",
    refuses: (day: string) => `The company's site refuses automated reading (seen ${day}).`,
    shut: (places: readonly string[], day: string) => `Closed to automated reading: ${places.join(", ")} (seen ${day}).`,
    opening: "First screen", canvas: "Canvas", text: "Text", button: "Main button", fill: "fill", label: "label", height: "height", radius: "radius", weight: "weight",
    brand: "Brand colour", notButton: "not the main button's colour", fills: (id: string) => `the fill of ${id}`,
    otherButtons: "Buttons: see components in the full file",
    surface: SURFACE_WORDS.en,
    face: "Face", heading: "Heading face", system: "the device's system font", public: "free to install", notInstallable: "no open licence found", substitute: "substitute, not the brand face",
    body: "Body text", do: "Do", dont: "Don't",
    units: {
      web: "Units: px here are CSS pixels.",
      slides: "Units: px were read on a screen; they are not points. On a slide keep the proportions between sizes.",
      poster: "Units: px were read on a screen, not on paper. Colours are screen values; no CMYK or Pantone value is known.",
      print: "Units: px were read on a screen, not on paper. Colours are screen values; no CMYK or Pantone value is known.",
      message: "Units: px and colours apply only if the message is HTML. Plain text keeps the rules only.",
    },
  },
  ko: {
    title: (name: string) => `# ${name} 디자인 요약`,
    page: "페이지", raw: "전문",
    verified: (from?: string, to?: string) => `oh-my-design이 공개 화면에서 ${!from ? "" : to && to !== from ? `${from}부터 ${to}까지 ` : `${from}에 `}확인한 값이에요. 회사가 만들거나 승인한 자료가 아니에요.`,
    unverified: "미검증: 다시 확인하지 않은 값이에요. 회사가 만들거나 승인한 자료가 아니에요.",
    refuses: (day: string) => `회사 사이트가 자동 읽기를 막아요 (${day} 확인).`,
    shut: (places: readonly string[], day: string) => `자동 읽기를 막는 곳: ${places.join(", ")} (${day} 확인).`,
    opening: "첫 화면", canvas: "바탕", text: "글자", button: "대표 버튼", fill: "배경", label: "글자", height: "높이", radius: "모서리", weight: "굵기",
    brand: "브랜드 색", notButton: "대표 버튼 색이 아님", fills: (id: string) => `${id}의 배경`,
    otherButtons: "버튼: 전문의 components에 있음",
    surface: SURFACE_WORDS.ko,
    face: "글꼴", heading: "제목 글꼴", system: "기기의 기본 글꼴", public: "무료로 설치 가능", notInstallable: "공개 라이선스를 찾지 못함", substitute: "대체 글꼴, 브랜드 글꼴이 아님",
    body: "본문", do: "Do", dont: "Don't",
    units: {
      web: "단위: px는 CSS 픽셀이에요.",
      slides: "단위: px는 화면에서 읽은 값이고 포인트가 아니에요. 슬라이드에서는 크기 사이의 비율을 지키세요.",
      poster: "단위: px는 종이가 아니라 화면에서 읽은 값이에요. 색도 화면 값이고, CMYK나 Pantone 값은 확인되지 않았어요.",
      print: "단위: px는 종이가 아니라 화면에서 읽은 값이에요. 색도 화면 값이고, CMYK나 Pantone 값은 확인되지 않았어요.",
      message: "단위: px와 색은 HTML 메시지에만 써요. 글만 보낼 때는 아래 규칙만 지키세요.",
    },
  },
} as const;

type Line = "canvas" | "text" | "button" | "brand" | "face" | "heading" | "body";
/** Which values come first. The values themselves are the same for every purpose. */
const ORDER: Record<BriefPurpose, readonly Line[]> = {
  web: ["canvas", "text", "button", "brand", "face", "heading", "body"],
  slides: ["canvas", "text", "brand", "heading", "face", "button", "body"],
  poster: ["brand", "canvas", "text", "heading", "face", "button", "body"],
  print: ["brand", "canvas", "text", "heading", "face", "body", "button"],
  message: ["text", "canvas", "brand", "button", "face", "heading", "body"],
};

interface BriefOptions { lang?: BriefLang; for?: BriefPurpose }

/**
 * Files that contradict their own main button outside the Do/Don'ts, in words the rule does not read. Found by reading
 * every row of main-buttons.md, and every line of those files that names a primary action with another colour
 * (2026-12-28), and by an independent reader of the same rows. The last five do not contradict themselves: the button is
 * the main one of one page, one product or one of two sites, and the rule cannot say which. Each quote is in the file; a
 * test fails when it no longer is, and then the entry has to be judged again.
 */
export const FILE_DISAGREES: Readonly<Record<string, string>> = {
  bbva: "| Primary action and link | `#001391` |",
  greeting: "| Dark | `#0f0f0f` fill | In-page primary buttons",
  skyscanner: "Live CSS separately declares a navy primary button",
  cookpad: "its named primary CSS variant is black",
  nulab: "Backlog's filled action",
  reddit: "Primary action blue — switch checked state, primary button",
  twilio: "The marketing primary CTA background on `twilio.com`",
  wired: "The primary action is solid black or solid red depending on context",
  salesforce: "Two action systems coexist on that page",
  freee: "Public pricing-page primary action only",
  ibm: "it does not represent an authenticated IBM application",
  mikan: "The `mikan for School` primary-CTA fill",
  neosapience: "corporate `#fe7e43`, product CTA `#f97316`",
  rakuten: "Primary button fill/border in `@rakuten-rex/button`",
};

export function mainButtonsOf(source: Pick<BriefSource, "id" | "frontmatter" | "sections">): MainButton[] {
  const canvas = pick(map(source.frontmatter.colors), CANVAS_NAMES, () => true);
  return Object.hasOwn(FILE_DISAGREES, source.id) ? [] : mainButtons(source.frontmatter, source.sections, canvas?.value ?? null);
}

export function buildBrief(source: BriefSource, options: BriefOptions = {}): Brief {
  const buttons = mainButtonsOf(source);
  const brief = assemble(source, options, buttons);
  // Two buttons are given together or not at all: one alone would hide that the file has the other.
  return buttons.length > 1 && brief.text.length > BRIEF_LIMIT ? assemble(source, options, []) : brief;
}

function assemble(source: BriefSource, options: BriefOptions, buttons: readonly MainButton[]): Brief {
  const lang = options.lang ?? "en";
  const t = COPY[lang];
  const colors = map(source.frontmatter.colors);
  const values: BriefValue[] = [];
  const notInBrief: string[] = [];
  const lines: Partial<Record<Line, string>> = {};
  const add = (role: string, path: string, value: string) => { values.push({ role, path, value }); return value; };

  const canvas = pick(colors, CANVAS_NAMES, () => true);
  // Text that cannot be read on the canvas (or, with no canvas recorded, on white) belongs to another ground.
  const text = pick(colors, TEXT_NAMES, (value) => contrastRatio(value, canvas?.value ?? "#ffffff") >= 4.5);
  if (canvas) lines.canvas = `${t.canvas}: ${add("canvas", `colors.${canvas.name}`, canvas.value)} (${canvas.name})`;
  else notInBrief.push("canvas");
  if (text) lines.text = `${t.text}: ${add("text", `colors.${text.name}`, text.value)} (${text.name})`;
  else notInBrief.push("text");

  const components = map(source.frontmatter.components);
  const describe = (button: MainButton) => {
    const at = `components.${button.id}`;
    const v = buttonValues(source.frontmatter, button);
    const found: BriefValue[] = [{ role: "button_fill", path: `${at}.backgroundColor`, value: button.fill }];
    const missing: string[] = [];
    const parts = [`${t.fill} ${button.fill}`];
    const part = (role: string, key: string, value: string | null, word: string) => {
      if (!value) { missing.push(role); return; }
      found.push({ role, path: `${at}.${key}`, value });
      parts.push(`${word} ${value}`);
    };
    part("button_label", "textColor", v.label, t.label);
    part("button_height", "height", v.height, t.height);
    part("button_radius", "rounded", v.radius, t.radius);
    if (v.weight && v.size) found.push({ role: "button_size", path: `${at}.typography`, value: v.size });
    part("button_weight", "typography", v.weight, v.size ? `${v.size} ${t.weight}` : t.weight);
    if (button.purpose) found.push({ role: "button_use", path: `${at}.use`, value: button.purpose });
    const note = button.purpose ?? (button.surface && t.surface[button.surface]);
    const where = lang === "ko" ? `(${button.id}${note ? `, ${note}` : ""})` : `${note ? ` ${note}` : ""} (${button.id})`;
    return { line: `${t.button}${where}: ${parts.join(", ")}`, found, missing };
  };

  const lead = source.fromProse ? null : leadColor(Object.entries(colors).flatMap(([name, value]) => (typeof value === "string" && HEX.test(value) ? [{ name, value }] : [])));
  const described = buttons.map(describe);
  values.push(...described.flatMap((d) => d.found));
  if (described.length) {
    notInBrief.push(...new Set(described.flatMap((d) => d.missing)));
    lines.button = described.map((d) => d.line).join("\n- ");
  } else {
    // The file may well have a main button these rules could not tell. Say only where the buttons are.
    notInBrief.push("main_button");
    if (Object.values(components).some(isButton)) lines.button = t.otherButtons;
  }
  if (lead && !buttons.some((b) => b.fill.toLowerCase() === lead.value.toLowerCase())) {
    // Another button may carry it: then say which. One whose colour was read before the main button's may have gone with the button that was there then, and is not named.
    const day = (id: string) => source.readOn?.(`components.${id}.backgroundColor`), since = buttons.flatMap((b) => day(b.id) ?? []).sort().at(-1);
    const carrier = Object.entries(components).find(([id, c]) => !buttons.some((b) => b.id === id) && !(since && (day(id) ?? since) < since) && map(c).type === "button" && /button|cta|action/.test(id) && !/secondary|outline|ghost|link|disabled/.test(id) && String(map(c).backgroundColor).toLowerCase() === lead.value.toLowerCase())?.[0];
    lines.brand = `${t.brand}: ${add("brand", `colors.${lead.name}`, lead.value)} (${lead.name})${buttons.length ? `; ${carrier ? t.fills(carrier) : t.notButton}` : ""}`;
  }

  const face = faceFor(source, FACE_ROLES);
  const faceLine = (f: Face, label: string, role: string) => {
    const notes = [f.system ? t.system : null, f.note === "public" ? `${t.public}${f.licence ? `, ${f.licence}` : ""}` : f.note === "not-installable" ? t.notInstallable : null].filter(Boolean);
    const family = add(role, `fonts.roles.${f.role}`, f.family);
    const substitutes = f.substitutes.map((s) => `${add(`${role}_substitute`, `fonts.faces.${f.family}.substitutes.${s.script}`, s.family)} (${s.script})`);
    return `${label}: ${family}${notes.length ? ` (${notes.join("; ")})` : ""}${substitutes.length ? `. ${substitutes.join(", ")}: ${t.substitute}` : ""}`;
  };
  if (face) lines.face = faceLine(face, t.face, "face");
  else notInBrief.push("face");
  const heading = faceFor(source, HEADING_ROLES);
  if (heading && heading.family !== face?.family) lines.heading = faceLine(heading, t.heading, "heading_face");

  const typography = map(source.frontmatter.typography);
  const body = BODY_NAMES.map((name) => ({ name, size: px(map(typography[name]).fontSize) })).find((b) => b.size);
  if (body) lines.body = `${t.body}: ${add("body_size", `typography.${body.name}.fontSize`, body.size!)} (${body.name})`;
  else notInBrief.push("body_size");

  const name = lang === "ko" ? source.nameKo ?? source.name : source.name;
  // The day of the values given here, not of the whole file: a reference is read in parts, on different days.
  const days = values.flatMap((v) => source.readOn?.(v.path) ?? []).sort();
  const head = [
    t.title(name),
    `${t.page}: ${lang === "ko" && source.urls.page_ko ? source.urls.page_ko : source.urls.page}`,
    `${t.raw}: ${source.urls.raw}`,
    source.status === "verified_v2" ? t.verified(days[0] ?? source.verifiedAt, days.at(-1)) : t.unverified,
    ...(source.refusedOn ? [t.refuses(source.refusedOn)] : []),
  ];
  // Places that robots.txt closes are said before any rule, and give way only to a value.
  const shut = source.shut && !source.refusedOn ? t.shut(source.shut.places, source.shut.day) : null;
  const ordered = ORDER[options.for ?? "web"].flatMap((line) => (lines[line] ? [`- ${lines[line]}`] : []));
  const tail = [
    ...(options.for ? [t.units[options.for]] : []),
    ...(source.country === "KR" ? [KOREAN_WRAP[lang]] : []),
    DO_NOT_INVENT[lang],
  ];
  const rules = rulesOf(source);
  const opening = openingOf(source, lang);
  let said = shut;
  let first: string[] = [];
  const compose = (n: number) => {
    const shown = rules.slice(0, n).map((r) => `- ${r.kind === "do" ? t.do : t.dont}: ${r.text}`);
    const facts = [...first, ...ordered];
    const blocks = options.for === "message" ? [shown, facts] : [facts, shown];
    return [[...head, ...(said ? [said] : [])].join("\n"), ...blocks.filter((block) => block.length).map((block) => block.join("\n")), tail.join("\n")].join("\n\n") + "\n";
  };
  // The values, the addresses and the last sentence always fit; whole rules are dropped from the end until all does.
  if (compose(0).length > BRIEF_LIMIT) said = null;
  let shown = rules.length;
  while (shown > 0 && compose(shown).length > BRIEF_LIMIT) shown--;
  if (!shown) notInBrief.push("rules");
  // The first screen comes on top of all that: where there is no room for it, the brief is the same without it.
  if (opening) first = [`- ${t.opening}${lang === "ko" ? "" : " "}(${opening.name}): ${opening.said}`];
  if (compose(shown).length > BRIEF_LIMIT) first = [];
  return { text: compose(shown), values, notInBrief };
}
