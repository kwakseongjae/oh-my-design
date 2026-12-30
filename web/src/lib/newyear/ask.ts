/** What the page asks of /api/newyear. */
import type { PaintedLook } from "./looks";

const ADDRESS = "/api/newyear";

/** The two ticks: everybody in the photo is grown up and agrees; it goes abroad. */
export interface Consent { people: boolean; abroad: boolean }
export const agreed = ({ people, abroad }: Consent): boolean => people && abroad;

/**
 * Why there is no picture. Most are the server's own words. `lost`: it was sent and no answer came. `unloaded`: the bot check
 * did not load, and nothing was sent. `unopened`: the photo could not be read here. `undrawn`: the picture is there but could
 * not be drawn. `counted`: whether one of today's three is gone; not there when nobody can say.
 */
export interface Trouble {
  code: "refused" | "busy" | "timeout" | "crowded" | "day_full" | "device_full" | "event_full" | "over" | "closed" | "bot" | "lost" | "unloaded" | "unopened" | "undrawn" | "not_picture" | "too_small" | "too_large" | "other";
  counted?: boolean;
  /** Seconds until it may work again. */
  wait?: number;
  opensAt?: string;
}
export class TroubleError extends Error {
  constructor(readonly trouble: Trouble) { super(`newyear: ${trouble.code}`); }
}

/** The visitor took it back before it left: a tick, the photo or the page is gone. */
export class CalledOff extends Error {}

const CODES: readonly string[] = ["refused", "busy", "timeout", "crowded", "day_full", "device_full", "event_full", "over", "closed", "bot"] satisfies Trouble["code"][];
const FAULTS: readonly string[] = ["not_picture", "too_small", "too_large"] satisfies Trouble["code"][];

export async function troubleOf(response: Response): Promise<Trouble> {
  const said = await response.json().catch(() => null) as { code?: string; reason?: string; counted?: boolean | null; opensAt?: string } | null;
  const named = [said?.code, said?.reason].find((name) => name && (CODES.includes(name) || FAULTS.includes(name)));
  // Vercel's own answer to a body that is too long.
  const code = (named ?? (response.status === 413 ? "too_large" : "other")) as Trouble["code"], wait = Number(response.headers.get("retry-after"));
  return { code, ...(typeof said?.counted === "boolean" ? { counted: said.counted } : {}), ...(wait > 0 ? { wait } : {}), ...(said?.opensAt ? { opensAt: said.opensAt } : {}) };
}

/** What would stop a painting now, before a photo is chosen. Nothing known is no trouble: the painting itself will tell. */
export async function askState(): Promise<Trouble | null> {
  try {
    const response = await fetch(ADDRESS, { cache: "no-store" }), copy = response.clone(), trouble = await troubleOf(response);
    if (!response.ok) return trouble;
    return (await copy.json()).code === "open" ? null : trouble;
  } catch {
    return null;
  }
}

/** What askState found, if it still stands in the way of choosing a photo: a crowd or a pause has passed by then, and a full day ends at nine. */
export const stillStops = (found: Trouble | null, now = new Date()): Trouble | null =>
  found && ["day_full", "device_full", "event_full", "over", "closed"].includes(found.code) && !(found.opensAt && new Date(found.opensAt) <= now) ? found : null;

/** A send carries its number in this header, so that the request is known also when somebody on the way has made it anew. */
const NUMBER = "x-send";
/** The sends that are neither ended nor taken back, by their number, and what they want to hear when they leave. */
const live = new Map<string, () => void>();
let sends = 0;
/**
 * The browser's own fetch, which tells a send of ours that it goes out now, and lets nothing of ours out that is not live. It has
 * to lie under the bot check: that one holds a request back until its scripts have come, and copies it before the last of them.
 */
export const atTheDoor = (transport: typeof fetch): typeof fetch => async (address, request) => {
  const made = address instanceof Request ? address : undefined;
  if ((request?.method ?? made?.method) === "POST" && String(made?.url ?? address).split("?")[0].endsWith(ADDRESS)) {
    const leave = live.get(new Headers(request?.headers ?? made?.headers).get(NUMBER) ?? "");
    if (!leave) throw new DOMException("newyear: taken back", "AbortError");
    leave();
  }
  return transport(address, request);
};

/** The bot check's scripts have come by then, or will not come. */
const START_MS = 20_000;
/** All of a send: a slow phone's upload and the 75 seconds the server gives the model. */
const WHOLE_MS = 100_000;

/** The look, the photo and the two ticks go out, and nothing else of the visitor's; unless `withdrawn` comes first. What has left has left, and `left` is told. */
export async function askPainting(look: PaintedLook, photo: Blob, consent: Consent, withdrawn: AbortSignal, left: () => void): Promise<Blob> {
  if (withdrawn.aborted || !agreed(consent)) throw new CalledOff();
  const form = new FormData(), stop = new AbortController(), number = String(++sends);
  form.set("look", look);
  form.set("photo", photo, "photo.jpg");
  form.set("consentPeople", "1");
  form.set("consentAbroad", "1");
  let sent = false, end!: (error: Error) => void;
  live.set(number, () => {
    if (sent) return;
    sent = true;
    left();
  });
  const noAnswer = () => new TroubleError({ code: sent ? "lost" : "unloaded" });
  const ended = new Promise<never>((_, reject) => { end = (error) => { live.delete(number); reject(error); stop.abort(); }; });
  const callOff = () => { if (!sent) end(new CalledOff()); };
  withdrawn.addEventListener("abort", callOff);
  const timers = [setTimeout(() => { if (!sent) end(noAnswer()); }, START_MS), setTimeout(() => end(noAnswer()), WHOLE_MS)];
  const send = async () => {
    let response: Response;
    try {
      response = await fetch(ADDRESS, { method: "POST", headers: { [NUMBER]: number }, signal: stop.signal, body: form });
      if (response.ok) return await response.blob();
    } catch {
      throw noAnswer();
    }
    throw new TroubleError(await troubleOf(response));
  };
  try {
    return await Promise.race([send(), ended]);
  } finally {
    timers.forEach(clearTimeout);
    live.delete(number);
    withdrawn.removeEventListener("abort", callOff);
    // The bot check may hold the request much longer, but not the photo.
    form.delete("photo");
  }
}
