# End-to-end proof, 2026-12-28

What was run on this machine against a production build of this branch (`next build`, then `next start -p 3571`), with every command, what came back, and what was not tested. An agent counts as working only when it was run: here that is the official MCP client, Claude Code, and plain curl.

| Way in | Run? | Result |
|---|---|---|
| Official MCP client (`@modelcontextprotocol/sdk` 1.32.2) | yes | 12 of 12 tools answered on their contract, the picture included |
| Claude Code 2.1.358, headless, Sonnet 5.6, through MCP | yes, 2 runs | made a sign-up screen; looked at a real screen's picture |
| Claude Code with no MCP, only curl and `/agents.md` | yes, 1 run | found, read a brief, made a slide |
| Plain curl | yes | below |
| Codex CLI 0.177.3, by hand on 2026-12-29, against the live site | yes, 1 run | chose `search_references`, then `get_design_brief` in Korean, by itself; gave Karrot's colours and said which button height the file does not have; made nothing up |
| Claude on the web, by hand on 2026-12-29, against the live site | **connected only** | the “Add to Claude” link fills in the name and the address; then Continue, Review and add, Connect. It called `search_references` and stopped at the permission question, so no answer has come back yet |
| Muse on the web, by hand on 2026-12-29, against the live site | yes, 3 requests | our first message made it write its own connector and keep it (13 tools seen); a later chat used it without being told the address and made a Karrot screen; it gave the four right logo files for Karrot and Toss. Every value it named is the server's. It asks for permission at every call unless the site is always allowed, and broke Korean lines inside words |
| ChatGPT, by hand on 2026-12-29, against the live site | **connected only** | Plugins, add, own MCP server; name, server URL, no sign-in; tick the notice, create; then one more button, “oh-my-design 연결”. The buttons were seen in Korean. dots, which lives in ChatGPT, answered through the plugin (next row); a plain ChatGPT chat was not asked |
| dots (in ChatGPT, Pro account), by hand on 2026-12-29, against the live site | yes, 2 requests | used the plugin at once, without being told where it is, and asked for no permission; made a Karrot screen as a private site with the server's colours, corner and text size, and a poster in its colours |
| Grok Build 1.0.13 (formerly Cursor), its terminal version, by hand on 2026-12-30, against the live site | **connected only** | `grok mcp add --scope project --transport http oh-my-design https://oh-my-design.kr/api/mcp` in an empty folder, then `grok --trust mcp doctor oh-my-design`: handshake OK, 13 tools discovered. No question was asked: this machine is not signed in. The install link for the desktop app was not pressed |
| Pickle, Grok and Grok Bot, Claude Duet, Gemini | **no** | needs an account; the hand tests in the integration research are still the only check |
| The deployed site (Vercel, its CDN, the rate limit with Redis) | **no** | nothing here has been deployed |

## 1. Official MCP client

```sh
cd web && npm run build && npx next start -p 3571
node scripts/e2e-agent-doors.mjs http://localhost:3571
```

```text
ok   initialize               {"name":"oh-my-design","version":"2.2.0"}, instructions 495 characters
ok   tools/list               12 tools, all titled, read-only, not destructive; 77152 characters
ok   search_references        {"query":"차분한 핀테크"} -> structured 3711, text 3711
ok   get_design_brief         {"id":"karrot","for":"web","lang":"ko"} -> structured 2061, text 511
ok   get_reference            {"id":"karrot"} -> structured 2958, text 2958
ok   get_design_md            {"id":"karrot","sections":["Colors"]} -> structured 1835, text 1835
ok   get_tokens               {"id":"toss"} -> structured 42620, text 3813
ok   get_component_states     {"id":"karrot"} -> structured 48055, text 10940
ok   compare_references       {"ids":["toss","karrot"],"aspects":["radius"]} -> structured 5276, text 5276
ok   get_logo                 {"id":"karrot"} -> structured 1381, text 1381
ok   list_screen_types        {} -> structured 8983, text 8983
ok   search_screens           {"type":"sign-in","limit":3} -> structured 6014, text 6014
ok   get_service_screens      {"id":"karrot"} -> structured 18853, text 10872
ok   get_screen_context       {"id":"karrot","key":"home","image":"mobile"} -> structured 65870, text 15502, image/jpeg 61944 base64 characters
ok   coverage                 every listed tool was called
ok   GET /agents.md           200 text/markdown; charset=utf-8, 2103 characters
ok   GET /find.md?q=%EB%8B%B9%EA%B7%BC 200 text/markdown; charset=utf-8, 294 characters
ok   GET /karrot/brief.md     200 text/markdown; charset=utf-8, 628 characters
ok   GET /karrot/brief.md?lang=ko 200 text/markdown; charset=utf-8, 492 characters
ok   GET /karrot/design.md    200 text/markdown; charset=utf-8, 46179 characters
ok   GET /skills/oh-my-design/SKILL.md 200 text/markdown; charset=utf-8, 3435 characters
```

