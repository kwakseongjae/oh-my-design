# What each brand page does not have

Written by `scripts/brand-gaps.mjs` from the page's own model. Do not edit by hand: fill the reference and run it again.
Order: https://oh-my-design.kr/design-systems, in the order the page lists them, read 2026-12-29. A part is missing exactly when the page leaves it out.

- **about**: our own reading of the design (`web/src/data/brand-notes/<id>.json`), the four points with it.
- **every value (written from prose)**: the values in the file were worked out from its prose and not recorded one by one, so the page shows none of them. Only the mark, the logo files and the file itself are there. **These come first: measure the site.** 6 are in the first 100: netflix, starbucks, openai, nike, revolut, discord.
- **a named face**: the file says only "System" or nothing.
- **lines**: no line of text is set in the brand's face or in a labelled stand-in. Why, in brackets. *Sizes do not name their face*: the file records several faces and its sizes do not say which, so the page does not guess; write `fontFamily` on the sizes. *No stand-in*: the face does not load here and nothing was measured in its place. *No weight*: a size without a weight is not drawn.
- **states**: no button or field changes when pointed at or pressed. *In words only*: the file describes it in a sentence that is not a value; measure it again as one. *None*: nothing is recorded.
- **alternatives**: a face that people cannot use has no measured stand-in. Where every face is free or comes with the device none is owed, and none is counted.
- **shadows**: many products use none, and a file seldom says so, so a missing one may be right. It has its own column and does not count against a page.
- **screens**: only 12 have them (karrot, 29cm, wanted, oliveyoung, musinsa, kyobobook, myrealtrip, yanolja, inflearn, class101, jobplanet, megabox), so they are left out of the rows.

| Part | Missing in the first 100 | Missing in all 621 |
|---|---:|---:|
| mark | 13 | 188 |
| colours | 6 | 77 |
| lead colour | 24 | 155 |
| body size | 32 | 259 |
| about | 79 | 600 |
| a named face | 15 | 149 |
| sizes | 7 | 81 |
| lines | 51 | 465 |
| – no stand-in | 24 | 153 |
| – sizes do not name their face | 11 | 139 |
| – no sizes | 7 | 81 |
| – no face | 9 | 66 |
| – no weight | 0 | 26 |
| alternatives | 46 | 437 |
| spacing | 13 | 239 |
| corners | 6 | 77 |
| shadows | 66 | 495 |
| parts | 11 | 153 |
| states | 69 | 401 |
| – in words only | 58 | 303 |
| – none | 11 | 98 |
| logo files | 73 | 539 |
| screens | 90 | 609 |
| **every value (written from prose)** | 6 | 77 |
| **nothing missing** (screens and shadows aside) | 4 | 4 |

The numbers in the rows are how many the page shows: of ten colours, six sizes, four parts.

188 pages have no mark in the hero. The first sixty, most used first: naverpay (22), ably (27), zigzag (37), sktelecom (40), tesla (54), hana (56), wooribank (58), google (65), tmap (78), revolut (80), kbpay (86), timee (90), palantir (96), teamblind (103), codeit (106), alipay (110), triple (113), cathay (114), cjonstyle (118), saramin (125), ssg (127), 3o3 (128), aws-cloudscape (132), headspace (136), nvidia (139), spacex (147), cgv (149), jobplanet (155), bunjang (156), meta (159), hashicorp (166), scatterlab (168), laundrygo (172), lotteon (173), dealicious (175), salesforce (177), x.ai (183), vuno (185), minimax (186), genesis (191), cafe24 (203), voltagent (209), lovable (213), megabox (215), toogoodtogo (221), genie (226), lego (227), coinbase (229), uniqlo (234), typed (238), kcd (243), neosapience (245), hackle (255), ing (262), ikea (264), pega (265), teamsparta (267), devsisters (269), kiwoom (273), queenit (275).

