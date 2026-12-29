import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { BrandNotes } from "./notes";

const DIR = join(process.cwd(), "src", "data", "brand-notes");

/** The notes on one brand, or null: then its page has no such section. Read when the page is built. */
export function brandNotes(id: string): BrandNotes | null {
  const file = join(DIR, `${id}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as BrandNotes) : null;
}

export const notedIds = (): string[] => readdirSync(DIR).filter((name) => name.endsWith(".json")).map((name) => name.slice(0, -5));
