/* The 205 references the registry calls "consumer-tech" (and two magazines it files under marketing), by what people use them for. A display grouping only: the registry's
   category stays as it is. Every id must appear once (mock-brand.mjs checks). */
export const SPLIT = {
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
export const MERGE = { saas: "work", productivity: "work", "developer-tools": "dev", "backend-devops": "dev" };
export const LABEL = { fintech: "금융", ecommerce: "쇼핑", work: "업무 도구", dev: "개발", ai: "AI", media: "영상과 음악", social: "커뮤니티", travel: "여행", education: "교육", automotive: "자동차", healthcare: "건강", move: "이동과 교통", food: "음식과 배달", "design-tools": "디자인 도구", device: "전자제품", marketing: "마케팅", read: "책과 웹툰", news: "뉴스", jobs: "일자리", game: "게임", telecom: "통신", home: "집", government: "공공", portal: "포털과 플랫폼", event: "여가", rest: "그 밖" };
/* three to show for each field, all with a file of their own */
export const FACES = { fintech: "toss kakaobank stripe", ecommerce: "coupang musinsa pinkoi", work: "notion slack wanted", dev: "github vercel supabase", ai: "openai claude perplexity", media: "netflix spotify tving", social: "kakao discord reddit", travel: "airbnb yanolja myrealtrip", education: "duolingo class101 inflearn", automotive: "kia bmw hyundai", healthcare: "gangnamunni goodoc nhs", move: "uber kakaot socar", food: "baemin starbucks yogiyo", "design-tools": "figma framer miro", device: "apple samsung sony", marketing: "mailchimp hubspot stibee", read: "ridi naverwebtoon kakaopage", news: "bbc theguardian wired", jobs: "jobkorea wantedly soomgo", game: "nexon nintendo krafton", telecom: "softbank lguplus taiwanmobile", home: "ohouse zigbang dabang" };
