"use client";

import { useEffect } from "react";
import { keptDrawing } from "./kept-drawings";

/** The place of a drawing (drawing.tsx). In the browser React is told of an empty one: it leaves what the HTML has there, and never writes to it again. */
export const Kept = ({ id }: { id: string }) => <div inert data-drawing={id} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: typeof window === "undefined" ? keptDrawing(id) : "" }} />;

/** Who comes by a link of this site gets React's data only. Then the drawings are taken from the page's own file, which was built with them; until they are here each has its place and its ground. */
export function DrawingsBack({ page }: { /** The address of this page. */ page: string }) {
  useEffect(() => {
    const empty = [...document.querySelectorAll<HTMLElement>("[data-drawing]:empty")];
    if (!empty.length) return;
    const gone = new AbortController();
    fetch(page, { signal: gone.signal }).then((answer) => (answer.ok ? answer.text() : "")).then((text) => {
      const drawn = new Map([...new DOMParser().parseFromString(text, "text/html").querySelectorAll<HTMLElement>("[data-drawing]")].map((el) => [el.dataset.drawing, el.innerHTML]));
      for (const el of empty) el.innerHTML = drawn.get(el.dataset.drawing) ?? "";
    }).catch(() => { /* no line, or gone again: the names and the links are here */ });
    return () => gone.abort();
  }, [page]);
  return null;
}
