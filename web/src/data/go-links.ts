/**
 * Short-link registry for post-level traffic attribution: oh-my-design.kr/go/<code>.
 * One entry per post. See docs/CONTENT_TRACKING.md for the UTM convention.
 * Keep entries as plain object literals — scripts/analytics/pull-posts.mjs reads this file as text.
 */
export type GoLink = {
  /** Same-site target: a relative path ("/design-systems/linear") or an absolute oh-my-design.kr URL. */
  to: string;
  /** Platform: threads | x | zenn | geeknews | ... */
  source: string;
  /** social | community | blog | ... */
  medium: string;
  /** YYYYMMDD-slug */
  campaign: string;
  /** Locale or variant: ko | zh-tw | ja | ... */
  content?: string;
  note?: string;
};

export const GO_LINKS: Record<string, GoLink> = {
  "together-ko": {
    to: "/ko/connect",
    source: "threads",
    medium: "social",
    campaign: "20261230-together-film",
    content: "ko",
    note: "Launch film with Jolly and Claude Code, Karrot style; link in the last reply.",
  },
  "together-x": {
    to: "/connect",
    source: "x",
    medium: "social",
    campaign: "20261230-together-film",
    content: "en",
    note: "The same film in the style of Linear; link in the last reply.",
  },
  "hangul-threads-ko": {
    to: "/ko/hangul",
    source: "threads",
    medium: "social",
    campaign: "20261105-hangul-video",
    content: "ko",
    note: "/hangul video thread, link in the last reply (docs/HANGUL_VIRAL_2026-11-05.md).",
  },
  "color-map-ko": {
    to: "/ko/design-systems?region=KR",
    source: "threads",
    medium: "social",
    campaign: "20261111-kr-color-map",
    content: "ko",
    note: "Color map 1: 167 verified KR primaries by hue (docs/THREADS_PLAN_2026-11.md #1).",
  },
  "hangul-ppt-ko": {
    to: "/ko/hangul",
    source: "threads",
    medium: "social",
    campaign: "20261114-hangul-ppt",
    content: "ko",
    note: "Pitch deck without vs with /hangul (docs/THREADS_PLAN_2026-11.md #2).",
  },
  "same-color-ko": {
    to: "/ko/design-systems?region=KR",
    source: "threads",
    medium: "social",
    campaign: "20261118-kr-same-color",
    content: "ko",
    note: "Color map 2: services sharing one hex (docs/THREADS_PLAN_2026-11.md #3).",
  },
  "3d-hero-ko": {
    to: "/docs/ko/skills",
    source: "threads",
    medium: "social",
    campaign: "20261128-3d-hero",
    content: "ko",
    note: "New skill omd-3d-hero, brand-switch video (docs/THREADS_PLAN_2026-11.md #6). /docs/ko/skills lists the skill with its Korean description.",
  },
};
