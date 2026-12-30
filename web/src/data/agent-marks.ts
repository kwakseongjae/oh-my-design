/**
 * The marks of the agents this site connects to: where each company publishes its own, and what that company says about
 * showing it next to the product's name. Files are in public/agents/, byte for byte as published: never redrawn,
 * recoloured, cropped or optimised, and never from an icon set.
 *
 * All nine are shown (owner, 2026-12-29), each to name the product beside its printed name. `asks_first` keeps the fact
 * that a company wants to be asked before that; its rule is in `terms_note`.
 */
export type AgentId = "claude" | "claude-code" | "grok-build" | "codex" | "chatgpt" | "dots" | "muse" | "grok-bot" | "pickle";

export interface AgentMarkFile {
  /** Relative to public/. */
  file: string;
  width: number;
  height: number;
}

export interface AgentMark extends AgentMarkFile {
  /** Korean only where the company itself writes the name in Korean. */
  name: { en: string; ko: string };
  /** The name it had before, which some people still look for. */
  formerly?: { name: string; until: string; source_url: string };
  /** A symbol has air around it on the tile, an app icon is a tile itself, a figure is a character that nearly fills it. */
  kind: "symbol" | "app-icon" | "figure";
  /** The company's own version for dark backgrounds, where it publishes one. */
  dark?: AgentMarkFile;
  /** The same mark without a ground, where the company publishes it: for a row of marks that overlap. */
  bare?: AgentMarkFile & { source_url: string };
  /** More of the same kind, where the company shows the product as several. */
  others?: readonly AgentMarkFile[];
  /** The company's page about the mark, the file's address, and the place inside it when that file is an archive or an app. */
  page_url: string;
  source_url?: string;
  source_path?: string;
  captured: string;
  /** The company asks for its permission before its mark is shown. */
  asks_first?: true;
  /** The rules as read, in our words. No address: nobody has read any. */
  terms_url?: string;
  terms_note: string;
}

const ANTHROPIC_KIT = {
  page_url: "https://www.anthropic.com/press-kit",
  source_url: "https://assets.claude.com/ae59ca4ca194dac9c9dc3bc78c5829468cb0e8af.zip",
  captured: "2026-12-28",
  asks_first: true,
  terms_url: "https://www.anthropic.com/legal/trademark-guidelines",
  terms_note: "Anthropic allows its marks only as it specifically permits and in material it approved beforehand. No changes of colour or proportion, clear space on every side, no hint of endorsement.",
} as const;

const OPENAI_TERMS = {
  asks_first: true,
  terms_url: "https://openai.com/brand/",
} as const;
const OPENAI_NOTE = "OpenAI asks plugin makers to name ChatGPT in words only and to get separate permission for its logos. Elsewhere: the complete file unaltered, only about OpenAI's services, and less prominent than your own brand.";

