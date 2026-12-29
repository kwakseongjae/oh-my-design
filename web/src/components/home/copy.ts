/** Words of the home page, in English and Korean, as in the mock-up the owner approved on 2026-12-29. Counts arrive as numbers. */
import type { PageLocale } from "@/components/kit/paths";

/** A heading, the sentence that says what is there, the one that says how it helps, and where to see all of it. */
interface Head { h2: string; lead: string; rest: string; more: string }
export interface HomeCopy {
  h1: readonly [string, string];
  sub: (n: number) => string;
  browse: string;
  connect: string;
  find: { h2: string; more: string; /** After the names of a few companies. */ lead: (n: number) => string; rest: (c: { KR: number; JP: number; TW: number }) => string; label: string; clear: string };
  fields: { h2: string; more: string; lead: (n: number) => string; rest: string; count: (n: number) => string };
  example: { h2: string; lead: (name: string) => string; rest: string; logo: [string, string]; color: [string, string]; type: string; parts: [string, string]; screens: [string, string]; file: [string, string]; states: { rest: string; hover: string; pressed: string; disabled: string } };
  screens: { h2: string; more: string; lead: (services: number, shots: number, korean: boolean) => string; rest: string; alt: (name: string, type: string) => string };
  agents: Head & { example: string; me: string; steps: readonly [readonly [string, string], readonly [string, string], readonly [null, string]]; said: (v: { fill: string; height: string }) => string; made: { title: readonly [string, string]; place: string; fields: readonly [string, string]; button: string } };
}

export const HOME_COPY: Record<PageLocale, HomeCopy> = {
  en: {
    h1: ["The design of real products,", "for your agent"],
    sub: (n) => `The colors, type and buttons of ${n} real services in Korea, Japan, Taiwan and beyond, collected as DESIGN.md. Their logos and real screens are here too.`,
    browse: "Find a brand", connect: "Connect an agent",
    find: {
      h2: "Find a brand", more: "See all", lead: (n) => ` and ${n} more.`,
      rest: (c) => `Look them up by name or field. ${c.KR} are from Korea, ${c.JP} from Japan and ${c.TW} from Taiwan.`, label: "Find a company", clear: "Clear",
    },
    fields: { h2: "Browse by field", more: "All fields", lead: (n) => `${n} fields, the largest first.`, rest: "Open one to see every company in it.", count: (n) => `${n} companies` },
    example: {
      h2: "All of it from one place", lead: (name) => `Open ${name} and this is what you get.`, rest: "What we could not confirm is left out.",
      logo: ["Logo", "SVG files, and where they came from"], color: ["Color", "Values with their roles"], type: "Typography", parts: ["Buttons and parts", "And how they change when pressed"],
      screens: ["Real screens", "From the home to an empty result"], file: ["DESIGN.md", "All of the above in one file"], states: { rest: "At rest", hover: "Hovered", pressed: "Pressed", disabled: "Disabled" },
    },
    screens: { h2: "Real screens", more: "See the screens", lead: (n, s, korean) => `${s} screens of ${n} ${korean ? "Korean " : ""}services.`, rest: "Home, search, detail and empty pages, side by side.", alt: (name, type) => `${name}, ${type}` },
    agents: {
      h2: "In the agent you already use", more: "How to connect", lead: "Connect it once, and a name is enough.", rest: "oh-my-design is free and needs no sign-in.", example: "Example",
      me: "Make a sign-up screen for a neighborhood club that looks like Karrot. Take the values from oh-my-design.", steps: [["search_references", "found Karrot"], ["get_design_brief", "read its colors, buttons and type"], [null, "made the screen with those values"]],
      said: ({ fill, height }) => `Done. The button is ${fill} and ${height} tall, as Karrot's file says. I will tell you when a value is not there.`,
      made: { title: ["Saturday morning,", "let's run together"], place: "Seocho-dong, 6 people", fields: ["Name", "A line about you"], button: "Sign up" },
    },
  },
  ko: {
    h1: ["실제 서비스의 디자인을", "내 에이전트에게"],
    sub: (n) => `한국, 일본, 대만을 비롯한 실제 서비스 ${n}곳의 색, 서체, 버튼을 DESIGN.md로 모았습니다. 로고와 실제 화면도 담았습니다.`,
    browse: "브랜드 찾기", connect: "에이전트 연결",
    find: {
      h2: "브랜드 찾기", more: "전체 보기", lead: (n) => ` 외 ${n}곳.`,
      rest: (c) => `이름이나 분야로 찾으세요. 한국 ${c.KR}곳, 일본 ${c.JP}곳, 대만 ${c.TW}곳이 있습니다.`, label: "회사 이름으로 찾기", clear: "지우기",
    },
    fields: { h2: "분야로 찾기", more: "전체 분야", lead: (n) => `${n}개 분야, 많은 순서입니다.`, rest: "하나를 열면 그 분야의 회사가 모두 나옵니다.", count: (n) => `${n}곳` },
    example: {
      h2: "한 곳에서 모두 꺼냅니다", lead: (name) => `${name}을 열면 이런 것이 나옵니다.`, rest: "확인하지 못한 값은 비워 둡니다.",
      logo: ["로고", "SVG 파일과 받은 곳"], color: ["색", "역할과 함께 적힌 값"], type: "타이포그래피", parts: ["버튼과 부품", "상태마다 달라지는 값까지"],
      screens: ["실제 화면", "홈부터 빈 화면까지"], file: ["DESIGN.md", "위의 모두를 글 하나로"], states: { rest: "평소", hover: "올렸을 때", pressed: "눌렀을 때", disabled: "쓸 수 없을 때" },
    },
    screens: { h2: "실제 화면", more: "화면 보기", lead: (n, s, korean) => `${korean ? "한국 " : ""}서비스 ${n}곳, ${s}장.`, rest: "홈, 검색, 상세, 빈 화면을 나란히 봅니다.", alt: (name, type) => `${name} ${type} 화면` },
    agents: {
      h2: "쓰던 에이전트에서 그대로", more: "연결 방법", lead: "한 번 연결하면 이름만 말해도 됩니다.", rest: "oh-my-design은 로그인 없이 무료입니다.", example: "예시",
      me: "당근 느낌으로 동네 모임 신청 화면을 만들어 줘. oh-my-design에서 값을 가져와서 써 줘.", steps: [["search_references", "당근을 찾았어요"], ["get_design_brief", "색, 버튼, 서체 값을 받았어요"], [null, "받은 값으로 화면을 만들었어요"]],
      said: ({ fill, height }) => `만들었어요. 버튼은 당근 파일에 적힌 대로 ${fill}, 높이 ${height}이에요. 없는 값이 있으면 지어내지 않고 말씀드릴게요.`,
      made: { title: ["토요일 아침", "같이 뛰어요"], place: "서초동, 6명 모집", fields: ["이름", "한 줄 소개"], button: "신청하기" },
    },
  },
};
