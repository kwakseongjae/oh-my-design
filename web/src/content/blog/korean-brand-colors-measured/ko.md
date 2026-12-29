---
title: "한국 서비스 185곳의 브랜드 컬러를 재 보니, 셋 중 하나쯤은 파랑이었습니다"
description: "oh-my-design에 검증 레퍼런스로 올라 있는 한국 서비스 185곳의 브랜드 컬러를 hex 컬러 코드로 모았습니다. 분야별로 어떤 색을 많이 쓰는지, 버튼에 흰 글자를 올리면 얼마나 잘 읽히는지 살펴봤습니다."
date: 2026-11-21
tags: [data, brand-color, accessibility, korea]
answerValue: 35.5%
answerText: 주 색을 하나로 정할 수 있었던 169곳 가운데 60곳(35.5%)이 파랑이었습니다.
answerNote: 주 색을 정하는 방법을 일곱 가지로 바꿔 세어도 파랑이 늘 가장 많았습니다. 비율은 29.5%에서 36.6% 사이입니다.
measured: 2026-11-21
dataFolder: docs/research/2026-11-14-kr-brand-colours/
calculationScript: compute.py
figureScript: figures.py
---

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-wall-narrow.svg" width="360" height="848">
<img src="/blog-assets/korean-brand-colors-measured/figure-wall.svg" alt="한국 서비스 169곳의 주 색을 한 곳에 한 칸씩, 색 계열별로 늘어놓은 색 견본. 빨강 18곳, 주황 13곳, 노랑 7곳, 초록 17곳, 청록 14곳, 파랑 60곳, 남색·보라 10곳, 자홍·분홍 6곳, 검정에 가까운 무채색 12곳, 회색 10곳, 흰색에 가까운 무채색 2곳" width="720" height="769">
</picture>

그림: 칸 하나가 서비스 한 곳의 주 색입니다. 색 계열별로 묶으면 파랑이 60칸으로 가장 많습니다(W1).

서비스마다 레퍼런스 파일이 주 색(primary)으로 적은 색을 하나씩 골라 색 계열별로 셌습니다.

185곳은 oh-my-design에 검증 레퍼런스로 올라 있는 한국 서비스입니다. oh-my-design은 실제 서비스의 공개된 웹 화면과 자료에서 색·글꼴·버튼 값을 기록해 서비스마다 DESIGN.md 파일 하나로 모아 둔 아카이브입니다. 한국 서비스 전체에서 뽑은 표본이 아니라 이 아카이브에 올라 있는 곳들입니다.

