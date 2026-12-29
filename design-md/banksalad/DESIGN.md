---
name: Banksalad
colors:
  primary: '#13bd7e'
  action: '#06a96c'
  canvas: '#ffffff'
  foreground: '#111111'
  secondary: '#555c68'
  muted: '#9fa4b0'
  line: '#f0f2f5'
typography:
  heading:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: Product and safety section headings
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: Shared product body and list content
  label:
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.625
    letterSpacing: '-0.08px'
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: Prominent product labels and actions
  caption:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.43
    letterSpacing: '-0.07px'
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: Product metadata and helper text
  hero:
    fontSize: 52px
    fontWeight: 700
    lineHeight: 60px
    letterSpacing: 0.5px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: first headline of banksalad.com
  statement:
    fontSize: 28px
    fontWeight: 500
    lineHeight: 38px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: one-line statement between parts of the page
  compact-action:
    fontSize: 18px
    fontWeight: 500
    lineHeight: 21px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: filled button on the home page
  footnote:
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: '-0.06px'
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: footer and company details
rounded:
  chip: 6px
  action: 16px
  card: 24px
  full: 9999px
spacing:
  sm: 8
  md: 12
  base: 16
  lg: 24
components:
  primary-action:
    type: button
    backgroundColor: '#06a96c'
    textColor: '#ffffff'
    rounded: 16px
    padding: 16px 20px
    height: 56px
    typography: 16px / 700
    hover: 'overlay ::after #000000 opacity 0→0.04; bg stays #06a96c'
    pressed: 'overlay ::after #000000 opacity 0→0.04 (same as hover)'
    focus: 'no visible indication: outline none and no other property changes (measured 2026-09-29)'
    states: default captured 2026-07-12; hover, pressed and keyboard focus measured 2026-09-29 on the same loan-flow button (real :hover, :active, and Tab to :focus-visible); every change is instant (transition all 0s)
    use: Full-width primary action in the public interest-rate flow
  filter-chip:
    type: button
    backgroundColor: rgba(19,189,126,0.15)
    textColor: '#13bd7e'
    rounded: 6px
    padding: 10px 12px
    typography: 16px / 500
    states: default captured; no safe active interaction expansion
    use: Content-directory category or filter action
  safety-card:
    type: card
    backgroundColor: '#ffffff'
    border: '1px solid #f0f2f5'
    rounded: 24px
    padding: 24px
    use: Customer-safety action and guidance card
  disclosure-row:
    type: listItem
    backgroundColor: transparent
    textColor: '#272a30'
    rounded: 0px
    padding: 24px 20px
    typography: '16px / 700 (label span; the button''s own computed style is #000000 16px / 400)'
    hover: no visible change (measured 2026-09-29)
    pressed: no visible change (measured 2026-09-29)
    focus: 'no visible indication: outline none and no other property changes (measured 2026-09-29)'
    states: default captured 2026-07-12; hover, pressed and keyboard focus measured 2026-09-29; the expanded state was not opened
    use: Expandable disclosure row on a public card product detail
  gnb-link:
    type: tab
    backgroundColor: transparent
    textColor: '#111111'
    padding: 0px 22px
    height: 26px
    typography: 16px / 700 / Pretendard, -0.08px tracking
    hover: 'fg #13bd7e'
    pressed: 'fg #13bd7e'
    focus: 'no visible indication: outline none and no other property changes (measured 2026-09-29)'
    states: 'hover and pressed state samples captured 2026-07-12 on all 11 header links across four surfaces (44 of 44 read fg #13bd7e); re-measured 2026-09-29 on ''카드'' with real :hover and :active; keyboard focus measured 2026-09-29'
    use: Sticky desktop header menu link (카드, 대출, 예적금, 무료 건강 검사 …)
  hero-pill-cta:
    type: button
    backgroundColor: '#13bd7e'
    textColor: '#ffffff'
    rounded: 41px
    padding: 10px 20px
    height: 41px
    typography: 18px / 500 / Pretendard
    shadow: 0 4px 9px rgba(0,0,0,0.15)
    hover: no visible change (measured 2026-09-29)
    pressed: no visible change (measured 2026-09-29)
    focus: 'no visible indication: outline none and no other property changes (measured 2026-09-29)'
    states: default captured 2026-07-12; hover, pressed and keyboard focus measured 2026-09-29 (the hero carousel auto-advances, so the pill was read 1.5 s after load)
    use: Home hero carousel pill '뱅크샐러드 사용해보기'; other slides recolour the same pill
  hero-outline-pill:
    type: button
    backgroundColor: '#ffffff'
    textColor: '#13bd7e'
    border: '1px solid #13bd7e'
    rounded: 41px
    padding: 10px 20px
    height: 43px
    typography: 18px / 500 / Pretendard
    shadow: 0 4px 9px rgba(0,0,0,0.15)
    hover: no visible change (measured 2026-09-29)
    pressed: no visible change (measured 2026-09-29)
    focus: 'no visible indication: outline none and no other property changes (measured 2026-09-29)'
    states: default captured 2026-07-12; hover, pressed and keyboard focus measured 2026-09-29 in a run with this control alone
    use: Home hero secondary pill '서비스 더 알아보기'
  safety-link-card:
    type: card
    backgroundColor: '#ffffff'
    textColor: '#272a30'
    border: '1px solid #f0f2f5'
    rounded: 24px
    padding: 28px 24px
    size: 564px x 190px
    typography: 24px / 700 (title h2)
    shadow: '0 8px 24px #dce9f3'
    hover: no visible change (measured 2026-09-29)
    pressed: no visible change (measured 2026-09-29)
    focus: 'no visible indication: outline none and no other property changes (measured 2026-09-29)'
    states: default captured 2026-07-12 (three link cards, 564px and 272px wide); hover, pressed and keyboard focus measured 2026-09-29 on the first
    use: Customer-safety report link card (명의 도용 의심 …); a different element from safety-card, the 158px guidance list card
  carousel-indicator:
    type: button
    backgroundColor: '#ffffff'
    rounded: 9999px
    size: 36px x 8px
    shadow: 0 2px 8px rgba(0,0,0,0.1)
    states: default captured 2026-07-12 (the current page's dot); the 2026-09-29 survey reads the other dots at 8px x 8px; no pointer-state sample
    use: Home hero banner page dot ('N페이지 배너 보기')
  footer-link:
    type: tab
    backgroundColor: transparent
    textColor: '#111111'
    height: 20px
    typography: 16px / 400 / Pretendard
    states: default captured 2026-07-12 (57 links on home, contents and card detail); no pointer-state sample
    use: Footer column link (회사소개, 블로그, 공지사항, 이용약관 …)
fonts:
  roles:
    sans: Pretendard
  faces:
    Pretendard:
      scripts:
        - hangul
        - latin
      evidence:
        - live-surface-use
      surface: every text of banksalad.com
      platforms:
        - web
      source: https://github.com/orioncactus/pretendard
      licence: OFL-1.1
      distribution: public
      note: Banksalad serves its own subsets of the static Pretendard weights.
      substitutes:
        hangul:
          family: Asta Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Nearer in width and darkness. The letters are a touch smaller.
      alternatives:
        hangul:
          - family: IBM Plex Sans KR
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: For tools that take Google Fonts only. Its clear figures suit screens that compare rates and amounts. It sets a little wider.
---

# Design System Inspiration of Banksalad

## Overview

### Visual Theme & Atmosphere

Banksalad is a Korean data-driven financial platform that helps people compare products, understand credit and spending, and connect finance with a broader health-asset proposition. Its current public web surfaces feel informational rather than decorative: a white `#ffffff` canvas, dense but readable Pretendard typography, near-black `#111111` content, and green actions that keep comparison and next steps visible. The most repeated current accent is `#13bd7e`, while a consequential full-width loan action uses the deeper `#06a96c`. This reference follows the live product surfaces and the official Banksalad Product Language publications separately, preserving BPL's collaboration philosophy without pretending its 2020 component values are necessarily identical to today's public web implementation.

Current geometry is role-specific rather than governed by one sharp-corner default. The content directory uses a compact 6px green chip, the public loan action uses a 16px radius, customer-safety cards use 24px corners with a `#f0f2f5` border, and a carousel indicator uses a full pill. Plain lists and disclosure rows remain square. The earlier claim that 2px was the dominant current system came from a legacy CSS bundle and is not promoted in this pass.

Typography is consistently Pretendard across the five inspected surfaces. The collector matched loaded Pretendard font faces to 603 visible elements spanning body, headings, buttons, cards, and list items. `swiper-icons` was declared but not used for visible text. BM JUA was not declared or visibly used in this fresh capture, so it is not a current UI or marketing token; its earlier promotion has been removed. The observed hierarchy relies mainly on 16px body and labels, 14px supporting copy, and 18–20px headings with 400/500/700 weights.

**Key Characteristics:**
- Loaded Pretendard across all five current public web surfaces
- Current accent `#13bd7e`; deeper action green `#06a96c`
- White `#ffffff` canvas with `#111111` foreground, `#555c68` secondary text, and `#9fa4b0` muted metadata
- Role-specific 6px / 16px / 24px / full-pill geometry
- 8px, 12px, 16px, and 24px as recurring useful spacing values
- Public product evidence covers buttons, cards, and list/disclosure rows; inputs, charts, dialogs, and authenticated app states remain unpromoted

### Primary tasks

- Compare cards, loans, deposits, or insurance and read the conditions
- Check whether an interest-rate reduction request is available
- Read a card's benefits, disclosures, and product details
- Get guidance after fraud, identity theft, or a mistaken transfer
- Read up on a financial decision before entering a product flow

### Brand Narrative

Banksalad's current first-party web presence presents a data-based financial platform spanning product comparison, credit and loan guidance, financial content, customer safety, and a wider health-asset direction. The current home page describes a large comparison inventory and a recommendation engine designed to help people choose favorable products. This reference uses those live statements as the present product narrative and does not rely on third-party founder mythology, funding figures, or fabricated competitive comparisons.

The official BPL publications explain how this product is made. Banksalad describes Product Language as broader than a visual design system: designers and platform engineers share names, abstraction boundaries, component structures, implementation guidance, and examples. BPL emerged alongside a major service redesign, moved collaborative design work to Figma, established ground rules, and maintained versioned libraries and sample applications so platform differences could be reviewed rather than hidden.

BPL's implementation article states “Communication cost is most expensive. Code and Show first, argue after that.” It describes working prototypes, component examples, snapshot testing, and an integral sample app as ways to align design and implementation. These are verified process principles. They do not prove that the colors, radius, or typography observed in 2020 remain current tokens, which is why the current five-surface measurements are reconciled independently.

The current design identity therefore has two evidence layers: an official history of cross-functional product-language practice, and a present web implementation built from white surfaces, Pretendard, green actions, explicit comparison copy, and role-specific geometry. Neither layer is used as a substitute for inaccessible native-app evidence.

### Principles

1. **Share one product language.** BPL exists so design and platform teams name and structure the same UI concepts consistently. *UI implication:* component names and anatomy should map across design and implementation rather than being reinvented per platform.
2. **Code and show before abstract debate.** The official BPL article uses working prototypes to expose where teams agree or disagree. *UI implication:* validate a component in a representative screen before promoting a generalized rule.
3. **Keep design and implementation structures aligned.** BPL describes matching Figma layout structure closely enough that a design change produces a corresponding implementation change. *UI implication:* avoid premature abstraction that obscures the authored component anatomy.
4. **Version the shared language.** The official design article describes fixed platform versions, update tracking, and component-list tooling. *UI implication:* reference claims need dates and surface provenance; old BPL values cannot silently become current web tokens.
5. **Test components alone and in realistic composition.** BPL used component examples, snapshot tests, and an integral sample app. *UI implication:* validate both the isolated spec and the assembled product flow.

### Personas

Banksalad does not publish validated demographic personas in the sources used for this pass. The current public surfaces support task contexts instead:

- A person comparing cards, loans, deposits, or insurance and reading product conditions.
- A person checking whether an interest-rate reduction request may be available.
- A card-detail visitor reading benefits, disclosures, and product metadata.
- A customer looking for fraud, identity-theft, voice-phishing, or mistaken-transfer guidance.
- A reader using the financial contents directory to understand a decision before entering a product flow.

These are observable jobs, not invented people. Names, ages, quotes, income, behavior frequency, and authenticated-app habits require separate user research.

## Colors

### Primary
- **Current accent** (`#13bd7e`): repeated green text and border color across home, contents, loan, and card-detail surfaces.
- **Primary action** (`#06a96c`): full-width loan-flow action background, paired with `#ffffff` text.

### Heading & Body
- **Foreground** (`#111111`): dominant heading, body, and list text across all five surfaces.
- **Secondary** (`#555c68`): supporting copy on home, contents, and card detail.
- **Neutral** (`#606874`): explanatory copy in loan and customer-safety contexts.
- **Muted** (`#9fa4b0`): product metadata and subdued actions on contents and card detail.

### Surface & Border
- **Canvas** (`#ffffff`): default current page and card surface.
- **Line** (`#f0f2f5`): observed 1px customer-safety card border.
- **Transparent**: most navigation, list, disclosure, and utility controls stay unfilled.

### Unresolved color groups

No current public chart, authenticated dashboard, input validation, warning, error, or success-state palette was safely captured. Those legacy groups are omitted rather than mapped to plausible greens, reds, or teals.

## Typography

### Faces by surface and script

| Surface | Hangul | Latin and digits | Who says so |
|---|---|---|---|
| banksalad.com | Pretendard | Pretendard | drawn 2026-12-29; also read on five pages on 2026-07-12 |
| The Banksalad app | not established | not established | BPL, the company's design language, names no face in the pages read |

The page asks for `Pretendard, -apple-system, system-ui, Roboto, "Helvetica Neue", "Segoe UI", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif` and serves its own cut of the static weights from Regular to ExtraBold. BM JUA, which an older version of this file named, is on none of the pages.

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `hero` | Pretendard | 52px | 60px | 700 | 0.5px | first headline of banksalad.com | 2026-12-29 |
| `statement` | Pretendard | 28px | 38px | 500 | normal | one-line statement between parts of the page | 2026-12-29 |
| `heading` | Pretendard | 20px | 28px | 700 | 0px | Product and safety section headings | 2026-07-12 |
| `compact-action` | Pretendard | 18px | 21px | 500 | normal | filled button on the home page | 2026-12-29 |
| `body` | Pretendard | 16px | 24px | 400 | normal | Shared product body and list content | 2026-07-12 |
| `label` | Pretendard | 16px | 26px | 700 | -0.08px | Prominent product labels and actions | 2026-07-12 |
| `caption` | Pretendard | 14px | 20.02px | 500 | -0.07px | Product metadata and helper text | 2026-07-12 |
| `footnote` | Pretendard | 12px | 18px | 500 | -0.06px | footer and company details | 2026-12-29 |

- 400 is for reading, 500 for supporting lines and 700 for what a person decides on.
- Text up to 16px is set a hair tight (-0.06 to -0.08px); the 52px headline is set a little open (+0.5px).
- banksalad.com/contents, read in July, answered 404 on 2026-12-29.

| Evidence class | Banksalad status |
|---|---|
| **Official product-use** | BPL describes the design language, not a face |
| **Live surface-use** | Pretendard for every text |
| **Official distributed asset** | none of its own |
| **Declared-only** | `swiper-icons` |
| **Unresolved** | the app |

### Brand face, substitute, safe default

- **Brand face:** Pretendard, which its author publishes under the SIL Open Font License 1.1 (github.com/orioncactus/pretendard). It can be installed as itself.
- **Substitute, not the brand face:** only for tools that take nothing but Google Fonts: Asta Sans, 1% narrower and as dark, or IBM Plex Sans KR, 2.5% wider, whose clear figures suit screens that compare rates and amounts.
- **Safe default (not the brand face):** none listed; install Pretendard itself.

## Layout

### Spacing

Four steps recur on the pages read: 8px, 12px, 16px and 24px. Inside the measured parts: 16px 20px on the loan action, 10px 12px on the filter chip, 24px on the safety card, 28px 24px on the safety link card, 24px 20px on a disclosure row, 0 22px between header links.

### Corners

There is no single corner for everything; each part has its own.

| Part | Radius |
|---|---|
| Filter chip | 6px |
| Loan action | 16px |
| Safety cards | 24px |
| Pills of the home hero | 41px, on pills 41 and 43px tall |
| Current page dot of the carousel | 9999px |
| Disclosure rows, header links | 0px |

### Heights

Loan action 56px, hero pills 41 and 43px, header links a 26px line box.

Column widths, breakpoints and the layout on a phone were not measured.

## Elevation & Depth

Most of a page is flat: white surfaces, and a 1px `#f0f2f5` line around the safety cards. Three shadows were measured.

| Shadow | On |
|---|---|
| `0 4px 9px rgba(0,0,0,0.15)` | the two pills of the home hero |
| `0 8px 24px #dce9f3` | the safety link cards, a blue tint |
| `0 2px 8px rgba(0,0,0,0.1)` | the current page dot of the carousel |

No scale of levels is published.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.flat`: `none`

## Motion & Easing

One current public accordion panel exposed a `350ms` height/opacity transition using `cubic-bezier(0.25, 0.1, 0.25, 1)`. No broader duration scale, spring policy, chart animation, score count-up, or reduced-motion implementation was verified in this capture. The six controls probed on 2026-09-29 all compute `transition: all 0s`, so their hover and pressed changes are instant.

## Components

### Current verified components

**Primary Loan Action**
- Background: `#06a96c`
- Text: `#ffffff`
- Radius: 16px
- Padding: 16px 20px
- Height: 56px
- Font: 16px / 700 / Pretendard
- Hover: a full-size black `::after` overlay goes from opacity 0 to 0.04; the fill stays `#06a96c`
- Pressed: the same overlay at 0.04 (pressed equals hover)
- Focus: no visible indication — `outline-style: none`, and no other property changes (measured 2026-09-29 after real Tab presses, `:focus-visible` matched)
- States: default captured 2026-07-12; hover, pressed and focus measured 2026-09-29 on the same loan-flow button; every change is instant (`transition: all 0s`)
- Use: Full-width primary action in the public interest-rate flow

**Content Filter Chip**
- Background: `rgba(19, 189, 126, 0.15)`
- Text: `#13bd7e`
- Radius: 6px
- Padding: 10px 12px
- Font: 16px / 500 / Pretendard
- States: default captured 2026-07-12; no safe active interaction expansion. The `/contents` surface answered HTTP 404 on 2026-09-29 (four attempts), so these values could not be re-measured and stay as captured
- Use: Category and filter action on the public contents directory

**Customer Safety Card**
- Background: `#ffffff`
- Border: 1px solid `#f0f2f5`
- Radius: 24px
- Padding: 24px
- Use: Customer-safety action and guidance card
- Scope: the 158px guidance list card (`surface-4::li`, six on the page). The report link cards at the top of the same page are a different element, recorded below as Safety Link Card; the 2026-09-29 probe measured one of those, so its 28px 24px padding and tinted shadow do not apply here

**Product Disclosure Row**
- Background: transparent
- Label: `#272a30`, 16px / 700 / Pretendard — the visible `span.text-b16.font-bold` (measured 2026-09-29). The button's own computed style is `#000000` 16px / 400; the earlier `#111111` matched neither
- Radius: 0px
- Padding: 24px 20px
- Hover and pressed: no visible change (measured 2026-09-29)
- Focus: no visible indication — `outline-style: none`, nothing else changes (measured 2026-09-29)
- Use: Expandable disclosure row on the public card-product detail (the expanded state was not opened)

### Header, hero and footer (captured 2026-07-12; states measured 2026-09-29)

**Header Menu Link**
- Text: `#111111`, 16px / 700 / Pretendard, -0.08px tracking; padding 0 22px, 26px line box, no fill
- Hover and pressed: the text turns `#13bd7e`. All 44 July state samples (11 links on four surfaces) agree, and the 2026-09-29 probe read the same on 카드 with real `:hover` and `:active`
- Focus: no visible indication — `outline-style: none`, nothing else changes (measured 2026-09-29)
- Use: sticky desktop header (카드, 대출, 예적금, 무료 건강 검사, 건강 보험, 자동차보험 …)

**Hero Pill CTA**
- Background `#13bd7e`, text `#ffffff`, 41px radius, padding 10px 20px, 41px tall, 18px / 500 / Pretendard
- Shadow: `0 4px 9px rgba(0,0,0,0.15)`
- Hover and pressed: no visible change. Focus: no visible indication (all measured 2026-09-29)
- The carousel's other slides recolour the same pill: `#877af5` with white text (내 최저금리 조회하기) and `#ffbe4c` with `#111111` text (이벤트 보기), captured 2026-07-12 and present again in the 2026-09-29 survey
- Use: 뱅크샐러드 사용해보기

**Hero Outline Pill**
- Background `#ffffff`, text and 1px border `#13bd7e`; the filled pill's radius, padding, type and shadow; 43px tall
- Hover and pressed: no visible change. Focus: no visible indication (all measured 2026-09-29)
- Use: 서비스 더 알아보기

**Safety Link Card**
- Background `#ffffff`, 1px solid `#f0f2f5` border, 24px radius, padding 28px 24px, 564px × 190px (272px-wide cards sit beside it)
- Shadow: `0 8px 24px #dce9f3` — a tinted rest shadow, present in the 2026-07-12 capture and on 2026-09-29
- Title: `#272a30`, 24px / 700 (measured 2026-09-29)
- Hover and pressed: no visible change. Focus: no visible indication (all measured 2026-09-29)
- Use: customer-safety report links (명의 도용 의심 …)

**Carousel Page Dot**
- `#ffffff`, 9999px radius, 36px × 8px for the current page, shadow `0 2px 8px rgba(0,0,0,0.1)`; the 2026-09-29 survey reads the other dots at 8px × 8px
- No pointer-state sample

**Footer Link**
- Text `#111111`, 16px / 400 / Pretendard, 20px line box, no fill
- No pointer-state sample
- Use: footer columns (회사소개, 블로그, 공지사항, 이용약관 …)

None of the six controls probed on 2026-09-29 shows a visible keyboard focus indication: each removes the browser ring (`outline-style: none`) and changes nothing else. That is recorded as a measured absence on each component, not as a focus token.

## Do's and Don'ts

### Do
- Use `#13bd7e` for the accent (chips, the hero pill, header links under the pointer) and `#06a96c` for the full-width action that moves a person forward.
- Set text in `#111111`, supporting copy in `#555c68` and metadata in `#9fa4b0`, on white.
- Give each part its own corner: 6px chip, 16px action, 24px card, square rows.
- Use Pretendard, 400 for reading, 500 for supporting lines, 700 for headings and actions.
- Name the outcome in an action, as in 내 대출금리 조회.
- State that a page shows a comparison, and put its conditions beside it.

### Don't
- Don't bring back the values this file held in May 2026: a brighter green that lightened on hover, 2px corners everywhere, BM JUA, body text at 500. The pages read since show none of them.
- Don't lighten a button under the pointer. The loan action gets a 4% black overlay; the hero pills do not change.
- Don't invent chart, table, input, warning or error colours for it: none was seen on the public pages.
- Don't drop the focus ring because the site does. The probed controls show none, which is a gap, not a style.

## Voice & Tone

Current public copy is direct, explanatory, and comparison-oriented. The home page connects financial and health assets; the contents directory names products, benefits, and comparison tasks explicitly; customer-safety copy gives the risk and the next action. This supports a factual Korean product voice, but it does not establish the invented notification, validation, or authenticated-app copy previously included here.



Verified samples:

- “금융을 넘어 건강 자산까지” — current home positioning. <!-- verified: https://www.banksalad.com/ -->
- “신용대출, 햇살론, 직장인 대출까지 한 번에 비교하세요” — comparison copy. <!-- verified: https://www.banksalad.com/contents -->
- “내 대출금리 조회” — concrete product action. <!-- verified: https://www.banksalad.com/contents -->
- “명의 도용 의심 도용사고·보이스피싱 신고 및 행동 요령을 확인하세요” — risk plus next action. <!-- verified: https://www.banksalad.com/customer-safety -->

No complete official voice-and-tone manual was found. Push notifications, authenticated errors, sentence-ending rules, and prohibited phrase lists remain unresolved.

## Agent Prompt Guide

### Quick Color Reference
- Accent: `#13bd7e`
- Full-width action: `#06a96c`, white label
- Canvas: `#ffffff`
- Text: `#111111`; supporting `#555c68`; metadata `#9fa4b0`
- Card line: `#f0f2f5`
- Font: Pretendard

### Example Component Prompts
- "Create a Banksalad loan action: `#06a96c`, white 16px/700 Pretendard label, 56px high, 16px radius, 16px 20px padding; hover and pressed lay black at 4% over it."
- "Create a filter chip: `#13bd7e` at 15% behind a `#13bd7e` 16px/500 label, 6px radius, 10px 12px padding."
- "Create a customer-safety card: white, 1px `#f0f2f5` border, 24px radius, 24px padding; a `#272a30` 24px/700 title on the link card."
- "Create the hero pill: `#13bd7e`, white 18px/500 label, 41px high and round, padding 10px 20px, shadow `0 4px 9px rgba(0,0,0,0.15)`."

### Iteration Guide
1. Check every colour, corner and shadow against the values above; the two greens have different jobs.
2. Keep the page white and factual. The green marks what can be acted on.
3. Add your own visible focus ring and say that it is yours.
4. Leave charts, tables, inputs and signed-in screens to your own system, and say that Banksalad's were not read.

## Governance

### Known Gaps

- **Contrast, `primary-action`.** Text `#ffffff` on `#06a96c` measures 3.04:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `filter-chip`.** Text `#13bd7e` on `#13bd7e26` measures 1.00:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `disclosure-row`.** Text `#272a30` on `#00000000` measures 1.46:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `gnb-link`.** Text `#111111` on `#00000000` measures 1.11:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `hero-pill-cta`.** Text `#ffffff` on `#13bd7e` measures 2.44:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `hero-outline-pill`.** Text `#13bd7e` on `#ffffff` measures 2.44:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `footer-link`.** Text `#111111` on `#00000000` measures 1.11:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
