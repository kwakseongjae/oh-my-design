---
name: KRDS
colors:
  primary: '#256ef4'
  primary-hover: '#0b50d0'
  primary-deep: '#083891'
  brand: '#256ef4'
  canvas: '#ffffff'
  foreground: '#1e2124'
  muted: '#6d7882'
  on-primary: '#ffffff'
  surface: '#f4f5f6'
  surface-primary: '#ecf2fe'
  hairline: '#b1b8be'
  border-strong: '#58616a'
  body: '#464c53'
  secondary: '#346fb2'
  point: '#d63d4a'
  danger: '#de3412'
  warning: '#ffb114'
  success: '#228738'
  information: '#0b78cb'
  surface-secondary: '#eef2f7'
  placeholder: '#8a949e'
  secondary-text: '#052b57'
  divider: '#cdd1d5'
  secondary-strong: '#063a74'
typography:
  display-large:
    fontSize: 60px
    fontWeight: 700
    lineHeight: '1.5'
    letterSpacing: 1px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: the largest text of a screen, for banners and campaigns (44px on mobile)
  display-small:
    fontSize: 36px
    fontWeight: 700
    lineHeight: '1.5'
    letterSpacing: 1px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: small banner (28px on mobile)
  heading-xlarge:
    fontSize: 40px
    fontWeight: 700
    lineHeight: '1.5'
    letterSpacing: 1px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: 'h1: title of a page (28px on mobile)'
  heading-large:
    fontSize: 32px
    fontWeight: 700
    lineHeight: '1.5'
    letterSpacing: 1px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: h1 or h2 (24px on mobile)
  heading-medium:
    fontSize: 24px
    fontWeight: 700
    lineHeight: '1.5'
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: h2 or h3 (22px on mobile)
  heading-small:
    fontSize: 19px
    fontWeight: 700
    lineHeight: '1.5'
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: h3 or h4
  heading-xsmall:
    fontSize: 17px
    fontWeight: 700
    lineHeight: '1.5'
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: h4 or h5
  body-large:
    fontSize: 19px
    fontWeight: 400
    lineHeight: '1.5'
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: summary of a text or important information
  body-medium:
    fontSize: 17px
    fontWeight: 400
    lineHeight: '1.5'
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: standard body text and most of the UI
  body-small:
    fontSize: 15px
    fontWeight: 400
    lineHeight: '1.5'
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: additional explanation, less important information
  body-xsmall:
    fontSize: 13px
    fontWeight: 400
    lineHeight: '1.5'
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: annotation and secondary information
  display-medium:
    fontSize: 44px
    fontWeight: 700
    lineHeight: '1.5'
    letterSpacing: 1px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: banner (32px on mobile)
  heading-xxsmall:
    fontSize: 15px
    fontWeight: 700
    lineHeight: '1.5'
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: h5, the smallest title
  site-banner:
    fontSize: 44px
    fontWeight: 700
    lineHeight: 66px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: title in the banner of the home page
  site-heading:
    fontSize: 40px
    fontWeight: 700
    lineHeight: 60px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: headings of the home page on a desktop
  phone-banner:
    fontSize: 32px
    fontWeight: 700
    lineHeight: 48px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: title in the banner on a phone
  phone-heading:
    fontSize: 28px
    fontWeight: 700
    lineHeight: 42px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: headings of the home page on a phone
  list-title:
    fontSize: 22px
    fontWeight: 700
    lineHeight: 33px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: title of a card in a list
  site-lead:
    fontSize: 22px
    fontWeight: 400
    lineHeight: 33px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: text in the banner of the home page
  badge:
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    fontFamily: Pretendard GOV, Asta Sans, sans-serif
    use: word in a badge
rounded:
  sm: 4px
  md: 6px
  lg: 8px
  full: 1000px
  notice: 10px
  list-card: 12px
spacing:
  xs: 2
  sm: 4
  md: 8
  base: 16
  lg: 24
  xl: 32
  xxl: 40
components:
  button-primary:
    type: button
    backgroundColor: '#256ef4'
    textColor: '#ffffff'
    border: '1px solid #256ef4'
    rounded: 6px
    padding: 0 16px
    height: 48px
    typography: 17px / 400
    hover: '#0b50d0'
    active: '#083891'
    focus: '#083891'
    disabled: 'bg #cdd1d5 fg #6d7882'
    use: Core action 신청하기/확인 (1 per screen)
  button-secondary:
    type: button
    backgroundColor: '#ecf2fe'
    textColor: '#0b50d0'
    border: '1px solid #256ef4'
    rounded: 6px
    padding: 0 16px
    height: 48px
    typography: 17px / 400
    hover: '#d8e5fd'
    pressed: '#b1cefb'
    focus: '#b1cefb'
    states: default; shared 4px focus halo and aria-disabled behavior
    use: Secondary action 자세히 보기/이전 단계
  button-tertiary:
    type: button
    backgroundColor: transparent
    textColor: '#1e2124'
    border: '1px solid #58616a'
    rounded: 6px
    padding: 0 16px
    height: 48px
    typography: 17px / 400
    hover: '#f4f5f6'
    pressed: '#e6e8ea'
    focus: '#e6e8ea'
    use: Cancel/reset 취소/초기화/닫기
  input-text:
    type: input
    backgroundColor: '#ffffff'
    textColor: '#464c53'
    border: '1px solid #58616a'
    rounded: 8px
    padding: 0 16px
    height: 56px
    typography: 19px / 400
    focus: '0 0 0 4px #256ef4 halo'
    disabled: 'bg #cdd1d5 fg #6d7882 border #b1b8be'
    states: 'error border 2px solid #de3412'
    use: Standard text input (large default)
  select:
    type: input
    backgroundColor: '#ffffff'
    textColor: '#1e2124'
    border: '1px solid #58616a'
    rounded: 6px
    padding: 0 48px 0 16px
    height: 56px
    typography: 19px / 400
    disabled: 'bg #cdd1d5 border #b1b8be'
    states: 'error border 2px solid #ab2b36'
    use: Native select with chevron
  dialog:
    type: dialog
    backgroundColor: '#ffffff'
    textColor: '#1e2124'
    rounded: 12px
    padding: 40px
    shadow: 0 0.2rem 0 0 rgba(0,0,0,0.1), 0 0.4rem 0.8rem 0 rgba(0,0,0,0.1)
    use: Modal dialog, backdrop fade 0->0.5 black, min-height 264px
  badge-primary:
    type: badge
    backgroundColor: '#256ef4'
    textColor: '#ffffff'
    border: '1px solid #256ef4'
    rounded: 4px
    padding: 0 8px
    height: 24px
    typography: 15px / 400
    use: Content classification, action emphasis
  badge-point:
    type: badge
    backgroundColor: '#d63d4a'
    textColor: '#ffffff'
    rounded: 4px
    padding: 0 8px
    height: 24px
    typography: 15px / 400
    use: Emphasis/new/important (red point)
  badge-success:
    type: badge
    backgroundColor: '#228738'
    textColor: '#ffffff'
    rounded: 4px
    padding: 0 8px
    height: 24px
    typography: 15px / 400
    use: Completed / success
  badge-danger:
    type: badge
    backgroundColor: '#de3412'
    textColor: '#ffffff'
    rounded: 4px
    padding: 0 8px
    height: 24px
    typography: 15px / 400
    use: Error / rejected
  badge-warning:
    type: badge
    backgroundColor: '#ffb114'
    textColor: '#1e2124'
    rounded: 4px
    padding: 0 8px
    height: 24px
    typography: 15px / 400
    use: Caution (black text on warning bg)
  badge-tag:
    type: badge
    backgroundColor: '#ffffff'
    textColor: '#1e2124'
    border: '1px solid #cdd1d5'
    rounded: 1000px
    padding: 8px 10px
    typography: 15px / 400
    active: 'bg #ecf2fe fg #0b50d0 border #256ef4'
    use: Selectable filter chip with delete button
fonts:
  roles:
    sans: Pretendard GOV
  faces:
    Pretendard GOV:
      scripts:
        - hangul
        - latin
      evidence:
        - official-product-use
        - live-surface-use
      surface: the standard style of KRDS and krds.go.kr
      platforms:
        - web
      source: https://github.com/orioncactus/pretendard
      licence: OFL-1.1
      distribution: public
      note: A cut of Pretendard made for government sites. KRDS sets it at 17px because it looks small beside other faces at 16px.
      substitutes:
        hangul:
          family: Asta Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Among the nearest on Google Fonts in width and darkness. The letters are a little smaller.
      alternatives:
        hangul:
          - family: Noto Sans KR
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: Noto Sans is one of the faces KRDS itself recommends. It is larger and wider, so 16px is enough.
---

# Design System Inspiration of KRDS (대한민국 정부 디자인 시스템)

## Overview

### Visual Theme & Atmosphere

White pages with large plain text, thin grey lines and two blues: a bright one for what you do, a navy one for where you are.

A narrow pale strip with the national flag opens the site and says that it is run by the government. Below it stand the emblem, a search and one row of menu words, each with a chevron, between two thin lines. The home page has a single dark blue banner with a drawing of blocks; the rest is white, set in cards with a thin grey edge and round corners. The published components keep the same restraint. A field has its name above it and its help below it, a notice carries its colour in one small label beside bold black text, and a chosen thing gets a pale blue ground with a blue edge. Text starts large and gains rank by weight more than by colour.

- Two blues have two jobs. The bright one fills the main button and marks a chosen option; navy marks the open tab, the current page number and an open question.
- What can be typed in or pressed has a dark grey edge, clearly stronger than the pale edge of a card.
- A notice says what it is in three ways at once: the colour of a label, a sign and a word inside it.
- Fields carry their name above the box and a line of help with a round sign below it, also when nothing is wrong.
- Running text on the site is larger than on most company pages and has a line and a half of room; a title differs from it by weight more than by size.

This is our reading of the screens, not the company's own words.

Colours are taken from the token file that KRDS publishes on GitHub. The components were read on 31 December 2026 from the published React storybook, where each stands alone with sample words, most of them at phone width; the top bar and the card come from the home page of krds.go.kr on a desktop. Pages of single ministries that use the system were not read. The mode with high contrast is published as a second set of tokens and is not shown in the parts.

### Primary tasks

- Find and understand a government service, then move to where it is delivered
- Search for a service or notice and work through the results to the right one
- Sign in with the method the service requires, and sign out or time out safely
- Apply through a multi-step form with attachments, then track how it was handled
- Read a policy in detail and follow it to the reports, manuals or law behind it

### Brand Narrative

