"use client";

/** What the page of components needs the browser for: which kind one is looking at, and the faces of the companies that have come near. */
import { useEffect, useRef, useState, type ReactNode } from "react";

/** The kinds in a row that stays under the header. Plain links to the places below; the one on the screen is marked. */
export function KindNav({ label, kinds }: { label: string; kinds: readonly { id: string; children: ReactNode }[] }) {
  const [at, setAt] = useState<string | null>(null), row = useRef<HTMLElement>(null), ids = kinds.map((k) => k.id).join(" ");
  useEffect(() => {
    // The section that crosses a line a third down the window is the one being looked at.
    const near = new IntersectionObserver((seen) => { for (const { target, isIntersecting } of seen) setAt((now) => (isIntersecting ? target.id : now === target.id ? null : now)); }, { rootMargin: "-33% 0px -66% 0px" });
    for (const id of ids.split(" ")) { const el = document.getElementById(id); if (el) near.observe(el); }
    return () => near.disconnect();
  }, [ids]);
  useEffect(() => {
    // On a phone the row is wider than the window: the marked one is moved into it, and the page itself stays where it is.
    const nav = row.current, on = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: on ? on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2 : 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }, [at]);
  return (
    <nav ref={row} className="cp-kinds" aria-label={label}>
      {kinds.map((k) => <a key={k.id} href={`#${k.id}`} aria-current={k.id === at ? "true" : undefined}>{k.children}</a>)}
    </nav>
  );
}

/** Asks for a company's stylesheets when one of its parts comes near, each once. Until they are here the words stand in this site's own face, in the same place. */
export function FacesNear({ sheets }: { sheets: Readonly<Record<string, readonly string[]>> }) {
  useEffect(() => {
    const asked = new Map<string, HTMLLinkElement>();
    const near = new IntersectionObserver((seen) => {
      for (const { target, isIntersecting } of seen) {
        if (!isIntersecting) continue;
        near.unobserve(target);
        for (const href of sheets[(target as HTMLElement).dataset.brand!] ?? []) {
          if (asked.has(href)) continue;
          asked.set(href, Object.assign(document.createElement("link"), { rel: "stylesheet", href }));
          document.head.append(asked.get(href)!);
        }
      }
    }, { rootMargin: "200px 0px" });
    for (const el of document.querySelectorAll("[data-brand]")) near.observe(el);
    return () => { near.disconnect(); asked.forEach((link) => link.remove()); };
  }, [sheets]);
  return null;
}
