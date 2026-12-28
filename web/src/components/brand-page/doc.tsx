"use client";

/**
 * The canonical DESIGN.md on the brand page: one copy of its text, shared by everything that needs it. The page shows it
 * (all of it is in the HTML; CSS folds it), copies it and saves it, byte for byte as the file is.
 */
import { createContext, Fragment, useContext, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { CopyButton, type CopyLabels } from "@/components/brand-a/copy-button";
import { Icon } from "@/components/kit/icons";
import { trackExport, trackMdViewToggle } from "@/lib/design-systems/analytics";

const Doc = createContext<{ reference: string; md: string; open: boolean; setOpen: (open: boolean) => void } | null>(null);
function useDoc() {
  const doc = useContext(Doc);
  if (!doc) throw new Error("DocProvider is missing");
  return doc;
}

export function DocProvider({ reference, md, children }: { reference: string; md: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const value = useMemo(() => ({ reference, md, open, setOpen }), [reference, md, open]);
  return <Doc value={value}>{children}</Doc>;
}

export function CopyDoc({ labels }: { labels: CopyLabels }) {
  const { reference, md } = useDoc();
  return <CopyButton text={() => md} labels={labels} icon className="kit-pill kit-pill-line" onCopied={() => trackExport({ reference, channel: "copy" })} />;
}

export function DownloadDoc({ label }: { label: string }) {
  const { reference, md } = useDoc();
  return (
    <button
      type="button"
      className="kit-pill kit-pill-line"
      onClick={() => {
        const url = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = "DESIGN.md";
        a.click();
        URL.revokeObjectURL(url);
        trackExport({ reference, channel: "download" });
      }}
    >
      <Icon name="down" />
      {label}
    </button>
  );
}

const slug = (title: string) => "doc-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Opens the file at one of its sections. Without scripts it is a link to the folded text. */
export function DocLink({ section, label }: { section: string; label: string }) {
  const { reference, setOpen } = useDoc();
  const id = slug(section);
  return (
    <a
      className="kit-pill kit-pill-line kit-pill-small"
      href={`#${id}`}
      onClick={(event) => {
        event.preventDefault();
        // The text has to be open before there is somewhere to go.
        flushSync(() => setOpen(true));
        document.getElementById(id)?.scrollIntoView({ block: "start" });
        trackMdViewToggle({ reference, view: "markdown" });
      }}
    >
      {label}
      <Icon name="arrow" />
    </a>
  );
}

export function DocToggle({ labels }: { labels: { open: string; close: string } }) {
  const { reference, open, setOpen } = useDoc();
  return (
    <button
      type="button"
      className="kit-pill kit-pill-line kit-pill-small"
      aria-expanded={open}
      aria-controls="design-md"
      onClick={() => {
        setOpen(!open);
        if (!open) trackMdViewToggle({ reference, view: "markdown" });
      }}
    >
      {open ? labels.close : labels.open}
    </button>
  );
}

interface Piece { heading?: { level: 2 | 3; id?: string }; text: string }

/** The file cut at its second and third level headings, outside code fences. Joined again it is the same text. */
export function piecesOf(md: string): Piece[] {
  const out: Piece[] = [];
  let fence = false, plain = "";
  const flush = () => { if (plain) out.push({ text: plain }); plain = ""; };
  for (const line of md.split(/(?<=\n)/)) {
    if (/^ {0,3}(```|~~~)/.test(line)) fence = !fence;
    const h = fence ? null : /^(##|###) (.*?)[ \t]*(\r?\n)?$/.exec(line);
    if (!h) { plain += line; continue; }
    flush();
    const end = h[3] ?? "";
    out.push({ heading: { level: h[1].length as 2 | 3, ...(h[1].length === 2 ? { id: slug(h[2]) } : {}) }, text: line.slice(0, line.length - end.length) });
    plain = end;
  }
  flush();
  return out;
}

/** The file as it is written. Folded, it starts at its first section; opened, its values come first, as in the file. */
export function FullText() {
  const { md, open } = useDoc();
  const pieces = useMemo(() => piecesOf(md), [md]);
  const first = Math.max(0, pieces.findIndex((p) => p.heading?.level === 2));
  const render = (list: Piece[]) => list.map((p, i) => {
    if (!p.heading) return <Fragment key={i}>{p.text}</Fragment>;
    const H = p.heading.level === 2 ? "h3" : "h4";
    return <H key={i} id={p.heading.id}>{p.text}</H>;
  });
  return (
    <div id="design-md" className="kit-card bp-doc kit-mono" lang="en" data-open={open || undefined}>
      <span hidden={!open}>{render(pieces.slice(0, first))}</span>
      {render(pieces.slice(first))}
    </div>
  );
}
