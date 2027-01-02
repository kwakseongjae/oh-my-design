import type { CSSProperties, ReactNode } from "react";
import { paintVars } from "@/components/brand-page/sample";
import type { ShownPart } from "@/lib/components-page.server";import "@/components/brand-page/part-art.css";
import "./live-part.css";

/** The looks a drawn button can take on, as sample.tsx names them; a change of anything else would need its own rule in live-part.css (the test says so). */
export const ANSWERS = ["bg", "fg", "bd", "sh", "ol", "oo", "op", "tf", "fi"];
const STATE = /^--[haf]-(\w+)$/;

/** The words one sees in a drawing. */
const wordsIn = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&(amp|lt|gt|quot);/g, (_, c: string) => ({ amp: "&", lt: "<", gt: ">", quot: '"' })[c]!).replace(/\s+/g, " ").trim();

/** A drawn button that answers the pointer and the keyboard as its file records it, as Sample does on the brand's page. Its name begins with the words on it, which is what a person who speaks to the page says. */
export function LivePart({ part, live, label, children }: { part: ShownPart["part"]; live: NonNullable<ShownPart["live"]>; label: string; /** The drawing. */ children: ReactNode }) {
  const vars = paintVars(live.control), says = [...new Set(Object.keys(vars).flatMap((name) => STATE.exec(name)?.[1] ?? []))];
  return (
    <button type="button" className="bp-fit cp-live" aria-label={`${wordsIn(part.html)}, ${label}`} data-says={says.join(" ")} data-inner={live.inner || undefined} style={{ "--w": part.width, "--h": part.height, ...vars } as CSSProperties}>
      {children}
    </button>
  );
}
