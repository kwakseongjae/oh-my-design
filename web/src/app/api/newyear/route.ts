import { randomUUID } from "node:crypto";
import { checkBotId } from "botid/server";
import { clientIp } from "@/lib/client-ip";
import { BOT_CHECK } from "@/lib/newyear/bot";
import { giveBack, hold, opensAt, room, settle, type Room, type Visitor } from "@/lib/newyear/budget.server";
import { isOver } from "@/lib/newyear/event";
import { isPaintedLook } from "@/lib/newyear/looks";
import { isOpen } from "@/lib/newyear/open.server";
import { MAX_BYTES, paint, preparePhoto, sampleOf } from "@/lib/newyear/paint.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const NO_STORE = { "cache-control": "no-store" };

/** The random number that tells this browser from another of the same make behind the same address. */
const NUMBER = "ny";
const numberOf = (request: Request) => request.headers.get("cookie")?.match(/(?:^|; ?)ny=([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:;|$)/)?.[1];
/** Only this route ever gets it back, no script can read it, and it is gone when the day ends. */
const giveNumber = (number: string, now: Date) => `${NUMBER}=${number}; Path=/api/newyear; Expires=${opensAt(now).toUTCString()}; HttpOnly; Secure; SameSite=Strict`;
/** A browser without a number is told by its address and its name. */
function visitorOf(request: Request, number = numberOf(request)): Visitor {
  const address = clientIp(request);
  return { address, device: number ? `number ${number}` : `name ${address} ${request.headers.get("user-agent") ?? ""}` };
}

function answer(status: number, code: string, more: object = {}, headers: HeadersInit = {}): Response {
  return Response.json({ code, ...more }, { status, headers: { ...NO_STORE, ...headers } });
}
const closed = () => answer(404, "closed"), over = () => answer(404, "over");
/** Turned away before anything was held: none of the day's three is gone. */
const UNCOUNTED = { counted: false };

const inSeconds = (seconds: number) => ({ "retry-after": String(Math.max(1, seconds)) });

/** `now` is the moment the verdict was asked for: a second later it may be another day. */
function refuse({ verdict, wait }: Room, now: Date): Response {
  if (verdict === "lost") {
    console.error("newyear: total_lost");
    return closed();
  }
  if (verdict === "closed") return closed();
  if (verdict === "over") return over();
  if (verdict === "busy" || verdict === "crowded") return answer(503, verdict, UNCOUNTED, inSeconds(wait));
  if (verdict === "event") return answer(410, "event_full");
  const opens = opensAt(now);
  return answer(429, `${verdict}_full`, { opensAt: opens.toISOString() }, inSeconds(Math.ceil((opens.getTime() - now.getTime()) / 1000)));
}

/** Another site must not spend the event's money through its visitors. A browser sends both headers by itself; a program can leave them out and is stopped by the counts. */
function fromElsewhere(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site"), origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? new URL(request.url).host;
  // Vercel serves everything over https; a developer's machine does not.
  const ours = origin === null || origin === `https://${host}` || (!process.env.VERCEL && origin === `http://${host}`);
  return !ours || (site !== null && site !== "same-origin");
}

/**
 * Whether BotID takes the caller for a program. Off Vercel there is nobody to ask. When it cannot answer, or answers without
 * a verdict, this throws and nothing is bought: it needs OIDC to be on in the project's settings.
 */
async function isBot(): Promise<boolean> {
  if (!process.env.VERCEL) return false;
  const { isBot }: { isBot?: unknown } = await checkBotId({ advancedOptions: BOT_CHECK.advancedOptions });
  if (typeof isBot !== "boolean") throw new Error("no verdict");
  return isBot;
}

/** What the page asks before it offers the camera. Spends nothing, and gives a browser its number for the day. */
export async function GET(request: Request): Promise<Response> {
  if (!isOpen()) return closed();
  try {
    const now = new Date(), fresh = numberOf(request) ? undefined : randomUUID();
    const state = await room(visitorOf(request, fresh), now), { verdict, left } = state;
    const full = ["event", "day", "device"].includes(verdict);
    const response = verdict === "ok" || full
      ? answer(200, full ? `${verdict}_full` : "open", { left, opensAt: opensAt(now).toISOString() })
      : refuse(state, now);
    if (fresh && response.status !== 404) response.headers.append("set-cookie", giveNumber(fresh, now));
    return response;
  } catch {
    return answer(503, "busy", UNCOUNTED);
  }
}

/** Form fields: look, photo, consentPeople=1 (everyone in it agreed), consentAbroad=1 (it is sent abroad). Answers the picture itself. */
export async function POST(request: Request): Promise<Response> {
  if (!isOpen()) return closed();
  if (fromElsewhere(request)) return answer(403, "cross_site", UNCOUNTED);
  if (isOver(new Date())) return over();
  try {
    if (await isBot()) return answer(403, "bot");
  } catch {
    console.error("newyear: no bot check");
    return answer(503, "busy", UNCOUNTED);
  }
  // The form around the photo takes a little more than the photo.
  if (Number(request.headers.get("content-length")) > MAX_BYTES + 16_384) return answer(422, "photo", { reason: "too_large" });
  const visitor = visitorOf(request);
  let known: object = UNCOUNTED;
  try {
    const tried = new Date(), state = await room(visitor, tried, true);
    if (state.verdict !== "ok") return refuse(state, tried);
    const form = await request.formData().catch(() => null);
    const look = form?.get("look"), file = form?.get("photo");
    if (!isPaintedLook(look) || !(file instanceof File)) return answer(400, "bad_request", UNCOUNTED);
    if (form?.get("consentPeople") !== "1" || form.get("consentAbroad") !== "1") return answer(400, "consent", UNCOUNTED);
    const photo = await preparePhoto(Buffer.from(await file.arrayBuffer()));
    if (typeof photo === "string") return answer(422, "photo", { reason: photo });
    const sample = await sampleOf(look);
    // From here on an error leaves open what was counted.
    known = {};
    const asked = new Date(), held = await hold(visitor, asked);
    if ("verdict" in held) return refuse(held, asked);
    // The store took its time over the end.
    if (isOver(new Date())) {
      await giveBack(held);
      return over();
    }
    // Finished and settled even when the visitor has left, so that leaving holds no money.
    const result = await paint(look, sample, photo);
    const { counted } = await settle(held, result);
    if (result.ok) return new Response(new Uint8Array(result.picture), { headers: { ...NO_STORE, "content-type": "image/jpeg" } });
    console.error(`newyear: ${result.code} ${result.status ?? ""}`);
    if (result.code === "key") return closed();
    // `counted` lets the page say whether one of today's pictures is gone, or that nobody knows.
    if (result.code === "crowded") return answer(503, result.code, { counted }, inSeconds(result.wait));
    return answer({ refused: 422, busy: 503, timeout: 504 }[result.code], result.code, { counted });
  } catch {
    // Said without the error: it could carry the photo.
    console.error("newyear: not painted");
    return answer(503, "busy", known);
  }
}
