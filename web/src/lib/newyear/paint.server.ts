import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { promptFor, type Look } from "./looks";

/** Vercel refuses a body over 4.5 MB before this code runs. */
export const MAX_BYTES = 4 * 1024 * 1024;
/** Above this libvips may unpack a picture into a file; up to it, measured with an unwritable temporary folder, it does not. */
export const MAX_PIXELS = 50_000_000;
export const LONG_SIDE = 1024;
export const SHORT_SIDE = 256;
/** The slowest of the eleven measured calls took 35 s. */
const TIMEOUT_MS = 75_000;
const FORMATS = ["jpeg", "png", "webp"];

export type PhotoFault = "not_picture" | "too_large" | "too_small";

/** The photo as it leaves the server: upright, small, a plain JPEG with none of its metadata. */
export async function preparePhoto(photo: Buffer): Promise<Buffer | PhotoFault> {
  if (photo.length > MAX_BYTES) return "too_large";
  try {
    // Only the header is read here, so the size can be named as the fault.
    const { format, width, height } = await sharp(photo, { limitInputPixels: false }).metadata();
    if (!FORMATS.includes(format)) return "not_picture";
    if (width * height > MAX_PIXELS) return "too_large";
    const { data, info } = await sharp(photo, { limitInputPixels: MAX_PIXELS, failOn: "error" }).autoOrient()
      .resize(LONG_SIDE, LONG_SIDE, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" }).jpeg({ quality: 90 }).toBuffer({ resolveWithObject: true });
    return Math.min(info.width, info.height) < SHORT_SIDE ? "too_small" : data;
  } catch {
    return "not_picture";
  }
}

/** next.config.ts puts these files into the deployed function. */
export const sampleOf = (look: Look): Promise<Buffer> => readFile(join(process.cwd(), "src/data/newyear", `${look}.jpg`));

/** `usd` is null when it is not known whether the call was charged. */
export type Painting = { usd: number | null } & (
  | { ok: true; picture: Buffer; type: string }
  | { ok: false; code: "refused" | "busy" | "timeout"; status?: number }
);

type Answer = {
  data?: { b64_json?: unknown }[];
  usage?: { cost?: unknown };
  error?: { code?: number; metadata?: { limit_source?: unknown; error_type?: unknown } };
} | null;

const asImage = (jpeg: Buffer) => ({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${jpeg.toString("base64")}` } });

/** One call, never repeated and never sent elsewhere. Nothing the other side says leaves this function, only its status. */
export async function paint(look: Look, sample: Buffer, photo: Buffer): Promise<Painting> {
  let response: Response, answer: Answer;
  try {
    response = await fetch("https://openrouter.ai/api/v1/images", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-nano-banana-3",
        prompt: promptFor(look),
        n: 1,
        aspect_ratio: "4:5",
        resolution: "1K",
        response_format: "b64_json",
        input_references: [asImage(sample), asImage(photo)],
        provider: { zdr: true, data_collection: "deny", allow_fallbacks: false },
      }),
    });
    answer = await response.json() as Answer;
  } catch (error) {
    return { ok: false, code: (error as Error)?.name === "TimeoutError" ? "timeout" : "busy", usd: null };
  }
  const cost = answer?.usage?.cost;
  const billed = typeof cost === "number" && cost >= 0 ? cost : null;
  // Its errors carry a number; anything else came from a gateway on the way and says nothing about the bill.
  if (typeof answer?.error?.code === "number") {
    const { code: status, metadata } = answer.error;
    // OpenRouter bills a picture in full or, when it answers with an error, not at all. Its 403 is a refusal unless it names a spent budget or a missing permission.
    const refused = status === 403 && !metadata?.limit_source && metadata?.error_type !== "permission_denied";
    return { ok: false, code: refused ? "refused" : "busy", status, usd: billed ?? 0 };
  }
  const encoded = answer?.data?.[0]?.b64_json;
  const picture = Buffer.from(typeof encoded === "string" ? encoded : "", "base64");
  const format = picture.length ? await sharp(picture).metadata().then((m) => m.format, () => null) : null;
  if (!response.ok || !format || !FORMATS.includes(format)) return { ok: false, code: "busy", status: response.status, usd: billed };
  return { ok: true, picture, type: `image/${format}`, usd: billed };
}
