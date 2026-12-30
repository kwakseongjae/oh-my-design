import { createHmac, randomUUID } from "node:crypto";
import { dayBucket, getRedis } from "@/lib/kv";
import { isOver } from "./event";
import type { Painting } from "./paint.server";

const DAY_MS = 24 * 60 * 60 * 1000;
export const PER_DEVICE = 3;
/** A browser can throw its number away, so an address has a limit too; it is loose because a home, an office or a phone carrier shares one. */
export const PER_ADDRESS = 60;
/** Every try counts, also one that paints nothing. */
export const PER_ADDRESS_TRIES = 120;
/**
 * Held before each call, in millionths of a dollar. A call whose cost is not known stays counted at all of it. What a call costs:
 *   the picture out  1,248 tokens at 30 = 37,440: OpenAI's calculator for medium at 1024 x 1280, and what was measured
 *   the prompt         210 tokens at  5 =  1,050: the longest took about 208
 *   the sample       1,280 tokens at  8 = 10,240: five are 1024 x 1280, five 768 x 1024, 토스's is 819 x 1024
 *   the photo        1,024 tokens at  8 =  8,192: neither side is over 1024
 * together 56,922 at the most. A picture that goes in takes one token for each 32 x 32 patch: that is what the one call whose
 * tokens were written down took (토스, 1,600), and it fits what the other ten looks cost (50,528 to 54,864). OpenAI does not say so
 * for this model, so this is no ceiling. The hold has room for another 5,300 tokens.
 */
export const HOLD = 100_000;
/** This many failures of unknown cost within the seconds, over all visitors, stop new calls for as many seconds. */
export const BREAKER = { failures: 10, seconds: 5 * 60 };
/** How long a key that was turned away keeps the event closed without another call. */
export const KEY_CLOSED_SECONDS = 10 * 60;
/** Longer than a call can take; a hold nobody settled by then stays counted. */
const HOLD_SECONDS = 60 * 60;

