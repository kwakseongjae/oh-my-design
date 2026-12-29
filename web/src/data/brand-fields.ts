/**
 * What people use each company for: the fields of the list (/design-systems), the word under a name on a card, and what
 * the brand page suggests asking for. A display grouping only (owner, 2026-12-29): the registry's `category` stays as
 * it is. Every reference has exactly one field; brand-fields.test.ts holds this file to that. A new reference in
 * "consumer-tech" has to be written into BY_USE.
 */

interface FieldWords { en: string; ko: string; /** One thing to build, as it stands in a sentence ("Make … in the style of X"). */ make: { en: string; ko: string } }

export const FIELDS = {
  fintech: { en: "Finance", ko: "금융", make: { en: "a transfer screen", ko: "송금 화면을" } },
  ecommerce: { en: "Shopping", ko: "쇼핑", make: { en: "a product page", ko: "상품 상세 화면을" } },
  work: { en: "Work tools", ko: "업무 도구", make: { en: "a task list", ko: "할 일을 모아 보는 화면을" } },
  dev: { en: "Development", ko: "개발", make: { en: "a usage dashboard", ko: "사용량을 보여 주는 대시보드를" } },
  ai: { en: "AI", ko: "AI", make: { en: "a chat screen", ko: "대화 화면을" } },
  media: { en: "Video and music", ko: "영상과 음악", make: { en: "a playlist screen", ko: "재생 목록 화면을" } },
  social: { en: "Community", ko: "커뮤니티", make: { en: "a feed", ko: "글 목록 화면을" } },
  travel: { en: "Travel", ko: "여행", make: { en: "a screen for choosing a place to stay", ko: "숙소를 고르는 화면을" } },
  education: { en: "Education", ko: "교육", make: { en: "a course list", ko: "강의 목록 화면을" } },
  automotive: { en: "Cars", ko: "자동차", make: { en: "a test drive booking screen", ko: "시승 예약 화면을" } },
  healthcare: { en: "Health", ko: "건강", make: { en: "an appointment screen", ko: "진료 예약 화면을" } },
  move: { en: "Getting around", ko: "이동과 교통", make: { en: "a route search screen", ko: "가는 길을 찾는 화면을" } },
  food: { en: "Food and delivery", ko: "음식과 배달", make: { en: "a menu screen", ko: "메뉴를 고르는 화면을" } },
  "design-tools": { en: "Design tools", ko: "디자인 도구", make: { en: "a screen that lists design files", ko: "작업 파일을 모아 보는 화면을" } },
  device: { en: "Electronics", ko: "전자제품", make: { en: "the first screen of a product page", ko: "제품을 소개하는 첫 화면을" } },
  marketing: { en: "Marketing", ko: "마케팅", make: { en: "a campaign report", ko: "캠페인 결과 화면을" } },
  read: { en: "Books and comics", ko: "책과 웹툰", make: { en: "a book page", ko: "작품을 소개하는 화면을" } },
  news: { en: "News", ko: "뉴스", make: { en: "a list of articles", ko: "기사 목록 화면을" } },
  jobs: { en: "Jobs", ko: "일자리", make: { en: "a job posting", ko: "채용 공고 화면을" } },
  game: { en: "Games", ko: "게임", make: { en: "a page that introduces a game", ko: "게임을 소개하는 화면을" } },
  telecom: { en: "Telecom", ko: "통신", make: { en: "a screen for choosing a plan", ko: "요금제를 고르는 화면을" } },
  home: { en: "Homes", ko: "집", make: { en: "a screen for finding a home", ko: "집을 찾는 화면을" } },
  government: { en: "Public services", ko: "공공", make: { en: "an application form", ko: "민원 신청 화면을" } },
  portal: { en: "Portals and platforms", ko: "포털과 플랫폼", make: { en: "a search results page", ko: "검색 결과 화면을" } },
  event: { en: "Leisure", ko: "여가", make: { en: "an event sign-up screen", ko: "행사 신청 화면을" } },
  rest: { en: "Others", ko: "그 밖", make: { en: "the first screen of a service", ko: "서비스를 소개하는 첫 화면을" } },
} as const satisfies Record<string, FieldWords>;

export type Field = keyof typeof FIELDS;

