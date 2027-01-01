/**
 * Words of /ko/motion (합니다체), owner-approved mock-up of 2027-01-01. In Korean only: the page is made of Korean words for how
 * things move. The numbers are not here; they come from data/motion-words.json, and so do the ones in the rules.
 */
import type { Limits, WordId } from "./values";

export const MOTION_PATH = "/ko/motion";

export const MOTION_COPY = {
  meta: {
    title: "느낌으로 찾는 움직임 — 스르륵, 쫀득하게, 톡에 맞는 회사들의 값",
    description: "스르륵, 쫀득하게, 톡처럼 느낌만 알면 됩니다. 토스, 당근, Google, Apple이 공개한 시간과 곡선을 움직임으로 보고, 쓰던 AI에 보낼 문장을 복사하세요.",
  },
  h1: ["느낌으로 찾는", "움직임"],
  sub: ["「스르륵」처럼 느낌만 알면 됩니다.", "그 느낌에 맞는 회사들의 값을 찾아 두었습니다."],
  words: "낱말",
  copy: "문장 복사",
  once: "한 번 움직이기",
  /** The button for the whole page, before and after it is pressed. */
  stop: "모두 멈추기",
  go: "다시 움직이기",
  held: "고정",
  rule: "저희가 나눈 기준",
  /** Marks what is not from the company whose row it is on. */
  ours: (what: string) => `저희가 고른 값: ${what}`,
  notes: [
    "숫자는 각 회사가 공개한 문서와 코드에서 2027년 1월 1일에 읽었습니다. 회사별 예시가 번갈아 재생되고, 이름을 누르면 그 회사의 예시만 되풀이합니다. 모두 멈췄거나 기기에서 움직임 줄이기를 켰다면 누른 예시만 한 번 재생됩니다.",
    "낱말과 값을 이은 것은 저희입니다. 회사가 그 낱말을 쓰지는 않았습니다. 그림, 움직이는 거리, 쉬는 시간도 저희가 정했습니다.",
  ],
} as const;

/** `calm`: what we ask for instead, for people who asked their device for less motion. */
export const WORD_COPY: Readonly<Record<WordId, { word: string; means: string; ask: string; calm: string }>> = {
  glide: { word: "스르륵", means: "미끄러지듯 들어와 조용히 멈춥니다.", ask: "바텀시트가 스르륵 올라오게 해 주세요.", calm: "위치와 크기는 그대로 두고 불투명도만 0에서 1로 올려 주세요." },
  springy: { word: "쫀득하게", means: "멈출 자리를 살짝 지나쳤다가 돌아옵니다.", ask: "하트를 누르면 쫀득하게 채워지게 해 주세요.", calm: "튀는 움직임 없이 바로 채워 주세요." },
  tap: { word: "톡", means: "손끝에서 짧게 눌렸다가 바로 돌아옵니다.", ask: "버튼이 톡 눌리게 해 주세요.", calm: "크기는 그대로 두고 색만 바꿔 주세요." },
  pop: { word: "뿅", means: "작게 시작해 단번에 커집니다.", ask: "말풍선이 뿅 나타나게 해 주세요.", calm: "위치와 크기는 그대로 두고 불투명도만 0에서 1로 올려 주세요." },
  melt: { word: "사르르", means: "제자리에서 서서히 또렷해집니다.", ask: "사진이 사르르 나타나게 해 주세요.", calm: "바로 보이게 해 주세요." },
  dash: { word: "휙", means: "천천히 떠나다가 남은 길을 짧은 시간에 지나갑니다.", ask: "알림을 지우면 옆으로 휙 사라지게 해 주세요.", calm: "위치와 크기는 그대로 두고 불투명도만 1에서 0으로 내려 주세요." },
  roll: { word: "또르르", means: "하나씩 차례로 굴러 들어옵니다.", ask: "숫자가 또르르 굴러 바뀌게 해 주세요.", calm: "구르는 움직임 없이 바로 바꿔 주세요." },
  spin: { word: "빙글빙글", means: "쉬지 않고 같은 자리를 돕니다.", ask: "불러오는 동안 동그라미가 빙글빙글 돌게 해 주세요.", calm: "돌리는 대신 「불러오는 중」이라는 글로 알려 주세요." },
};

export const seconds = (ms: number) => `${+(ms / 1000).toFixed(3)}초`;
/** The joiner keeps a particle on the line of its number (60%가). */
const percent = (share: number) => `${+(share * 100).toFixed(1)}%\u2060`;

/** The rule under each word, written from the limits that the values are held to. */
export const RULE_COPY: Readonly<Record<WordId, (limits: Limits) => string>> = {
  glide: (l) => `전체 시간의 ${percent(l.halfMax!)} 안에 절반을 지나고, 멈출 자리를 ${percent(l.peakMax! - 1)} 넘게 지나치지 않는 값`,
  springy: (l) => `멈출 자리를 ${percent(l.peakMin! - 1)} 넘게 지나쳤다가 돌아오는 값`,
  tap: (l) => `누를 때 쓰고, 움직임의 ${percent(0.9)}가 ${seconds(l.ninetyMaxMs!)} 안에 끝나는 값`,
  pop: (l) => `제 크기의 ${percent(l.startScaleMax!)} 이하에서 시작해, 커지는 움직임의 ${percent(0.9)}가 ${seconds(l.ninetyMaxMs!)} 안에 끝나는 값`,
  melt: (l) => `자리와 크기는 그대로 두고, 불투명도만 ${seconds(l.lastsMinMs!)} 이상에 걸쳐 바꾸는 값`,
  dash: (l) => `사라질 때 쓰고, 전체 시간의 ${percent(l.halfMin!)}가 지나서야 절반을 지나는 값`,
  roll: (l) => `제 높이만큼 굴러 앞의 것과 바뀌거나, ${seconds(l.gapMinMs!)} 이상 간격을 두고 차례로 들어오는 값`,
  spin: (l) => `불러오는 동안 ${l.turnMinDeg}도 이상을 고른 빠르기로(차이 ${percent(l.unevenMax!)} 이내) 되풀이해 도는 값`,
};