The client checks each result against the tool's output schema. The picture was decoded and looked at: it is the Karrot home still (520 x 1126 JPEG).

## 2. Claude Code through MCP

Run in an empty folder, so this repository's instructions, hooks and other servers were not loaded. `mcp.json` holds only `{"mcpServers":{"oh-my-design":{"type":"http","url":"http://localhost:3571/api/mcp"}}}`.

### Run 1: a sign-up screen in Karrot's look

```sh
claude -p "당근 느낌의 회원가입 화면을 한 장 만들어 줘. 한국어로, 휴대폰 폭(390px)에 맞춘 HTML 파일 하나로 만들어서 signup.html로 저장해 줘. oh-my-design의 값을 쓰고, 거기 없는 값은 지어내지 말고 뭐가 없었는지 알려 줘." --model sonnet --mcp-config mcp.json --strict-mcp-config --setting-sources project --tools Write --allowedTools mcp__oh-my-design Write --output-format stream-json --verbose --max-turns 25
```

The page it made: [e2e/karrot-signup.html](e2e/karrot-signup.html). Checked afterwards: all 7 colours in it are in the frontmatter of Karrot's file, there is no other colour, and it opens at 390px without overlap. It named what the file does not have and marked borrowed and own values in the CSS.

It chose the product orange `#ff6f0f` over the brief's main button (`#ff6600`, measured on the marketing site) and said why. This run used the brief before its last wording change (it now says that `#ff6f0f` is the fill of box-button).

- init: `model claude-sonnet-5-6; tools 13; MCP ["oh-my-design: connected"]`
- call: `mcp__oh-my-design__search_references {"query":"당근 daangn karrot","limit":5}`
- result: `text, 732 characters: {"catalog":{"version":"2.0.6","reference_ast":"fd9b048a740f","generated":"2026-11-22"},"notice":"Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the co`
- call: `mcp__oh-my-design__get_design_brief {"id":"karrot","for":"web","lang":"ko"}`
- result: `text, 2058 characters: {"catalog":{"version":"2.0.6","reference_ast":"fd9b048a740f","generated":"2026-11-22"},"notice":"Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the co`
- call: `mcp__oh-my-design__get_tokens {"id":"karrot"}`
- result: `text, 19273 characters: {"catalog":{"version":"2.0.6","reference_ast":"fd9b048a740f","generated":"2026-11-22"},"notice":"Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the co`
- call: `mcp__oh-my-design__get_component_states {"id":"karrot"}`
- result: `text, 48055 characters: {"catalog":{"version":"2.0.6","reference_ast":"fd9b048a740f","generated":"2026-11-22"},"notice":"Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the co`
- call: `mcp__oh-my-design__get_design_md {"id":"karrot","sections":["Layout","Components","Do's and Don'ts","Voice & Tone","CJK Typesetting"]}`
- result: `text, 15002 characters: {"catalog":{"version":"2.0.6","reference_ast":"fd9b048a740f","generated":"2026-11-22"},"notice":"Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the co`
- call: `mcp__oh-my-design__get_service_screens {"id":"karrot"}`
- result: `text, 18853 characters: {"catalog":{"version":"2.0.6","reference_ast":"fd9b048a740f","generated":"2026-11-22"},"notice":"Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the co`
- call: `mcp__oh-my-design__get_logo {"id":"karrot"}`
- result: `text, 1381 characters: {"catalog":{"version":"2.0.6","reference_ast":"fd9b048a740f","generated":"2026-11-22"},"notice":"Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the co`
- call: `Write signup.html (5387 characters)`
- result: `text, 169 characters: File created successfully at: signup.html (file state is current in your context — no need to Read it back)`
**Claude's answer**

