/**
 * Words of /ko/try and of its sheet to print (합니다체; the sentences to send are in the plain speech people use with an
 * AI). The page is in Korean only. Owner-approved mock-ups ("가"), 2026-12-31 and 2027-01-02. The sentences behind a copy button are not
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
    steps: {
      photo: { title: "ChatGPT에서 사진 받기", copy: "사진 문장 복사", after: "받은 사진을 저장하세요. 찍어 둔 사진이 있으면 2번부터 하세요." },
      page: { title: "Claude에 사진 붙이고 부탁하기", copy: "페이지 문장 복사", after: "결과에 사진이 안 보이면, 사진 이름을 photo.png로 바꿔 받은 파일과 같은 폴더에 두세요." },
    },
    alt: {
      "baemin-laundry": {
        photo: "민트색 바탕 앞에 사람 키만큼 쌓인 하얀 빨래와, 그 속에서 나와 하얀 양말을 흔드는 손",
        page: "그 사진 위쪽에 ‘빨래한테 졌습니다’가 크게 적힌 반짝 세탁소 소개 페이지",
      },
      "toss-piano": {
        photo: "하얀 피아노 건반 가운데 하나뿐인 파란 건반을 누르는 손가락",
        page: "‘피아노, 시작해 볼까요?’ 질문 아래 그 사진과 파란색 버튼, 한 달 수업료 120,000원이 보이는 하루 피아노 소개 페이지",
      },
      "karrot-hair": {
        photo: "햇살 드는 미용실에서 단발머리 손님의 목덜미를 솔로 털어 주는 뒷모습",
        page: "그 사진 아래에 ‘머리 다듬고 싶은 날, 여기 한번 들러 보세요’와 주황색 버튼이 있는 오후 미용실 소개 페이지",
      },
      "apple-cafe": {
        photo: "검은 바탕에 놓인 유리잔의 커피에 한 방울이 떨어져 튀어 오르는 순간",
        page: "그 사진 위쪽에 ‘진하게. 또렷하게.’와 파란색 버튼이 놓인 모퉁이 커피 소개 페이지",
      },
    } as Record<string, Record<"photo" | "page", string>>,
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
      text: "여기 있는 문장과 결과를 스물한 쪽에 담았습니다. 보관하거나 나눠 주셔도 됩니다.",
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
  made: "사진과 포스터는 GPT가, 소개 페이지와 카드뉴스는 Claude가 2026년 12월 31일부터 2027년 1월 2일 사이에 만들었습니다. 가게는 모두 지어낸 곳이고, 이름이 나온 회사들은 이 페이지와 관계가 없습니다.",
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
