/**
 * Words of the New Year page (해요체), approved with the mock-ups on 2026-12-30. The notice's words are the owner's; what they say
 * about sending again and about the number in the browser came with the reviews of the same day.
 */
import type { App } from "@/lib/newyear/browser";
import type { Trouble } from "@/lib/newyear/ask";
import { ENDS_AT } from "@/lib/newyear/event";
import type { Act } from "@/lib/newyear/studio";

export const NEWYEAR_PATH = "/2027";
export const NOTICE_PATH = "/2027/notice";
export const ADDRESS = "https://oh-my-design.kr/2027";

const inSeoul = (at: Date | number) => new Date(at).toLocaleDateString("sv", { timeZone: "Asia/Seoul" });
const [, END_MONTH, END_DAY] = inSeoul(ENDS_AT).split("-").map(Number);
const END = `${END_MONTH}월 ${END_DAY}일 아침 9시까지`, ENDED = `AI로 그리는 느낌은 ${END}였어요.`;

export const COPY = {
  meta: {
    title: "사진 한 장으로 새해 포스터 만들기 | oh-my-design",
    description: "사진 한 장을 고르면 새해 인사 포스터가 나와요. 근하신년, 떡국집 간판, 엄마 카톡부터 토스 느낌, 당근 느낌까지 열두 가지예요. 무료이고 로그인이 없어요.",
    ogAlt: "새해 인사, 어떤 느낌으로 보낼까요? 근하신년과 떡국집 간판부터 토스 느낌, 배민 느낌까지 새해 포스터 견본 열두 장",
  },
  skip: "본문으로 건너뛰기",
  first: {
    title: ["새해 인사,", "어떤 느낌으로 보낼까요?"],
    sub: "사진 한 장이면 새해 포스터가 나와요.",
    start: "내 사진으로 만들기",
    fine: "무료, 로그인 없음. 회사들과 제휴한 행사가 아니에요.",
    over: `${ENDED} 배민 느낌은 계속 만들 수 있어요.`,
  },
  photo: {
    title: "느낌 고르기",
    alt: "고른 사진",
    change: "사진 바꾸기",
    opening: "사진을 여는 중이에요",
    looks: "느낌",
    people: "저와 사진 속 모두가 만 19세 이상이고, 모두 동의했어요.",
    abroad: "사진을 AI로 그리려고 미국의 OpenAI로 보내요. 저희는 남기지 않고, OpenAI는 최대 30일, 법에 따라 더 오래 보관할 수 있어요.",
    more: "보내기 전에 읽을 안내",
    unticked: "두 가지에 모두 동의하면 만들 수 있어요.",
    home: ["사진이 휴대폰 밖으로 나가지 않아요", "배민 느낌은 AI 없이 이 화면에서 바로 만들어요. 아이와 함께 찍은 사진도 괜찮아요."],
    make: "포스터 만들기",
    next: "인사말과 이름은 다음 화면에서 골라요.",
    nextNoNames: "인사말은 다음 화면에서 골라요.",
  },
  making: {
    title: "포스터를 그리는 중이에요",
    status: "그리는 중, 보통 10초",
    slow: "평소보다 오래 걸리고 있어요",
    greeting: "그동안 인사말을 골라 주세요",
    values: (name: string) => `${name}은 이 값에서 나와요`,
    /** The words to ask with stay on one line, or Safari ends a line with their opening mark. */
    catalog: (count: number, name: string) => [`이런 디자인 값이 ${Math.floor(count / 100) * 100}여 곳 있어요. 쓰던 AI에 연결하면 `, `“oh-my-design에서 ${name}으로”`, "라고 부탁할 수 있어요."] as const,
  },
  words: {
    own: "인사말",
    ownHint: "두 줄, 한 줄에 여덟 자까지 크게 들어가요.",
    ownExample: "예: 할머니, 오래오래 봐요",
    names: "보내는 사람",
    namesExample: "예: 지우, 태호",
    year: "2027 정미년, 붉은 양의 해 넣기",
    lacking: (chars: string) => `이 느낌의 글꼴에 없는 글자(${chars})가 있어서 그 줄은 다른 글꼴로 썼어요.`,
    dropped: (chars: string) => `글꼴에 없어서 뺐어요: ${chars}`,
  },
  done: {
    title: "포스터가 나왔어요",
    greeting: "인사말은 몇 번이든 바꿀 수 있어요",
    greetingNames: "인사말과 이름은 몇 번이든 바꿀 수 있어요",
    more: "같은 사진으로 하나 더",
    share: "공유하기",
    save: "저장",
    saved: "저장을 시작했어요",
    preparing: "준비하는 중",
    copy: { copy: "페이지 주소 복사", copied: "복사했어요", failed: "복사하지 못했어요" },
    site: "이 느낌으로 사이트도 만들 수 있어요",
    siteOther: "토스 느낌으로 사이트도 만들 수 있어요",
    connect: "내 AI에 연결하기",
    alt: (name: string, greeting: string) => `${name} 새해 포스터: ${greeting}`,
    broken: "포스터를 완성하지 못했어요. 인터넷 연결을 확인하고 다시 해 보세요. 그림은 그대로 있어요.",
    again: "다시 하기",
  },
  keep: {
    title: "길게 눌러 저장",
    text: "그림을 길게 누르면 사진으로 저장할 수 있어요.",
    app: "저장이 안 되면 이 화면을 캡처하세요. 다른 브라우저에서 열면 처음부터 다시 만들어야 해요.",
    outside: "다른 브라우저에서 열기",
    close: "닫기",
  },
  inApp: {
    text: (app: App) => `${{ kakaotalk: "카카오톡", instagram: "인스타그램", threads: "스레드", facebook: "페이스북", line: "라인", naver: "이 앱", x: "X", other: "이 앱" }[app]} 안에서는 저장과 공유가 안 될 수 있어요.`,
    open: "다른 브라우저에서 열기",
  },
  notice: {
    title: "사진을 보내기 전에 읽어 주세요",
    items: [
      ["보내는 것", "고르신 사진 한 장과 느낌. 인사말과 이름은 보내지 않아요."],
      ["쓰는 까닭", "포스터 그림을 그리려고 보내요."],
      ["받는 곳", "OpenAI(미국)로 가요."],
      ["보내는 때", "“포스터 만들기”를 누를 때 암호화된 연결로 보내요. 그림을 받지 못해 “다시 해 보기”를 누르면 사진을 한 번 더 보내요."],
      ["보관", "저희는 사진도 포스터도 저장하지 않아요. OpenAI는 나쁜 쓰임을 막으려고 보낸 내용을 최대 30일 보관할 수 있어요. 법에 따라 더 오래 보관할 수도 있어요. 학습에는 쓰지 않아요."],
      ["브라우저에 남는 것", "하루 세 장까지 세려고, 페이지를 열 때 임의의 번호 하나를 넣어 두고 아침 9시에 지워요."],
      ["원하지 않으면", "동의하지 않아도 돼요. ‘배민 느낌’은 사진을 보내지 않고 휴대폰 안에서 만들어요."],
      ["쓸 수 있는 사람", "만 19세 이상이에요."],
    ],
    keeper: "담당자",
    close: "닫기",
    back: "포스터 만들러 가기",
  },
} as const;