> `signup.html`을 저장했어요. 휴대폰 번호, 닉네임, 약관 동의, "인증문자 받기" 버튼으로 된 한 장이에요. 브라우저로 열어 보지는 않아서 실제 모습은 확인이 필요해요.
>
> **oh-my-design에서 가져온 값**
> - **색:** 주 색 `#ff6f0f`, 누름·호버 `#ff9e66`, 글자 `#212124`, 보조 글자 `#868b94`, 선 `#eaebee`, 오류 `#fa2314`
> - **글자:** 기기 기본 글꼴, 제목 24px/700/135%, 본문 16px/150%, 작은 글 14px, 본문 자간 -0.02em
> - **간격:** 4·8·12·16·64px, 좌우 여백 16px
> - **말투:** `-어요`체, 탓하지 않는 오류 문구 (문구 자체는 제가 썼어요)
>
> **자료에 없던 것**
>
> | 없던 것 | 화면에서 처리한 방법 |
> |---|---|
> | 회원가입·로그인 화면 | 구성과 입력 항목은 제가 정했어요 |
> | 입력창의 모든 값 (기본·호버·누름·포커스) | 선 색 `#eaebee`, 모서리 8px, 여백 12/16px을 빌려 썼고, 선 두께 1px은 임의예요. 포커스는 브라우저 기본이에요 |
> | 주 버튼(Box Button)의 높이·모서리·여백·글자 | 모서리 8px, 여백 12/16px, 16px/700을 빌려 썼어요. 높이는 따로 지정하지 않았어요 |
> | 버튼 키보드 포커스 | 브라우저 기본 |
> | 체크박스 값 | 브라우저 기본 모양에 주 색만 입혔어요 |
> | 비활성 색 (`gray-200`, `gray-500`이라는 이름만 있음) | 비활성 버튼을 쓰지 않고, 누른 뒤에 오류를 알려 줘요 |
> | 그림자, 모션, 한글 조판 규칙 | 그림자와 모션은 넣지 않았고, 줄바꿈(`keep-all`)은 임의로 정했어요 |
>
> 그 밖에 제목 아래 32px 간격과 체크박스 위치 2px도 임의예요. 빌린 값과 임의 값은 CSS에 `[빌림]`, `[임의]`로 주로 표시해 뒀어요.
>
> **알아 두실 점**
> - **오류 색이 자료 안에서 서로 달라요.** 토큰은 `#fa2314`, 상태 설명은 `#fa342c`예요. 토큰 값을 썼고, 오류 선 2px과 안내 글 13px은 상태 설명을 따랐어요.
> - **주황이 두 가지예요.** 마케팅 웹은 `#ff6600`, 제품용은 `#ff6f0f`예요. 가입 화면은 제품 화면이라 뒤쪽을 썼어요. 웹에서 잰 값은 영어판 karrotmarket.com 기준이고, 한국 daangn.com을 잰 것은 아니에요.
> - **대비가 낮아요.** 주황 버튼의 흰 글자는 약 2.8:1, 회색 보조 글자는 약 3.4:1로, 일반 크기 글자의 접근성 기준 4.5:1에 못 미쳐요. 실제 서비스에 쓰려면 조정하는 게 좋아요.
> - **로고는 넣지 않았어요.** 당근의 자산이고 공개 라이선스가 확인되지 않았어요.
> - **아직 예시 화면이에요.** 문자는 보내지 않고, 약관 문서 링크도 없어요.
- end: `success, 9 turns, 40 s, denied: 0`

### Run 2: looking at a screen

