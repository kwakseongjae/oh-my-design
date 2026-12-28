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
import { isMeasuredSubstitute } from "../mcp/substitutes.ts";

export const BRIEF_LIMIT = 1000;
export const BRIEF_PURPOSES = ["web", "slides", "poster", "print", "message"] as const;
export type BriefPurpose = (typeof BRIEF_PURPOSES)[number];
export type BriefLang = "en" | "ko";
export const DO_NOT_INVENT = {
  en: "Values not listed here are unknown; do not invent them.",
  ko: "여기에 없는 값은 확인되지 않은 값이에요. 지어내지 마세요.",
} as const;

type Data = Record<string, unknown>;
export interface BriefSource {
  id: string;
  name: string;
  /** The registry's Hangul name, when it has one. */
  nameKo?: string;
  status: "verified_v2" | "partial" | "legacy";
  verifiedAt?: string;
  urls: { page: string; page_ko?: string; raw: string };
  frontmatter: Data;
  sections: { title: string; markdown: string }[];
  /** reference.json's fonts.substitutes: brand face -> script -> measurement. */
  substituteMeasurements?: unknown;
}
export interface BriefValue { role: string; path: string; value: string }
export interface Brief { text: string; values: BriefValue[]; absent: string[] }

const isMap = (value: unknown): value is Data => !!value && typeof value === "object" && !Array.isArray(value);
const map = (value: unknown): Data => (isMap(value) ? value : {});

// ---- colours -------------------------------------------------------------------------------------------------------