/** Read one by one: everything the registry files under "consumer-tech", and two magazines it files under marketing. */
const BY_USE: Partial<Record<Field, string>> = {
  travel: "airbnb china-airlines ctrip evaair finnair getyourguide hanatour hkairport jal jejuair kiwi klm komoot modetour myrealtrip skyscanner stayfolio tigerair triple trivago visitkorea yanolja yeogiotte",
  move: "bolt cabify citymapper deutschebahn flixbus kakaot koexpressway metrotaipei ns railway sbb socar tada thsr trainline uber",
  food: "baemin barogo catchtable cookpad deliveroo demaecan doordash icook justeat meituan starbucks tabling toogoodtogo wolt yogiyo",
  read: "kakaopage kakuyomu kodansha lezhin munpia naverwebtoon pixiv postype readmoo ridi shueisha storytel syosetu",
  news: "bbc chinatimes cw ft hankyung hk01 newspicks smartnews theguardian toyokeizai udn yomiuri theverge wired",
  media: "17live abema bilibili cgv dailymotion dmm epidemicsound flo genie kbs kkbox laftel megabox melon netflix soop spoon spotify tver tving twitch unext watcha wavve",
  game: "bahamut cygames devsisters kakaogames krafton ncsoft nexon nintendo rayark sega shiftup",
  social: "dcard discord douyin everytime hatena hyperconnect kakao line meta mixi note nrise pairs patreon pinterest pixnet reddit snapchat spindle teamblind weibo weverse xiaohongshu zepeto zhihu",
  jobs: "1111 1111-jobbank coconala doda jobkorea jobplanet kmong soomgo thumbtack timee wantedly yourator",
  home: "591 dabang hogangnono ohouse peterpanz zigbang",
  device: "acer apple cuboai dell dji hp htc huawei nvidia oura panasonic samsung sony tsmc",
  portal: "ecosia google ibm microsoft naver",
  telecom: "ahamo au chunghwa fetnet lguplus sktelecom softbank taiwanmobile",
  event: "accupass fever frip funnow",
  education: "amazingtalker qanda", healthcare: "gangnamunni", automotive: "heydealer", ecommerce: "hwahae karrot mercari",
  rest: "gaudiy gogolook laundrygo octopusenergy openpoint piccollage pinkfong spacex tellingme tumblbug",
};
/** Registry categories that are one field here; every other category is a field of the same name. */
const BY_CATEGORY: Record<string, Field> = { saas: "work", productivity: "work", "developer-tools": "dev", "backend-devops": "dev" };

/** Every id written into BY_USE, in order: for the test that each is there once. */
export const PLACED_BY_USE: readonly string[] = Object.values(BY_USE).flatMap((ids) => ids.split(" "));
const FIELD_OF = new Map(Object.entries(BY_USE).flatMap(([field, ids]) => ids.split(" ").map((id) => [id, field as Field])));

/** The field of a reference. Throws for one nobody has placed: the test finds it before a build does. */
export function fieldOf({ id, category }: { id: string; category: string }): Field {
  const field = FIELD_OF.get(id) ?? BY_CATEGORY[category] ?? category;
  if (!(field in FIELDS)) throw new Error(`No field for ${id} (${category}): write it into data/brand-fields.ts`);
  return field as Field;
}

/** Three companies to show for a field on the list, each with a mark of its own. */
export const FIELD_FACES: Record<Field, readonly [string, string, string]> = {
  fintech: ["toss", "kakaobank", "stripe"], ecommerce: ["coupang", "musinsa", "pinkoi"], work: ["notion", "slack", "wanted"], dev: ["github", "vercel", "supabase"],
  ai: ["openai", "claude", "perplexity"], media: ["netflix", "spotify", "tving"], social: ["kakao", "discord", "reddit"], travel: ["airbnb", "yanolja", "myrealtrip"],
  education: ["duolingo", "class101", "inflearn"], automotive: ["kia", "bmw", "hyundai"], healthcare: ["gangnamunni", "goodoc", "nhs"], move: ["uber", "kakaot", "socar"],
  food: ["baemin", "starbucks", "yogiyo"], "design-tools": ["figma", "framer", "miro"], device: ["apple", "samsung", "sony"], marketing: ["mailchimp", "hubspot", "stibee"],
  read: ["ridi", "naverwebtoon", "kakaopage"], news: ["bbc", "theguardian", "wired"], jobs: ["jobkorea", "wantedly", "soomgo"], game: ["nexon", "nintendo", "krafton"],
  telecom: ["softbank", "lguplus", "taiwanmobile"], home: ["ohouse", "zigbang", "dabang"],
  government: ["gov24", "govuk", "krds"], portal: ["naver", "ibm", "microsoft"], event: ["fever", "frip", "accupass"], rest: ["tumblbug", "octopusenergy", "pinkfong"],
};