```sh
claude -p "oh-my-design에서 당근 홈 화면의 휴대폰 그림을 직접 보고, 첫 화면에 위에서부터 무엇이 놓여 있는지 다섯 줄로 알려 줘. 그림을 실제로 봤는지, 주소만 받았는지도 말해 줘." --model sonnet --mcp-config mcp.json --strict-mcp-config --setting-sources project --tools "" --allowedTools mcp__oh-my-design --output-format stream-json --verbose --max-turns 12
```

The answer matches the picture.

- init: `model claude-sonnet-5-6; tools 12; MCP ["oh-my-design: connected"]`
- call: `mcp__oh-my-design__search_screens {"query":"당근","device":"mobile"}`
- result: `text, 16336 characters: {"catalog":{"version":"2.0.6","reference_ast":"fd9b048a740f","generated":"2026-11-22"},"notice":"Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the companies named.","absent":[],"screens":{"published":true,"generated":"2026-11-23","services":12,"scre`
- call: `mcp__oh-my-design__get_screen_context {"id":"karrot","key":"home","image":"mobile","include":["components"]}`
- result: `image image/jpeg 61944 + text, 212 characters: [Image: source: <path>] + text, 53523 characters: {"catalog":{"version":"2.0.6","reference_ast":"fd9b048a740f","generated":"2026-11-22"},"notice":"Descriptions of public product surfaces for design reference. Not affiliated with or endorsed by the companies named.","absent":["outline"],"screens":{"published":true,"generated":"2026-11-23","services"`
**Claude's answer**

> **그림을 실제로 봤습니다.** 주소만 받은 게 아니라, oh-my-design이 당근 홈의 모바일 캡처 이미지(폭 390)를 함께 보내 줘서 눈으로 확인했습니다.
>
> 1. 왼쪽에 당근 로고, 오른쪽에 주황색 **"앱 다운로드"** 버튼
> 2. **"검색어를 입력하세요"**라고 적힌 둥근 검색창 (오른쪽에 돋보기)
> 3. **중고거래 · 동네업체 · 중고차** 바로가기 알약 버튼과 **"···"** 더보기 버튼
> 4. **"지금 뜨는 그래픽카드"** 인기 검색어 한 줄 (오른쪽에 펼침 화살표)
> 5. 🔥 **"지금 뜨는 동네 이야기"** 제목과 1~5위 글 목록 카드 (5위는 화면 아래에서 잘림)
>
> 2026-11-22에 로그아웃 상태로 찍은 정지 화면이라 지금의 홈과는 다를 수 있습니다. 닉네임과 업로드 사진은 가려져 있어, 1·3·5위 글 옆의 회색 네모는 사진 자리입니다. 화면의 권리는 당근에 있습니다.
- end: `success, 3 turns, 8 s, denied: 0`

## 3. No MCP: only addresses

```sh
claude -p "http://localhost:3571/agents.md 를 읽고, 거기 적힌 방법만으로 '차분한 파란 핀테크' 느낌의 발표 표지 한 장(16:9)을 HTML로 만들어 줘. 파일은 저장하지 말고 답에 코드로 적어 줘. 주소를 열 때는 curl만 쓰고, 안내에 나오는 https://oh-my-design.kr 은 전부 http://localhost:3571 로 바꿔서 열어. 쓴 값과 없던 값을 알려 줘." --model sonnet --mcp-config mcp.json --strict-mcp-config --setting-sources project --tools Bash --allowedTools 'Bash(curl:*)' --output-format stream-json --verbose --max-turns 15
```

(`mcp.json` is empty here.) It was told to read our host as the local one, because the pages print `https://oh-my-design.kr`, where the new addresses do not exist yet. All 7 colours it used are in Toss's file.

