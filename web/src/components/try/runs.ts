/**
 * What was sent to an AI, word for word, and what answered on which day. The picture beside a sentence (public/try) is what
 * came back; a sentence is never edited without a new run. The earlier bungeoppang, phone and deck runs stay archived here
 * for /ko/try/print and later pages.
 */
import type { AgentId } from "@/data/agent-marks";
import data from "@/data/try-runs.json";

export type ModelName = "Claude" | "GPT";
export interface Run { id: string; sentence: string; marks?: readonly string[]; by: ModelName; on: string }
/** One shop prompt with the parts to swap (`marks`) and the colour its picture stands on (`ground`). */
export interface Shop extends Run { name: string; kind: string; ground: string; marks: readonly string[] }
export interface ArchivedRun { id: string; sentence: string; agent: AgentId; on: string }
export interface ArchivedShop extends ArchivedRun { name: string; ground: string }
export interface MarkedPart { text: string; mark?: true }
export interface ShopLines { paragraphs: readonly (readonly (readonly MarkedPart[])[])[]; common: string }

export const SHOPS = data.shops as readonly Shop[];
export const OTHERS = data.others as readonly Run[];
const ARCHIVED = [...(data.bungeoppang as readonly ArchivedShop[]), ...(data.archive as readonly ArchivedRun[])];

/** Lines shared by every shop prompt, shown together in grey at the bottom of the card. */
const COMMON_LINES = new Set(
  SHOPS[0].sentence.split("\n").filter((line) => line && SHOPS.every((s) => s.sentence.split("\n").includes(line))),
);

export function runOf(id: string): Run | ArchivedRun {
  const run = [...SHOPS, ...OTHERS, ...ARCHIVED].find((r) => r.id === id);
  if (!run) throw new Error(`no run called ${id}`);
  return run;
}

/** Splits a shop sentence into marked paragraphs and its shared tail, preserving every word. */
export function shopLines(shop: Shop): ShopLines {
  const body: string[] = [];
  const common: string[] = [];
  for (const block of shop.sentence.split("\n\n")) {
    const kept: string[] = [];
    for (const line of block.split("\n")) (COMMON_LINES.has(line) ? common : kept).push(line);
    if (kept.length) body.push(kept.join("\n"));
  }
  let mi = 0;
  const paragraphs = body.map((para) =>
    para.split("\n").map((line) => {
      const parts: MarkedPart[] = [];
      let at = 0;
      while (mi < shop.marks.length) {
        const hit = line.indexOf(shop.marks[mi], at);
        if (hit === -1) break;
        if (hit > at) parts.push({ text: line.slice(at, hit) });
        parts.push({ text: shop.marks[mi], mark: true });
        at = hit + shop.marks[mi].length;
        mi++;
      }
      if (at < line.length) parts.push({ text: line.slice(at) });
      return parts;
    }),
  );
  if (mi !== shop.marks.length) throw new Error(`unmatched mark in ${shop.id}: ${shop.marks[mi]}`);
  return { paragraphs, common: common.join(" ") };
}

/** First 92 characters of the first two paragraphs, for compact cards whose full text sits behind the copy button. */
export const previewOf = (sentence: string) => `${sentence.split("\n\n").slice(0, 2).join(" ").slice(0, 92)} …`;

/** The first screen of a result, 390 by 844 at twice the size, and a small one for the row of names. */
export const pictureOf = (id: string, small = false) => `/try/${id}${small ? "-small" : ""}.webp`;
