/**
 * Landing gen-UI / keycap resolvers vs. every reference in the registry.
 *
 * The concept-A prototype reported "not in source" three times for values the
 * reference did claim (Apple's card radius, freee/THSR/Linear/Apple faces),
 * because each slot read one fixed key. The oracle below is deliberately wider
 * than the resolver's ordered key lists: if ANY claimed key could fill a slot
 * and the resolver still reports it missing, that is a false-missing and the
 * test fails.
 *
 * The second half pins the cases that are truly missing (no claimed key at
 * all) for the companies the landing shows, so a resolver change that starts
 * inventing values fails too.
 */
import { describe, expect, it } from "vitest";
import { REGISTRY } from "@/data/registry.generated";
import { REFERENCE_VERIFICATION_BY_ID } from "@/data/reference-verification.generated";
import { GEN_UI_IDS, GEN_UI_PREFERRED_BUTTON, GEN_UI_PREFERRED_CARD, GEN_UI_PREFERRED_TYPE } from "@/lib/landing-a/picks";
import { NON_UI_FACE_RE, num, resolveSlots, type ResolvedSlots, type TokensLike } from "@/lib/landing-a/resolve";

type Slot = "canvas" | "fg" | "body" | "primary" | "head" | "bod" | "btn" | "surface" | "sr" | "face";
const HEX = /^#[0-9a-f]{6}$/i;

/** Claimed keys that could fill each slot — wider than the resolver on purpose. */
function oracle(tokens: TokensLike | undefined, claims: Record<string, unknown>): Record<Slot, string[]> {
  const t = tokens ?? {};
  const has = (p: string) => p in claims;
  const C = t.colors ?? {};
  const colorKeys = (re: RegExp, not?: RegExp) =>
    Object.keys(C).filter((k) => re.test(k) && !(not && not.test(k)) && typeof C[k] === "string" && HEX.test(C[k].trim()) && has(`tokens.colors.${k}`));
  const T = (t.typography ?? {}) as Record<string, unknown>;
  const tiers = (re: RegExp) =>
    Object.entries(T)
      .filter(([k, o]) => k !== "family" && re.test(k) && o && typeof o === "object")
      .filter(([k, o]) => num((o as Record<string, unknown>).size) != null && num((o as Record<string, unknown>).weight) != null && has(`tokens.typography.${k}.size`) && has(`tokens.typography.${k}.weight`))
      .map(([k]) => k);
  const comps = Object.entries(t.components ?? {}).filter(([, o]) => o && typeof o === "object") as [string, Record<string, unknown>][];
  const RD = t.rounded ?? {};
  const FM = (T.family ?? {}) as Record<string, unknown>;
  return {
    canvas: colorKeys(/^(canvas|background|bg|page|page-bg|page-background|white|surface-base|base)$/),
    fg: colorKeys(/^(foreground|fg|ink|text|text-primary|text-default|text-strong|on-background|on-surface|heading|black|portal-ink)$/),
    body: colorKeys(/^(body|body-text|text-body|text-secondary|secondary-text|text-subtle|subtle-text|muted|text-muted|secondary)$/),
    primary: colorKeys(/^(primary|brand|brand-.*|accent|action|.*-action|cta|main|key)$/, /^on-/),
    head: tiers(/h1|h2|h3|heading|headline|title|display|section|subhead/),
    bod: tiers(/^body|paragraph|^p$|^text(-md|-base)?$|copy|^base$/),
    btn: comps.filter(([k, o]) => o.type === "button" && typeof o.bg === "string" && HEX.test(o.bg.trim()) && has(`tokens.components.${k}.bg`)).map(([k]) => k),
    surface: [
      ...comps.filter(([k, o]) => o.type === "card" && typeof o.bg === "string" && has(`tokens.components.${k}.bg`)).map(([k]) => `components.${k}.bg`),
      ...colorKeys(/^(surface|surface-1|card|card-bg|surface-subtle|subtle|utility-surface|surface-secondary|surface-tint|surface-gray|layer|panel|container)$/),
    ],
    sr: [
      ...comps.filter(([k, o]) => o.type === "card" && num(o.radius) != null && has(`tokens.components.${k}.radius`)).map(([k]) => `components.${k}.radius`),
      ...Object.keys(RD).filter((k) => typeof RD[k] === "number" && has(`tokens.rounded.${k}`) && /card|surface|tile|container|panel|^md$|dialog|modal|sheet|popup|popover/.test(k)),
    ],
    face: Object.keys(FM).filter((k) => typeof FM[k] === "string" && (FM[k] as string).trim() && has(`tokens.typography.family.${k}`) && !NON_UI_FACE_RE.test(k)),
  };
}