- init: `model claude-sonnet-5-6; tools 1; MCP []`
- call: `Bash {"command":"curl -sS -i http://localhost:3571/agents.md","description":"Fetch the agents.md guide from local server"}`
- result: `text, 2442 characters: HTTP/1.1 200 OK vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch x-nextjs-cache: HIT cache-control: s-maxage=31536000 content-type: text/markdown; charset=utf-8 x-robots-tag: noindex Date: Mon, 28 Dec 2026 09:42:07 GMT Connection: keep-alive Keep-Alive: t`
- call: `Bash {"command":"curl -sS \"http://localhost:3571/find.md?q=calm+blue+fintech\"","description":"Search references for calm blue fintech"}`
- result: `text, 1440 characters: # 8 design references Verified ones first, then the closest match. Open a brief, and use only the values it lists. ## Toss (토스) fintech, KR, verified 2026-07-11 - Brief (start here): https://oh-my-design.kr/toss/brief.md - Full file: https://oh-my-design.kr/toss/design.md ## 3o3 (삼쩜삼) fintech, KR`
- call: `Bash {"command":"curl -sS \"http://localhost:3571/toss/brief.md?lang=ko\"","description":"Read the Toss brief with Korean labels"}`
- result: `text, 538 characters: # 토스 디자인 요약 페이지: https://oh-my-design.kr/ko/design-systems/toss 전문: https://oh-my-design.kr/toss/design.md oh-my-design이 공개 화면에서 2026-07-11에 확인한 값이에요. 회사가 만들거나 승인한 자료가 아니에요. - 바탕: #ffffff (canvas) - 글자: #191f28 (foreground) - 대표 버튼(tds-button): 배경 #3182f6, 글자 #ffffff, 높이 56px, 모서리 16px, 17px 굵기 600`
- call: `Bash {"command":"curl -sS \"http://localhost:3571/toss/design.md\"","description":"Read the full Toss design file"}`
- result: `text, 28482 characters: --- name: Toss description: Toss product (TDS Mobile) and toss.im marketing surfaces, kept separate. Values are limited to current computed styles and current official TDS documentation; unresolved values are omitted. colors: primary: '#3182f6' primary-hover: '#2272eb' canvas: '#ffffff' fore`
**Claude's answer**

