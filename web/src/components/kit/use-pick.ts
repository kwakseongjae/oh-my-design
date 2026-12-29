"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

/**
 * One of several things to choose (role="radiogroup"): one stop for Tab, arrow keys move and choose. The place is kept here,
 * or by the caller, who then passes `held` (-1: what is chosen is not among these).
 */
export function usePick(count: number, start: number, onPick?: (index: number, by: "press" | "arrow") => void, held?: number) {
  const [own, setAt] = useState(start);
  const at = held ?? own;
  const refs = useRef<(HTMLElement | null)[]>([]);
  const pick = (index: number, by: "press" | "arrow") => {
    setAt(index);
    onPick?.(index, by);
  };
  const group = {
    role: "radiogroup" as const,
    onKeyDown: (event: KeyboardEvent) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!step || !refs.current.includes(event.target as HTMLElement)) return;
      event.preventDefault();
      const next = (Math.max(at, 0) + step + count) % count;
      pick(next, "arrow");
      refs.current[next]?.focus();
    },
  };
  const common = (index: number) => ({
    ref: (el: HTMLElement | null) => { refs.current[index] = el; },
    role: "radio" as const,
    "aria-checked": index === at,
    tabIndex: index === Math.max(at, 0) ? 0 : -1,
  });
  const option = (index: number) => ({ ...common(index), type: "button" as const, onClick: () => pick(index, "press") });
  /** The same choice as a link: without scripts, or in a new tab, it leads to the page of what it stands for. */
  const link = (index: number) => ({
    ...common(index),
    onClick: (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      pick(index, "press");
    },
    onKeyDown: (event: KeyboardEvent) => { if (event.key === " ") { event.preventDefault(); pick(index, "press"); } },
  });
  return { at, setAt, group, option, link };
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
