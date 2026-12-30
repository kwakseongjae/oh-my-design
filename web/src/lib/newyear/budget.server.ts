import { createHmac, randomUUID } from "node:crypto";
import { dayBucket, getRedis } from "@/lib/kv";

const DAY_MS = 24 * 60 * 60 * 1000;
export const PER_DEVICE = 3;
/** Browsers can lie about their name, so an address has a limit too; it is loose because a home, an office or a phone carrier shares one. */
export const PER_ADDRESS = 30;
/** Every try counts, also one that paints nothing. */
export const PER_ADDRESS_TRIES = 60;
/** Held before each call, in millionths of a dollar. No largest cost can be proven: the endpoint takes no cap on output. The dearest of the eleven measured calls was 0.078 USD. */
export const HOLD = 300_000;
/** Longer than a call can take; a hold nobody settled by then stays counted. */
const HOLD_SECONDS = 60 * 60;

// KEYS: day, total, device, address, hold, tries. ARGV: hold, day limit, total limit, per device, per address, and in plan() the rest.
// A day with money in it but no total means the store lost the total: nothing is bought until someone has looked.
const CHECK = `
local n = {}
for i = 1, 4 do n[i] = tonumber(redis.call('GET', KEYS[i]) or '0') end
local cost, left = tonumber(ARGV[1]), math.max(0, math.min(ARGV[4] - n[3], ARGV[5] - n[4]))
local verdict = 'ok'
if redis.call('EXISTS', KEYS[2]) == 0 and redis.call('EXISTS', KEYS[1]) == 1 then verdict = 'lost'
elseif n[2] + cost > tonumber(ARGV[3]) then verdict = 'event'
elseif n[1] + cost > tonumber(ARGV[2]) then verdict = 'day'
elseif left == 0 then verdict = 'device' end
`;
// Counts one try when ARGV[10] is 1.
const LOOK_SCRIPT = `${CHECK}
if verdict == 'ok' and tonumber(redis.call('GET', KEYS[6]) or '0') >= tonumber(ARGV[9]) then verdict, left = 'device', 0 end
if verdict == 'ok' and ARGV[10] == '1' then redis.call('INCR', KEYS[6]) redis.call('EXPIREAT', KEYS[6], ARGV[6]) end
return { verdict, left }
`;
// The store's client sends a command again when the answer was lost, so both writes do nothing the second time.
const HOLD_SCRIPT = `
if redis.call('EXISTS', KEYS[5]) == 1 then return { 'ok', 0 } end
${CHECK}
if verdict ~= 'ok' then return { verdict, left } end
redis.call('INCRBY', KEYS[1], cost)
redis.call('EXPIREAT', KEYS[1], ARGV[7])
redis.call('INCRBY', KEYS[2], cost)
for i = 3, 4 do redis.call('INCR', KEYS[i]) redis.call('EXPIREAT', KEYS[i], ARGV[6]) end
redis.call('SET', KEYS[5], '1', 'EX', ARGV[8])
return { verdict, left - 1 }
`;
// ARGV: what to add to the money, and whether the picture counts. A key that is gone is not made again. Answers 0 when the total was gone.
const SETTLE_SCRIPT = `
if redis.call('DEL', KEYS[5]) == 0 then return 1 end
local total = redis.call('EXISTS', KEYS[2])
if total == 1 then redis.call('INCRBY', KEYS[2], ARGV[1]) end
if redis.call('EXISTS', KEYS[1]) == 1 then redis.call('INCRBY', KEYS[1], ARGV[1]) end
if ARGV[2] == '0' then
  for i = 3, 4 do if redis.call('EXISTS', KEYS[i]) == 1 then redis.call('DECR', KEYS[i]) end end
end
return total
`;

export type Verdict = "ok" | "event" | "day" | "device" | "lost";
export type Hold = { keys: string[] };

/** A limit nobody can read is a limit of nothing. */
function micros(name: string, usd: number): number {
  const value = Number(process.env[name] ?? usd);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 1e6) : 0;
}

/** The day runs from 09:00 to 09:00 in Seoul, which is the UTC date. */
export const opensAt = (now: Date): Date => new Date((Math.floor(now.getTime() / DAY_MS) + 1) * DAY_MS);

/** Where it counts, and what may be spent a day and in all, in USD. A preview or a developer's machine never touches the event's own keys. */
const PLACES: Record<string, readonly [string, number, number]> = { production: ["", 30, 240], preview: ["preview:", 3, 10], local: ["local:", 3, 10] };

function plan(ip: string, browser: string, now: Date) {
  const redis = getRedis();
  const secret = process.env.OPENROUTER_API_KEY;
  if (!redis || !secret) throw new Error("no counter");
  const day = dayBucket(now), ends = opensAt(now).getTime() / 1000;
  // Keyed with a secret that is not the store's own token: whoever can read the store cannot try addresses against the digest.
  const digest = (...parts: string[]) => createHmac("sha256", secret).update(["newyear", day, ...parts].join("\n")).digest("hex");
  const [place, dayUsd, totalUsd] = PLACES[process.env.VERCEL_ENV ?? ""] ?? PLACES.local, root = `omd:newyear:${place}`;
  return {
    redis,
    keys: [`${root}day:${day}`, `${root}total`, `${root}device:${digest("device", ip, browser)}`, `${root}address:${digest("address", ip)}`, `${root}hold:${randomUUID()}`, `${root}tries:${digest("tries", ip)}`],
    args: [HOLD, micros("NEWYEAR_DAY_USD", dayUsd), micros("NEWYEAR_TOTAL_USD", totalUsd), PER_DEVICE, PER_ADDRESS, ends, ends + DAY_MS / 1000, HOLD_SECONDS, PER_ADDRESS_TRIES],
  };
}

/** Whether one more picture fits, and how many this device has left. Spends nothing; `trying` counts one of the address's tries. Throws when the counter cannot be reached. */
export async function room(ip: string, browser: string, now: Date, trying = false): Promise<{ verdict: Verdict; left: number }> {
  const { redis, keys, args } = plan(ip, browser, now);
  const [verdict, left] = await redis.eval(LOOK_SCRIPT, keys, [...args, trying ? 1 : 0]) as [Verdict, number];
  return { verdict, left };
}

/** Holds the money and one of the device's pictures in one step. Throws when the counter cannot be reached: then nothing may be bought. */
export async function hold(ip: string, browser: string, now: Date): Promise<Hold | Exclude<Verdict, "ok">> {
  const { redis, keys, args } = plan(ip, browser, now);
  const [verdict] = await redis.eval(HOLD_SCRIPT, keys, args) as [Verdict, number];
  if (verdict === "ok") return { keys };
  if (verdict === "event" || verdict === "day" || verdict === "device" || verdict === "lost") return verdict;
  throw new Error("no counter");
}

/** `usd`: what the call cost, or null when that is not known and the hold stays. `counts`: whether it was one of the device's pictures. */
export async function settle({ keys }: Hold, usd: number | null, counts: boolean): Promise<void> {
  const change = usd === null ? 0 : Math.ceil(usd * 1e6) - HOLD;
  // If this fails the hold stays; the visitor still gets the picture.
  const settled = await getRedis()?.eval(SETTLE_SCRIPT, keys, [change, counts ? 1 : 0]).catch(() => 0);
  if (settled !== 1) console.error(`newyear: not_settled ${usd ?? "unknown"}`);
}
