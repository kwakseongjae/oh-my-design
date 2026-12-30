#!/usr/bin/env node
/**
 * The same screens read again: carry a reading over by what its pointers stood for, without asking anyone again.
 *
 *   node scripts/fill/carry.mjs <folder>      reads read/look.json (the old one), makes a new look, rewrites reading.json
 *
 * A colour is found again by its value, a step by size, weight, line and face, a part by its screen, kind, size and dress. Every
 * pointer goes through one map from the old places to the new ones, whoever holds it. What is not found, or could be either of
 * two, is said and marked "lost" in the reading, and compile refuses it: that is for a person to see.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { partWas, screensOf } from "./look.mjs";
import { OFFICIAL } from "./published.mjs";

/** old, now: look.json before and after; was: parts-were.json of the old one; screens: the sweeps as they are now. */
export function carryOver({ reading, old, was, now, screens }) {
  const lost = [], known = new Map(), gone = (at, what) => { lost.push(what); return `lost: ${at}`; };
  /** The new place of a part, or null; what points into a published file does not move. */
  const partOf = (at) => {
    if (known.has(at)) return known.get(at); const place = at.includes("/") ? at : old.parts.find((x) => x.p === at)?.at, [screen, id] = (place ?? "/").split("/"), o = was[screen]?.[id]; let found = null;
    if (o) {
      const far = (x) => [Math.abs(x.w - o.w) + Math.abs(x.h - o.h), Math.abs(x.y - o.y)], fits = (screens.find((s) => s.id === screen)?.d.parts ?? []).map((x) => ({ id: x.id, ...partWas(x) })).filter((x) => x.kind === o.kind && Math.abs(x.w - o.w) < 6 && Math.abs(x.h - o.h) < Math.max(6, o.h * 0.2) && (x.fill ?? "") === (o.fill ?? "") && (x.line ?? "") === (o.line ?? "") && ["open", "marks"].every((k) => o[k] === undefined || o[k] === x[k])).sort((a, b) => far(a)[0] - far(b)[0] || far(a)[1] - far(b)[1]), [one, two] = fits;
      // Two of one size: the nearer one only when it hardly moved and the other is well away.
      if (one && (!two || far(two)[0] - far(one)[0] > 2 || (far(one)[1] <= 8 && far(two)[1] > 40))) found = `${screen}/${one.id}`;
    }
    known.set(at, found); return found;
  };
  const part = (x, what) => { if (OFFICIAL.test(x.at)) return; const to = partOf(x.at); x.at = to ?? gone(x.at, `${what} ${x.name} (${x.at})`); };
  for (const c of reading.colors ?? []) { if (c.at.includes(":")) continue; const o = old.colours.find((x) => x.at === c.at), n = o && now.colours.find((x) => x.value === o.value); c.at = n ? n.at : o ? `${o.on[0]}:${o.value}` : gone(c.at, `colour ${c.name} (${c.at})`); }
  for (const t of reading.type ?? []) { if (typeof t.at !== "string" || t.at.includes(":")) continue; const o = old.steps.find((x) => x.at === t.at), n = o && now.steps.find((x) => ["size", "weight", "line", "family", "track"].every((k) => x[k] === o[k])); t.at = n ? n.at : o ? `${o.on[0]}:${o.size}/${o.weight}/${o.line}` : gone(t.at, `step ${t.name} (${t.at})`); }
  for (const p of reading.parts ?? []) part(p, "part"); for (const r of reading.rounded ?? []) part(r, "corner");
  return { reading, lost };
}

if (process.argv[1]?.endsWith("fill/carry.mjs")) {
  const home = resolve(process.argv[2]), json = (f) => JSON.parse(readFileSync(join(home, f), "utf8")), old = json("read/look.json"), was = json("read/parts-were.json"), reading = json("reading.json");
  copyFileSync(join(home, "reading.json"), join(home, "reading.before.json"));
  execFileSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), "look.mjs"), home], { stdio: "inherit" });
  const { lost } = carryOver({ reading, old, was, now: json("read/look.json"), screens: screensOf(home).screens }); writeFileSync(join(home, "reading.json"), JSON.stringify(reading, null, 1) + "\n");
  console.log(lost.length ? `not found again, or not for certain: ${lost.join("; ")}` : "everything found again"); process.exit(lost.length ? 1 : 0);
}
