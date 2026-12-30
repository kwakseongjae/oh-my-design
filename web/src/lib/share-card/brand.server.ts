/**
 * The picture a shared link to a brand's page shows (owner-approved mock-up, 2026-12-30): the logo and the name, the main
 * button and three colours. All of it comes from the model the page is drawn with, so every value on it is on the page.
 * What the file does not have is left out: a brand with no button and no colour is its logo and its name.
 */
import { createHash } from "node:crypto";
import { BRAND_PAGE_COPY } from "@/components/brand-page/copy";
import type { PageLocale } from "@/components/kit/paths";
import { mainButton, mainSample } from "@/lib/brand-page/description";
import { groundFor } from "@/lib/brand-page/ground";
import { TEXT, type BrandPageModel } from "@/lib/brand-page/page.server";
import { labelOf, type ComponentSample } from "@/lib/brand-page/recorded";
import { contrastRatio } from "@/lib/contrast";
import { tileFor, type TilePicture } from "@/lib/logo-picture.server";

export interface ShareCard {
  name: string;
  tile: TilePicture | null;
  /** The brand's main colour, for the light under its logo. */
  glow: string | null;
  button: { sample: ComponentSample; label: string; ground: "dark" | "soft" | undefined } | null;
  caption: string | null;
  colors: { hex: string; on: string }[];
}

const CAPTION = {
  en: { height: (v: string) => `Button ${v}`, corners: (v: string) => `corners ${v}`, pill: "pill" },
  ko: { height: (v: string) => `버튼 ${v}`, corners: (v: string) => `모서리 ${v}`, pill: "알약 모양" },
} as const satisfies Record<PageLocale, unknown>;

export function shareCard(page: BrandPageModel): ShareCard {
  const sample = mainSample(page), size = mainButton(page), t = CAPTION[page.locale];
  const lead = page.facts.find((f) => f.kind === "lead")?.hex ?? null;
  // A white chip would not show on the card.
  const seen = page.strip.filter((c) => contrastRatio(c.hex, "#ffffff") > 1.06);
  const text = seen.slice(1).find((c) => TEXT.test(c.name)), rest = seen.slice(1).filter((c) => c !== text);
  const colors = [seen[0], rest[0], text ?? rest[1]].filter(Boolean);
  return {
    // A second name in brackets, in a script the card's typeface does not have, stays on the page.
    name: page.name.replace(/ \([^)]*[\u3040-\u30ff\u3400-\u9fff][^)]*\)$/, ""), tile: tileFor(page.id), glow: lead,
    button: sample && { sample, label: labelOf(sample, BRAND_PAGE_COPY[page.locale].parts.sample.main), ground: groundFor(sample) },
    caption: size && [size.height && t.height(size.height), size.pill ? t.pill : size.corners && t.corners(size.corners)].filter(Boolean).join(", "),
    colors: colors.map(({ hex, on }) => ({ hex, on })),
  };
}

/** Raised when the drawing itself changes, so that every address does too. */
const DRAWING = 1;
/** The address names what is on the card: a new value is a new address, and no copy of the old picture is kept anywhere. */
export function shareCardUrl(page: BrandPageModel): string {
  const v = createHash("sha256").update(JSON.stringify([DRAWING, shareCard(page)])).digest("hex").slice(0, 10);
  return `/og/brand?id=${page.id}&lang=${page.locale}&v=${v}`;
}
