import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { promptFor, type Look } from "./looks";

/** Vercel refuses a body over 4.5 MB before this code runs. */
export const MAX_BYTES = 4 * 1024 * 1024;
/** A 24 megapixel phone photo fits. Above 50 million libvips may unpack a picture into a file. */
export const MAX_PIXELS = 25_000_000;
export const LONG_SIDE = 1024;
export const SHORT_SIDE = 256;
/** The slowest of the eleven measured calls took 35 s. */
const TIMEOUT_MS = 75_000;
/** How a JPEG, a PNG and a WebP begin. Anything else is not shown to sharp, which would try every format it knows. */
const PICTURE = /^(\xff\xd8\xff|\x89PNG\r\n\x1a\n|RIFF[^]{4}WEBP)/;
/** The model's 1K picture is 1120 high and stays as it is. */
const PAINTED_SIDE = 2048;

// Nothing of a photo stays in memory for the next request.
sharp.cache(false);

export type PhotoFault = "not_picture" | "too_large" | "too_small";

/** Any picture as an upright, plain JPEG of one frame, no larger than `longSide`, with none of its metadata. */
async function plainJpeg(bytes: Buffer, longSide: number) {
  if (bytes.length > MAX_BYTES) return "too_large";
  if (!PICTURE.test(bytes.toString("latin1", 0, 12))) return "not_picture";
  try {
    // Only the header is read here, so the size can be named as the fault.
    const { width, height, pages = 1 } = await sharp(bytes, { limitInputPixels: false }).metadata();
    if (pages > 1) return "not_picture";
    if (width * height > MAX_PIXELS) return "too_large";
    return await sharp(bytes, { limitInputPixels: MAX_PIXELS, failOn: "error" }).autoOrient()
      .resize(longSide, longSide, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" }).jpeg({ quality: 90 }).toBuffer({ resolveWithObject: true });
  } catch {
    return "not_picture";
  }
}

/** The photo as it leaves the server. */
export async function preparePhoto(photo: Buffer): Promise<Buffer | PhotoFault> {
  const plain = await plainJpeg(photo, LONG_SIDE);
  if (typeof plain === "string") return plain;
  return Math.min(plain.info.width, plain.info.height) < SHORT_SIDE ? "too_small" : plain.data;
}

/** next.config.ts puts these files into the deployed function. */
export const sampleOf = (look: Look): Promise<Buffer> => readFile(join(process.cwd(), "src/data/newyear", `${look}.jpg`));

/** `usd` is null when it is not known whether the call was charged. */
export type Painting = { usd: number | null } & (
  | { ok: true; picture: Buffer }
  | { ok: false; code: "refused" | "key" | "busy" | "timeout" | "aborted"; status?: number }
);

type Answer = {
  data?: { b64_json?: unknown }[];
  usage?: { cost?: unknown };
  error?: { code?: number; metadata?: Parameters<typeof meaning>[1] | null };
} | null;

const asImage = (jpeg: Buffer) => ({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${jpeg.toString("base64")}` } });

/**
 * OpenRouter's own answers after which nothing was charged: the call was turned away, or it is a 502, of which its page on images says "no charge is recorded".
 * https://openrouter.ai/docs/guides/overview/multimodal/image-generation#billing-and-cancellation
 */
const NOT_CHARGED = [400, 401, 402, 403, 404, 413, 429, 502, 503];

/** `refused`: the photo was declined. `key`: ours is not valid any more or has spent its money, which only we can mend. `busy`: it may pass. */
function meaning(status: number, { limit_source: limit, error_type: type, reasons }: { limit_source?: unknown; error_type?: unknown; reasons?: unknown }) {
  if (status === 403 && (type === "content_policy_violation" || type === "refusal" || reasons)) return "refused";
  if (status === 401 || (status === 402 && limit !== "openrouter_in_flight_budget") || (status === 403 && limit)) return "key";
  return "busy";
}

/** One call, never repeated and never sent elsewhere. Nothing the other side says leaves this function, only its status. */
export async function paint(look: Look, sample: Buffer, photo: Buffer, signal: AbortSignal): Promise<Painting> {
  let response: Response, answer: Answer;
  try {
    response = await fetch("https://openrouter.ai/api/v1/images", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
      headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-nano-banana-3",
        prompt: promptFor(look),
        n: 1,
        aspect_ratio: "4:5",
        resolution: "1K",
        response_format: "b64_json",
        input_references: [asImage(sample), asImage(photo)],
        provider: { only: ["google-vertex/global"], zdr: true, data_collection: "deny", allow_fallbacks: false },
      }),
    });
    answer = await response.json() as Answer;
  } catch (error) {
    return { ok: false, code: signal.aborted ? "aborted" : (error as Error)?.name === "TimeoutError" ? "timeout" : "busy", usd: null };
  }
  const cost = answer?.usage?.cost;
  const billed = typeof cost === "number" && cost >= 0 ? cost : null;
  // Its errors carry a number; anything else came from a gateway on the way and says nothing about the bill.
  if (typeof answer?.error?.code === "number") {
    const { code: status, metadata } = answer.error;
    const free = status === response.status && NOT_CHARGED.includes(status);
    return { ok: false, code: meaning(status, metadata ?? {}), status, usd: billed ?? (free ? 0 : null) };
  }
  const encoded = answer?.data?.[0]?.b64_json;
  const painted = typeof encoded === "string" ? await plainJpeg(Buffer.from(encoded, "base64"), PAINTED_SIDE) : "not_picture";
  if (!response.ok || typeof painted === "string") return { ok: false, code: "busy", status: response.status, usd: billed };
  return { ok: true, picture: painted.data, usd: billed };
}
