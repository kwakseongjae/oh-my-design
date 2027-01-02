import type { CSSProperties, ReactNode } from "react";
import type { DrawnPart } from "@/lib/brand-page/record";
import "./part-art.css";

/** A drawn part as a picture to look at: nothing in it can be pressed, and its words are fillers. Without a label it is decoration beside words that name it. `children`: the drawing, when the page has its own way to carry it. */
export function PartArt({ part, label, children }: { part: Pick<DrawnPart, "html" | "width" | "height">; label?: string; children?: ReactNode }) {
  return (
    <div className="bp-fit" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} style={{ "--w": part.width, "--h": part.height } as CSSProperties}>
      {children ?? <div inert dangerouslySetInnerHTML={{ __html: part.html }} />}
    </div>
  );
}
