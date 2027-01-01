/**
 * An answer without the source, method and date beside each value: 70 to 80 percent of a component or screen answer, and
 * the same few blocks over and over. An agent that builds something needs the values; one that checks them asks again
 * with evidence: true. What changes how a value may be used always stays: the "unsourced" mark, "unverified", and the
 * label of a substitute face.
 */
import type { Json } from "./contracts";

export const EVIDENCE_LEFT_OUT = "A value here has a recorded source, method and date, and the page it was measured on, unless it says unsourced. Call again with evidence: true to get them.";
const EVIDENCE = new Set(["evidence", "type_evidence"]);
const isMap = (value: unknown): value is Record<string, Json> => !!value && typeof value === "object" && !Array.isArray(value);

export function withoutEvidence<T extends object>(data: T): T & { evidence_left_out?: string } {
  let left = false;
  const strip = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(strip);
    if (!isMap(value)) return value;
    return Object.fromEntries(Object.entries(value).flatMap(([key, item]) => {
      // A face's evidence is a list of classes ("declared-only"), which says how far it is the brand's: it stays.
      if (!EVIDENCE.has(key) || !isMap(item) || item.status === "unsourced") return [[key, strip(item)]];
      left = true;
      return [];
    }));
  };
  const lean = strip(data) as T;
  return left ? { ...lean, evidence_left_out: EVIDENCE_LEFT_OUT } : lean;
}

export const TOKENS_SHORT = "Short form. A value whose source is recorded carries its id, listed in sources; a value without one says unsourced, and asking again does not give it a source. Each stand-in's measurements are once, in fonts.substitutes. For the full form, with the method, date and page of each sourced value beside it, call get_tokens again with groups, for example groups: [\"colors\"].";

/** A stand-in by family, script and label: its measurements are in the token answer. */
export const shortStandIns = <V extends { substitutes?: { family: string; script: string; label: string }[] }>(value: V) =>
  value.substitutes ? { ...value, substitutes: value.substitutes.map(({ family, script, label }) => ({ family, script, label })) } : value;
/** The same with the brand's face it stands for, which finds its measurements in fonts.substitutes. */
export const linkedStandIns = <V extends { substitutes?: { brand_family: string; family: string; script: string; label: string }[] }>(value: V) =>
  value.substitutes ? { ...value, substitutes: value.substitutes.map(({ brand_family, family, script, label }) => ({ brand_family, family, script, label })) } : value;

type Evidence = { status?: string; source?: unknown };
type TokenValue = { evidence?: Evidence; substitutes?: { family: string; script: string; label: string }[] };
/**
 * A token answer that names no group: every value, with the id of its source instead of the block about it, and a
 * stand-in by family, script and label only. An unsourced value keeps the block that says so.
 */
export function shortTokens<V extends TokenValue, T extends { groups: Record<string, V[]> }>(data: T) {
  const sources = new Map<string, Json>();
  const short = (value: V) => {
    const { evidence, ...rest } = shortStandIns(value);
    const source = isMap(evidence?.source) ? evidence.source : undefined;
    const known = evidence?.status !== "unsourced" && typeof source?.id === "string" ? source.id : undefined;
    if (known) sources.set(known, source!);
    return { ...rest, ...(known ? { source: known } : { evidence }) };
  };
  const groups = Object.fromEntries(Object.entries(data.groups).map(([name, values]) => [name, values.map(short)]));
  return { ...data, groups, sources: [...sources.values()], short_form: TOKENS_SHORT };
}

type ShortValue = { path: string; value: Json; source?: string; evidence?: unknown; substitutes?: unknown };
/** The type steps of a short answer, each as one value ({ size, line, … }). What has no source, another source or a stand-in's label beside it stays a value of its own. */
export function mergedSteps<T extends { groups: Record<string, ShortValue[]> }>(data: T): T {
  const steps = new Map<string, ShortValue[]>();
  for (const value of data.groups.typography ?? []) {
    const step = /^typography\.[^.]+(?=\.[^.]+$)/.exec(value.path)?.[0] ?? value.path;
    steps.set(step, [...(steps.get(step) ?? []), value]);
  }
  const typography = [...steps].flatMap(([step, values]) => {
    const joined = values.filter((v) => v.source && v.source === values[0].source && !v.evidence && !v.substitutes);
    if (joined.length < 2) return values;
    const value = Object.fromEntries(joined.map((v) => [v.path.slice(step.length + 1), v.value]));
    return [{ ...joined[0], path: step, value }, ...values.filter((v) => !joined.includes(v))];
  });
  return steps.size ? { ...data, groups: { ...data.groups, typography } } : data;
}
