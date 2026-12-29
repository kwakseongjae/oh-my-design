#!/usr/bin/env node
/**
 * The two files every session reads first stay small, or the commit stops. The rule was prose until 2026-12-28 and the
 * state file had grown to 174 KB, so what a session was told to read did not fit in what it could read.
 * Over the limit: move finished parts to docs/archive/state/ word for word, never delete them.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const LIMITS = { "docs/CURRENT_STATE.md": 5500, "docs/JOURNAL.md": 40000 };
export const over = (root, limits = LIMITS) => Object.entries(limits).flatMap(([f, max]) => { const p = path.join(root, f); const size = fs.existsSync(p) ? fs.statSync(p).size : 0; return size > max ? [f + ": " + size + " B, limit " + max + " B"] : []; });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bad = over(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
  if (bad.length) { console.error("[session-docs] too long; move finished parts to docs/archive/state/ word for word:\n  " + bad.join("\n  ")); process.exit(1); }
}
