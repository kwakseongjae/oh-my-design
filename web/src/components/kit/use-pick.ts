"use client";

import { useRef, useState, type KeyboardEvent } from "react";

/** One of several things to choose (role="radiogroup"): one stop for Tab, arrow keys move and choose. */
export function usePick(count: number, start: number, onPick?: (index: number, by: "press" | "arrow") => void) {
  const [at, setAt] = useState(start);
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
      const next = (at + step + count) % count;
      pick(next, "arrow");
      refs.current[next]?.focus();
    },
  };
  const option = (index: number) => ({
    ref: (el: HTMLButtonElement | null) => { refs.current[index] = el; },
    type: "button" as const,
    role: "radio" as const,
    "aria-checked": index === at,
    tabIndex: index === at ? 0 : -1,
    onClick: () => pick(index, "press"),
  });
  return { at, setAt, group, option };
}
