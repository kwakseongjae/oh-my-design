"use client";

import { useState } from "react";
import { Icon } from "@/components/kit/icons";
import { copyText } from "@/lib/clipboard";

export interface CopyLabels {
  copy: string;
  copied: string;
  failed: string;
}

/** Copies a text and says so in its own label for a moment. The label is the button's name, so it is read aloud. */
export function CopyButton({ text, labels, className = "sq-copy", icon = false, onCopied, ...rest }: {
  /** The text, or how to get it when it is large and already on the page. */
  text: string | (() => string);
  labels: CopyLabels;
  className?: string;
  icon?: boolean;
  /** After a copy that worked: the caller's analytics. */
  onCopied?: () => void;
  "aria-label"?: string;
}) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const label = state === "ok" ? labels.copied : state === "fail" ? labels.failed : labels.copy;
  return (
    <button
      type="button"
      className={`${className}${state === "ok" ? " sq-ok" : ""}`}
      data-copy={typeof text === "string" ? text : undefined}
      onClick={async (event) => {
        const ok = await copyText(typeof text === "string" ? text : text(), { restoreTarget: event.currentTarget, onSuccess: onCopied });
        setState(ok ? "ok" : "fail");
        setTimeout(() => setState("idle"), 1600);
      }}
      aria-label={state === "idle" ? rest["aria-label"] : undefined}
    >
      {icon ? <Icon name={state === "ok" ? "check" : "copy"} /> : null}
      <span aria-live="polite">{label}</span>
    </button>
  );
}
