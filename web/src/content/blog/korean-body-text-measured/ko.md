---
title: "한글 본문은 몇 px로 쓸까? 한국 서비스 144곳은 절반 넘게 16px였습니다"
description: "한국 서비스 144곳의 웹 본문 글자 크기를 모았습니다. 제품 화면과 소개 페이지의 차이, 가장 흔한 행간과 바로 쓸 수 있는 시작값을 정리했습니다."
date: 2026-12-29
tags: [data, typography, korea]
answerValue: 16px
answerText: 본문 크기를 확인한 144곳 가운데 79곳(54.9%)이 16px였습니다.
measured: 2026-12-29
dataFolder: docs/research/2026-12-29-kr-type/
calculationScript: scripts/blog/kr-type.mjs
figureScript: figures.py
---

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-body-text-measured/figure-sizes-narrow.svg" width="360" height="332">
<img src="/blog-assets/korean-body-text-measured/figure-sizes.svg" alt="12, 14, 15, 16, 18px로 쓴 ‘한글 본문’과 크기마다 쓰는 곳의 수. 정확한 수치는 아래 표에 있습니다." width="720" height="342">
</picture>

그림: 왼쪽은 크기별 한글 본문 예시입니다. 막대 하나의 회색 바탕 전체가 144곳입니다.

그다음은 14px로 33곳(22.9%)입니다. 한 줄이 차지하는 높이인 행간은 값을 알 수 있는 117곳 가운데 62곳(53.0%)이 정확히 1.5였습니다.

| 본문 크기 | 곳 수 | 비율 |
|---|---:|---:|
| 16px | 79 | 54.9% |
| 14px | 33 | 22.9% |
| 15px | 10 | 6.9% |
| 12px | 7 | 4.9% |
| 18px | 6 | 4.2% |
| 그 밖(10.8, 13, 16.5, 17, 22px) | 9 | 6.3% |
| 합계 | 144 | 100% |

144곳은 oh-my-design에 올라 있는 한국 서비스 가운데 본문 크기를 확인한 곳입니다. 한국 서비스 전체를 대표하는 표본은 아닙니다. 값은 공개된 웹 화면과 회사가 공개한 디자인 문서에서 왔고, 2026년 7월부터 11월 사이에 확인했습니다. 휴대폰 너비와 데스크톱 너비는 나누지 않았고, 앱 화면은 들어 있지 않습니다.

## 무엇으로 시작하면 될까

여기는 집계 결과가 아니라 oh-my-design의 제안입니다. 많이 쓰는 값이 늘 맞는 값은 아니지만, 정해 둔 기준이 없을 때 출발점으로는 쓸 만합니다.

- 본문은 16px, 행간은 1.5로 시작합니다.
- 문단이 긴 글이라면 행간을 1.6까지 넓혀 봅니다.
- 목록과 표가 빽빽한 제품 화면이라면 14px까지 줄입니다. 이때도 행간은 1.4 아래로 내리지 않습니다.
- 자간은 0에서 시작하고, 큰 제목에서만 조금 좁힙니다.

```css
body { font-size: 1rem; line-height: 1.5; }
h1, h2, h3 { word-break: keep-all; overflow-wrap: anywhere; }
```

