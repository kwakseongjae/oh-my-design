/**
 * Editorial selections for the landing. Only the choice of companies is
 * curated here; every value shown for them (colour, radius, weight, dates,
 * counts, tokens) is resolved from the generated registry + verification
 * graph at build time (lib/landing-a/data.server.ts). An id that stops
 * qualifying (no longer verified, no claimed colour) is dropped and the
 * slot is refilled from the same region, never shown with a guessed value.
 */

import type { TypePick } from "./resolve";

/* Round 5: the cap set moved to data/hero-caps.json (per locale) and brand/pale is now
 * computed from the logo fills (lib/landing-a/caps.ts) — the same nine Korean logo caps,
 * plus three native-glyph caps of verified JP refs on /ja and TW refs on /zh-tw until
 * their genuine logos are stored. */

/**
 * "From DESIGN.md to screen" picker: seven verified companies. Chips show the genuine logo
 * from brand-svg.json where one is stored (toss, karrot, kakaobank, banksalad, freee — every
 * sample-screen slot resolved). Round 8: freee (JP, full coverage after the measured button
 * backfill, official logo) opens /ja; line stays (official icon, flat chip only — risk_tier
 * high; its unresolved slots render as silent defaults); thsr (TW, glyph chip: its one
 * official file is a lockup with a wide margin, unreadable at 20px) opens /zh-tw since 2026-12-30,
 * when 104, which did, left the catalogue.
 */
export const GEN_UI_IDS = ["toss", "karrot", "kakaobank", "banksalad", "freee", "line", "thsr"] as const;

/** Where a company's primary button is ambiguous, the component the reference names as its product button. */
export const GEN_UI_PREFERRED_BUTTON: Readonly<Record<string, string>> = {
  toss: "tds-button",
  line: "box-button-primary",
};

/**
 * The sizes a sample screen is set in, where a reference names its steps by number or by purpose and the resolver's names
 * (h3, body, body-small) find nothing. Karrot's are SEED V3's own names: the sample is as wide as a phone, and SEED titles
 * a phone screen with screenTitle (26px bold); 28px and up are for wider screens.
 */
export const GEN_UI_PREFERRED_TYPE: Readonly<Record<string, TypePick>> = {
  karrot: { head: "screenTitle", bod: "articleBody", small: "articleNote" },
};

/**
 * Round 11: the card each company's sample screen is drawn on, named by the reference itself.
 * Karrot's is the web feed listing card (transparent, 0px), not the higher-scoring flag-menu
 * popover; the others are the only card component their reference claims, pinned so a new
 * component cannot silently take the slot. Toss and LINE name none (Toss falls back to its
 * claimed surface colour and rounded.md; LINE's card is absent and its chat list draws none).
 */
export const GEN_UI_PREFERRED_CARD: Readonly<Record<string, string>> = {
  karrot: "listing-card",
  kakaobank: "link-row",
  banksalad: "safety-card",
  freee: "segment-card",
};

/**
 * Round 11 (owner #11): each company gets a sample of its main product, drawn only from the
 * tokens its reference claims (components/brand-a/journey/screens.tsx).
 */
export type ScreenKind = "transfer" | "listing" | "account" | "assets" | "ledger" | "trips" | "chats";

/**
 * The OmD prop beside each sample screen (lib/landing-a/props.ts): a generic object OmD made, never a
 * brand asset, so it sits on the stage outside the brand's screen. Until the props manifest holds an
 * id, nothing is drawn in its place.
 */
export const GEN_UI_PROP = {
  toss: "coin",
  karrot: "parcel-box",
  kakaobank: "piggy-bank",
  banksalad: "chart-bars",
  freee: "receipt",
  line: "chat-bubble",
  thsr: "check-badge",
} as const;
export const GEN_UI_SCREEN: Readonly<Record<(typeof GEN_UI_IDS)[number], ScreenKind>> = {
  toss: "transfer",
  karrot: "listing",
  kakaobank: "account",
  banksalad: "assets",
  freee: "ledger",
  line: "chats",
  thsr: "trips",
};

/** Opening company of the gen-UI section per locale region. */
export const GEN_UI_FIRST = { KR: "toss", JP: "freee", TW: "thsr" } as const;

/** Region order follows each locale's own heading. */
export const REGION_ORDER = {
  en: ["KR", "TW", "JP", "CN"],
  ko: ["KR", "TW", "JP", "CN"],
  ja: ["JP", "KR", "TW", "CN"],
  "zh-tw": ["TW", "KR", "JP", "CN"],
} as const;

