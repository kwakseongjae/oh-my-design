/**
 * Minimal YAML frontmatter reader for blog posts.
 *
 * Deliberately not a YAML dependency: posts carry a few scalar fields and one
 * inline list, and a strict parser that names the offending file beats
 * a general parser that silently accepts a typo'd key. Unknown keys and missing
 * required fields throw, so a malformed post fails the build instead of
 * shipping a card with an empty title.
 */

export interface PostFrontmatter {
  title: string;
  description: string;
  /** ISO date, publication day. */
  date: string;
  /** ISO date of the last substantive correction. */
  updated?: string;
  tags: string[];
  answer?: { value: string; text: string; note?: string; figure?: string };
  measurement?: { date: string; folder: string; calculation: string; figures: string };
}

const ANSWER = ["answerValue", "answerText"] as const;
const RECORD = ["measured", "dataFolder", "calculationScript", "figureScript"] as const;
const REQUIRED_KEYS = ["title", "description", "date", "tags"] as const;
const OPTIONAL_KEYS = ["updated", ...ANSWER, "answerNote", ...RECORD] as const;
const ALLOWED_KEYS: readonly string[] = [...REQUIRED_KEYS, ...OPTIONAL_KEYS];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function fail(source: string, message: string): never {
  throw new Error(`${source}: ${message}`);
}

/** Strips one layer of matching quotes, if present. */
function unquote(value: string): string {
  const quoted = /^(["'])(.*)\1$/.exec(value);
  return quoted ? quoted[2] : value;
}

function parseValue(key: string, raw: string, source: string): string | string[] {
  const value = raw.trim();
  if (key === "tags") {
    const list = /^\[(.*)\]$/.exec(value);
    if (!list) fail(source, `tags must be an inline list, e.g. [release, ai] — got ${value}`);
    return list[1]
      .split(",")
      .map((tag) => unquote(tag.trim()))
      .filter(Boolean);
  }
  const scalar = unquote(value).trim();
  if (!scalar) fail(source, `${key} is empty`);
  if (/^[\[{]/.test(value)) fail(source, `${key} must be a scalar`);
  return scalar;
}

export function parseFrontmatter(
  raw: string,
  source: string,
): { data: PostFrontmatter; body: string } {
  if (!raw.startsWith("---\n")) fail(source, "missing frontmatter — file must start with ---");
  const end = raw.indexOf("\n---\n", 4);
  if (end === -1) fail(source, "unterminated frontmatter — no closing ---");

  const parsed: Record<string, string | string[]> = {};
  for (const line of raw.slice(4, end).split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const separator = line.indexOf(":");
    if (separator === -1) fail(source, `frontmatter line is not key: value — ${line}`);
    const key = line.slice(0, separator).trim();
    if (!ALLOWED_KEYS.includes(key)) {
      fail(source, `unknown frontmatter key "${key}" — allowed: ${ALLOWED_KEYS.join(", ")}`);
    }
    if (Object.hasOwn(parsed, key)) fail(source, `duplicate key "${key}"`);
    parsed[key] = parseValue(key, line.slice(separator + 1), source);
  }

  const hasAnswer = [...ANSWER, "answerNote"].some((key) => key in parsed);
  const hasRecord = RECORD.some((key) => key in parsed);
  for (const key of [...REQUIRED_KEYS, ...(hasAnswer ? ANSWER : []), ...(hasRecord ? RECORD : [])]) {
    if (parsed[key] === undefined) fail(source, `missing required frontmatter key "${key}"`);
  }
  const date = parsed.date as string;
  if (!DATE_RE.test(date)) fail(source, `date must be YYYY-MM-DD — got ${date}`);
  const updated = parsed.updated as string | undefined;
  if (updated !== undefined) {
    if (!DATE_RE.test(updated)) fail(source, `updated must be YYYY-MM-DD — got ${updated}`);
    // Same-format ISO dates compare correctly as strings.
    if (updated < date) fail(source, `updated (${updated}) is earlier than date (${date})`);
  }
  const tags = parsed.tags as string[];
  if (tags.length === 0) fail(source, "tags must not be empty");

  // A leading picture and its caption belong to the answer. Keep the original
  // responsive markup and render it through the same sanitizer as the body.
  let body = raw.slice(end + 5).replace(/^\n+/, "").trimEnd();
  let answer: PostFrontmatter["answer"];
  if (hasAnswer) {
    const figure = /^<picture>\n(?:<(?:source|img) [^\n]+\n)+<\/picture>\n\n(?:그림|Figure): [^\n]+/.exec(body)?.[0];
    if (figure) body = body.slice(figure.length).replace(/^\n+/, "");
    answer = {
      value: parsed.answerValue as string,
      text: parsed.answerText as string,
      ...(parsed.answerNote && { note: parsed.answerNote as string }),
      ...(figure && { figure }),
    };
  }

  let measurement: PostFrontmatter["measurement"];
  if (hasRecord) {
    const measured = parsed.measured as string;
    if (!DATE_RE.test(measured) || !Number.isFinite(Date.parse(measured)) ||
        new Date(measured).toISOString().slice(0, 10) !== measured || measured > (updated ?? date)) {
      fail(source, "measured must be a valid YYYY-MM-DD no later than the post");
    }
    for (const key of ["dataFolder", "calculationScript", "figureScript"] as const) {
      const path = parsed[key] as string;
      if (!/^(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)*\/?$/.test(path) ||
          (key === "dataFolder" ? !path.endsWith("/") : !/\.\w+$/.test(path))) {
        fail(source, `invalid relative path for ${key}: ${path}`);
      }
    }
    measurement = {
      date: measured,
      folder: parsed.dataFolder as string,
      calculation: parsed.calculationScript as string,
      figures: parsed.figureScript as string,
    };
  }

  return {
    data: {
      title: parsed.title as string,
      description: parsed.description as string,
      date,
      ...(updated !== undefined && { updated }),
      tags,
      ...(answer && { answer }),
      ...(measurement && { measurement }),
    },
    body,
  };
}
