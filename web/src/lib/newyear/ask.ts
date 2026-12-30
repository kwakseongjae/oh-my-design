/** What the page asks of /api/newyear. */
import type { PaintedLook } from "./looks";

/** Why there is no picture. `lost`: no answer came. `counted`: one of today's three is gone. */
export interface Trouble {
  code: "refused" | "busy" | "timeout" | "crowded" | "day_full" | "device_full" | "event_full" | "closed" | "bot" | "lost" | "not_picture" | "too_small" | "too_large" | "other";
  counted?: boolean;
  /** Seconds until it may work again. */
  wait?: number;
  opensAt?: string;
}
export class TroubleError extends Error {
  constructor(readonly trouble: Trouble) { super(`newyear: ${trouble.code}`); }
}

const CODES: readonly string[] = ["refused", "busy", "timeout", "crowded", "day_full", "device_full", "event_full", "closed", "bot"] satisfies Trouble["code"][];
const FAULTS: readonly string[] = ["not_picture", "too_small", "too_large"] satisfies Trouble["code"][];

export async function troubleOf(response: Response): Promise<Trouble> {
  const said = await response.json().catch(() => null) as { code?: string; reason?: string; counted?: boolean; opensAt?: string } | null;
  const named = [said?.code, said?.reason].find((name) => name && (CODES.includes(name) || FAULTS.includes(name)));
  // Vercel's own answer to a body that is too long.
  const code = (named ?? (response.status === 413 ? "too_large" : "other")) as Trouble["code"], wait = Number(response.headers.get("retry-after"));
  return { code, ...(said?.counted === undefined ? {} : { counted: said.counted }), ...(wait > 0 ? { wait } : {}), ...(said?.opensAt ? { opensAt: said.opensAt } : {}) };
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
  found && ["day_full", "device_full", "event_full", "closed"].includes(found.code) && !(found.opensAt && new Date(found.opensAt) <= now) ? found : null;

/** The look and the photo, and nothing else, go out. */
export async function askPainting(look: PaintedLook, photo: Blob): Promise<Blob> {
  const form = new FormData();
  form.set("look", look);
  form.set("photo", photo, "photo.jpg");
  // The button is there only for somebody who ticked both.
  form.set("consentPeople", "1");
  form.set("consentAbroad", "1");
  let response: Response;
  try {
    response = await fetch("/api/newyear", { method: "POST", body: form });
    if (response.ok) return await response.blob();
  } catch {
    throw new TroubleError({ code: "lost" });
  }
  throw new TroubleError(await troubleOf(response));
}
