import yaml from "js-yaml";

export const REFERENCE_QUALITY_SCHEMA_VERSION = 2;

export const REFERENCE_QUALITY_STATUSES = [
  "verified_v2",
  "partial",
  "legacy_snapshot",
];

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TOKEN_NAMESPACES = [
  "colors",
  "color",
  "typography",
  "font",
  "text",
  "rounded",
  "radius",
  "spacing",
  "shadow",
  "components",
];
const INTERACTIVE_COMPONENT_TYPES = new Set(["button", "input", "tab", "toggle"]);
const OBSERVED_STATE_KEYS = new Set(["hover", "pressed", "focus", "active", "disabled", "checked", "error", "states"]);
/**
 * Indexed state keys — a per-state value (`pressed: "#1b64da"`), not a prose
 * summary. `states: "loading, disabled, pressed"` names states without giving a
 * consumer anything to render, so it is deliberately NOT in this set.
 *
 * Kept separate from OBSERVED_STATE_KEYS on purpose: that set still governs the
 * blocking `interactive_state_missing` check, while this one only *reports*
 * (2026-09-16). Measured before splitting them: tightening the blocking check to
 * this set would drop verified_v2 from 140 to 11, because 93 of 140 satisfy the
 * gate with a prose `states` string alone. Enforcement waits for the recovery
 * work; detection ships now so that work has a worklist.
 */
export const INDEXED_STATE_KEYS = new Set(["hover", "pressed", "focus", "active", "disabled", "checked", "error"]);
/**
 * How long an observation stays citable, by the kind of thing observed.
 *
 * Owner decision 2026-09-17: product-surface 90 -> 180, official-doc 180 -> 365.
 *
 * Read this before changing a number. On 2026-10-10 all 140 verified references
 * expired at once, because they were verified in one batch on 2026-07-11..14. The
 * four cheapest ways out of that were all text edits that re-observe nothing, and
 * widening this exact constant was the cheapest — one line, 141 references back.
 * The owner chose it knowingly and on the record; that is what separates a policy
 * from a forgery, and `__tests__/evidence-integrity.test.ts` exists to force the
 * choice into the open rather than let it happen quietly at the deadline.
 *
 * What it buys: time. The wall moves to 2027-01-07. It makes no claim truer — the
 * verified tier still averages 2.9 components against legacy's 9.9. Extending
 * without doing the capture work just meets the same problem in January with six
 * more months of drift on live surfaces.
 *
 * What is still asserted: a live product surface expires sooner than a document the
 * brand publishes and versions. That ordering is the actual invariant; the numbers
 * are a calibration of it, and that calibration is currently a judgement, not a
 * measurement. Measuring it is possible now that the July bundles are frozen at
 * `artifacts/reference-evidence-2026-07/` — recapture a few references and diff
 * against them to learn how much a live surface really drifts in 90 days.
 */
export const SOURCE_TTLS = {
  "product-surface": 180,
  "official-doc": 365,
  "brand-asset": 365,
  license: 365,
};
/**
 * Whether a source's age alone takes a reference out of the verified tier.
 *
 * Owner decision 2026-11-13: off. 「유효기간이라는 개념 일단 날리자. 아니면 그 기간을 늘리든가.」
 *
 * What prompted it: on 2026-11-12 `figma` passed 180 days and every open branch's CI went red with nobody having
 * changed anything, and 296 references were due to follow by March 2027. What the calendar was standing in for
 * can now be measured instead: `scripts/t1/remeasure.mjs` re-reads a reference's pinned controls with no model
 * (20 references, 60 runs, 2026-11-12: 99.5 % of 8,032 fields unchanged after 2 to 9 days; the September sweep
 * found 93 % of surfaces unchanged after 69 days). A reference should leave the verified tier when a
 * re-measurement shows its values moved, not when a date arrives.
 *
 * What this gives up until that sweep runs on a schedule: nothing demotes a reference whose site was redesigned
 * and that nobody re-measured. The TTLs above still give every source a due date (`nextReverifyAt`), which is
 * the order to re-measure in; they no longer decide the status. A cited URL that is gone (404/410) still does.
 * Turning this back on is one constant; `evaluateReferenceQuality({ expireByDate: true })` is how the tests keep
 * exercising the rule.
 */
export const EXPIRE_SOURCES_BY_DATE = false;
const VERIFICATION_V2_KEYS = new Set(["schema", "checked", "surfaces", "sources", "claims", "conflicts"]);

