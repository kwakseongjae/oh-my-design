/**
 * The agents a person can hand a design to, in the order the pages show them, and what each one is given once.
 *
 * All nine are shown (owner, 2026-12-29). What a page says about one is only what somebody did: `steps` are written down
 * from a run, never from documentation, and `tested` is the day an agent answered from this server. One without a day
 * says so wherever it is offered, steps or not; one without steps gets the address to paste.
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

/** What a person gives the agent once: something to copy, or a page of its own that is already filled in. */
export type Setup =
  | { kind: "command" | "settings" | "address" | "message"; text: Both<string> }
  | { kind: "link"; href: string };

export interface Agent {
  id: AgentId;
  /** The day it answered a question from this server, and where that is written down. */
  tested: { on: string; evidence: string } | null;
  /** How it connects, in a few words. */
  way: Both<string>;
  setup: Setup;
  /** The button that gives it. */
  action: Both<string>;
  /** What the person who connected it did, in order; a word between ** is the vendor's own label. */
  steps: Both<readonly string[]> | null;
  /** The step that uses what is given, counted from 0; the first when left out. */
  givenAt?: number;
  note?: Both<string>;
}

const same = (text: string): Both<string> => ({ en: text, ko: text });
const COMMAND = { en: "Paste one command", ko: "명령 한 줄 붙여 넣기" };
const MESSAGE = { en: "Send a message", ko: "글 보내기" };
const ADDRESS = { en: "Paste the address", ko: "주소 붙여 넣기" };
const IN_TERMINAL = {
  en: ["Run the command once in your terminal.", "In your project, say “make it look like Karrot, from oh-my-design”."],
  ko: ["터미널에서 명령을 한 번 실행합니다.", "프로젝트에서 “oh-my-design에서 당근 느낌으로 만들어 줘”라고 말합니다."],
};

/** Adding a server to ChatGPT, taken on a Pro account. The buttons were seen in Korean only, so the English says what each does and quotes none. */
const IN_CHATGPT = {
  en: ["In ChatGPT open Plugins from the left menu, press Add and choose to add your own MCP server.", "Name it oh-my-design, paste this address as the server URL, and set sign-in to none.", "Tick that you understand, then create it.", "On the next screen press the button that connects oh-my-design."],
  ko: ["ChatGPT 왼쪽 메뉴에서 **플러그인**, **추가**, **사용자 지정 MCP 서버 추가**를 차례로 누릅니다.", "이름은 oh-my-design, 서버 URL은 이 주소로 넣고 인증은 **인증 없음**으로 바꿉니다.", "**이해했으며 계속 진행하겠습니다**에 표시하고 **플러그인으로 생성**을 누릅니다.", "다음 화면에서 **oh-my-design 연결**을 누릅니다."],
};

