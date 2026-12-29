"use client";

/**
 * The canonical DESIGN.md on the brand page: one copy of its text for every button that hands it over, byte for byte as
 * the file is. It comes with the page, because a browser lets a press copy only what is already there. The page does not
 * show it (owner, 2026-12-29); /<id>/design.md is its address.
 */
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import { trackExport } from "@/lib/design-systems/analytics";

const Doc = createContext<{ reference: string; md: string } | null>(null);

export function DocProvider({ reference, md, children }: { reference: string; md: string; children: ReactNode }) {
  const value = useMemo(() => ({ reference, md }), [reference, md]);
  return <Doc value={value}>{children}</Doc>;
}

export function CopyDoc({ labels }: { labels: CopyLabels }) {
  const doc = useContext(Doc);
  if (!doc) throw new Error("DocProvider is missing");
  return <CopyButton text={() => doc.md} labels={labels} icon className="kit-pill kit-pill-primary" onCopied={() => trackExport({ reference: doc.reference, channel: "copy" })} />;
}