// KEYS: day, total, device, address, hold, tries, breaker, key, failures, crowd. ARGV: hold, day limit, total limit, per device, per address, and in plan() the rest.
// A day with money in it but no total means the store lost the total: nothing is bought until someone has looked.
const CHECK = `
local n = {}
for i = 1, 4 do n[i] = tonumber(redis.call('GET', KEYS[i]) or '0') end
local cost, left, wait = tonumber(ARGV[1]), math.max(0, math.min(ARGV[4] - n[3], ARGV[5] - n[4])), 0
local verdict = 'ok'
if redis.call('EXISTS', KEYS[2]) == 0 and redis.call('EXISTS', KEYS[1]) == 1 then verdict = 'lost'
elseif redis.call('EXISTS', KEYS[8]) == 1 then verdict = 'closed'
elseif n[2] + cost > tonumber(ARGV[3]) then verdict = 'event'
elseif n[1] + cost > tonumber(ARGV[2]) then verdict = 'day'
elseif left == 0 then verdict = 'device'
elseif redis.call('EXISTS', KEYS[7]) == 1 then verdict, wait = 'busy', redis.call('TTL', KEYS[7])
elseif redis.call('EXISTS', KEYS[10]) == 1 then verdict, wait = 'crowded', redis.call('TTL', KEYS[10]) end
`;
// Counts one try when ARGV[10] is 1.
const LOOK_SCRIPT = `${CHECK}
if verdict == 'ok' and tonumber(redis.call('GET', KEYS[6]) or '0') >= tonumber(ARGV[9]) then verdict, left = 'device', 0 end
if verdict == 'ok' and ARGV[10] == '1' then redis.call('INCR', KEYS[6]) redis.call('EXPIREAT', KEYS[6], ARGV[6]) end
return { verdict, left, wait }
`;
// The store's client sends a command again when the answer was lost, so both writes do nothing the second time.
const HOLD_SCRIPT = `
if redis.call('EXISTS', KEYS[5]) == 1 then return { 'ok', 0, 0 } end
${CHECK}
if verdict ~= 'ok' then return { verdict, left, wait } end
redis.call('INCRBY', KEYS[1], cost)
redis.call('EXPIREAT', KEYS[1], ARGV[7])
redis.call('INCRBY', KEYS[2], cost)
for i = 3, 4 do redis.call('INCR', KEYS[i]) redis.call('EXPIREAT', KEYS[i], ARGV[6]) end
redis.call('SET', KEYS[5], '1', 'EX', ARGV[8])
return { verdict, left - 1, 0 }
`;
// ARGV: what to add to the money, whether the picture counts for the device and for the address, whether it failed at an unknown cost, whether the key was turned away, for how many seconds the other side is crowded, now. A key that is gone is not made again. Answers 0 when the total was gone, 2 when the hold was: it was settled before, or lost.
const SETTLE_SCRIPT = `
if redis.call('DEL', KEYS[5]) == 0 then return 2 end
local total = redis.call('EXISTS', KEYS[2])
if total == 1 then redis.call('INCRBY', KEYS[2], ARGV[1]) end
if redis.call('EXISTS', KEYS[1]) == 1 then redis.call('INCRBY', KEYS[1], ARGV[1]) end
for i = 3, 4 do
  if ARGV[i - 1] == '0' and redis.call('EXISTS', KEYS[i]) == 1 then redis.call('DECR', KEYS[i]) end
end
if ARGV[4] == '1' then
  redis.call('LPUSH', KEYS[9], ARGV[7])
  redis.call('LTRIM', KEYS[9], 0, ${BREAKER.failures - 1})
  redis.call('EXPIRE', KEYS[9], ${BREAKER.seconds})
  local first = redis.call('LINDEX', KEYS[9], ${BREAKER.failures - 1})
  if first and ARGV[7] - first <= ${BREAKER.seconds} then redis.call('SET', KEYS[7], '1', 'EX', ${BREAKER.seconds}) end
end
if ARGV[5] == '1' then redis.call('SET', KEYS[8], '1', 'EX', ${KEY_CLOSED_SECONDS}) end
if ARGV[6] ~= '0' then
  redis.call('SET', KEYS[10], '1', 'EX', ARGV[6])
  if redis.call('EXISTS', KEYS[6]) == 1 then redis.call('DECR', KEYS[6]) end
end
return total
`;

export type Verdict = "ok" | "event" | "day" | "device" | "lost" | "closed" | "busy" | "crowded" | "over";
const REFUSALS: readonly string[] = ["event", "day", "device", "lost", "closed", "busy", "crowded"] satisfies Verdict[];
/** `left`: pictures this device has left today. `wait`: seconds, when waiting helps. */
export type Room = { verdict: Verdict; left: number; wait: number };
export type Hold = { keys: string[] };
/** `device` is what tells browsers apart: the number the page's first question gave this one. */
export interface Visitor { address: string; device: string }
/** After its last day nothing is asked of the store, so nothing it may have lost counts. */
const OVER: Room = { verdict: "over", left: 0, wait: 0 };

/** A limit nobody can read is a limit of nothing. */
function micros(name: string, usd: number): number {
  const value = Number(process.env[name] ?? usd);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 1e6) : 0;
}

/** The day runs from 09:00 to 09:00 in Seoul, which is the UTC date. */
export const opensAt = (now: Date): Date => new Date((Math.floor(now.getTime() / DAY_MS) + 1) * DAY_MS);

/** Where it counts, and what may be spent a day and in all, in USD. A preview or a developer's machine never touches the event's own keys. */
const PLACES: Record<string, readonly [string, number, number]> = { production: ["", 30, 240], preview: ["preview:", 3, 10], local: ["local:", 3, 10] };

