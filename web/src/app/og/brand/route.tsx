import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { ImageResponse } from "next/og";
import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import type { PageLocale } from "@/components/kit/paths";
import { REGISTRY_BY_ID } from "@/data/registry.generated";
import { BRAND_MARK_SVG } from "@/lib/brand-mark.generated";
import { brandPage } from "@/lib/brand-page/page.server";
import { hasKoDetailId, koName } from "@/lib/i18n/ko-detail.server";
import type { TilePicture } from "@/lib/logo-picture.server";
import { survivingReferenceId } from "@/lib/merged-references";
import { loadDetail } from "@/lib/references/detail-loader.server";
import { shareCard, type ShareCard } from "@/lib/share-card/brand.server";
import { fitName, NAME } from "@/lib/share-card/fit";

/**
 * /og/brand?id=<id>&lang=<en|ko>&v=<what is on it>: the share card of a brand's page. Not under /api/, which robots.txt
 * closes to every fetcher that honours it. The card is lib/share-card/brand.server.ts; this only draws it. satori knows
 * neither grid nor avif, webp or a variable font, so logos are turned into PNG here and the faces are the static ones of
 * assets/og (scripts/build-og-fonts.py).
 */
const INK = "#13131a", INK_2 = "#5a5a63", PANEL = "#f3f2f8", RIGHT = 540, LEFT = 512, ROUND = 36;

const root = process.cwd();
const faces = Promise.all(([["Wanted Sans", 600, "WantedSans-600"], ["Wanted Sans", 700, "WantedSans-700"], ["Noto Sans TC", 700, "NotoSansTC-names"]] as const).map(async ([name, weight, file]) => ({ name, weight, style: "normal" as const, data: await readFile(join(root, "assets/og", `${file}.ttf`)) })));

async function png(src: string, width: number, height: number): Promise<string> {
  const file = await readFile(join(root, "public", src));
  const out = await sharp(file, extname(src) === ".svg" ? { density: 300 } : {}).resize({ width: Math.round(width * 2), height: Math.round(height * 2), fit: "contain", background: "#0000" }).png().toBuffer();
  return `data:image/png;base64,${out.toString("base64")}`;
}

const soft = (hex: string | null) => (hex ?? "#8a8a96") + "80";

async function Tile({ tile, glow, side }: { tile: TilePicture; glow: string | null; side: number }) {
  const round = side * 0.27;
  if ("colors" in tile) {
    return (
      <div style={{ display: "flex", flexWrap: "wrap", width: side, height: side, borderRadius: round, overflow: "hidden" }}>
        {tile.colors.map((hex, i, all) => <div key={hex} style={{ width: all.length > 1 ? side / 2 : side, height: all.length > 2 ? side / 2 : side, background: hex, ...(all.length === 3 && i === 2 ? { width: side } : {}) }} />)}
      </div>
    );
  }
  const { src, shape, onInk, flat, wide, shift } = tile.logo;
  const fill = shape === "fill" && !wide;
  const w = wide ? Math.min(side * wide.span, LEFT - side * 0.6) : fill ? side : side * 0.6, h = wide ? w / wide.ratio : fill ? side : side * 0.6;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: wide ? Math.max(side, w + side * 0.6) : side, height: side, borderRadius: flat && fill ? 0 : round, background: onInk ? INK : "#fff", ...(flat ? {} : { boxShadow: `0 0 0 1px rgba(19,19,26,.07), 0 26px 44px -14px ${soft(glow)}` }) }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
      <img src={await png(src, w, h)} width={w} height={h} style={{ ...(fill && !flat ? { borderRadius: round } : {}), ...(shift ? { transform: `translateX(${-shift * w}px)` } : {}) }} />
    </div>
  );
}

const px = (value: string | undefined) => (value && /^[\d.]+px/.test(value) ? parseFloat(value) : null);