function addDays(date, days) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function parseReferenceFrontmatter(markdown, filePath = "DESIGN.md") {
  if (!markdown.startsWith("---\n")) {
    throw new Error(`${filePath}: file must start with a YAML frontmatter fence`);
  }
  const close = markdown.indexOf("\n---\n", 4);
  if (close < 0) throw new Error(`${filePath}: missing closing frontmatter fence`);
  // JSON_SCHEMA keeps YYYY-MM-DD scalars as strings. DEFAULT_SCHEMA turns
  // them into timezone-sensitive Date objects, which makes freshness checks
  // non-deterministic across CI and local machines.
  const parsed = yaml.load(markdown.slice(4, close), { schema: yaml.JSON_SCHEMA });
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${filePath}: frontmatter must be a YAML mapping`);
  }
  return parsed;
}

function isDate(value) {
  return typeof value === "string" && DATE_RE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

function ageInDays(captured, asOf) {
  return Math.floor((Date.parse(`${asOf}T00:00:00Z`) - Date.parse(`${captured}T00:00:00Z`)) / DAY_MS);
}

function flattenLeaves(value, prefix, out) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => flattenLeaves(item, `${prefix}.${index}`, out));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      flattenLeaves(child, `${prefix}.${key}`, out);
    }
    return;
  }
  if (value !== undefined && value !== null && value !== "") out.push(prefix);
}

/** Stable claim paths that a Verified v2 reference must ground atomically. */
export function collectCanonicalClaimPaths(tokens) {
  if (!tokens || typeof tokens !== "object" || Array.isArray(tokens)) return [];
  const paths = [];
  for (const namespace of TOKEN_NAMESPACES) {
    if (tokens[namespace] !== undefined) {
      flattenLeaves(tokens[namespace], `tokens.${namespace}`, paths);
    }
  }
  return [...new Set(paths)].sort();
}

/**
 * The Tier-1 source URLs a reference cites.
 *
 * The original mechanism is a `**Tier 1 sources:**` prose line in §4, and for the
 * 440 legacy documents it is the only place they exist. A reference authored
 * natively as Core v2 has no such line and cannot be given one: the projector
 * drops a bare bold line between blocks, and spec §11 says a linter SHOULD reject
 * legacy conventions in a Core document anyway. Serendie, the first native
 * reference, therefore read as `tier1_source_missing` while declaring eight
 * sources in its package.
 *
 * So when the prose line is absent, fall back to the evidence graph's own
 * `sources`, which is strictly better data — typed, per-source, and already what
 * every other gate reads. This is a fallback and not a replacement: where the
 * prose line exists it still wins, so no existing reference changes.
 */
export function extractTier1Urls(markdown, verificationV2) {
  const line = markdown.match(/^\*\*Tier 1 sources:\*\*\s*(.+)$/m)?.[1] ?? "";
  const fromProse = line.match(/https?:\/\/[^\s,)]+/g) ?? [];
  if (fromProse.length > 0) return fromProse;
  return normalizeList(verificationV2?.sources)
    .map((source) => source?.url)
    .filter((url) => typeof url === "string" && /^https?:\/\//.test(url));
}

/**
 * A proof block is a section of raw computed-style observations with its source.
 * Two heading conventions exist in the catalog and both carry the same content:
 * the current `## Proof`, and the earlier `## Tier 1 — live DOM (playwright
 * getComputedStyle)` with a `### Raw observations` subsection under it.
 *
 * Measured 2026-09-17: of 55 references failing this check, 25 had the older
 * heading and every one of them already met the sample and URL requirements. They
 * were failed for the shape of a title, not for missing evidence. The other 30
 * have no verification file at all and still fail, correctly.
 */
const PROOF_HEADING = /^##\s+Proof|^###?\s+Raw observations/m;

