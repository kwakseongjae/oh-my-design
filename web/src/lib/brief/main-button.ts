/**
 * Which button a brief may call the main one.
 *
 * Only the file can say so. A button qualifies when its own words call it the primary or main action, when it is named
 * primary or main, or when a Do/Don't or prompt line gives the primary action's colour and exactly one filled button
 * has it. Then the file must not contradict that: a line naming another colour for the primary action, a line
 * forbidding this one, or a second button with an equal claim. Two claims on two named surfaces are both given, each
 * with its surface; so are two buttons the file allows once a screen, each with what it is for. In every other case there is no main button, which is not the same as the file having no buttons.
 *
 * Every choice over the catalogue, with the words that justify it: docs/agent-doors/main-buttons.md.
 */
type Data = Record<string, unknown>;
const map = (value: unknown): Data => (value && typeof value === "object" && !Array.isArray(value) ? (value as Data) : {});
const HEX6 = /^#[0-9a-f]{6}$/i;

export type Surface = "app" | "careers" | "blog" | "marketing" | "corporate" | "studio" | "docs" | "business" | "consumer" | "game";
export interface MainButton { id: string; fill: string; surface: Surface | null; /** What the file keeps it for, beside its other main button. */ purpose?: string; /** The file's own words. */ because: string }

/** "Neutral Solid: for most screens; one per screen": a main button that is not for everything. */
const PURPOSE = /:\s*(for [^;]+);.*\bone per screen\b/i;
const EVERYDAY = /\bmost screens\b/i;

/** A button whose name says it is another kind of control or a lesser action. */
const OTHER_KIND = /secondary|tertiary|outline|ghost|text|link|nav|tab|menu|icon|close|toggle|chip|trigger|arrow|carousel|slider|map|language|locale|search|gnb|filter|sort|footer|cookie|consent|skip|disabled|danger|destructive|delete|cancel|inverse|neutral|soft|tint|weak|social|error/;
/** Signing in or up, starting a recording or opening a chat is not what a page asks of its reader, unless its own words say so. */
const SIDE_ACTION = /log-?in|sign-?in|sign-?up|register|record|chat|launcher|subscribe/;
const SIDE_USE = /\b(?:log|sign)[ -]?(?:in|up)\b|\bregister\b|\bcreate (?:\w+ )?account\b|로그인|회원가입|ログイン|会員登録|新規登録|登入|註冊|注册|cr[ée]er mon compte|reg[ií]strate|\brecording\b|chat launcher/i;
/** A link to the newsroom or the careers page, unless its words or the file's rules make it the main action. */
const SIDE_PAGE = /news|topics|career|recruit|blog|mission|about/;
/** "Primary action", "main button", "the primary CTA": the words together. Not /main, main-page, or --button--primary-bg. */
const SAYS_MAIN = /(?<![\w/-])(?:primary|main|highest-(?:priority|emphasis)|single most important)(?![\w/-])(?:\s+[\w-]+){0,3}\s+(?:actions?|ctas?|buttons?|call[- ]to[- ]action)\b/i;
/** The words go on to name one panel, not the page: "primary action in the recording panel". */
const LOCAL = /^[^.;]{0,60}\b(?:in|of|on|inside)\b[^.;]{0,40}\b(?:panel|composer|rail|widget|product demo|mode|dialog|modal|popup|sheet)\b/i;
const OVERLAY = /\b(?:sheet|popup|modal|dialog|panel)\b/i;
/** "Beside the primary CTA" is about another button. */
const ABOUT_ANOTHER = /\b(?:not|beside|next to|near|under|alongside|paired? with|than|unlike|and)\s+(?:the|a|an|its)?\s*$|\bsame\b.*\bas (?:the|its)?\s*$/i;
/** Named main, but its use only describes a link to another page. */
const PLAIN_LINK = /^link\b|\blink (?:to|below)\b/i;
/** … unless the link starts something: a trial, a sign-up, an order. */
const STARTS = /\b(?:start|free|trial|try|buy|order|shop|shopping|book)\b|무료|시작|구매|無料|免費|登録|申込|立即/i;
/** One flat colour does not describe a gradient. */
const GRADIENT = /gradient|#[0-9a-f]{6}\s*→/i;
const NAMED = /(?:^|-)(?:primary|main)(?:-|$)/;
const PLAIN_NAME = /^(?:button-|btn-|cta-)?(?:primary|main)(?:-(?:button|btn|cta|action))?$/;