export const AGENTS: readonly Agent[] = [
  {
    id: "claude-code", tested: { on: "2026-12-28", evidence: "docs/agent-doors/E2E.md" }, way: COMMAND, steps: IN_TERMINAL,
    setup: { kind: "command", text: same(`claude mcp add --transport http oh-my-design ${MCP_ADDRESS}`) },
    action: { en: "Copy the Claude Code command", ko: "Claude Code 명령 복사" },
    // The default scope, as `claude mcp get` prints it: "private to you in this project" (2.1.358).
    note: { en: "It connects the project you run it in. Add --scope user to the command to connect all of them.", ko: "명령을 실행한 프로젝트에만 연결됩니다. 모든 프로젝트에 연결하려면 명령에 --scope user를 붙이세요." },
  },
  {
    id: "codex", tested: { on: "2026-12-29", evidence: "docs/agent-doors/E2E.md" }, way: COMMAND, steps: IN_TERMINAL,
    setup: { kind: "command", text: same(`codex mcp add oh-my-design --url ${MCP_ADDRESS}`) },
    action: { en: "Copy the Codex command", ko: "Codex 명령 복사" },
  },
  {
    id: "chatgpt", tested: null, way: ADDRESS,
    setup: { kind: "address", text: same(MCP_ADDRESS) },
    steps: IN_CHATGPT,
    givenAt: 1,
    action: { en: "Copy the address for ChatGPT", ko: "ChatGPT에 넣을 주소 복사" },
  },
  {
    id: "dots", tested: { on: "2026-12-29", evidence: "docs/agent-doors/E2E.md" }, way: { en: "Through ChatGPT", ko: "ChatGPT를 통해" },
    setup: { kind: "address", text: same(MCP_ADDRESS) },
    steps: { en: [...IN_CHATGPT.en, "Then ask your dot, in the talk you already have: “take Karrot’s colors and mood from oh-my-design and draw a tall poster for a neighborhood flea market, as an image”."], ko: [...IN_CHATGPT.ko, "하던 대화에서 dots에게 부탁합니다. “oh-my-design에서 당근의 색과 분위기를 가져와서, 동네 벼룩시장을 알리는 세로 포스터를 이미지로 한 장 그려 줘”처럼 말합니다."] },
    givenAt: 1,
    action: { en: "Copy the address for dots", ko: "dots에 넣을 주소 복사" },
  },
  {
    id: "muse", tested: { on: "2026-12-29", evidence: "docs/agent-doors/E2E.md" }, way: MESSAGE,
    steps: {
      en: ["Open a new chat and send this message.", "When it asks for permission, check that the address is oh-my-design.kr. Allowing the site always keeps it from asking at every step.", "From then on name oh-my-design in what you ask: “make a screen that looks like Karrot, with the values from oh-my-design”."],
      ko: ["새 채팅을 열고 이 글을 보냅니다.", "허용을 물으면 주소가 oh-my-design.kr인지 확인합니다. **이 사이트 항상 허용**을 고르면 단계마다 다시 묻지 않습니다.", "다음부터는 “당근 느낌으로 화면을 만들어 줘. oh-my-design에서 값을 가져와 줘”처럼 oh-my-design을 함께 말합니다."],
    },
    setup: { kind: "message", text: {
      en: `Make a connector called oh-my-design.\nAddress: ${MCP_ADDRESS}\nKind: remote MCP server, streamable HTTP, no sign-in, read-only\nOnce it is connected, find “calm finance app”, show me what you get, and save it so I can use it again.\nIf that does not work, read ${AGENTS_PAGE} and do what it says.`,
      ko: `oh-my-design이라는 커넥터를 만들어 줘.\n주소: ${MCP_ADDRESS}\n방식: 원격 MCP 서버, streamable HTTP, 로그인 없음, 읽기 전용\n연결되면 ‘차분한 금융 앱’을 찾아서 보여 주고, 다음에도 쓸 수 있게 저장해 줘.\n안 되면 ${AGENTS_PAGE} 를 읽고 거기 적힌 대로 해 줘.`,
    } },
    action: { en: "Copy the message for Muse", ko: "Muse에게 보낼 글 복사" },
  },
  {
    id: "claude", tested: null, way: { en: "Press a button", ko: "버튼 누르기" },
    setup: { kind: "link", href: CLAUDE_ADD },
    action: { en: "Add to Claude", ko: "Claude에 추가" },
    steps: {
      en: ["In the window that opens press **Continue**, then **Review and add**.", "On the next page press **Connect**.", "The first time it asks for permission. **Always allow** keeps it from asking again."],
      ko: ["열린 창에서 **계속**을 누르고, 이어서 **확인 후 추가**를 누릅니다.", "연결 화면에서 **연결**을 누릅니다.", "처음 쓸 때 허용을 묻습니다. **항상 허용**을 고르면 다시 묻지 않습니다."],
    },
  },
  {
    id: "cursor", tested: null, way: { en: "Paste into the settings", ko: "설정에 붙여 넣기" }, steps: null,
    setup: { kind: "settings", text: same(`{ "mcpServers": { "oh-my-design": { "url": "${MCP_ADDRESS}" } } }`) },
    action: { en: "Copy the Cursor settings", ko: "Cursor 설정 복사" },
    note: { en: "It goes into ~/.cursor/mcp.json.", ko: "~/.cursor/mcp.json 파일에 넣습니다." },
  },
  {
    id: "grok-bot", tested: null, way: MESSAGE, steps: null,
    setup: { kind: "message", text: { en: `Add ${MCP_ADDRESS} as an MCP server called oh-my-design. There is no sign-in.`, ko: `${MCP_ADDRESS} 를 oh-my-design이라는 이름의 MCP 서버로 추가해 줘. 로그인은 없어.` } },
    action: { en: "Copy the message for Grok Bot", ko: "Grok Bot에게 보낼 글 복사" },
  },
  {
    id: "pickle", tested: null, way: MESSAGE, steps: null,
    setup: { kind: "message", text: {
      en: `Open ${AGENTS_PAGE}, read it and remember it. When I say something like “make it look like Karrot, from oh-my-design” from now on, find that company's values the way it says and use them. If a value is not there, tell me; do not make it up.`,
      ko: `${AGENTS_PAGE} 를 열어서 읽고 기억해 줘. 앞으로 내가 “oh-my-design에서 당근 느낌으로”처럼 회사 이름을 대면, 거기 적힌 방법으로 그 회사의 값을 찾아서 써. 없는 값은 지어내지 말고 알려 줘.`,
    } },
    action: { en: "Copy the message for Pickle", ko: "피클에게 보낼 글 복사" },
  },
];

/** The agent each page starts on: one that somebody here has connected and seen answer. */
export const FIRST_AGENT: Readonly<Record<"brand" | "connect", AgentId>> = { brand: "claude-code", connect: "muse" };

/** What one agent is given, for the client: text to copy, or an address to open. */
export interface Handover { agent: AgentId; what: "command" | "settings" | "address" | "message" | "link"; label: string; text?: string; href?: string }
export function handoverOf(agent: Agent, locale: PageLocale): Handover {
  const { setup } = agent;
  return { agent: agent.id, what: setup.kind, label: agent.action[locale], ...(setup.kind === "link" ? { href: setup.href } : { text: setup.text[locale] }) };
}

/** Said wherever an agent is offered that has not answered from this server: some were connected, some were not. Null: it has. `short` is for a card. */
export function untriedLine({ tested, steps }: Agent, locale: PageLocale, short = false): string | null {
  return tested ? null : (steps ? CONNECTED : UNTRIED)[short ? "short" : "line"][locale];
}
const UNTRIED: Record<"line" | "short", Both<string>> = {
  line: { en: "We have not tried this one ourselves yet.", ko: "저희가 아직 직접 연결해 보지 않았습니다." },
  short: { en: "Not tried yet", ko: "아직 연결해 보지 않음" },
};
const CONNECTED: Record<"line" | "short", Both<string>> = {
  line: { en: "We have connected this one, but have not had an answer from it yet.", ko: "연결은 해 봤지만, 아직 답을 받아 보지는 못했습니다." },
  short: { en: "Connected, no answer yet", ko: "연결만 해 봄" },
};
