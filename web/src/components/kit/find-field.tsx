"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { Icon } from "./icons";

/** The search field of a page that lists companies. "/" reaches it from anywhere on the page. */
export function FindField({ label, clear, value, onValue, ...input }: { label: string; clear: string; value: string; onValue: (value: string) => void } & Omit<ComponentProps<"input">, "value" | "onChange" | "ref">) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || (event.target as Element).closest?.("input,textarea,select,[contenteditable]")) return;
      event.preventDefault();
      field.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <label className="kit-find">
      <Icon name="search" />
      <input ref={field} type="search" aria-label={label} placeholder={label} autoComplete="off" spellCheck={false} value={value} onChange={(event) => onValue(event.target.value)} {...input} />
      {value ? <button type="button" aria-label={clear} onClick={() => { onValue(""); field.current?.focus(); }}><Icon name="close" /></button> : <kbd aria-hidden="true">/</kbd>}
    </label>
  );
}
