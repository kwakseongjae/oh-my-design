/**
 * Sentences of a DESIGN.md that say how a kind of screen speaks or behaves, an empty one, an error, a success, when nobody saw such
 * a screen: no page that was read is one, and the sentence cites none. No model: it names them, and whoever judges the reading
 * moves them to .verification.md or cites the page.
 */

/** What a kind is called, and the words it is known by when they are quoted. */
const KINDS = {
  empty: [/\bempty[- ](?:states?|screens?|pages?|lists?|results?|carts?)\b|빈 (?:화면|상태|목록)/i, /없습니다|없어요|\bnothing (?:here|yet)|\bno results/i],
  error: [/\berrors?\b|\bfailures?\b|오류|에러|실패/i, /(?:오류|에러)가|실패했|went wrong|다시 시도/i],
  success: [/\bsuccess\b(?!-)|\bconfirmation (?:screens?|pages?|messages?)\b|성공|완료 (?:화면|메시지|페이지)/i, /완료(?:되|했|됐)/],
  loading: [/\bloading\b|\bskeletons?\b|\bspinners?\b|로딩|스켈레톤/i, /불러오는 중/],
  toast: [/\btoasts?\b|\bsnackbars?\b|토스트|스낵바/i],
  onboarding: [/\bonboarding\b|\bfirst[- ](?:run|launch)\b|온보딩/i],
  "sign-in": [/\b(?:sign|log)-(?:in|up)\b|\blogin\b|로그인|회원가입/i],
  offline: [/\boffline\b|오프라인/i],
};
const QUOTED = /`[^`]+`|"[^"]+"|“[^”]+”|「[^」]+」/g, /* a name or a value in quotes is no wording */ CODE = /#[0-9a-f]{3,8}\b|\d(?:px|ms|s)\b|[=/]|--|^[\w.*-]*$/i, SIZED = /#[0-9a-f]{3,8}\b|\dpx\b/i, CITED = /https?:\/\/|\.html\b/;
const RULE = /\b(?:never|always|must|should|avoid|prefer|say|write|name|do not|don't|not a)\b|금지|말 것|마세요|않는다|하지 않|합니다|한다/i;
/** A sentence that says itself that nothing was seen. */
const OWNED = /\b(?:absent|unobserved|observed|captured|declared|included|recorded|invent|infer|not (?:read|seen|opened|measured|shown|covered)|there is no)\b|읽지 않|보지 못|확인하지 (?:않|못)/i;
/** A line of a part's own list, and the fields of a control, which have their claims. */
const LISTED = /^\s*- (?:(?:\d+ × )?[a-z ]+(?: \(.*\)| ".*")?: |Use: |States: )/;

/** seen: the names and addresses of what was read, one a line. Returns [{ under, kinds, sentence }]. */
export function unseen(md, seen) {
  const out = []; let under = ""; for (const block of md.replace(/^---\n[^]*?\n---\n/, "").split(/\n\s*\n|\n(?=[-*|#] ?)/)) {
    if (/^#/.test(block)) under = block.split("\n")[0].replace(/^#+ /, ""); else if (!CITED.test(block) && !LISTED.test(block)) for (const sentence of block.startsWith("|") ? [block] : block.split(/(?<=[.!?])\s+/)) {
      const words = (sentence.match(QUOTED) ?? []).map((w) => w.slice(1, -1)).filter((w) => !CODE.test(w)), rest = sentence.replace(QUOTED, " "); if (OWNED.test(rest) || (!words.length && (!RULE.test(rest) || SIZED.test(sentence)))) continue;
      const kinds = Object.entries(KINDS).filter(([, [name, said]]) => (name.test(rest) || words.some((w) => said?.test(w))) && !name.test(seen)).map(([kind]) => kind); if (kinds.length) out.push({ under, kinds, sentence: sentence.trim() });
    }
  }
  return out;
}
