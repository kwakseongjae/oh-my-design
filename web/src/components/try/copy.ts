/**
 * Words of /ko/try and of its sheet to print (합니다체; the sentences to send are in the plain speech people use with an
 * agent). The page is in Korean only. Owner-approved mock-up, 2026-12-30. The sentences behind a copy button are not here:
 * they are records of what was sent (data/try-runs.json).
 */
export const TRY_PATH = "/ko/try";
export const SHEET_PATH = "/ko/try/print";

export const TRY_COPY = {
  meta: {
    title: "코드 없이 AI로 가게 소개 페이지, 포스터, PPT 만들기 — 복사해서 쓰는 문장",
    description: "코드를 몰라도 됩니다. 문장을 복사해서 쓰던 AI에 붙여 넣으세요. 소개 페이지, 포스터, 앱 화면, 발표 자료를 토스, 당근, 배민 같은 회사 느낌으로 부탁하는 문장과 그 결과입니다.",
  },
  h1: ["이것부터", "부탁해 보세요"],
  sub: "코드를 몰라도 됩니다. 문장을 복사해서 쓰던 AI에 붙여 넣으세요.",
  shops: {
    label: "같은 부탁에서 회사 이름만 바꿨습니다",
    names: "회사 이름",
    alt: (name: string) => `${name} 느낌으로 부탁해서 나온 붕어빵 가게 소개 페이지`,
  },
  copy: "문장 복사",
  others: {
    title: "다른 것도 됩니다",
    // `shown`: the parts of a long sentence that its card shows, word for word.
    items: [
      { id: "poster", name: "포스터", alt: "주황색 천막 아래에서 이웃들이 물건을 고르는 벼룩시장 포스터" },
      { id: "phone", name: "앱 화면", alt: "중고 자전거 한 대를 파는 휴대폰 화면" },
      { id: "deck", name: "발표 자료", alt: "동네 벼룩시장 제안서 PPT 가운데 세 장", shown: ["당근 느낌으로 동네 벼룩시장", "구청에 낼 제안서 PPT 여섯 장"], note: "소개 사이트까지 함께 부탁한 글입니다. 복사하면 전체가 들어갑니다." },
    ],
  },
  own: {
    title: "내 가게로 바꿀 때는 세 곳만",
    /** An example to read, not one that was sent: it has no copy button. The parts with a number are the three to change. */
    line: [["당근 느낌으로", 1], ["미용실 소개 페이지를", 2], ["만들어 줘."], ["커트 2만 원, 월요일은 쉬어.", 3]],
    rules: [
      ["누구처럼", "좋아하는 앱이나 회사 이름을 말합니다."],
      ["무엇을", "소개 페이지, 포스터, 발표 자료처럼 만들 것을 말합니다."],
      ["꼭 넣을 것", "가격, 시간, 장소를 적습니다. 안 적으면 비워 두거나 지어냅니다."],
    ],
  },
  end: { before: "아직 연결하지 않았다면 ", connect: "에이전트 연결", between: "부터 하세요. 수업에서 쓰신다면 ", print: "A4 한 장으로 인쇄", after: "할 수 있습니다." },
  made: "붕어빵 가게 페이지와 발표 자료는 Claude Code가 2026년 12월 30일에, 포스터는 dots가, 앱 화면은 Muse가 2026년 12월 29일에 만들었습니다. 예로 든 회사들은 이 페이지와 관계가 없습니다.",
} as const;

export const SHEET_COPY = {
  title: "AI에게 부탁하는 문장 — A4 한 장",
  h1: ["AI에게 이렇게", "부탁해 보세요"],
  how: ["문장을 그대로 쳐 보고", "된 것에 표시하세요"],
  back: "돌아가기",
  print: "인쇄",
  rows: {
    connect: ["연결하기", "oh-my-design.kr/ko/connect를 열고, 쓰는 AI를 골라 나온 글을 붙여 넣습니다."],
    phone: "화면 만들기",
    shop: ["이름만 바꾸기", "→ 토스 자리에 배민, Apple, 닌텐도를 넣어 봅니다."],
    poster: "포스터 그리기",
    own: ["내 것으로 바꾸기", "느낌으로", "을 만들어 줘.", "꼭 넣을 것:"],
  },
  foot: (count: number) => `실제 서비스 ${count}곳의 색, 서체, 버튼을 모은 곳입니다. 로그인 없이 무료입니다.`,
} as const;
