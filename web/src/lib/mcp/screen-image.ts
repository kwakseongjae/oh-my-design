/**
 * One screen's picture, for get_screen_context: the published still (or its small rendition) read from the image store
 * and returned as an MCP image. robots.txt keeps /screens-img/ from crawlers, and a fetcher that follows it cannot open
 * the address in an answer; a person's agent asking for one picture through this tool can see it.
 *
 * Only files the manifest lists are read, as in app/screens-img. The answer never names the store.
 */
import { listedFiles, type PublicManifest } from "@/lib/screens/manifest";
import { deviceOf, type Device } from "@/lib/screens/model";
import { survivingReferenceId } from "@/lib/merged-references";
import { COMMITTED_MANIFEST } from "./screens";

/** Base64 characters one picture may take of the 256 KB answer; the rest is for the values beside it. */
export const MAX_IMAGE_CHARS = 150 * 1024;
const TIMEOUT_MS = 8000;

export type ScreenImage =
  | { returned: true; device: Device; width: number; rendition: "still" | "small"; data: string }
  | { returned: false; device: Device; reason: string };

async function read(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) return null;
    // Nothing larger than the cap is read into memory when the store says its size.
    if (Number(response.headers.get("content-length") ?? 0) * 4 / 3 > MAX_IMAGE_CHARS) return null;
    const data = Buffer.from(await response.arrayBuffer()).toString("base64");
    return data.length <= MAX_IMAGE_CHARS ? data : null;
  } catch {
    return null;
  }
}

export async function screenImage({ id: asked, key, device }: { id: string; key: string; device: Device }, manifest: PublicManifest | null = COMMITTED_MANIFEST): Promise<ScreenImage> {
  const id = survivingReferenceId(asked), service = manifest?.services.find((s) => s.slug === id);
  const record = service?.records.find((r) => r.key === key && deviceOf(r.width) === device);
  if (!manifest || !service || !record) return { returned: false, device, reason: `This screen was not shot on ${device}.` };
  const listed = listedFiles(service.records);
  for (const [rendition, file] of [["still", `${record.width}-${key}.jpg`], ["small", `${record.width}-${key}.thumb.jpg`]] as const) {
    if (!listed.has(file)) continue;
    const data = await read(`${manifest.base}/${encodeURIComponent(id)}/${encodeURIComponent(file)}`);
    if (data) return { returned: true, device, width: record.width, rendition, data };
  }
  return { returned: false, device, reason: "The picture could not be read within the size limit. Its address is in screen.images." };
}
