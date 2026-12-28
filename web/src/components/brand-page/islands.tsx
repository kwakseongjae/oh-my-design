"use client";

/** The small parts of the brand page that need the browser. Everything else on it is rendered once, on the server. */
import { useEffect, useState, type ReactNode } from "react";
import { copyText } from "@/lib/clipboard";
import { trackDetailView, trackExternalClick } from "@/lib/design-systems/analytics";
import type { StripColor } from "@/lib/brand-page/page.server";
import { trackLogoDownload } from "./analytics";

/** Counts the visit once, and loads the web fonts the samples are set in after the page is up. */
export function PageStart({ reference, stylesheets }: { reference: string; stylesheets: readonly string[] }) {
  useEffect(() => trackDetailView({ reference, referrer: document.referrer }), [reference]);
  const hrefs = stylesheets.join("|");
  useEffect(() => {
    const links = (hrefs ? hrefs.split("|") : []).map((href) => {
      const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href });
      document.head.appendChild(link);
      return link;
    });
    return () => links.forEach((link) => link.remove());
  }, [hrefs]);
  return null;
}

/** The colours side by side; a press copies the value. */
export function ColorStrip({ colors, copied }: { colors: readonly (StripColor & { copy: string })[]; copied: string }) {
  const [done, setDone] = useState<string | null>(null);
  return (
    <div className="bp-strip kit-num" data-n={colors.length}>
      {colors.map((c) => (
        <button
          key={c.name}
          type="button"
          style={{ background: c.hex, color: c.on }}
          data-lead={c.lead || undefined}
          title={c.name}
          aria-label={c.copy}
          onClick={async (event) => {
            if (!(await copyText(c.hex, { restoreTarget: event.currentTarget }))) return;
            setDone(c.name);
            setTimeout(() => setDone((name) => (name === c.name ? null : name)), 1400);
          }}
        >
          <b lang={c.labelLang}>{c.label}</b>
          <span aria-live="polite">{done === c.name ? copied : c.hex}</span>
        </button>
      ))}
    </div>
  );
}

export function OfficialLink({ reference, href, children }: { reference: string; href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackExternalClick(reference)}>{children}</a>;
}

export function LogoDownload({ reference, variant, href, name, children }: { reference: string; variant: string; href: string; name: string; children: ReactNode }) {
  return <a href={href} download={name} aria-label={name} onClick={() => trackLogoDownload({ reference, variant })}>{children}</a>;
}
