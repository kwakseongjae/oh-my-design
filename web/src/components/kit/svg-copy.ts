"use client";

import { useState } from "react";
import { copyText } from "@/lib/clipboard";

/** Copies a stored SVG as text, and says for a moment how it went. */
export function useSvgCopy(href: string, onCopied: () => void) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const copy = async () => {
    const svg = fetch(href).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
    const ok = await (async () => {
      try {
        // Handed over as a promise: Safari allows a press to copy only what it is promised at once.
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": svg.then((text) => new Blob([text], { type: "text/plain" })) })]);
        return true;
      } catch {
        return svg.then((text) => copyText(text), () => false);
      }
    })();
    if (ok) onCopied();
    setState(ok ? "ok" : "fail");
    setTimeout(() => setState("idle"), 1600);
  };
  return { state, copy };
}
