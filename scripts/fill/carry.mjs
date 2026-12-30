#!/usr/bin/env node
/**
 * The same screens read again: carry a reading over by what its pointers stood for, without asking anyone again.
 *
 *   node scripts/fill/carry.mjs <folder>      reads read/look.json (the old one), makes a new look, rewrites reading.json
 *
 * A colour is found again by its value, a step by size, weight, line and face, a part by its screen, kind and size. What is
 * not found is said and marked in the reading, so that nothing can be written from it: it is gone or it has changed, and that is for a person to see.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { screensOf } from "./look.mjs";

const home = resolve(process.argv[2]), json = (f) => JSON.parse(readFileSync(join(home, f), "utf8")), old = json("read/look.json"), was = json("read/parts-were.json"), reading = json("reading.json"), lost = [];
copyFileSync(join(home, "reading.json"), join(home, "reading.before.json"));
execFileSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), "look.mjs"), home], { stdio: "inherit" });
const now = json("read/look.json"), { screens } = screensOf(home);
for (const c of reading.colors) { if (c.at.includes(":")) continue; const o = old.colours.find((x) => x.at === c.at), n = now.colours.find((x) => x.value === o?.value); if (n) c.at = n.at; else if (o) c.at = `${o.on[0]}:${o.value}`; else lost.push(c.at); }
for (const t of reading.type) { if (typeof t.at !== "string" || t.at.includes(":")) continue; // what points into a published file does not move
  const o = old.steps.find((x) => x.at === t.at), same = (x) => x.size === o.size && x.weight === o.weight && x.line === o.line && x.family === o.family, n = o && now.steps.find(same); if (n) t.at = n.at; else if (o) t.at = `${o.on[0]}:${o.size}/${o.weight}/${o.line}`; else lost.push(t.at); }
for (const p of reading.parts) { const at = p.at.includes("/") ? p.at : old.parts.find((x) => x.p === p.at)?.at, [screen, id] = (at ?? "/").split("/"), o = was[screen]?.[id]; if (!o) { lost.push(`${p.name} ${p.at}`); continue; } const fits = screens.find((s) => s.id === screen).d.parts.filter((x) => x.kind === o.kind && Math.abs(x.w - o.w) < 6 && Math.abs(x.h - o.h) < Math.max(6, o.h * 0.2) && (x.tree.fill ?? "") === (o.fill ?? "") && (x.tree.line ?? "") === (o.line ?? "")).sort((a, b) => Math.abs(a.h - o.h) + Math.abs(a.y - o.y) / 1e4 - Math.abs(b.h - o.h) - Math.abs(b.y - o.y) / 1e4); if (fits.length) p.at = `${screen}/${fits[0].id}`; else p.at = `lost: ${p.at}`, lost.push(`${p.name} (${o.kind} ${o.w} × ${o.h} on ${screen})`); }
writeFileSync(join(home, "reading.json"), JSON.stringify(reading, null, 1) + "\n");
console.log(lost.length ? `not found again: ${lost.join("; ")}` : "everything found again"); process.exit(lost.length ? 1 : 0);
