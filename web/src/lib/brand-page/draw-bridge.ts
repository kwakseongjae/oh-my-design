// Until the drawing lives in web/src/lib/parts: scripts/fill/inside.mjs, asked in the way the page will ask.
import { drawInside, fromLines } from "../../../../scripts/fill/inside.mjs";
import type { Part } from "@/lib/parts";

export interface PartLook { colors: Record<string, unknown>; typography: Record<string, unknown>; /** For a text whose size is not one of the steps. */ face: string; ko: boolean; logo: { wordmark?: string; symbol?: string } }
const num = (v: unknown) => (v === undefined || v === "normal" ? undefined : parseFloat(String(v)));
export function drawPart(part: Part, look: PartLook): { html: string; width: number; height: number } | null {
  const root = fromLines(part.inside.split("\n")).root as { w?: number; h?: number } | null;
  if (!root?.w || !root.h) return null;
  const type = (t: string) => { const m = /^([a-z][a-zA-Z0-9-]*)(?: line ([\d.]+)px)?$/.exec(t), s = m && (look.typography[m[1]] as Record<string, unknown> | undefined); return s ? { size: num(s.fontSize), weight: Number(s.fontWeight), line: m![2] ? Number(m![2]) : num(s.lineHeight), track: num(s.letterSpacing) ?? 0, family: String(s.fontFamily) } : undefined; };
  const literal = (t: string) => { const m = /^([\d.]+)px\/(\d+)(?: line ([\d.]+)px)?(?: track (-?[\d.]+)px)?$/.exec(t); return m && { size: +m[1], weight: +m[2], line: m[3] && +m[3], track: m[4] && +m[4], family: look.face }; };
  return { html: drawInside(root, { color: (v: string) => look.colors[v], type, literal }), width: root.w, height: root.h };
}