표와 계산 스크립트, 레퍼런스별 원본 행은 oh-my-design 공개 저장소의 [`docs/research/2026-11-14-kr-brand-colours/tables.md`](https://github.com/kwakseongjae/oh-my-design/blob/main/docs/research/2026-11-14-kr-brand-colours/tables.md)와 같은 폴더에 있습니다. 괄호 안의 W1, W5 같은 이름은 `tables.md`의 절 이름이고, 세는 방법은 글 끝의 「어떻게 셌나」에 있습니다.

## 파랑 다음은 어떤 색인가

빨강이 18곳(10.7%), 초록이 17곳(10.1%)으로 뒤를 잇습니다. 그다음은 청록 14곳(8.3%)과 주황 13곳(7.7%)입니다. 무채색 가운데서는 검정에 가까운 색이 12곳(7.1%)으로 가장 많았습니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-hues-narrow.svg" width="360" height="616">
<img src="/blog-assets/korean-brand-colors-measured/figure-hues.svg" alt="한국 서비스 169곳의 주 색을 색 계열별로 센 막대그래프. 막대는 그 계열에 든 서비스의 주 색을 한 줄씩 이어 그린 것. 파랑 60곳(35.5%), 빨강 18곳(10.7%), 초록 17곳(10.1%), 청록 14곳(8.3%), 주황 13곳(7.7%), 검정에 가까운 무채색 12곳(7.1%), 남색·보라 10곳(5.9%), 회색 10곳(5.9%), 노랑 7곳(4.1%), 자홍·분홍 6곳(3.6%), 흰색에 가까운 무채색 2곳(1.2%)" width="720" height="497">
</picture>

그림: 막대 길이가 곳 수입니다. 막대 하나는 그 계열에 든 서비스의 주 색을 한 줄씩 이어 그린 것입니다(W1).

## 어떤 색을 파랑으로 셌나

이 글에서 파랑은 HSL 색상각 200~250° 구간의 색입니다. [토스](https://oh-my-design.kr/ko/design-systems/toss)의 `#3182f6`, [원티드](https://oh-my-design.kr/ko/design-systems/wanted)의 `#0066ff`, [신한은행](https://oh-my-design.kr/ko/design-systems/shinhanbank)의 `#0046ff`, [우리은행](https://oh-my-design.kr/ko/design-systems/wooribank)의 `#0067ac`가 여기에 듭니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-edges-narrow.svg" width="360" height="759">
<img src="/blog-assets/korean-brand-colors-measured/figure-edges.svg" alt="파랑으로 센 색과 세지 않은 색의 견본. 색상각 200~250°라 파랑: 토스 #3182f6, 원티드 #0066ff, 신한은행 #0046ff, 우리은행 #0067ac. 어두워도 밝기 8% 이상, 채도 10% 이상이라 파랑: 현대자동차 #002c5f, Bithumb #1c2028, 아임웹 #15181e. 파랑으로 세지 않은 색: 가우디오랩 #00b7ff는 청록, 제네시스 #111111은 검정에 가까운 무채색, KREAM #222222는 회색" width="720" height="559">
</picture>

그림: 위 두 묶음은 파랑으로, 맨 아래 세 색은 다른 계열로 셌습니다. 칸의 색은 각 레퍼런스에 기록된 주 색 그대로입니다.

검정처럼 보이는 색도 파랑으로 센 곳이 있습니다. 밝기가 8% 이상이고 채도가 10% 이상이면 색상각을 따르기 때문입니다. [현대자동차](https://oh-my-design.kr/ko/design-systems/hyundai)의 `#002c5f`, [Bithumb](https://oh-my-design.kr/ko/design-systems/bithumb)의 `#1c2028`, [아임웹](https://oh-my-design.kr/ko/design-systems/imweb)의 `#15181e`가 그렇습니다.

하늘색은 파랑이 아닐 수 있습니다. [가우디오랩](https://oh-my-design.kr/ko/design-systems/gaudiolab)의 `#00b7ff`는 색상각이 200°에 못 미쳐 청록으로 셌습니다. 무채색은 밝기로 갈립니다. [제네시스](https://oh-my-design.kr/ko/design-systems/genesis)의 `#111111`은 밝기가 8% 미만이라 검정에 가까운 무채색이고, [KREAM](https://oh-my-design.kr/ko/design-systems/kream)의 `#222222`는 8%를 넘어 회색입니다.

경계값은 이 집계에서 정한 것입니다. 경계 가까이 있는 색은 기준을 조금만 옮겨도 옆 계열로 넘어갑니다.

## 같은 컬러 코드를 쓰는 곳도 있나

있습니다. hex가 글자 하나까지 같은 주 색이 8개이고, 이 값들을 쓰는 서비스는 26곳입니다. 가장 많이 겹치는 값은 `#000000`으로 9곳이 씁니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-shared-narrow.svg" width="360" height="541">
<img src="/blog-assets/korean-brand-colors-measured/figure-shared.svg" alt="두 곳 이상이 함께 쓰는 주 색 컬러 코드 8개의 견본과 그 값을 쓰는 곳. #000000 9곳, #222222 4곳, #3182f6 3곳, #0066ff·#111111·#256ef4·#ffcc00·#ffffff 각 2곳" width="720" height="629">
</picture>

그림: 두 곳 이상이 함께 쓰는 주 색 8개와 그 값을 쓰는 곳입니다. 값 옆은 그 색을 센 계열입니다(W3).

값마다 쓰는 곳은 이렇습니다.

- `#000000`, 9곳: [29CM](https://oh-my-design.kr/ko/design-systems/29cm), [KRAFTON](https://oh-my-design.kr/ko/design-systems/krafton), [롯데ON](https://oh-my-design.kr/ko/design-systems/lotteon), [무신사](https://oh-my-design.kr/ko/design-systems/musinsa), [포자랩스](https://oh-my-design.kr/ko/design-systems/pozalabs), [리멤버](https://oh-my-design.kr/ko/design-systems/remember), [삼성전자](https://oh-my-design.kr/ko/design-systems/samsung), [스테이폴리오](https://oh-my-design.kr/ko/design-systems/stayfolio), [야놀자](https://oh-my-design.kr/ko/design-systems/yanolja)
- `#222222`, 4곳: [신상마켓](https://oh-my-design.kr/ko/design-systems/dealicious), [그린카](https://oh-my-design.kr/ko/design-systems/greencar), [KREAM](https://oh-my-design.kr/ko/design-systems/kream), [리턴제로](https://oh-my-design.kr/ko/design-systems/returnzero)
- `#3182f6`, 3곳: [토스](https://oh-my-design.kr/ko/design-systems/toss), [토스증권](https://oh-my-design.kr/ko/design-systems/toss-securities), [토스뱅크](https://oh-my-design.kr/ko/design-systems/tossbank)
- `#0066ff`, 2곳: [메디블록](https://oh-my-design.kr/ko/design-systems/medibloc), [원티드](https://oh-my-design.kr/ko/design-systems/wanted)
- `#111111`, 2곳: [제네시스](https://oh-my-design.kr/ko/design-systems/genesis), [아이아이컴바인드](https://oh-my-design.kr/ko/design-systems/iicombined)
- `#256ef4`, 2곳: [Government24](https://oh-my-design.kr/ko/design-systems/gov24), [KRDS](https://oh-my-design.kr/ko/design-systems/krds)
- `#ffcc00`, 2곳: [KB국민은행](https://oh-my-design.kr/ko/design-systems/kb-kookmin), [KB페이](https://oh-my-design.kr/ko/design-systems/kbpay)
- `#ffffff`, 2곳: [레몬베이스](https://oh-my-design.kr/ko/design-systems/lemonbase), [엔씨소프트](https://oh-my-design.kr/ko/design-systems/ncsoft)

토스의 컬러 코드를 찾는다면 값이 둘입니다. 토스, 토스증권, 토스뱅크의 `primary` 토큰은 모두 `#3182f6`이고, 토스 디자인 시스템 버튼(`tds-button`)의 배경도 같은 값입니다. 그런데 oh-my-design 카탈로그 데이터의 대표 색(`primaryColor`)은 토스와 토스뱅크가 `#0064ff`, 토스증권이 `#3182f6`입니다(S5 아래 메모). 토스뱅크 DESIGN.md는 `#0064ff`를 토스 브랜드 리소스 센터가 밝힌 브랜드 블루로, `#3182f6`을 공개 화면에서 관찰한 값으로 나눠 적습니다.

## 분야마다 다른가

다섯 분야에서는 파랑이 가장 많았습니다. 컨슈머 테크, 핀테크, AI, SaaS, 헬스케어입니다. 커머스는 파랑과 빨강이 5곳씩 같고, 교육은 11곳 중 파랑이 1곳뿐입니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-sectors-narrow.svg" width="360" height="506">
<img src="/blog-assets/korean-brand-colors-measured/figure-sectors.svg" alt="분야마다 셈에 든 서비스의 주 색을 한 칸씩 늘어놓은 띠 일곱 개. 컨슈머 테크 53곳 중 파랑 14곳, 핀테크 29곳 중 14곳, 커머스 23곳 중 5곳, AI 15곳 중 7곳, 교육 11곳 중 1곳, SaaS 9곳 중 4곳, 헬스케어 8곳 중 4곳" width="720" height="499">
</picture>

그림: 띠 하나가 한 분야이고, 칸 하나가 그 분야에서 주 색을 정한 서비스 한 곳입니다. 레퍼런스가 8곳 이상인 분야만 실었습니다(W2).

핀테크는 29곳 중 14곳이 파랑이고, 무채색 주 색은 한 곳도 없습니다. 노랑도 핀테크에 몰려 있습니다. 노랑 7곳 가운데 5곳이 핀테크인 [카카오뱅크](https://oh-my-design.kr/ko/design-systems/kakaobank), [카카오페이](https://oh-my-design.kr/ko/design-systems/kakaopay), [KB국민은행](https://oh-my-design.kr/ko/design-systems/kb-kookmin), [KB손해보험](https://oh-my-design.kr/ko/design-systems/kbinsurance), [KB페이](https://oh-my-design.kr/ko/design-systems/kbpay)입니다. 나머지 두 곳은 [카카오](https://oh-my-design.kr/ko/design-systems/kakao)와 [카카오페이지](https://oh-my-design.kr/ko/design-systems/kakaopage)입니다.

커머스 23곳 가운데 7곳은 주 색이 검정에 가까운 무채색(4곳)이나 회색(3곳)입니다. 둘을 합친 7곳은 파랑이나 빨강(각 5곳)보다 많습니다.

- 검정에 가까운 무채색 4곳: [29CM](https://oh-my-design.kr/ko/design-systems/29cm), [무신사](https://oh-my-design.kr/ko/design-systems/musinsa), [롯데ON](https://oh-my-design.kr/ko/design-systems/lotteon), [아이아이컴바인드](https://oh-my-design.kr/ko/design-systems/iicombined)
- 회색 3곳: [브랜디](https://oh-my-design.kr/ko/design-systems/brandi), [신상마켓](https://oh-my-design.kr/ko/design-systems/dealicious), [KREAM](https://oh-my-design.kr/ko/design-systems/kream)
- 빨강 5곳: [11번가](https://oh-my-design.kr/ko/design-systems/11st), [에이블리](https://oh-my-design.kr/ko/design-systems/ably), [번개장터](https://oh-my-design.kr/ko/design-systems/bunjang), [현대Hmall](https://oh-my-design.kr/ko/design-systems/hmall), [쓱닷컴](https://oh-my-design.kr/ko/design-systems/ssg)

분야별 수치는 아래 표와 같습니다.

| 분야 | 주 색을 정한 곳 | 파랑 | 파랑을 뺀 가장 많은 계열 |
|---|---:|---:|---|
| 컨슈머 테크 | 53 | 14 | 초록 9 |
| 핀테크 | 29 | 14 | 노랑 5 |
| 커머스 | 23 | 5 | 빨강 5 |
| AI | 15 | 7 | 빨강 2, 초록 2 |
| 교육 | 11 | 1 | 빨강 2, 주황 2, 청록 2, 남색·보라 2 |
| SaaS | 9 | 4 | 회색 2 |
| 헬스케어 | 8 | 4 | 청록 2 |

이 표는 분야와 색이 함께 나온 횟수입니다. 왜 이렇게 나뉘는지는 이 데이터로 말할 수 없습니다. 분야마다 주 색을 정한 곳은 8곳에서 53곳까지입니다.

## 주 행동 버튼 위의 흰 글자는 잘 읽히나

주 행동 버튼의 흰 글자 대비가 4.5:1에 못 미치는 서비스를 18곳 찾았습니다. 그중 5곳은 3:1에도 못 미칩니다. 4.5:1은 WCAG 2.x AA가 본문 크기 글자에 요구하는 값이고, 큰 글자에는 3:1을 요구합니다.

주 행동 버튼은 그 서비스의 DESIGN.md가 주 행동(primary action)이라고 적었거나, 파일이 꼽은 주요 작업(Primary tasks)을 하는 버튼입니다. 18곳 모두 2026년 11월 21일에 홈 화면을 다시 열어, 기록된 배경색에 흰 글자를 올린 요소가 그날도 그려져 있는 것을 확인했습니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-contrast-narrow.svg" width="360" height="886">
<img src="/blog-assets/korean-brand-colors-measured/figure-contrast.svg" alt="표의 18곳을 흰 글자 버튼 견본으로 다시 그려 명도 대비 순으로 놓은 그림. 가우디오랩 2.28:1, 잔디 2.30:1, 런드리고 2.30:1, 미리캔버스 2.64:1, 스티비 2.89:1, 모레 3.17:1, 그리팅 3.24:1, 펫프렌즈 3.33:1, 여기어때 3.39:1, 클라썸 3.42:1, 버즈빌 3.68:1, 토스증권 3.71:1, 모인 3.73:1, Watcha 3.77:1, 프로토파이 3.89:1, 쏘카 4.09:1, 페이히어 4.14:1, 헤이딜러 4.33:1. 3:1과 4.5:1에 점선" width="720" height="952">
</picture>

그림: 기록된 배경색과 글자색만 가져와 다시 그린 버튼 견본입니다. 화면 캡처가 아니며, 버튼의 모양·크기·글꼴과 버튼에 적은 서비스 이름은 그림에서 정했습니다. 점이 왼쪽일수록 대비가 낮고, 점선은 3:1과 4.5:1입니다(W4a, `contrast-recheck.md`).

버튼마다 값과 어떤 버튼인지는 아래 표에 있습니다. 글자색은 18곳 모두 `#ffffff`입니다.

| 명도 대비 | 서비스 | 버튼 배경 | 어떤 버튼인가 |
|---:|---|---|---|
| 2.28:1 | [가우디오랩](https://oh-my-design.kr/ko/design-systems/gaudiolab) | `#00b7ff` | 홈 첫 화면의 문의(Contact us) 버튼 |
| 2.30:1 | [잔디](https://oh-my-design.kr/ko/design-systems/jandi) | `#00c473` | 상단 공통 내비게이션의 주 행동 버튼 |
| 2.30:1 | [런드리고](https://oh-my-design.kr/ko/design-systems/laundrygo) | `#0ac290` | 기록한 세 페이지에 고정된 문의 버튼(「상담 문의하기」 등), 큰 글자 |
| 2.64:1 | [미리캔버스](https://oh-my-design.kr/ko/design-systems/miricanvas) | `#21afbf` | 홈 첫 화면의 주 행동 버튼 |
| 2.89:1 | [스티비](https://oh-my-design.kr/ko/design-systems/stibee) | `#ff6464` | 「무료로 시작하기」 |
| 3.17:1 | [모레](https://oh-my-design.kr/ko/design-systems/moreh) | `#ff5700` | 데모 신청(Request Demo) |
| 3.24:1 | [그리팅](https://oh-my-design.kr/ko/design-systems/greeting) | `#1890ff` | 「도입 문의」 |
| 3.33:1 | [펫프렌즈](https://oh-my-design.kr/ko/design-systems/petfriends) | `#ff4081` | 가입 쿠폰 안내 창의 「APP 설치하기」 |
| 3.39:1 | [여기어때](https://oh-my-design.kr/ko/design-systems/yeogiotte) | `#1d8bff` | 홈의 숙소 「검색」 |
| 3.42:1 | [클라썸](https://oh-my-design.kr/ko/design-systems/classum) | `#ff4438` | 홈 첫 화면의 주 행동 버튼 |
| 3.68:1 | [버즈빌](https://oh-my-design.kr/ko/design-systems/buzzvil) | `#f44336` | 「문의하기」 |
| 3.71:1 | [토스증권](https://oh-my-design.kr/ko/design-systems/toss-securities) | `#3182f6` | 공개 WTS 화면의 주 행동 버튼 |
| 3.73:1 | [모인](https://oh-my-design.kr/ko/design-systems/moin) | `#0082ff` | 「송금 시작하기」 |
| 3.77:1 | [Watcha](https://oh-my-design.kr/ko/design-systems/watcha) | `#f82f62` | 상단의 「로그인」 |
| 3.89:1 | [프로토파이](https://oh-my-design.kr/ko/design-systems/protopie) | `#8169ff` | 상단의 데모 예약(Book a Demo) |
| 4.09:1 | [쏘카](https://oh-my-design.kr/ko/design-systems/socar) | `#0078ff` | 「웹에서 예약하기」 |
| 4.14:1 | [페이히어](https://oh-my-design.kr/ko/design-systems/payhere) | `#0077fe` | 하드웨어 상품 카드의 「구입하기」, 큰 글자 |
| 4.33:1 | [헤이딜러](https://oh-my-design.kr/ko/design-systems/heydealer) | `#396eff` | 홈의 차량 검색 버튼 |

이 수치만으로 접근성 기준에 맞는지 판단할 수는 없습니다. 이번 집계에는 글자 크기와 굵기를 넣지 않았습니다. 그래서 3:1 이상 4.5:1 미만인 곳은 버튼 글자가 큰 글자인지에 따라 판단이 달라집니다.

레퍼런스 파일에 적힌 버튼 글자 크기와 굵기로 다시 보면, 표에 「큰 글자」라고 적은 런드리고와 페이히어가 WCAG의 큰 글자(18pt 이상, 굵은 글자는 14pt 이상)에 해당합니다. 이 두 곳에는 3:1 기준이 적용됩니다. 페이히어(4.14:1)는 이 기준을 넘고 런드리고(2.30:1)는 못 미칩니다.

잰 것은 각 DESIGN.md가 공개된 화면과 자료에서 기록한 버튼의 배경색과 글자색, 두 값뿐입니다. 마우스를 올리거나 눌렀을 때의 색은 넣지 않았습니다.

### 18곳은 이렇게 골랐습니다

1. 주 색을 정한 169곳에서 배경이 그 주 색과 정확히 같고 글자색이 불투명한 값으로 적힌 버튼을 모았습니다(W4). 이런 버튼이 있는 곳은 95곳이고, 74곳은 없었습니다.
2. 한 곳에 버튼이 여럿이면 대비가 가장 높은 버튼으로 그곳의 값을 정했습니다. 각 서비스에 가장 유리한 쪽으로 센 것입니다. 95곳의 명도 대비 중앙값은 5.03:1이고, 4.5:1에 못 미치는 곳은 34곳(35.8%), 3:1에 못 미치는 곳은 12곳(12.6%)입니다.
3. 34곳에는 주 행동 버튼이 아닌 버튼도 섞여 있었습니다. 배경이 주 색과 같으면 이름과 상관없이 모두 셌기 때문입니다. 그래서 34곳의 버튼을 하나씩 그 서비스의 DESIGN.md와 대조했고, 23곳이 위의 주 행동 버튼 기준을 통과했습니다. 이 대조는 레퍼런스 파일만 보고 했습니다.
4. 23곳을 2026년 11월 21일에 각 서비스의 홈 화면에서 다시 쟀습니다. 같은 배경색에 흰 글자가 지금도 있는 18곳만 표에 남겼습니다.

당근, 토스, 팀스파르타, 아이디어스는 홈 화면에서 그 배경색을 찾지 못했고, 에이블리는 같은 배경색에 검은 글자만 있었습니다. 이 다섯 곳의 버튼은 홈이 아닌 다른 화면에 있을 수 있습니다. 이번 재측정으로 확인하지 못했다는 뜻이고, 값이 틀렸다는 뜻은 아닙니다(같은 폴더의 `contrast-recheck.md`).

34곳 가운데 나머지 11곳은 주 행동 버튼이 아니라서 이름을 들지 않습니다(W4b). 이런 버튼들입니다.

- 채용 공고나 채용 사이트로 가는 버튼
- 메뉴를 펼치는 버튼과 슬라이더 화살표
- 글자 없는 아이콘 버튼
- 다른 슬라이드에서 색이 바뀌는 배너 버튼
- 주요 작업에 없는 글쓰기 버튼
- 파일이 용도나 주요 작업을 적지 않은 버튼

## 주 색을 고를 때 무엇을 같이 봐야 하나

데이터에서 바로 나오는 것은 세 가지입니다.

**주 색은 그 위에 올릴 글자색과 한 쌍으로 정하고, 둘의 대비를 같이 재야 합니다.** 169곳의 주 색 전부에 흰 글자를 올린다고 가정하면 4.5:1 아래가 91곳(53.8%), 3:1 아래가 45곳(26.6%)입니다. 실제 버튼에 적힌 값이 아니라 가정으로 계산한 값입니다(W4c).

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-white-narrow.svg" width="360" height="719">
<img src="/blog-assets/korean-brand-colors-measured/figure-white.svg" alt="주 색 169곳마다 흰 글자 「가」를 올린 칸을 명도 대비가 낮은 순으로 늘어놓고 3:1 미만, 3:1 이상 4.5:1 미만, 4.5:1 이상으로 나눈 그림. 가정 계산이며 4.5:1 미만이 91곳, 그중 3:1 미만이 45곳" width="720" height="593">
</picture>

그림: 주 색마다 흰 글자를 올려 대비가 낮은 순으로 놓았습니다. 첫 묶음의 칸이 3:1 미만입니다. 실제 버튼의 글자색이 아닌 가정 계산입니다(W4c).

**파랑을 골랐다고 흰 글자와의 대비가 넉넉한 것은 아닙니다.** 위 대비 표의 18곳 중 8곳이 파랑 계열입니다. 토스증권 `#3182f6`, 쏘카 `#0078ff`, 헤이딜러 `#396eff`도 그렇습니다. 세 곳 모두 주 행동 버튼의 흰 글자 대비가 3:1과 4.5:1 사이에 있습니다. 이런 주 색이라면 버튼 글자의 크기와 굵기까지 정해야 어느 기준에 맞는지 말할 수 있습니다.

**밝은 주 색에는 어두운 글자를 올린 곳이 있습니다.** [모두싸인](https://oh-my-design.kr/ko/design-systems/modusign)은 「무료 체험 시작」 버튼에서 `#fed05f` 위에 `#000000` 글자를 올려 14.40:1입니다. [삼쩜삼](https://oh-my-design.kr/ko/design-systems/3o3)은 「내 환급금 조회하기」 버튼에서 `#fbbd41` 위에 `#000000` 글자를 올려 12.46:1입니다. 두 버튼 모두 위와 같은 기준으로 주 행동 버튼임을 확인했습니다(W4d).

## 일본과 대만도 파랑이 가장 많은가

그렇습니다. 일본과 대만의 검증 레퍼런스도 같은 방식으로 셌더니 세 나라 모두 파랑이 가장 많았습니다. 두 번째는 한국과 일본이 빨강, 대만이 청록입니다. 일본은 빨강이 23.2%로 한국의 9.8%보다 높습니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-countries-narrow.svg" width="360" height="368">
<img src="/blog-assets/korean-brand-colors-measured/figure-countries.svg" alt="한국·일본·대만의 주 색을 나라마다 한 띠에 늘어놓은 그림(규칙 S). 파랑은 한국 153곳 중 36.6%, 일본 56곳 중 39.3%, 대만 29곳 중 31.0%. 두 번째로 많은 계열은 한국 빨강 9.8%, 일본 빨강 23.2%, 대만 청록 20.7%" width="720" height="456">
</picture>

그림: 띠 하나가 한 나라이고, 셈에 든 곳의 주 색을 같은 너비로 나눠 늘어놓았습니다. 띠 아래 괄호가 파랑과 두 번째로 많은 계열이 차지하는 구간입니다(S6).

세 나라 비교에는 넓히기 전의 규칙 S(아래 「어떻게 셌나」)를 썼습니다. 이 글의 기본 규칙 W는 한국 레퍼런스 파일만 읽어 넓힌 것이라, 세 나라를 같은 잣대로 재려면 규칙 S가 맞습니다. 셈에 든 곳은 한국 153곳(185곳 중), 일본 56곳(76곳 중), 대만 29곳(34곳 중)입니다. 한국을 규칙 W로 세면 파랑은 169곳 중 60곳(35.5%)입니다(W6).

| 색 계열 | 한국(153곳) | 일본(56곳) | 대만(29곳) |
|---|---:|---:|---:|
| 파랑 | 56(36.6%) | 22(39.3%) | 9(31.0%) |
| 빨강 | 15(9.8%) | 13(23.2%) | 5(17.2%) |
| 초록 | 14(9.2%) | 4(7.1%) | 3(10.3%) |
| 청록 | 14(9.2%) | 8(14.3%) | 6(20.7%) |
| 주황 | 12(7.8%) | 4(7.1%) | 4(13.8%) |
| 검정에 가까운 무채색 | 11(7.2%) | 3(5.4%) | 0(0.0%) |
| 남색·보라 | 10(6.5%) | 0(0.0%) | 0(0.0%) |
| 회색 | 8(5.2%) | 2(3.6%) | 0(0.0%) |
| 자홍·분홍 | 6(3.9%) | 0(0.0%) | 2(6.9%) |
| 노랑 | 5(3.3%) | 0(0.0%) | 0(0.0%) |
| 흰색에 가까운 무채색 | 2(1.3%) | 0(0.0%) | 0(0.0%) |

## 세는 방법을 바꾸면 답이 달라지나

비율은 달라지지만 가장 많은 색은 그대로 파랑입니다. 같은 레퍼런스를 주 색을 정하는 방법 일곱 가지로 세어 봤습니다. 파랑은 일곱 방법 모두에서 가장 많았고, 비율은 29.5%에서 36.6% 사이였습니다. 두 번째로 많은 계열은 어느 방법에서도 13.2%를 넘지 않았습니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-rules-narrow.svg" width="360" height="665">
<img src="/blog-assets/korean-brand-colors-measured/figure-rules.svg" alt="주 색을 정하는 일곱 가지 방법마다 파랑과 두 번째로 많은 계열의 비율을 그린 막대그래프. 파랑은 규칙 W 35.5%, 규칙 S 36.6%, 처음 쓴 버튼 규칙 30.7%, 카탈로그 데이터의 대표 색 34.1%, 흰색이 아닌 첫 버튼의 배경색 29.5%, primary 토큰만 34.9%, 흰색에 가까운 버튼을 거른 버튼 규칙 31.6%. 두 번째로 많은 계열은 모두 13.2% 이하" width="720" height="679">
</picture>

그림: 진한 막대가 파랑, 옅은 막대가 두 번째로 많은 계열입니다. 옅은 보라색 띠가 29.5~36.6% 구간입니다(W5).

이 범위 안에서 어느 한 값을 정답으로 고를 근거는 없습니다. 그래서 이 글은 파랑을 「셋 중 하나쯤」이라고 씁니다.

| 주 색을 정한 방법 | 주 색을 정한 곳 | 파랑 | 두 번째로 많은 계열 |
|---|---:|---:|---|
| 이 글의 규칙 W | 169 | 60(35.5%) | 빨강 18(10.7%) |
| 첫 초안의 규칙 S | 153 | 56(36.6%) | 빨강 15(9.8%) |
| 처음 쓴 버튼 규칙 | 176 | 54(30.7%) | 검정에 가까운 무채색 22(12.5%) |
| 카탈로그 데이터의 대표 색(`primaryColor`) | 185 | 63(34.1%) | 빨강·검정에 가까운 무채색 각 19(10.3%) |
| 흰색이 아닌 첫 버튼의 배경색 | 176 | 52(29.5%) | 검정에 가까운 무채색 22(12.5%) |
| `primary` 토큰만 | 149 | 52(34.9%) | 빨강 15(10.1%) |
| 흰색에 가까운 버튼을 거른 버튼 규칙 | 174 | 55(31.6%) | 검정에 가까운 무채색 23(13.2%) |

## 어떻게 셌나

표본은 카탈로그에서 나라가 한국이고 품질 상태가 검증(`verified_v2`)인 레퍼런스 185곳입니다. 부분 검증(partial) 23곳과 예전 스냅숏(legacy_snapshot) 21곳은 넣지 않았습니다. 레퍼런스마다 `web/references/<id>/DESIGN.md` 머리말의 `colors`와 `components`를 읽었습니다.

주 색은 규칙 W로 정했습니다.

1. `colors.primary` 토큰이 불투명한 색이면 그 값을 씁니다.
2. 토큰이 없으면 이름에 `primary`가 든 첫 버튼의 배경색을 씁니다. 이름에 `marketing`, `secondary`, `ghost`, `outline`, `tertiary`가 함께 든 버튼은 빼고, 배경이 불투명하며 L이 95% 이하인 버튼만 봅니다.
3. 둘 다 없으면 레퍼런스 파일을 읽고, 파일이 주 색으로 내세운 토큰을 씁니다. 파일의 색 목록이 그 토큰을 공식·브랜드 색으로 적었거나 구매·로그인 같은 행동 버튼을 채우는 색으로 적었고, 카탈로그 데이터의 대표 색과 값이 같은 경우만 인정합니다.
4. 그래도 정할 수 없으면 셈에서 뺍니다.

1·2단계까지가 첫 초안의 규칙 S이고, 여기서 153곳이 정해졌습니다. 규칙 S는 이름이 `primary`인 토큰과 이름에 `primary`가 든 버튼만 봤기 때문에 둘 다 없는 32곳이 빠졌습니다. 대부분 주 색 토큰의 이름이 `primary`가 아닌 곳입니다. 3단계는 이 32곳을 위해 더했습니다. 32곳의 파일을 하나씩 읽었고, 곳마다 쓴 토큰 이름과 근거 문장은 `missing-32.md`에 있습니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-brand-colors-measured/figure-method-narrow.svg" width="360" height="346">
<img src="/blog-assets/korean-brand-colors-measured/figure-method.svg" alt="검증 한국 레퍼런스 185곳을 한 곳에 한 칸씩 그린 그림. 1·2단계(규칙 S)로 주 색을 정한 153곳, 3단계로 더한 16곳은 그 주 색으로, 정할 수 없어 뺀 16곳은 빈 칸으로 표시" width="720" height="383">
</picture>

그림: 검증 한국 레퍼런스 185곳을 한 칸씩 그렸습니다. 규칙 S로 정한 153곳과 3단계로 더한 16곳은 그 주 색으로, 정할 수 없어 뺀 16곳은 빈 칸으로 그렸습니다(W1).

- 더한 16곳: [네이버](https://oh-my-design.kr/ko/design-systems/naver)(`brand`), [11번가](https://oh-my-design.kr/ko/design-systems/11st)(`brand-red`), [신한은행](https://oh-my-design.kr/ko/design-systems/shinhanbank)(`brand-primary`), [우리은행](https://oh-my-design.kr/ko/design-systems/wooribank)(`brand-deep-blue`), [카카오](https://oh-my-design.kr/ko/design-systems/kakao)(`login`), [KB국민은행](https://oh-my-design.kr/ko/design-systems/kb-kookmin)(`header-accent`), [Melon](https://oh-my-design.kr/ko/design-systems/melon)(`signature-green`), [올리브영](https://oh-my-design.kr/ko/design-systems/oliveyoung)(`corporate-brand-green`), [국민건강보험공단](https://oh-my-design.kr/ko/design-systems/nhis)(`nhis-primary`), [오늘의집](https://oh-my-design.kr/ko/design-systems/ohouse)(`action`), [클래스101](https://oh-my-design.kr/ko/design-systems/class101)(`brand`), [캐치테이블](https://oh-my-design.kr/ko/design-systems/catchtable)(`brand-orange`), [화해](https://oh-my-design.kr/ko/design-systems/hwahae)(`label`), [브랜디](https://oh-my-design.kr/ko/design-systems/brandi)(`action-direct`), [한국도로공사](https://oh-my-design.kr/ko/design-systems/koexpressway)(`service-fill`), [리멤버](https://oh-my-design.kr/ko/design-systems/remember)(`action-black`)
- 뺀 16곳: [쿠팡](https://oh-my-design.kr/ko/design-systems/coupang), [CGV](https://oh-my-design.kr/ko/design-systems/cgv), [지그재그](https://oh-my-design.kr/ko/design-systems/zigzag), [밀리의서재](https://oh-my-design.kr/ko/design-systems/millie), [카카오게임즈](https://oh-my-design.kr/ko/design-systems/kakaogames), [SK텔레콤](https://oh-my-design.kr/ko/design-systems/sktelecom), [Upbit](https://oh-my-design.kr/ko/design-systems/upbit), [RIDI](https://oh-my-design.kr/ko/design-systems/ridi), [TVING](https://oh-my-design.kr/ko/design-systems/tving), [Wavve](https://oh-my-design.kr/ko/design-systems/wavve), [Kakao T](https://oh-my-design.kr/ko/design-systems/kakaot), [강남언니](https://oh-my-design.kr/ko/design-systems/gangnamunni), [Hyundai Card](https://oh-my-design.kr/ko/design-systems/hyundaicard), [Megastudy](https://oh-my-design.kr/ko/design-systems/megastudy), [flex](https://oh-my-design.kr/ko/design-systems/flex), [데이터라이즈](https://oh-my-design.kr/ko/design-systems/datarize)

뺀 16곳은 주 색이 없는 서비스라는 뜻이 아닙니다. 레퍼런스 파일만으로는 주 색 하나를 정할 수 없었다는 뜻입니다. 대표 색이 글자색 토큰과만 같거나, 토큰에 아예 없거나, 파일이 브랜드 색을 정하지 않는다고 적었거나, 후보가 둘인데 순서가 없는 경우입니다. 카탈로그 데이터의 대표 색은 같은 값이 그 레퍼런스의 토큰에 있을 때 근거를 뒷받침하는 데만 썼습니다. 뺀 16곳 가운데 대표 색이 토큰에 있는 곳까지 모두 넣어 세어도 파랑은 180곳 중 64곳(35.6%)입니다(W7).

처음 쓴 버튼 규칙은 이름에 primary가 든 첫 버튼을, 그런 버튼이 없으면 흰색이 아닌 첫 버튼을 봤습니다. 이 규칙은 흰색에 가까운 보조 버튼을 주 색으로 집기도 했습니다. 토스에서는 `marketing-primary` 버튼의 `#e8f3ff`가 잡혔습니다. 규칙 S와 W는 토큰을 먼저 보고, 흰색에 가까운 버튼은 거릅니다.

색 계열은 주 색을 HSL로 바꿔 나눴습니다. 무채색을 먼저 가르고, 나머지는 아래 표의 색상각 구간으로 나눴습니다. 무채색은 이 순서로 봤습니다.

- L 8% 미만: 검정에 가까운 무채색
- L 95% 초과: 흰색에 가까운 무채색
- 그 밖에 S 10% 미만: 회색

| 색 계열 | 기준(HSL) | 곳 | 비율 |
|---|---|---:|---:|
| 파랑 | H 200~250° | 60 | 35.5% |
| 빨강 | H 345~15° | 18 | 10.7% |
| 초록 | H 70~165° | 17 | 10.1% |
| 청록 | H 165~200° | 14 | 8.3% |
| 주황 | H 15~45° | 13 | 7.7% |
| 검정에 가까운 무채색 | L 8% 미만 | 12 | 7.1% |
| 남색·보라 | H 250~290° | 10 | 5.9% |
| 회색 | S 10% 미만 | 10 | 5.9% |
| 노랑 | H 45~70° | 7 | 4.1% |
| 자홍·분홍 | H 290~345° | 6 | 3.6% |
| 흰색에 가까운 무채색 | L 95% 초과 | 2 | 1.2% |
| 합계 | | 169 | |

H는 색상각, S는 채도, L은 밝기이고 각 범위는 아래 끝을 포함합니다. 분야는 카탈로그의 `category` 값을 그대로 썼습니다.

DESIGN.md는 각 서비스의 공개된 웹 화면과 자료를 기록한 문서이고, 레퍼런스마다 기록한 날짜가 다릅니다. 계산 스크립트와 원본 행은 `tables.md`와 같은 폴더 `docs/research/2026-11-14-kr-brand-colours/`에 있습니다. `compute.py`가 계산을, `rows.json`이 레퍼런스별 원본 행을, `method.md`가 판단 기준을, `missing-32.md`가 32곳의 판단 근거를 담고 있습니다. 버튼의 글자 크기는 각 서비스의 DESIGN.md에서 읽었습니다. 이 글의 그림은 모두 같은 폴더의 [`figures.py`](https://github.com/kwakseongjae/oh-my-design/blob/main/docs/research/2026-11-14-kr-brand-colours/figures.py)가 `rows.json`, `contrast-recheck.json`, `tables.md`에서 다시 그리고, 그릴 때 그림에 들어가는 곳 수와 값을 `tables.md`와 대조합니다.

한국 레퍼런스 전체는 [oh-my-design의 한국 디자인 시스템 목록](https://oh-my-design.kr/ko/design-systems?region=KR)에서 볼 수 있습니다.

<!-- fact map
모든 수치의 출처는 docs/research/2026-11-14-kr-brand-colours/tables.md (계산 2026-11-21, compute.py 재실행). 별도 표기가 없으면 tables.md.
2026-11-23 개정: 독자용으로 순서와 문장을 바꿨다. 수치는 바꾸지 않았고, 그림 두 장(edges, white)을 더했다.

제목·설명·첫 문단
185곳: Population N = 185 / W1 N = 185
169곳, 60곳, 35.5%: W1 Rule W counted 169, blue 60, 35.5%
「셋 중 하나쯤」: W5 일곱 규칙의 파랑 비율 29.5~36.6% 전체를 두고 쓴 말(BLOG_ARTICLE_QUEUE.md 2026-11-14 검토 메모). 한 규칙의 값이 아니다
일곱 가지, 29.5~36.6%, 13.2%: W5 표와 Claim 문장 (blue 최다는 compute.py가 assert)

그림(figures.py가 그림, 그림 속 수는 모두 본문 표나 문장에 있는 값)
figure-wall: rows.json ruleW_primary·ruleW_family, 계열별 곳 수는 W1
figure-hues: W1, 막대 줄은 rows.json ruleW_primary
figure-edges: rows.json ruleW_primary·ruleW_family (토스·원티드·신한은행·우리은행·현대자동차·Bithumb·아임웹 blue, 가우디오랩 teal/cyan, 제네시스 black-ish, KREAM grey). 계열 기준은 W1 Bucket rule, 경계는 figures.py가 hls로 다시 확인
figure-shared: W3 hex·count·family·services
figure-sectors: W2 counted·blue, 칸 색은 rows.json category·ruleW_primary
figure-contrast: W4a 가운데 contrast-recheck.json verdict가 same으로 시작하는 18행의 fill·text·ratio, 큰 글자 2곳은 아래 「큰 글자」 줄
figure-white: W4c (n 169, 4.5:1 미만 91, 3:1 미만 45). 칸은 rows.json ruleW_primary, 순서는 흰 글자 대비(ruleW_white_text_contrast_hypothetical)
figure-countries: S6 KR/JP/TW n·share, 칸 색은 rows.json ruleS_primary
figure-rules: W5 blue share·runner-up share (빨강·검정 쪽 각 10.3%는 1b의 red 19·black-ish 19)
figure-method: Population 185, W1 Rule S 153·added 16·left out 16

파랑 다음은 어떤 색인가
빨강 18(10.7%), 초록 17(10.1%), 청록 14(8.3%), 주황 13(7.7%), 검정 쪽 12(7.1%): W1

어떤 색을 파랑으로 셌나
토스 #3182f6, 원티드 #0066ff: W3 / 신한은행 #0046ff, 우리은행 #0067ac 파랑: W1 Added references
아임웹 #15181e, Bithumb #1c2028, 현대자동차 #002c5f 파랑(어두운 예): rows.json ruleW_primary·ruleW_family blue·ruleW_light 0.100/0.133/0.186 (L 8% 이상, S 10% 이상)
가우디오랩 #00b7ff 청록: W4a gaudiolab, rows.json ruleW_family teal/cyan
제네시스 #111111 검정 쪽, KREAM #222222 회색: W3 family 열

같은 컬러 코드
8개 값, 26곳, 각 행: W3
토스 메모: S5 아래 Toss family 메모, web/references/tossbank/DESIGN.md 본문

분야마다 다른가
표의 각 수: W2 각 행 (consumer-tech 53, fintech 29, ecommerce 23, ai 15, education 11, saas 9, healthcare 8)
노랑 7곳 중 핀테크 5곳과 이름, 나머지 2곳: W1 yellow 7, W2 fintech yellow 5, rows.json ruleW_family yellow
커머스 검정 4·회색 3·빨강 5 이름: rows.json ruleW_family 와 category ecommerce
8~53곳: W2 counted 열

주 행동 버튼 위의 흰 글자
18곳, 3:1 미만 5곳(18행 중), 글자색 #ffffff: W4a 아래 목록의 다시 잰 뒤 줄, contrast-recheck.md
표 18행 (대비, 배경, 버튼): W4a의 23행 가운데 contrast-recheck.md에서 kept = yes인 행; 「어떤 버튼인가」는 W4a 마지막 열(파일 인용은 compute.py CONTRAST_CHECK)
큰 글자 2곳(런드리고 floating-cta 24px/700, 페이히어 purchase-button 32px/700): 각 web/references/<id>/DESIGN.md components.<component>.typography. 나머지 21곳은 WCAG 큰 글자 아래, karrot box-button은 크기를 적지 않음(gates.md revision round 1)
95곳, 74곳, 중앙값 5.03, 34곳(35.8%), 12곳(12.6%): W4 머리 목록
23곳 유지(다시 재기 전), 11곳 제외와 이유, 판정 기준: W4 Of the 34 문장, Test 문장, W4a, W4b. 11월 21일 홈 화면에서 다시 재서 남긴 18곳과 뺀 5곳: contrast-recheck.md (recheck_contrast.mjs, 2026-11-21)
브라우저 없이 파일 대조: method.md Rule W 절

주 색을 고를 때
91곳(53.8%), 45곳(26.6%): W4c
토스증권 3.71, 쏘카 4.09, 헤이딜러 4.33, 파랑 8곳: W4a 가운데 contrast-recheck.md에서 kept인 줄
모두싸인 #fed05f/#000000 14.40, 삼쩜삼 #fbbd41/#000000 12.46, 주 행동 버튼 판정: W4d (크몽·KB페이는 W4d에서 dropped라 이름을 들지 않음)

일본·대만
S6 표 전체, 153/185, 56/76, 29/34; 일본 빨강 23.2%, 한국 빨강 9.8%: S6
규칙 W 한국 60/169 35.5%: W6

세는 방법을 바꾸면
일곱 방법 표: W5 각 행 (규칙 이름은 W5 rule 열: Rule W, Rule S, original measured rule, registry primaryColor, alt 1, alt 2, alt 3)

어떻게 셌나
partial 23, legacy_snapshot 21: Population
153곳(규칙 S), 32곳, 16곳 더함, 16곳 뺌, 토큰 이름: W1, missing-32.md
뺀 이유 네 가지: missing-32.md Left out why 열 (ink-only, not-a-token, declined, two-candidates)
64/180 = 35.6%: W7
토스 marketing-primary #e8f3ff: S5 Toss family 메모, method.md 판단 3
W1 표 (계열별 곳, 비율): W1 Rule W n / share 열. 기준(HSL) 칸: tables.md Bucket rule
-->
