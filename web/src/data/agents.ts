/**
 * The agents a person can hand a design to, and how each one connects to this site.
 *
 * `tested` decides what a visitor sees: the day somebody connected that agent to this server and saw it answer, and where
 * that is written down. An agent nobody has run is shown only in a preview built with OMD_ALL_AGENTS=1. Do not fill in a
 * date from documentation: the steps below come from each vendor's pages (docs/research/2026-12-28-platform/
 * 4-agent-packages.md), and only a run shows that they work.
 *
 * Names and marks: agent-marks.ts, keyed by the same ids.
 */
import type { PageLocale } from "@/components/kit/paths";
import type { AgentId } from "./agent-marks";

export const SITE = "https://oh-my-design.kr";
export const MCP_ADDRESS = `${SITE}/api/mcp`;
export const AGENTS_PAGE = `${SITE}/agents.md`;
/** Claude's own address for adding a connector, with the name and the address filled in (claude.com/docs/connectors). */
const CLAUDE_ADD = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=oh-my-design&connectorUrl=${encodeURIComponent(MCP_ADDRESS)}`;

type Both<T> = Readonly<Record<PageLocale, T>>;

/** What a person gives the agent once: a message, a command, values for a form, or a button. */
export type Setup =
  | { kind: "message" | "command" | "values"; text: Both<string> }
  | { kind: "file"; name: string; text: Both<string> }
  | { kind: "link"; href: string; label: Both<string> };

export interface Agent {
  id: AgentId;
  tested: { on: string; evidence: string } | null;
  /** `talk`: connected by a message in its own chat. `settings`: by a setting, a command or a file. */
  by: "talk" | "settings";
  /** Writes code in a project, so on a brand page it takes a command instead of a message with the values. */
  codes?: true;
  /** How it connects, in two or three words. */
  way: Both<string>;
  about: Both<string>;
  /** In order; a word between ** is the vendor's own label. */
  steps: Both<readonly string[]>;
  setup: Setup;
  /** What to say from then on. */
  ask: Both<string>;
  note?: Both<string>;
}

const same = (text: string): Both<string> => ({ en: text, ko: text });

export const AGENTS: readonly Agent[] = [
  {
    id: "muse", tested: null, by: "talk",
    way: { en: "one message", ko: "글 하나" },
    about: { en: "Good for small apps and documents that should look like a real service.", ko: "작은 앱이나 문서를 실제 서비스의 결로 만들 때 좋습니다." },
    steps: {
      en: ["Paste the first message into the chat.", "When it asks for access, check that the address is oh-my-design.kr and allow it.", "Give it the work."],
      ko: ["‘처음 한 번 보내는 글’을 대화창에 붙여 넣습니다.", "접속을 물으면 주소가 oh-my-design.kr인지 보고 허용합니다.", "바로 일을 시킵니다."],
    },
    setup: { kind: "message", text: {
      en: `Make a connector called oh-my-design.\nAddress: ${MCP_ADDRESS}\nKind: remote MCP server, streamable HTTP, no sign-in, read-only\nOnce it is connected, find “calm finance app”, show me what you get, and save it so I can use it again.\nIf that does not work, read ${AGENTS_PAGE} and do what it says.`,
      ko: `oh-my-design이라는 커넥터를 만들어 줘.\n주소: ${MCP_ADDRESS}\n방식: 원격 MCP 서버, streamable HTTP, 로그인 없음, 읽기 전용\n연결되면 ‘차분한 금융 앱’을 찾아서 보여 주고, 다음에도 쓸 수 있게 저장해 줘.\n안 되면 ${AGENTS_PAGE} 를 읽고 거기 적힌 대로 해 줘.`,
    } },
    ask: { en: "Make a Space that keeps our club's dues. Follow the Karrot brief for the screen, and tell me which values you chose yourself.", ko: "동아리 회비를 적는 Space를 만들어 줘. 화면은 당근 요약을 따르고, 네가 정한 값이 있으면 알려 줘." },
  },
  {
    id: "grok-bot", tested: null, by: "talk",
    way: { en: "one message", ko: "글 하나" },
    about: { en: "Good for pages and slides you send as a link.", ko: "링크로 보내는 페이지와 슬라이드를 만들 때 좋습니다." },
    steps: {
      en: ["Send the first message.", "From the next message on, give it work.", "If you like the result, say “save this as a skill”."],
      ko: ["‘처음 한 번 보내는 글’을 보냅니다.", "다음 메시지부터 일을 시킵니다.", "마음에 들면 “이 방법을 스킬로 저장해 줘”라고 합니다."],
    },
    setup: { kind: "message", text: { en: `Add ${MCP_ADDRESS} as an MCP server called oh-my-design. There is no sign-in.`, ko: `${MCP_ADDRESS} 를 oh-my-design이라는 이름의 MCP 서버로 추가해 줘. 로그인은 없어.` } },
    ask: { en: "Turn this month's sales table into a one-page report. Use only the Toss brief for color and type. I will send it as a link.", ko: "이번 달 매출 표로 한 페이지 보고서를 만들어 줘. 색과 글자는 토스 요약만 써. 링크로 보낼 거야." },
  },
  {
    id: "pickle", tested: null, by: "talk",
    way: { en: "one message", ko: "글 하나" },
    about: { en: "Reads an address and remembers it. Good when the job includes writing an order or calling a shop.", ko: "주소를 읽고 기억합니다. 주문서를 쓰거나 가게에 전화하는 일까지 맡길 때 좋습니다." },
    steps: {
      en: ["Paste the first message into the main chat.", "Give it the work."],
      ko: ["‘처음 한 번 보내는 글’을 기본 채팅에 붙여 넣습니다.", "바로 일을 시킵니다."],
    },
    setup: { kind: "message", text: {
      en: `Open ${AGENTS_PAGE}, read it and remember it. When I name a company's look from now on, find that company's values the way it says and use them. If a value is not there, tell me; do not make it up.`,
      ko: `${AGENTS_PAGE} 를 열어서 읽고 기억해 줘. 앞으로 내가 “당근 느낌”처럼 회사 이름을 대면, 거기 적힌 방법으로 그 회사의 값을 찾아서 써. 없는 값은 지어내지 말고 알려 줘.`,
    } },
    ask: {
      en: "Write a print order for a flea market poster in Karrot's look, then call three print shops nearby and ask only for price and delivery time. Do not order. Tell them the colors are screen values, so we will match them on a proof.",
      ko: "당근 느낌으로 벼룩시장 포스터 주문서를 쓰고, 동네 인쇄소 세 곳에 전화로 가격과 납기만 물어봐 줘. 주문은 하지 마. 색은 화면용 값이라 교정을 보고 맞춘다고 해 줘.",
    },
    note: { en: "Our values were measured on screens, so there is no print color (CMYK).", ko: "우리 값은 화면에서 잰 것이라 인쇄 색(CMYK)은 없습니다." },
  },
  {
    id: "chatgpt", tested: null, by: "settings",
    way: { en: "a plugin", ko: "플러그인" },
    about: { en: "Add it once as a plugin and call it from any chat.", ko: "플러그인으로 한 번 추가하면 모든 대화에서 부를 수 있습니다." },
    steps: {
      en: ["On ChatGPT's plugin page press + and choose **Add custom MCP server**.", "Enter the name and the address, and leave authentication at none.", "Read the notice and press **I understand and want to continue**.", "Press **Create as a plugin** and install it.", "Call @oh-my-design in a chat."],
      ko: ["ChatGPT의 플러그인 화면에서 +를 누르고 **Add custom MCP server**를 고릅니다.", "이름과 주소를 넣고 인증은 없음으로 둡니다.", "안내를 읽고 **I understand and want to continue**를 누릅니다.", "**Create as a plugin**을 누르고 설치합니다.", "대화에서 @oh-my-design을 부릅니다."],
    },
    setup: { kind: "values", text: { en: `Name     oh-my-design\nAddress  ${MCP_ADDRESS}\nAuth     none`, ko: `이름  oh-my-design\n주소  ${MCP_ADDRESS}\n인증  없음` } },
    ask: { en: "@oh-my-design Make our café's menu as one sheet. Follow the Baemin brief for color and type.", ko: "@oh-my-design 우리 카페 메뉴판을 한 장으로 만들어 줘. 색과 글자는 배달의민족 요약을 따라 줘." },
  },
  {
    id: "dots", tested: null, by: "settings",
    way: { en: "through ChatGPT", ko: "ChatGPT로" },
    about: { en: "Your own agent inside ChatGPT. It uses the plugins installed there.", ko: "ChatGPT에서 만드는 나만의 에이전트입니다. ChatGPT에 설치한 플러그인을 씁니다." },
    steps: {
      en: ["Finish the ChatGPT connection above.", "Give your dot work, saying “with oh-my-design”."],
      ko: ["위의 ChatGPT 연결을 먼저 마칩니다.", "Dot에게 “oh-my-design으로”라고 말하며 일을 시킵니다."],
    },
    setup: { kind: "message", text: {
      en: "Find Toss's design brief with oh-my-design and remember it. Make my reports with those values from now on, and tell me when a value is not there instead of making it up.",
      ko: "oh-my-design으로 토스의 디자인 요약을 찾아서 기억해 둬. 앞으로 내 보고서는 그 값으로 만들고, 거기 없는 값은 지어내지 말고 알려 줘.",
    } },
    ask: { en: "Every Monday at 9, turn last week's sales sheet into a one-page report and post it to Slack. Follow oh-my-design's Toss brief for the design.", ko: "매주 월요일 9시에 지난주 매출 시트를 한 장짜리 보고서로 만들어서 슬랙에 올려 줘. 디자인은 oh-my-design의 토스 요약을 따라 줘." },
  },
  {
    id: "claude", tested: null, by: "settings",
    way: { en: "a button", ko: "버튼" },
    about: { en: "The button opens a window with the name and the address filled in.", ko: "버튼을 누르면 이름과 주소가 채워진 창이 열립니다." },
    steps: {
      en: ["Press **Add to Claude**, then continue.", "Leave the sign-in at none and add it.", "Give it work in a new chat."],
      ko: ["**Claude에 추가**를 누르고 계속을 누릅니다.", "로그인 방식은 없음으로 두고 추가를 누릅니다.", "새 대화에서 일을 시킵니다."],
    },
    setup: { kind: "link", href: CLAUDE_ADD, label: { en: "Add to Claude", ko: "Claude에 추가" } },
    ask: { en: "Put the buttons and type sizes of Toss, Karrot and 29CM side by side, and pick the one that fits a booking screen for older people, with your reasons.", ko: "토스, 당근, 29CM의 버튼과 글자 크기를 나란히 놓고, 어르신용 예약 화면에 맞는 쪽을 이유와 함께 골라 줘." },
  },
  {
    id: "claude-code", tested: { on: "2026-12-28", evidence: "docs/agent-doors/E2E.md" }, by: "settings", codes: true,
    way: { en: "one command", ko: "명령 한 줄" },
    about: { en: "A coding agent: it builds the screen itself.", ko: "화면을 직접 만드는 코딩 에이전트입니다." },
    steps: { en: ["Run the command once in your terminal.", "Give it work in your project."], ko: ["터미널에서 명령을 한 번 실행합니다.", "프로젝트에서 일을 시킵니다."] },
    setup: { kind: "command", text: same(`claude mcp add --transport http oh-my-design ${MCP_ADDRESS}`) },
    // The default scope, as `claude mcp get` prints it: "private to you in this project" (2.1.358).
    note: { en: "It connects the project you run it in. Add --scope user to the command to connect all of them.", ko: "명령을 실행한 프로젝트에만 연결됩니다. 모든 프로젝트에 연결하려면 명령에 --scope user를 붙이세요." },
    ask: { en: "Fix this project's button with Karrot's button values. Include hover, pressed and focus, and leave the source in a comment.", ko: "당근 버튼 값으로 이 프로젝트의 버튼을 고쳐 줘. 올림, 누름, 초점까지 넣고 출처를 주석으로 남겨." },
  },
  {
    id: "cursor", tested: null, by: "settings", codes: true,
    way: { en: "a settings file", ko: "설정 파일" },
    about: { en: "A coding agent: it builds the screen itself.", ko: "화면을 직접 만드는 코딩 에이전트입니다." },
    steps: { en: ["Add this to the settings file once.", "Give it work in your project."], ko: ["설정 파일에 한 번 넣습니다.", "프로젝트에서 일을 시킵니다."] },
    setup: { kind: "file", name: "~/.cursor/mcp.json", text: same(`{ "mcpServers": { "oh-my-design": { "url": "${MCP_ADDRESS}" } } }`) },
    ask: { en: "Fix this project's button with Karrot's button values. Include hover, pressed and focus, and leave the source in a comment.", ko: "당근 버튼 값으로 이 프로젝트의 버튼을 고쳐 줘. 올림, 누름, 초점까지 넣고 출처를 주석으로 남겨." },
  },
  {
    id: "codex", tested: null, by: "settings", codes: true,
    way: { en: "one command", ko: "명령 한 줄" },
    about: { en: "A coding agent: it builds the screen itself.", ko: "화면을 직접 만드는 코딩 에이전트입니다." },
    steps: { en: ["Run the command once in your terminal.", "Give it work in your project."], ko: ["터미널에서 명령을 한 번 실행합니다.", "프로젝트에서 일을 시킵니다."] },
    setup: { kind: "command", text: same(`codex mcp add oh-my-design --url ${MCP_ADDRESS}`) },
    ask: { en: "Fix this project's button with Karrot's button values. Include hover, pressed and focus, and leave the source in a comment.", ko: "당근 버튼 값으로 이 프로젝트의 버튼을 고쳐 줘. 올림, 누름, 초점까지 넣고 출처를 주석으로 남겨." },
  },
];

/** The agents a page may show: those somebody has run, or all of them in a preview built with OMD_ALL_AGENTS=1. */
export function shownAgents(env: Record<string, string | undefined> = process.env): readonly Agent[] {
  return env.OMD_ALL_AGENTS === "1" ? AGENTS : AGENTS.filter((agent) => agent.tested);
}
