/**
 * What has to hold from one visit of a page to the next, whichever run makes it (sweep.mjs), and for whoever uses what was read
 * (look.mjs): a page that refused is left alone until a person has said otherwise, and two runs never work in one folder.
 */
import { appendFileSync, existsSync, linkSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { Refused } from "../../web/scripts/lib/open-browser.mjs";
import { dayOf } from "./day.mjs";

/** A file is there whole or not at all. */
export function writeWhole(file, data) { mkdirSync(dirname(file), { recursive: true }); const part = `${file}.${process.pid}.part`; writeFileSync(part, JSON.stringify(data, null, 1) + "\n"); renameSync(part, file); }
/** One address in one spelling: https://a.example/b/#c is a.example/b, and all of that host is a.example. */
const placeOf = (url) => { const u = new URL(url); return `${u.host}${u.pathname.replace(/(?<=.)\/+$/, "")}${u.search}`; }, hostOf = (url) => new URL(url).hostname;
const REFUSALS = () => /* the tests have one of their own */ process.env.OMD_FILL_REFUSED ?? join(homedir(), ".omd-workers/fill/refused.jsonl");
/**
 * Every refusal, of every folder, is in one file, a line each: { at, why, day }. `at`: the address that was asked and the one that
 * refused, or its host where it was no one address. Lines are only ever added. One goes when a person takes it out.
 */
export function refuse(at, why) { const file = REFUSALS(); mkdirSync(dirname(file), { recursive: true }); appendFileSync(file, `${JSON.stringify({ at: [...new Set(at.map((it) => (it.includes("://") ? placeOf(it) : it)))], why, day: dayOf(Date.now()) })}\n`); }
/** Why one of these addresses is left alone, or null. A line that nobody can read may be about any of them. */
export function refusedAt(...urls) {
  const file = REFUSALS(), places = urls.filter(Boolean).flatMap((url) => [placeOf(url), hostOf(url)]);
  for (const [k, line] of (existsSync(file) ? readFileSync(file, "utf8") : "").split("\n").entries()) if (line.trim()) { let said; try { said = JSON.parse(line); } catch { /* as one that says nothing */ } if (!Array.isArray(said?.at)) return `line ${k + 1} of ${file} cannot be read, and may say that this address refused`; if (said.at.some((at) => places.includes(at))) return `${said.at.join(", ")}: ${said.why} (${said.day}, line ${k + 1} of ${file})`; }
  return null;
}
function heed(...urls) { const why = refusedAt(...urls); if (why) throw Object.assign(new Refused(urls[0], urls[0], "on record"), { at: urls[0], message: `not asked again before a person has taken that line out: ${why}`, why }); }
/**
 * Every tool here that opens or fetches an address of others does it in `go`. It is not asked when a refusal is on record for it, or
 * for `led`, where it led before; `go` is given `heed`, for the address it has led to now. Throws Refused, and puts it on record. An
 * answer that only reads as a refusal is put there by whoever reads it (fetch.mjs, sources.mjs).
 */
export async function asking(url, go, led) {
  heed(url, led);
  try { return await go(heed); } catch (error) { if (error instanceof Refused) refuse([url, error.at ?? error.record.address ?? error.message.split(" ")[0]], error.why ?? error.message); throw error; }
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