/** The recorded button at twice its size, or as large as its place allows. */
function Button({ button }: { button: NonNullable<ShareCard["button"]> }) {
  const { sample: s, label } = button;
  const size = s.fontSize ?? 16, padding = (s.padding ?? "").split(" ");
  const height = px(s.height) ?? size * 1.4 + 2 * (px(padding[0]) ?? 12), side = Math.max(px(padding[1]) ?? px(padding[0]) ?? 0, 24);
  const scale = Math.min(2, 132 / height, 440 / (label.length * size + 2 * side));
  const radius = s.radius.endsWith("%") ? height : (px(s.radius) ?? 0);
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: height * scale, padding: `0 ${side * scale}px`, borderRadius: Math.min(radius, height / 2) * scale, background: s.fill ?? "transparent", color: s.text ?? INK, border: s.borderCss ? s.borderCss.replace(/^[\d.]+px/, (w) => `${parseFloat(w) * scale}px`) : "none", fontSize: size * scale, fontWeight: (s.fontWeight ?? 600) > 600 ? 700 : 600, letterSpacing: "-0.02em" }}>
      {label}
    </div>
  );
}

const GROUND = { dark: INK, soft: PANEL } as const;

async function draw(card: ShareCard) {
  const right = card.button || card.colors.length > 0;
  // Alone on the card, the logo and the name are larger.
  const { lines, size } = fitName(card.name, right ? NAME.beside : NAME.alone, right ? 112 : 148);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "space-between", padding: "56px 56px 56px 72px", background: "#fff", color: INK, fontFamily: "Wanted Sans, Noto Sans TC" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "14px 0" }}>
        {card.tile ? await Tile({ tile: card.tile, glow: card.glow, side: right ? 132 : 156 }) : <div style={{ display: "flex" }} />}
        <div style={{ display: "flex", flexDirection: "column", fontWeight: 700, letterSpacing: "-0.045em" }}>
          {lines.map((line) => <div key={line} style={{ display: "flex", fontSize: size, lineHeight: 1.06 }}>{line}</div>)}
          <div style={{ display: "flex", marginTop: 14, fontSize: 50, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.1, color: INK_2 }}>DESIGN.md</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- as above */}
          <img src={`data:image/svg+xml;base64,${Buffer.from(BRAND_MARK_SVG).toString("base64")}`} width={44} height={44} style={{ marginRight: 14 }} />
          oh-my-design
        </div>
      </div>
      {right ? (
        <div style={{ display: "flex", flexDirection: "column", width: RIGHT, height: 518, padding: 8, borderRadius: 44, background: PANEL }}>
          {card.button ? (
            <div style={{ display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", borderRadius: ROUND, background: card.button.ground ? GROUND[card.button.ground] : "#fff" }}>
              <Button button={card.button} />
              {card.caption ? <div style={{ display: "flex", marginTop: 26, fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em", color: card.button.ground === "dark" ? "#c9c9d2" : INK_2 }}>{card.caption}</div> : null}
            </div>
          ) : null}
          {card.colors.length ? (
            <div style={{ display: "flex", height: card.button ? 150 : 502, marginTop: card.button ? 8 : 0, borderRadius: ROUND, overflow: "hidden" }}>
              {card.colors.map(({ hex, on }, i) => (
                <div key={hex} style={{ display: "flex", flex: i ? 1 : 1.25, alignItems: "flex-end", padding: "22px 0 22px 20px", background: hex, color: on, fontSize: 27, fontWeight: 600, letterSpacing: "-0.01em" }}>{hex}</div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl, id = survivingReferenceId(searchParams.get("id") ?? ""), locale: PageLocale = searchParams.get("lang") === "ko" && hasKoDetailId(id) ? "ko" : "en";
  const detail = REGISTRY_BY_ID[id] ? loadDetail(id) : null;
  if (!detail) return new NextResponse("Unknown brand", { status: 404 });
  const card = shareCard(brandPage(detail, locale === "ko" ? koName(id) : REGISTRY_BY_ID[id].name, locale));
  return new ImageResponse(await draw(card), {
    width: 1200, height: 630, fonts: await faces,
    // An address without `v` (an old share, a guess) may be asked for again tomorrow.
    headers: { "Cache-Control": searchParams.has("v") ? "public, max-age=31536000, immutable" : "public, max-age=3600, s-maxage=86400" },
  });
}