| # | Reference | Colours | Sizes | Parts | Shadows | Missing |
|---:|---|---:|---:|---:|---:|---|
| 1 | Toss (`toss`) | 10 | 6 | 3 | · | states (in words only) |
| 2 | Apple (`apple`) | 9 | 6 | 2 | · | nothing |
| 3 | Karrot (`karrot`) | 10 | 6 | 4 | 3 | nothing |
| 4 | KRDS (`krds`) | 10 | 6 | 4 | 2 | lines (no stand-in), logo files |
| 5 | Kakao (`kakao`) | 9 | 6 | 4 | · | lead colour |
| 6 | Samsung (`samsung`) | 8 | 6 | 3 | · | nothing |
| 7 | Baemin (`baemin`) | 10 | 6 | 4 | · | body size, states (in words only), logo files |
| 8 | Naver (`naver`) | 10 | 6 | 4 | · | body size, states (in words only) |
| 9 | Hyundai Card (`hyundaicard`) | 4 | 6 | 1 | · | lead colour, body size, states (in words only) |
| 10 | 29CM (`29cm`) | 10 | 6 | 4 | · | body size, logo files |
| 11 | Banksalad (`banksalad`) | 7 | 6 | 4 | · | states (in words only) |
| 12 | Toss Bank (`tossbank`) | 10 | 6 | 3 | · | body size, states (in words only), logo files |
| 13 | Ohouse (`ohouse`) | 6 | 4 | 3 | 1 | lead colour |
| 14 | Hyundai (`hyundai`) | 8 | 6 | 2 | 1 | spacing, states (in words only), logo files |
| 15 | KakaoBank (`kakaobank`) | 7 | 6 | 1 | · | nothing |
| 16 | YEOGIEOTTAE (`yeogiotte`) | 9 | 6 | 4 | 3 | logo files |
| 17 | Notion (`notion`) | 6 | 6 | 2 | 1 | about, logo files |
| 18 | SOCAR (`socar`) | 7 | 6 | 3 | 1 | states (in words only) |
| 19 | Wanted (`wanted`) | 7 | 6 | 1 | 1 | states (in words only) |
| 20 | Olive Young (`oliveyoung`) | 7 | 6 | 1 | · | lead colour, body size, states (in words only) |
| 21 | Kurly (`kurly`) | 8 | 6 | 3 | · | body size, states (in words only) |
| 22 | Naver Pay (`naverpay`) | 10 | 6 | 1 | · | mark, body size, about, states (in words only), logo files |
| 23 | Musinsa (`musinsa`) | 4 | 6 | 2 | · | about, states (in words only), logo files |
| 24 | Toss Securities (`toss-securities`) | 5 | 6 | 4 | 2 | about, states (in words only), logo files |
| 25 | KREAM (`kream`) | 5 | 3 | 4 | · | about, states (in words only) |
| 26 | The Pinkfong Company (`pinkfong`) | 4 | 6 | 4 | 1 | body size, about, states (in words only), logo files |
| 27 | Ably (`ably`) | 9 | 6 | 4 | 1 | mark, body size, about, logo files |
| 28 | Netflix (`netflix`) | · | · | · | · | every value (written from prose), about, logo files |
| 29 | Linear (`linear.app`) | 8 | 5 | 2 | 1 | about, logo files |
| 30 | TVING (`tving`) | 6 | 4 | 3 | · | lead colour, about, spacing, states (in words only) |
| 31 | LikeLion (`likelion`) | 7 | 3 | 4 | · | about, a named face, lines (no face), alternatives, spacing, states (in words only), logo files |
| 32 | Channel Talk (`channeltalk`) | 7 | 4 | 4 | · | body size, about, lines (sizes do not name their face) |
| 33 | Figma (`figma`) | 5 | 4 | 3 | 1 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 34 | Coupang (`coupang`) | 6 | 4 | 1 | · | lead colour, about, a named face, lines (no face), alternatives, states (in words only) |
| 35 | Vercel (`vercel`) | 6 | 6 | 2 | 1 | about, lines (no stand-in), states (none), logo files |
| 36 | Nexon (`nexon`) | 10 | 6 | 3 | · | about, lines (no stand-in), alternatives |
| 37 | ZIGZAG (`zigzag`) | 6 | 3 | 4 | · | mark, lead colour, about, a named face, lines (no face), alternatives, states (in words only), logo files |
| 38 | Kia (`kia`) | 9 | 6 | 4 | 2 | about, lines (no stand-in), alternatives, states (in words only) |
| 39 | Claude (Anthropic) (`claude`) | 8 | 4 | 1 | · | about, lines (no stand-in), alternatives, states (none), logo files |
| 40 | SK텔레콤 (`sktelecom`) | 7 | 3 | 2 | · | mark, lead colour, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 41 | Starbucks (`starbucks`) | · | · | · | · | every value (written from prose), about, logo files |
| 42 | Spotify (`spotify`) | 5 | 2 | 4 | · | about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 43 | Duolingo (`duolingo`) | 10 | 3 | · | 2 | body size, about, lines (no stand-in), alternatives, parts, states (in words only), logo files |
| 44 | Airbnb (`airbnb`) | 8 | 4 | 2 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 45 | Weverse (`weverse`) | 9 | 6 | 4 | 3 | about, states (in words only), logo files |
| 46 | LINE (`line`) | 10 | 6 | 3 | · | alternatives, states (none) |
| 47 | Millie (`millie`) | 5 | 4 | 4 | · | lead colour, about, spacing, states (in words only), logo files |
| 48 | NHN Cloud (`nhncloud`) | 5 | 3 | 4 | 1 | about, logo files |
| 49 | flex (`flex`) | 4 | 4 | 4 | · | lead colour, body size, about, states (in words only), logo files |
| 50 | Microsoft (`microsoft`) | 10 | 6 | 1 | · | about, lines (sizes do not name their face), states (in words only), logo files |
| 51 | MUJI (`muji`) | 8 | 6 | 1 | · | body size, about, logo files |
| 52 | OpenAI (`openai`) | · | · | · | · | every value (written from prose), about, logo files |
| 53 | Elice (`elice`) | 10 | 6 | 4 | 1 | about, lines (sizes do not name their face), alternatives, logo files |
| 54 | Tesla (`tesla`) | 6 | · | 4 | 1 | mark, body size, about, sizes, lines (no sizes), alternatives, states (in words only), logo files |
| 55 | KakaoPage (`kakaopage`) | 5 | 3 | 1 | · | about, a named face, lines (no face), alternatives, states (in words only), logo files |
| 56 | Hana Bank (`hana`) | 10 | 6 | 3 | · | mark, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 57 | Remember (`remember`) | 7 | 2 | 4 | · | lead colour, about, states (in words only), logo files |
| 58 | Woori Bank (`wooribank`) | 7 | 2 | 3 | · | mark, lead colour, body size, about, a named face, lines (no face), alternatives, states (in words only), logo files |
| 59 | Upbit (`upbit`) | 10 | 2 | 2 | · | lead colour, about, a named face, lines (no face), alternatives, states (in words only) |
| 60 | Pinterest (`pinterest`) | 7 | 3 | 4 | · | body size, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 61 | Kyobo Book Centre (`kyobobook`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), alternatives, logo files |
| 62 | CatchTable (`catchtable`) | 7 | 4 | 4 | · | body size, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 63 | Upstage (`upstage`) | 6 | 4 | 4 | · | lead colour, about, lines (no stand-in), alternatives, states (in words only) |
| 64 | MyRealTrip (`myrealtrip`) | 7 | 2 | 4 | · | about, logo files |
| 65 | Google (`google`) | 7 | 2 | 3 | 1 | mark, about, lines (sizes do not name their face), alternatives, logo files |
| 66 | KakaoPay (`kakaopay`) | 10 | 6 | 3 | · | about, states (in words only) |
| 67 | K bank (`kbank`) | 4 | 2 | 4 | · | about, lines (no stand-in), alternatives, states (none), logo files |
| 68 | LG유플러스 (`lguplus`) | 6 | 1 | 4 | · | about, lines (sizes do not name their face), alternatives, logo files |
| 69 | Naver Webtoon (`naverwebtoon`) | 5 | 4 | 4 | · | body size, about, spacing, states (in words only), logo files |
| 70 | Shinhan Bank (`shinhanbank`) | 6 | 3 | 3 | · | body size, about, lines (sizes do not name their face), alternatives, states (in words only) |
| 71 | Yanolja (`yanolja`) | 8 | 5 | 4 | 1 | about |
| 72 | Nike (`nike`) | · | · | · | · | every value (written from prose), about, logo files |
| 73 | IBM (`ibm`) | 7 | 4 | 2 | · | about, lines (no stand-in), alternatives, logo files |
| 74 | Stayfolio (`stayfolio`) | 10 | 6 | 4 | 3 | about, states (in words only), logo files |
| 75 | Inflearn (`inflearn`) | 10 | 2 | 4 | · | body size, about, logo files |
| 76 | Hwahae (`hwahae`) | 10 | 6 | 3 | 1 | lead colour, about, logo files |
| 77 | Modusign (`modusign`) | 10 | 6 | 4 | 1 | about, logo files |
| 78 | TMAP Mobility (`tmap`) | 10 | 6 | 4 | 1 | mark, about, states (in words only), logo files |
| 79 | Uber (`uber`) | 6 | 6 | 3 | 1 | about, lines (no stand-in), alternatives, states (none), logo files |
| 80 | Revolut (`revolut`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 81 | Dr.diary (`drdiary`) | 10 | 6 | 4 | · | about, logo files |
| 82 | Class101 (`class101`) | 5 | 5 | 1 | · | about, states (in words only) |
| 83 | Kmong (`kmong`) | 9 | 5 | 4 | 2 | body size, about, states (in words only), logo files |
| 84 | Coinone (`coinone`) | 9 | 1 | 4 | · | body size, about, lines (no stand-in), alternatives, logo files |
| 85 | goorm (`goorm`) | 10 | 5 | 4 | 2 | about, lines (sizes do not name their face), states (in words only), logo files |
| 86 | KB Pay (`kbpay`) | 10 | 6 | 4 | · | mark, about, lines (no stand-in), alternatives, logo files |
| 87 | Stripe (`stripe`) | 9 | 2 | 2 | · | lead colour, about, a named face, lines (no face), alternatives, states (in words only), logo files |
| 88 | Alan (`alan`) | 10 | 2 | 2 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 89 | ElevenLabs (`elevenlabs`) | 5 | 3 | · | · | about, lines (sizes do not name their face), alternatives, parts, states (none), logo files |
| 90 | Timee (`timee`) | 10 | 6 | 4 | 3 | mark, about, states (in words only), logo files |
| 91 | Ferrari (`ferrari`) | 3 | 3 | · | · | body size, about, lines (no stand-in), alternatives, parts, states (none), logo files |
| 92 | Datarize (`datarize`) | 7 | 4 | 4 | · | lead colour, about, states (in words only), logo files |
| 93 | Lemonbase (`lemonbase`) | 7 | 5 | 2 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 94 | Wrtn (`wrtn`) | 10 | 6 | 1 | 1 | about, lines (sizes do not name their face), states (in words only), logo files |
| 95 | Cursor (`cursor`) | 8 | 2 | · | · | about, lines (no stand-in), alternatives, parts, states (none), logo files |
| 96 | Palantir Blueprint (`palantir`) | 6 | 3 | · | 1 | mark, body size, about, a named face, lines (no face), alternatives, parts, states (none), logo files |
| 97 | Liner (`liner`) | 10 | 6 | 4 | 1 | about, lines (sizes do not name their face), alternatives, logo files |
| 98 | KB국민은행 (`kb-kookmin`) | 7 | 2 | 2 | · | lead colour, about, a named face, lines (no face), alternatives, states (in words only), logo files |
| 99 | Discord (`discord`) | · | · | · | · | every value (written from prose), about, logo files |
| 100 | Shinhan Card (`shinhancard`) | 10 | 4 | 4 | 1 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 101 | MiriCanvas (`miricanvas`) | 6 | 5 | 4 | 1 | body size, about, states (in words only), logo files |
| 102 | NCSOFT (`ncsoft`) | 10 | 6 | 1 | · | body size, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 103 | Blind (`teamblind`) | 10 | 6 | 4 | · | mark, about, states (in words only), logo files |
| 104 | Nintendo (`nintendo`) | 10 | 5 | 3 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 105 | Wise (`wise`) | 7 | 3 | · | · | about, lines (sizes do not name their face), alternatives, parts, states (none), logo files |
| 106 | Codeit (`codeit`) | 10 | 6 | 4 | · | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 107 | Laftel (`laftel`) | 9 | 6 | · | · | about, lines (no weight), spacing, parts, states (in words only), logo files |
| 108 | Watcha (`watcha`) | 10 | 4 | 1 | · | body size, about |
| 109 | Supabase (`supabase`) | 1 | 3 | · | · | about, lines (sizes do not name their face), parts, states (none), logo files |
| 110 | Alipay (`alipay`) | 7 | 3 | · | 1 | mark, about, a named face, alternatives, spacing, parts, states (none), logo files |
| 111 | 11st (`11st`) | 6 | 4 | 3 | · | about, lines (sizes do not name their face), alternatives, states (in words only) |
| 112 | Skyscanner (`skyscanner`) | 10 | 2 | 2 | 2 | body size, about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 113 | Triple (`triple`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 114 | Cathay (`cathay`) | 10 | 5 | 1 | 3 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 115 | FuriosaAI (`furiosaai`) | 10 | 5 | 4 | 1 | about, lines (no stand-in), alternatives, logo files |
| 116 | ClickHouse (`clickhouse`) | 9 | 5 | · | · | about, alternatives, parts, states (none), logo files |
| 117 | FLO (`flo`) | · | · | · | · | every value (written from prose), about, logo files |
| 118 | CJ ONSTYLE (`cjonstyle`) | 10 | 6 | 4 | · | mark, about, states (in words only), logo files |
| 119 | Slack (`slack`) | · | · | · | · | every value (written from prose), about, logo files |
| 120 | Clay (`clay`) | 6 | 1 | · | · | lead colour, body size, about, lines (no stand-in), alternatives, parts, states (none), logo files |
| 121 | Melon (`melon`) | 10 | 6 | 1 | · | lead colour, about, spacing |
| 122 | Kakao T (`kakaot`) | 4 | 3 | · | · | lead colour, body size, about, lines (no stand-in), alternatives, parts, states (in words only) |
| 123 | 42dot (`42dot`) | 10 | 6 | 4 | · | about, lines (no stand-in), alternatives, logo files |
| 124 | JANDI (`jandi`) | 6 | 3 | 3 | · | body size, about, states (in words only), logo files |
| 125 | Saramin (`saramin`) | 10 | 6 | 4 | 2 | mark, about, logo files |
| 126 | Unni (`gangnamunni`) | 5 | 3 | 3 | · | lead colour, about, lines (no stand-in), alternatives, logo files |
| 127 | SSG.COM (`ssg`) | 10 | 6 | 3 | · | mark, about, states (in words only), logo files |
| 128 | 3o3 (`3o3`) | 10 | 6 | 4 | · | mark, about, logo files |
| 129 | IICOMBINED (`iicombined`) | 7 | 6 | 3 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 130 | velog (`velog`) | · | · | · | · | every value (written from prose), about, logo files |
| 131 | Greeting (`greeting`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), alternatives, logo files |
| 132 | AWS Cloudscape (`aws-cloudscape`) | 5 | 3 | · | · | mark, lead colour, about, parts, states (none), logo files |
| 133 | ZEPETO (`zepeto`) | 10 | 6 | 4 | 3 | about, a named face, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 134 | Heydealer (`heydealer`) | 5 | 6 | 4 | 3 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 135 | NHN (`nhn`) | 8 | 3 | 2 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 136 | Headspace (`headspace`) | 10 | 3 | 3 | 1 | mark, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 137 | GitHub (`github`) | 10 | 6 | 4 | 3 | about, alternatives, logo files |
| 138 | Lezhin Comics (`lezhin`) | 10 | 6 | · | 2 | about, parts, states (in words only), logo files |
| 139 | NVIDIA (`nvidia`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 140 | Payhere (`payhere`) | 10 | 6 | 4 | 3 | about, states (in words only), logo files |
| 141 | Tabling (`tabling`) | 10 | 6 | 4 | · | about, states (in words only), logo files |
| 142 | Monzo (`monzo`) | 10 | 3 | 4 | 3 | about, lines (no stand-in), alternatives, logo files |
| 143 | Gmarket (`gmarket`) | 10 | 6 | 1 | · | about, lines (sizes do not name their face), alternatives, states (in words only) |
| 144 | 다방 (`dabang`) | 6 | 2 | 4 | · | lead colour, about, logo files |
| 145 | Classting (`classting`) | 10 | 6 | · | 3 | about, parts, states (none), logo files |
| 146 | Asana (`asana`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), alternatives, logo files |
| 147 | SpaceX (`spacex`) | 3 | · | 2 | · | mark, body size, about, sizes, lines (no sizes), states (in words only), logo files |
| 148 | Adyen (`adyen`) | 10 | · | 1 | · | body size, about, sizes, lines (no sizes), alternatives, spacing, logo files |
| 149 | CGV (`cgv`) | 6 | 3 | 4 | · | mark, lead colour, about, states (in words only), logo files |
| 150 | JobKorea (`jobkorea`) | · | · | · | · | every value (written from prose), about, logo files |
| 151 | HubSpot (`hubspot`) | 10 | 6 | 2 | · | about, lines (no stand-in), alternatives, logo files |
| 152 | Dr.Now (닥터나우) (`drnow`) | 10 | 6 | · | · | body size, about, parts, states (in words only), logo files |
| 153 | Imweb (`imweb`) | 9 | 6 | 4 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 154 | Cohere (`cohere`) | 8 | 4 | · | · | about, lines (no stand-in), alternatives, parts, states (none), logo files |
| 155 | Jobplanet (`jobplanet`) | 10 | 6 | · | · | mark, about, lines (sizes do not name their face), parts, states (in words only), logo files |
| 156 | Bunjang (`bunjang`) | 8 | 4 | 2 | · | mark, body size, about, logo files |
| 157 | MongoDB (`mongodb`) | 10 | 3 | · | · | body size, about, lines (sizes do not name their face), alternatives, parts, states (none), logo files |
| 158 | Hyperconnect (`hyperconnect`) | 7 | 6 | 3 | · | body size, about, lines (sizes do not name their face), states (in words only), logo files |
| 159 | Meta (`meta`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 160 | Digital Agency Design System (DADS) (`digital-agency-jp`) | 10 | 4 | 3 | · | about, logo files |
| 161 | Lamborghini (`lamborghini`) | 6 | · | 2 | · | body size, about, sizes, lines (no sizes), alternatives, logo files |
| 162 | Ollama (`ollama`) | 6 | 4 | · | · | lead colour, about, a named face, alternatives, parts, states (none), logo files |
| 163 | Finda (`finda`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), alternatives, logo files |
| 164 | Cloudflare (`cloudflare`) | 10 | 6 | 3 | 3 | about, logo files |
| 165 | Framer (`framer`) | 5 | 1 | 1 | 1 | lead colour, body size, about, lines (sizes do not name their face), alternatives, states (none), logo files |
| 166 | Hashicorp (`hashicorp`) | 10 | 4 | · | 1 | mark, about, lines (sizes do not name their face), alternatives, parts, states (none), logo files |
| 167 | Wadiz (`wadiz`) | · | · | · | · | every value (written from prose), about, logo files |
| 168 | Scatter Lab (`scatterlab`) | 10 | 6 | 3 | 1 | mark, about, lines (sizes do not name their face), states (in words only), logo files |
| 169 | Ringle (`ringle`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 170 | Kraken (`kraken`) | · | · | · | · | every value (written from prose), about, logo files |
| 171 | Pet Friends (`petfriends`) | 9 | 6 | 3 | · | body size, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 172 | LaundryGo (`laundrygo`) | 10 | 6 | 3 | · | mark, about, logo files |
| 173 | 롯데ON (`lotteon`) | 8 | 3 | 4 | · | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 174 | PUBLY (`publy`) | · | · | · | · | every value (written from prose), about, logo files |
| 175 | Sinsang Market (Dealicious) (`dealicious`) | 10 | 6 | 4 | · | mark, about, logo files |
| 176 | Twitch (`twitch`) | 10 | 5 | 3 | 1 | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 177 | Salesforce (`salesforce`) | 10 | 6 | 4 | 3 | mark, about, lines (no stand-in), alternatives, logo files |
| 178 | Airbridge (`airbridge`) | 10 | 6 | 4 | · | about, states (in words only), logo files |
| 179 | Stibee (`stibee`) | 10 | 6 | 4 | · | about, logo files |
| 180 | idus (Backpackr) (`idus`) | 10 | 6 | 4 | · | about, a named face, alternatives, states (in words only), logo files |
| 181 | Ubie (`ubie`) | 10 | 2 | 4 | · | body size, about, lines (sizes do not name their face), alternatives, logo files |
| 182 | Yogiyo (`yogiyo`) | 10 | 4 | · | · | body size, about, a named face, lines (no face), alternatives, parts, states (in words only), logo files |
| 183 | xAI (`x.ai`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 184 | Mercari (`mercari`) | 4 | 3 | 2 | · | lead colour, about, lines (no stand-in), alternatives |
| 185 | VUNO (`vuno`) | 10 | 6 | 3 | · | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 186 | MiniMax (`minimax`) | 9 | 3 | 4 | · | mark, lead colour, body size, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 187 | Adobe (`adobe`) | 10 | 2 | 3 | 1 | about, lines (no stand-in), alternatives, logo files |
| 188 | Lunit (`lunit`) | · | · | · | · | every value (written from prose), about, logo files |
| 189 | Miro (`miro`) | 9 | 4 | · | · | about, lines (sizes do not name their face), alternatives, parts, states (none), logo files |
| 190 | BMW (`bmw`) | 5 | 4 | · | · | about, lines (no stand-in), alternatives, parts, states (none), logo files |
| 191 | Genesis (`genesis`) | 10 | 6 | 1 | · | mark, about, lines (no stand-in), alternatives, spacing, logo files |
| 192 | Shift Up (`shiftup`) | 6 | 6 | 2 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 193 | Cabify (`cabify`) | 10 | 2 | 2 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 194 | Fastcampus (`fastcampus`) | · | · | · | · | every value (written from prose), about, logo files |
| 195 | Ramp (`ramp`) | · | · | · | · | every value (written from prose), about, logo files |
| 196 | MakinaRocks (`makinarocks`) | 5 | 2 | 2 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 197 | Brandi (`brandi`) | 9 | 2 | 4 | · | lead colour, body size, about, logo files |
| 198 | Classum (`classum`) | 6 | 3 | 4 | · | body size, about, states (in words only), logo files |
| 199 | Mistral AI (`mistral.ai`) | 4 | 3 | · | · | lead colour, about, lines (sizes do not name their face), alternatives, parts, states (none), logo files |
| 200 | Nota AI (`nota`) | 9 | 6 | 2 | 2 | body size, about, states (in words only), logo files |
| 201 | Raycast (`raycast`) | · | · | · | · | every value (written from prose), about, logo files |
| 202 | BASE (`base`) | 10 | 6 | 3 | · | lead colour, about, lines (no weight), alternatives |
| 203 | Cafe24 (`cafe24`) | 10 | 6 | 4 | · | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 204 | Sandoll (`sandoll`) | 10 | 6 | 4 | · | about, lines (no stand-in), alternatives, logo files |
| 205 | Soomgo (`soomgo`) | 10 | 6 | 4 | · | about, logo files |
| 206 | mikan (`mikan`) | 10 | 6 | 4 | 1 | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 207 | POZAlabs (`pozalabs`) | 7 | 6 | 1 | · | about, lines (sizes do not name their face), alternatives, logo files |
| 208 | Mercury (`mercury`) | 10 | 1 | 2 | · | body size, about, lines (no stand-in), alternatives, logo files |
| 209 | VoltAgent (`voltagent`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 210 | Snapchat (`snapchat`) | 9 | 4 | 4 | 1 | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 211 | Expo (`expo`) | 9 | 5 | 2 | · | about, states (in words only), logo files |
| 212 | Bithumb (`bithumb`) | 10 | 5 | 2 | 1 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 213 | Lovable (`lovable`) | 4 | 6 | · | · | mark, lead colour, about, lines (no stand-in), alternatives, parts, states (in words only), logo files |
| 214 | Mailchimp (`mailchimp`) | 9 | 6 | 2 | 1 | body size, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 215 | MEGABOX (`megabox`) | 4 | 2 | 4 | · | mark, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 216 | Shiftee (`shiftee`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), logo files |
| 217 | TellingMe (`tellingme`) | 8 | 4 | 2 | 1 | body size, about, lines (no stand-in), alternatives, logo files |
| 218 | Wavve (`wavve`) | 7 | 4 | 1 | · | lead colour, body size, about, states (in words only), logo files |
| 219 | Moreh (`moreh`) | 10 | 6 | 4 | · | about, logo files |
| 220 | Pinkoi (`pinkoi`) | 10 | 6 | 2 | · | body size, about |
| 221 | Too Good To Go (`toogoodtogo`) | 10 | 2 | 1 | · | mark, lead colour, about, lines (no stand-in), alternatives, spacing, logo files |
| 222 | Cake (`cakeresume`) | · | · | · | · | every value (written from prose), about |
| 223 | POSTYPE (`postype`) | 10 | 6 | 4 | · | about, lines (no stand-in), alternatives, logo files |
| 224 | Grip (`grip`) | · | · | · | · | every value (written from prose), about, logo files |
| 225 | Rebellions (`rebellions`) | 6 | 6 | 3 | · | about, logo files |
| 226 | Genie Music (`genie`) | 10 | 4 | 3 | · | mark, about, a named face, lines (no face), alternatives, states (in words only), logo files |
| 227 | LEGO (`lego`) | 10 | 1 | 3 | · | mark, about, lines (no stand-in), alternatives, spacing, logo files |
| 228 | Bilibili (`bilibili`) | 6 | 3 | · | · | lead colour, body size, about, a named face, alternatives, parts, states (none), logo files |
| 229 | Coinbase (`coinbase`) | 8 | 6 | 1 | · | mark, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 230 | Superhuman (`superhuman`) | · | · | · | · | every value (written from prose), about, logo files |
| 231 | Wolt (`wolt`) | 10 | 1 | 1 | · | about, lines (no weight), alternatives, spacing, states (in words only), logo files |
| 232 | Datadog (`datadog`) | 10 | 6 | 3 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 233 | SmartHR (`smarthr`) | 10 | 6 | 3 | · | body size, about, a named face, lines (no face), alternatives |
| 234 | Uniqlo (`uniqlo`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 235 | Omnichat (`omnichat`) | 10 | 6 | 4 | 2 | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 236 | Fourdesire (`sparkful`) | 10 | 6 | 1 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 237 | Cookpad (`cookpad`) | 10 | 3 | 2 | 1 | about, lines (no stand-in), alternatives, logo files |
| 238 | Typed (Business Canvas) (`typed`) | 10 | 6 | 1 | 2 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 239 | RIDI (`ridi`) | 10 | 3 | · | 1 | lead colour, body size, about, spacing, parts, states (in words only) |
| 240 | CADDi (`caddi`) | 10 | 6 | 2 | · | body size, about, lines (no weight), alternatives |
| 241 | Perplexity (`perplexity`) | · | · | · | · | every value (written from prose), about, logo files |
| 242 | freee (`freee`) | 8 | 3 | 2 | · | about |
| 243 | Korea Credit Data (`kcd`) | 10 | 6 | 4 | · | mark, about, states (in words only), logo files |
| 244 | Zigbang (`zigbang`) | 10 | 4 | · | 1 | body size, about, lines (sizes do not name their face), alternatives, parts, states (in words only), logo files |
| 245 | Neosapience (`neosapience`) | 10 | 6 | 2 | 1 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 246 | Sanity (`sanity`) | 8 | 4 | 3 | · | about, lines (no stand-in), alternatives, logo files |
| 247 | KRAFTON (`krafton`) | 6 | 6 | · | · | about, lines (sizes do not name their face), alternatives, spacing, parts, states (in words only), logo files |
| 248 | Starling Bank (`starling`) | 9 | 5 | 2 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 249 | PostHog (`posthog`) | · | · | · | · | every value (written from prose), about, logo files |
| 250 | Corca (`corca`) | 10 | 5 | 2 | · | body size, about, logo files |
| 251 | OpenCode AI (`opencode.ai`) | · | · | · | · | every value (written from prose), about, logo files |
| 252 | Buzzvil (`buzzvil`) | 10 | 6 | 4 | · | about, states (in words only), logo files |
| 253 | Bloom & Wild (`bloomandwild`) | 10 | 3 | 2 | · | lead colour, about, lines (no weight), alternatives, logo files |
| 254 | Resend (`resend`) | 5 | 4 | 2 | · | about, lines (sizes do not name their face), alternatives, states (none), logo files |
| 255 | Hackle (`hackle`) | 10 | 6 | 4 | · | mark, about, logo files |
| 256 | Greencar (`greencar`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), states (in words only), logo files |
| 257 | Together AI (`together.ai`) | 4 | 3 | 3 | · | about, lines (no stand-in), alternatives, logo files |
| 258 | Databricks (`databricks`) | 10 | 2 | 4 | · | about, logo files |
| 259 | Milddang (I Hate Flying Bugs) (`mildang`) | 10 | 6 | 4 | · | about, states (in words only), logo files |
| 260 | ProtoPie (`protopie`) | 9 | 6 | 2 | · | about, lines (sizes do not name their face), alternatives, logo files |
| 261 | PayPal (`paypal`) | 10 | 2 | 1 | · | body size, about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 262 | ING (`ing`) | 10 | 1 | 1 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 263 | DJI (`dji`) | 10 | 4 | 1 | · | lead colour, body size, about, logo files |
| 264 | IKEA (`ikea`) | 10 | 2 | · | · | mark, body size, about, lines (no stand-in), alternatives, spacing, parts, states (in words only), logo files |
| 265 | Pega UX Design System (`pega`) | 6 | 2 | 2 | · | mark, lead colour, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 266 | Klarna (`klarna`) | 10 | 2 | 1 | · | about, lines (no stand-in), alternatives, spacing, logo files |
| 267 | Team Sparta (`teamsparta`) | 10 | 6 | 4 | · | mark, body size, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 268 | PAYCO (`payco`) | · | · | · | · | every value (written from prose), about, logo files |
| 269 | Devsisters (`devsisters`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 270 | IGAWorks (`igaworks`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), states (in words only), logo files |
| 271 | Quotabook (`quotabook`) | 10 | 6 | 4 | · | body size, about, states (none), logo files |
| 272 | SumUp (`sumup`) | 10 | 1 | 2 | · | about, lines (no weight), alternatives, spacing, logo files |
| 273 | Kiwoom Securities (`kiwoom`) | 10 | 3 | · | · | mark, body size, about, lines (no stand-in), alternatives, spacing, parts, states (in words only), logo files |
| 274 | Xiaohongshu (`xiaohongshu`) | 10 | 6 | · | · | about, a named face, lines (no face), alternatives, parts, states (in words only), logo files |
| 275 | Queenit (`queenit`) | 7 | 6 | 1 | · | mark, about, spacing, states (in words only), logo files |
| 276 | Octopus Energy (`octopusenergy`) | 7 | 5 | 4 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 277 | Dcard (`dcard`) | · | · | · | · | every value (written from prose), about |
| 278 | Airtable (`airtable`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 279 | Composio (`composio`) | · | · | · | · | every value (written from prose), about, logo files |
| 280 | Sentry (`sentry`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 281 | Spoon (`spoon`) | · | · | · | · | every value (written from prose), about, logo files |
| 282 | Spoqa (`spoqa`) | 10 | 5 | 3 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 283 | Zapier (`zapier`) | 8 | 5 | 3 | · | about, alternatives, states (in words only), logo files |
| 284 | Return Zero (`returnzero`) | 9 | 6 | 4 | · | mark, about, logo files |
| 285 | Zoom (`zoom`) | 10 | 6 | 4 | 2 | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 286 | AmazingTalker (`amazingtalker`) | 10 | 6 | 1 | 3 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 287 | Toyota (`toyota`) | 3 | 4 | · | · | about, lines (no stand-in), alternatives, parts, states (none) |
| 288 | Samsung Medical Center (`samsunghospital`) | 10 | 4 | 2 | · | mark, about, lines (no stand-in), alternatives, spacing, logo files |
| 289 | GOV.UK (`govuk`) | 10 | 6 | 3 | 3 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 290 | eslite (`eslite`) | 5 | 2 | 1 | · | lead colour, about, a named face, lines (no face), alternatives |
| 291 | maum.ai (ex-MindsLab) (`maum-ai`) | 10 | 6 | 3 | 2 | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 292 | Wisetracker (`wisetracker`) | 10 | 6 | 3 | 1 | body size, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 293 | Gogolook (`gogolook`) | · | · | · | · | every value (written from prose), about |
| 294 | Webflow (`webflow`) | · | · | · | · | every value (written from prose), about, logo files |
| 295 | BBC (`bbc`) | 10 | 5 | 4 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 296 | PeopleFund (`peoplefund`) | 10 | 6 | 1 | · | about, a named face, lines (no face), alternatives, spacing, logo files |
| 297 | ASOS (`asos`) | 10 | 2 | 4 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 298 | Fitpet (`fitpet`) | 10 | 6 | 4 | 1 | about, lines (sizes do not name their face), states (in words only), logo files |
| 299 | PicCollage (`piccollage`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 300 | Deutsche Bahn (`deutschebahn`) | 9 | 1 | 2 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 301 | Frip (`frip`) | 10 | 4 | · | 2 | about, lines (no stand-in), alternatives, parts, states (none), logo files |
| 302 | KLM (`klm`) | 10 | 2 | 3 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 303 | Hahow (`hahow`) | 10 | 2 | 1 | · | body size, about, a named face, lines (no face), alternatives, spacing |
| 304 | Hogangnono (`hogangnono`) | · | · | · | · | every value (written from prose), about, logo files |
| 305 | Robinhood (`robinhood`) | · | · | · | · | every value (written from prose), about, logo files |
| 306 | 8percent (`8percent`) | 10 | 6 | 4 | · | about, logo files |
| 307 | Spindle (CyberAgent Ameba) (`spindle`) | 10 | 5 | 4 | · | about, lines (sizes do not name their face), logo files |
| 308 | MediBloc (`medibloc`) | 7 | 6 | 2 | 1 | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 309 | Coolblue (`coolblue`) | 10 | 1 | 2 | · | about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 310 | KB Insurance (`kbinsurance`) | 10 | 3 | 2 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 311 | DoorDash (`doordash`) | 7 | 4 | 2 | 2 | mark, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 312 | Doctolib (`doctolib`) | 10 | 1 | 3 | · | mark, about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 313 | Finnair (`finnair`) | 10 | 2 | 1 | · | lead colour, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 314 | RunwayML (`runwayml`) | · | · | · | · | every value (written from prose), about, logo files |
| 315 | Mastercard (`mastercard`) | · | · | · | · | every value (written from prose), about, logo files |
| 316 | W Concept (`wconcept`) | · | · | · | · | every value (written from prose), about, logo files |
| 317 | Financial Times (`ft`) | 10 | 6 | 2 | · | mark, about, lines (no weight), alternatives, logo files |
| 318 | Greenvines (`greenvines`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), alternatives, states (none), logo files |
| 319 | PIXNET (`pixnet`) | 10 | 4 | · | 3 | mark, about, lines (sizes do not name their face), alternatives, parts, states (none), logo files |
| 320 | Dable (`dable`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), states (in words only), logo files |
| 321 | Humanscape (`humanscape`) | 10 | 6 | 1 | · | about, logo files |
| 322 | Tumblbug (`tumblbug`) | · | · | · | · | every value (written from prose), about, logo files |
| 323 | GetYourGuide (`getyourguide`) | 10 | 2 | 1 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 324 | Barogo (`barogo`) | 10 | 6 | 2 | 2 | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 325 | SHOPLINE (`shopline`) | 7 | 6 | 4 | 3 | about, lines (sizes do not name their face), states (in words only), logo files |
| 326 | Danawa (`danawa`) | 10 | 6 | 4 | · | mark, about, logo files |
| 327 | Jumpit (`jumpit`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 328 | Appier (`appier`) | · | · | · | · | every value (written from prose), about |
| 329 | SAKURA internet (`sakura-internet`) | 6 | 2 | 1 | 1 | about, lines (sizes do not name their face), alternatives, states (none) |
| 330 | Mintlify (`mintlify`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 331 | Kakao Games (`kakaogames`) | 3 | 3 | · | · | lead colour, body size, about, lines (no stand-in), alternatives, parts, states (none), logo files |
| 332 | Samsung Fire & Marine Insurance (`samsungfire`) | 10 | 4 | 3 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 333 | Government24 (`gov24`) | 9 | 3 | 2 | · | about, lines (no stand-in), alternatives, logo files |
| 334 | Fugle (`fugle`) | · | · | · | · | every value (written from prose), about, logo files |
| 335 | Moin (`moin`) | 10 | 3 | 4 | · | body size, about, lines (no stand-in), alternatives, logo files |
| 336 | QANDA (`qanda`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 337 | DMM.com (Turtle) (`dmm`) | 10 | 6 | · | · | about, lines (sizes do not name their face), alternatives, parts, states (in words only), logo files |
| 338 | The Guardian (`theguardian`) | 10 | 1 | · | · | body size, about, lines (no weight), alternatives, spacing, parts, states (in words only), logo files |
| 339 | FOLIO (`folio`) | 10 | 6 | 3 | · | body size, about, lines (no weight), alternatives |
| 340 | ServiceNow Horizon (`servicenow`) | 6 | 3 | 1 | · | lead colour, about, lines (no stand-in), alternatives, states (none), logo files |
| 341 | Retool (`retool`) | · | · | · | · | every value (written from prose), about, logo files |
| 342 | SqueezeBits (`squeezebits`) | 10 | 6 | 3 | · | about, lines (sizes do not name their face), states (in words only), logo files |
| 343 | Malt (`malt`) | 10 | 1 | 1 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 344 | Beusable (`beusable`) | 10 | 4 | 4 | 1 | mark, about, lines (sizes do not name their face), alternatives, states (none), logo files |
| 345 | Reddit (`reddit`) | 10 | 4 | 4 | 3 | about, alternatives, logo files |
| 346 | Studio (`studio`) | 8 | 2 | 2 | 1 | body size, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 347 | Warp (`warp`) | · | · | · | · | every value (written from prose), about, logo files |
| 348 | Qonto (`qonto`) | 10 | 6 | 1 | · | about, lines (no weight), alternatives, spacing, logo files |
| 349 | DeepSeek (`deepseek`) | 10 | 2 | · | · | about, lines (no weight), parts, states (in words only), logo files |
| 350 | Workday (`workday`) | 10 | 4 | 4 | 1 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 351 | Zara (`zara`) | 10 | 1 | 2 | · | lead colour, body size, about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 352 | SOOP (`soop`) | 5 | 2 | 4 | · | about, states (in words only), logo files |
| 353 | Everytime (`everytime`) | 9 | 2 | 1 | · | mark, body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 354 | Rakuten (`rakuten`) | 10 | 5 | 4 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 355 | Cal.com (`cal`) | · | · | · | · | every value (written from prose), about, logo files |
| 356 | Elastic UI (`elastic`) | 7 | 2 | · | · | mark, lead colour, about, parts, states (none), logo files |
| 357 | Sony (`sony`) | 3 | 2 | · | · | about, lines (no stand-in), alternatives, parts, states (none) |
| 358 | Citymapper (`citymapper`) | 10 | 4 | 4 | · | about, lines (no weight), alternatives, spacing, logo files |
| 359 | Huawei (`huawei`) | 10 | 6 | · | · | body size, about, a named face, lines (no face), alternatives, spacing, parts, states (none), logo files |
| 360 | pixiv (`pixiv`) | 10 | 6 | 1 | · | about, lines (no stand-in) |
| 361 | Cygames (`cygames`) | 5 | 3 | 1 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 362 | komoot (`komoot`) | 10 | 2 | 1 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 363 | note (`note`) | 10 | 3 | 2 | · | body size, about, a named face, lines (no face), alternatives, states (in words only), logo files |
| 364 | Readmoo (`readmoo`) | 10 | 6 | 4 | 1 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 365 | Riiid (`riiid`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 366 | Fubon (`fubon`) | 9 | 3 | 1 | · | about, lines (sizes do not name their face), spacing, states (in words only), logo files |
| 367 | FriendliAI (`friendliai`) | 10 | 6 | 4 | 1 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 368 | Instacart (`instacart`) | 9 | 4 | 4 | 2 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 369 | Plaid (`plaid`) | 10 | 6 | 4 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 370 | Firstory (`firstory`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), states (in words only), logo files |
| 371 | Gaudio Lab (`gaudiolab`) | 10 | 3 | 3 | · | mark, about, lines (sizes do not name their face), logo files |
| 372 | PortOne (`portone`) | 10 | 6 | 3 | · | about, lines (sizes do not name their face), alternatives, logo files |
| 373 | 91APP (`91app`) | · | · | · | · | every value (written from prose), about |
| 374 | Taobao (`taobao`) | 10 | 4 | 1 | · | about, a named face, lines (no face), alternatives, spacing, states (in words only), logo files |
| 375 | NRISE (WIPPY) (`nrise`) | 10 | 6 | 4 | 1 | mark, about, logo files |
| 376 | BBVA (`bbva`) | 6 | 2 | 2 | · | about, lines (no stand-in), alternatives, spacing, logo files |
| 377 | Rayark (`rayark`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 378 | Cubo Ai (`cuboai`) | 10 | 6 | 2 | 1 | mark, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 379 | U.S. Web Design System (`uswds`) | 9 | 2 | 1 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 380 | H&M (`hm`) | 10 | 1 | · | · | mark, lead colour, about, lines (no stand-in), alternatives, spacing, parts, states (in words only), logo files |
| 381 | Douzone Bizon (`douzone`) | 9 | 3 | 1 | · | body size, about, spacing, states (in words only), logo files |
| 382 | Lablup (`lablup`) | 10 | 6 | 4 | · | mark, about, lines (sizes do not name their face), alternatives, states (none), logo files |
| 383 | SOLAPI (`solapi`) | 10 | 6 | 4 | 3 | mark, about, states (in words only), logo files |
| 384 | iKala (`ikala`) | 10 | 6 | 4 | 2 | about, lines (sizes do not name their face), states (in words only), logo files |
| 385 | Gousto (`gousto`) | 10 | 3 | 1 | · | mark, about, lines (no weight), alternatives, spacing, logo files |
| 386 | Kdan Mobile (`kdan`) | · | · | · | · | every value (written from prose), about, logo files |
| 387 | Supertone (`supertone`) | 10 | 6 | 4 | · | mark, lead colour, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 388 | TSMC (`tsmc`) | 8 | 3 | · | · | mark, body size, about, spacing, parts, states (in words only), logo files |
| 389 | LayerX (`layerx`) | · | · | · | · | every value (written from prose), about, logo files |
| 390 | NHS website (`nhs`) | 10 | 5 | 2 | · | about, lines (no weight), alternatives, spacing, logo files |
| 391 | Dell (`dell`) | · | · | · | · | every value (written from prose), about, logo files |
| 392 | GMO Pepabo (Inhouse) (`pepabo`) | 10 | 6 | 4 | 2 | body size, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 393 | NS (`ns`) | 10 | 2 | 2 | · | lead colour, about, lines (no stand-in), alternatives, spacing, logo files |
| 394 | ABEMA (`abema`) | 10 | 6 | 4 | 2 | about, lines (sizes do not name their face), alternatives, logo files |
| 395 | Bito (`bito`) | 10 | 3 | · | · | about, lines (sizes do not name their face), alternatives, parts, states (in words only), logo files |
| 396 | HP (`hp`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 397 | Deliveroo (`deliveroo`) | 10 | 6 | 4 | 2 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 398 | iCook (`icook`) | 10 | 6 | 3 | 1 | about, a named face, alternatives, states (in words only), logo files |
| 399 | Taiwan FamilyMart (`familymart-tw`) | 6 | 2 | · | · | about, a named face, lines (no face), alternatives, parts, states (none) |
| 400 | Acer (`acer`) | 6 | 3 | 2 | · | about, states (in words only) |
| 401 | Ctrip (`ctrip`) | 10 | 6 | 1 | · | mark, about, a named face, lines (no face), alternatives, spacing, logo files |
| 402 | Marpple Shop (`marpple-shop`) | 10 | 3 | · | · | about, lines (sizes do not name their face), alternatives, spacing, parts, states (in words only), logo files |
| 403 | SmartNews (`smartnews`) | 10 | 2 | · | · | body size, about, a named face, lines (no face), alternatives, parts, states (in words only), logo files |
| 404 | WeTransfer (`wetransfer`) | 10 | 1 | 1 | · | lead colour, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 405 | Zendesk Garden (`zendesk`) | 7 | 3 | 1 | · | about, a named face, lines (no face), alternatives, logo files |
| 406 | Renault (`renault`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 407 | Trenbe (`trenbe`) | · | · | · | · | every value (written from prose), about, logo files |
| 408 | GitLab (`gitlab`) | 10 | 2 | 1 | · | body size, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 409 | kintone (`kintone`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 410 | OPENPOINT (`openpoint`) | 10 | 5 | 1 | 2 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 411 | Panasonic (`panasonic`) | 5 | 2 | · | · | lead colour, about, parts, states (none) |
| 412 | Accupass (`accupass`) | 10 | 5 | 4 | 2 | about, lines (sizes do not name their face), states (in words only), logo files |
| 413 | Gaudiy (`gaudiy`) | 8 | 3 | 2 | · | lead colour, about, lines (sizes do not name their face), states (in words only), logo files |
| 414 | n8n (`n8n`) | 10 | 2 | 1 | · | about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 415 | Qraft Technologies (`qraft`) | 10 | 6 | 2 | · | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 416 | KBS (`kbs`) | 10 | 4 | · | · | about, parts, states (in words only), logo files |
| 417 | Douyin (`douyin`) | 10 | 6 | · | · | mark, about, a named face, lines (no face), alternatives, spacing, parts, states (none), logo files |
| 418 | Money Forward (`money-forward`) | · | · | · | · | every value (written from prose), about, logo files |
| 419 | Pipedrive (`pipedrive`) | 10 | 4 | 3 | · | about, lines (sizes do not name their face), alternatives, logo files |
| 420 | N26 (`n26`) | 10 | 1 | 2 | · | about, lines (no weight), alternatives, spacing, logo files |
| 421 | Bitpanda (`bitpanda`) | 10 | 2 | 3 | · | about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 422 | Cybozu (`cybozu`) | 10 | 5 | 3 | 2 | body size, about, lines (sizes do not name their face), alternatives |
| 423 | Spendesk (`spendesk`) | 10 | 2 | 2 | · | body size, about, lines (sizes do not name their face), alternatives, spacing, states (in words only), logo files |
| 424 | Megastudy (`megastudy`) | 10 | 3 | 1 | · | lead colour, body size, about, spacing, states (in words only), logo files |
| 425 | Meituan (`meituan`) | 9 | 3 | 1 | 1 | mark, body size, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 426 | FlixBus (`flixbus`) | 10 | 2 | 1 | · | about, spacing, states (in words only), logo files |
| 427 | Pennylane (`pennylane`) | 10 | 2 | 1 | · | mark, body size, about, spacing, states (in words only), logo files |
| 428 | Satispay (`satispay`) | 10 | 1 | 2 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 429 | Heptabase (`heptabase`) | 10 | 5 | 3 | · | lead colour, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 430 | au (`au`) | 7 | 3 | 4 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 431 | PChome (`pchome`) | 10 | 6 | · | 3 | about, lines (sizes do not name their face), alternatives, parts, states (in words only), logo files |
| 432 | Dropbox (`dropbox`) | 10 | 6 | 3 | · | mark, about, lines (no stand-in), alternatives, states (none), logo files |
| 433 | Selectstar (`selectstar`) | 10 | 6 | 4 | 3 | about, lines (sizes do not name their face), states (in words only), logo files |
| 434 | The Verge (`theverge`) | · | · | · | · | every value (written from prose), about, logo files |
| 435 | Cash App (`cashapp`) | 10 | 6 | 3 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 436 | Intercom (`intercom`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 437 | Pairs (`pairs`) | 10 | 6 | 3 | · | about, lines (no weight), spacing, states (in words only) |
| 438 | 17LIVE (`17live`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 439 | Sendbird (`sendbird`) | 10 | 5 | 2 | · | about, alternatives, states (in words only), logo files |
| 440 | Studysapuri (`studysapuri`) | 10 | 6 | 2 | · | mark, about, lines (no weight), spacing, logo files |
| 441 | ONEstore (`onestore`) | 4 | 1 | 2 | · | lead colour, about, a named face, lines (no face), alternatives, spacing, states (in words only), logo files |
| 442 | ZOZOTOWN (`zozotown`) | 10 | 5 | · | 2 | mark, body size, about, a named face, lines (no face), alternatives, spacing, parts, states (in words only), logo files |
| 443 | Gogoro (`gogoro`) | · | · | · | · | every value (written from prose), about |
| 444 | MOZE (`moze`) | 10 | 5 | 1 | 2 | about, lines (sizes do not name their face), states (in words only), logo files |
| 445 | MUSTIT (`mustit`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 446 | PayPay (`paypay`) | 8 | 3 | 2 | 1 | body size, about, logo files |
| 447 | Twilio (`twilio`) | 10 | 6 | 4 | 3 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 448 | Trainline (`trainline`) | 10 | 5 | 4 | 2 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 449 | OTTO (`otto`) | 10 | 2 | · | · | about, lines (no stand-in), alternatives, spacing, parts, states (in words only), logo files |
| 450 | Zenn (`zenn`) | 10 | 6 | 3 | · | about, lines (no weight), alternatives |
| 451 | VoiceTube (`voicetube`) | · | · | · | · | every value (written from prose), about, logo files |
| 452 | teamLab (`teamlab`) | 4 | 2 | · | · | mark, lead colour, about, a named face, lines (no face), alternatives, parts, states (none), logo files |
| 453 | Nulab (`nulab`) | 10 | 6 | 4 | · | about, lines (no weight) |
| 454 | Thumbtack Thumbprint (`thumbtack`) | 5 | 4 | 1 | · | mark, about, lines (no stand-in), alternatives, states (none), logo files |
| 455 | WIRED (`wired`) | · | · | · | · | every value (written from prose), about, logo files |
| 456 | Ocado (`ocado`) | 10 | 4 | 3 | · | mark, body size, about, lines (no weight), alternatives, logo files |
| 457 | momo購物網 (`momoshop`) | · | · | · | · | every value (written from prose), about, logo files |
| 458 | Vipps (`vipps`) | 10 | 1 | 2 | · | about, lines (no stand-in), alternatives, spacing, logo files |
| 459 | SoftBank (`softbank`) | 4 | 2 | · | · | lead colour, about, a named face, lines (no face), alternatives, parts, states (none) |
| 460 | Oura (`oura`) | 10 | 1 | 1 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 461 | Vinted (`vinted`) | 10 | 2 | 1 | · | about, lines (no stand-in), alternatives, spacing, logo files |
| 462 | Bigin (`bigin`) | 10 | 6 | 3 | 3 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 463 | Intuit QuickBooks (`intuit`) | 5 | 2 | · | · | lead colour, about, lines (no stand-in), alternatives, parts, states (none), logo files |
| 464 | Farfetch (`farfetch`) | 7 | 4 | 3 | · | mark, body size, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 465 | Mega Bank (`megabank`) | 10 | 3 | 2 | · | mark, about, a named face, lines (no face), alternatives, spacing, logo files |
| 466 | Fujitsu (`fujitsu`) | 10 | 3 | 4 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 467 | Goodoc (`goodoc`) | 10 | 2 | 1 | · | body size, about, alternatives, spacing, logo files |
| 468 | Odoo (`odoo`) | 10 | 2 | 3 | · | mark, body size, about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 469 | Yourator (`yourator`) | 10 | 6 | 1 | 3 | mark, about, lines (sizes do not name their face), alternatives, states (none), logo files |
| 470 | JKOPay (`jkopay`) | · | · | · | · | every value (written from prose), mark, about, logo files |
| 471 | Richart (`richart`) | 10 | 6 | · | 3 | mark, about, lines (sizes do not name their face), alternatives, parts, states (none), logo files |
| 472 | Sansan (`sansan`) | · | · | · | · | every value (written from prose), about, logo files |
| 473 | E.SUN Bank (`esunbank`) | 10 | 6 | 3 | 1 | about, lines (sizes do not name their face), states (in words only), logo files |
| 474 | Loom (`loom`) | 10 | 5 | 4 | 2 | about, lines (no stand-in), alternatives, logo files |
| 475 | Mango (`mango`) | 10 | 2 | · | · | mark, about, lines (no stand-in), alternatives, parts, states (in words only), logo files |
| 476 | Chatwork (`chatwork`) | 7 | 6 | 2 | · | about, lines (no weight), alternatives, spacing |
| 477 | EasyWallet (`easywallet`) | 10 | 6 | 4 | 2 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 478 | Fever (`fever`) | 10 | 2 | 2 | · | about, lines (no stand-in), alternatives, spacing, logo files |
| 479 | SIXT (`sixt`) | 10 | 3 | 2 | · | mark, about, alternatives, spacing, logo files |
| 480 | Squarespace (`squarespace`) | 7 | 6 | 4 | · | body size, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 481 | Mynavi (`mynavi`) | 5 | 2 | 1 | · | mark, lead colour, about, states (none), logo files |
| 482 | BOOTH (`booth`) | 10 | 1 | 2 | · | about, lines (no stand-in), alternatives, spacing |
| 483 | CrowdWorks (`crowdworks`) | 10 | 6 | 4 | · | body size, about, lines (no weight), states (in words only) |
| 484 | 591 (`591`) | 10 | 5 | 4 | · | about, states (in words only), logo files |
| 485 | FunNow (`funnow`) | 10 | 6 | 4 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 486 | KKday (`kkday`) | 10 | 6 | 1 | 3 | about, a named face, lines (no face), alternatives |
| 487 | Ragic (`ragic`) | 10 | 6 | 2 | 3 | mark, about, lines (sizes do not name their face), states (in words only), logo files |
| 488 | SurveyCake (`surveycake`) | 10 | 6 | · | 3 | about, lines (sizes do not name their face), alternatives, parts, states (in words only), logo files |
| 489 | Taishin Bank (`taishinbank`) | 3 | 1 | · | · | mark, lead colour, about, a named face, lines (no face), alternatives, spacing, parts, states (none), logo files |
| 490 | Blinkist (`blinkist`) | 10 | 2 | 1 | · | mark, lead colour, about, lines (no stand-in), alternatives, spacing, logo files |
| 491 | Chunghwa Telecom (`chunghwa`) | 10 | 5 | 3 | 1 | about, lines (sizes do not name their face), states (in words only), logo files |
| 492 | Replicate (`replicate`) | · | · | · | · | every value (written from prose), about, logo files |
| 493 | NIO (`nio`) | 8 | 2 | · | · | body size, about, lines (no stand-in), alternatives, spacing, parts, states (in words only), logo files |
| 494 | MegazoneCloud (`megazone`) | 10 | 3 | 1 | · | mark, body size, about, alternatives, logo files |
| 495 | Alibaba Cloud (`aliyun`) | 10 | 2 | 2 | · | mark, body size, about, spacing, logo files |
| 496 | Mercedes-Benz (`mercedes-benz`) | 10 | 3 | 1 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 497 | Hang Seng Bank (`hangseng`) | 10 | 4 | 2 | · | mark, body size, about, lines (sizes do not name their face), alternatives, spacing, states (in words only), logo files |
| 498 | SPEEDA (Uzabase) (`speeda`) | 10 | 5 | 2 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 499 | Goodpatch (`goodpatch`) | 10 | 6 | 2 | · | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 500 | Jeju Air (`jejuair`) | 10 | 3 | · | · | mark, body size, about, lines (no stand-in), alternatives, parts, states (in words only), logo files |
| 501 | TADA (`tada`) | · | · | · | · | every value (written from prose), about, logo files |
| 502 | Woori Card (`wooricard`) | 10 | 3 | 2 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 503 | Recruit (`recruit`) | 7 | 2 | · | · | lead colour, about, lines (no stand-in), alternatives, parts, states (none) |
| 504 | AEON (`aeon`) | 4 | 4 | · | · | mark, body size, about, lines (sizes do not name their face), alternatives, spacing, parts, states (in words only), logo files |
| 505 | 104 Job Bank (`104`) | 10 | 2 | 2 | 2 | about, a named face, lines (no face), alternatives |
| 506 | EVA Air (`evaair`) | 5 | 3 | 2 | 1 | lead colour, about, a named face, lines (no face), alternatives, states (none) |
| 507 | First Bank (`firstbank`) | 10 | 3 | 1 | · | body size, about, spacing, logo files |
| 508 | PatternFly (`patternfly`) | 4 | 2 | 1 | · | about, lines (no stand-in), alternatives, states (none), logo files |
| 509 | DeepL (`deepl`) | 10 | 2 | 3 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 510 | KKBOX (`kkbox`) | 10 | 4 | 1 | · | about, a named face, lines (no face), alternatives |
| 511 | MIXI (`mixi`) | 4 | 3 | 1 | · | lead colour, about, spacing, states (none) |
| 512 | Hatena (`hatena`) | 10 | 6 | 2 | · | body size, about, a named face, lines (no face), alternatives, spacing |
| 513 | Loglass (`loglass`) | 10 | 6 | 1 | · | about, lines (no weight), spacing |
| 514 | Patreon (`patreon`) | 10 | 6 | 3 | · | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 515 | Portaly (`portaly`) | 10 | 6 | 4 | 2 | about, lines (sizes do not name their face), states (in words only), logo files |
| 516 | udn (`udn`) | 6 | 3 | 2 | · | about, states (in words only) |
| 517 | Asleep (`asleep`) | 9 | 5 | 2 | 1 | about, states (in words only), logo files |
| 518 | Hanatour (`hanatour`) | 10 | 3 | 2 | · | mark, about, logo files |
| 519 | STORES (`stores`) | 10 | 5 | 3 | · | about, lines (sizes do not name their face), alternatives, states (none), logo files |
| 520 | Taiwan Mobile (`taiwanmobile`) | 10 | 6 | 2 | 1 | about, lines (sizes do not name their face), states (in words only), logo files |
| 521 | Dr.Cha (Autopedia) (`autopedia`) | 5 | 5 | 3 | · | mark, about, states (in words only), logo files |
| 522 | SIONIC AI (`sionic`) | 10 | 6 | 4 | · | mark, about, states (in words only), logo files |
| 523 | DOCOMO SMTB Net Bank (`docomo-smtb-netbank`) | 10 | 2 | 4 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 524 | WPS Office (`wps`) | 10 | 6 | 2 | · | mark, about, a named face, lines (no face), alternatives, spacing, logo files |
| 525 | National Health Insurance Service (`nhis`) | 8 | 3 | 2 | · | mark, lead colour, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 526 | Hankyung (`hankyung`) | 10 | 6 | 2 | · | mark, about, spacing, states (in words only), logo files |
| 527 | Bahamut (`bahamut`) | 10 | 4 | 2 | 1 | mark, about, alternatives, states (in words only), logo files |
| 528 | Typeform (`typeform`) | 10 | 1 | 2 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 529 | 42Maru (`42maru`) | 10 | 5 | 2 | · | mark, about, lines (no stand-in), alternatives, spacing, logo files |
| 530 | Bolt (`bolt`) | 10 | 2 | 3 | · | lead colour, body size, about, spacing, logo files |
| 531 | HTC (`htc`) | 8 | 3 | · | · | body size, about, lines (sizes do not name their face), alternatives, spacing, parts, states (in words only) |
| 532 | iCHEF (`ichef`) | · | · | · | · | every value (written from prose), about, logo files |
| 533 | Wantedly (`wantedly`) | 10 | 5 | 3 | 2 | about, lines (no stand-in), alternatives, states (in words only), logo files |
| 534 | AIA Hong Kong (`aiahk`) | 10 | 2 | 3 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 535 | Hong Kong International Airport (`hkairport`) | 10 | 4 | · | · | mark, body size, about, lines (no stand-in), alternatives, parts, states (in words only), logo files |
| 536 | Dailymotion (`dailymotion`) | 10 | 2 | 1 | · | lead colour, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 537 | Ecosia (`ecosia`) | 10 | 2 | 1 | · | mark, about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 538 | Epidemic Sound (`epidemicsound`) | 10 | 2 | 2 | · | lead colour, body size, about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 539 | Just Eat (`justeat`) | 10 | 3 | 1 | · | mark, body size, about, lines (no stand-in), alternatives, logo files |
| 540 | Nissan (`nissan`) | 10 | 2 | 1 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 541 | Vocus (`vocus`) | 10 | 6 | 4 | · | body size, about, states (in words only), logo files |
| 542 | ZA Bank (`zabank`) | 10 | 3 | 2 | · | body size, about, lines (no stand-in), alternatives, logo files |
| 543 | China Airlines (`china-airlines`) | 9 | 2 | 2 | 1 | about, a named face, lines (no face), alternatives, states (none) |
| 544 | NewsPicks (`newspicks`) | 10 | 6 | 4 | · | lead colour, about, a named face, lines (no face), alternatives, spacing |
| 545 | Storytel (`storytel`) | 10 | 1 | 1 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 546 | Zalando (`zalando`) | 10 | 3 | 2 | · | about, lines (no stand-in), alternatives, spacing, logo files |
| 547 | Celonis (`celonis`) | 10 | 2 | 1 | · | mark, lead colour, about, spacing, states (in words only), logo files |
| 548 | Chang Gung Memorial Hospital (`cgmh`) | 9 | 3 | 2 | · | mark, about, a named face, lines (no face), alternatives, logo files |
| 549 | MaiCoin / MAX (`maicoin`) | 10 | 3 | 4 | · | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 550 | Taiwan High Speed Rail (`thsr`) | 4 | 2 | 1 | · | about, states (none) |
| 551 | POYA (`poya`) | 6 | 2 | 2 | · | about, lines (sizes do not name their face), alternatives, states (in words only) |
| 552 | PayFit (`payfit`) | 10 | 1 | 2 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 553 | Qiita (`qiita`) | 10 | 6 | 4 | · | about, a named face, lines (no face), alternatives, spacing |
| 554 | coconala (`coconala`) | 10 | 1 | 1 | · | about, spacing |
| 555 | iPASS MONEY (`ipassmoney`) | 10 | 6 | 4 | 1 | mark, about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 556 | XREX (`xrex`) | 10 | 6 | 3 | 1 | about, lines (sizes do not name their face), alternatives, states (in words only), logo files |
| 557 | ahamo (`ahamo`) | 9 | 3 | 3 | · | mark, body size, about, lines (sizes do not name their face), alternatives, spacing, states (in words only), logo files |
| 558 | Hua Nan Bank (`hncb`) | 9 | 4 | 4 | · | body size, about, spacing, logo files |
| 559 | SEGA (`sega`) | 8 | 5 | 2 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 560 | Nomura Securities (`nomura`) | 7 | 3 | 4 | · | mark, body size, about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 561 | Hyundai Hmall (`hmall`) | 10 | 2 | 2 | · | mark, body size, about, spacing, logo files |
| 562 | Visit Korea (`visitkorea`) | 10 | 6 | 1 | · | mark, about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 563 | Weibo (`weibo`) | 10 | 6 | 2 | · | mark, about, a named face, lines (no face), alternatives, logo files |
| 564 | XPeng (`xpeng`) | 8 | 2 | 1 | · | lead colour, body size, about, lines (no stand-in), alternatives, states (in words only), logo files |
| 565 | BYD (`byd`) | 4 | 3 | 1 | · | mark, lead colour, body size, about, lines (no stand-in), alternatives, logo files |
| 566 | 피터팬의 좋은방 구하기 (`peterpanz`) | 8 | 2 | 4 | · | mark, body size, about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 567 | Rakuten Securities (`rakutensec`) | 10 | 3 | 2 | · | body size, about, a named face, lines (no face), alternatives, logo files |
| 568 | Serendie (`serendie`) | 8 | 5 | 1 | · | about, lines (sizes do not name their face), alternatives |
| 569 | Daiwa Securities (`daiwa`) | 10 | 4 | 2 | · | body size, about, a named face, lines (no face), alternatives, spacing, states (in words only), logo files |
| 570 | doda (`doda`) | 10 | 2 | 1 | · | body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 571 | Kodansha (`kodansha`) | 10 | 2 | 1 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 572 | Mizuho Bank (`mizuho`) | 10 | 2 | 4 | · | mark, body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 573 | Tokyo Metropolitan Government (`tokyo-metropolitan`) | 10 | 2 | 2 | · | about, states (in words only), logo files |
| 574 | JAL (`jal`) | 10 | 6 | 2 | · | about, lines (no weight), alternatives |
| 575 | Books.com.tw (博客來) (`books`) | 9 | 4 | · | · | mark, body size, about, a named face, lines (no face), alternatives, spacing, parts, states (in words only), logo files |
| 576 | HKTVmall (`hktvmall`) | 8 | 3 | 1 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 577 | Kiwi.com (`kiwi`) | 10 | 3 | 2 | · | about, lines (no stand-in), alternatives, logo files |
| 578 | OVHcloud (`ovhcloud`) | 8 | 2 | 2 | · | body size, about, lines (no stand-in), alternatives, spacing, logo files |
| 579 | Saltlux (`saltlux`) | 10 | 6 | · | · | mark, about, spacing, parts, states (in words only), logo files |
| 580 | Yomiuri Shimbun (`yomiuri`) | 10 | 3 | 3 | · | mark, body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 581 | SmartBank (`smartbank`) | 10 | 6 | · | · | lead colour, body size, about, lines (no weight), parts, states (none) |
| 582 | Zhihu (`zhihu`) | 10 | 6 | 1 | · | about, a named face, lines (no face), alternatives, spacing, states (in words only), logo files |
| 583 | ECPay (`ecpay`) | 7 | 2 | · | · | mark, body size, about, a named face, lines (no face), alternatives, parts, states (in words only), logo files |
| 584 | Japan Post Bank (`japanpostbank`) | 10 | 4 | 3 | · | body size, about, a named face, lines (no face), alternatives, spacing, states (in words only), logo files |
| 585 | Modetour (`modetour`) | 10 | 6 | · | · | mark, about, lines (sizes do not name their face), alternatives, spacing, parts, states (in words only), logo files |
| 586 | NEC (`nec`) | 9 | 6 | 1 | · | mark, about, spacing, states (in words only), logo files |
| 587 | Rakuten Bank (`rakutenbank`) | 10 | 1 | 4 | · | about, spacing, states (in words only), logo files |
| 588 | Taipei Metro (`metrotaipei`) | 10 | 3 | 1 | · | body size, about, a named face, lines (no face), alternatives, spacing, states (in words only), logo files |
| 589 | Withings (`withings`) | 10 | 2 | 1 | · | mark, body size, about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 590 | 1111 Job Bank (`1111`) | 10 | 5 | 1 | · | mark, lead colour, body size, about, spacing, logo files |
| 591 | Avanza (`avanza`) | 10 | 2 | 2 | · | about, lines (sizes do not name their face), alternatives, spacing, logo files |
| 592 | China Times (中時新聞網) (`chinatimes`) | 10 | 6 | 4 | · | mark, body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 593 | Digital X (`digitalx`) | 10 | 2 | 1 | · | body size, about, logo files |
| 594 | eMAG (`emag`) | 10 | 3 | · | · | body size, about, spacing, parts, states (in words only), logo files |
| 595 | Kaonavi (`kaonavi`) | 10 | 3 | 4 | · | body size, about, lines (sizes do not name their face), logo files |
| 596 | Korea Expressway Corporation (`koexpressway`) | 10 | 6 | 2 | · | mark, lead colour, body size, about, lines (no stand-in), alternatives, spacing, states (in words only), logo files |
| 597 | SBI Securities (`sbisec`) | 9 | 3 | 3 | · | body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 598 | Shueisha (`shueisha`) | 9 | 3 | 2 | · | mark, about, spacing, states (in words only), logo files |
| 599 | Subaru (`subaru`) | 10 | 4 | 1 | · | about, a named face, lines (no face), alternatives, logo files |
| 600 | Taiwan Railway (`railway`) | 10 | 3 | 2 | · | mark, body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 601 | Tigerair Taiwan (`tigerair`) | 7 | 2 | 1 | · | mark, body size, about, spacing, states (in words only), logo files |
| 602 | Toyo Keizai Online (`toyokeizai`) | 8 | 4 | 3 | · | mark, body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 603 | U-NEXT (`unext`) | 7 | 2 | 2 | · | mark, lead colour, body size, about, a named face, lines (no face), alternatives, logo files |
| 604 | Yuanta Securities (`yuanta`) | 10 | 3 | 1 | · | mark, body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 605 | Sainsbury's (`sainsburys`) | 10 | 3 | 1 | · | mark, about, lines (no weight), alternatives, spacing, states (in words only), logo files |
| 606 | 1111 Job Bank (`1111-jobbank`) | 10 | 3 | 1 | · | mark, about, logo files |
| 607 | ANDPAD (`andpad`) | 7 | 2 | 3 | · | mark, body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 608 | CommonWealth Magazine (`cw`) | 9 | 3 | 1 | · | mark, body size, about, lines (sizes do not name their face), alternatives, spacing, states (in words only), logo files |
| 609 | Far EasTone (`fetnet`) | 6 | 3 | 2 | · | body size, about, a named face, lines (no face), alternatives, logo files |
| 610 | HK01 (`hk01`) | 4 | 2 | · | · | mark, body size, about, a named face, lines (no face), alternatives, parts, states (in words only), logo files |
| 611 | Kakuyomu (`kakuyomu`) | 10 | 3 | 2 | · | about, a named face, lines (no face), alternatives, states (in words only), logo files |
| 612 | Nan Shan Life (`nanshanlife`) | 10 | 2 | 3 | · | mark, body size, about, lines (sizes do not name their face), alternatives, logo files |
| 613 | PARKnSHOP (`parknshop`) | 10 | 2 | 3 | · | mark, body size, about, spacing, logo files |
| 614 | Rakus (`rakus`) | 10 | 6 | 2 | · | mark, about, lines (sizes do not name their face), spacing, states (in words only), logo files |
| 615 | Shosetsuka ni Narou (小説家になろう) (`syosetu`) | 10 | 3 | 2 | · | mark, lead colour, body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 616 | trivago (`trivago`) | 10 | 1 | 2 | · | body size, about, a named face, lines (no face), alternatives, spacing, logo files |
| 617 | TVer (`tver`) | 10 | 4 | 1 | · | mark, lead colour, body size, about, a named face, lines (no face), alternatives, spacing, states (in words only), logo files |
| 618 | Demae-can (`demaecan`) | 10 | 2 | 2 | · | body size, about, logo files |
| 619 | Munpia (`munpia`) | 10 | 4 | 2 | · | body size, about, spacing, logo files |
| 620 | Raksul (`raksul`) | 10 | 1 | 2 | · | mark, about, spacing, logo files |
| 621 | SBB (`sbb`) | 10 | 3 | · | · | body size, about, lines (no stand-in), alternatives, spacing, parts, states (in words only), logo files |
