/**
 * The marks of the agents this site connects to: where each company publishes its own, and what that company says about
 * showing it next to the product's name. Files are in public/agents/, byte for byte as published: never redrawn,
 * recoloured, cropped or optimised, and never from an icon set.
 *
 * `risk_tier: "high"` means what it means in brand-logos.json: the company asks for its permission first, so the file is
 * kept with its source but not shown. Draw marks through shownAgentMark(), and where it answers null write the name.
 */
export type AgentId = "claude" | "claude-code" | "cursor" | "codex" | "chatgpt" | "dots" | "muse" | "grok-bot" | "pickle";

export interface AgentMarkFile {
  /** Relative to public/. */
  file: string;
  width: number;
  height: number;
  /**
   * A lockup only: where the drawing is inside the file, and how tall its capitals are, as shares of the file's size and
   * of the drawing's height (measured 2026-12-28). It lines a lockup up with text; the file itself is drawn whole.
   */
  drawing?: { x: number; y: number; width: number; height: number; capital: number };
}

export interface AgentMark extends AgentMarkFile {
  /** Korean only where the company itself writes the name in Korean. */
  name: { en: string; ko: string };
  /** Set when the company has renamed the product since; `name` is still the name this site uses. */
  renamed?: { to: string; on: string; source_url: string };
  /** A lockup already spells the name. It is wide: give it a width, not a square tile, because the two Claude Code files have different margins. */
  kind: "symbol" | "lockup" | "app-icon";
  /** The company's own version for dark backgrounds, where it publishes one. */
  dark?: AgentMarkFile;
  /** The page that offers the mark, the file it points to, and the path inside it when that file is an archive. */
  page_url: string;
  source_url: string;
  source_path?: string;
  captured: string;
  risk_tier: "high" | "med";
  /** The rules as read on `captured`, in our words. No address: nobody has read any. */
  terms_url?: string;
  terms_note: string;
}

const ANTHROPIC_KIT = {
  page_url: "https://www.anthropic.com/press-kit",
  source_url: "https://assets.claude.com/ae59ca4ca194dac9c9dc3bc78c5829468cb0e8af.zip",
  captured: "2026-12-28",
  risk_tier: "high",
  terms_url: "https://www.anthropic.com/legal/trademark-guidelines",
  terms_note: "Anthropic allows its marks only as it specifically permits and in material it approved beforehand. No changes of colour or proportion, clear space on every side, no hint of endorsement.",
} as const;

const OPENAI_TERMS = {
  captured: "2026-12-28",
  risk_tier: "high",
  terms_url: "https://openai.com/brand/",
} as const;
const OPENAI_NOTE = "OpenAI asks plugin makers to name ChatGPT in words only and to get separate permission for its logos. Elsewhere: the complete file unaltered, only about OpenAI's services, and less prominent than your own brand.";

