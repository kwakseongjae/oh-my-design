/**
 * Words of the connect page, in English and Korean (합니다체; the messages a person sends are in the plain speech people
 * use with an agent). Per agent: data/agents.ts. Owner-approved mock-up, 2026-12-29.
 */
import type { CopyLabels } from "@/components/brand-a/copy-button";
import type { PageLocale } from "@/components/kit/paths";
import { TRY_PATH } from "@/components/try/copy";

export interface ConnectCopy {
  meta: { title: string; description: string };
  h1: readonly [string, string];
  sub: string;
  address: CopyLabels;
  agents: string;
  /** What to do once it is connected, where there is a page for it: in Korean only. */
  next?: { before: string; label: string; href: string; after: string };
  privacy: string;
  privacyLink: { label: string; href: string };
}

export const CONNECT_COPY: Record<PageLocale, ConnectCopy> = {
  en: {
    meta: {
      title: "Design system MCP server — connect Claude, ChatGPT, Codex",
      description: "Let the AI agent you already use read the design values of real companies. What to do for each agent, step by step. Free, no sign-in, read-only.",
    },
    h1: ["Connect the agent", "you use, once"],
    sub: "From then on, say “make it look like Karrot, from oh-my-design”.",
    address: { copy: "Copy address", copied: "Copied", failed: "Copy failed" },
    agents: "Agents",
    privacy: "The connector counts calls per tool and per company. It does not keep what you ask.",
    privacyLink: { label: "Privacy policy", href: "/privacy" },
  },
  ko: {
    meta: {
      title: "디자인 MCP 연결하기 — Claude, ChatGPT, Muse, Codex",
      description: "쓰던 AI 에이전트가 실제 회사의 디자인 값을 바로 읽게 합니다. 에이전트마다 연결하는 방법을 차례대로 적었습니다. 로그인 없이 무료입니다.",
    },
    h1: ["쓰던 에이전트에", "한 번만 연결하세요"],
    sub: "그다음부터는 “oh-my-design에서 당근 느낌으로”라고 말하면 됩니다.",
    address: { copy: "주소 복사", copied: "복사했습니다", failed: "복사하지 못했습니다" },
    agents: "에이전트",
    next: { before: "연결했다면 ", label: "이것부터 부탁해 보세요", href: TRY_PATH, after: ". 복사해서 쓰는 문장과 그 결과를 모았습니다." },
    privacy: "커넥터는 도구와 회사별로 부른 횟수만 셉니다. 무엇을 물었는지는 남기지 않습니다.",
    privacyLink: { label: "개인정보처리방침", href: "/privacy/ko" },
  },
};
