import { checkBotId } from "botid/server";
import { clientIp } from "@/lib/client-ip";
import { BOT_CHECK } from "@/lib/newyear/bot";
import { hold, opensAt, room, settle, type Room } from "@/lib/newyear/budget.server";
import { isPaintedLook } from "@/lib/newyear/looks";
import { isOpen } from "@/lib/newyear/open.server";
import { MAX_BYTES, paint, preparePhoto, sampleOf } from "@/lib/newyear/paint.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const NO_STORE = { "cache-control": "no-store" };
const deviceOf = (request: Request) => [clientIp(request), request.headers.get("user-agent") ?? ""] as const;

function answer(status: number, code: string, more: object = {}, headers: HeadersInit = {}): Response {
  return Response.json({ code, ...more }, { status, headers: { ...NO_STORE, ...headers } });
}
const closed = () => answer(404, "closed");

const inSeconds = (seconds: number) => ({ "retry-after": String(Math.max(1, seconds)) });

/** `now` is the moment the verdict was asked for: a second later it may be another day. */
function refuse({ verdict, wait }: Room, now: Date): Response {
  if (verdict === "lost") {
    console.error("newyear: total_lost");
    return closed();
  }
  if (verdict === "closed") return closed();
  if (verdict === "busy" || verdict === "crowded") return answer(503, verdict, {}, inSeconds(wait));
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
 * Whether BotID takes the caller for a program. Off Vercel there is nobody to ask. When it cannot answer this throws and
 * nothing is bought: it needs OIDC to be on in the project's settings.
 */
async function isBot(): Promise<boolean> {
  if (!process.env.VERCEL) return false;
  return (await checkBotId({ advancedOptions: BOT_CHECK.advancedOptions })).isBot;
}

/** What the page asks before it offers the camera. Spends nothing. */
export async function GET(request: Request): Promise<Response> {
  if (!isOpen()) return closed();
  try {
    const now = new Date(), state = await room(...deviceOf(request), now), { verdict, left } = state;
    if (verdict === "lost" || verdict === "closed" || verdict === "busy" || verdict === "crowded") return refuse(state, now);
    return Response.json({ code: verdict === "ok" ? "open" : `${verdict}_full`, left, opensAt: opensAt(now).toISOString() }, { headers: NO_STORE });
  } catch {
    return answer(503, "busy");
  }
}

/** Form fields: look, photo, consentPeople=1 (everyone in it agreed), consentAbroad=1 (it is sent abroad). Answers the picture itself. */
export async function POST(request: Request): Promise<Response> {
  if (!isOpen()) return closed();
  if (fromElsewhere(request)) return answer(403, "cross_site");
  try {
    if (await isBot()) return answer(403, "bot");
  } catch {
    console.error("newyear: no bot check");
    return answer(503, "busy");
  }
  // The form around the photo takes a little more than the photo.
  if (Number(request.headers.get("content-length")) > MAX_BYTES + 16_384) return answer(422, "photo", { reason: "too_large" });
  try {
    const tried = new Date(), state = await room(...deviceOf(request), tried, true);
    if (state.verdict !== "ok") return refuse(state, tried);
    const form = await request.formData().catch(() => null);
    const look = form?.get("look"), file = form?.get("photo");
    if (!isPaintedLook(look) || !(file instanceof File)) return answer(400, "bad_request");
    if (form?.get("consentPeople") !== "1" || form.get("consentAbroad") !== "1") return answer(400, "consent");
    const photo = await preparePhoto(Buffer.from(await file.arrayBuffer()));
    if (typeof photo === "string") return answer(422, "photo", { reason: photo });
    const sample = await sampleOf(look);
    const asked = new Date(), held = await hold(...deviceOf(request), asked);
    if ("verdict" in held) return refuse(held, asked);
    // Finished and settled even when the visitor has left, so that leaving holds no money.
    const result = await paint(look, sample, photo);
    const { counted } = await settle(held, result);
    if (result.ok) return new Response(new Uint8Array(result.picture), { headers: { ...NO_STORE, "content-type": "image/jpeg" } });
    console.error(`newyear: ${result.code} ${result.status ?? ""}`);
    if (result.code === "key") return closed();
    // `counted` lets the page say whether one of today's pictures is gone.
    if (result.code === "crowded") return answer(503, result.code, { counted }, inSeconds(result.wait));
    return answer({ refused: 422, busy: 503, timeout: 504 }[result.code], result.code, { counted });
  } catch {
    // Said without the error: it could carry the photo.
    console.error("newyear: not painted");
    return answer(503, "busy");
  }
}
