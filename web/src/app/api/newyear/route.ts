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

function full(verdict: Exclude<Verdict, "ok">): Response {
  if (verdict === "event") return answer(410, "event_full");
  const opens = opensAt();
  return answer(429, `${verdict}_full`, { opensAt: opens.toISOString() }, { "retry-after": String(Math.ceil((opens.getTime() - Date.now()) / 1000)) });
}

/** What the page asks before it offers the camera. Spends nothing. */
export async function GET(request: Request): Promise<Response> {
  if (!isOpen()) return closed();
  try {
    const { verdict, left } = await room(...deviceOf(request));
    return Response.json({ code: verdict === "ok" ? "open" : `${verdict}_full`, left, opensAt: opensAt().toISOString() }, { headers: NO_STORE });
  } catch {
    return answer(503, "busy");
  }
}

/** Form fields: look, photo, consentPeople=1 (everyone in it agreed), consentAbroad=1 (it is sent abroad). Answers the picture itself. */
export async function POST(request: Request): Promise<Response> {
  if (!isOpen()) return closed();
  // The form around the photo takes a little more than the photo.
  if (Number(request.headers.get("content-length")) > MAX_BYTES + 16_384) return answer(422, "photo", { reason: "too_large" });
  const form = await request.formData().catch(() => null);
  const look = form?.get("look"), file = form?.get("photo");
  if (!isLook(look) || !(file instanceof File)) return answer(400, "bad_request");
  if (form?.get("consentPeople") !== "1" || form.get("consentAbroad") !== "1") return answer(400, "consent");
  try {
    const photo = await preparePhoto(Buffer.from(await file.arrayBuffer()));
    if (typeof photo === "string") return answer(422, "photo", { reason: photo });
    const sample = await sampleOf(look);
    const held = await hold(...deviceOf(request));
    if (typeof held === "string") return full(held);
    const result = await paint(look, sample, photo);
    await settle(held, result.usd, result.ok);
    if (result.ok) return new Response(new Uint8Array(result.picture), { headers: { ...NO_STORE, "content-type": "image/jpeg" } });
    console.error(`newyear: ${result.code} ${result.status ?? ""}`);
    return answer({ refused: 422, busy: 503, timeout: 504 }[result.code], result.code);
  } catch {
    // Said without the error: it could carry the photo.
    console.error("newyear: not painted");
    return answer(503, "busy");
  }
}