export interface TroubleWords { title: readonly string[]; text: string; actions: readonly { label: string; act: Act }[] }

const BAEMIN = { label: "배민 느낌으로 만들기", act: "baemin" } as const, AGAIN = { label: "다시 해 보기", act: "again" } as const, OTHER_PHOTO = { label: "다른 사진 고르기", act: "photo" } as const;
const START = { label: "처음으로", act: "first" } as const;
const BAEMIN_WORKS = "배민 느낌은 지금도 만들 수 있어요.";
/** Whether one of the day's three is gone. A gateway's answer, or a count that could not be given back, leaves nobody knowing. */
const counts = (counted: boolean | undefined) => ({ true: "이번 한 장은 하루 세 장에 들어가요.", false: "이번 시도는 하루 세 장에 넣지 않았어요.", undefined: "하루 세 장에서 한 장이 빠졌을 수 있어요." })[String(counted) as "true" | "false" | "undefined"];

export function troubleWords({ code, counted, wait = 0, opensAt }: Trouble, now = new Date()): TroubleWords {
  // The day turns at nine, so after midnight it opens again today. After the last day it does not open again.
  const tomorrow = !opensAt || inSeoul(new Date(opensAt)) !== inSeoul(now), last = Boolean(opensAt) && new Date(opensAt!).getTime() >= ENDS_AT;
  const opens = last ? `AI로 그리는 느낌은 ${END}예요.` : `AI로 그리는 느낌은 ${tomorrow ? "내일" : "오늘"} 아침 9시에 다시 열려요.`;
  const later = last ? START : { label: tomorrow ? "내일 다시 올게요" : "아침에 다시 올게요", act: "first" } as const, today = tomorrow ? "오늘" : "지금";
  switch (code) {
    case "refused": return { title: ["이 사진으로는", "그리지 못했어요"], text: `다른 사진을 골라 주세요. ${counts(counted)}`, actions: [OTHER_PHOTO, BAEMIN] };
    case "day_full": return { title: [`${today} 그릴 수 있는 만큼`, "다 그렸어요"], text: `${opens} ${BAEMIN_WORKS}`, actions: [BAEMIN, later] };
    // The same answer comes when very many people behind one address have used it up.
    case "device_full": return { title: [`${today} 만들 수 있는 만큼`, "다 만들었어요"], text: `한 브라우저에서 하루 세 장까지예요. 같은 인터넷을 아주 많은 분이 쓰면 더 빨리 찰 수 있어요. ${opens} ${BAEMIN_WORKS}`, actions: [BAEMIN, later] };
    case "event_full": return { title: ["준비한 그림을", "모두 그렸어요"], text: "AI로 그리는 느낌은 여기까지예요. 배민 느낌은 계속 만들 수 있어요.", actions: [BAEMIN, START] };
    case "over": return { title: ["새해 포스터 행사가", "끝났어요"], text: `${ENDED} 배민 느낌은 계속 만들 수 있어요.`, actions: [BAEMIN, START] };
    case "closed": return { title: ["지금은 AI로", "그릴 수 없어요"], text: `잠시 뒤에 다시 와 주세요. ${BAEMIN_WORKS}`, actions: [BAEMIN, START] };
    case "crowded": return { title: ["지금 그리는 분이", "많아요"], text: `잠깐 기다렸다가 다시 해 보세요. ${counts(counted)}`, actions: [AGAIN, BAEMIN] };
    case "bot": return { title: ["사람인지", "확인하지 못했어요"], text: `광고 차단을 끄거나 다른 브라우저에서 다시 해 보세요. ${BAEMIN_WORKS}`, actions: [AGAIN, BAEMIN] };
    case "unloaded": return { title: ["페이지를 다시", "불러와 주세요"], text: "사람인지 확인하는 기능을 불러오지 못해서 사진을 보내지 않았어요. 광고 차단을 쓰고 있다면 끄고 다시 불러와 주세요.", actions: [{ label: "페이지 다시 불러오기", act: "reload" }, BAEMIN] };
    case "lost": return { title: ["그림을", "받지 못했어요"], text: `인터넷 연결을 확인하고 다시 해 보세요. 그사이 그림이 그려졌다면 ${counts(undefined)}`, actions: [AGAIN, BAEMIN] };
    case "timeout": return { title: ["그림이", "제때 나오지 않았어요"], text: `잠시 뒤에 다시 해 보세요. ${counts(counted)}`, actions: [AGAIN, BAEMIN] };
    case "undrawn": return { title: ["포스터를", "완성하지 못했어요"], text: "다시 해 보세요. 이미 그려진 그림은 그대로 쓰니 하루 세 장에서 더 빠지지 않아요.", actions: [AGAIN, OTHER_PHOTO] };
    case "unopened": return { title: ["사진을", "열지 못했어요"], text: "인터넷 연결을 확인하고 사진을 다시 골라 주세요.", actions: [{ label: "사진 다시 고르기", act: "photo" }] };
    case "not_picture": return { title: ["이 파일은", "열 수 없어요"], text: "JPG, PNG, HEIC 사진으로 다시 골라 주세요.", actions: [OTHER_PHOTO] };
    case "too_small": return { title: ["사진이 너무 작거나", "길쭉해요"], text: "사람이 크게 나온 다른 사진으로 골라 주세요.", actions: [OTHER_PHOTO] };
    case "too_large": return { title: ["사진이", "너무 커요"], text: "조금 더 작은 사진으로 골라 주세요.", actions: [OTHER_PHOTO] };
    default: return { title: ["지금은 그림을", "그리지 못해요"], text: `저희 쪽 문제예요. ${wait > 60 ? `${Math.ceil(wait / 60)}분쯤` : "잠시"} 뒤에 다시 해 보세요. ${counts(counted)}`, actions: [AGAIN, BAEMIN] };
  }
}
/** On the button until it works again. */
export const inSeconds = (seconds: number): string => `${seconds}초 뒤에 다시 할 수 있어요`;