export const AGENT_MARKS: Record<AgentId, AgentMark> = {
  claude: {
    name: { en: "Claude", ko: "Claude" },
    kind: "symbol", file: "agents/claude.svg", width: 94, height: 94,
    ...ANTHROPIC_KIT, source_path: "Anthropic media resources/Anthropic logos/Claude logos/3 Claude Spark/SVG/Claude Spark - Clay.svg",
  },
  // Its own logo is a wide lockup, which on a square tile would be unreadable: it goes by Claude's symbol.
  "claude-code": {
    name: { en: "Claude Code", ko: "Claude Code" },
    kind: "symbol", file: "agents/claude.svg", width: 94, height: 94,
    ...ANTHROPIC_KIT, source_path: "Anthropic media resources/Anthropic logos/Claude logos/3 Claude Spark/SVG/Claude Spark - Clay.svg",
  },
  "grok-build": {
    name: { en: "Grok Build", ko: "Grok Build" },
    formerly: { name: "Cursor", until: "2026-11-30", source_url: "https://forum.cursor.com/t/cursor-is-now-grok-build/179623" },
    kind: "symbol", file: "agents/grok-build.svg", width: 466.73, height: 532.09,
    dark: { file: "agents/grok-build-dark.svg", width: 466.73, height: 532.09 },
    page_url: "https://cursor.com/brand",
    source_url: "https://ptht05hbb1ssoooe.public.blob.vercel-storage.com/assets/brand/cursor-brand-assets.zip",
    source_path: "General Logos/Cube/SVG/CUBE_2D_{LIGHT,DARK}.svg",
    captured: "2026-12-30",
    terms_url: "https://cursor.com/brand",
    terms_note: "Offered for download to represent the product accurately. The page asks for no permission; its one rule is the name, Cursor and not Cursor AI. It has not been rewritten since the rename: grok.com/product/build hands out the same archive, and the Grok Build app icon is the same cube.",
  },
  codex: {
    name: { en: "Codex", ko: "Codex" },
    kind: "app-icon", file: "agents/codex.png", width: 256, height: 256,
    dark: { file: "agents/codex-dark.png", width: 256, height: 256 },
    page_url: "https://openai.com/brand/", source_path: "the ChatGPT app: its Codex icon, light and dark",
    captured: "2026-12-29", ...OPENAI_TERMS,
    terms_note: OPENAI_NOTE + " OpenAI's brand page offers Codex only as a wide lockup; this is the icon the ChatGPT app shows for it.",
  },
  chatgpt: {
    name: { en: "ChatGPT", ko: "ChatGPT" },
    kind: "app-icon", file: "agents/chatgpt.jpg", width: 512, height: 512,
    page_url: "https://apps.apple.com/us/app/chatgpt/id6448311069",
    source_url: "https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/79/d5/73/79d57389-3bdc-2667-60a5-bdbfe128f6a5/AppIcon-0-0-1x_U007epad-0-0-0-1-0-0-85-220.png/512x512bb.jpg",
    captured: "2026-12-28", ...OPENAI_TERMS, terms_note: OPENAI_NOTE,
  },
  dots: {
    name: { en: "dots", ko: "dots" },
    kind: "figure", file: "agents/dots-blue.png", width: 256, height: 256,
    others: [{ file: "agents/dots-frog.png", width: 256, height: 256 }, { file: "agents/dots-heart.png", width: 256, height: 256 }],
    page_url: "https://learn.chatgpt.com/docs/dots",
    source_url: "https://learn.chatgpt.com/docs/dots",
    captured: "2026-12-29", ...OPENAI_TERMS,
    terms_note: OPENAI_NOTE + " dots has no logo in OpenAI's kits: these are three of the characters its documentation shows.",
  },
  muse: {
    name: { en: "Muse", ko: "Muse" },
    kind: "app-icon", file: "agents/muse.jpg", width: 512, height: 512,
    bare: { file: "agents/muse-squiggle.svg", width: 100, height: 100, source_url: "https://muse.ai/images/favicon/app-squiggle.svg" },
    page_url: "https://apps.apple.com/us/app/muse-from-meta/id6760173601",
    source_url: "https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/93/12/34/93123493-6c45-4597-fb82-2ac462a0cf41/HatchAppIconPublic-0-0-1x_U007epad-0-1-0-sRGB-85-220.png/512x512bb.jpg",
    captured: "2026-12-28", asks_first: true,
    // Meta's own pages answer automated visits with an error, so these are the Internet Archive's copies of
    // platform.muse.ai/terms (2026-12-05) and meta.com/brand/resources/meta/our-trademarks (2026-12-21).
    terms_url: "https://web.archive.org/web/20261205200537/https://platform.muse.ai/terms",
    terms_note: "The Muse connector terms give no right to the Muse name, logo or characters; an approved connector may say in plain text that it works with Muse. Meta's trademark page allows its marks only with permission or as a published guideline says.",
  },
  "grok-bot": {
    name: { en: "Grok Bot", ko: "Grok Bot" },
    kind: "app-icon", file: "agents/grok-bot.jpg", width: 512, height: 512,
    page_url: "https://apps.apple.com/us/app/grok-bot/id6794501026",
    source_url: "https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/27/a8/d5/27a8d53c-df97-7ca5-6ebd-2850badabc86/app-0-0-1x_U007epad-0-0-0-1-0-0-0-85-220.png/512x512bb.jpg",
    captured: "2026-12-28",
    // x.ai refuses automated visits; this is the Internet Archive's copy of 2026-11-19.
    terms_url: "https://web.archive.org/web/20261119062112/https://x.ai/legal/brand-guidelines",
    terms_note: "The marks may be used to refer accurately to the company or its services, unaltered and without a hint of endorsement. Logos are to come from the company's own download, which refused us; this is the App Store icon its product page links to, not confirmed as a file of that download.",
  },
  pickle: {
    name: { en: "Pickle", ko: "피클" },
    kind: "app-icon", file: "agents/pickle.jpg", width: 512, height: 512,
    page_url: "https://apps.apple.com/us/app/pickle-your-personal-ai-agent/id6795790129",
    source_url: "https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/37/38/8a/37388a7a-5f67-d9e8-ce7b-2d77a44ca56e/AppIcon-0-0-1x_U007ephone-0-0-0-1-0-0-85-220.png/512x512bb.jpg",
    captured: "2026-12-28",
    terms_note: "Not read: pickle.com refuses automated visits. The icon is the App Store entry of Pickle, Inc., whose own link is pickle.com. Pickle Poll, Inc. sells a clothes-rental app of the same name; this is not that one.",
  },
};