function plan({ address, device }: Visitor, now: Date) {
  const redis = getRedis();
  const secret = process.env.OMD_OPENAI_API_KEY;
  if (!redis || !secret) throw new Error("no counter");
  const day = dayBucket(now), ends = opensAt(now).getTime() / 1000;
  // Keyed with a secret that is not the store's own token: whoever can read the store cannot try addresses against the digest.
  const digest = (...parts: string[]) => createHmac("sha256", secret).update(["newyear", day, ...parts].join("\n")).digest("hex");
  const [place, dayUsd, totalUsd] = PLACES[process.env.VERCEL_ENV ?? ""] ?? PLACES.local, root = `omd:newyear:${place}`;
  return {
    redis,
    keys: [`${root}day:${day}`, `${root}total`, `${root}device:${digest("device", device)}`, `${root}address:${digest("address", address)}`, `${root}hold:${randomUUID()}`, `${root}tries:${digest("tries", address)}`, `${root}breaker`, `${root}key`, `${root}failures`, `${root}crowd`],
    args: [HOLD, micros("NEWYEAR_DAY_USD", dayUsd), micros("NEWYEAR_TOTAL_USD", totalUsd), PER_DEVICE, PER_ADDRESS, ends, ends + DAY_MS / 1000, HOLD_SECONDS, PER_ADDRESS_TRIES],
  };
}

/** Whether one more picture fits, and how many this device has left. Spends nothing; `trying` counts one of the address's tries. Throws when the counter cannot be reached. */
export async function room(visitor: Visitor, now: Date, trying = false): Promise<Room> {
  if (isOver(now)) return OVER;
  const { redis, keys, args } = plan(visitor, now);
  const [verdict, left, wait] = await redis.eval(LOOK_SCRIPT, keys, [...args, trying ? 1 : 0]) as [Verdict, number, number];
  return { verdict, left, wait };
}

/** Holds the money and one of the device's pictures in one step. Throws when the counter cannot be reached: then nothing may be bought. */
export async function hold(visitor: Visitor, now: Date): Promise<Hold | Room> {
  if (isOver(now)) return OVER;
  const { redis, keys, args } = plan(visitor, now);
  const [verdict, left, wait] = await redis.eval(HOLD_SCRIPT, keys, args) as [Verdict, number, number];
  if (verdict === "ok") return { keys };
  if (REFUSALS.includes(verdict)) return { verdict, left, wait };
  throw new Error("no counter");
}

/**
 * The hold becomes what the call cost. Three things are kept apart. Money of unknown amount counts as spent. The address's
 * pictures count whatever cost money. The device's three count its pictures and failures of unknown cost, so that nobody can
 * repeat those freely, but not a photo that was refused: that is what the page tells the visitor. Such a photo is no fault of
 * the other side either, so it does not stop the others. `counted` is null when nobody knows: a picture should have been given back
 * and the store did not answer, or it had no such hold.
 */
export async function settle({ keys }: Hold, result: Painting): Promise<{ counted: boolean | null }> {
  const { ok, usd } = result, code = ok ? "" : result.code, failed = !ok && usd === null && code !== "refused";
  const counted = ok || failed, wait = !ok && result.code === "crowded" ? result.wait : 0;
  const more = usd === null ? 0 : Math.ceil(usd * 1e6) - HOLD;
  const args = [more, counted, ok || usd !== 0, failed, code === "key", wait, Math.floor(Date.now() / 1000)].map(Number);
  // If this fails the hold stays; the visitor still gets the picture.
  const settled = await getRedis()?.eval(SETTLE_SCRIPT, keys, args).catch(() => null) ?? null;
  if (settled !== 1) console.error(`newyear: not_settled ${usd ?? "unknown"}`);
  return { counted: settled === 2 || (settled === null && !counted) ? null : counted };
}
/** Nothing was asked for with it. */
export const giveBack = (held: Hold) => settle(held, { ok: false, code: "refused", usd: 0 });
