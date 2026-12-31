import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { BrandNotes } from "./notes";
import type { PartWords } from "./record";

const DIR = join(process.cwd(), "src", "data", "brand-notes");

/** The notes on one brand, or null: then its page has no such section. Read when the page is built. */
export function brandNotes(id: string): BrandNotes | null {
  const file = join(DIR, `${id}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as BrandNotes) : null;
}

export const notedIds = (): string[] => readdirSync(DIR).filter((name) => name.endsWith(".json")).map((name) => name.slice(0, -5));

/** The Korean words of a filled reference, or null for one that has not been filled yet. */
export function partWords(id: string): PartWords | null {
  const file = join(process.cwd(), "src", "data", "brand-parts", `${id}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as PartWords) : null;
}
