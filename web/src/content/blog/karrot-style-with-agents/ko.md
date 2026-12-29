---
title: "“당근 느낌으로 만들어 줘”, Muse와 ChatGPT에 부탁해 봤습니다"
description: "AI 에이전트 둘에 oh-my-design을 연결하고 중고 자전거 판매 화면과 벼룩시장 포스터를 부탁했습니다. 받은 값을 어디까지 따랐는지, 무엇을 알아서 채웠는지, 직접 해 보려면 어떻게 하는지 적었습니다."
date: 2026-12-30
tags: [data, agents, korea]
---

색 코드나 글자 크기는 적지 않고, oh-my-design에서 당근의 디자인을 찾아 만들어 달라고 했습니다. 판매 화면에 썼다고 답한 값은 둘 다 받은 값과 같았습니다. 포스터의 주황은 비슷했지만 똑같지는 않았습니다.

<img src="/blog-assets/karrot-style-with-agents/posters.webp" alt="동네 벼룩시장 포스터 두 장. 둘 다 흰 바탕에 주황 줄무늬 천막과 물건을 나누는 사람들이 있다. 왼쪽은 제목이 두 줄이고 짙은 색, 오른쪽은 한 줄이고 뒷부분이 주황색이다." width="1440" height="1000">

그림: 같은 글을 보내 받은 포스터입니다. 왼쪽이 Muse, 오른쪽이 ChatGPT의 dots입니다. 당근이 만들거나 확인한 그림이 아닙니다.

2026년 12월 29일에 Meta의 Muse와 ChatGPT의 dots로 한 번씩만 해 본 결과입니다. 두 에이전트에는 먼저 oh-my-design을 연결했습니다. 실제 서비스의 색, 글꼴, 버튼 크기를 모아 둔 곳이라, 한 번 연결해 두면 에이전트가 그 값을 찾아 읽습니다.

## 보낸 글은 이것뿐입니다

판매 화면을 부탁한 글입니다.

```text
당근 느낌으로 중고 자전거를 파는 화면을 만들어 줘. oh-my-design에서 값을 가져와서 써 줘.
```

포스터를 부탁한 글입니다.

```text
oh-my-design에서 당근의 색과 분위기를 가져와서, 동네 벼룩시장을 알리는 세로 포스터를 이미지로 한 장 그려 줘. 글자는 “이번 주말, 동네 벼룩시장” 한 줄만 넣고 로고는 넣지 마.
```

두 글 모두 oh-my-design이라는 이름을 넣었습니다. 이름을 빼도 찾아 쓰는지는 확인하지 않았으니 함께 적어 주세요.

| | Muse | ChatGPT의 dots |
|---|---|---|
| 판매 화면 | 2분 안 | 약 4분 |
| 포스터 | 3분 40초 안 | 3분 50초 안 |
| 허용을 누른 횟수 | 화면 10번, 포스터 7번 | 없음 |

## 판매 화면에는 받은 값을 썼다고 답했습니다

Muse가 썼다고 밝힌 당근 값 열 가지는 모두 oh-my-design이 준 값과 같았습니다. dots는 주황 `#ff6f0f`, 글자 `#212124`, 모서리 8px, 본문 16px을 썼다고 답했고 이것도 모두 같았습니다. 다만 dots의 화면은 로그인 동의를 거쳐야 열리는 비공개 페이지라 답만 확인했습니다. 직접 본 화면은 Muse의 것 하나입니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/karrot-style-with-agents/muse-screen-narrow.webp" width="720" height="1249">
<img src="/blog-assets/karrot-style-with-agents/muse-screen.webp" alt="Muse가 만든 중고 자전거 판매 화면. 주황색 자전거 그림 아래에 작은 이모지 세 개와 초록색 매너온도 42.5°C가 있고, 본문에서 ‘부드럽습니다’와 ‘드릴게요’가 단어 중간에 끊겨 있다." width="1440" height="1000">
</picture>

그림: Muse가 만든 판매 화면입니다. 초록색 매너온도와 단어 중간에서 끊긴 문장은 고쳐야 할 곳입니다.

실제로 쓰려면 세 곳을 손봐야 합니다.

- “부드럽습니다”가 “부드”와 “럽습니다”로 나뉘어 두 줄에 걸쳤습니다. 브라우저는 따로 정해 주지 않으면 한글을 단어 중간에서도 끊습니다.
- 매너온도의 초록색은 받은 값에 없는 색입니다. Muse가 골랐습니다.
- 판매자 이름과 소개 글은 지어낸 것이고, 작은 사진 자리에는 이모지가 들어갔습니다.

시험한 뒤로는 한국 서비스의 값에 한글을 단어 중간에서 끊지 말라는 규칙(`word-break: keep-all`)도 함께 넣어 건넵니다.

## 포스터의 주황은 비슷한 색이었습니다

그림에서 천막과 제목의 주황을 재 봤습니다. 붓 자국과 그늘이 섞여 있어 자리마다 가운데 값을 하나씩 뽑았고, 세 곳 모두 받은 값과 조금씩 달랐습니다.

<img src="/blog-assets/karrot-style-with-agents/oranges.svg" alt="주황 네 가지를 나란히 놓은 띠. 맨 왼쪽이 가장 선명하고 오른쪽으로 갈수록 차분하다." width="720" height="132">

