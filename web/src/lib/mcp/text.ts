/**
 * The text half of a tool result. A small result is its own JSON, as it always was. A large one is not sent twice: the
 * whole result stays in structuredContent, and the text becomes what a client that reads only text needs to work on:
 * every value with its path, without the evidence blocks (three quarters of a large result) and long prose.
 *
 * Nothing is dropped silently: the first line says what was left out and where it is, a value without a source keeps
 * its "unsourced" mark, a substitute face keeps its label, and `absent` travels whole.
 */
import { sectionsOf } from "./search-data.mjs";

/** JSON up to this size is repeated as text. Above it (about 5,000 tokens) the text is the short form. */
export const TEXT_JSON_LIMIT = 16 * 1024;
const LONG_STRING = 600;
/** Kept in structuredContent only. */
const LEFT_OUT = new Set(["catalog", "evidence", "type_evidence", "reason_codes", "score", "match", "search_mode"]);

type Data = Record<string, unknown>;
const isMap = (value: unknown): value is Data => !!value && typeof value === "object" && !Array.isArray(value);
/** A value of the file, with its evidence or, in a lean answer (lean.ts), without. A screen's colour has a token beside it and is not one. */
const isSourced = (value: unknown): value is Data => isMap(value) && typeof value.path === "string" && "value" in value && !("token" in value);
const isScreen = (value: unknown): value is Data => isMap(value) && typeof value.key === "string" && isMap(value.images) && isMap(value.provenance);
const isRow = (value: unknown): value is Data => isMap(value) && typeof value.path === "string" && isMap(value.values);

function inline(value: unknown): string {
  if (typeof value === "string") return value.length > LONG_STRING ? `(${value.length} characters, in structuredContent)` : value.replace(/\s*\n\s*/g, " ");
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

/** What must never be separated from a value, wherever it is written: no evidence for it, or a face that is not the brand's. */
function labels(entry: Data): string {
  const unsourced = isMap(entry.evidence) && entry.evidence.status === "unsourced" ? " (unsourced)" : "";
  const substitutes = Array.isArray(entry.substitutes) ? entry.substitutes.filter(isMap).map((s) => ` [${s.family}, ${s.script}: ${s.label}]`).join("") : "";
  return unsourced + substitutes;
}
const sourced = (entry: Data) => `${entry.path}: ${inline(entry.value)}${labels(entry)}`;

function screen(entry: Data, pad: string): string[] {
  const type = isMap(entry.type) ? `${entry.type.name_en}, ${entry.type.name_ko}` : "";
  const provenance = entry.provenance as Data;
  const seen = Array.isArray(entry.tokens_seen) ? entry.tokens_seen.filter(isMap).map((t) => `${t.token} ${t.value}`).join(", ") : "";
  return [
    `${pad}- ${entry.key}: ${entry.title} (${type})${entry.state ? `, ${entry.state}` : ""}`,
    ...Object.entries(entry.images as Data).filter(([, i]) => isMap(i)).map(([device, i]) => `${pad}  ${device}: ${(i as Data).still} (page ${(i as Data).page})`),
    `${pad}  ${provenance.rights}${provenance.masked ? ` ${provenance.masked_note}.` : ""} Take down: ${provenance.takedown}`,
    ...(seen ? [`${pad}  colours seen: ${seen}`] : []),
  ];
}

function render(key: string, value: unknown, depth: number): string[] {
  const pad = "  ".repeat(depth);
  if (value === undefined || LEFT_OUT.has(key)) return [];
  if (isSourced(value)) return [`${pad}${sourced(value)}`];
  if (isScreen(value)) return screen(value, pad);
  if (Array.isArray(value)) {
    if (!value.length) return key ? [`${pad}${key}: none`] : [];
    if (value.every((item) => typeof item !== "object")) return [`${pad}${key}: ${value.map(inline).join(", ")}`];
    if (value.every(isRow)) return [`${pad}${key}:`, ...value.map((row) => `${pad}  ${row.path}: ${Object.entries(row.values as Data).map(([id, v]) => `${id}=${isMap(v) ? inline(v.value) + labels(v) : ""}`).join(" | ")}${(row.absent as string[]).length ? ` | absent in ${(row.absent as string[]).join(", ")}` : ""}`)];
    return [`${pad}${key}:`, ...value.flatMap((item) => {
      if (!isMap(item) || isSourced(item) || isScreen(item)) return render("", item, depth + 1);
      const lines = render("", item, depth + 2);
      return lines.length ? [`${pad}  - ${lines[0].trimStart()}`, ...lines.slice(1)] : [];
    })];
  }
  if (isMap(value)) {
    // A component's type is a value too; its evidence sits beside it as type_evidence.
    const own = (name: string, item: unknown) => (name === "type" && isMap(value.type_evidence) ? `${item}${labels({ evidence: value.type_evidence })}` : item);
    const lines = Object.entries(value).flatMap(([name, item]) => render(name, own(name, item), key ? depth + 1 : depth));
    return key && lines.length ? [`${pad}${key}:`, ...lines] : lines;
  }
  return [`${pad}${key}: ${inline(value)}`];
}

/** The text for a result: its JSON when small, else the short form. */
export function textOf(data: Data): string {
  const json = JSON.stringify(data);
  if (Buffer.byteLength(json, "utf8") <= TEXT_JSON_LIMIT) return json;
  const { markdown, ...rest } = data;
  if (typeof markdown === "string") {
    // Sections that were asked for by name are the answer, so they are never shortened.
    const reference = isMap(data.reference) ? data.reference : {};
    if (!markdown.startsWith("---\n")) return [`${reference.name} (${reference.id}), status: ${reference.status}${reference.trust ? `, ${reference.trust}` : ""}`, markdown, ...render("absent", data.absent, 0)].join("\n");
    const urls = isMap(reference.urls) ? reference.urls : {};
    return [
      `Shortened text: the whole DESIGN.md (${markdown.length} characters) is in structuredContent.markdown and at ${urls.raw}. To read it here, call get_design_md with sections, for example ["Colors", "Components"].`,
      ...render("", rest, 0),
      "sections:",
      ...sectionsOf(markdown).map((s) => `  ${s.title}: ${s.markdown.length} characters`),
    ].join("\n");
  }
  const omitted = Array.isArray(data.omitted_for_size) ? data.omitted_for_size : [];
  if (Array.isArray(data.rows)) delete rest.absent; // each row names its own gaps
  return [
    `Shortened text: every value in this answer is here; ${data.evidence_left_out ? "long prose is" : data.short_form ? "the source id of each sourced value and long prose are" : "the evidence for each (source, method, date) and long prose are"} in structuredContent. Values listed under absent are not in the file: do not invent them.`,
    ...(omitted.length ? [`Not in this answer because of its size: ${omitted.join(", ")}. Ask for it by name in groups.`] : []),
    ...render("", rest, 0),
  ].join("\n");
}
