/**
 * Words of the support page, in English and Korean (합니다체). Owner-approved layout "가", 2026-12-29.
 */
import type { PageLocale } from "@/components/kit/paths";

export type SupportAction =
  | { kind: "mail"; subject: string }
  | { kind: "github"; template: "reference-correction.yml" | "brand-owner.yml" | "reference-request.yml" }
  | { kind: "connect" };

export interface SupportCell {
  title: string;
  text: string;
  actions: readonly SupportAction[];
}

export interface SupportCopy {
  meta: { title: string; description: string };
  h1: string;
  sub: string;
  labels: { mail: string; github: string; connect: string };
  cells: readonly SupportCell[];
}

export const SUPPORT_COPY: Record<PageLocale, SupportCopy> = {
  en: {
    meta: {
      title: "Contact oh-my-design",
      description: "Report a wrong value, troubleshoot an agent connection, ask for a removal or a new company, or report a security issue, by email or on GitHub.",
    },
    h1: "Contact us",
    sub: "Send us an email. Anything posted on GitHub is public.",
    labels: { mail: "Send email", github: "Open on GitHub", connect: "See setup guide" },
    cells: [
      {
        title: "A value does not match",
        text: "Send the company name and a page where we can check it. We will verify and fix it.",
        actions: [
          { kind: "mail", subject: "[oh-my-design] Value correction" },
          { kind: "github", template: "reference-correction.yml" },
        ],
      },
      {
        title: "My agent will not connect",
        text: "Send the agent you use and the error shown on screen. No sign-in or API key is required.",
        actions: [
          { kind: "connect" },
          { kind: "mail", subject: "[oh-my-design] Agent connection issue" },
        ],
      },
      {
        title: "Remove our company’s material",
        text: "Tell us which logo or screen it is. We will take it down on request.",
        actions: [
          { kind: "mail", subject: "[oh-my-design] Removal request" },
          { kind: "github", template: "brand-owner.yml" },
        ],
      },
      {
        title: "Suggest a missing company",
        text: "All we need is the company name and website address.",
        actions: [
          { kind: "github", template: "reference-request.yml" },
          { kind: "mail", subject: "[oh-my-design] Company request" },
        ],
      },
      {
        title: "Report a security issue",
        text: "Email us before posting it publicly.",
        actions: [
          { kind: "mail", subject: "[oh-my-design] Security report" },
        ],
      },
      {
        title: "Other inquiries",
        text: "Partnerships, press, and suggestions are also welcome by email.",
        actions: [
          { kind: "mail", subject: "[oh-my-design] General inquiry" },
        ],
      },
    ],
  },
  ko: {
    meta: {
      title: "oh-my-design에 문의하기",
      description: "값이 틀렸을 때, 에이전트가 연결되지 않을 때, 회사 자료를 내리거나 새로 넣고 싶을 때 메일이나 GitHub로 알려 주세요.",
    },
    h1: "문의하기",
    sub: "메일로 보내 주시면 됩니다. GitHub에 남긴 글은 누구나 볼 수 있습니다.",
    labels: { mail: "메일 보내기", github: "GitHub에 남기기", connect: "연결 방법 보기" },
    cells: [
      {
        title: "값이 실제와 달라요",
        text: "회사 이름과 확인할 수 있는 주소를 보내 주세요. 다시 확인해서 고칩니다.",
        actions: [
          { kind: "mail", subject: "[oh-my-design] 값 수정 요청" },
          { kind: "github", template: "reference-correction.yml" },
        ],
      },
      {
        title: "에이전트가 연결되지 않아요",
        text: "쓰는 에이전트와 화면에 나온 오류를 보내 주세요. 로그인이나 키는 필요 없습니다.",
        actions: [
          { kind: "connect" },
          { kind: "mail", subject: "[oh-my-design] 에이전트 연결 오류" },
        ],
      },
      {
        title: "우리 회사 자료를 내리고 싶어요",
        text: "어떤 로고나 화면인지 알려 주세요. 요청하시면 내립니다.",
        actions: [
          { kind: "mail", subject: "[oh-my-design] 자료 삭제 요청" },
          { kind: "github", template: "brand-owner.yml" },
        ],
      },
      {
        title: "없는 회사를 넣고 싶어요",
        text: "회사 이름과 사이트 주소만 있으면 됩니다.",
        actions: [
          { kind: "github", template: "reference-request.yml" },
          { kind: "mail", subject: "[oh-my-design] 회사 추가 요청" },
        ],
      },
      {
        title: "보안 문제를 찾았어요",
        text: "공개된 곳에 올리기 전에 메일로 먼저 알려 주세요.",
        actions: [
          { kind: "mail", subject: "[oh-my-design] 보안 문제 제보" },
        ],
      },
      {
        title: "그 밖의 문의",
        text: "제휴, 취재, 제안도 메일로 받습니다.",
        actions: [
          { kind: "mail", subject: "[oh-my-design] 기타 문의" },
        ],
      },
    ],
  },
};