function missing(s: ResolvedSlots): Slot[] {
  const out: Slot[] = [];
  for (const k of ["canvas", "fg", "body", "primary", "head", "bod", "btn", "surface", "sr"] as const) if (!s[k]) out.push(k);
  if (!s.famT && !s.famD) out.push("face");
  return out;
}

const ALL = REGISTRY.map((r) => {
  const ver = REFERENCE_VERIFICATION_BY_ID[r.id];
  const slots = resolveSlots(r.tokens as TokensLike, ver);
  return { id: r.id, slots, miss: missing(slots), oracle: oracle(r.tokens as TokensLike, (ver?.claims ?? {}) as Record<string, unknown>) };
});

describe("landing slot resolvers", () => {
  it("runs over every reference in the registry", () => {
    expect(ALL.length).toBe(REGISTRY.length);
    expect(ALL.length).toBeGreaterThanOrEqual(500);
  });

  it("never reports a slot missing while a matching claimed key exists", () => {
    const falseMissing: string[] = [];
    for (const r of ALL) for (const slot of r.miss) if (r.oracle[slot].length) falseMissing.push(`${r.id}.${slot} ← ${r.oracle[slot].join(", ")}`);
    expect(falseMissing).toEqual([]);
  });

  it("only resolves values that carry a claim", () => {
    for (const r of ALL) {
      const ver = REFERENCE_VERIFICATION_BY_ID[r.id];
      const claims = ver?.claims ?? {};
      const s = r.slots;
      for (const c of [s.canvas, s.fg, s.body, s.primary, s.surface, s.sr, s.cardBorder, s.famT, s.famD]) {
        if (c) expect(`tokens.${c.k}` in claims, `${r.id} ${c.k}`).toBe(true);
      }
      if (s.btn) expect(`tokens.components.${s.btn.k}.bg` in claims, `${r.id} btn`).toBe(true);
    }
  });

  /* Truly missing for the gen-UI companies: no claimed key exists, so the screen shows a
     dashed "not in source" tag. Verified against each DESIGN.md (NOTES.md rounds 5b/5c). */
  const KNOWN_TRULY_MISSING: Record<string, { slots: Slot[]; button?: ("height" | "pad" | "fs" | "radius")[] }> = {
    toss: { slots: [] },
    line: { slots: ["surface", "sr"], button: ["pad", "fs"] },
    pixiv: { slots: ["sr"] },
    freee: { slots: [], button: [] },
    thsr: { slots: ["surface"] },
    apple: { slots: [] },
  };

  it("pins the truly-missing slots of the companies the landing shows", () => {
    for (const [id, want] of Object.entries(KNOWN_TRULY_MISSING)) {
      const r = ALL.find((x) => x.id === id);
      expect(r, id).toBeTruthy();
      const core = r!.miss.filter((m) => ["surface", "sr", "face", "btn"].includes(m));
      expect(core.sort(), `${id} missing`).toEqual([...want.slots].sort());
      if (want.button) {
        const b = r!.slots.btn!;
        for (const f of want.button) expect(b[f], `${id} button.${f}`).toBeNull();
      }
    }
  });

  it("finds the values the prototype once reported missing", () => {
    const by = (id: string) => ALL.find((x) => x.id === id)!.slots;
    expect(by("apple").sr?.k).toBe("components.hig-reference-card.radius");
    expect(by("apple").sr?.v).toBe(18);
    expect(by("apple").famT?.v).toBe("SF Pro Text");
    expect(by("apple").famD?.v).toBe("SF Pro Display");
    expect(by("freee").famT?.k).toBe("typography.family.ui");
    expect(by("thsr").famT?.k).toBe("typography.family.ui");
    expect(by("linear.app").famT?.k).toBe("typography.family.ui");
    expect(by("thsr").sr?.k).toBe("rounded.dialog");
    expect(by("pixiv").btn?.height).toBe(40);
  });

  it("every gen-UI pick resolves a primary button", () => {
    for (const id of GEN_UI_IDS) expect(ALL.find((x) => x.id === id)?.slots.btn, id).toBeTruthy();
  });
});

