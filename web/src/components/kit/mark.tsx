import type { CSSProperties } from "react";
import type { LogoPicture, TilePicture } from "@/lib/logo-picture.server";

/**
 * A logo on its tile, with the tile's outline echoed behind it. The picture is shown as delivered: upright, sharp, in
 * its own colours; only the tile, the plate and the echo are ours. Decoration beside a printed name, so it is hidden
 * from assistive technology. The place sets the size (--size, kit.css).
 */
export function Mark({ picture, app = false }: { picture: TilePicture; /** An app icon, already a tile: it covers ours. */ app?: boolean }) {
  const logo: LogoPicture | null = "logo" in picture ? picture.logo : null;
  return (
    <span className="kit-mark" data-wide={logo?.wide ? true : undefined} style={logo?.wide ? ({ "--span": logo.wide.span, "--ratio": logo.wide.ratio } as CSSProperties) : undefined} aria-hidden="true">
      <i /><i /><i />
      <span className="kit-tile" data-shape={logo?.shape} data-ink={logo?.onInk} data-app={app || undefined}>
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- a stored mark, drawn as delivered
          <img src={logo.src} alt="" decoding="async" />
        ) : (
          <span className="kit-colors">{"colors" in picture ? picture.colors.map((hex) => <u key={hex} style={{ background: hex }} />) : null}</span>
        )}
      </span>
    </span>
  );
}