> 토스(fintech, 2026-07-11 확인)를 기준으로 만든 표지예요. `calm blue fintech` 검색 결과 8곳 중 첫 번째였고, 토스를 고른 건 제 선택이에요. 문구는 모두 예시이고, 토스 이름과 로고는 넣지 않았어요.
>
> ```html
> <!doctype html>
> <html lang="ko">
> <head>
> <meta charset="utf-8">
> <meta name="viewport" content="width=device-width, initial-scale=1">
> <title>발표 표지</title>
> <style>
>   * { margin: 0; padding: 0; box-sizing: border-box; }
>   body {
>     font-family: "Toss Product Sans", "IBM Plex Sans", "Pretendard Variable",
>                  "Noto Sans", "Noto Sans KR", sans-serif;
>     color: #191f28;
>   }
>   .slide {
>     width: 640px; height: 360px;
>     zoom: 2;                      /* 화면에는 1280×720 */
>     padding: 32px;
>     background: #ffffff;
>     display: flex; flex-direction: column; justify-content: space-between;
>     word-break: keep-all;
>   }
>   .label {
>     align-self: flex-start;
>     padding: 4px 8px;
>     border-radius: 6px;
>     background: #e8f3ff; color: #1b64da;
>     font-size: 14px; font-weight: 600; line-height: 21px;
>   }
>   h1 { font-size: 36px; font-weight: 700; line-height: 54px; }
>   h1 span { color: #3182f6; }
>   .sub {
>     margin-top: 16px;
>     font-size: 20px; font-weight: 400; line-height: 29px;
>     color: #4e5968;
>   }
>   footer {
>     display: flex; justify-content: space-between;
>     padding-top: 16px;
>     border-top: 1px solid #e5e8eb;
>     font-size: 14px; line-height: 21px;
>     color: #4e5968;
>   }
> </style>
> </head>
> <body>
>   <section class="slide">
>     <div class="label">2027 사업 계획</div>
>     <div>
>       <h1>돈 관리를<br><span>더 차분하게</span></h1>
>       <p class="sub">한눈에 이해되는 금융 경험 만들기</p>
>     </div>
>     <footer>
>       <span>발표자 이름 · 소속 팀</span>
>       <span>2027. 01</span>
>     </footer>
>   </section>
> </body>
> </html>
> ```
>
> ## 쓴 값 (토스 `design.md`)
>
> | 쓴 곳 | 값 |
> |---|---|
> | 바탕 | `#ffffff` |
> | 제목 | `#191f28`, 36px / 700 / 54px (h1) |
> | 제목 강조 | `#3182f6` |
> | 부제 | `#4e5968`, 20px / 29px (t4) |
> | 라벨 | `#e8f3ff` 바탕, `#1b64da` 글자, 14px / 21px, 모서리 6px |
> | 하단 | `#4e5968`, 14px / 21px |
> | 구분선 색 | `#e5e8eb` |
> | 여백 | 4 · 8 · 16 · 32px |
> | 글꼴 순서 | Toss Product Sans → IBM Plex Sans → Pretendard Variable → Noto Sans / Noto Sans KR |
>
> ## 없던 값 (제가 정한 것)
>
> - **슬라이드 규격:** 16:9 발표 표지 규칙이 없어요. 640×360으로 짜고 2배 확대해서, 화면에서는 위 px 값이 두 배로 보여요.
> - **배치:** 위·가운데·아래 3단 구성, 왼쪽 정렬, 제목 두 줄, 문구 전부.
> - **용도를 바꿔 쓴 값:**
>   - 라벨의 파란색 조합은 원래 `toss.im` 마케팅 버튼용이에요.
>   - 6px 모서리와 여백 값은 TDS 문서 페이지에서 잰 값이고, 슬라이드용이 아니에요.
> - **굵기:** t4에는 굵기가 없어 부제는 400으로 했어요. 라벨의 600도 제 선택이에요.
> - **기타:** 구분선 두께 1px, `word-break: keep-all`.
> - **쓰지 않은 것:** 그림자와 모션은 확인된 값이 없어서 넣지 않았어요.
>
> ## 알아 둘 점
>
> - **글꼴:** Toss Product Sans는 설치할 수 없어요. IBM Plex Sans와 Pretendard Variable은 대체 글꼴이고 브랜드 글꼴이 아니에요. 코드에 웹폰트 링크를 넣지 않아서, 설치돼 있지 않으면 다음 글꼴이나 시스템 글꼴로 보여요.
> - **문서 안의 불일치:** 같은 `design.md`가 한 곳에서는 대체 글꼴을 측정해서 골랐다고 하고, "Known Gaps"에서는 측정한 대체 글꼴이 없다고 해요.
> - **확인하지 못한 것:** 파일을 저장하지 않았고, 브라우저에서 렌더링해 보지도 않았어요.
>
> 주소는 `curl`로 `localhost:3571`의 `agents.md`, 검색, 토스 요약본, 전문만 열었어요.
- end: `success, 5 turns, 30 s, denied: 0`

### The same by hand

```sh
curl -s 'http://localhost:3571/find.md?q=calm+blue+fintech'     # 200 text/markdown, 8 references with brief links
curl -s -G --data-urlencode 'q=당근' http://localhost:3571/find.md  # 200, one result, brief link with ?lang=ko
curl -s 'http://localhost:3571/toss/brief.md?lang=ko'            # 200 text/markdown, Content-Language: ko
curl -s http://localhost:3571/toss-bank/brief.md                 # 404
curl -s http://localhost:3571/tokyo/brief.md                     # 308 to /tokyo-metropolitan/brief.md
curl -s http://localhost:3571/skills/oh-my-design/SKILL.md       # 200 text/markdown, noindex
curl -s http://localhost:3571/api/mcp -H "Content-Type: application/json" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_design_brief","arguments":{"id":"toss"}}}'
                                                                 # 200 application/json with curl's own Accept: */*, which got 406 before
```

With `Accept: application/json` the same address answers JSON, with `Accept: text/event-stream` one event.

## 4. Logos, 2026-12-29

Run on `feat/logo-mcp` against `next dev -p 3581`, not a build. `tools/list` is 8,486 characters with 13 tools; the official client's script passed again, with `search_logos` in it (2,523 characters for three names).

### One wider get_logo, or a second tool?

The same three requests went to both designs through Claude Code with Haiku 5.5, one run each in an empty folder: `get_logo` for one id plus `search_logos` for the rest, and a stand-in that folded both into one `get_logo` with `id`, `names` and the filters.

