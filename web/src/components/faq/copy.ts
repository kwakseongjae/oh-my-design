import { CONNECT_PATH, SUPPORT_PATH, type PageLocale } from "@/components/kit/paths";
import { AGENT_MARKS } from "@/data/agent-marks";
import { AGENTS } from "@/data/agents";
import { REFERENCE_QUALITY_COUNTS } from "@/data/reference-quality.generated";
import { REFERENCE_COUNT } from "@/lib/catalog-count";

/** An answer is plain text with `code` and [links](/path); faq-page.tsx draws both, and the structured data drops the marks. */
export interface FaqItem { q: string; a: string }
export interface FaqCopy { meta: { title: string; description: string }; h1: string; groups: { title: string; items: FaqItem[] }[] }

const all = REFERENCE_COUNT, verified = REFERENCE_QUALITY_COUNTS.verified_v2;
const agents = (locale: PageLocale) => AGENTS.map((a) => AGENT_MARKS[a.id].name[locale]);

/** What people ask, each language in its own words (owner-approved mock-up, 2026-12-30). */
export const FAQ_COPY: Record<PageLocale, FaqCopy> = {
  en: {
    meta: {
      title: "Questions about oh-my-design and DESIGN.md",
      description: "What oh-my-design does, which AI agents it works with, where its values come from, and what you may do with the logos.",
    },
    h1: "Questions people ask",
    groups: [
      { title: "Getting started", items: [
        { q: "What does oh-my-design do?", a: `It keeps the colors, typefaces and buttons of ${all} real products, from Toss and Karrot to Apple. Connect the AI agent you already use, say “make it look like Toss”, and it looks the values up. There are logos and real app screens too.` },
        { q: "What is a DESIGN.md?", a: "A text file that describes one company’s design so that an AI can read it: colors, typefaces, spacing, button sizes and the rules the company keeps. Every company page has a button that copies it." },
        { q: "Which AI can I use it with?", a: `[Connect](${CONNECT_PATH.en}) has the steps for ${agents("en").slice(0, -1).join(", ")} and ${agents("en").at(-1)}. Any other agent that supports MCP takes the same address.` },
        { q: "Can I use it without connecting anything?", a: "Yes. Copy the DESIGN.md from a company’s page into your chat. If your AI can open web pages, ask it to read `oh-my-design.kr/toss/brief.md` first." },
        { q: "Is it free?", a: "Yes. There is no sign-in and nothing to pay for." },
      ] },
      { title: "Values", items: [
        { q: "Where do the values come from?", a: `From the screens and design documents each company has made public. For ${verified} of the ${all}, every value is recorded with the page it was read on. The rest are checked in part, or were collected in an older way. Each page ends with where and when its values were read.` },
        { q: "Why is a value missing?", a: "Because it could not be confirmed. It is left out, not filled with something close, and your AI is told not to make it up." },
        { q: "Can I use the company’s typeface?", a: "If it is public, the page says where to get it. If only the company may use it, the page names the free typeface that measures closest in height and width." },
        { q: "I found a wrong value.", a: `Send the company’s name and an address where it can be checked, from [Contact](${SUPPORT_PATH.en}). It will be read again and corrected.` },
      ] },
      { title: "Logos and rights", items: [
        { q: "May I use the logos?", a: "They belong to their companies. Each one comes with where it was taken from and what its company asks. Where it could look like a partnership, ask the company first." },
        { q: "Is it all right to make something in a company’s style?", a: "Learn from its colors, spacing and buttons. Do not add its name and logo so that your work looks like the company’s own." },
        { q: "Can you add or remove my company?", a: `Yes. Tell us from [Contact](${SUPPORT_PATH.en}). To be added, a name and a site address are enough. If you ask to be removed, you will be.` },
        { q: "Is what I tell my AI kept?", a: "No. We count which company’s values were asked for, and how often. The [privacy policy](/privacy) says more." },
      ] },
    ],
  },
  ko: {
    meta: {
      title: "자주 묻는 질문 — oh-my-design과 DESIGN.md",
      description: "oh-my-design이 무엇을 해 주는지, 어떤 AI에서 쓰는지, 값은 어디에서 가져왔는지, 로고를 써도 되는지 답합니다.",
    },
    h1: "자주 묻는 질문",
    groups: [
      { title: "시작하기", items: [
        { q: "oh-my-design은 무엇을 해 주나요?", a: `토스, 당근, 애플 같은 실제 서비스 ${all}곳의 색, 서체, 버튼 값을 모아 두었습니다. 쓰던 AI 에이전트에 연결하면 “토스 느낌으로 만들어 줘”라고 할 때 AI가 그 값을 찾아 씁니다. 로고와 실제 앱 화면도 볼 수 있습니다.` },
        { q: "DESIGN.md가 무엇인가요?", a: "한 회사의 디자인을 AI가 읽을 수 있게 적은 글 파일입니다. 색, 서체, 간격, 버튼 크기, 지키는 규칙이 한 파일에 들어 있습니다. 회사 페이지마다 복사 버튼이 있습니다." },
        { q: "어떤 AI에서 쓸 수 있나요?", a: `${agents("ko").join(", ")}에서 쓰는 방법을 [연결하기](${CONNECT_PATH.ko})에 차례대로 적었습니다. MCP를 지원하는 다른 에이전트도 같은 주소로 연결합니다.` },
        { q: "연결하지 않고도 쓸 수 있나요?", a: "네. 회사 페이지에서 DESIGN.md를 복사해 대화창에 붙이면 됩니다. 인터넷을 여는 AI에게는 `oh-my-design.kr/toss/brief.md`를 읽고 만들어 달라고 해도 됩니다." },
        { q: "무료인가요?", a: "네. 로그인도 결제도 없습니다." },
      ] },
      { title: "값", items: [
        { q: "값은 어디에서 가져왔나요?", a: `회사가 공개한 화면과 디자인 문서에서 읽었습니다. ${all}곳 가운데 ${verified}곳은 값마다 읽은 페이지가 기록되어 있고, 나머지는 일부만 확인했거나 예전 방식으로 모은 것입니다. 회사 페이지 아래에 읽은 곳과 날짜가 있습니다.` },
        { q: "비어 있는 값은 왜 그런가요?", a: "확인하지 못한 값입니다. 비슷한 값으로 채우지 않습니다. AI에게도 없는 값은 지어내지 말라고 함께 알려 줍니다." },
        { q: "그 회사 서체를 쓸 수 있나요?", a: "공개된 서체는 받는 곳을 알려 드립니다. 그 회사만 쓰는 서체는 글자 높이와 폭을 재서 가장 가까운 무료 서체를 함께 적었습니다." },
        { q: "틀린 값을 찾았어요.", a: `[문의하기](${SUPPORT_PATH.ko})에서 회사 이름과 확인할 수 있는 주소를 보내 주세요. 다시 확인해서 고칩니다.` },
      ] },
      { title: "로고와 권리", items: [
        { q: "로고를 써도 되나요?", a: "로고는 각 회사의 것입니다. 로고마다 받은 곳과 그 회사가 정한 조건을 적어 두었습니다. 제휴한 것처럼 보일 수 있는 곳에 쓰려면 그 회사에 먼저 물어보세요." },
        { q: "그 회사처럼 만들어도 괜찮은가요?", a: "색과 간격, 버튼 모양을 참고하는 데 쓰세요. 이름과 로고까지 넣어 그 회사가 만든 것처럼 보이게 하면 안 됩니다." },
        { q: "우리 회사를 넣거나 내리고 싶어요.", a: `[문의하기](${SUPPORT_PATH.ko})에서 알려 주세요. 넣을 때는 이름과 사이트 주소만 있으면 되고, 내려 달라고 하시면 내립니다.` },
        { q: "제가 AI에게 한 말이 저장되나요?", a: "아니요. 어느 회사의 값을 몇 번 불렀는지만 셉니다. 자세한 것은 [개인정보 처리방침](/privacy/ko)에 있습니다." },
      ] },
    ],
  },
};
