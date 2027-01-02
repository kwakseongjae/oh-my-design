import type { CSSProperties } from "react";
import { paintVars } from "@/components/brand-page/sample";
import type { ShownPart } from "@/lib/components-page.server";
import "@/components/brand-page/part-art.css";
import "./live-part.css";

/** The looks a drawn button can take on, as sample.tsx names them; a change of anything else would need its own rule in live-part.css (the test says so). */
export const ANSWERS = ["bg", "fg", "sh", "ol", "oo", "op", "tf", "fi"];
const STATE = /^--[haf]-(\w+)$/;

/** A drawn button that answers the pointer and the keyboard as its file records it, as Sample does on the brand's page. */
export function LivePart({ part, live, label }: { part: ShownPart["part"]; live: NonNullable<ShownPart["live"]>; label: string }) {
  const vars = paintVars(live.control), says = [...new Set(Object.keys(vars).flatMap((name) => STATE.exec(name)?.[1] ?? []))];
  return (
    <button type="button" className="bp-fit cp-live" aria-label={label} data-says={says.join(" ")} data-inner={live.inner || undefined} style={{ "--w": part.width, "--h": part.height, ...vars } as CSSProperties}>
      <div inert dangerouslySetInnerHTML={{ __html: part.html }} />
    </button>
  );
}