KRDS(대한민국 정부 디자인 시스템, Korea Republic Design System)는 **행정안전부(Ministry of the Interior and Safety, MOIS)**가 주관하여 2024년 4월에 공식 공개한 범정부 UI/UX 디자인 시스템입니다. 정부는 2023년 전자정부 서비스 이용 실태조사에서 "동일한 행동을 반복적으로 요청한다", "표현이 일관되지 않다", "어려운 행정 용어가 많다"는 핵심 피드백을 받았고, 이를 해소하기 위해 2023년 7월부터 12월까지 **범정부 디자인시스템 구축 사업**을 진행한 뒤 ([행정안전부 보도자료](https://www.mois.go.kr/frt/bbs/type010/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000008&nttId=115144), [대한민국 정책브리핑](https://m.korea.kr/briefing/pressReleaseView.do?newsId=156640589)), 2024년 4월 공식 사이트 `www.krds.go.kr`을 통해 가이드라인·디자인 토큰·컴포넌트 라이브러리(Figma)·HTML 마크업을 일반 공개했습니다. 영문명은 **Korea Design System / Korea Republic Design System**으로 표기되며, 영문 자료에서는 *Pan-Government UI/UX Design System*으로 소개되기도 합니다 ([MOIS 영문 공지](https://www.mois.go.kr/eng/bbs/type002/commonSelectBoardArticle.do?bbsId=BBSMSTR_000000000022&nttId=118313)).

KRDS의 적용 대상은 **대한민국 정부 상징(Government Symbol)을 사용하는 모든 기관**의 웹·모바일 웹·앱입니다 — 중앙 행정기관, 소속기관, 공공기관, 지방자치단체가 포함되며, 시스템의 목적은 (1) 디지털 약자(고령자·장애인·저시력 사용자)를 포함한 모두에게 동일한 사용 경험을 제공하고, (2) 디자이너와 개발자가 같은 토큰·컴포넌트를 공유함으로써 공공 서비스의 **품질 편차를 줄이는 것**입니다 ([Design Compass — KRDS 소개](https://designcompass.org/2024/04/17/krds/), [Design Compass EN — Launch announcement](https://designcompass.org/en/2025/01/22/krds-start/)). 정책 맥락에서는 **「국가정보화 기본법」, 「장애인차별금지 및 권리구제 등에 관한 법률(장차법)」, 「웹 접근성 국가표준(KWCAG 2.1 / KS X OT 0003)」**이 공공기관 웹에 WCAG 2.1 AA 동등 이상의 접근성을 법적으로 요구하고 있으며 ([TPGi — South Korea Disability Discrimination Act](https://www.tpgi.com/south-koreas-disability-discrimination-act-kiosk-web-mobile-accessibility/), [AAAtraq — Digital Accessibility in South Korea](https://aa.aaatraq.com/news/2025/08/evolving-digital-accessibility-south-korea)), KRDS는 그 기술적 구현 표준 역할을 담당합니다.

비교 좌표는 분명합니다 — KRDS는 영국의 **[GOV.UK Design System](https://design-system.service.gov.uk/)**, 미국의 **[U.S. Web Design System (USWDS)](https://designsystem.digital.gov/)**, 싱가포르의 **[Singapore Government Design System](https://www.designsystem.tech.gov.sg/)**와 같은 계보에 속하는 **국가 단위 공공 디자인 시스템**입니다. 한국의 이전 표준(과거 "전자정부 표준프레임워크 UI 가이드", 각 부처 개별 가이드)을 통합·승계하며, 디자인 토큰 / 컴포넌트 / 마크업이 한 곳에서 공개·버전 관리된다는 점이 차이입니다 ([HEROPY.DEV — KRDS 소개](https://www.heropy.dev/s/68), [나무위키 — 범정부 UI/UX 디자인 시스템](https://namu.wiki/w/%EB%B2%94%EC%A0%95%EB%B6%80%20UI/UX%20%EB%94%94%EC%9E%90%EC%9D%B8%20%EC%8B%9C%EC%8A%A4%ED%85%9C)).

KRDS가 거부하는 것: 정부 사이트마다 다른 표기와 배치(이전의 전자정부 사이트 파편화), 마케팅 톤의 카피(공공 서비스는 권유 대상이 아닙니다), 시각적 화려함을 통한 신뢰 연출(과한 그라데이션 / 일러스트 / 모션). 거부하지 않는 것: 가독성·예측 가능성·접근성. 정부 블루 `#256EF4`는 그래서 "정부의 색"이 아니라 "행위(action)의 색"으로 기능합니다 — 단 하나의 버튼이 사용자가 무엇을 해야 하는지를 결정하도록.

### Principles

1. **접근성 우선 (Accessibility First).** KWCAG 2.1 AA / WCAG 2.1 AA가 법적 의무이며, KRDS는 토큰 단계부터 색대비 4.5:1(매직넘버 50), 키보드 탐색, 스크린 리더 보조 텍스트, focus 가시성(4px halo)을 강제합니다. 일반 모드와 선명한 화면 모드 두 토큰 레이어를 동시에 운영합니다. *UI implication:* 어떤 컴포넌트도 a11y 검수 없이 §4에 추가되지 않으며, color-only로 의미를 전달하는 패턴은 반려됩니다.
2. **일관성 (Consistency).** 같은 행위는 모든 정부 사이트에서 같은 형태로 — Primary 버튼은 어디서나 `#256EF4`이고, 높이와 모서리와 글자 크기는 크기 단계를 따릅니다: xlarge 64px / 8px / 19px, large 56px / 8px / 19px, medium 48px / 6px / 17px. *UI implication:* 부처별 / 사이트별 커스텀 컬러·라운드·폰트를 새로 만들지 않습니다. 브랜드 표시가 필요한 경우 헤더의 운영기관 식별자(`component_02_02`) 슬롯에 한정.
3. **명료성 (Clarity).** 한 화면이 하나의 결정을 안내해야 합니다. Primary 버튼은 한 화면에 하나, 양식 라벨은 명사형 1개, 검증 오류는 무엇 / 왜 / 어떻게 셋을 모두 제공. *UI implication:* "확인 / 취소 / 다음 / 이전"이 모두 같은 위계로 떠 있는 화면은 위계 재배치가 필요합니다.
4. **안정성 (Predictability).** 정부 서비스는 처음 방문하는 사용자가 다수입니다 — 사이트마다 학습 곡선이 다시 시작되면 안 됩니다. 위치(헤더 / GNB / 푸터), 컴포넌트(버튼·입력·표·페이지네이션), 패턴(검색 / 신청 / 조회 / 결과)이 사이트를 옮겨도 동일하게 작동해야 합니다. *UI implication:* "신선한" 인터랙션, 비표준 컨트롤, 가독성을 희생한 시각 강조는 거부됩니다.
5. **사용자 중심 (User-Centred).** "공급자(부처)의 업무 구조"가 아니라 **시민이 하려는 행위**를 기준으로 정보를 정렬합니다. KRDS의 컴포넌트 카테고리가 "아이덴티티 / 탐색 / 레이아웃 및 표현 / 액션 / 선택 / 피드백 / 도움 / 입력 / 설정 / 콘텐츠 / 모바일"로 구성된 것이 그 증거 — 모두 사용자가 하려는 행위 분류입니다. *UI implication:* IA 회의에서 "부서별로 묶자"가 아니라 "시민이 같은 시점에 함께 처리하는 일끼리 묶자"가 기준이 됩니다.

### Personas

*아래 페르소나는 KRDS가 공개적으로 지목하는 "디지털 약자 및 일반 시민" 사용자 군집을 기반으로 재구성한 가상의 인물입니다. 특정 개인을 지칭하지 않습니다.*

**김순자 (Kim Soon-ja), 68세, 대전.** 정부24에서 주민등록등본을 발급받고 국민건강보험공단 앱에서 진료 내역을 확인합니다. 노안으로 16px 본문은 자주 놓치기 때문에 헤더의 "글자·화면 설정"에서 130%로 키워 쓰며, 양식의 빨간 별표가 명확히 보이지 않으면 다음 단계로 넘어가지 못합니다. KRDS가 그를 위해 만든 것: 17px·1.5 line-height 기본 본문 + 130% 사용자 줌 + 충분한 색대비(매직넘버 50).

**박지훈 (Park Ji-hoon), 29세, 서울, 시각장애.** 스크린 리더(NVDA / VoiceOver)로 정부 사이트를 사용합니다. 본문 시맨틱이 망가져 있거나, 버튼이 `<div>`로 만들어져 있거나, focus 순서가 시각 순서와 다르면 즉시 페이지를 떠납니다. KRDS가 그를 위해 만든 것: `aria-*` 속성을 포함한 마크업, 키보드 fully navigable한 컴포넌트, 4px outline focus ring, 선명한 화면 모드.

**Sarah Kim, 34세, 미국 거주 한국 국적자.** 해외 거주 한국인 — 영문 인터페이스 옵션, plain English 안내문, 시간대 표시(KST)가 명확한 양식을 기대합니다. KRDS의 영문 모드(`English`)와 GOV.UK·USWDS 친화적인 명사형 라벨이 그의 학습 비용을 낮춥니다.

**이주임 (Lee Joo-im), 41세, 광역시 공무원.** 부처 웹사이트의 콘텐츠를 편집·게시하는 운영자. CMS에서 컴포넌트를 조립할 때 "어떤 버튼이 Primary인지", "어떤 배지가 status용인지"를 빠르게 결정할 수 있어야 합니다. KRDS는 그를 위해 11개 컴포넌트 카테고리(아이덴티티 / 탐색 / 레이아웃 및 표현 / 액션 / 선택 / 피드백 / 도움 / 입력 / 설정 / 콘텐츠 / 모바일)와 각 변형의 사용 가이드를 명시합니다.

**최민호 (Choi Min-ho), 22세, 모바일-only 사용자.** 데스크톱을 거의 사용하지 않는 청년 사용자. 정부 서비스도 스마트폰에서 끝내야 합니다. KRDS의 모바일 전용 컴포넌트 카테고리(`component_12_*` 8종 — 바텀시트 / 스낵바 / 탭바 / 뒤로가기 등)가 그를 위한 별도 시스템.

## Colors

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of pages, cards and fields
- `surface` (`#f4f5f6`): footer of the site, third button under the pointer
- `surface-primary` (`#ecf2fe`): second button, chosen chip, pale badge
- `surface-secondary` (`#eef2f7`): strip with the flag at the top, open question of an accordion

**Text**
- `foreground` (`#1e2124`): titles, words of the third button, notices
- `body` (`#464c53`): running text, names of fields, tabs that are not open
- `muted` (`#6d7882`): captions, words of what cannot be used; ground of a finished step
- `placeholder` (`#8a949e`): example inside an empty field
- `on-primary` (`#ffffff`): letters on blue, navy and the notice labels
- `secondary-text` (`#052b57`): word of the open tab, title of an open question

**Lines**
- `border-strong` (`#58616a`): edge of fields, checkboxes and the third button
- `hairline` (`#b1b8be`): edge of a card in a list and of a chip, line under tabs
- `divider` (`#cdd1d5`): lines of the top bar, edge of cards on the site and of tags; ground of what cannot be used

**Accents**
- `primary` (`#256ef4`): main button, checked box, edge of what is chosen, ring of keyboard focus
- `primary-hover` (`#0b50d0`): main button under the pointer; words of the second button and of badges
- `primary-deep` (`#083891`): main button while pressed
- `secondary-strong` (`#063a74`): bar under the open tab, square of the current page number

**Status**
- `danger` (`#de3412`): label of an urgent notice, edge of a field with an error
- `success` (`#228738`): label of a safety notice
- `information` (`#0b78cb`): label of a notice that informs

### Brand

- **Government Blue** (`#256EF4`): Primary brand color — buttons, active links, primary CTA, focus rings.
- **Primary Deep** (`#0B50D0`): Primary text on light surface, secondary-button text, the main button under the pointer. Pressed it is `#083891`.
- **Navy** (`#346FB2`): Secondary brand color — side menu, segmented controls, header secondary.
- **Government Red (Point)** (`#D63D4A`): Restricted accent — emphasis badges, critical alerts only.

### Surface & Background

- **Page Background** (`#FFFFFF`): The primary page background — card and input default canvas.
- **Subtle Surface** (`#F4F5F6`): Table headers, gray subtle surfaces.
- **Divider** (`#E6E8EA`): Light dividers.

### Foreground (Text)

- **Body Text** (`#1E2124`): Primary body text and H1 headlines.
- **Subtle Text** (`#464C53`): Running text, field names, inactive GNB items. The example inside an empty field is lighter, `#8A949E` (Gray 40).
- **Caption Text** (`#6D7882`): Captions, meta, helper text.

### Semantic

- **Danger / Critical** (`#DE3412`): Validation errors, required-field errors, immediate alerts.
- **Warning** (`#FFB114`): Warning badge backgrounds (use `#9E6A00` for text-on-light contrast).
- **Success** (`#228738`): Confirmation, completed states.
- **Information** (`#0B78CB`): Informational panels, info icons.

---

### Standard Style — Full Token Scale

KRDS의 색상 시스템은 **표준형 스타일(Standard Style)** 기준으로 11단계 명도(5/10/20/30/40/50/60/70/80/90/95) × 8개 색상군(Gray, Primary, Secondary, Point, Danger, Warning, Success, Information) + Gray 0/100 (white/black)으로 구성됩니다. 각 토큰은 `--krds-color-light-<name>-<step>` 형태로 노출되며, 선명한 화면 모드는 `--krds-color-high-contrast-<name>-<step>`로 동일 의미를 다른 명도에 매핑합니다.

### Primary (Government Blue — 정부 청색)

| Step | Hex | Token | Role |
|------|------|-------|------|
| 5 | `#ECF2FE` | `--krds-color-light-primary-5` | Secondary 버튼 배경, 정보 패널 표면, 약한 강조 |
| 10 | `#D8E5FD` | `--krds-color-light-primary-10` | hover/selected 표면 |
| 20 | `#B1CEFB` | `--krds-color-light-primary-20` | divider, illustration 보조 |
| 30 | `#86AFF9` | `--krds-color-light-primary-30` | disabled-on-primary, 보조 그래픽 |
| 40 | `#4C87F6` | `--krds-color-light-primary-40` | 보조 액션 / 비활성 보더 |
| **50** | **`#256EF4`** | `--krds-color-light-primary-50` | **Primary 액션 — 버튼 배경, 활성 링크, 고른 항목. 정부의 행위(action) 컬러.** 열린 탭은 이 색이 아니라 글자 `#052B57`, 막대 `#063A74` |
| **60** | **`#0B50D0`** | `--krds-color-light-primary-60` | Primary text on light surface, Secondary 버튼 텍스트, 주 버튼 hover |
| 70 | `#083891` | `--krds-color-light-primary-70` | 강한 강조 텍스트, 주 버튼 pressed |
| 80 | `#052561` | `--krds-color-light-primary-80` | 진한 정보 컨테이너 |
| 90 | `#03163A` | `--krds-color-light-primary-90` | 다크 표면 |
| 95 | `#020F27` | `--krds-color-light-primary-95` | 다크 모드 본문 배경 |

### Secondary (Navy — 정부 회청)

세컨더리는 Primary와 보조를 맞추는 안정적인 네이비 톤으로, 사이드 메뉴·세그먼티드 컨트롤·헤더 보조 영역에 쓰입니다.

| Step | Hex | Role |
|------|------|------|
| 5 | `#EEF2F7` | 사이드 메뉴 배경 |
| 50 | `#346FB2` | secondary base |
| 60 | `#1C589C` | secondary action |
| 70 | `#063A74` | secondary text |
| 80 | `#052B57` | secondary heading |

### Gray (회색 — 텍스트 / 보더 / 표면)

| Step | Hex | Role | Token semantic |
|------|------|------|----------|
| 0 | `#FFFFFF` | Page / card / input 기본 배경 | `--krds-light-color-surface-white-static` |
| 5 | `#F4F5F6` | 표 헤더, gray subtle 표면 | `--krds-light-color-surface-gray-subtler` |
| 10 | `#E6E8EA` | divider 약 | — |
| 20 | `#CDD1D5` | **Disabled 표면 배경 / 보더 약** | input disabled bg |
| 30 | `#B1B8BE` | 카드·패널 보더 (subtle) | `--krds-color-border-gray-light` |
| 40 | `#8A949E` | bg-disabled, disabled badge, 빈 입력칸의 예시 | — |
| 50 | `#6D7882` | 보조 텍스트 (caption/meta) | — |
| 60 | `#58616A` | **표준 보더 (input·tertiary 버튼)** | `--krds-color-border-gray` |
| 70 | `#464C53` | 보조 텍스트 (입력칸 이름, GNB 비활성) | `--krds-color-text-subtle` |
| 80 | `#33363D` | 강한 텍스트 / divider |
| 90 | `#1E2124` | **본문 / H1 텍스트** | `--krds-color-text-basic` |
| 95 | `#131416` | 다크 표면 |
| 100 | `#000000` | 절대 검정 (사용 빈도 낮음) |

### System Colors (Semantic)

| Role | 50 (base) | 5 (subtle bg) | 70 (deep text) | Token |
|------|-----------|----------------|------------------|-------|
| **Danger / Critical** | **`#DE3412`** | `#FDEFEC` | `#8A240F` | `--krds-color-light-danger-*` |
| **Warning** | `#9E6A00` (text) / `#FFB114` (30, bg) | `#FFF3DB` | `#614100` | `--krds-color-light-warning-*` |
| **Success** | **`#228738`** | `#EAF6EC` | `#285D33` | `--krds-color-light-success-*` |
| **Information** | `#0B78CB` | `#E7F4FE` | `#085691` | `--krds-color-light-information-*` |
| **Point (Accent — 정부 적색)** | `#D63D4A` | `#FBEFF0` | `#7A1F26` | `--krds-color-light-point-*` |

— Danger는 입력 검증·필수 오류·즉시 알림에 사용 (`border 2px solid #DE3412`).
— Warning은 노란색 톤이지만 텍스트로 쓰일 때는 콘트라스트 확보를 위해 `#9E6A00`(warning-50). 배경 50단계 `#FFB114` 위 텍스트는 `#1E2124`로 사용.
— Point(정부 적색)는 강조 배지·중요 알림에 매우 제한적으로 사용 (Select error 보더가 이 컬러: `#AB2B36`).

### Focus

- **Focus Ring**: `--krds-box-shadow-outline: 0 0 0 0.4rem #256EF4` (4px outline halo). 모든 인터랙티브 요소(버튼·input·select·체크박스·라디오·링크)에 일관 적용. 인셋 버전 `--krds-box-shadow-outline-inset: inset 0 0 0 0.2rem #256EF4`도 함께 정의.
- 정부 사이트는 키보드 사용자(스크린 리더 / 보조기기 사용자)가 첫 번째 사용자 그룹이므로 focus 가시성은 타협 항목이 아닙니다.

### 매직 넘버 (Magic Number)

KRDS 컬러 팔레트는 명도 단계 간 차이를 **WCAG 대비율과 직접 매핑**합니다:
- 매직넘버 40 → 3:1
- 매직넘버 50 → 4.5:1 (AA normal text 통과 기준)
- 매직넘버 70 → 7:1 (AAA)
- 매직넘버 90 → 15:1

이 매핑 덕분에 디자이너는 "primary-50 위 gray-0" 같은 조합을 선택하면 즉시 대비율을 보장받습니다.

## Typography

### Font evidence boundary

| Evidence class | Resolution |
|---|---|
| Official product-use | KRDS 공식 typography foundation이 `Pretendard GOV`를 기본 서체로 지정합니다. |
| Live surface-use | `krds.go.kr`의 첫 화면과 타이포그래피 페이지가 한글, 영문, 숫자를 모두 이 서체로 그립니다(2026-12-29에 다시 확인). |
| Official distributed asset | KRDS가 공식 웹폰트와 구현 자산을 공개합니다. |
| Declared-only | 기관 확장용 고딕 계열 예시는 현재 KRDS 기본 제품 사용으로 승격하지 않습니다. |
| Unresolved | 개별 도입 기관의 자체 서체는 해당 기관 surface를 별도로 검증하기 전에는 미확정입니다. |

Specimen availability is separate from family truth: 공식 자산을 로드할 수 있을 때만 실제 specimen을 렌더합니다.

### Font Family
- **Primary**: `"Pretendard GOV", "Pretendard", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`
- **설계 원칙**: KRDS 전용 빌드인 **Pretendard GOV**는 라이선스가 명확하고(오픈 폰트), 한글·라틴·기호의 메트릭이 균일하여 정부 문서에서 자주 발생하는 혼용 표기(예: "민원 24", "행정 API")가 정렬·자간 어긋남 없이 표현됩니다. 라이브 페이지에서 `--krds-font-family-base: Pretendard GOV`로 확인됨.
- **확장형 스타일** (자체 폰트를 가진 기관의 경우): 노토 산스 / 나눔 고딕 / 스포카 한 산스 등 고딕 계열만 허용. 자체 폰트가 고딕이 아니면 본문·제목에 사용 금지.

### 3-Layer Type Scale

KRDS는 **Display / Heading / Body** 3계층 + Navigation / Label 시멘틱 토큰으로 구성됩니다. 모두 line-height 150%, regular 400 / bold 700 두 두께만 사용.

**Display** (마케팅 / 배너 전용 — 본문 사용 금지)

| Style | PC | Mobile | Weight | Letter-spacing |
|-------|----|---------|--------|------------------|
| Display Large | 60px | 44px | 700 | 1px |
| Display Medium | 44px | 32px | 700 | 1px |
| Display Small | 36px | 28px | 700 | 1px |

**Heading** (H1~H5)

| Style | PC | Mobile | Weight | Letter-spacing | 적용 |
|-------|----|---------|--------|------------------|------|
| Heading xlarge | **40px** | **28px** | 700 | 1px | H1 — 페이지 / 섹션 최상위 제목 |
| Heading large | 32px | 24px | 700 | 1px | H1 (좁은 페이지) / H2 |
| Heading medium | 24px | 22px | 700 | 0 | H2 / H3 |
| Heading small | 19px | 19px | 700 | 0 | H3 / H4 |
| Heading xsmall | 17px | 17px | 700 | 0 | H4 / H5 |
| Heading xxsmall | 15px | 15px | 700 | 0 | H5 |

**Body** (본문 — bold / regular 각 4단계)

| Style | Size | Weight | 적용 |
|-------|------|--------|------|
| Body large bold / large | 19px | 700 / 400 | 강조 본문 / 핵심 카피 |
| Body medium bold / **medium** | 17px | 700 / **400** | **표준 본문 (`<body>` 기본)** |
| Body small bold / small | 15px | 700 / 400 | 캡션 / 보조 / 작은 라벨 |
| Body xsmall bold / xsmall | 13px | 700 / 400 | 주석 / 메타 / 푸터 |

**Semantic Role Tokens** (Navigation / Label)

| Role | Style | PC | Weight |
|------|-------|----|---------|
| Navigation | title-large | 24px | 700 |
| Navigation | title-small | 19px (mobile 17) | 700 |
| Navigation | depth-medium-bold / depth-medium | 17px | 700 / 400 |
| Navigation | depth-small-bold / depth-small | 15px | 700 / 400 |
| Label (button / input / radio / checkbox) | large / medium / small / xsmall | 19 / 17 / 15 / 13 | 400 |

### Principles
- **두 굵기 원칙**: Regular(400)와 Bold(700)만 (`--krds-font-weight-regular`, `--krds-font-weight-bold`). Medium 단계 없음 — 정부 문서 톤의 절제.
- **17px가 본문 기본**: 일반적인 14~16px보다 살짝 큰 17px를 기본 본문으로 채택해 노안·저시력 사용자 가독성을 우선 (Pretendard GOV가 다른 서체 대비 작아 보이기 때문에 의도적으로 +1px).
- **줄간격 1.5 (150%)**: WCAG 1.4.12 Text Spacing AA를 준수해 모든 텍스트 line-height는 150% 이상.
- **사용자 직접 확대**: `--krds-zoom-{small, medium, large, xlarge, xxlarge} = 0.9 / 1 / 1.1 / 1.3 / 1.5`. 헤더의 "글자·화면 설정"에서 최대 150%까지 확대 가능. 브라우저 줌과 별개의 1차 컨트롤.
- **letter-spacing 0 (Display, Heading xlarge와 large만 1px)**: 자간을 인위적으로 좁히지 않음 (`--krds-letter-spacing-none: 0rem`). 한글 가독성 우선.
- **rem 단위 기본**: 모든 토큰이 `rem` 단위. `font-size-base: 62.5%`로 1rem = 10px로 설정해 px↔rem 환산이 자명.

위 표는 2026-12-29에 [KRDS 타이포그래피 페이지](https://www.krds.go.kr/html/site/style/style_03.html)에서 다시 읽었습니다. 크기와 굵기는 7월과 같고, Heading xlarge와 large의 자간 1px만 바로잡았습니다.

### Brand face, substitute, safe default

- **Brand face:** Pretendard GOV. Pretendard를 바탕으로 공공기관의 접근성과 가독성에 맞춰 만든 서체이고, SIL Open Font License 1.1로 공개되어 그대로 설치해 쓸 수 있습니다.
- **Substitute, not the brand face:** 구글 폰트만 쓰는 도구에서는 Asta Sans가 가장 가깝습니다(너비 -2.1%, 진하기 같음). KRDS가 확장형 스타일에 직접 추천하는 노토 산스(Noto Sans KR)는 4% 넓고 커서 17px 대신 16px로 써도 됩니다.
- **Safe default (not the brand face):** none listed; Pretendard GOV를 그대로 설치하세요.

## Layout

### Columns and margins

- www.krds.go.kr/html/site/index.html, 1440 wide: content 1200px; 120px from the edge; 80px between blocks; pictures covered 34% of the page when it was read
- www.krds.go.kr/html/site/index.html, 390 wide: content 358px; 16px from the edge; 64px between blocks; pictures covered 40% of the page when it was read

### Pictures

- Drawing, in Topic card of krds.go.kr, desktop: Flat shapes and small diagrams in three greys with a blue tint, without people or photos.
- Drawing, in banner of the home page: A drawing in depth on dark blue: a pyramid and blocks on a grid, lit in bright blue. It is the darkest thing on the site.

### Spacing System — 8-Point Grid

`--krds-padding-*` 스케일 (라이브 토큰):

| Token | Value | Use |
|-------|-------|-----|
| padding-1 | 2px | hairline 간격 |
| padding-2 | 4px | 아이콘 inner padding |
| padding-3 | 8px | 배지·태그 padding |
| padding-4 | 10px | xsmall button padding |
| padding-5 | 12px | small button padding |
| padding-6 | 16px | input padding / info panel vertical |
| padding-7 | 20px | large button padding |
| padding-8 | 24px | **표준 콘텐츠 padding / gutter** |
| padding-9 | 32px | 섹션 간 여백 |
| padding-10 | 40px | **모달 padding** |

모든 값이 8-pt grid의 배수(2/4/8/16/24/32/40) 또는 KRDS 보조 단위(10/12/20). 컴포넌트 내부 패딩은 padding-6 (16px), padding-8 (24px), padding-10 (40px)이 표준.

### Grid & Container — Breakpoints

| Name | Viewport | Columns | Gutter | Screen Margin |
|------|----------|---------|--------|----------------|
| small | 360px~ | 4 | 16px | 16px |
| medium | 768px~ | 8 | 16px | 24px |
| **large** | **1024px~** | **12** | **24px** | **24px** |
| xlarge | 1280px~ | 12 | 24px | 24px |

- 데스크톱: **콘텐츠 영역 최대 1200px** (`--krds-contents-size`), 가운데 정렬, 좌우 24px gutter — 1248px 디바이스 이상에서 폭 고정, 미만에서는 비례 축소
- 표준형 스타일은 xsmall(<360px)를 최적화 대상에서 제외
- 확장형 스타일 (자유 폭): 3~6단계 브레이크포인트로 가변, 단 컬럼/가터/마진 규칙은 동일

### Sub-page Layout

브레이크포인트 large 이상에서 다음 5 영역으로 구성:
1. **Header** — GNB + 유틸리티 (글자·화면 설정 / 검색 / 전체메뉴)
2. **Left menu (선택)** — 사이드 메뉴 (깊은 IA)
3. **Main contents** — 본문 (콘텐츠 내 탐색 anchor 포함)
4. **Right menu (선택)** — 콘텐츠 내 탐색 (플로팅) / 도움 패널 (slide-in)
5. **Footer** — 운영기관 식별자 + 정책 링크 + 면책 + 공식 배너

### Whitespace Philosophy
- **밀도 < 여백**: 정부 사이트는 한 화면에 많은 정보를 보여줘야 하지만, KRDS는 그 안에서도 **충분한 vertical rhythm**을 유지합니다. 섹션 간 64~80px (padding-9 + padding-10 조합)의 여백이 시각적 피로를 줄입니다.
- **그림자보다 보더**: 영역 분리는 거의 항상 1px 보더(`#58616A` 강 / `#B1B8BE` 약 / `#CDD1D5` 부드러움)와 라운드로 처리. 그림자는 모달 / 드롭다운 / 툴팁에 쓰고, 긴급 공지 카드에 옅게 하나 더 둡니다.
- **GNB 56px / x-large CTA 64px**: 헤더 높이와 핵심 액션 높이가 비례 — 누르기 쉬운 크기를 우선.

### Border Radius Scale (라이브 토큰)
- 2px (`--krds-radius-xsmall1/2/3`): xsmall input / 미세 요소
- 4px (`--krds-radius-small1/2/3`): 배지 / xsmall 버튼
- 6px (`--krds-radius-medium1/2`): small·medium 버튼 / small select
- 8px (`--krds-radius-medium3/4`): **표준 라운드** — 패널 / 카드 / large·xlarge 버튼 / 표준 input
- 10px (`--krds-radius-large1/2`): xlarge input (검색)
- 12px (`--krds-radius-xlarge1/2`): **모달**
- 1000px (`--krds-radius-max`): 원형 컨트롤 / pill 태그

### Basic Patterns (KRDS 기본 패턴)

KRDS는 컴포넌트보다 상위 단위로 **12개 기본 패턴(Basic Patterns)**을 공식 운영합니다 — 컴포넌트 조합으로 반복되는 핵심 과업을 수행하는 인터페이스 세트입니다 ([기본 패턴 summary](https://www.krds.go.kr/html/site/global/global_summary.html)). 모든 패턴은 페이지 레이아웃 구성 규칙으로 작동하며, "사용성·접근성·인터랙션 가이드·플랫폼 고려사항"을 함께 명시합니다.

| # | 패턴 | URL | 1-line purpose |
|---|------|-----|----------------|
| 1 | 개인 식별 정보 입력 | `global/global_01.html` | 성명·생년월일·연락처 등 PII 수집 — 수집 필요성·목적 명시 + 접근 가능한 입력 방식 |
| 2 | 도움 (Help) | `global/global_02.html` | 사용자 숙련도에 맞춰 인터페이스 작동·과업 플로 안내를 제공 |
| 3 | 동의 (Consent) | `global/global_03.html` | 약관 열람·동의 표시 + 안내 정보 확인 인터페이스 |
| 4 | 목록 탐색 | `global/global_04.html` | 관련 데이터를 리스트로 구성 — 일관된 포맷 + 특정 항목에 대한 액션 |
| 5 | 사용자 피드백 | `global/global_05.html` | 화면·기능에 대한 평가·민원·제안을 주 과업을 방해하지 않고 수집 |
| 6 | 상세 정보 확인 | `global/global_06.html` | 상세 페이지의 콘텐츠 구조·시각 위계·복수 콘텐츠 포맷 표시 표준 |
| 7 | 오류 (Error) | `global/global_07.html` | 시스템 과업 실패 시 표시 방식·사용성·접근성 요건 |
| 8 | 입력폼 (Input Form) | `global/global_08.html` | 1개 이상의 입력 컨트롤로 구성된 데이터 입력·전송 섹션 |
| 9 | 첨부파일 | `global/global_09.html` | 다운로드 가능한 첨부 파일 표시 — 링크 유형·접근성·인터랙션 |
| 10 | 필터링·정렬 | `global/global_10.html` | 사용자 속성·기준에 따라 데이터 항목을 선택적으로 표시·정렬 |
| 11 | 확인 (Confirmation) | `global/global_11.html` | 되돌릴 수 없는 결과를 가진 행위 직전에 의도 재확인 다이얼로그 |
| 12 | 모바일 알림 | `global/global_12.html` | 푸시 알림 / 인앱 알림 / 알림 센터 — 서비스 변경·진행 안내 |

§4 컴포넌트(버튼·입력·셀렉트·모달 등)는 위 12개 패턴의 빌딩 블록이며, 페이지 레이아웃은 패턴 단위로 구성됩니다 — 예: 신청 페이지 = `입력폼 + 첨부파일 + 확인 + 오류` 패턴 결합.

### Service Patterns (KRDS 서비스 패턴)

기본 패턴이 페이지 단위 컴포지션이라면 **서비스 패턴 5종**은 **사용자 여정(user-journey blueprint)**입니다 — 시민이 정부 디지털 서비스를 이용하는 전형적 시나리오를 단계별로 정의합니다 ([서비스 패턴 summary](https://www.krds.go.kr/html/site/service/service_summary.html)).

| # | 패턴 | URL | Journey nodes |
|---|------|-----|----------------|
| 1 | **방문 (Visit)** | `service/service_01_01.html` | 정보 탐색 → 정보 이해 → 이동(외부 서비스 / 내부 IA). 첫인상이 형성되는 메인 화면에서 시작. |
| 2 | **검색 (Search)** | `service/service_02_01.html` | 검색어 입력 → 결과 개수 확인 → 목록 탐색 → 결과 활용 → 재검색 / 상세검색 → 종료. 7단계. |
| 3 | **로그인 (Login)** | `service/service_03_01.html` | 로그인 방식 선택 (지식·소유·생체·다요소) → 정보 입력 → 완료 → 로그아웃(사용자 / 자동 만료). |
| 4 | **신청 (Application)** | `service/service_04_01.html` | 대상 탐색 → 다단계 양식 작성 (자동입력·임시저장·첨부) → 확인 → 처리 결과 추적. 복지 / 세액 / 발급 / 예약 포함. |
| 5 | **정책정보 확인** | `service/service_05_01.html` | 정책 상세 검토 → 관련 자료 참조(보고서·매뉴얼·법령). 신규 / 갱신 자료 구분. |

서비스 패턴은 **3단계 준수 수준 (필수 / 권장 / 우수)** 체크리스트로 평가됩니다 — 모든 정부 사이트는 최소 "필수" 항목을 충족해야 합니다.

### Responsive Behavior

#### Breakpoints (재확인)
| Name | Width | Key Changes |
|------|-------|-------------|
| small | 360px+ | 단일 컬럼 4-grid, 16px gutter, GNB → 햄버거 메뉴 |
| medium | 768px+ | 2~3열 그리드 8-grid, 16~24px gutter |
| large | 1024px+ | 풀 GNB, 최대 1200px 컨텐츠 폭, 12-grid |
| xlarge | 1280px+ | 동일 1200px 컨텐츠 유지 (좌우 여백 증가) |

#### Touch Targets (라이브 측정)
- Primary CTA xlarge: **64px** 높이 (양식 제출 등 핵심 액션)
- Primary CTA large: 56px / medium: 48px / small: 40px / xsmall: 32px
- 입력 필드 large: 56px / xlarge: 80px (검색)
- 셀렉트 large: 56px / medium: 48px / small: 40px
- 모바일 탭바 / 바텀시트 높이: 별도 모바일 카테고리에서 정의

#### Mobile-specific Components
KRDS는 `component_12_*` 카테고리에 모바일 전용 컴포넌트 8종을 운영합니다: 뒤로가기 / 바텀시트 / 수량토글 / 토스트 / 스낵바 / 탭바 / 스플래시 스크린 / 범위 슬라이더. 모바일 컨텍스트의 인터랙션을 별도 시스템으로 인정.

#### Image Behavior
- 콘텐츠 일러스트 / 사진은 1200px 컨테이너 안에서 풀-블리드 또는 16:9 / 4:3 비율
- 아이콘은 16 / 20 / 24px 그리드 (`--krds-icon--size-{xsmall..xlarge} = 1.6/1.6/2/2.4/2.4rem`)
- 접근 가능한 미디어 (`component_11_01.html`)는 캡션 / 자막 / 음성 해설 슬롯 명시

## Elevation & Depth

KRDS는 별도 elevation 페이지(`style_08.html`)를 두지만 실제 사용은 4단계로 제한됩니다.

| Level | Treatment | Use |
|-------|-----------|-----|
| Flat (0) | 그림자 없음 | 페이지 콘텐츠, 카드, 패널, 입력, 버튼 — 거의 모든 표면 |
| Border-only (1) | `1px solid #B1B8BE` 또는 `#CDD1D5` | 카드 / 표 / 입력 — 영역 분리는 보더로 |
| Drop (2) | `0 0.2rem 0 0 rgba(0,0,0,a1), 0 0.4rem 0.8rem 0 rgba(0,0,0,a2)` | 드롭다운, 툴팁 |
| Modal (3) | 동일 + 12px radius + 백드롭 black/0.5 fade | 모달 다이얼로그만 |
| Focus halo | `0 0 0 4px #256EF4` (focus ring — depth는 아니지만 z-stack 최상위) | 모든 인터랙티브 |

**그림자 철학**: 정부 사이트는 "층위가 많아 보이는" 화면을 피합니다. 시각적 평탄성(visual flatness)이 신뢰감과 예측 가능성을 만든다는 가정 — Material식 elevation 6단계가 아니라 사실상 0/1/2/3 4단계로 충분합니다.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.focus`: `0 0 0 0.4rem #256ef4`
- `shadow.modal`: `0 0.2rem 0 0 rgba(0,0,0,0.1), 0 0.4rem 0.8rem 0 rgba(0,0,0,0.1)`

## Motion & Easing

**Durations** (라이브 페이지에서 측정된 `--krds-transition-*` 토큰 기준):

| Token | Value | Use |
|---|---|---|
| `motion-instant` | 0ms | 토글 / 체크박스 상태 변경 |
| `motion-base` | **0.4s ease-in-out** (`--krds-transition-base`) | KRDS 표준 전환 — 드롭다운, 메뉴, 패널 열고 닫기, 백드롭 |
| `motion-fade` | **opacity 0.4s linear** (`--krds-transition-fade`) | 단순 opacity fade (모달 진입, 토스트) |
| `motion-collapse` | **max-height 0.4s ease** (`--krds-transition-collapse`) | 아코디언·디스클로저 max-height 전환 |
| `motion-collapse-width` | **width 0.4s ease** (`--krds-transition-collapse-width`) | 사이드 메뉴 폭 전환 |

**Easings:**

| Token | Curve | Use |
|---|---|---|
| `ease-in-out` | KRDS 기본 | 모든 양방향 전환 (열기·닫기) |
| `ease` | 접힘 / 펼침 height/width 변화 | 아코디언 / 디스클로저 / 사이드 메뉴 |
| `linear` | opacity fade | 페이드 전용 |

**모션 자세 (Motion stance).** **스프링·바운스·오버슈트는 KRDS에서 금지됩니다.** 정부 서비스는 "재미있는" 인터랙션을 통해 신뢰를 얻지 않습니다 — 사용자가 자신이 무엇을 했는지 즉시 / 예측 가능하게 / 차분하게 알 수 있어야 합니다. 모든 전환은 400ms 안에 끝나고, easing은 ease-in-out / ease / linear 셋으로 충분합니다. **`prefers-reduced-motion: reduce`** 사용자에게는 모든 `motion-*` 토큰이 0ms로 축소되며, 페이드 / 슬라이드 / 접힘 모두 즉시 전환됩니다. 이 규칙은 a11y 권고가 아니라 KRDS의 기본 동작입니다 (정부 서비스 사용자 중 전정기관 민감성·인지장애 보유자 비율이 일반 사이트보다 높습니다).

**Signature motions.**

1. **메뉴 / 드롭다운 열기·닫기.** `400ms / ease-in-out`로 opacity + transform translateY(-4px → 0). 백드롭 없음 (full-page 모달이 아니므로). 닫힐 때 동일 시간 / 역방향.
2. **아코디언·디스클로저.** max-height `400ms / ease` 전환. 콘텐츠 fade 없음 — height 변화만으로 충분하고, fade를 더하면 글자가 흐려져 가독성이 손해.
3. **모달 진입.** opacity fade 400ms linear + 백드롭 동시 fade (black/0.5). transform 사용하지 않음 (성능 우선 / 미감 절제). 모달 자체는 12px radius `--krds-radius-xlarge1`.
4. **사이드 메뉴 폭 변경.** width `400ms / ease` (`--krds-transition-collapse-width`).
5. **Reduce motion.** 모든 위 전환이 0ms 즉시. 백드롭은 그대로 표시되되 fade 없이 즉시 가시화.

## Components

KRDS 컴포넌트는 5단계 크기 토큰(xsmall/small/medium/large/xlarge)을 공유하며 모든 변형이 `aria-disabled` / 키보드 포커스 / 4px focus-ring halo를 기본 제공합니다. 각 variant 블록은 default 크기(Button=medium, Input=large, Select=large)의 측정값을 기준으로 하고, 크기 스케일은 표/프로즈로 보조합니다. 공개된 React 스토리북은 버튼을 large(56px)로 그립니다.

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Top bar of krds.go.kr, desktop

Small links at the right, the emblem and a search below them, then one row of bold menu words with chevrons between two thin lines.

- part: 1440px × 170px · pad 12.8px 0px 1px · gap 8px · fill canvas · line 0 | 0 | 1px solid divider | 0
  - row: gap 1px · set in 1112.2px 123px
    - icon (globe, regular): 14px × 14px · foreground
    - text "English": body-small · foreground
    - rule: 1px × 16px · divider · 15px after the one before
    - icon (own shape): 13px × 12px · foreground · 16.5px after the one before
    - text "글자·화면 설정": body-small · foreground
  - row: pushed apart · set in 120px 132px
    - logo (combined): 132px × 39.5px
    - column: gap 5px
      - icon (search, regular): 15.5px × 15.5px · foreground · centre
      - text "통합검색": heading-xsmall · foreground · centre
  - box: full × 58px · pad 0px 270.6px 0px 136px · gap 51px · row · fill canvas · line 1px solid divider | 0 | 1px solid divider | 0 · 16.8px after the one before
    - 7 × row: gap 12px
      - text "시작하기 | 디자인 스타일 | 컴포넌트 | 기본 패턴 | 서비스 패턴 | 소식·소통 | KRDS 소개": heading-small · body
      - icon (chevron-down, light): 13px × 8.5px · body

### Topic card of krds.go.kr, desktop

One of three beside each other: a flat drawing in grey blues on top, a bold title with a chevron and two lines of text in a thin-edged box below. 3 stand beside each other, 24px apart.

- part: 384px × 340.5px · fill canvas · corner 12px
  - picture (drawing: shapes on grey blue, wide, by the company): full × 180px · corner 12px 12px 0px 0px
  - box: full × 160.5px · pad 31.3px 33px 33.8px · gap 16px · line 0 | 1px solid divider | 1px solid divider | 1px solid divider · corner 0px 0px 12px 12px
    - row: gap 11px
      - text (topic): heading-small · foreground
      - icon (chevron-right, light): 10px × 16px · foreground
    - text (text of the topic): body-medium · body · 2 lines

### Urgent notices, KRDS component

White cards with a thin edge and a soft shadow. The label at the left has the colour, a sign and a word: red for danger, green for safety, blue for information. The notice itself is bold and black.

- part: 390px × 247px · pad 16px · gap 10px
  - box: full × 65px · pad 0px 21px 0px 13px · gap 16px · pushed apart after 2 · row · fill canvas · line 1px solid divider · corner 10px · shadow rgba(0, 0, 0, 0.05) 0px 0px 2px 0px, rgba(0, 0, 0, 0.08) 0px 4px 8px 0px
    - box: 65.9px × 39px · content in the middle · gap 6px · row · fill danger · corner 6px
      - icon (siren, fill): 17px × 16.5px · canvas
      - text "긴급": heading-xxsmall · canvas
    - text (notice): heading-xsmall · foreground
    - icon (chevron-right, light): 8.5px × 13px · foreground
  - box: full × 65px · pad 0px 21px 0px 13px · gap 16px · pushed apart after 2 · row · fill canvas · line 1px solid divider · corner 10px · shadow rgba(0, 0, 0, 0.05) 0px 0px 2px 0px, rgba(0, 0, 0, 0.08) 0px 4px 8px 0px
    - box: 65.9px × 39px · content in the middle · gap 6px · row · fill success · corner 6px
      - icon (triangle-alert, fill): 17px × 15px · canvas
      - text "안전": heading-xxsmall · canvas
    - text (notice): heading-xsmall · foreground
    - icon (chevron-right, light): 8.5px × 13px · foreground
  - box: full × 65px · pad 0px 21px 0px 13px · gap 16px · pushed apart after 2 · row · fill canvas · line 1px solid divider · corner 10px · shadow rgba(0, 0, 0, 0.05) 0px 0px 2px 0px, rgba(0, 0, 0, 0.08) 0px 4px 8px 0px
    - box: 65.9px × 39px · content in the middle · gap 6px · row · fill information · corner 6px
      - icon (info, fill): 17px × 17px · canvas
      - text "안내": heading-xxsmall · canvas
    - text (notice): heading-xsmall · foreground
    - icon (chevron-right, light): 8.5px × 13px · foreground

### Card in a list, KRDS component

One service or notice of a list. A pale badge, two buttons, each an icon with a word, a large title with a chevron, a line of text, the period, the second button at the right, and tags below a line.

- part: 370px × 350.5px · pad 27.3px 25px 25px · gap 12px · fill canvas · line 1px solid hairline · corner 12px
  - row: gap 3px · pushed apart after 1 · set in 0px 3px
    - box: 41.9px × 24px · content in the middle · row · fill surface-primary · corner 4px
      - text (kind): badge · primary-hover
    - icon (share-2, regular): 15px × 15px · foreground
    - text "공유하기": body-medium · foreground
    - icon (heart, regular): 17px × 15px · foreground · 23.5px after the one before
    - text "찜하기": body-medium · foreground · 1.5px after the one before
  - row: gap 10px · 19.2px after the one before
    - text (name of the service): list-title · foreground
    - icon (chevron-right, regular): 10px × 16px · foreground
  - text (short text): body-medium · body
  - row: gap 8px
    - text "신청 기간": heading-xsmall · foreground
    - text (period): body-medium · foreground
  - box: 107.7px × 56px · content in the middle · row · fill surface-primary · line 1px solid primary · corner 8px · right · 24.8px after the one before
    - text "신청하기": body-large · primary-hover
  - box: full × 49px · pad 17px 198.2px 0px 0px · gap 8px · row · line 1px solid divider | 0 | 0 | 0 · 16px after the one before
    - box: 56.9px × 32px · pad 4.6px 10px 4.9px · fill canvas · line 1px solid divider · corner round
      - text (tag): body-small · foreground
    - box: 56.9px × 32px · pad 4.6px 10px 4.9px · fill canvas · line 1px solid divider · corner round
      - text (tag): body-small · foreground

### Field with its name and help, KRDS component

The name stands above the box, the help with a round sign below it. The edge of the box is dark grey and the example inside is a lighter grey.

- part: 400px × 117px · gap 9px
  - text (name of the field): body-medium · body
  - box: full × 56px · pad 13.8px 16px · fill canvas · line 1px solid border-strong · corner 8px
    - text (example): body-large · placeholder
  - row: gap 5px · 7.8px after the one before
    - icon (circle-alert, regular): 14px × 14px · foreground
    - text (help): body-xsmall · body

### Checkboxes, KRDS component

Four states beside each other: at rest, checked, not usable, checked and not usable. Checked is filled with blue. What cannot be used is grey, and the last one keeps its check in a darker grey.

- part: 412px × 29.5px · pad 0px 0px 4.8px · gap 8px · row
  - box: 20px × 20px · fill canvas · line 1px solid border-strong · corner 4px
  - text "기본": body-medium · foreground
  - box: 20px × 20px · content in the middle · row · fill primary · line 1px solid primary · corner 4px · 20px after the one before
    - icon (check, bold): 10.5px × 9.5px · canvas
  - text "선택됨": body-medium · foreground
  - box: 20px × 20px · fill divider · line 1px solid placeholder · corner 4px · 20px after the one before
  - text "비활성화": body-medium · placeholder
  - box: 20px × 20px · pad 4.5px 0px 6.5px · content in the middle · row · fill divider · line 1px solid placeholder · corner 4px · 20px after the one before
    - icon (check, bold): 9.5px × 9px · placeholder
  - text "선택된 비활성화": body-medium · placeholder

### Chips to choose from, KRDS component

The chosen one has a pale blue ground, a blue edge and a small check; the others are white with a grey edge, and what cannot be chosen is filled with grey.

- part: 563.3px × 48px · gap 20px · row
  - box: 180.3px × 48px · content in the middle · gap 6px · row · fill surface-primary · line 1px solid primary · corner 6px
    - icon (check, bold): 13.5px × 12.5px · primary
    - text (chosen): body-medium · primary-hover
  - box: 171.3px × 48px · content in the middle · row · fill canvas · line 1px solid hairline · corner 6px
    - text (not chosen): body-medium · foreground
  - box: 171.6px × 48px · content in the middle · row · fill divider · line 1px solid hairline · corner 6px
    - text (cannot be chosen): body-medium · muted

### Tabs over the full width, KRDS component

Equal thirds over a grey line. The open one is navy with a thick navy bar; the others keep the same weight in grey.

- part: 600px × 56px · row
  - box: 200px × 56px · pad 12px 0px 0px · gap 12px · line 0 | 0 | 2px solid hairline | 0
    - text "타이틀 1": heading-small · secondary-text · centre
    - box: full × 4px · fill secondary-strong
  - box: 200px × 56px · pad 12px 4px 15.5px · line 0 | 0 | 2px solid hairline | 0
    - text "타이틀 2": heading-small · body · centre
  - box: 200px × 56px · pad 12px 4px 15.5px · line 0 | 0 | 2px solid hairline | 0
    - text "타이틀 3": heading-small · body · centre

### Steps of an application, KRDS component

Discs on one line, the number and the name below. A finished step is grey with a check, the current one is a blue ring around a blue dot, the next ones are pale.

- part: 1420px × 74px · pad 0px 214.9px 0.3px 0px · gap 12px
  - row: pushed apart after 2 · set in 1px 49.1px
    - 3 × box: 284px × 3px · fill muted
    - box: 20px × 20px · content in the middle · row · fill canvas · line 3px solid primary · corner round
      - box: 12px × 12px · fill primary · corner round
    - box: 20px × 20px · fill #e6e8ea · line 1px solid divider · corner round
  - row: gap 254px
    - 5 × text "1단계 | 2단계 | 3단계 | 4단계 | 5단계": body-xsmall · body
  - row: full · gap 215px · 0px after the one before
    - 5 × text (name of the step): heading-xxsmall · foreground
  - box: 20px × 20px · fill muted · line 1px solid muted · corner round · laid over at top 0px left 0px
  - app icon (check, bold, canvas on muted): 20px × 20px · corner round · laid over at top 0px left 0px
  - box: 20px × 20px · fill muted · line 1px solid muted · corner round · laid over at top 0px left 284px
  - app icon (check, bold, canvas on muted): 20px × 20px · corner round · laid over at top 0px left 284px
  - box: 20px × 20px · fill muted · line 1px solid muted · corner round · laid over at top 0px left 568px
  - app icon (check, bold, canvas on muted): 20px × 20px · corner round · laid over at top 0px left 568px
  - box: 284px × 3px · fill divider · laid under at top 8.5px right 283px

### Questions that open, KRDS component

Between two thin lines. The open question lies on a pale grey blue with round corners and turns navy; the closed ones are bold black words with a chevron.

- part: 370px × 273.5px · pad 9px 0px 25.8px · line 1px solid divider | 0 | 1px solid divider | 0
  - box: full × 57.5px · pad 0px 19.5px 0px 16px · pushed apart · row · fill surface-secondary · corner 10px 10px 0px 0px
    - text (question): heading-xsmall · secondary-text
    - icon (chevron-up, light): 13px × 8.5px · #33363d
  - box: full × 67px · pad 0px 16px 16.8px · fill surface-secondary · corner 0px 0px 10px 10px
    - text (answer): body-medium · foreground · 2 lines
  - row: pushed apart · set in 16px 19.5px · 23.3px after the one before
    - text (question): heading-xsmall · foreground
    - icon (chevron-down, light): 13px × 8.5px · #33363d
  - row: pushed apart · set in 16px 19.5px · 40px after the one before
    - text (question): heading-xsmall · foreground
    - icon (chevron-down, light): 13px × 8.5px · #33363d

### Pages of a list, KRDS component

Plain grey numbers in the middle, the current one white on a navy square with small round corners. Previous and next are written out beside a chevron.

- part: 1420px × 40px · content in the middle · gap 23px · row
  - icon (chevron-left, light): 8.5px × 13px · body
  - text "이전": body-medium · body · 6px after the one before
  - row: gap 38px · 31.1px after the one before
    - 3 × text "1 | 2 | 3": body-medium · body
  - box: 40px × 40px · pad 6.6px 0px 8px · fill secondary-strong · corner 6px
    - text (current page): heading-xsmall · canvas · centre
  - text (next page): body-medium · body
  - icon (ellipsis, thin): 15px × 3px · foreground · 27.6px after the one before
  - text (last page): body-medium · body
  - text "다음": body-medium · body · 26.2px after the one before
  - icon (chevron-right, light): 8.5px × 13px · body · 6px after the one before

### Tags that can be taken away, KRDS component

White pills with a pale edge, the word and a small cross on a pale disc. The same tag comes in three sizes.

- part: 236.2px × 40px · gap 8px · row
  - 3 × box: 73.4px × 40px · content in the middle · gap 3px · row · fill canvas · line 1px solid divider · corner round
    - text (tag): body-medium line 17px · foreground
    - icon (own shape): 13px × 13px · #33363d

### Main button and field

- Button "시작하기", 116 × 64px, desktop: hover: fill primary-hover; pressed: fill primary-deep; focus: fill primary-deep, shadow #256ef4 0px 0px 0px 4px, ring 2px solid.
- Button "시작하기", 116 × 64px, phone: pressed: fill primary-deep; focus: fill primary-deep, shadow #256ef4 0px 0px 0px 4px, ring 2px solid.

### Buttons

소스: `component_05_02.html`. 5단계 크기 × 6개 변형 = 30개 컴포넌트 슬롯.

**Primary**
- Background: `#256EF4`
- Text: `#FFFFFF`
- Border: 1px solid `#256EF4`
- Radius: 6px
- Padding: 0 16px
- Font: 17px / 400
- Hover: Primary 60 `#0B50D0` 배경
- Active: Primary 70 `#083891` 배경 (pressed)
- Disabled: Gray 20 `#CDD1D5` 배경 + Gray 50 `#6D7882` 텍스트 + cursor not-allowed
- Use: 핵심 액션 — "시작하기", "신청하기", "확인", "다음 단계" (한 화면당 1개 권장)

사이즈 스케일 (height / radius / padding / font):
- xsmall: 32px / 4px / 0 10px / 15px·400
- small: 40px / 6px / 0 12px / 15px·400
- medium (default): 48px / 6px / 0 16px / 17px·400
- large: 56px / 8px / 0 20px / 19px·400
- xlarge: 64px / 8px / 0 24px / 19px·400

**Secondary**
- Background: `#ECF2FE` (Primary 5)
- Text: `#0B50D0` (Primary 60)
- Border: 1px solid `#256EF4`
- Radius: 6px
- Padding: 0 16px
- Font: 17px / 400
- Use: 보조 액션 — "자세히 보기", "이전 단계", "다운로드" (Primary 옆 동일 위계, 사이즈 스케일 Primary와 동일 — radius 4/6/6/8/8)

**Tertiary (Outline)**
- Background: transparent
- Text: `#1E2124` (Gray 90)
- Border: 1px solid `#58616A` (Gray 60)
- Radius: 6px
- Padding: 0 16px
- Font: 17px / 400
- Hover: Gray 5 `#F4F5F6` 배경
- Use: 부가 / 취소 / 초기화 — "취소", "초기화", "닫기" (사이즈 스케일 Primary와 동일)

**Text / Link**
- Background: transparent
- Text: `#1E2124` (text variant) 또는 `#256EF4` (link variant)
- Border: 1px transparent (focus 시 가시화)
- Radius: 4~8px (크기별)
- Padding: 0 2px~9px (텍스트 흐름에 맞춤)
- Font: medium height 28px
- Use: 인라인 액션 — "파일 다운로드", "문의 및 건의", "찜하기"

**Icon Only**
- Background: transparent
- Text: `#1E2124`
- Radius: 6~8px (크기별)
- Padding: 0 (icon-size 1.6/2/2.4rem = 16/20/24px, `--krds-icon--size-*`)
- Use: 단독 아이콘 컨트롤 — 검색 / 닫기 / 도움말 토글

**Icon + Border**
- Background: `#FFFFFF`
- Text: `#1E2124`
- Border: 1px solid `#B1B8BE` (Gray 30)
- Radius: 1000px (`--krds-radius-max`, 원형)
- Use: 보조 컨트롤 — "새로고침", "맨 위로"

**Floating**
- Background: Primary `#256EF4`
- Text: `#FFFFFF`
- Radius: 1000px (원형)
- Shadow: 약한 box-shadow
- Use: 페이지 우하단 부유 액션 — "맨 위로 / 챗봇 / 음성지원" (스크롤 시 표시, `component_05_03.html`)

### Inputs

소스: `component_09_*.html`. 5단계 크기 + 4단계 상태. Default = large.

**Text Input**
- Background: `#FFFFFF`
- Text: `#464C53` (Gray 70), 빈 칸의 예시는 `#8A949E` (Gray 40)
- Border: 1px solid `#58616A`
- Radius: 8px
- Padding: 0 16px
- Font: 19px / 400
- Focus: 보더 유지 + `box-shadow: 0 0 0 4px #256EF4` halo (focus ring)
- Disabled: bg `#CDD1D5` (Gray 20) / text `#6D7882` (Gray 50) / border 1px `#B1B8BE` (Gray 30) / `aria-disabled="true"`
- Use: 일반 텍스트 입력 (`component_09_03.html`) — height 56px default

상태 — Required: 라벨 옆 빨간 별표(`*` Danger 50 `#DE3412`) + `aria-required="true"`. Error: 테두리 2px solid `#DE3412`, 아래 메시지 13px / 400 `#BD2C0F` + `aria-invalid="true"` + 에러 영역 자동 포커스 이동.

사이즈 스케일 (height / radius / padding / font / border):
| Size | Height | Radius | Padding | Font | 기본 보더 |
|------|--------|--------|----------|------|-----------|
| xsmall | 32px | 4px | 0 12px | 13px·400 | 1px `#58616A` |
| small | 40px | 6px | 0 16px | 15px·400 | 1px `#58616A` |
| medium | 48px | 6px | 0 16px | 17px·400 | 1px `#58616A` |
| **large (default)** | **56px** | **8px** | 0 16px | **19px·400** | 1px `#58616A` |
| xlarge | 80px | 10px | 0 24px | 24px·700 | 1px `#58616A` |

**Textarea**
- Background: `#FFFFFF`
- Text: `#464C53`
- Border: 1px solid `#58616A`
- Radius: 8px
- Padding: 0 16px
- Font: 19px / 400
- Use: 다행 입력 (`component_09_02.html`) — Text Input과 동일 토큰 + 기본 높이 14.4rem (144px), 자동 리사이즈 비권장

**Date Input**
- Background: `#FFFFFF`
- Text: `#464C53`
- Border: 1px solid `#58616A`
- Radius: 8px
- Padding: 0 16px
- Font: 19px / 400
- Use: 날짜 입력 (`component_09_01.html`) — Text Input + 캘린더 아이콘 + Calendar 컴포넌트(`component_04_03.html`) 연동, `YYYY-MM-DD` 또는 분리형 (`YYYY / MM / DD` 셋 박스)

**File Upload**
- Background: `#FFFFFF`
- Text: `#1E2124`
- Border: 1px solid `#58616A`
- Radius: 8px
- Padding: 0 16px
- Use: 파일 첨부 (`component_09_04.html`) — Tertiary 버튼 + 파일명 표시 영역 + 진행 표시기 + 삭제 칩

### Select

소스: `component_06_03.html`. 네이티브 `<select class="krds-form-select">` 기반. Default = large.

**Select**
- Background: `#FFFFFF`
- Text: `#1E2124`
- Border: 1px solid `#58616A`
- Radius: 6px
- Padding: 0 48px 0 16px (우측 chevron 영역)
- Font: 19px / 400
- Disabled: bg `#CDD1D5` + border `#B1B8BE`
- Use: 옵션 선택 — Error border 2px solid `#AB2B36` (Point 60 — 셀렉트는 Danger가 아닌 Point를 사용해 입력 폼과 시각 구분). Completed (값 선택 후): 보더 유지, 텍스트 진해짐.

사이즈 스케일 (height / radius / padding-right / font):
| Size | Height | Radius | Padding-right (chevron) | Font |
|------|--------|--------|-------------------------|------|
| small | 40px | 8px | 40px | 15px·400 |
| medium | 48px | 6px | 44px | 17px·400 |
| **large (default)** | **56px** | **6px** | **48px** | **19px·400** |

### Toggles

체크박스 · 라디오 · 토글 스위치 (`component_06_01.html` / `06_02` / `06_07`).

**Checkbox**
- Background: `#FFFFFF` (Checked: `#256EF4`)
- Text: `#FFFFFF` (check 아이콘)
- Border: 1px solid `#58616A`
- Radius: 4px
- Padding: 16/20/24px 정사각
- Use: 다중 선택 — Checked 배경 `#256EF4` + 흰색 check 아이콘. Indeterminate / Error / Disabled 상태 제공.

**Radio**
- Background: `#FFFFFF`
- Text: `#256EF4` (내부 dot)
- Border: 1px solid `#58616A` (Checked: 외곽 `#256EF4`)
- Radius: 1000px (원형)
- Padding: 16/20/24px 원
- Use: 단일 선택 — 그룹 단위 키보드 탐색 (`role="radiogroup"`)

**Toggle Switch**
- Background: `#B1B8BE` (Off) / `#256EF4` (On)
- Text: `#FFFFFF` (thumb)
- Radius: max (pill, 트랙 32px 폭 / 16px 높이)
- Disabled: bg `#CDD1D5`
- Use: 켜기/끄기 토글 — On 시 흰색 thumb 우측 이동

### Cards

소스: `component_04_*.html`. 표면(surface) 컴포넌트 모음.

**Standard Panel**
- Background: `#FFFFFF`
- Border: 1px solid `#B1B8BE` (Gray 30)
- Radius: 8px
- Padding: 24px (`--krds-padding-8`)
- Shadow: none — 보더로 영역 구분
- Use: 일반 콘텐츠 카드, 본문 내 모듈

**Info Panel (Light Primary)**
- Background: `#ECF2FE` (Primary 5)
- Text: 강조 `#0B50D0` + 본문 `#1E2124`
- Border: none
- Radius: 8px
- Padding: 16px 24px (`--krds-padding-6 --krds-padding-8`)
- Use: 안내·도움말 패널 — "이 페이지에서는…", "도움말", 정보성 알림

**Critical Alert**
- Background: `#FFFFFF`, 1px `#CDD1D5`, 라운드 10px, 옅은 그림자
- Label: `#DE3412` 긴급 / `#228738` 안전 / `#0B78CB` 안내, 흰 글자 15px·700과 아이콘, 라운드 6px, 높이 39px
- Text: `#1E2124`, 17px·700
- Use: 페이지 상단 긴급 공지 (`component_04_02.html`, 공개된 React 스토리북). 색은 왼쪽 표시에만 들어가고 카드 바탕은 흰색입니다

**Accordion**
- Background: transparent, 펼친 항목은 `#EEF2F7`
- Text: `#1E2124`, 펼친 항목의 제목은 `#052B57`, 17px·700
- Border: 목록의 위와 아래에 1px `#CDD1D5`, 항목마다 두르는 테두리는 없음
- Radius: 펼친 항목 10px
- Use: 질문과 답을 펼치는 목록 (`component_04_07.html`, 공개된 React 스토리북)

### Modals

**Modal**
- Background: `#FFFFFF`
- Text: `#1E2124`
- Radius: 12px (`--krds-radius-xlarge1`)
- Padding: 40px (`--krds-padding-10`)
- Shadow: `0 0.2rem 0 0 rgba(0,0,0,a1), 0 0.4rem 0.8rem 0 rgba(0,0,0,a2)` (드롭다운·툴팁과 공유)
- Use: 다이얼로그 (`component_04_05.html`) — "글자·화면 표시 설정", "전체 메뉴", 양식 확인. Min-height 264px. 백드롭 fade-in 400ms / opacity 0→0.5 black.

사이즈 (`--krds-modal--size-*`): small 400px / medium 560px / large 760px.

### Badges

소스: `component_04_06.html`. outline / bg(filled) × 9개 의미 = 18개 변형. 모두 동일 형태: radius 4px / padding 0 8px / 15px·400 / height 24px.

**Primary**
- Background: `#256EF4` (filled) / transparent (outline)
- Text: `#FFFFFF` (filled) / `#0B50D0` (outline)
- Border: 1px solid `#256EF4` (outline)
- Radius: 4px
- Padding: 0 8px
- Font: 15px / 400
- Use: 콘텐츠 분류, 액션 강조

**Secondary**
- Background: `#063A74` (filled) / transparent (outline)
- Text: `#FFFFFF` (filled) / `#052B57` (outline)
- Border: 1px solid `#052B57` (outline)
- Radius: 4px
- Padding: 0 8px
- Font: 15px / 400
- Use: 카테고리 그룹

**Gray**
- Background: `#6D7882` (filled) / transparent (outline)
- Text: `#FFFFFF` (filled) / `#464C53` (outline)
- Border: 1px solid `#464C53` (outline)
- Radius: 4px
- Padding: 0 8px
- Font: 15px / 400
- Use: 메타 / 일반 분류

**Point**
- Background: `#D63D4A` (filled) / transparent (outline)
- Text: `#FFFFFF` (filled) / `#AB2B36` (outline)
- Border: 1px solid `#AB2B36` (outline)
- Radius: 4px
- Padding: 0 8px
- Font: 15px / 400
- Use: 강조 / 신규 / 중요 (적색 포인트)

**Danger**
- Background: `#DE3412` (filled) / transparent (outline)
- Text: `#FFFFFF` (filled) / `#BD2C0F` (outline)
- Border: 1px solid `#BD2C0F` (outline)
- Radius: 4px
- Padding: 0 8px
- Font: 15px / 400
- Use: 오류 / 반려

**Warning**
- Background: `#FFB114` (filled) / transparent (outline)
- Text: `#1E2124` (filled — warning 50 배경 위 텍스트는 검정으로 대비 확보) / `#8A5C00` (outline)
- Border: 1px solid `#8A5C00` (outline)
- Radius: 4px
- Padding: 0 8px
- Font: 15px / 400
- Use: 주의

**Success**
- Background: `#228738` (filled) / transparent (outline)
- Text: `#FFFFFF` (filled) / `#267337` (outline)
- Border: 1px solid `#267337` (outline)
- Radius: 4px
- Padding: 0 8px
- Font: 15px / 400
- Use: 완료 / 성공

**Information**
- Background: `#0B78CB` (filled) / transparent (outline)
- Text: `#FFFFFF` (filled) / `#096AB3` (outline)
- Border: 1px solid `#096AB3` (outline)
- Radius: 4px
- Padding: 0 8px
- Font: 15px / 400
- Use: 안내 / 진행 중

**Disabled**
- Background: `#8A949E` (filled) / transparent (outline)
- Text: `#FFFFFF` (filled) / `#6D7882` (outline)
- Border: 1px solid `#6D7882` (outline)
- Radius: 4px
- Padding: 0 8px
- Font: 15px / 400
- Use: 비활성

**Tag (필터 칩)**
- Background: `#FFFFFF` (Selected: `#ECF2FE`)
- Text: `#1E2124` (Selected: `#0B50D0`)
- Border: 1px solid `#CDD1D5` (Gray 20, Selected: `#256EF4`)
- Radius: pill (height와 동일)
- Padding: 8px 10px (medium)
- Font: 15px / 400 (medium)
- Use: 선택 가능한 필터 chip (`component_06_04.html`) — 삭제 버튼(`btn-delete`)이 우측에 위치

사이즈 스케일 (height / radius / padding / font):
| Size | Height | Radius | Padding | Font |
|------|--------|--------|----------|------|
| large | 40px | 40px (pill) | 8px 12px | 17px·400 |
| medium | 32px | 32px (pill) | 8px 10px | 15px·400 |
| small | 24px | 24px (pill) | 8px | 13px·400 |

추가로 **bg-light-\*** (`#ECF2FE` 등 5단계 배경 + 60단계 텍스트) 변형이 있어 부드러운 분류 라벨에 사용 (홈 배지 "아이덴티티" / "서비스 패턴" 등).

### Tabs

소스: `component_04_10.html`과 공개된 React 스토리북, KRDS CSS. 수평 탭 라인 + 키보드 좌우 탐색 (`role="tablist"` / `aria-selected`).

**Horizontal Tab**
- Background: transparent
- Text: `#464C53` / 700 (비활성), `#052B57` / 700 (활성)
- Border: 아래 전체에 2px `#B1B8BE`, 활성 탭 아래에 4px 막대 `#063A74`
- Use: 페이지 내 섹션 전환. 활성 탭은 글자색과 막대로 구분하고 굵기는 같습니다

### Toasts

모바일 알림 — `component_12_05.html` / `component_12_06.html`.

**Toast**
- Background: `#1E2124`
- Text: `#FFFFFF`
- Radius: 8px
- Padding: 16px
- Use: 화면 중앙 또는 하단 카드 — 3초 자동 닫힘

**Snackbar**
- Background: `#1E2124`
- Text: `#FFFFFF`
- Radius: 0 (풀-블리드 띠)
- Padding: 16px
- Use: 하단 풀-블리드 띠 — 액션 버튼 포함 가능 (예: "되돌리기"), 4초 자동 닫힘

### Tooltips

소스: `component_08_*`.

**Tooltip**
- Background: `#1E2124`
- Text: `#FFFFFF`
- Radius: 12px
- Padding: 8px
- Use: 보조 설명 — 화살표 8px / 400ms fade

**Help Panel**
- Background: `#FFFFFF`
- Text: `#1E2124`
- Border: 1px solid `#B1B8BE`
- Use: 우측에서 슬라이드-인 측면 패널 — 폼 도움말·정책 안내 (우측 영역에서 펼쳐짐)

**Coachmark**
- Background: rgba(0,0,0,0.5) overlay + `#FFFFFF` 카드
- Text: `#1E2124`
- Radius: 8px
- Use: 페이지 첫 방문 시 단계별 가이드 오버레이 + 점진적 disclosure

### Pagination / Breadcrumb / Side Menu

보조 내비게이션 (`component_03_*`). 캐노니컬 스키마에 1:1로 대응하지 않아 프로즈로 보존합니다.

- **Pagination**: 숫자 버튼 40×40, 모서리 6px / 지금 쪽은 `#063A74` 배경에 흰색 700 / 나머지는 `#464C53`
- **Breadcrumb**: 13px·400 / `#464C53` / `>` 구분자 / 마지막 항목 `#1E2124` (현재 위치)
- **Side Menu**: 좌측 고정 / 활성 항목 배경 `#EEF2F7`(Secondary 5) + 글자 `#052B57`(Secondary 80), KRDS CSS의 토큰 기준

### Step Indicator / Spinner

진행 표시 (`component_07_*`). 캐노니컬 variant에 매핑되지 않으므로 프로즈로만 기록합니다 (참고용).

- **단계 표시기**: 선 하나에 20px 원. 완료 단계는 `#6D7882` 원에 흰 체크, 지금 단계는 흰 원에 3px `#256EF4` 테와 파란 점, 남은 단계는 `#E6E8EA` 원. 번호와 이름은 원 아래에 적습니다.
- **스피너**: 24/32/48px 원형 + `#256EF4` arc / `prefers-reduced-motion`에서 정적 상태 점선으로 대체.

### Mobile-only

소스: `component_12_*`. 뒤로가기 / 바텀시트 / 수량토글 / 토스트 / 스낵바 / 탭바 / 스플래시 스크린 / 범위 슬라이더 — 위 Toasts 등 해당 variant에서 다룹니다.

§4 노트 — 모든 컴포넌트는 `--krds-light-*` (일반 모드)와 `--krds-high-contrast-*` (선명한 화면 모드) 두 토큰 레이어를 동시에 가지며, 다크 모드 전환은 같은 컴포넌트가 토큰만 바꿔 끼우는 방식으로 동작합니다.

### Published component roster (25 without values here)

KRDS publishes **55 components**, enumerated on its own roster page (`component_summary.html`). For **25** of them this file has no values; the others are described above or cited by their page id. The 25:

Masthead, Header, Footer, Skip link, Main menu, In-page navigation, Disclosure, Image, Carousel, Table, Text list, Favicon, Link, Tutorial panel, Contextual help, TTS, Language switcher, Resize, Visually hidden, Range slider, Back button, Bottom sheet, Quantity toggle, Tab bars, Splash screen.

They are listed so the gap is visible, not to imply coverage. No token, state, geometry or metric is asserted for any of them. Several (Tutorial panel, TTS, Visually hidden, Resize) are accessibility and guidance components with no equivalent in a commercial design system, which is part of what makes KRDS worth reading.

The roster was found by reading the index the sitemap points at. The sitemap reaches 44 component URLs with opaque ids (`component_04_07.html`); only the roster page maps those ids to names, and it lists 55.

### States

| State | What was measured |
|---|---|
| **Error (입력칸)** | 테두리가 **2px solid `#DE3412`**(Danger 50)로 바뀌고, 아래 메시지는 13px / 400 `#BD2C0F`입니다. |
| **Error (select)** | 테두리가 **2px solid `#AB2B36`**(Point 60)입니다. 입력칸의 오류 색과 다릅니다. |
| **Disabled (입력칸, select)** | 배경 `#CDD1D5`(Gray 20), 테두리 1px `#B1B8BE`, 입력칸 글자 `#6D7882`. |
| **Focus (입력칸)** | 테두리는 그대로 두고 `box-shadow: 0 0 0 4px #256EF4`를 두릅니다. |
| **선명한 화면 모드** | `--krds-color-high-contrast-*` 토큰 층이 같은 역할의 색을 대신합니다. 헤더의 「글자·화면 설정」에서 켭니다. |
| **화면 크기 조절** | 같은 설정에서 90%부터 150%까지 고릅니다. 토큰은 `--krds-zoom-*`입니다. |

빈 화면, 불러오는 중, 저장과 신청이 끝난 화면, 서버 오류 화면은 읽지 못했습니다. 신청과 검색, 로그인의 단계는 위의 서비스 패턴에 있습니다.

## Do's and Don'ts

### Do
- 정부 블루(`#256EF4`)는 **액션 자리에만** — Primary 버튼, 활성 링크, 고른 항목, focus ring. 열린 탭과 지금 쪽 번호는 남색 `#063A74`
- 본문은 17px / 400 / line-height 1.5 — 노안·저시력 사용자를 우선
- 모든 인터랙티브 요소에 가시성 높은 4px outline focus ring 적용 (`--krds-box-shadow-outline`)
- 양식 검증은 명시적 에러 라벨 + `aria-invalid` + 에러 영역 자동 포커스 + 2px border `#DE3412`
- "글자·화면 표시 설정"을 항상 헤더에 노출 — 사용자의 1차 컨트롤
- 한글 본문에 letter-spacing 0을 유지 — 인위적 자간 압축 금지 (Display만 1px)
- Pretendard GOV 또는 시스템 한글 폴백을 사용
- 색상은 매직넘버에 맞춰 선택 — primary-50 위 gray-0이면 즉시 4.5:1+ 통과
- 모든 컴포넌트는 일반 모드 / 선명한 화면 모드 두 토큰 레이어로 검증

### Don't
- Primary 50을 배경 / 일러스트 / 헤더 풀-블리드에 쓰지 말 것 — 색은 행위(action)다
- 그림자로 깊이감을 만들지 말 것 — 보더와 라운드로 충분
- 한 화면에 두 개 이상의 Primary 버튼을 같은 위계로 두지 말 것 — 첫 번째 행위가 명확해야 함
- 마케팅 카피·과장 표현 금지 — "혁신적인", "최고의", "감동의" 같은 수식어 금지
- 모션을 강조 수단으로 쓰지 말 것 — `prefers-reduced-motion` 사용자가 다수
- 결과가 없는 검색 화면을 비워 두지 말 것 — 결과가 없다고 분명히 알리고 알맞은 대안을 함께 제공한다. KRDS [서비스 패턴 「검색」](https://www.krds.go.kr/html/site/service/service_02_01.html)의 필수 항목 (2027-01-01 읽음)
- KWCAG 2.1 AA 미달 컬러 / 컴포넌트 사용 금지 (4.5:1 contrast 최소)
- Body 사이즈와 H4/H5 사이즈(17/15px)가 충돌하는 위계는 weight 차이(700/400)로만 구분 — 컬러 강조 금지
- 자체 폰트가 고딕 계열이 아니면 본문·제목에 사용 금지 (Display / 배너만 한정)

## Voice & Tone

KRDS의 보이스는 **공공 서비스 안내 데스크의 화법**입니다 — 정중하고(`-합니다`/`-해 주세요`), 절제되며, 사용자를 평가하거나 설득하려 들지 않습니다. 마케팅 감탄("놀라운", "혁신적인", "최고의")은 금지이고, 동시에 권위적 명령("입력하라", "확인할 것")도 피합니다. 기본 어미는 **하십시오체(`-합니다`)와 해요체의 정중한 변형(`-해 주세요`, `-해 주십시오`)**의 혼용이며, 페이지 헤드라인은 명사형으로 짧게 — "**모두를 위한 디지털 서비스 경험**" — 행위 문장은 동사형으로 — "시작하기", "신청하기", "자세히 보기". 영문 카피가 필요한 경우 plain English UK Gov 스타일로 — *"Apply now"* 가 *"Get started today!"* 보다 우선합니다.

| Context | Tone |
|---|---|
| 페이지 헤드라인 | 명사형 한 줄 ("모두를 위한 디지털 서비스 경험"). 마침표·느낌표 없음. |
| Primary CTA | 동사 + "기" 형태 ("시작하기", "신청하기", "확인하기"). 짧고 행위 중심. |
| Secondary CTA | "자세히 보기", "이전 단계", "취소" — 부가 / 되돌리기 액션. |
| 양식 라벨 | 명사형 ("성명", "연락처", "주소"). 라벨이 곧 항목 이름. |
| 필수 표시 | 라벨 옆 빨간 별표 + 스크린리더용 "필수 입력 항목입니다" 보조 텍스트. |
| 검증 오류 | 무엇이 / 왜 / 어떻게 — "올바른 이메일 형식이 아닙니다. example@domain.kr 형식으로 입력해 주세요." |
| 도움말 | "이 항목은 ~을(를) 위해 수집됩니다." 수집 목적·근거를 평문으로 명시. |
| 긴급 공지 | "현재 ~ 서비스가 일시 중단되었습니다. 자세한 내용은 공지사항을 확인해 주세요." 사실 + 다음 행동. |

**금지 표현.** 알림 문구에서 수식, 감탄, 홍보성 표현을 뺍니다 (KRDS [기본 패턴 「모바일 알림」](https://www.krds.go.kr/html/site/global/global_12.html), 2027-01-01 읽음). 어려운 한자어·일본식 행정 용어는 **「쉬운 우리말 쓰기」(국립국어원·행정안전부 권장)** 원칙에 따라 평이한 한국어로 치환 (예: "기재하다" → "쓰다 / 적다", "취하한다" → "취소한다", "당해 연도" → "올해").

**Voice samples.**

- `모두를 위한 디지털 서비스 경험` — 홈 헤드라인 (페이지 제목). <!-- verified: https://www.krds.go.kr/html/site/index.html, 2026-05 -->
- `시작하기` — Primary CTA (xlarge, `#256EF4` / 흰색 / 64px). <!-- verified: krds.go.kr 홈, 2026-05 -->
- `자세히 보기` — 카드 내부의 x-large text 버튼 (보조 액션). <!-- verified: krds.go.kr 홈, 2026-05 -->
- `글자·화면 설정` — 헤더 유틸리티 버튼 (a11y 1차 컨트롤). <!-- verified: krds.go.kr 전 페이지, 2026-05 -->
- `통합검색` / `전체메뉴` — GNB 액션 버튼. <!-- verified: krds.go.kr, 2026-05 -->
- `디자인 스타일 / 컴포넌트 / 기본 패턴 / 서비스 패턴 / 소식·소통 / KRDS 소개` — GNB 카테고리 6개. <!-- verified: krds.go.kr, 2026-05 -->
- `누구나 쉽게 사용할 수 있는 공공 웹·앱` — 행정안전부 KRDS 소개 문구. <!-- cited: 행정안전부 보도자료, 2024 -->
- `KRDS는 공공 웹·앱이 일관된 사용자 경험을 제공할 수 있도록 디자인 토큰과 컴포넌트를 표준화합니다.` — 일러스트레이션 (브랜드 문장 패턴, 실제 페이지 카피의 톤을 재구성). <!-- illustrative -->

## Agent Prompt Guide

### Quick Color Reference
- Primary action: `#256EF4` (primary-50)
- Primary hover / link text: `#0B50D0` (primary-60)
- Primary pressed: `#083891` (primary-70)
- Primary subtle bg: `#ECF2FE` (primary-5)
- Body text: `#1E2124` (gray-90)
- Secondary text: `#464C53` (gray-70)
- Placeholder: `#8A949E` (gray-40)
- Border strong: `#58616A` (gray-60)
- Border subtle: `#B1B8BE` (gray-30)
- Disabled surface: `#CDD1D5` (gray-20)
- Background: `#FFFFFF` (gray-0)
- Surface gray subtle: `#F4F5F6` (gray-5)
- Danger: `#DE3412` / Success: `#228738` / Information: `#0B78CB` / Warning: `#FFB114`+`#9E6A00`(text)

### Example Component Prompts
- "Primary 버튼 xlarge: `#256EF4` 배경 / 흰색 텍스트 / 19px·400 / 8px radius / 0 24px padding / 64px 높이. Hover `#0B50D0`, pressed `#083891`, focus ring 4px `#256EF4`."
- "필수 입력 텍스트 필드 large: 흰색 배경 / `#58616A` 1px 보더 / 8px radius / 19px·400 / 56px 높이 / `#8A949E` placeholder / focus 시 `#256EF4` 4px halo. 라벨 옆 빨간 별표(*) + `aria-required`."
- "Error 텍스트 필드: 동일 + 보더 `2px solid #DE3412` + 하단 메시지 `#BD2C0F` 13px·400 + `aria-invalid='true'` + 에러 영역 자동 포커스."
- "Light Primary 안내 패널: `#ECF2FE` 배경 / 8px radius / 16px 24px padding / `#0B50D0` 강조 + `#1E2124` 본문."
- "Outline Primary 배지: 투명 / `#0B50D0` 텍스트 / `#256EF4` 1px 보더 / 4px radius / 0 8px padding / 15px·400 / 24px 높이."
- "Tertiary 버튼 large: 투명 / `#1E2124` / `#58616A` 1px / 8px radius / 0 20px / 56px. 취소·초기화·닫기."
- "Select large: 흰색 / `#58616A` 1px / 6px radius / 0 48px 0 16px / 19px·400 / 56px. Error 시 `2px solid #AB2B36` (Point 60 — 셀렉트는 Danger가 아닌 Point를 쓴다)."
- "Tag 필터 칩 large: 흰색 / `#CDD1D5` 1px / 40px radius (pill) / 8px 12px / 17px·400 / 40px. Selected 시 `#ECF2FE` 배경 + `#256EF4` 보더 + `#0B50D0` 텍스트."
- "Modal medium: 560px 폭 / `#FFFFFF` / 12px radius / 40px padding / drop shadow + black/0.5 백드롭 fade-in 400ms."

### Iteration Guide
1. 컬러는 매직넘버 룰을 따른다 — primary-50 위 gray-0 / gray-90 / white를 첫 후보로
2. 라운드는 2 / 4 / 6 / 8 / 10 / 12 / 1000px 일곱 단계만
3. 본문은 17px / 400 / 1.5 line-height가 기본 (16px이 아님)
4. 컴포넌트 사이즈 5단계: xsmall(32) / small(40) / medium(48) / large(56) / xlarge(64) — 버튼·input·select 모두 동일
5. 모든 인터랙티브 요소에 4px outline focus ring (`#256EF4`) 필수
6. 그림자 사용은 모달 / 드롭다운 / 툴팁 / 긴급 공지로 한정 — 카드는 보더로
7. `aria-*` 속성, 키보드 탐색, KWCAG 2.1 AA 색대비를 토큰 단계부터 만족시킬 것
8. 일반 모드와 선명한 화면 모드 두 토큰 레이어를 동시에 검증
9. 모션은 400ms / ease-in-out 표준, `prefers-reduced-motion: reduce`에서 즉시 전환

---

## Governance

### Known Gaps