/* Round 11: the roles the per-company sample screens consume. The same two guards as above — the
   oracle is wider than each key list, so a claimed key the resolver misses fails the test, and
   every resolved value must carry a claim. */
type R11Slot = "meta" | "line" | "link" | "small" | "label" | "badge";

function oracle11(tokens: TokensLike | undefined, claims: Record<string, unknown>): Record<R11Slot, string[]> {
  const t = tokens ?? {};
  const has = (p: string) => p in claims;
  const C = t.colors ?? {};
  const colorKeys = (re: RegExp) => Object.keys(C).filter((k) => re.test(k) && typeof C[k] === "string" && HEX.test(C[k].trim()) && has(`tokens.colors.${k}`));
  const T = (t.typography ?? {}) as Record<string, unknown>;
  const tiers = (re: RegExp) =>
    Object.entries(T)
      .filter(([k, o]) => k !== "family" && re.test(k) && o && typeof o === "object")
      .filter(([k, o]) => num((o as Record<string, unknown>).size) != null && num((o as Record<string, unknown>).weight) != null && has(`tokens.typography.${k}.size`) && has(`tokens.typography.${k}.weight`))
      .map(([k]) => k);
  const comps = Object.entries(t.components ?? {}).filter(([, o]) => o && typeof o === "object") as [string, Record<string, unknown>][];
  return {
    meta: colorKeys(/^(muted|text-muted|text-tertiary|tertiary|text-subtle|subtle-text|subtle|secondary|text-secondary|secondary-text|placeholder|text-placeholder)$/),
    line: colorKeys(/^(divider|border|hairline|line|separator|rule|stroke|outline|border-subtle|border-default|divider-subtle|border-muted|hairline-subtle)$/),
    link: colorKeys(/^(link|text-link|link-text|hyperlink|anchor|link-default)$/),
    small: tiers(/^(body-small|body-sm|body-s|small|text-small|text-sm|body-2|body2|body-secondary|caption.*|footnote.*|body-3|helper.*|detail.*|fine-print|meta.*)$/),
    label: tiers(/^(label|label-md|label-m|label-large|label-lg|title-3|title-sm|title-small|subtitle|subtitle-1|body-strong|body-bold|body-emphasis|strong)$/),
    badge: comps.filter(([k, o]) => o.type === "badge" && typeof o.bg === "string" && HEX.test(o.bg.trim()) && has(`tokens.components.${k}.bg`)).map(([k]) => k),
  };
}