브라우저는 한글을 단어 중간에서도 끊습니다. `word-break: keep-all`을 주면 단어 중간에서 끊기지 않습니다. 띄어쓰기가 없는 긴 주소는 넘칠 수 있으니 `overflow-wrap`을 함께 둡니다. 자세한 규칙은 [한글 타이포그래피 가이드](https://oh-my-design.kr/ko/hangul)에 있습니다.

## 제품 화면에는 14px가 더 많다

같은 웹이라도 화면의 쓰임에 따라 달랐습니다. 물건을 고르거나 일을 처리하는 제품 화면에서는 14px가 셋 중 하나쯤입니다. 서비스를 소개하는 페이지에서는 16px가 셋 중 둘을 넘습니다.

| 화면 | 곳 수 | 16px | 14px |
|---|---:|---:|---:|
| 제품 화면 | 77 | 34 (44.2%) | 24 (31.2%) |
| 소개 페이지 | 43 | 29 (67.4%) | 7 (16.3%) |
| 회사 사이트 | 13 | 10 (76.9%) | 0 |

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/korean-body-text-measured/figure-product-vs-marketing-narrow.svg" width="360" height="386">
<img src="/blog-assets/korean-body-text-measured/figure-product-vs-marketing.svg" alt="제품 화면, 소개 페이지, 회사 사이트에서 16px와 14px를 쓴 비율. 정확한 수치는 위 표에 있습니다." width="720" height="362">
</picture>

그림: 회색 바탕 전체가 각 화면 유형의 100%입니다. 16px는 보라색, 14px는 짙은 회색입니다.

[무신사](https://oh-my-design.kr/ko/design-systems/musinsa), [원티드](https://oh-my-design.kr/ko/design-systems/wanted), [11번가](https://oh-my-design.kr/ko/design-systems/11st), [KB국민은행](https://oh-my-design.kr/ko/design-systems/kb-kookmin)의 제품 화면은 본문이 14px입니다. 소개 페이지 쪽에서는 [아임웹](https://oh-my-design.kr/ko/design-systems/imweb), [모두싸인](https://oh-my-design.kr/ko/design-systems/modusign), [삼쩜삼](https://oh-my-design.kr/ko/design-systems/3o3)이 16px를 쓰고, [카페24](https://oh-my-design.kr/ko/design-systems/cafe24)는 18px로 더 크게 씁니다.

커머스의 첫 화면처럼 둘의 성격이 섞인 곳도 있어, 이 구분은 대략으로 읽어 주세요. 나머지 11곳은 두 종류가 섞였거나 문서 화면이라 표에서 뺐습니다.

## 행간은 1.5에 모인다

행간은 글자 크기의 몇 배인지로 바꿔 비교했습니다. [토스](https://oh-my-design.kr/ko/design-systems/toss)는 16px 글자에 24px 줄이라 1.5이고, [당근](https://oh-my-design.kr/ko/design-systems/karrot)은 150%로 적혀 있어 역시 1.5입니다.

1.4대가 16곳, 1.6대가 14곳으로 양옆을 채웁니다. 1.7 이상은 [산돌](https://oh-my-design.kr/ko/design-systems/sandoll)(1.8)을 비롯해 7곳입니다.

1.3보다 좁은 곳도 14곳 있습니다. 이 숫자는 조심해서 읽어야 합니다. 그 가운데 8곳은 값이 1.0이나 1.15인데, 문단의 행간이 아니라 페이지 전체의 기본값이 잡힌 경우가 섞여 있습니다. [에잇퍼센트](https://oh-my-design.kr/ko/design-systems/8percent)와 [카카오페이](https://oh-my-design.kr/ko/design-systems/kakaopay)의 1.15가 그런 값입니다. 실제 문단은 이보다 넓을 수 있습니다.

## 자간은 23곳에서만 확인했다

자간은 144곳 가운데 23곳에서만 값을 확인했습니다. 나머지 121곳은 본문 자리에 자간 값이 적혀 있지 않습니다. 그래서 한국 서비스가 대체로 자간을 어떻게 쓰는지는 이 자료로 말할 수 없습니다.

확인한 23곳만 보면 자간을 넓힌 곳은 없었습니다. 가운데 값은 글자 크기의 1.6%만큼 좁힌 -0.016em입니다. [배달의민족](https://oh-my-design.kr/ko/design-systems/baemin)의 회사 사이트는 -0.02em이고, 무신사와 카카오페이는 0입니다. 가장 많이 좁힌 곳은 [우리은행](https://oh-my-design.kr/ko/design-systems/wooribank)의 -0.0714em입니다.

## 가장 작은 글자는 12px에서 14px

작은 글자의 크기도 모았습니다. 서비스마다 기록된 글자 가운데 가장 작은 것을 하나씩 골랐더니 187곳의 가운데 값은 13px였습니다. 12px가 49곳(26.2%), 14px대가 59곳(31.6%)입니다.

공공 서비스의 기준인 [KRDS](https://oh-my-design.kr/ko/design-systems/krds)는 본문이 17px이고 가장 작은 글자도 13px입니다. [29CM](https://oh-my-design.kr/ko/design-systems/29cm)처럼 10px까지 쓰는 곳도 있습니다. 11px보다 작은 글자가 기록된 곳은 모두 10곳(5.3%)입니다. 작은 글자를 미처 기록하지 못한 서비스도 있어, 실제로는 더 많을 수 있습니다.

## 어떻게 셌나

oh-my-design에 있는 한국 서비스 229곳 가운데 값을 검증한 187곳을 읽었습니다. 서비스마다 DESIGN.md 파일 하나에 색, 글꼴, 글자 크기를 적어 두었고, 그중 문단을 읽는 본문 역할을 하나씩 골랐습니다. 43곳은 본문 역할이 없어 뺐습니다.

본문을 고르는 순서를 바꿔도 결과는 거의 같았습니다. 더 엄격하게 고르면 130곳, 더 넓게 고르면 148곳이 남는데, 가운데 값은 모두 16px와 1.5였습니다.

예외도 있습니다. [잡플래닛](https://oh-my-design.kr/ko/design-systems/jobplanet)은 `body`라는 이름의 값이 13px지만 실제로 문단에 가장 많이 쓰는 크기는 16px입니다. [포티투닷](https://oh-my-design.kr/ko/design-systems/42dot)의 10.8px처럼 유난히 작은 값도 있습니다. 규칙을 지키려고 이런 값도 고치지 않고 그대로 셌습니다.

[집계표](https://github.com/kwakseongjae/oh-my-design/blob/main/docs/research/2026-12-29-kr-type/tables.md)와 [서비스별 값](https://github.com/kwakseongjae/oh-my-design/blob/main/docs/research/2026-12-29-kr-type/rows.csv), [원문과 대조한 기록](https://github.com/kwakseongjae/oh-my-design/blob/main/docs/research/2026-12-29-kr-type/check.md), [계산 스크립트](https://github.com/kwakseongjae/oh-my-design/blob/main/scripts/blog/kr-type.mjs)를 공개해 두었습니다. 같은 아카이브에서 [한국 서비스의 브랜드 컬러](https://blog.oh-my-design.kr/korean-brand-colors-measured)도 세어 보았습니다.

<!-- fact map
모든 수치의 출처는 docs/research/2026-12-29-kr-type/tables.md, rows.csv, check.md (계산 2026-12-29, scripts/blog/kr-type.mjs). 별도 표기가 없으면 tables.md.

제목·설명·첫 문단·크기 표
229곳(KR 전체), 187곳(verified_v2), 42곳(partial/legacy), 144곳(본문 확인), 43곳(본문 역할 없음): tables.md §1
16px 79곳(54.9%), 14px 33곳(22.9%), 15px 10곳(6.9%), 12px 7곳(4.9%), 18px 6곳(4.2%): tables.md §3
그 외 9곳(6.3%): tables.md §3의 5건 미만 합산 (10.8px 1, 13px 2, 16.5px 1, 17px 4, 22px 1; 9/144 = 6.25% → 6.3%)
2026년 7~11월: 본문 144행 date_checked (2026-07-13~2026-11-22). 검증일 기준, 너비 열 없음. 문서·선언 CSS·기본값 포함(check.md §2.1·6).
그림 sizes: §3의 12·14·15·16·18px 건수. 두 그림 모두 figures.py가 rows.csv에서 계산.

무엇으로 시작하면 될까
집계 밖 편집 제안: skills/hangul/SKILL.md HG-9·10, §4 표. 본문 16px(루트 16px일 때 1rem)/1.5, 장문 1.6, 밀집 14px/1.4, 자간 0과 큰 제목 예외. 제목 keep-all + anywhere는 긴 문자열 내 줄바꿈도 허용.

제품 화면은 더 작게 쓴다
제품·서비스 화면 77곳(16px 34곳 44.2%, 14px 24곳 31.2%), 마케팅·소개 페이지 43곳(16px 29곳 67.4%, 14px 7곳 16.3%), 기업·브랜드 사이트 13곳(16px 10곳 76.9%, 14px 0곳 0.0%): tables.md §6 및 rows.csv
제품 14px 브랜드: musinsa, wanted, 11st, kb-kookmin — rows.csv
소개 페이지 브랜드: imweb(16), modusign(16), 3o3(16), cafe24(18) — rows.csv
그림 product-vs-marketing: §6의 앞 세 행. 중앙값 모두 16px. 제외 11곳 = 혼합 6 + 디자인 시스템 4 + 문서·공시 1. 분류 경계 check.md §2.4.

행간은 1.5에 모인다
117곳(81.3%), 제외 27곳(미기재 25, normal 2): tables.md §1
정확히 1.5 62곳(53.0%), 중앙값 1.5(IQR 1.47~1.5), 1.40~1.49 16곳(13.7%), 1.60~1.69 14곳(12.0%), 1.70 이상 7곳(6.0%), 1.3 미만 14곳(12.0%): tables.md §4
브랜드: toss(24px→1.5), karrot(150%→1.5), sandoll(1.8), 8percent·kakaopay(1.15, 각 DESIGN.md의 body.use가 문서 기본값이라고 적음): rows.csv
1.3 미만 14곳 중 8곳이 1.0·1.15 및 CSS 초기화 기본값 혼재: check.md §2 항목 1 및 rows.csv

자간은 23곳에서만 확인했다
23곳(16.0%), 제외 121곳(미기재·normal), 23곳 모두 px→em 환산: tables.md §1, §5
중앙값 -0.016em, 0em 초과 0곳, 0em 2곳(8.7%), -0.024~-0.001em 16곳(69.6%: -0.024~-0.015em 8곳 + -0.014~-0.001em 8곳): tables.md §5
브랜드: musinsa(0px→0em), kakaopay(0px→0em), baemin(-0.32px→-0.02em), wooribank(-1px→-0.0714em) — rows.csv
표본 편향: check.md §2.3. 선택한 자간 필드 기준(당근 원문 표 L295 웹 자간은 CSV에 없음). 배달의민족 corporate-body, 우리은행 legacy-body.

가장 작은 글자는 12px에서 14px
187곳 전체, 중앙값 13px(IQR 12~14px), 14px대 59곳(31.6%), 12px 49곳(26.2%), 13px대 25곳(13.4%), 11px 미만 10곳(5.3%), 16px 이상 16곳(8.6%): tables.md §9
브랜드: krds(본문 17px, 최소 13px), 29cm(최소 10px) — rows.csv
기록된 수치형 역할 중 최소(9.45~16px), 관찰 한계 check.md §2.7

어떻게 셌나
기준 순서 144곳, 대안 1(엄격) 130곳(중앙값 16px, 행간 1.5), 대안 2(제품·확장) 148곳(중앙값 16px, 행간 1.5): tables.md §2
예외 사례: jobplanet(body 13px, 주 문단 body-lg 16px), 42dot(10.8px) — check.md §2 항목 2, 6 및 rows.csv
이전 브랜드 컬러 글은 같은 아카이브의 다른 표본(검증 185곳, 주 색 169곳). 자료 링크는 main 반영 후 확인.
-->
