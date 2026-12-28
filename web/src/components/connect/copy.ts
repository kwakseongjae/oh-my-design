/**
 * Words of the connect page, in English and Korean (합니다체; the messages a person sends are in the plain speech people
 * use with an agent). Per agent: data/agents.ts. Owner-approved mock-up, 2026-12-28.
 */
import type { CopyLabels } from "@/components/brand-a/copy-button";
import type { PageLocale } from "@/components/kit/paths";

export interface ConnectCopy {
  meta: { title: string; description: string };
  h1: readonly [string, string];
  sub: readonly [string, string];
  address: CopyLabels;
  copy: CopyLabels;
  agents: string;
  steps: (n: number) => string;
  talk: { title: string; lead: string; rest: string };
  settings: { title: string; lead: string; codesOnly: string };
  coding: { steps: readonly string[] };
  /** Above what a person gives the agent once. */
  first: { message: string; values: string; link: string };
  /** Above what to say from then on. */
  then: string;
  file: (name: string, path: string) => string;
  /** Only while every agent on the page has been run. */
  tested: string;
  privacy: string;
  privacyLink: { label: string; href: string };
}

export const CONNECT_COPY: Record<PageLocale, ConnectCopy> = {
  en: {
    meta: {
      title: "Connect your AI agent to oh-my-design",
      description: "Give the AI agent you already use the measured designs of real companies: colors, buttons, type and screens. Free, no sign-in, read-only.",
    },
    h1: ["Connect the agent", "you already use"],
    sub: ["Connect it once, and “make it look like Karrot” is all you have to say.", "oh-my-design is free, with no sign-in. Your agent has its own price."],
    address: { copy: "Copy address", copied: "Copied", failed: "Copy failed" },
    copy: { copy: "Copy", copied: "Copied", failed: "Copy failed" },
    agents: "Agents",
    steps: (n) => `${n} steps`,
    talk: { title: "Agents you connect by talking", lead: "Send one message in the chat.", rest: "There is nothing to install." },
    settings: { title: "Agents you connect in settings", lead: "Enter the address once and that account keeps it.", codesOnly: "Enter it once and it stays connected." },
    coding: { steps: ["Run the command or add the setting once.", "Give it work in your project."] },
    first: { message: "The first message", values: "What to enter", link: "Start here" },
    then: "From then on, say",
    file: (name, path) => `${name}, in ${path}`,
    tested: "Only agents we have connected ourselves are listed. The address may work in others; we have not tried them.",
    privacy: "The connector counts calls per tool and per company. It does not keep what you ask.",
    privacyLink: { label: "Privacy policy", href: "/privacy" },
  },
  ko: {
    meta: {
      title: "AI 에이전트에 oh-my-design 연결하기",
      description: "쓰던 AI 에이전트가 실제 회사의 디자인 값을 바로 읽게 합니다. 색, 버튼, 글꼴, 화면까지 로그인 없이 무료이고 읽기 전용입니다.",
    },
    h1: ["쓰던 에이전트에", "바로 연결하세요"],
    sub: ["한 번 연결하면 “당근 느낌으로”라고만 말해도 됩니다.", "oh-my-design은 로그인 없이 무료입니다. 에이전트 요금은 따로입니다."],
    address: { copy: "주소 복사", copied: "복사했습니다", failed: "복사하지 못했습니다" },
    copy: { copy: "복사", copied: "복사했습니다", failed: "복사하지 못했습니다" },
    agents: "에이전트",
    steps: (n) => `${n}단계`,
    talk: { title: "말로 연결하는 에이전트", lead: "대화창에 글을 하나 보내면 됩니다.", rest: "설치하는 것이 없습니다." },
    settings: { title: "설정에서 연결하는 에이전트", lead: "주소를 한 번 넣으면 그 계정에서 계속 씁니다.", codesOnly: "한 번 넣으면 계속 씁니다." },
    coding: { steps: ["명령이나 설정을 한 번 넣습니다.", "프로젝트에서 일을 시킵니다."] },
    first: { message: "처음 한 번 보내는 글", values: "넣을 값", link: "여기서 시작" },
    then: "그다음부터 이렇게",
    file: (name, path) => `${name}의 ${path}`,
    tested: "직접 연결해 본 에이전트만 싣습니다. 다른 에이전트에도 위 주소를 넣어 볼 수 있지만, 저희가 해 보지는 않았습니다.",
    privacy: "커넥터는 도구와 회사별로 부른 횟수만 셉니다. 무엇을 물었는지는 남기지 않습니다.",
    privacyLink: { label: "개인정보처리방침", href: "/privacy/ko" },
  },
};