describe("round-11 sample-screen slots", () => {
  it("never reports a round-11 slot missing while a matching claimed key exists", () => {
    const falseMissing: string[] = [];
    for (const r of REGISTRY) {
      const ver = REFERENCE_VERIFICATION_BY_ID[r.id];
      const o = oracle11(r.tokens as TokensLike, (ver?.claims ?? {}) as Record<string, unknown>);
      const s = resolveSlots(r.tokens as TokensLike, ver);
      const bodKey = s.bod?.k;
      for (const slot of ["meta", "line", "link", "badge"] as const) if (!s[slot] && o[slot].length) falseMissing.push(`${r.id}.${slot} ← ${o[slot].join(", ")}`);
      // the small and label tiers never reuse the tier already resolved as body
      for (const slot of ["small", "label"] as const) {
        const cand = o[slot].filter((k) => k !== bodKey);
        if (!s[slot] && cand.length) falseMissing.push(`${r.id}.${slot} ← ${cand.join(", ")}`);
      }
    }
    expect(falseMissing).toEqual([]);
  });

  it("only resolves round-11 values that carry a claim", () => {
    for (const r of REGISTRY) {
      const ver = REFERENCE_VERIFICATION_BY_ID[r.id];
      const claims = ver?.claims ?? {};
      const s = resolveSlots(r.tokens as TokensLike, ver);
      for (const c of [s.meta, s.line, s.link, s.cardPad, s.cardFg]) if (c) expect(`tokens.${c.k}` in claims, `${r.id} ${c.k}`).toBe(true);
      for (const ty of [s.small, s.label]) if (ty) expect(`tokens.typography.${ty.k}.size` in claims && `tokens.typography.${ty.k}.weight` in claims, `${r.id} ${ty.k}`).toBe(true);
      if (s.cardFont) expect(`tokens.${s.cardFont.k}` in claims, `${r.id} ${s.cardFont.k}`).toBe(true);
      if (s.badge) expect(`tokens.components.${s.badge.k}.bg` in claims, `${r.id} badge`).toBe(true);
      expect(s.small?.k === s.bod?.k && s.small != null, `${r.id} small reuses body`).toBe(false);
    }
  });

  it("card padding, text colour and font come from one card component, never mixed", () => {
    for (const r of REGISTRY) {
      const ver = REFERENCE_VERIFICATION_BY_ID[r.id];
      const s = resolveSlots(r.tokens as TokensLike, ver);
      const owners = [s.cardPad?.k, s.cardFg?.k, s.cardFont?.k].filter(Boolean).map((k) => k!.split(".")[1]);
      expect(new Set(owners).size <= 1, `${r.id}: ${owners.join(", ")}`).toBe(true);
    }
  });

  it("each pick's sample screen draws on the card its reference names (picks.ts)", () => {
    const by = (id: string) => {
      const r = REGISTRY.find((x) => x.id === id)!;
      return resolveSlots(r.tokens as TokensLike, REFERENCE_VERIFICATION_BY_ID[id], { preferButton: GEN_UI_PREFERRED_BUTTON[id], preferCard: GEN_UI_PREFERRED_CARD[id], preferType: GEN_UI_PREFERRED_TYPE[id] });
    };
    // karrot: the web feed listing card (transparent, 0px), not the flag-menu popover that outscores it
    expect(by("karrot").sr).toMatchObject({ k: "components.listing-card.radius", v: 0 });
    expect(by("karrot").surface?.k).toBe("components.listing-card.bg");
    expect(by("karrot").cardFont).toMatchObject({ k: "components.listing-card.font", size: 16, weight: 700 });
    expect(by("karrot").cardPad).toBeNull();
    // karrot's sizes are SEED V3's by name; the sample is as wide as a phone, so its title is SEED's title for a phone screen (2026-12-29)
    expect(by("karrot").head).toMatchObject({ k: "screenTitle", size: 26, weight: 700, lh: 35 / 26 });
    expect(by("karrot").bod).toMatchObject({ k: "articleBody", size: 16, weight: 400, lh: 1.5 });
    expect(by("karrot").small).toMatchObject({ k: "articleNote", size: 14, weight: 400 });
    expect(by("kakaobank").sr).toMatchObject({ k: "components.link-row.radius", v: 16 });
    expect(by("kakaobank").cardPad?.v).toBe("22px 24px");
    expect(by("banksalad").sr).toMatchObject({ k: "components.safety-card.radius", v: 24 });
    expect(by("banksalad").cardBorder?.v).toBe("#f0f2f5");
    // thsr names no card: its dialog radius stands for one in the chat's ticket, and its sample screen draws none
    expect(by("thsr").sr).toMatchObject({ k: "rounded.dialog", v: 5 });
    expect(by("thsr").cardBorder).toBeNull();
    expect(by("freee").sr).toMatchObject({ k: "components.segment-card.radius", v: 8 });
    // toss names no card component: the claimed surface colour and rounded.md
    expect(by("toss").sr?.k).toBe("rounded.md");
    expect(by("toss").surface?.k).toBe("colors.surface");
    // LINE: no card is claimed (its design site is images only), and its badge is
    expect(by("line").sr).toBeNull();
    expect(by("line").surface).toBeNull();
    expect(by("line").badge).toMatchObject({ k: "notification-badge", bg: "#06c755", fg: "#ffffff", radius: 9999 });
    expect(by("line").small?.k).toBe("body-2");
    expect(by("line").label?.k).toBe("title-3");
    expect(by("pixiv").link).toMatchObject({ k: "colors.link", v: "#3d7699" });
  });
});
