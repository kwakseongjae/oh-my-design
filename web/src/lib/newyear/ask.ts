/** What the page asks of /api/newyear. */
import type { PaintedLook } from "./looks";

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
    const response = await fetch("/api/newyear", { cache: "no-store" }), copy = response.clone(), trouble = await troubleOf(response);
    if (!response.ok) return trouble;
    return (await copy.json()).code === "open" ? null : trouble;
  } catch {
    return null;
  }
}

/** What askState found, if it still stands in the way of choosing a photo: a crowd or a pause has passed by then, and a full day ends at nine. */
export const stillStops = (found: Trouble | null, now = new Date()): Trouble | null =>
  found && ["day_full", "device_full", "event_full", "over", "closed"].includes(found.code) && !(found.opensAt && new Date(found.opensAt) <= now) ? found : null;

/** The bot check's script has come by then, or will not come. */
const START_MS = 20_000;
/** All of a send: a slow phone's upload and the 75 seconds the server gives the model. */
const WHOLE_MS = 100_000;

/** The look, the photo and the two ticks, and nothing else, go out. */
export async function askPainting(look: PaintedLook, photo: Blob, consent: Consent): Promise<Blob> {
  if (!agreed(consent)) throw new TroubleError({ code: "other", counted: false });
  const form = new FormData(), stop = new AbortController();
  form.set("look", look);
  form.set("photo", photo, "photo.jpg");
  form.set("consentPeople", "1");
  form.set("consentAbroad", "1");
  let sent = false, timers: ReturnType<typeof setTimeout>[] = [];
  const noAnswer = () => new TroubleError({ code: sent ? "lost" : "unloaded" });
  const late = new Promise<never>((_, reject) => {
    // What is stopped here cannot go out later either: the bot check hands the signal on.
    const end = () => { reject(noAnswer()); stop.abort(); };
    timers = [setTimeout(() => { if (!sent) end(); }, START_MS), setTimeout(end, WHOLE_MS)];
  });
  const send = async () => {
    let response: Response;
    try {
      // The bot check waits for its script and copies the request only then, so reading the body is the moment it leaves.
      response = await fetch("/api/newyear", { method: "POST", signal: stop.signal, get body() { sent = true; return form; } });
      if (response.ok) return await response.blob();
    } catch (error) {
      // A script of the bot check that fails throws its own event, which a request never does.
      if (error instanceof Event) sent = false;
      throw noAnswer();
    }
    throw new TroubleError(await troubleOf(response));
  };
  try {
    return await Promise.race([send(), late]);
  } finally {
    timers.forEach(clearTimeout);
  }
}
