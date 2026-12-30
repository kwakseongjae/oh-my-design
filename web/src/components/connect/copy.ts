/**
 * Words of the connect page, in English and Korean (합니다체; the messages a person sends are in the plain speech people
 * use with an agent). Per agent: data/agents.ts. Owner-approved mock-up, 2026-12-29.
 */
import type { CopyLabels } from "@/components/brand-a/copy-button";
import type { PageLocale } from "@/components/kit/paths";
import type { Setup } from "@/data/agents";

export interface ConnectCopy {
  meta: { title: string; description: string };
  h1: readonly [string, string];
  sub: string;
  address: CopyLabels;
  agents: string;
  /** Above what to give an agent nobody here has connected. */
  paste: Record<Setup["kind"], string>;
  privacy: string;
  privacyLink: { label: string; href: string };
}

export const CONNECT_COPY: Record<PageLocale, ConnectCopy> = {
  en: {
    meta: {
      title: "Connect your AI agent to oh-my-design",
      description: "Give the AI agent you already use the designs of real companies: colors, buttons, type and screens. Free, no sign-in, read-only.",
    },
    h1: ["Connect the agent", "you use, once"],
    sub: "From then on, say “make it look like Karrot, from oh-my-design”.",
    address: { copy: "Copy address", copied: "Copied", failed: "Copy failed" },
    agents: "Agents",
    paste: { command: "Run this command.", settings: "Put this into its settings.", address: "Add this address as an MCP server, without sign-in.", message: "Send it this message.", link: "Open its page." },
    privacy: "The connector counts calls per tool and per company. It does not keep what you ask.",
    privacyLink: { label: "Privacy policy", href: "/privacy" },
  },
  ko: {
    meta: {
      title: "AI 에이전트에 oh-my-design 연결하기",
      description: "쓰던 AI 에이전트가 실제 회사의 디자인 값을 바로 읽게 합니다. 색, 버튼, 글꼴, 화면까지 로그인 없이 무료이고 읽기 전용입니다.",
    },
    h1: ["쓰던 에이전트에", "한 번만 연결하세요"],
    sub: "그다음부터는 “oh-my-design에서 당근 느낌으로”라고 말하면 됩니다.",
    address: { copy: "주소 복사", copied: "복사했습니다", failed: "복사하지 못했습니다" },
    agents: "에이전트",
    paste: { command: "이 명령을 실행합니다.", settings: "설정에 이 값을 넣습니다.", address: "이 주소를 MCP 서버로 추가합니다. 로그인은 없습니다.", message: "대화창에 이 글을 보냅니다.", link: "그 에이전트의 화면을 엽니다." },
    privacy: "커넥터는 도구와 회사별로 부른 횟수만 셉니다. 무엇을 물었는지는 남기지 않습니다.",
    privacyLink: { label: "개인정보처리방침", href: "/privacy/ko" },
  },
};