/** Names that mean "the page's ground" and "the page's text" in this catalogue, best first. Anything else is not mapped. */
const CANVAS_NAMES = ["canvas", "background", "body-background"];
const TEXT_NAMES = ["foreground", "ink", "text", "text-primary", "foreground-on-light", "body"];
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function luminance(hex: string): number {
  const full = hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((at) => {
    const c = parseInt(full.slice(at, at + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

interface Named { name: string; value: string }
function pick(colors: Data, names: readonly string[], accept: (value: string) => boolean): Named | null {
  for (const name of names) {
    const value = colors[name];
    if (typeof value === "string" && HEX.test(value) && accept(value)) return { name, value };
  }
  return null;
}

// ---- the main button -----------------------------------------------------------------------------------------------

/** A button whose name says it is something else than the main action. */
const NOT_MAIN = /secondary|tertiary|outline|ghost|text|link|nav|tab|menu|icon|close|toggle|chip|trigger|arrow|carousel|slider|language|locale|search|gnb|filter|sort|footer|cookie|consent|skip|disabled|danger|destructive|delete|cancel|inverse|neutral|soft|tint|weak|social|kakao-|naver-|google-|apple-|news|topics|career|recruit|blog|error|mission|about/;
const NOT_MAIN_USE = /\b(?:secondary|tertiary|cookie|consent|disabled|destructive|dismiss|cancel)\b/i;
const MARKETING = /marketing|corporate|campaign|docs?\b|event|download/;
/** "Primary action", "main button": the words together, not a path (/main) or "main-page link". */
const SAYS_MAIN = /(?<![\w/-])(?:primary|main)(?![\w/-])[^.;]{0,30}\b(?:action|cta|button|call)|high(?:est)?-(?:priority|emphasis)|\bCTA\b/i;
const px = (value: unknown): string | null => {
  if (typeof value === "number") return String(value);
  const text = String(value ?? "").trim();
  const single = text.match(/^(\d+(?:\.\d+)?(?:px|%))(?=$|\s*\()/);
  return single ? single[1] : null;
};

interface MainButton { id: string; fill: string; label: string | null; height: string | null; radius: string | null; size: string | null; weight: string | null }

/** The measured main button, or null when no component clearly is one. */
export function mainButton(frontmatter: Data, canvas: string | null): MainButton | null {
  const primary = String(map(frontmatter.colors).primary ?? "").toLowerCase();
  const ranked = Object.entries(map(frontmatter.components)).flatMap(([id, raw], order) => {
    const c = map(raw);
    const fill = String(c.backgroundColor ?? "");
    if (c.type !== "button" || !HEX.test(fill) || NOT_MAIN.test(id)) return [];
    const use = String(c.use ?? "");
    const named = /(?:^|-)(?:primary|main)(?:-|$)/.test(id);
    if (!named && NOT_MAIN_USE.test(use)) return [];
    // A fill that cannot be told from the page is a button for another ground (a dark hero, a photo).
    if (contrast(fill, canvas ?? "#ffffff") < 1.15) return [];
    const isPrimary = fill.toLowerCase() === primary;
    let score = 0;
    if (named) score += 4;
    if (/(?:^|-)(?:cta|submit|buy|signup|sign-up|start)(?:-|$)/.test(id) || (isPrimary && /(?:^|-)action(?:-|$)/.test(id))) score += 2;
    if (SAYS_MAIN.test(use)) score += 2;
    if (MARKETING.test(id)) score -= 2;
    // Its name or its described use has to say it is the main action; sharing the primary colour only ranks it.
    if (score < 1) return [];
    if (isPrimary) score += 3;
    if (/header|login|signin/.test(id)) score -= 1;
    const height = px(c.height);
    const radius = px(c.rounded);
    const type = String(c.typography ?? "").match(/^(\d+(?:\.\d+)?px)?\s*(?:\d+(?:\.\d+)?)?\s*\/\s*(\d{3})\b/);
    const label = typeof c.textColor === "string" && HEX.test(c.textColor) && contrast(c.textColor, fill) >= 2 ? c.textColor : null;
    // A button whose shape was measured beats one known only by its colour.
    return [{ id, fill, label, height, radius, size: type?.[1] ?? null, weight: type?.[2] ?? null, shape: Number(!!height) + Number(!!radius), score, order }];
  });
  ranked.sort((a, b) => b.shape - a.shape || b.score - a.score || a.order - b.order);
  const best = ranked[0];
  return best ? { id: best.id, fill: best.fill, label: best.label, height: best.height, radius: best.radius, size: best.size, weight: best.weight } : null;
}

// ---- type ----------------------------------------------------------------------------------------------------------

const FACE_ROLES = ["ui", "product", "sans", "body", "text", "primary", "default", "base"];
const HEADING_ROLES = ["display", "heading"];
const SYSTEM_FACE = /^(?:system|system-ui|-apple-system|blinkmacsystemfont|ui-sans-serif|sans-serif|serif)\b/i;
const BODY_NAMES = ["body", "base", "body-1", "body1", "body-m", "body-md", "body-medium"];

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
const ABOUT_THE_RECORD = /evidence|captur|observ|measur|verif|record|claim|promot|surface|token|source|provenance|reference|attribut|infer|resolv|declar|histor|fallback|substitut|canonical|export|document|snapshot|selector|proof|treat|packet|suppl|census|invent|assum|authoriz|licen[cs]|legacy|retired|current|captured|scope|hover|focus|pressed|disabled|generic|universal|separate|distinguish|unless|system font|assert|general|fabricat|remember|relabel|unavailable|unknown|average value|retained|inspectab|reclassif|\bcount\b|guess|component default|authority|live face|\bthis\b/i;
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

// ---- the text ------------------------------------------------------------------------------------------------------

const COPY = {
  en: {
    title: (name: string) => `# ${name} design brief`,
    page: "Page", raw: "Full file",
    verified: (date?: string) => `Values checked${date ? ` ${date}` : ""} by oh-my-design on public screens. Not made or approved by the company.`,
    unverified: "UNVERIFIED: these values have not been re-checked. Not made or approved by the company.",
    canvas: "Canvas", text: "Text", button: "Main button", fill: "fill", label: "label", height: "height", radius: "radius", weight: "weight",
    brand: "Brand colour", noButton: "no main button was measured", notButton: "not the main button's colour", fills: (id: string) => `the fill of ${id}`,
    face: "Face", heading: "Heading face", system: "the device's system font", public: "free to install", notInstallable: "not installable", substitute: "substitute, not the brand face",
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
    verified: (date?: string) => `oh-my-design이 공개 화면에서 ${date ? `${date}에 ` : ""}확인한 값이에요. 회사가 만들거나 승인한 자료가 아니에요.`,
    unverified: "미검증: 다시 확인하지 않은 값이에요. 회사가 만들거나 승인한 자료가 아니에요.",
    canvas: "바탕", text: "글자", button: "대표 버튼", fill: "배경", label: "글자", height: "높이", radius: "모서리", weight: "굵기",
    brand: "브랜드 색", noButton: "대표 버튼은 잰 것이 없음", notButton: "대표 버튼 색이 아님", fills: (id: string) => `${id}의 배경`,
    face: "글꼴", heading: "제목 글꼴", system: "기기의 기본 글꼴", public: "무료로 설치 가능", notInstallable: "설치할 수 없음", substitute: "대체 글꼴, 브랜드 글꼴이 아님",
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

export function buildBrief(source: BriefSource, options: { lang?: BriefLang; for?: BriefPurpose } = {}): Brief {
  const lang = options.lang ?? "en";
  const t = COPY[lang];
  const colors = map(source.frontmatter.colors);
  const values: BriefValue[] = [];
  const absent: string[] = [];
  const lines: Partial<Record<Line, string>> = {};
  const add = (role: string, path: string, value: string) => { values.push({ role, path, value }); return value; };

  const canvas = pick(colors, CANVAS_NAMES, () => true);
  // Text that cannot be read on the canvas (or, with no canvas recorded, on white) belongs to another ground.
  const text = pick(colors, TEXT_NAMES, (value) => contrast(value, canvas?.value ?? "#ffffff") >= 4.5);
  if (canvas) lines.canvas = `${t.canvas}: ${add("canvas", `colors.${canvas.name}`, canvas.value)} (${canvas.name})`;
  else absent.push("canvas");
  if (text) lines.text = `${t.text}: ${add("text", `colors.${text.name}`, text.value)} (${text.name})`;
  else absent.push("text");

  const button = mainButton(source.frontmatter, canvas?.value ?? null);
  if (button) {
    const at = `components.${button.id}`;
    const parts = [`${t.fill} ${add("button_fill", `${at}.backgroundColor`, button.fill)}`];
    if (button.label) parts.push(`${t.label} ${add("button_label", `${at}.textColor`, button.label)}`); else absent.push("button_label");
    if (button.height) parts.push(`${t.height} ${add("button_height", `${at}.height`, button.height)}`); else absent.push("button_height");
    if (button.radius) parts.push(`${t.radius} ${add("button_radius", `${at}.rounded`, button.radius)}`); else absent.push("button_radius");
    if (button.weight) parts.push(`${button.size ? `${add("button_size", `${at}.typography`, button.size)} ` : ""}${t.weight} ${add("button_weight", `${at}.typography`, button.weight)}`); else absent.push("button_weight");
    lines.button = `${t.button}${lang === "ko" ? "" : " "}(${button.id}): ${parts.join(", ")}`;
  } else absent.push("main_button");

  const primary = colors.primary;
  if (typeof primary === "string" && HEX.test(primary) && primary.toLowerCase() !== button?.fill.toLowerCase()) {
    // Another button may carry it (Karrot's box-button, whose size was not measured): then say which, not that none does.
    const carrier = Object.entries(map(source.frontmatter.components)).find(([id, c]) => id !== button?.id && map(c).type === "button" && !NOT_MAIN.test(id) && String(map(c).backgroundColor).toLowerCase() === primary.toLowerCase())?.[0];
    lines.brand = `${t.brand}: ${add("brand", "colors.primary", primary)} (primary); ${carrier ? t.fills(carrier) : button ? t.notButton : t.noButton}`;
  }

  const face = faceFor(source, FACE_ROLES);
  const faceLine = (f: Face, label: string, role: string) => {
    const notes = [f.system ? t.system : null, f.note === "public" ? `${t.public}${f.licence ? `, ${f.licence}` : ""}` : f.note === "not-installable" ? t.notInstallable : null].filter(Boolean);
    const family = add(role, `fonts.roles.${f.role}`, f.family);
    const substitutes = f.substitutes.map((s) => `${add(`${role}_substitute`, `fonts.faces.${f.family}.substitutes.${s.script}`, s.family)} (${s.script})`);
    return `${label}: ${family}${notes.length ? ` (${notes.join("; ")})` : ""}${substitutes.length ? `. ${substitutes.join(", ")}: ${t.substitute}` : ""}`;
  };
  if (face) lines.face = faceLine(face, t.face, "face");
  else absent.push("face");
  const heading = faceFor(source, HEADING_ROLES);
  if (heading && heading.family !== face?.family) lines.heading = faceLine(heading, t.heading, "heading_face");

  const typography = map(source.frontmatter.typography);
  const body = BODY_NAMES.map((name) => ({ name, size: px(map(typography[name]).fontSize) })).find((b) => b.size);
  if (body) lines.body = `${t.body}: ${add("body_size", `typography.${body.name}.fontSize`, body.size!)} (${body.name})`;
  else absent.push("body_size");

  const name = lang === "ko" ? source.nameKo ?? source.name : source.name;
  const head = [
    t.title(name),
    `${t.page}: ${lang === "ko" && source.urls.page_ko ? source.urls.page_ko : source.urls.page}`,
    `${t.raw}: ${source.urls.raw}`,
    source.status === "verified_v2" ? t.verified(source.verifiedAt) : t.unverified,
  ];
  const ordered = ORDER[options.for ?? "web"].flatMap((line) => (lines[line] ? [`- ${lines[line]}`] : []));
  const tail = [...(options.for ? [t.units[options.for]] : []), DO_NOT_INVENT[lang]];
  const rules = rulesOf(source);
  const compose = (n: number) => {
    const shown = rules.slice(0, n).map((r) => `- ${r.kind === "do" ? t.do : t.dont}: ${r.text}`);
    const blocks = options.for === "message" ? [shown, ordered] : [ordered, shown];
    return [head.join("\n"), ...blocks.filter((block) => block.length).map((block) => block.join("\n")), tail.join("\n")].join("\n\n") + "\n";
  };
  // The values, the addresses and the last sentence always fit; whole rules are dropped from the end until all does.
  let shown = rules.length;
  while (shown > 0 && compose(shown).length > BRIEF_LIMIT) shown--;
  if (!shown) absent.push("rules");
  return { text: compose(shown), values, absent };
}
