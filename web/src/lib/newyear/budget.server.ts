import { createHmac, randomUUID } from "node:crypto";
import { dayBucket, getRedis } from "@/lib/kv";

const DAY_MS = 24 * 60 * 60 * 1000;
export const PER_DEVICE = 3;
/** Browsers can lie about their name, so an address has a limit too; it is loose because a home, an office or a phone carrier shares one. */
export const PER_ADDRESS = 30;
/** Held before each call, in millionths of a dollar. The dearest of the eleven measured calls was 0.078 USD. */
export const HOLD = 120_000;
/** Longer than a call can take; a hold nobody settled by then stays counted. */
const HOLD_SECONDS = 60 * 60;

// KEYS: day, total, device, address, hold. ARGV: hold, day limit, total limit, per device, per address.
const CHECK = `
local n = {}
for i = 1, 4 do n[i] = tonumber(redis.call('GET', KEYS[i]) or '0') end
local cost, left = tonumber(ARGV[1]), math.max(0, math.min(ARGV[4] - n[3], ARGV[5] - n[4]))
local verdict = 'ok'
if n[2] + cost > tonumber(ARGV[3]) then verdict = 'event'
elseif n[1] + cost > tonumber(ARGV[2]) then verdict = 'day'
elseif left == 0 then verdict = 'device' end
`;
const LOOK_SCRIPT = `${CHECK} return { verdict, left }`;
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
// ARGV: what to add to the money, and whether the picture counts. A key that has expired is not made again.
const SETTLE_SCRIPT = `
if redis.call('DEL', KEYS[5]) == 0 then return 0 end
redis.call('INCRBY', KEYS[2], ARGV[1])
if redis.call('EXISTS', KEYS[1]) == 1 then redis.call('INCRBY', KEYS[1], ARGV[1]) end
if ARGV[2] == '0' then
  for i = 3, 4 do if redis.call('EXISTS', KEYS[i]) == 1 then redis.call('DECR', KEYS[i]) end end
end
return 1
`;

export type Verdict = "ok" | "event" | "day" | "device";
export type Hold = { keys: string[] };

/** A limit nobody can read is a limit of nothing. */
function micros(name: string, usd: number): number {
  const value = Number(process.env[name] ?? usd);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 1e6) : 0;
}

/** The day runs from 09:00 to 09:00 in Seoul, which is the UTC date. */
export const opensAt = (now = new Date()): Date => new Date((Math.floor(now.getTime() / DAY_MS) + 1) * DAY_MS);

function plan(ip: string, browser: string) {
  const redis = getRedis();
  const secret = process.env.OPENROUTER_API_KEY;
  if (!redis || !secret) throw new Error("no counter");
  const now = new Date(), day = dayBucket(now), ends = opensAt(now).getTime() / 1000;
  // Keyed with a secret that is not the store's own token: whoever can read the store cannot try addresses against the digest.
  const digest = (...parts: string[]) => createHmac("sha256", secret).update(["newyear", day, ...parts].join("\n")).digest("hex");
  // A run on a developer's machine never counts in the event's own keys.
  const root = process.env.VERCEL ? "omd:newyear:" : "omd:newyear:local:";
  return {
    redis,
    keys: [`${root}day:${day}`, `${root}total`, `${root}device:${digest("device", ip, browser)}`, `${root}address:${digest("address", ip)}`, `${root}hold:${randomUUID()}`],
    args: [HOLD, micros("NEWYEAR_DAY_USD", 30), micros("NEWYEAR_TOTAL_USD", 240), PER_DEVICE, PER_ADDRESS, ends, ends + DAY_MS / 1000, HOLD_SECONDS],
  };
}

/** Whether one more picture fits, and how many this device has left. Spends nothing. Throws when the counter cannot be reached. */
export async function room(ip: string, browser: string): Promise<{ verdict: Verdict; left: number }> {
  const { redis, keys, args } = plan(ip, browser);
  const [verdict, left] = await redis.eval(LOOK_SCRIPT, keys, args) as [Verdict, number];
  return { verdict, left };
}

/** Holds the money and one of the device's pictures in one step. Throws when the counter cannot be reached: then nothing may be bought. */
export async function hold(ip: string, browser: string): Promise<Hold | Exclude<Verdict, "ok">> {
  const { redis, keys, args } = plan(ip, browser);
  const [verdict] = await redis.eval(HOLD_SCRIPT, keys, args) as [Verdict, number];
  if (verdict === "ok") return { keys };
  if (verdict === "event" || verdict === "day" || verdict === "device") return verdict;
  throw new Error("no counter");
}

/** `usd`: what the call cost, or null when that is not known and the hold stays. A picture that was not painted is not counted for the device. */
export async function settle({ keys }: Hold, usd: number | null, painted: boolean): Promise<void> {
  const change = usd === null ? 0 : Math.ceil(usd * 1e6) - HOLD;
  // If this fails the hold stays, which is the safe side; the visitor still gets the picture.
  await getRedis()?.eval(SETTLE_SCRIPT, keys, [change, painted ? 1 : 0]).catch(() => undefined);
}
