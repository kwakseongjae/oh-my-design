"use client";

/**
 * The web faces of a page's samples. Each stylesheet is asked for once the page is up, and a sample shows only when every
 * face it needs has really arrived: until then, and where it never does, its numbers stand there. So no line is ever set
 * in a face the words beside it do not name.
 */
import { createContext, createElement, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { WebFaces } from "@/lib/brand-page/page.server";
import type { Face } from "@/lib/brand-page/recorded";

const Here = createContext<ReadonlySet<string>>(new Set());
const useHere = (needs: readonly string[]) => { const here = useContext(Here); return needs.every((family) => here.has(family)); };

export function Faces({ faces, children }: { faces: WebFaces; children: ReactNode }) {
  const [here, setHere] = useState<ReadonlySet<string>>(new Set());
  const asked = JSON.stringify(faces);
  useEffect(() => {
    let gone = false;
    const { sheets, asks } = JSON.parse(asked) as WebFaces;
    const links = new Map(sheets.map(({ href }) => [href, Object.assign(document.createElement("link"), { rel: "stylesheet", href })]));
    const came = new Map([...links].map(([href, link]) => [href, new Promise<boolean>((done) => { link.onload = () => done(true); link.onerror = () => done(false); })]));
    /** Every file this text needs: one that does not come would leave some of the letters to another face. */
    const arrived = async ({ needs, weight, text }: WebFaces["asks"][number]) => {
      const styled = await Promise.all(sheets.filter((s) => needs.includes(s.family)).map((s) => came.get(s.href)));
      if (gone || !styled.every(Boolean)) return false;
      return document.fonts.load(`${weight} 16px ${needs.map((family) => `"${family}"`).join(", ")}`, text).then((files) => files.length > 0, () => false);
    };
    for (const { family } of sheets) {
      void Promise.all(asks.filter((a) => a.needs.includes(family)).map(arrived)).then((all) => { if (!gone && all.every(Boolean)) setHere((now) => new Set(now).add(family)); });
    }
    document.head.append(...links.values());
    return () => { gone = true; links.forEach((link) => link.remove()); };
  }, [asked]);
  return <Here.Provider value={here}>{children}</Here.Provider>;
}

/** What stands once these faces are here, and what stands until then. */
export function WhenHere({ needs, children, otherwise = null }: { needs: readonly string[]; children: ReactNode; otherwise?: ReactNode }) {
  return useHere(needs) ? children : otherwise;
}

/**
 * An element set in a face. Until the face is here it is set in the page's own, or, with `only`, keeps its place and is
 * not seen: a sample of a face says nothing in another.
 */
export function InFace({ face, as = "span", only = false, style, children, ...rest }: { face?: Face; as?: "span" | "div" | "strong" | "em" | "button"; only?: boolean; style?: CSSProperties; children: ReactNode; className?: string; lang?: string; type?: "button"; "aria-hidden"?: "true"; "data-type"?: string }) {
  const here = useHere(face?.needs ?? []);
  return createElement(as, { ...rest, style: here ? { ...style, ...(face ? { fontFamily: face.css } : {}) } : { ...style, ...(only ? { visibility: "hidden" } : {}) } }, children);
}
