"use client";

import { useEffect, useState } from "react";

export function Contents({ headings, label }: {
  headings: { id: string; text: string }[];
  label: string;
}) {
  const [current, setCurrent] = useState(headings[0].id);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const sections = headings.map(({ id }) => document.getElementById(id));
    function update() {
      if (!desktop.matches) return;
      const line = Math.min(200, window.innerHeight / 3);
      let active = headings[0].id;
      for (const section of sections) {
        if (!section) continue;
        if (section.getBoundingClientRect().top > line) break;
        active = section.id;
      }
      setCurrent(active);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings]);

  return (
    <nav className="post-contents" aria-label={label}>
      <p className="post-label">{label}</p>
      <ol>
        {headings.map(({ id, text }) => (
          <li key={id}><a href={`#${id}`} aria-current={current === id ? "location" : undefined}>{text}</a></li>
        ))}
      </ol>
    </nav>
  );
}
