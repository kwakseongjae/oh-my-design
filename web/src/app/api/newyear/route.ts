import { clientIp } from "@/lib/client-ip";
import { hold, opensAt, room, settle, type Verdict } from "@/lib/newyear/budget.server";
import { isLook } from "@/lib/newyear/looks";
import { MAX_BYTES, paint, preparePhoto, sampleOf } from "@/lib/newyear/paint.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

const NO_STORE = { "cache-control": "no-store" };
const isOpen = () => process.env.NEWYEAR_OPEN === "1" && Boolean(process.env.OPENROUTER_API_KEY);
const deviceOf = (request: Request) => [clientIp(request), request.headers.get("user-agent") ?? ""] as const;

function answer(status: number, code: string, more: object = {}, headers: HeadersInit = {}): Response {
  return Response.json({ code, ...more }, { status, headers: { ...NO_STORE, ...headers } });
}
const closed = () => answer(404, "closed");

/** `now` is the moment the verdict was asked for: a second later it may be another day. */
function refuse(verdict: Exclude<Verdict, "ok">, now: Date): Response {
  if (verdict === "lost") {
    console.error("newyear: total_lost");
    return closed();
  }
  if (verdict === "closed") return closed();
  if (verdict === "busy") return answer(503, "busy");
  if (verdict === "event") return answer(410, "event_full");
  const opens = opensAt(now);
  return answer(429, `${verdict}_full`, { opensAt: opens.toISOString() }, { "retry-after": String(Math.ceil((opens.getTime() - now.getTime()) / 1000)) });
}

/** Another site must not spend the event's money through its visitors. A browser sends both headers by itself; a program can leave them out and is stopped by the counts. */
function fromElsewhere(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site"), origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? new URL(request.url).host;
  // Vercel serves everything over https; a developer's machine does not.
  const ours = origin === null || origin === `https://${host}` || (!process.env.VERCEL && origin === `http://${host}`);
  return !ours || (site !== null && site !== "same-origin");
}

/** What the page asks before it offers the camera. Spends nothing. */
export async function GET(request: Request): Promise<Response> {
  if (!isOpen()) return closed();
  try {
    const now = new Date(), { verdict, left } = await room(...deviceOf(request), now);
    if (verdict === "lost" || verdict === "closed" || verdict === "busy") return refuse(verdict, now);
    return Response.json({ code: verdict === "ok" ? "open" : `${verdict}_full`, left, opensAt: opensAt(now).toISOString() }, { headers: NO_STORE });
  } catch {
    return answer(503, "busy");
  }
}

/** Form fields: look, photo, consentPeople=1 (everyone in it agreed), consentAbroad=1 (it is sent abroad). Answers the picture itself. */
export async function POST(request: Request): Promise<Response> {
  if (!isOpen()) return closed();
  if (fromElsewhere(request)) return answer(403, "cross_site");
  // The bot check belongs here, before anything is read or counted. BotID comes with the page, which carries its other half.
  // The form around the photo takes a little more than the photo.
  if (Number(request.headers.get("content-length")) > MAX_BYTES + 16_384) return answer(422, "photo", { reason: "too_large" });
  try {
    const tried = new Date(), { verdict } = await room(...deviceOf(request), tried, true);
    if (verdict !== "ok") return refuse(verdict, tried);
    const form = await request.formData().catch(() => null);
    const look = form?.get("look"), file = form?.get("photo");
    if (!isLook(look) || !(file instanceof File)) return answer(400, "bad_request");
    if (form?.get("consentPeople") !== "1" || form.get("consentAbroad") !== "1") return answer(400, "consent");
    const photo = await preparePhoto(Buffer.from(await file.arrayBuffer()));
    if (typeof photo === "string") return answer(422, "photo", { reason: photo });
    const sample = await sampleOf(look);
    const asked = new Date(), held = await hold(...deviceOf(request), asked);
    if (typeof held === "string") return refuse(held, asked);
    // Finished and settled even when the visitor has left, so that leaving holds no money.
    const result = await paint(look, sample, photo);
    await settle(held, result);
    if (result.ok) return new Response(new Uint8Array(result.picture), { headers: { ...NO_STORE, "content-type": "image/jpeg" } });
    console.error(`newyear: ${result.code} ${result.status ?? ""}`);
    if (result.code === "key") return closed();
    return answer({ refused: 422, busy: 503, timeout: 504 }[result.code], result.code);
  } catch {
    // Said without the error: it could carry the photo.
    console.error("newyear: not painted");
    return answer(503, "busy");
  }
}
