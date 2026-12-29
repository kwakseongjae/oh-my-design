"use client";

import { useRef, useState, type KeyboardEvent } from "react";

/**
 * One of several things to choose (role="radiogroup"): one stop for Tab, arrow keys move and choose. The place is kept here,
 * or by the caller, who then passes `held` (-1: what is chosen is not among these).
 */
export function usePick(count: number, start: number, onPick?: (index: number, by: "press" | "arrow") => void, held?: number) {
  const [own, setAt] = useState(start);
  const at = held ?? own;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (index: number, by: "press" | "arrow") => {
    setAt(index);
    onPick?.(index, by);
  };
  const group = {
    role: "radiogroup" as const,
    onKeyDown: (event: KeyboardEvent) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!step || !refs.current.includes(event.target as HTMLButtonElement)) return;
      event.preventDefault();
      const next = (Math.max(at, 0) + step + count) % count;
      pick(next, "arrow");
      refs.current[next]?.focus();
    },
  };
  const option = (index: number) => ({
    ref: (el: HTMLButtonElement | null) => { refs.current[index] = el; },
    type: "button" as const,
    role: "radio" as const,
    "aria-checked": index === at,
    tabIndex: index === Math.max(at, 0) ? 0 : -1,
    onClick: () => pick(index, "press"),
  });
  return { at, setAt, group, option };
}

/** Read on arrival, anchor navigation and history traversal. An invalid escape selects nothing. */
export function watchHash(onChange: (hash: string) => void) {
  const read = () => {
    let hash = "";
    try {
      hash = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      // A truncated percent escape is not a field, company or agent.
    }
    onChange(hash);
  };
  read();
  window.addEventListener("hashchange", read);
  window.addEventListener("popstate", read);
  return () => {
    window.removeEventListener("hashchange", read);
    window.removeEventListener("popstate", read);
  };
}