그림: 왼쪽부터 아래 표의 순서입니다.

| 잰 곳 | 주황 |
|---|---|
| oh-my-design이 준 값 | `#ff6f0f` |
| Muse 포스터의 천막 | `#f9791f` |
| dots 포스터의 천막 | `#ec7634` |
| dots 포스터의 제목 | `#e1682c` |

색이 정확해야 하는 인쇄물이라면 그림을 받은 뒤 주황을 다시 맞춰야 합니다. 나무의 초록과 나무 기둥의 갈색은 에이전트가 고른 색입니다.

글자는 둘 다 틀리지 않았고, 넣지 말라고 한 로고도 없습니다. “한 줄만” 넣어 달라는 말은 dots만 글자 그대로 따랐습니다. Muse는 두 줄로 나눴습니다.

## 자료가 옛날 값이면 결과도 옛날 색입니다

당근의 디자인 시스템 [SEED](https://seed-design.io)에서 밝은 화면의 기본 버튼은 `#ff6600`입니다. `#ff6f0f`는 이전 판의 색입니다. 시험한 날 oh-my-design은 제품 버튼 색으로 이전 값을 건넸고, dots가 화면에 썼다고 답한 색도 그 값이었습니다. 지금은 [당근 페이지](https://oh-my-design.kr/ko/design-systems/karrot)를 새 값으로 고쳤습니다.

에이전트가 말을 잘 들을수록 자료가 정확해야 합니다. 그래서 회사마다 값을 어디에서 언제 확인했는지 함께 적어 둡니다. 틀린 값을 보시면 [알려 주세요](https://oh-my-design.kr/ko/support).

## 직접 해 보려면

연결은 한 번만 하면 됩니다. oh-my-design에 가입하거나 키를 받을 필요는 없습니다.

**Muse**에서는 새 채팅을 열고 이 글을 보냅니다. 저희는 웹의 “새로운 사이드 채팅”에서 했습니다.

```text
oh-my-design이라는 커넥터를 만들어 줘.
주소: https://oh-my-design.kr/api/mcp
방식: 원격 MCP 서버, streamable HTTP, 로그인 없음, 읽기 전용
연결되면 ‘차분한 금융 앱’을 찾아서 보여 주고, 다음에도 쓸 수 있게 저장해 줘.
안 되면 https://oh-my-design.kr/agents.md 를 읽고 거기 적힌 대로 해 줘.
```

값을 읽을 때마다 허용할지 묻습니다. 주소가 oh-my-design.kr인지 보고 누르세요. 계속 쓸 생각이라면 “이 사이트 항상 허용”을 고르는 편이 덜 번거롭습니다.

**ChatGPT**에서는 메뉴에 주소를 넣습니다. 유료 요금제인 Pro 계정의 dots에서만 해 봤고, 무료 계정과 일반 채팅은 확인하지 않았습니다.

1. 왼쪽 메뉴에서 플러그인, 추가, 사용자 지정 MCP 서버 추가를 차례로 누릅니다.
2. 이름은 oh-my-design, 서버 URL은 `https://oh-my-design.kr/api/mcp`로 넣고 인증은 “인증 없음”으로 바꿉니다.
3. 믿을 수 있는 서버만 연결하라는 안내를 읽고 표시한 뒤 “플러그인으로 생성”을 누릅니다.
4. 다음 창에서 “oh-my-design 연결”을 누릅니다.

다른 에이전트에 연결하는 방법은 [연결 페이지](https://oh-my-design.kr/ko/connect)에 있습니다.

연결한 다음에는 회사 이름만 바꿔 보세요. [토스](https://oh-my-design.kr/ko/design-systems/toss), [무신사](https://oh-my-design.kr/ko/design-systems/musinsa), [배달의민족](https://oh-my-design.kr/ko/design-systems/baemin)을 비롯해 한국 서비스가 200곳 넘게 있습니다.

<!-- fact map
기록: docs/research/2026-12-29-platform/6-muse-dots-by-hand.md (2026-12-29에 손으로 한 시험). 대조: Astra, 2026-12-29에 두 번. dots의 화면은 답만 확인했다.

보낸 글, 시간, 허용 횟수: 기록의 Muse 표, Pictures 표, ChatGPT 절. 로고를 부탁한 세 번째 단계는 글에서 뺐다.
Muse의 값 열 가지, dots의 값 다섯 가지(흰색 #ffffff 포함): 기록의 Muse “Right”, ChatGPT 절.
줄바꿈, 초록, 지어낸 글, 이모지: 기록의 Muse “Its own”, “Wrong”과 그림.
줄바꿈 규칙을 함께 건넴: #182. https://oh-my-design.kr/karrot/brief.md?lang=ko 에서 확인(2026-12-29).
포스터의 주황: scripts/blog/agent-pictures.py. 천막과 제목 자리에서 주황 픽셀의 가운데 값. 원본은 JPG.
SEED의 주황: seed-design.io의 carrot-600(밝은 테마). 이전 값 #ff6f0f는 v2.seed-design.io의 carrot-500. web/references/karrot/DESIGN.md “What moved from SEED v2”.
한국 서비스 200곳 넘게: 레퍼런스 229곳(2026-12-29).

발행 전에 다시 볼 것: 당근 요약의 제품 버튼이 #ff6600인지, /ko/connect와 /ko/support가 열리는지.
-->
