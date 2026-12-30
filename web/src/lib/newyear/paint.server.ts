import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import type { PaintedLook } from "./looks";
import { promptFor } from "./prompts.server";

/** Vercel refuses a body over 4.5 MB before this code runs. */
export const MAX_BYTES = 4 * 1024 * 1024;
/** A 24 megapixel phone photo fits. Above 50 million libvips may unpack a picture into a file. */
export const MAX_PIXELS = 25_000_000;
export const LONG_SIDE = 1024;
export const SHORT_SIDE = 256;
/** The slowest of the 37 measured calls took 11 s. */
const TIMEOUT_MS = 75_000;
/** How a JPEG, a PNG and a WebP begin. Anything else is not shown to sharp, which would try every format it knows. */
const PICTURE = /^(\xff\xd8\xff|\x89PNG\r\n\x1a\n|RIFF[^]{4}WEBP)/;
/** The model's picture is 1280 high and stays as it is. */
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
export const sampleOf = (look: PaintedLook): Promise<Buffer> => readFile(join(process.cwd(), "src/data/newyear", `${look}.jpg`));

/** `usd` is null when it is not known whether the call was charged. `wait` is in seconds. */
export type Painting = { usd: number | null } & (
  | { ok: true; picture: Buffer }
  | { ok: false; code: "refused" | "key" | "busy" | "timeout"; status?: number }
  | { ok: false; code: "crowded"; status: number; wait: number }
);

type Answer = {
  data?: { b64_json?: unknown }[];
  usage?: { input_tokens_details?: { text_tokens?: unknown; image_tokens?: unknown }; output_tokens?: unknown };
  error?: { type?: unknown; code?: unknown } | null;
} | null;

/** USD per million tokens. https://developers.openai.com/api/docs/pricing#image-generation, read 2026-12-30. */
const PRICE = { text: 5, image: 8, output: 30 };

/** The answer carries tokens, not dollars. */
function costOf(usage: NonNullable<Answer>["usage"]): number | null {
  const counts = [usage?.input_tokens_details?.text_tokens, usage?.input_tokens_details?.image_tokens, usage?.output_tokens];
  if (!counts.every((n): n is number => typeof n === "number" && n >= 0)) return null;
  const [text, image, output] = counts;
  return (text * PRICE.text + image * PRICE.image + output * PRICE.output) / 1e6;
}

/** 429 is also what OpenAI answers when the money or a spending limit is used up, which waiting does not mend. */
const SPENT = ["credit_balance_exhausted", "insufficient_quota", "organization_spend_limit_exceeded", "project_spend_limit_exceeded", "api_key_spend_limit_exceeded", "organization_usage_limit_exceeded"];

/**
 * `refused`: the photo or what came of it was declined. `key`: ours is not valid, may not use the model or has spent its
 * money, which only we can mend. `crowded`: too many at once. `busy`: it may pass.
 * https://developers.openai.com/api/docs/guides/error-codes and .../image-generation#handling-blocked-requests-and-other-errors
 */
function meaning(status: number, type: unknown, code: unknown): "refused" | "key" | "crowded" | "busy" {
  if (code === "moderation_blocked" || type === "image_generation_user_error") return "refused";
  if (status === 401 || status === 403 || code === "model_not_found" || [type, code].some((said) => SPENT.includes(said as string))) return "key";
  if (status === 429 || code === "server_is_overloaded") return "crowded";
  return "busy";
}

/** Turned away before any work: there are no tokens to charge. Whether a refusal is charged is not said, so it is not here. */
const NOT_CHARGED = [400, 401, 403, 404, 413, 429];

/** How long OpenAI asks to wait, as milliseconds, seconds or a date, held between 5 seconds and a minute. */
export function waitOf(headers: Headers, now = Date.now()): number {
  const after = headers.get("retry-after");
  const asked = [Number(headers.get("retry-after-ms") || NaN) / 1000, Number(after || NaN), (Date.parse(after ?? "") - now) / 1000].find((n) => Number.isFinite(n) && n >= 0);
  return Math.min(60, Math.max(5, Math.ceil(asked ?? 15)));
}

const asFile = (jpeg: Buffer) => new Blob([new Uint8Array(jpeg)], { type: "image/jpeg" });

/** One call, never repeated. Nothing the other side says leaves this function, only its status. */
export async function paint(look: PaintedLook, sample: Buffer, photo: Buffer): Promise<Painting> {
  const body = new FormData();
  for (const [name, value] of Object.entries({ model: "gpt-image-2.6-flare", prompt: promptFor(look), size: "1024x1280", quality: "medium", output_format: "jpeg", n: "1" })) body.set(name, value);
  body.append("image[]", asFile(sample), "style.jpg");
  body.append("image[]", asFile(photo), "photo.jpg");
  let response: Response, answer: Answer;
  try {
    response = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Authorization: `Bearer ${process.env.OMD_OPENAI_API_KEY}` },
      body,
    });
    answer = await response.json() as Answer;
  } catch (error) {
    return { ok: false, code: (error as Error)?.name === "TimeoutError" ? "timeout" : "busy", usd: null };
  }
  const { status } = response, billed = costOf(answer?.usage);
  // Its errors come as an object; anything else came from a gateway on the way and says nothing about the bill.
  if (!response.ok && answer?.error && typeof answer.error === "object") {
    const { type, code } = answer.error, what = meaning(status, type, code);
    const usd = billed ?? (what !== "refused" && (NOT_CHARGED.includes(status) || what === "crowded") ? 0 : null);
    return what === "crowded" ? { ok: false, code: what, status, usd, wait: waitOf(response.headers) } : { ok: false, code: what, status, usd };
  }
  const encoded = answer?.data?.[0]?.b64_json;
  const painted = typeof encoded === "string" ? await plainJpeg(Buffer.from(encoded, "base64"), PAINTED_SIDE) : "not_picture";
  if (!response.ok || typeof painted === "string") return { ok: false, code: "busy", status, usd: billed };
  return { ok: true, picture: painted.data, usd: billed };
}