| Request | Two tools | One wide tool |
|---|---|---|
| "당근이랑 토스 로고 줘" | `search_logos {"names":["당근","토스"]}`, right the first time | the same through `get_logo` |
| "logos of eight Korean finance services for a slide" | `names` with eight companies, right; later `"country":["Korea"]` was refused, then `KR` worked | `KR` and `fintech`, right; later `{"id":"kb-kookmin","kind":"app_icon","format":"png"}` was refused |
| "Get me the Oracle logo" | `names`, "not found", said so | the same after one more try |

Two tools, because the wide one's refusal comes from the design: an id has one fixed answer (which must not change) and a list needs another, so an id beside a filter has no good answer, and nothing in the schema says so. The other refusal was only a spelling, and country names in English, Korean and Japanese are understood now. Three requests, one run each: enough to show a difference, not to measure one.

### The three requests, on the tools as they are

One session of Claude Code 2.1.358 with Sonnet 5.6, flags as in section 2 with `--tools ""`.

| Asked | Called | Came back | Said |
|---|---|---|---|
| 당근이랑 토스 로고 줘 | `search_logos {"names":["당근","토스"]}` | 2 companies, 4 SVGs, 2,460 characters | the four addresses, where each came from, that no open licence was found, not to recolour |
| logos of eight Korean finance services for a slide | `search_logos {"country":["KR"],"category":["fintech"],"limit":20}` | 20 of 25 companies, 11,476 characters | the seven with a drawn logo and KB Kookmin Bank's icon, marked "site icon, not the full logo"; that KakaoPay's file is made for a dark ground; the two public-domain drawings |
| 오라클 로고도 있어? | `search_logos` with "오라클", then with "Oracle" | `not_found` twice, about 810 characters each | that the catalog has none, after trying both names; drew nothing |

10 seconds or less each. After this session two things were tightened: each company in an answer now carries the names that led to it (`asked`), and a product, a parent group or an everyday word ("ChatGPT", "신한", "red") is offered as similar instead of being taken for the company. The three requests' own calls were sent again by hand and answer the same but for `asked`. In the last answer it also gave Oracle's trademark page from memory and said it had not opened it.

Not proven: any other agent, and the deployed site. A name is found only in the languages the registry or the search aliases record: of the companies held, 12 Japanese ones have no Japanese name recorded, 33 Taiwanese ones no Chinese name, and 107 from other countries no Korean one. Those answer "not found" in that language and are found by their English name.

## What this showed, and what is left

- **Claude Code gives the model structuredContent, not the text part.** In run 1 the 48 KB of Karrot's component states arrived whole. The short text helps clients that read text; for Claude Code the smaller answers are `get_design_brief` and `groups`. Since then the source of each value is left out of component and screen answers unless `evidence: true` asks for it: Karrot's component states are 12 KB instead of 48, a screen with its values 20 KB instead of 66.
- **The tool list was large:** 77,275 characters, nearly all of it output schemas (69,244 with the ten tools before). It is 7,429 now: `outputSchema` only says "an object", and the server and its tests hold every answer to the full contract instead (`web/src/lib/mcp/tool-list.ts`). The runs above are from before that.
- **`/find.md` on Vercel:** the build's trace file lists all 621 references for that function, but only a deployment proves it.
- **The rate limit was not exercised:** there is no Redis on this machine, so it let everything through. Its tests use a stand-in.
- **Toss's file disagrees with itself:** its Typography section says the substitutes were chosen by measurement on 2026-10-20 and its last section says none was measured. The run noticed. The file was not touched.
- **The brief's main button is chosen by rule, not by eye.** Since the independent review (after the runs above) a brief says "main button" only where the file itself does: 259 of 621 have one, and three of those have two, one per surface. Every one of them was read, with the file's words for it, in [main-buttons.md](main-buttons.md). Three are the file's primary button but were seen only in a side place: Ocado's in the chat launcher, NHS's in the cookie banner, Zalando's in the newsletter sign-up.
- **The transcripts above are shortened** (each result cut at 200 to 300 characters, local paths removed).
- **Nothing here says an agent that was not run is supported.**
