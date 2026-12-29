import type { CSSProperties } from "react";
import Link from "next/link";
import { centred } from "./centred";
import type { TilePicture } from "@/lib/logo-picture.server";

export interface BrandCardData {
  id: string;
  name: string;
  /** `lang` of the name when it is not the page's. */
  nameLang?: string;
  /** What people use it for (data/brand-fields.ts). */
  kind: string;
  href: string;
  tile: TilePicture | null;
}

/** The logo as delivered, or the recorded colours of a company without one, on a tile in the corner of a card. */
export function CornerTile({ picture }: { picture: TilePicture }) {
  if ("colors" in picture) return <span className="kit-lt"><u>{picture.colors.map((hex) => <i key={hex} style={{ background: hex }} />)}</u></span>;
  const { logo } = picture;
  return (
    <span className="kit-lt" data-shape={logo.shape} data-ink={logo.onInk} data-flat={logo.flat}>
      {/* eslint-disable-next-line @next/next/no-img-element -- its own colours as a glow, seen only on approach */}
      {logo.flat ? null : <img className="kit-glow" src={logo.src} alt="" loading="lazy" decoding="async" />}
      {/* eslint-disable-next-line @next/next/no-img-element -- a stored mark, drawn as delivered */}
      <img src={logo.src} alt="" loading="lazy" decoding="async" style={centred(logo.shift)} />
    </span>
  );
}

export const Rings = () => <span className="kit-rings"><i /><i /><i /></span>;

/** A brand on a cell: its name, what it is for, and its logo, grey until somebody comes near. */
export function BrandCard({ brand }: { brand: BrandCardData }) {
  const wide = brand.tile && "logo" in brand.tile ? brand.tile.logo.wide : undefined;
  return (
    <Link className="kit-card kit-brand" href={brand.href} prefetch={false} data-wide={wide ? true : undefined} style={wide ? ({ "--span": wide.span } as CSSProperties) : undefined}>
      <b lang={brand.nameLang}>{brand.name}</b>
      <small>{brand.kind}</small>
      {brand.tile ? <>{"logo" in brand.tile && brand.tile.logo.flat ? null : <Rings />}<CornerTile picture={brand.tile} /></> : null}
    </Link>
  );
}

/** A field on a cell, with three of its companies. */
export function FieldCard({ name, count, faces, href, on }: { name: string; count: string; faces: readonly TilePicture[]; href: string; on?: boolean }) {
  return (
    <a className="kit-card kit-brand kit-pick" data-field="true" href={href} aria-current={on || undefined}>
      <b>{name}</b>
      <small>{count}</small>
      <Rings />
      {faces.map((picture, i) => <CornerTile key={i} picture={picture} />)}
    </a>
  );
}