const SURFACES: readonly [Surface, RegExp][] = [
  ["app", /\bin-app\b|\b(?:app|product)(?: (?:primary|main|action button|screens?|surfaces?|ui|system|chrome)\b|['’]s\b)/i], ["careers", /\bcareers? (?:primary|pages?|site|marketing)\b/i], ["blog", /\bblog\b/i], ["marketing", /marketing|campaign/i], ["corporate", /corporate|\bcorp\b/i], ["studio", /\bstudio\b/i],
  ["docs", /\bdocs?\b|documentation/i], ["business", /\bbusiness\b|\bb2b\b/i], ["consumer", /\bconsumer\b/i], ["game", /\bgame\b/i],
];
const surfaceIn = (text: string): Surface | null => SURFACES.find(([, words]) => words.test(text.replace(/-/g, " ").replace(/in app/i, "in-app")))?.[0] ?? null;

/** In a description "docs", "business", "studio" and "game" are more often what a button opens than where it stands. */
const surfaceOfUse = (use: string): Surface | null => { const found = surfaceIn(use); return found && ["app", "careers", "blog", "marketing", "corporate"].includes(found) ? found : null; };
const surfaceOfName = (id: string): Surface | null => (NAMED.test(id) ? surfaceIn(id) : null);

/** Custom property names, addresses and code are not words about the button. */
const prose = (text: unknown) => String(text ?? "").replace(/`[^`]*`|--[\w-]+|\S+::\[[^\]]*\]|(?:^|(?<=\s))(?:[\w-]+(?:\.[\w-]+)+)?\/\S*/g, " ");
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
/** The page's own colour, give or take a rounding: nothing to see. A pale yellow on white is still a button. */
function isCanvas(fill: string, canvas: string): boolean {
  const at = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return [1, 3, 5].every((i) => Math.abs(at(fill, i) - at(canvas, i)) <= 8);
}

interface Statement { fill: string; forbids: boolean; surface: Surface | null; line: string; /** "Primary" or "main", rather than "the one action". */ strong: boolean }
const ACTION = "(primary|main|single|sole|one)(?:\\s+[\\w-]+){0,3}\\s+(?:actions?|ctas?|buttons?|call[- ]to[- ]action)\\b";
/** "Product Primary: #…", "Marketing CTA only: #…": a colour given per surface. */
const PER_SURFACE = /^[-*]\s+(product|app|marketing|corporate|studio|docs|business|consumer)\s+(?:primary|cta)(?:\s+(?:cta|action|button|only))*\s*:\s*(#[0-9a-f]{6})\b/i;
/** Example prompts name many colours, so only one that stands right beside the words counts. */
const PROMPT = /^[-*\d.\s]*["“]|^(?:build|create|design|make|add)\b/i;
const PROMPT_COLOUR = new RegExp(`(#[0-9a-f]{6})\\b\\s+(?:[\\w-]+ )?(?<![\\w/-])(?:primary|main)\\s+(?:action|cta|button)\\b|(?<![\\w/-])(?:primary|main)\\s+(?:action|cta|button)s?\\b(?: using(?: semantic primary)?|:| in| with| filled)?(?: [a-z]+)?[\\s(]{0,2}(#[0-9a-f]{6})\\b`, "i");
const COLOUR_THEN_ACTION = new RegExp(`(#[0-9a-f]{6})\\b([^#]{0,70}?)(?<![\\w/-])${ACTION}`, "i");
const ACTION_THEN_COLOUR = new RegExp(`(?<![\\w/-])${ACTION}([^#]{0,60}?)(#[0-9a-f]{6})\\b`, "i");
const NOT_THE_FILL = /hover|press|focus|active|label|\btext\b|border|\bink\b|disabled|never|\bnot\b|withhold|[;.→]/i;
const STATE_AFTER = /^\)?\s*(?:→|(?:on |in |for |the )*(?:hover|press|focus|label|text))/i;

/** What the file's own rules say about the colour of the primary action. */
export function actionColours(sections: readonly { title: string; markdown: string }[]): Statement[] {
  const all = sections.filter((s) => s.title === "Do's and Don'ts" || s.title === "Agent Prompt Guide").flatMap((section) => {
    let dont = false;
    return section.markdown.replace(/\n[ \t]+(?![-*]\s)(?=\S)/g, " ").split("\n").flatMap((line): Statement[] => {
      const heading = line.match(/^#{3}\s+(.*)/);
      if (heading) { dont = /^don['’]ts?$/i.test(heading[1].trim()); return []; }
      const text = line.replace(/[`*]/g, "");
      // Rules and prompts only: a paragraph here is a note on the record.
      if ((!/^\s*(?:[-*]|\d+\.)\s/.test(line) && !PROMPT.test(text)) || GRADIENT.test(text)) return [];
      const forbids = dont || /^[-*]\s+(?:don['’]t|do not|never)\b/i.test(text);
      const statement = (fill: string, surface: Surface | null, strong = true): Statement[] => [{ fill, forbids, surface, strong, line: text.replace(/^[-*\d.\s]+/, "").trim() }];
      const perSurface = PER_SURFACE.exec(text);
      if (perSurface) return statement(perSurface[2], /product|app/i.test(perSurface[1]) ? "app" : surfaceIn(perSurface[1]));
      if (PROMPT.test(text)) { const beside = PROMPT_COLOUR.exec(text); return beside ? statement(beside[1] ?? beside[2], null) : []; }
      // The nearer of "#… for the primary action" and "primary action: #…".
      const before = COLOUR_THEN_ACTION.exec(text);
      const after = ACTION_THEN_COLOUR.exec(text);
      const found = [before && { fill: before[1], gap: before[2], word: before[3], end: before.index + 7 }, after && (!/\band\b|,|stepping/.test(after[2]) || /:\s*\(?$/.test(after[2])) && { fill: after[3], gap: after[2], word: after[1], end: after.index + after[0].length }]
        .filter((m) => !!m).sort((a, b) => a.gap.length - b.gap.length)[0];
      if (!found || NOT_THE_FILL.test(found.gap) || STATE_AFTER.test(text.slice(found.end))) return [];
      // "Don't spread #… around; it marks the primary action" forbids the spreading, not the colour.
      if (forbids && /[—–]|\bit\b/.test(found.gap)) return [];
      // A line with several colours does not say which of them its surface word is about.
      return statement(found.fill, (text.match(/#[0-9a-f]{6}/gi) ?? []).length === 1 ? surfaceIn(text) : null, /primary|main/i.test(found.word));
    });
  });
  // "The one action" is weaker than "the primary action", and only heard when nothing says the latter.
  const strong = all.filter((s) => s.strong);
  return strong.some((s) => !s.forbids) ? strong : all;
}

export function mainButtons(frontmatter: Data, sections: readonly { title: string; markdown: string }[], canvas: string | null): MainButton[] {
  // The page's own colour is named beside the action's in many lines ("only black and white for primary buttons").
  const statements = actionColours(sections).filter((s) => !isCanvas(s.fill, canvas ?? "#ffffff"));
  const says = statements.filter((s) => !s.forbids);
  const filled = Object.entries(map(frontmatter.components)).flatMap(([id, raw]) => {
    const c = map(raw);
    const fill = String(c.backgroundColor ?? "");
    return c.type === "button" && HEX6.test(fill) && !isCanvas(fill, canvas ?? "#ffffff") ? [{ id, fill, c }] : [];
  });
  // Two such buttons are both main, and one given alone would be painted on every action. The everyday one comes first.
  const kept = filled.flatMap(({ id, fill, c }) => {
    const purpose = PURPOSE.exec(String(c.use ?? ""))?.[1];
    return purpose ? [{ id, fill, surface: null, purpose, because: `use: ${purpose}` }] : [];
  });
  if (kept.length === 2 && !same(kept[0].fill, kept[1].fill)) return kept.sort((a, b) => Number(EVERYDAY.test(b.purpose)) - Number(EVERYDAY.test(a.purpose)));

  const claims = filled.flatMap(({ id, fill, c }) => {
    if (OTHER_KIND.test(id) || GRADIENT.test(`${id} ${c.use}`)) return [];
    const use = prose(c.use);
    const states = prose(c.states);
    const match = SAYS_MAIN.exec(use) ?? SAYS_MAIN.exec(states);
    const said = match && !ABOUT_ANOTHER.test(match.input.slice(0, match.index)) ? match : null;
    if (said && LOCAL.test(said.input.slice(said.index + said[0].length))) return [];
    const named = NAMED.test(id);
    const matching = says.filter((s) => same(s.fill, fill));
    const statement = matching.find((s) => s.surface) ?? matching[0];
    const onlyOne = statement && !OVERLAY.test(use) && filled.filter((other) => same(other.fill, fill) && !OTHER_KIND.test(other.id)).length === 1;
    if (!said) {
      if (SIDE_ACTION.test(id)) return [];
      if (SIDE_USE.test(use) && !(statement?.strong && (named || onlyOne))) return [];
      if (PLAIN_LINK.test(use.trim()) && !STARTS.test(use) && !(named && statement)) return [];
      if (SIDE_PAGE.test(id) && !onlyOne) return [];
    }
    const because = said ? `use: ${said[0]}` : named ? `name: ${id}` : onlyOne ? `rule: ${statement.line}` : null;
    if (!because) return [];
    if (statements.some((s) => s.forbids && same(s.fill, fill) && (s.surface === null || s.surface === (surfaceOfName(id) ?? statement?.surface)))) return [];
    return [{ id, fill, because, surface: surfaceOfName(id) ?? statement?.surface ?? surfaceOfUse(use), stated: !!statement }];
  });
  // The file's rules decide the colour: a claim they do not back is dropped. When they also name a colour that no button
  // here answers, what is left is one of several, and stays only if its surface is known and is not that colour's.
  const unanswered = says.filter((s) => !claims.some((claim) => same(claim.fill, s.fill)));
  const backed = claims.filter((claim) => (!says.length || claim.stated) && unanswered.every((s) => claim.surface !== null && s.surface !== claim.surface));
  if (!backed.length) return [];
  // A button the file plainly names primary, in a colour the rules give to something else: the file disagrees with itself.
  if (claims.some((claim) => PLAIN_NAME.test(claim.id) && !backed.includes(claim) && !backed.some((other) => same(other.fill, claim.fill)))) return [];

  const order = (claim: (typeof backed)[number]) => Number(claim.because.startsWith("use:")) + 2 * Number(PLAIN_NAME.test(claim.id));
  const byFill = new Map<string, (typeof backed)[number]>();
  for (const claim of backed) {
    const key = claim.fill.toLowerCase();
    const before = byFill.get(key);
    if (!before || order(claim) > order(before)) byFill.set(key, claim);
  }
  const best = [...byFill.values()];
  const out = ({ id, fill, surface, because }: (typeof backed)[number]): MainButton => ({ id, fill, surface, because });
  if (best.length === 1) return [out(best[0])];
  const surfaces = new Set(best.map((claim) => claim.surface));
  if (best.length === 2 && surfaces.size === 2 && !surfaces.has(null)) return best.sort((a, b) => SURFACES.findIndex(([s]) => s === a.surface) - SURFACES.findIndex(([s]) => s === b.surface)).map(out);
  // Several colours on one surface: only the plainly named one, and only when no other button's words outrank its name.
  const plain = best.filter((claim) => PLAIN_NAME.test(claim.id));
  const outranked = best.some((claim) => claim.because.startsWith("use:") && !plain.includes(claim)) && !plain[0]?.because.startsWith("use:");
  return plain.length === 1 && !outranked ? [out(plain[0])] : [];
}
