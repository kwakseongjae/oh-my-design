/**
 * Words of /ko/try and of its sheet to print (합니다체; the sentences to send are in the plain speech people use with an
 * AI). The page is in Korean only. Owner-approved mock-up ("가"), 2026-12-31. The sentences behind a copy button are not
 * here: they are records of what was sent (data/try-runs.json).
 */
export const TRY_PATH = "/ko/try";
export const SHEET_PATH = "/ko/try/print";
export const PDF_PATH = "/try/anyone-can-design.pdf";

export const TRY_COPY = {
  meta: {
    title: "누구나 감도 있는 디자인을 만들 수 있다 — Claude·ChatGPT에 붙여 넣는 문장",
    description: "코드를 몰라도 됩니다. 문장을 복사해서 Claude나 ChatGPT에 붙여 넣으세요. 소개 페이지, 포스터, 카드뉴스를 배민, 토스, 당근, Apple 느낌으로 만드는 문장과 그 결과입니다.",
  },
  h1: ["누구나 감도 있는", "디자인을 만들 수 있다"],
  sub: "코드를 몰라도 됩니다. 문장을 복사해서 Claude나 ChatGPT에 붙여 넣으세요.",
  pdf: "PDF로 받기",
  shops: {
    hint: ["색이 칠해진 곳", "만 내 것으로 바꾸세요"],
    names: "예시 고르기",
    alt: {
      "baemin-laundry": "민트 바탕에 ‘그 셔츠로 나가게요?’ 문구와 하얀 셔츠 그림이 크게 들어간 반짝 세탁소 소개 페이지",
      "toss-piano": "흰 바탕에 ‘피아노, 배워 볼까요?’ 질문과 피아노 건반, 파란색 120,000원 수강료가 보이는 하루 피아노 소개 페이지",
      "karrot-hair": "햇살 드는 작은 미용실 그림 아래 ‘해 잘 드는 자리에서 머리 다듬고 가세요’ 글과 주황색 버튼이 있는 오후 미용실 소개 페이지",
      "apple-cafe": "옅은 회색 바탕에 ‘한 모금. 깊은 여운.’ 문구와 흰 잔에 담긴 드립 커피, 파란색 버튼이 놓인 모퉁이 커피 소개 페이지",
    } as Record<string, string>,
  },
  copy: "문장 복사",
  others: {
    title: "포스터와 카드뉴스도",
    poster: {
      id: "poster-bungeoppang",
      name: "포스터",
      alt: "해 질 녘 골목 주황색 천막 붕어빵 수레 앞에 손님 세 명이 줄 서 있고 ‘오늘도 골목 끝에 있어요.’가 적힌 세로 포스터",
    },
    cards: {
      id: "cards",
      name: "카드뉴스",
      files: ["card-1", "card-2", "card-3", "card-4"],
      alt: "민트 표지 ‘니트 줄어든 적 있죠?’와 세탁 방법 세 장으로 이루어진 겨울 니트 빨래 카드뉴스 네 장",
    },
    guide: {
      file: "guide",
      name: "PDF 한 권",
      text: "여기 있는 문장과 결과를 열여섯 쪽에 담았습니다. 보관하거나 나눠 주셔도 됩니다.",
      alt: "‘누구나 감도 있는 디자인을 만들 수 있다’ 제목과 세 가지 예시 화면이 실린 PDF 첫 쪽",
    },
  },
  rules: {
    title: "결과를 바꾸는 여섯 가지",
    items: [
      ["누구처럼", "좋아하는 앱이나 회사 이름을 말합니다."],
      ["무엇을", "소개 페이지, 포스터, 카드뉴스처럼 만들 것을 말합니다."],
      ["크게 보일 것", "첫 화면에 무슨 색을 채우고 무엇을 크게 놓을지 말합니다."],
      ["말투", "능청스럽게, 다정하게, 짧고 자신 있게처럼 말합니다."],
      ["꼭 넣을 것", "가격, 시간, 장소를 적습니다. 안 적으면 비워 두거나 지어냅니다."],
      ["넣지 말 것", "회사 이름과 로고는 빼 달라고 합니다. 안 그러면 그려 넣기도 합니다."],
    ],
  },
  end: {
    before: "문장에 없는 회사로 하고 싶다면 ",
    connect: "에이전트 연결",
    after: (count: number) => `을 해 두세요. 이름만 말해도 ${Math.floor(count / 100) * 100}여 곳의 색과 버튼 값을 찾아 씁니다.`,
  },
  made: "Claude와 GPT에 같은 문장을 한 번씩 부탁해서 나온 결과입니다(2026년 12월 31일). 가게는 모두 지어낸 곳이고, 이름이 나온 회사들은 이 페이지와 관계가 없습니다.",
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
    shop: ["이름만 바꾸기", "→ 배민 자리에 토스, Apple, 닌텐도를 넣어 봅니다."],
    poster: "포스터 그리기",
    own: ["내 것으로 바꾸기", "느낌으로", "을 만들어 줘.", "꼭 넣을 것:"],
  },
  foot: (count: number) => `실제 서비스 ${count}곳의 색, 서체, 버튼을 모은 곳입니다. 로그인 없이 무료입니다.`,
} as const;
