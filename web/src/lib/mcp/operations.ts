import { createHmac } from "node:crypto";
import { dayBucket, getRedis } from "@/lib/kv";
import { survivingReferenceId } from "@/lib/merged-references";
import { knownReference } from "./catalog";
import type { ToolName } from "./contracts";

type Redis = NonNullable<ReturnType<typeof getRedis>>;
type Counter = Pick<Redis, "hincrby" | "expire">;
export const COUNTER_TTL_SECONDS = 400 * 24 * 60 * 60;
const WINDOW_SECONDS = 60;
// Per address. Claude and Grok Bot call from a few shared cloud addresses, and with no sign-in their users cannot be
// told apart; one real task took about ten requests (docs/agent-doors/E2E.md), so 60 was about six people at once.
export const MAX_REQUESTS = 600;
/** Pictures (get_screen_context, image) are counted a second time, on their own: each is a read from the image store. */
export const MAX_PICTURES = 60;
/**
 * The same address over one UTC day (owner, 2026-12-29). A task takes about ten calls, so this is about a hundred tasks.
 * Pictures need no day of their own: each one is a call too. People behind one shared address share this as well.
 */
export const MAX_REQUESTS_DAY = 1_000;

// Both counts and their expiry are atomic, so an interrupted request cannot leave a permanent key, and cost one command.
const RATE_SCRIPT = `
local n = redis.call('INCRBY', KEYS[1], ARGV[2])
if n == tonumber(ARGV[2]) then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
local d = redis.call('INCRBY', KEYS[2], ARGV[2])
if d == tonumber(ARGV[2]) then redis.call('EXPIRE', KEYS[2], ARGV[3]) end
return { n, redis.call('TTL', KEYS[1]), d }
`;
const DAY_SECONDS = 24 * 60 * 60;
/** The digest changes with the UTC date, so a day's count ends at midnight whatever its key's own expiry says. */
const untilMidnight = () => DAY_SECONDS - (Math.floor(Date.now() / 1000) % DAY_SECONDS);

/** `calls`: how many to count, one unless a batch brought more. Only an expiring keyed digest reaches Redis, never the IP address itself. */
export async function mcpRateLimit(ip: string, calls = 1, kind: "calls" | "pictures" = "calls", redis: Pick<Redis, "eval"> | null = getRedis()): Promise<{ ok: boolean; retryAfterSec: number; day?: true }> {
  if (!redis) return { ok: true, retryAfterSec: 0 };
  try {
    const secret = process.env.OMD_KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!secret) return { ok: true, retryAfterSec: 0 };
    const digest = createHmac("sha256", secret).update(`${dayBucket()}:${ip}`).digest("hex");
    const pictures = kind === "pictures", key = `omd:mcp:v2:rate:${pictures ? "pictures:" : ""}`;
    const [count, ttl, today] = await redis.eval(RATE_SCRIPT, [key + digest, `${key}day:${digest}`], [WINDOW_SECONDS, calls, DAY_SECONDS]) as [number, number, number];
    if (!pictures && today > MAX_REQUESTS_DAY) return { ok: false, retryAfterSec: untilMidnight(), day: true };
    const ok = count <= (pictures ? MAX_PICTURES : MAX_REQUESTS);
    return { ok, retryAfterSec: ok ? 0 : Math.max(1, ttl) };
  } catch {
    return { ok: true, retryAfterSec: 0 }; // Availability does not depend on Redis.
  }
}

export async function countToolCall(tool: ToolName, references: readonly string[], redis: Counter | null = getRedis()): Promise<void> {
  if (!redis) return;
  const toolsKey = `omd:mcp:v2:tools:${dayBucket()}`;
  const refsKey = `omd:mcp:v2:references:${dayBucket()}`;
  try {
    const calls: Promise<unknown>[] = [redis.hincrby(toolsKey, tool, 1), redis.expire(toolsKey, COUNTER_TTL_SECONDS)];
    // Unknown ids can contain free text. Only public catalog ids are ever counted.
    const ids = [...new Set(references.map(survivingReferenceId).filter(knownReference))];
    if (ids.length) calls.push(...ids.map((id) => redis.hincrby(refsKey, id, 1)), redis.expire(refsKey, COUNTER_TTL_SECONDS));
    await Promise.all(calls);
  } catch {
    // Aggregate counters are best-effort.
  }
}

/** Preserve Phase 0's demand signal for browser/old-config GETs, without UA data. */
export async function countNonMcpGet(redis: Counter | null = getRedis()): Promise<void> {
  if (!redis) return;
  const key = `omd:mcp:v2:non-mcp-get:${dayBucket()}`;
  try {
    await Promise.all([redis.hincrby(key, "get", 1), redis.expire(key, COUNTER_TTL_SECONDS)]);
  } catch {
    // Counting never changes the HTTP response.
  }
}

/** Ours, and the web apps whose own pages may call the server from a browser. Any other origin is still a 403. */
export const ALLOWED_ORIGINS: ReadonlySet<string> = new Set([
  "https://oh-my-design.kr", "https://claude.ai", "https://claude.com",
  "https://chatgpt.com", "https://muse.ai", "https://grok.com", "https://gemini.google.com",
]);
export function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin === null || ALLOWED_ORIGINS.has(origin);
}

export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "anon";
}
