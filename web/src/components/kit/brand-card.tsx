import type { CSSProperties } from "react";
import Link from "next/link";
import type { TilePicture } from "@/lib/logo-picture.server";
import { bestTextOn } from "@/lib/contrast";
import { Mark } from "./mark";

export interface BrandCardData {
  id: string;
  name: string;
  /** `lang` of the name when it is not the page's. */
  nameLang?: string;
  kind: string;
  href: string;
  /** The reference's own colour: the glow, or the ground of the colour card. */
  color: string;
  palette: readonly string[];
  tile: TilePicture | null;
}

/** A brand on a white card: its kind, up to four of its colours, its mark over a glow of its colour. */
export function BrandCard({ brand }: { brand: BrandCardData }) {
  const wide = brand.tile && "logo" in brand.tile ? brand.tile.logo.wide : undefined;
  return (
    <Link className="kit-card kit-brand" href={brand.href} prefetch={false} style={{ "--c": brand.color } as CSSProperties}>
      <b lang={brand.nameLang}>{brand.name}</b>
      <small>{brand.kind}</small>
      <span className="kit-dots" data-beside={wide ? true : undefined} style={wide ? ({ "--span": wide.span } as CSSProperties) : undefined} aria-hidden="true">
        {brand.palette.slice(0, 4).map((hex) => <i key={hex} style={{ background: hex }} />)}
      </span>
      {brand.tile ? <Mark picture={brand.tile} /> : null}
    </Link>
  );
}

/** The same brand on its own colour, with the value under it. */
export function ColourCard({ brand }: { brand: BrandCardData }) {
  return (
    <Link className="kit-card kit-colour" href={brand.href} prefetch={false} style={{ "--c": brand.color, "--on": bestTextOn(brand.color) } as CSSProperties}>
      <span className="kit-colour-s">{brand.tile ? <Mark picture={brand.tile} /> : null}</span>
      <b lang={brand.nameLang}>{brand.name}</b>
      <small>{brand.kind}</small>
      <code>{brand.color}</code>
    </Link>
  );
}