function proofSignals(verificationMarkdown) {
  if (!verificationMarkdown) return { present: false, samples: 0, hasUrl: false };
  return {
    present: PROOF_HEADING.test(verificationMarkdown),
    samples: (verificationMarkdown.match(/rgb\(|#[0-9a-fA-F]{6}\b|\b\d+px\b/g) ?? []).length,
    hasUrl: /https?:\/\//.test(verificationMarkdown),
  };
}

/**
 * Values a document derived rather than observed, which then reached the token
 * block as unqualified fact (2026-09-16).
 *
 * Two real cases motivated this. `ubie` §4 wrote "Hover: darken to `#304cad`
 * (blue700)" — a palette-step rule, not a measurement; the shipped CSS says
 * `#283f91`, and six of six checked values were wrong. `bunjang` was worse in a
 * more instructive way: its prose is honest — "interpolated; not directly
 * observed in computed styles" — but the token block carried
 * `primary-hover: "#c00b15"` with no such qualifier. The caveat survives in prose
 * and is lost on the way to the machine-readable layer, so a consuming agent
 * reads an estimate as a fact.
 *
 * Reported, never blocking: a hit is a review request, not a verdict. A phrase
 * like "darkens to" can equally describe a value that WAS measured — `spoqa`'s
 * `#008c5e` is recorded in its Tier-1 sources line — so this cannot decide on its
 * own. It only finds the candidates a human has to look at.
 */
const SELF_DECLARED_DERIVED = /\b(?:interpolated|not directly observed|not observed|estimated|approximated|inferred value|extrapolated)\b/i;
const DERIVATION_VERB = /\b(?:darken(?:s|ed|ing)?\s+(?:to|toward|towards)|lighten(?:s|ed|ing)?\s+(?:to|toward|towards))\b/i;

/**
 * 팔레트에 이름이 붙은 값. `primary-deep`, `gray-400`, `foreground` 같은 항목은
 * **상태 주장이 아니라 색 스케일의 한 단계**이고, 산문이 그 색을 "darkens to"로
 * 서술했다는 이유로 파생이라 부를 수 없다.
 *
 * 2026-09-16에 13건을 분류해보니 8건이 이런 오탐이었다 — `amazingtalker`의
 * `primary-deep`, `openai`의 `gray-400`, `muji`의 `#333333`(12개 컴포넌트가 쓰는
 * 브랜드 본색), `wadiz`의 `tint-accent`. 상태 전용 이름(`*-hover`, `*-pressed`,
 * `*-focus`, `*-active`, `*-disabled`)만 남긴다.
 */
const STATE_SCOPED_NAME = /(?:^|[-_])(?:hover|pressed|focus|active|disabled|checked|error)$/i;
function nonStateePaletteHexes(tokens) {
  const palette = tokens?.colors ?? tokens?.color ?? {};
  const out = new Set();
  if (palette && typeof palette === "object" && !Array.isArray(palette)) {
    for (const [name, value] of Object.entries(palette)) {
      if (STATE_SCOPED_NAME.test(name)) continue;
      if (typeof value === "string") out.add(value.toLowerCase());
    }
  }
  return out;
}

// Proof tables often record the computed value as the browser reports it, `rgb(29, 29, 31)`, not as hex.
const rgbOf = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;

function derivedValueSignals(markdown, tokens, verificationMarkdown = "") {
  const body = markdown.slice(markdown.indexOf("\n---\n", 4) + 5);
  const tokenBlob = JSON.stringify(tokens ?? {}).toLowerCase();
  const paletteNamed = nonStateePaletteHexes(tokens);
  // 값이 Proof/.verification.md에 측정 기록으로 있으면 "darkens to"는 관측값에 대한
  // 서술이지 파생의 증거가 아니다. 2026-09-16 분류에서 4건이 이 경우였다
  // (chunghwa #0083ec, returnzero #666666, sparkful #000000, spoqa #008c5e).
  const proofText = `${verificationMarkdown}\n${(body.match(/^## Proof[\s\S]*/m) ?? [""])[0]}`.toLowerCase();
  const declared = new Set();
  const suspected = new Set();
  // Scope to a sentence, then to the text after the qualifier inside it. Both
  // narrowings are load-bearing and each came from a real false positive:
  // `bunjang` names its observed `#d80c18` before the interpolated `#c00b15` in
  // one sentence, and `hana` says "shadows were not observed" in one sentence
  // and cites an observed `#2dc396` border in the next. A qualifier only speaks
  // for values that follow it in its own sentence.
  const sentences = body.split(/(?<=[.!?])\s+|\n/);
  for (const sentence of sentences) {
    const selfDeclaredAt = sentence.search(SELF_DECLARED_DERIVED);
    const derivationAt = sentence.search(DERIVATION_VERB);
    if (selfDeclaredAt < 0 && derivationAt < 0) continue;
    const marker = derivationAt < 0 ? selfDeclaredAt
      : selfDeclaredAt < 0 ? derivationAt
      : Math.min(selfDeclaredAt, derivationAt);
    const hexes = sentence.slice(marker).match(/#[0-9a-fA-F]{6}\b/g);
    if (!hexes) continue;
    const selfDeclared = selfDeclaredAt >= 0;
    for (const hex of hexes) {
      // Only a value that actually reached the token layer is a problem. A
      // derivation described in prose alone asserts nothing to a consumer.
      if (!tokenBlob.includes(hex.toLowerCase())) continue;
      // 상태 이름이 아닌 팔레트 항목이면 상태 주장이 아니다.
      if (paletteNamed.has(hex.toLowerCase())) continue;
      if (proofText.includes(hex.toLowerCase()) || proofText.includes(rgbOf(hex))) continue;
      if (selfDeclared) declared.add(hex.toLowerCase());
      else suspected.add(hex.toLowerCase());
    }
  }
  for (const hex of declared) suspected.delete(hex);
  return { declared: [...declared].sort(), suspected: [...suspected].sort() };
}

/**
 * "No unresolved conflict" is often written with its reasoning attached —
 * `none — live computed green rgb(0,224,19) exactly matches the brand kit`, or
 * `none (Tier 2 supplied no data to conflict)`. An exact-match test read all of
 * those as unresolved conflicts: 34 of the 62 references flagged on 2026-09-17
 * began with an explicit "none" and were failed for explaining themselves.
 *
 * So the check reads the verdict, which is the first token, and lets the
 * justification follow. A verdict must still be one of the recognised words — a
 * line that starts by describing a conflict is a conflict.
 */
const NO_CONFLICT_VERDICT = /^(?:none|없음|n\/a|no|nil)(?:\b|$)/i;

function hasExplicitUnresolvedConflict(markdown) {
  const value = markdown.match(/^\*\*Conflicts unresolved:\*\*\s*(.+)$/mi)?.[1]?.trim();
  if (!value) return false;
  return !NO_CONFLICT_VERDICT.test(value);
}

function addReason(target, code) {
  if (!target.includes(code)) target.push(code);
}

function normalizeList(value) {
  return Array.isArray(value) ? value : [];
}

/**
 * Component coverage, reported and never blocking (2026-09-16).
 *
 * Exists because the blocking gate has two cheap exits that both reward thinner
 * data: a reference with NO components produces no gaps and passes, and a
 * component whose only state evidence is a prose `states` string passes the same
 * check as one carrying per-state values. The July 2026 promotion batch took the
 * first exit — verified references average 3.1 components against legacy's 9.6.
 *
 * These counts make both exits visible so a reference can be ranked by what it
 * actually gives a consumer rather than by whether it cleared a gate.
 */
/**
 * A state key counts only when its value is something a consumer could render.
 *
 * Checking key presence alone reproduces the very defect this function exists to
 * expose: `hover: "observed"` would clear the check while telling a consumer
 * nothing, exactly as `states: "hover, pressed, disabled"` does. The value has to
 * carry a colour, a dimension, or a token reference.
 */
function isRenderableStateValue(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return /#[0-9a-fA-F]{3,8}\b/.test(trimmed)          // hex colour
    || /\b(?:rgb|rgba|hsl|hsla|oklch|oklab|color)\(/i.test(trimmed) // functional colour
    || /\b\d*\.?\d+(?:px|rem|em|%|ms|s)\b/.test(trimmed)    // dimension or duration
    || /\{[^}]+\}/.test(trimmed)                      // token reference, e.g. {color.primary}
    || /\bvar\(--/.test(trimmed)                      // CSS custom property
    // An opacity fade is a rendered state with no colour in it. studysapuri signals every
    // hover as `opacity 0.9`/`0.8`/`0.7`/`0.5`; without this the four measured states read
    // as prose-only (2026-09-23).
    || /\bopacity\s*:?\s*(?:0?\.\d+|[01])\b/i.test(trimmed);
}

/**
 * 토큰 블록 밖 산문에 적힌 모션 수치 중 근거가 없는 것.
 *
 * 왜 여기 있나 (2026-09-17). 이 평가기는 `tokens.*`의 leaf만 검사한다. 클레임 경로가
 * 토큰 경로 형태라서 **본문 산문에만 있는 값은 애초에 검사 대상이 아니었다.** 그 구멍으로
 * 무엇이 들어왔는지 실측: 캡쳐 하네스는 모션 속성을 하나도 수집하지 않는데
 * (번들 `elements[].style`에 transition/animation 키가 없다) 273개 레퍼런스가
 * `motion-fast 120ms` 류의 스케일을 싣고 있고, 표준 이징 곡선을 제외하고도
 * `cubic-bezier(0.2, 0.6, 0.25, 1)` 하나가 167개 브랜드에 동일하게 나온다.
 *
 * 이 검사는 레퍼런스 **한 건**만 보므로 "다른 레퍼런스와 겹치는가"는 판정하지 못한다.
 * 말뭉치 차원의 템플릿 판정은 `web/scripts/detect-unsourced-prose-values.mjs`에 있다.
 * 여기서는 훨씬 약한 것만 묻는다 — *이 문서 안에* 근거가 있는가.
 *
 * advisory인 이유: 브랜드 공식 문서가 모션 토큰을 실제로 발행한 경우가 있고(273개 중 18개가
 * 공식 디자인시스템 URL을 갖는다), 대조 없이 차단하면 정당한 값까지 막는다.
 * 전말: `docs/MOTION_TEMPLATE_2026-09-17.md`.
 */
const MOTION_HEADING = /^##\s*\d*\.?\s*Motion/i;
const MOTION_VALUE = /\b\d{2,4}\s?ms\b|cubic-bezier\([^)]*\)/g;
function motionSection(markdown) {
  // 제목 단위로 쪼개서 찾는다. 하나의 정규식으로 "다음 ## 또는 문서 끝"까지 잡으려다
  // 놓쳤던 적이 있다 — JS에는 `\Z`가 없어서 Motion이 마지막 섹션이면 매칭이 통째로
  // 실패했고, 273건 중 37건만 걸렸다.
  const parts = markdown.split(/^(##\s.+)$/m);
  for (let i = 1; i < parts.length; i += 2) if (MOTION_HEADING.test(parts[i])) return parts[i + 1];
  return null;
}
/**
 * 생성물임을 스스로 표시한 섹션은 제외한다. `banksalad`가 본보기다 — 관측된 350ms 하나만
 * 본문에 두고 나머지 표는 <details> 안에 "Superseded synthetic motion proposals — not
 * verified product facts"로 격리했다. 그게 우리가 원하는 처리인데 여기서 걸어버리면
 * 정답 행동에 벌을 주게 되고, advisory가 작업 목록으로서 쓸모를 잃는다.
 */
const MOTION_QUARANTINED = /synthetic|not verified product facts|superseded/i;
function unsourcedMotionValues(markdown, tokens, verificationMarkdown) {
  const section = motionSection(markdown);
  if (!section || MOTION_QUARANTINED.test(section)) return [];
  const values = [...new Set(section.match(MOTION_VALUE) ?? [])];
  if (values.length === 0) return [];
  const tokenText = JSON.stringify(tokens ?? {});
  return values.filter((value) => !tokenText.includes(value) && !verificationMarkdown.includes(value));
}

function componentCoverage(tokens) {
  const components = tokens?.components;
  const empty = { total: 0, interactive: 0, stated: 0, proseStateOnly: 0 };
  if (!components || typeof components !== "object" || Array.isArray(components)) return empty;
  let total = 0, interactive = 0, stated = 0, proseStateOnly = 0;
  for (const component of Object.values(components)) {
    if (!component || typeof component !== "object" || Array.isArray(component)) continue;
    total += 1;
    if (!INTERACTIVE_COMPONENT_TYPES.has(component.type)) continue;
    interactive += 1;
    const keys = Object.keys(component);
    if (keys.some((key) => INDEXED_STATE_KEYS.has(key) && isRenderableStateValue(component[key]))) stated += 1;
    else if (keys.includes("states") || keys.some((key) => INDEXED_STATE_KEYS.has(key))) proseStateOnly += 1;
  }
  return { total, interactive, stated, proseStateOnly };
}

/**
 * "no brand change" is a measurement: the state was exercised and the brand painted nothing different. It is also
 * the cheapest string to type into a state key, so on its own it does not count. It counts when the verification
 * record's Proof table has that control's row saying the same (the compile step writes both from one capture).
 */
const NO_BRAND_CHANGE = "no brand change";
function proofSaysNoChange(verificationMarkdown, name) {
  return verificationMarkdown.split("\n").some((line) => line.startsWith(`| \`${name}\` |`) && line.includes(NO_BRAND_CHANGE));
}

function componentStateGaps(tokens, verificationMarkdown = "") {
  const components = tokens?.components;
  if (!components || typeof components !== "object" || Array.isArray(components)) return [];
  const gaps = [];
  for (const [name, component] of Object.entries(components)) {
    if (!component || typeof component !== "object" || Array.isArray(component)) continue;
    if (!INTERACTIVE_COMPONENT_TYPES.has(component.type)) continue;
    const backed = Object.keys(component).filter((key) => OBSERVED_STATE_KEYS.has(key)
      && (String(component[key]).trim() !== NO_BRAND_CHANGE || proofSaysNoChange(verificationMarkdown, name)));
    if (backed.length === 0) gaps.push(name);
  }
  return gaps;
}

/**
 * Compute a conservative public quality tier. A reference can never become
 * Verified v2 from prose or a date stamp alone: it needs the structured
 * verification_v2 evidence graph described in spec/reference-v2.md.
 */
/**
 * `colourGrounding` (optional) — `{ declared, found, foundInJulyBundle? }` from
 * `data/colour-grounding.json`. The evaluator does no I/O; the caller loads the
 * snapshot and passes the row for this reference, or nothing.
 */
/**
 * `driftDeadSources`: `"<referenceId>/<sourceId>" -> true` for a cited URL the
 * sweep found returning 404/410. Advisory, never blocking — see the
 * `source_url_dead` note below for why a dead citation does not demote a tier.
 *
 * `driftConfirmations`: `"<referenceId>/<sourceId>" -> YYYY-MM-DD`, the date a
 * sweep last found that source's URL serving what it served when it was
 * captured. Produced by `scripts/measure-surface-drift.mjs`; absent by default,
 * and an absent confirmation changes nothing.
 */
export function evaluateReferenceQuality({ id, markdown, frontmatter, verificationMarkdown = "", asOf, colourGrounding = undefined, driftConfirmations = {}, driftDeadSources = {}, expireByDate = EXPIRE_SOURCES_BY_DATE }) {
  if (!isDate(asOf)) throw new Error(`invalid asOf date: ${asOf}`);

  const reasons = [];
  const partialBlockers = [];
  const verifiedBlockers = [];
  const tokens = frontmatter?.tokens;
  const tokenSource = tokens?.source ?? null;
  // The snapshot measured palettes that were prose-derived on its date (its own `scope`). Once a reference is
  // re-extracted live, the row describes a palette the reference no longer declares, so it no longer applies.
  const grounding = tokenSource === "prose-derived" || !tokenSource ? colourGrounding : undefined;
  const verifiedAt = String(frontmatter?.verified ?? "");
  const extractedAt = typeof tokens?.extracted === "string" ? tokens.extracted : null;
  const tier1Urls = extractTier1Urls(markdown, frontmatter?.verification_v2);
  const proof = proofSignals(verificationMarkdown);
  const claims = collectCanonicalClaimPaths(tokens);
  const v2 = frontmatter?.verification_v2;

  const blockPartial = (code) => {
    addReason(reasons, code);
    addReason(partialBlockers, code);
    addReason(verifiedBlockers, code);
  };
  const blockVerified = (code) => {
    addReason(reasons, code);
    addReason(verifiedBlockers, code);
  };

  if (!tokens || typeof tokens !== "object" || Array.isArray(tokens)) blockPartial("tokens_missing");
  if (tokenSource === "prose-derived" || !tokenSource) blockPartial("token_source_unverified");
  if (!isDate(verifiedAt)) blockPartial("verified_date_invalid");
  // `extracted` records two different acts and only one of them can be "too late".
  // A `live-extract` reading the brand's surface after the verification stamp is a
  // real problem: the stamp does not cover that reading. A `prose-derived` token is
  // transcribed *from* the already-verified prose, so it necessarily comes after
  // verification — that is the correct order, not a violation.
  //
  // Measured 2026-09-16: of 115 references flagged here, 111 were `prose-derived`
  // and all 111 were already blocked by `token_source_unverified`. One phenomenon
  // was being counted twice, and the second count named it wrongly. The remaining
  // four (3 `design-system`, 1 `reconciled`) are genuine and still block.
  const transcribedFromVerifiedProse = tokenSource === "prose-derived";
  if (extractedAt && !isDate(extractedAt)) {
    blockPartial("freshness_conflict");
  } else if (extractedAt && !transcribedFromVerifiedProse && isDate(verifiedAt) && extractedAt > verifiedAt) {
    blockPartial("freshness_conflict");
  }
  if (!proof.present || proof.samples < 5 || !proof.hasUrl) blockPartial("proof_incomplete");
  if (tier1Urls.length === 0) blockPartial("tier1_source_missing");
  if (hasExplicitUnresolvedConflict(markdown)) blockPartial("conflict_unresolved");

  const renewedSources = [];
  if (!v2 || typeof v2 !== "object" || Array.isArray(v2)) {
    blockVerified("verification_v2_missing");
  } else {
    if (v2.schema !== REFERENCE_QUALITY_SCHEMA_VERSION) blockVerified("verification_schema_invalid");
    if (Object.keys(v2).some((key) => !VERIFICATION_V2_KEYS.has(key))) blockVerified("verification_schema_invalid");
    if (!isDate(v2.checked)) blockVerified("verification_checked_invalid");
    if (isDate(v2.checked) && isDate(verifiedAt) && v2.checked < verifiedAt) blockVerified("verification_checked_stale");
    if (isDate(v2.checked) && extractedAt && isDate(extractedAt) && v2.checked < extractedAt) blockVerified("verification_checked_stale");

    const surfaces = normalizeList(v2.surfaces);
    const sources = normalizeList(v2.sources);
    const conflicts = normalizeList(v2.conflicts);
    const claimEvidence = v2.claims && typeof v2.claims === "object" && !Array.isArray(v2.claims) ? v2.claims : {};
    const surfaceIds = new Set(surfaces.map((surface) => surface?.id).filter(Boolean));
    const sourceIds = new Set(sources.map((source) => source?.id).filter(Boolean));

    if (surfaces.length === 0 || surfaceIds.size !== surfaces.length) blockVerified("surface_index_invalid");
    if (sources.length === 0 || sourceIds.size !== sources.length) blockVerified("source_index_invalid");
    if (conflicts.length > 0) blockVerified("conflict_unresolved");

    for (const source of sources) {
      if (!source || !sourceIds.has(source.id) || !/^https?:\/\//.test(source.url ?? "") || !isDate(source.captured)) {
        blockVerified("source_index_invalid");
        continue;
      }
      const ttl = SOURCE_TTLS[source.kind];
      // A confirmed-unchanged surface restarts the clock from the day it was
      // confirmed. Measured 2026-09-20: of 164 surfaces re-probed against the
      // frozen July bundles, 154 were serving identical values 69 days on, and
      // once build hashes and colour-notation rewrites are discounted only about
      // 4% had genuinely moved. A date expires the other 96% anyway, and lets a
      // surface rebuilt the week after capture pass for the rest of its TTL.
      //
      // This does not make an observation eternal. The TTL still governs; what
      // changes is what it counts from, so an old confirmation ages out exactly
      // like an old capture and a reference nobody re-probes behaves as before.
      // What renews a source is evidence about *that source's own URL* — a probe
      // of a different page renews nothing, which is why the sweep matches
      // source URL to surface URL rather than checking one page per reference.
      const confirmedOn = driftConfirmations[`${id}/${source.id}`];
      const countFrom = isDate(confirmedOn) && confirmedOn > source.captured ? confirmedOn : source.captured;
      if (confirmedOn && countFrom === confirmedOn) renewedSources.push(source.id);
      if (!ttl) blockVerified("source_kind_invalid");
      else if (expireByDate && ageInDays(countFrom, asOf) > ttl) blockVerified("source_expired");
    }

    for (const surface of surfaces) {
      if (!surface || !surfaceIds.has(surface.id) || !/^https?:\/\//.test(surface.url ?? "") || !isDate(surface.inspected)) {
        blockVerified("surface_index_invalid");
      }
    }

    for (const path of claims) {
      const evidence = claimEvidence[path];
      if (!evidence || !surfaceIds.has(evidence.surface_id) || !sourceIds.has(evidence.source_id) || !isDate(evidence.captured)) {
        blockVerified("claim_evidence_missing");
      }
    }
    const unknownClaims = Object.keys(claimEvidence).filter((path) => !claims.includes(path));
    if (unknownClaims.length > 0) blockVerified("claim_path_unknown");

    if (componentStateGaps(tokens, verificationMarkdown).length > 0) blockVerified("interactive_state_missing");
  }

  // Advisory, never blocking — these name the two cheap exits from the blocking
  // gate so the recovery worklist can target them. Deliberately NOT in
  // `reasonCodes`: that field means "why this reference is not a higher tier",
  // and a Verified v2 entry is asserted to carry none.
/**
 * Advisory 정렬 — 알파벳순이 아니라 **증거의 세기순**.
 *
 * 390/440(89%)에 advisory가 뜬다. 거의 전부에 뜨면 목록이 상투어가 되고, 알파벳순은
 * 하필 가장 흔하고 가장 약한 신호(`component_state_prose_only` 141건)를 앞에 놓는다.
 * 읽는 사람이 첫 줄만 본다고 가정하고, 그 첫 줄이 가장 말이 되는 것이 되게 한다.
 *
 * 세기 기준은 "이 값이 틀렸다고 말할 근거가 얼마나 되는가"다. 두 관측이 일치하는
 * `palette_contradicted`가 가장 세고, 문서 스스로 파생이라 밝힌 것이 그 다음이며,
 * "산문으로만 서술됨"은 틀렸다는 뜻이 전혀 아니라 가장 약하다.
 */
const ADVISORY_SEVERITY = [
  "source_url_dead",
  "palette_contradicted",
  "token_value_self_declared_derived",
  "palette_grounding_low",
  "token_value_possibly_derived",
  "motion_value_unsourced",
  "component_absent",
  "component_noninteractive_only",
  "component_state_prose_only",
];
function bySeverity(a, b) {
  const ia = ADVISORY_SEVERITY.indexOf(a), ib = ADVISORY_SEVERITY.indexOf(b);
  return (ia < 0 ? ADVISORY_SEVERITY.length : ia) - (ib < 0 ? ADVISORY_SEVERITY.length : ib)
    || a.localeCompare(b);
}

  const coverage = componentCoverage(tokens);
  const advisories = [];
  /**
   * A cited URL that now returns 404/410. Advisory, not blocking, and the
   * distinction is the point.
   *
   * The observation is not wrong: the page existed when it was read in July and
   * the capture is archived. What is gone is the reader's ability to check it,
   * and that is a real loss for a catalogue whose whole claim is provenance you
   * can follow. So it is surfaced and repairable — point the source at the live
   * replacement — rather than silently demoting a reference for a fact about
   * someone else's sitemap.
   *
   * It leads ADVISORY_SEVERITY because it is the only advisory that is certain:
   * every other one infers something about a value, this one records an HTTP
   * status. Separated from `blocked` (403/429) on purpose — that stays unknown,
   * and unknown must not be filed as a defect.
   */
  const deadSources = normalizeList(v2?.sources)
    .filter((source) => source?.id && driftDeadSources[`${id}/${source.id}`]);
  if (deadSources.length > 0) advisories.push("source_url_dead");
  if (coverage.total === 0) advisories.push("component_absent");
  else if (coverage.interactive === 0) advisories.push("component_noninteractive_only");
  else if (coverage.stated === 0) advisories.push("component_state_prose_only");

  /**
   * 선언된 색이 브랜드 표면에 실제로 있는가.
   *
   * 홈 한 장만 재므로 **100% 미만은 정상이다** — 팔레트에는 내부 페이지·다크모드·오류
   * 상태 색이 들어가고 그건 홈에 안 나온다. 그래서 낮은 임계값에서만 말한다.
   *
   * 두 코드로 나누는 이유: 7월 번들과 오늘 라이브가 **둘 다 낮고 숫자가 거의 같으면**
   * 사이트가 바뀐 게 아니라 값이 틀린 것이다(두 달 간격 독립 관측). 그건 "불확실"이
   * 아니라 "모순"이고, 같은 말로 부르면 둘 다 의미를 잃는다.
   */
  if (grounding && grounding.declared > 0 && typeof grounding.found === "number") {
    const live = grounding.found / grounding.declared;
    const bundle = typeof grounding.foundInJulyBundle === "number"
      ? grounding.foundInJulyBundle / grounding.declared : null;
    if (live < 0.3 && bundle !== null && bundle < 0.3) advisories.push("palette_contradicted");
    else if (live < 0.25) advisories.push("palette_grounding_low");
  }

  const unsourcedMotion = unsourcedMotionValues(markdown, tokens, verificationMarkdown);
  if (unsourcedMotion.length > 0) advisories.push("motion_value_unsourced");

  const derived = derivedValueSignals(markdown, tokens, verificationMarkdown);
  if (derived.declared.length > 0) advisories.push("token_value_self_declared_derived");
  else if (derived.suspected.length > 0) advisories.push("token_value_possibly_derived");

  let status = "verified_v2";
  if (partialBlockers.length > 0) status = "legacy_snapshot";
  else if (verifiedBlockers.length > 0) status = "partial";

  const evidenceClaims = v2?.claims && typeof v2.claims === "object" && !Array.isArray(v2.claims)
    ? Object.keys(v2.claims).filter((path) => claims.includes(path)).length
    : 0;
  // Counted from the same date the gate counts from, so the published due date
  // cannot contradict the decision that uses it.
  const sourceDueDates = normalizeList(v2?.sources)
    .flatMap((source) => {
      const ttl = SOURCE_TTLS[source?.kind];
      if (!ttl || !isDate(source?.captured)) return [];
      const confirmedOn = driftConfirmations[`${id}/${source.id}`];
      const countFrom = isDate(confirmedOn) && confirmedOn > source.captured ? confirmedOn : source.captured;
      return [addDays(countFrom, ttl)];
    })
    .sort();

  return {
    id,
    status,
    verifiedAt: isDate(verifiedAt) ? verifiedAt : null,
    tokensExtractedAt: extractedAt && isDate(extractedAt) ? extractedAt : null,
    nextReverifyAt: sourceDueDates[0] ?? null,
    renewedSourceCount: renewedSources.length,
    tokenSource,
    claimCount: claims.length,
    evidenceClaimCount: evidenceClaims,
    evidenceCoverage: claims.length ? Number((evidenceClaims / claims.length).toFixed(4)) : 0,
    surfaceCount: normalizeList(v2?.surfaces).length,
    sourceCount: normalizeList(v2?.sources).length,
    conflictCount: normalizeList(v2?.conflicts).length + (hasExplicitUnresolvedConflict(markdown) ? 1 : 0),
    tier1SourceCount: tier1Urls.length,
    componentCount: coverage.total,
    interactiveComponentCount: coverage.interactive,
    statedComponentCount: coverage.stated,
    reasonCodes: reasons.sort(),
    advisoryCodes: advisories.sort(bySeverity),
    /** 선언된 색 중 라이브 표면에서 확인된 비율. 스냅샷이 없으면 null. */
    paletteGrounding: grounding && grounding.declared > 0 && typeof grounding.found === "number"
      ? Math.round(1000 * grounding.found / grounding.declared) / 1000
      : null,
  };
}
