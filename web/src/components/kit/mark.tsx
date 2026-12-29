import type { CSSProperties } from "react";
import { centred } from "./centred";
import type { LogoPicture } from "@/lib/logo-picture.server";

/**
 * A logo on its tile, with the tile's outline echoed behind it: a brand page's first screen. The picture is shown as
 * delivered: upright, sharp, in its own colours; only the tile and the echo are ours, and a company that allows no
 * effect gets neither. Decoration beside a printed name, so it is hidden from assistive technology. The place sets the
 * size (--size, kit.css).
 */
export function Mark({ logo }: { logo: LogoPicture }) {
  return (
    <span className="kit-mark" data-wide={logo.wide ? true : undefined} style={logo.wide ? ({ "--span": logo.wide.span, "--ratio": logo.wide.ratio } as CSSProperties) : undefined} aria-hidden="true">
      {logo.flat ? null : <><i /><i /><i /><i /></>}
      <span className="kit-tile" data-shape={logo.shape} data-ink={logo.onInk} data-flat={logo.flat}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a stored mark, drawn as delivered */}
        <img src={logo.src} alt="" decoding="async" style={centred(logo.shift)} />
      </span>
    </span>
  );
}
