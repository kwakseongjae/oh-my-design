"use client";

/**
 * The canonical DESIGN.md on the brand page: one copy of its text for every button that hands it over, byte for byte as
 * the file is. It comes with the page, because a browser lets a press copy only what is already there. The closed line at
 * the foot of the page is drawn from the same string; /<id>/design.md is its address.
 */
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import { Icon } from "@/components/kit/icons";
import { fullText } from "@/lib/brand-page/full-text";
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

/** The whole file as it reads, closed until somebody opens it. It is in the page either way: for a search, and for a find in the page. */
export function FullDoc({ title }: { title: string }) {
  const doc = useContext(Doc);
  const text = useMemo(() => fullText(doc?.md ?? ""), [doc?.md]);
  return (
    <section aria-labelledby="full-heading">
      <details className="bp-full">
        <summary><h2 id="full-heading">{title}</h2><Icon name="open" /></summary>
        {/* A box that scrolls has to be reachable by keyboard. */}
        <div lang="en" role="region" aria-labelledby="full-heading" tabIndex={0}>{text}</div>
      </details>
    </section>
  );
}
