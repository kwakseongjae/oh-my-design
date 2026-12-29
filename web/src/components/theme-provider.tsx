"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Site-wide client provider. There is no theme switcher and no `.dark` class: whether a page may follow the device
 * into the dark is decided when the site is built (lib/color-scheme.ts), and CSS does the rest (styles/dark.css).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    /* omd:feel — reducedMotion="user" makes every framer-motion component respect
       prefers-reduced-motion (transform/layout animations off, opacity kept). 🟢 a11y SPEC. */
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
  );
}
