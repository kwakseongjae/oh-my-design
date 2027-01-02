/**
 * What has to hold from one visit of a page to the next, whichever run makes it (sweep.mjs), and for whoever uses what was read
 * (look.mjs): a page that refused is left alone until a person has said otherwise, and two runs never work in one folder.
 */
import { existsSync, linkSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { dayOf } from "./day.mjs";

/** A file is there whole or not at all. */
export function writeWhole(file, data) { mkdirSync(dirname(file), { recursive: true }); const part = `${file}.${process.pid}.part`; writeFileSync(part, JSON.stringify(data, null, 1) + "\n"); renameSync(part, file); }
const placeOf = (url) => { try { const u = new URL(url); u.hash = ""; return u.href; } catch { return String(url); } };
/**
 * The record of a page that refused, under this name or at this address: { refused, why }, or null. Nothing takes such a record away
 * but a person, by taking away the file it names. One that cannot be read may be one: { why }.
 */
export function refusedBefore(home, { id, url }) {
  for (const top of ["sweep", "sweep.old"]) for (const name of existsSync(join(home, top)) ? readdirSync(join(home, top)) : []) for (const kind of ["tried.json", "sweep.json"]) {
    const file = join(home, top, name, kind); if (!existsSync(file)) continue; let d; try { d = JSON.parse(readFileSync(file, "utf8")); } catch { if (name === id) return { why: `${file} cannot be read, and may say that the page refused; a person has to look at it` }; continue; }
    if (d?.refused && (name === id || placeOf(d.asked) === placeOf(url))) return { refused: d.refused, why: `${d.asked} refused${d.read ? ` on ${dayOf(d.read)}` : ""}: ${d.refused}. It is not opened again, and what was read there before is not used, until a person has said so and taken ${file} away` };
  }
  return null;
}

const livesOn = (pid) => { try { process.kill(pid, 0); return true; } catch (error) { return error.code === "EPERM"; } };
/** Does `work` while no other run is in this folder: two of them would clear away what the other has just read. Resolves { busy } when one is, and nothing was done. */
export async function alone(home, work) {
  const lock = join(home, "sweep.lock"), mine = `${lock}.${process.pid}.${Math.random().toString(36).slice(2)}`, taking = `${lock}.taking`, holder = () => { try { return +readFileSync(lock, "utf8") || NaN; } catch { return null; } }, take = (own, as) => { try { linkSync(own, as); return true; } catch (error) { if (error.code === "EEXIST") return false; throw error; } };
  mkdirSync(home, { recursive: true }); writeFileSync(mine, String(process.pid));
  try {
    let held = take(mine, lock);
    /* whoever held it is gone: one alone may put it aside, and looks again before */ if (!held && !livesOn(holder() ?? process.pid) && take(mine, taking)) try { const pid = holder(); if (pid !== null && !livesOn(pid)) rmSync(lock); held = take(mine, lock); } finally { rmSync(taking, { force: true }); }
    if (!held) return { busy: `another sweep is at work in ${home}${holder() ? ` (process ${holder()})` : ""}, so nothing was opened; if there is none, take ${lock} and ${taking} away` };
  } finally { rmSync(mine, { force: true }); }
  try { return await work(); } finally { rmSync(lock, { force: true }); }
}
