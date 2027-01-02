/**
 * What was sent to an AI, word for word, and what answered on which day. The picture beside a sentence (public/try) is what
 * came back; a sentence is never edited without a new run. The earlier bungeoppang, phone and deck runs stay archived here
 * for /ko/try/print and later pages.
 */
import type { AgentId } from "@/data/agent-marks";
import data from "@/data/try-runs.json";

export type ModelName = "Claude" | "GPT";
/** A sentence, the parts of it to swap (`marks`), and who answered when. */
export interface Request { sentence: string; marks: readonly string[]; by: ModelName; on: string }
export interface Run extends Request { id: string }
/** Two requests: one for a photo, then one for the page with that photo attached. `ground` is the colour both pictures stand
 *  on; `tile` is how far down the small picture starts where its top says nothing. */
export interface Shop {
  id: string;
  name: string;
  kind: string;
  ground: string;
  tile?: string;
  photo: Request & { size: readonly [width: number, height: number] };
  page: Request;
}
export interface ArchivedRun { id: string; sentence: string; agent: AgentId; on: string }
export interface ArchivedShop extends ArchivedRun { name: string; ground: string }
export interface MarkedPart { text: string; mark?: true }
export interface Lines { paragraphs: readonly (readonly (readonly MarkedPart[])[])[]; rest: string }

export const SHOPS = data.shops as unknown as readonly Shop[];
export const OTHERS = data.others as readonly Run[];
const ARCHIVED = [...(data.bungeoppang as readonly ArchivedShop[]), ...(data.archive as readonly ArchivedRun[])];

export function runOf(id: string): Run | ArchivedRun {
  const run = [...OTHERS, ...ARCHIVED].find((r) => r.id === id);
  if (!run) throw new Error(`no run called ${id}`);
  return run;
}

/** The paragraphs with their marks, up to the last that has one. What follows has nothing to swap and is shown in grey. */
export function linesOf({ sentence, marks }: Request): Lines {
  const blocks = sentence.split("\n\n");
  let next = 0, last = -1;
  const paragraphs = blocks.map((block, b) =>
    block.split("\n").map((line) => {
      const parts: MarkedPart[] = [];
      let at = 0;
      for (let hit; next < marks.length && (hit = line.indexOf(marks[next], at)) !== -1; next++) {
        if (hit > at) parts.push({ text: line.slice(at, hit) });
        parts.push({ text: marks[next], mark: true });
        at = hit + marks[next].length;
        last = b;
      }
      if (at < line.length) parts.push({ text: line.slice(at) });
      return parts;
    }),
  );
  if (next !== marks.length) throw new Error(`unmatched mark: ${marks[next]}`);
  return { paragraphs: paragraphs.slice(0, last + 1), rest: blocks.slice(last + 1).join("\n").replaceAll("\n", " ") };
}

/** First 92 characters of the first two paragraphs, for compact cards whose full text sits behind the copy button. */
export const previewOf = (sentence: string) => `${sentence.split("\n\n").slice(0, 2).join(" ").slice(0, 92)} …`;

/** The first screen of a result, 390 by 844 at twice the size; a small one for the row of names; the photo it was made from. */
export const pictureOf = (id: string, of: "" | "-small" | "-photo" = "") => `/try/${id}${of}.webp`;
