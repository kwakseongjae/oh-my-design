// Brand faces measured for the hundred most used references (docs/research/2026-12-29-platform/type-100). One entry per
// face: the page that loads it, the size and weights the brand sets it in, and the genre it is compared within.
//   class        the type class a first-party source names, with that source; absent when none does
//   drawAt       brand weight -> the weight it is compared at, when the number in the CSS says less than the ink does
//   platformFace the face the operating system draws, for a company whose pages load none
//   samples      other sample glyphs, for a web font cut down to the characters of its own page (NAVER's has no space)
//   sameAs       a pool entry that is this very face
//   only         "google" for a face anyone may install: its stand-in is for tools that take Google Fonts only
//   among        only these: another cut of a face that has its stand-ins keeps them, and is measured for the weight it needs
//   pick         among candidates the score does not separate, the one built like the brand face, with the reason
export const TYPE_TARGETS = {
  "karrot.karrot-sans": { reference: "karrot", family: "Karrot Sans", page: "https://about.daangn.com/", scripts: ["latin", "hangul"], weights: [400, 700], sizePx: 16, genres: ["sans"],
    class: { value: "humanist", source: "https://careers.daangn.com/blog/post/%EB%8B%B9%EA%B7%BC-%EB%A6%AC%EB%B8%8C%EB%9E%9C%EB%94%A9-%ED%94%84%EB%A1%9C%EC%84%B8%EC%8A%A4-%EB%B8%8C%EB%9E%9C%EB%93%9C/" } },
  "toss.product-sans": { reference: "toss", family: "Toss Product Sans", page: "https://tossmini-docs.toss.im/tds-mobile/foundation/typography/", scripts: ["latin", "hangul"], weights: [400, 600, 700], sizePx: 16, genres: ["sans"],
    pick: { latin: { family: "IBM Plex Sans", why: "the stand-in this face has had since 2026-10-20 (docs/research/2026-10-20-r11/fonts/toss.md): one face, one answer" } } },
  "kakao.big": { reference: "kakao", family: "KakaoBig", page: "https://www.kakaocorp.com/page/", scripts: ["latin", "hangul"], weights: [400, 700], sizePx: 30, genres: ["sans"], sameAs: "Kakao Big Sans", only: "google",
    pick: { latin: { family: "Be Vietnam Pro", why: "the same single-storey a and wide round letters" } } },
  "kakao.small": { reference: "kakao", family: "KakaoSmall", page: "https://www.kakaocorp.com/page/", scripts: ["latin", "hangul"], weights: [400, 700], sizePx: 14, genres: ["sans"], sameAs: "Kakao Small Sans", only: "google",
    pick: { latin: { family: "Lexend", why: "the same single-storey a, and as wide a set" } } },
  "naver.nanum-human": { reference: "naver", family: "NanumHuman", page: "https://www.navercorp.com/", scripts: ["hangul"], weights: [400, 700], sizePx: 18, genres: ["sans"], sameAs: "NanumHuman", only: "google",
    samples: { hangul: { text: "네이버의서비스와기술을한눈에소개", body: ["네", "이", "버", "의", "서", "비", "스", "와", "기", "술", "을", "한", "눈", "에", "소", "개"] } } },
  "baemin.work": { reference: "baemin", family: "BAEMINWORK", page: "https://www.baemin.com/", scripts: ["latin", "hangul"], weights: [400], drawAt: { 400: 900 }, sizePx: 40, genres: ["display", "sans"], showAt: 40 },
  "29cm.editorial-sans": { reference: "29cm", family: "29CM Editorial", page: "https://www.29cm.co.kr/", scripts: ["latin", "hangul"], weights: [400, 500], sizePx: 16, genres: ["sans"] },
  "29cm.editorial-serif": { reference: "29cm", family: "29CM Editorial", page: "https://www.29cm.co.kr/", scripts: ["latin", "hangul"], weights: [800], drawAt: { 800: 700 }, sizePx: 24, genres: ["serif"] },
  "apple.sf-text": { reference: "apple", family: "SF Pro Text", page: "https://www.apple.com/", scripts: ["latin"], weights: [400, 600], sizePx: 17, genres: ["sans"],
    pick: { latin: { family: "Inter", why: "the same upright grotesque skeleton, closed c, e and s with flat ends, and an optical-size axis like SF's" } } },
  "apple.sf-display": { reference: "apple", family: "SF Pro Display", page: "https://www.apple.com/", scripts: ["latin"], weights: [400, 600], sizePx: 40, genres: ["sans"] },
  "apple.sf-kr": { reference: "apple", family: "SF Pro KR", page: "https://www.apple.com/kr/", scripts: ["hangul"], weights: [400, 600], sizePx: 17, genres: ["sans"] },
  "apple.sf-jp": { reference: "apple", family: "SF Pro JP", page: "https://www.apple.com/jp/", scripts: ["kana"], weights: [400, 600], sizePx: 17, genres: ["sans"] },
  "apple.sf-tc": { reference: "apple", family: "SF Pro TC", page: "https://www.apple.com/tw/", scripts: ["han-hant"], weights: [400, 600], sizePx: 17, genres: ["sans"] },
  "apple.sf-sc": { reference: "apple", family: "SF Pro SC", page: "https://www.apple.com.cn/", scripts: ["han-hans"], weights: [400, 600], sizePx: 17, genres: ["sans"] },
  "line.seed-jp": { reference: "line", family: "LINESeedJP", page: "https://www.lycorp.co.jp/ja/", scripts: ["latin", "kana"], weights: [400, 700], sizePx: 16, genres: ["sans", "rounded"], sameAs: "LINE Seed JP" },
  "platform.apple-sd-gothic-neo": { reference: null, family: "Apple SD Gothic Neo", platformFace: "Apple SD Gothic Neo", page: "https://www.naver.com/", scripts: ["hangul"], weights: [400, 600], sizePx: 15, genres: ["sans"] },
  "platform.hiragino-pron": { reference: null, family: "Hiragino Kaku Gothic ProN", platformFace: "Hiragino Kaku Gothic ProN", page: "https://line.me/ja/", scripts: ["kana"], weights: [400, 700], sizePx: 14, genres: ["sans"] },
  "platform.pingfang-tc": { reference: null, family: "PingFang TC", platformFace: "PingFang TC", page: "https://www.pinkoi.com/", scripts: ["han-hant"], weights: [400, 500, 600], sizePx: 16, genres: ["sans"] },
  "platform.helvetica-neue": { reference: null, family: "Helvetica Neue", platformFace: "Helvetica Neue", page: "https://www.pinkoi.com/", scripts: ["latin"], weights: [400, 500, 700], sizePx: 16, genres: ["sans"],
    pick: { latin: { family: "Geist", why: "a neo-grotesque with the flat, horizontal ends of c, e and s that Helvetica has" } } },
  "muji.mb101": { reference: "muji", family: "Gothic MB101 DemiBold", page: "https://www.ryohin-keikaku.jp/", scripts: ["kana"], weights: [600], sizePx: 26, genres: ["sans"],
    samples: { kana: { text: "感じ良い暮らしと社会の実現に貢献する", body: ["感", "じ", "良", "い", "暮", "ら", "し", "と", "社", "会", "の", "実", "現", "に", "貢", "献", "す", "る"], small: ["じ", "い", "ら", "し", "と", "の", "に", "す", "る"], large: ["感", "良", "暮", "社", "会", "実", "現", "貢", "献"] } },
    show: { kana: "感じ良い暮らしと社会の実現に貢献する" } },
  "samsung.one-korean": { reference: "samsung", family: "SamsungOneKorean", page: "https://www.samsung.com/sec/", scripts: ["latin", "hangul"], weights: [400, 700], sizePx: 16, genres: ["sans"] },
  "samsung.sharp-sans": { reference: "samsung", family: "Samsung Sharp Sans", page: "https://www.samsung.com/sec/", scripts: ["latin"], weights: [700], sizePx: 24, genres: ["sans"],
    pick: { latin: { family: "Poppins", why: "the same geometric build: round bowls and a single-storey a" } } },
  "hyundaicard.youandi-new": { reference: "hyundaicard", family: "YouandiNewKr", page: "https://www.hyundaicard.com/index.jsp", scripts: ["latin", "hangul"], weights: [500], sizePx: 18, genres: ["sans", "square"] },
  "hyundai.sans-head": { reference: "hyundai", family: "HyundaiSansHeadKR", page: "https://www.hyundai.com/kr/ko/e", scripts: ["latin", "hangul"], weights: [500], drawAt: { 500: 600 }, sizePx: 30, genres: ["sans"] },
  "hyundai.sans-text": { reference: "hyundai", family: "HyundaiSansTextKR", page: "https://www.hyundai.com/kr/ko/e", scripts: ["latin", "hangul"], weights: [500], drawAt: { 500: 600 }, sizePx: 16, genres: ["sans"] },
  // The Regular of both, under names of their own: measured at the size of the page's menu and text, against the stand-ins the Medium has.
  "hyundai.sans-head-regular": { reference: "hyundai", family: "HyundaiSansHeadKRR", page: "https://www.hyundai.com/kr/ko/e", scripts: ["latin"], weights: [400], sizePx: 16, genres: ["sans"], among: ["Geist", "Radio Canada"] },
  "hyundai.sans-head-regular-hangul": { reference: "hyundai", family: "HyundaiSansHeadKRR", page: "https://www.hyundai.com/kr/ko/e", scripts: ["hangul"], weights: [400], drawAt: { 400: 500 }, sizePx: 16, genres: ["sans"], among: ["Pretendard Variable"] },
  "hyundai.sans-text-regular": { reference: "hyundai", family: "HyundaiSansTextKRR", page: "https://www.hyundai.com/kr/ko/e", scripts: ["latin", "hangul"], weights: [400], sizePx: 16, genres: ["sans"], among: ["Red Hat Display", "Heebo", "Pretendard Variable"] },
  "notion.die-grotesk": { reference: "notion", family: "Die Grotesk", page: "https://www.notion.com/", scripts: ["latin"], weights: [400, 500], sizePx: 16, genres: ["sans"],
    pick: { latin: { family: "Hanken Grotesk", why: "a plain grotesque with a two-storey a and level stroke ends, as in the Helvetica that Die Grotesk is drawn after" } } },
  "notion.inter": { reference: "notion", family: "NotionInter", page: "https://www.notion.com/", scripts: ["latin"], weights: [400, 600], sizePx: 16, genres: ["sans"],
    pick: { latin: { family: "Inter", why: "the page's own stack names Inter right after NotionInter" } } },
  "pretendard.variable": { reference: "kakaobank", family: "Pretendard Variable", page: "https://www.kakaobank.com/", scripts: ["hangul"], weights: [400, 700], sizePx: 16, genres: ["sans"], sameAs: "Pretendard Variable", only: "google",
    pick: { hangul: { family: "Asta Sans", why: "the nearest in the score, and a variable font up to weight 800, as Pretendard is" } } },
  "pretendard.gov": { reference: "krds", family: "Pretendard GOV", page: "https://www.krds.go.kr/html/site/index.html", scripts: ["hangul"], weights: [400, 700], sizePx: 17, genres: ["sans"], sameAs: "Pretendard GOV", only: "google" },
  "oliveyoung.onlyone": { reference: "oliveyoung", family: "CJONLYONENew", page: "https://corp.oliveyoung.com/ko", scripts: ["latin", "hangul"], weights: [500, 700], sizePx: 16, genres: ["sans"],
    pick: { latin: { family: "Be Vietnam Pro", why: "the same single-storey a and wide, round letters" } } },
  "naverpay.nanum-square": { reference: "naverpay", family: "NanumSquare", page: "https://www.naverfincorp.com/", scripts: ["hangul"], weights: [400, 600], drawAt: { 600: 700 }, sizePx: 20, genres: ["sans"] },
  "pinkfong.baby-shark": { reference: "pinkfong", family: "BabyShark", page: "https://www.thepinkfongcompany.com/business", scripts: ["latin", "hangul"], weights: [400], sizePx: 48, genres: ["display", "rounded", "sans"], showAt: 40 },
  // references that had never been measured
  "netflix.sans": { reference: "netflix", family: "Netflix Sans", page: "https://www.netflix.com/", scripts: ["latin"], weights: [400, 500, 700], sizePx: 24, genres: ["sans"],
    pick: { latin: { family: "Rubik", why: "the same plain, square-shouldered build and as dark at all three weights; its corners are a little rounded" } } },
  "nike.helvetica-text": { reference: "nike", family: "Helvetica Now Text", page: "https://www.nike.com/", scripts: ["latin"], weights: [400], sizePx: 16, genres: ["sans"],
    pick: { latin: { family: "Host Grotesk", why: "the choice for the Medium of the same family too: one family for both weights" } } },
  "nike.helvetica-medium": { reference: "nike", family: "Helvetica Now Text Medium", page: "https://www.nike.com/", scripts: ["latin"], weights: [400], drawAt: { 400: 500 }, sizePx: 16, genres: ["sans"] },
  "nike.futura": { reference: "nike", family: "Nike Futura ND", page: "https://www.nike.com/", scripts: ["latin"], weights: [400], drawAt: { 400: 800 }, sizePx: 76, genres: ["display", "sans"],
    pick: { latin: { family: "Barlow", why: "the narrowest of the tie, and the poster face is a narrow one" } } },
  "starbucks.sodo": { reference: "starbucks", family: "SoDoSans", page: "https://www.starbucks.com/", scripts: ["latin"], weights: [400, 600, 700], sizePx: 16, genres: ["sans"],
    pick: { latin: { family: "Plus Jakarta Sans", why: "the same two-storey a and round bowls; the nearest by texture has a single-storey a" } } },
};