export const AGENT_MARKS: Record<AgentId, AgentMark> = {
  claude: {
    name: { en: "Claude", ko: "Claude" },
    kind: "symbol", file: "agents/claude.svg", width: 94, height: 94,
    ...ANTHROPIC_KIT, source_path: "Anthropic media resources/Anthropic logos/Claude logos/3 Claude Spark/SVG/Claude Spark - Clay.svg",
  },
  "claude-code": {
    name: { en: "Claude Code", ko: "Claude Code" },
    kind: "lockup", file: "agents/claude-code.svg", width: 14552, height: 2000,
    drawing: { x: 0, y: 0, width: 1, height: 1, capital: 0.77 },
    dark: { file: "agents/claude-code-dark.svg", width: 8192, height: 2000, drawing: { x: 0, y: 0.2172, width: 1, height: 0.5656, capital: 0.77 } },
    ...ANTHROPIC_KIT, source_path: "Anthropic media resources/Anthropic logos/Claude logos/2 Claude Code logo/SVG/Claude Code logo - {Slate,Ivory}.svg",
  },
  cursor: {
    name: { en: "Cursor", ko: "Cursor" },
    renamed: { to: "Grok Build", on: "2026-11-30", source_url: "https://forum.cursor.com/t/cursor-is-now-grok-build/179623" },
    kind: "symbol", file: "agents/cursor.svg", width: 466.73, height: 532.09,
    dark: { file: "agents/cursor-dark.svg", width: 466.73, height: 532.09 },
    page_url: "https://cursor.com/brand",
    source_url: "https://ptht05hbb1ssoooe.public.blob.vercel-storage.com/assets/brand/cursor-brand-assets.zip",
    source_path: "General Logos/Cube/SVG/CUBE_2D_{LIGHT,DARK}.svg",
    captured: "2026-12-28", risk_tier: "med",
    terms_url: "https://cursor.com/brand",
    terms_note: "Offered for download to represent Cursor accurately. The page asks for no permission; its one rule is the name, Cursor and not Cursor AI. It has not been rewritten since the rename; the Grok Build app icon is the same cube.",
  },
  codex: {
    name: { en: "Codex", ko: "Codex" },
    kind: "lockup", file: "agents/codex.svg", width: 1638, height: 611, drawing: { x: 0.064, y: 0.1715, width: 0.812, height: 0.656, capital: 0.49 },
    dark: { file: "agents/codex-dark.svg", width: 1638, height: 611, drawing: { x: 0.064, y: 0.1715, width: 0.812, height: 0.656, capital: 0.49 } },
    page_url: "https://openai.com/brand/",
    source_url: "https://assets.ctfassets.net/kftzwdyauwt9/2AG56hwUrWBCUH2PaLrLSq/0f4346b572a7f17cf59eef4b2322572c/Codex-logos.zip",
    source_path: "Codex-logos/SVGs/OAI_Codex_Lockup_{Black,White}.svg",
    ...OPENAI_TERMS, terms_note: OPENAI_NOTE,
  },
  chatgpt: {
    name: { en: "ChatGPT", ko: "ChatGPT" },
    kind: "lockup", file: "agents/chatgpt.svg", width: 1994, height: 611, drawing: { x: 0.0525, y: 0.1715, width: 0.8455, height: 0.656, capital: 0.49 },
    dark: { file: "agents/chatgpt-dark.svg", width: 1994, height: 611, drawing: { x: 0.0525, y: 0.1715, width: 0.8455, height: 0.656, capital: 0.49 } },
    page_url: "https://openai.com/brand/",
    source_url: "https://assets.ctfassets.net/kftzwdyauwt9/1exDDHrBLBTSASb0tFm1dC/ae14d5e40ce969486e52455205d447aa/ChatGPT-logos.zip",
    source_path: "ChatGPT-logos/SVGs/OAI_ChatGPT_Lockup_{Black,White}.svg",
    ...OPENAI_TERMS, terms_note: OPENAI_NOTE,
  },
  dots: {
    name: { en: "dots", ko: "dots" },
    kind: "symbol", file: "agents/dots.svg", width: 60, height: 60,
    page_url: "https://learn.chatgpt.com/docs/dots",
    source_url: "https://learn.chatgpt.com/docs/dots",
    ...OPENAI_TERMS,
    terms_note: OPENAI_NOTE + " dots has no logo in OpenAI's kits: this is the outlined face its documentation draws, an inline SVG on that page.",
  },
  muse: {
    name: { en: "Muse", ko: "Muse" },
    kind: "symbol", file: "agents/muse.svg", width: 100, height: 100,
    page_url: "https://muse.ai/",
    source_url: "https://muse.ai/images/landing/brand/muse-logo.svg",
    captured: "2026-12-28", risk_tier: "high",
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
    captured: "2026-12-28", risk_tier: "med",
    // x.ai refuses automated visits; this is the Internet Archive's copy of 2026-11-19.
    terms_url: "https://web.archive.org/web/20261119062112/https://x.ai/legal/brand-guidelines",
    terms_note: "The marks may be used to refer accurately to the company or its services, unaltered and without a hint of endorsement. Logos are to come from the company's own download, which refused us; this is the App Store icon its product page links to, not confirmed as a file of that download.",
  },
  pickle: {
    name: { en: "Pickle", ko: "피클" },
    kind: "app-icon", file: "agents/pickle.jpg", width: 512, height: 512,
    page_url: "https://apps.apple.com/us/app/pickle-your-personal-ai-agent/id6795790129",
    source_url: "https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/37/38/8a/37388a7a-5f67-d9e8-ce7b-2d77a44ca56e/AppIcon-0-0-1x_U007ephone-0-0-0-1-0-0-85-220.png/512x512bb.jpg",
    captured: "2026-12-28", risk_tier: "med",
    terms_note: "Not read: pickle.com refuses automated visits. The icon is the App Store entry of Pickle, Inc., whose own link is pickle.com. Pickle Poll, Inc. sells a clothes-rental app of the same name; this is not that one.",
  },
};

/** The mark this site may draw for an agent, or null when the company asks for its permission first. */
export function shownAgentMark(id: AgentId): AgentMark | null {
  const mark = AGENT_MARKS[id];
  return mark.risk_tier === "high" ? null : mark;
}
