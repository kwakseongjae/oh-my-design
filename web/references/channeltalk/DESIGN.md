---
name: Channel Talk
colors:
  primary: '#242428'
  canvas: '#ffffff'
  surface: '#f7f6f3'
  foreground: '#000000'
  secondary: '#716f6d'
  dark-surface: '#3a3530'
  hairline: '#e4e4e5'
  on-primary: '#ffffff'
  chosen-tab: '#313130'
  plan-edge: '#e7e3de'
  own-column: '#aaa8fd'
  plan-highlight: '#0049a2'
  bezier-action: '#6157ea'
  bezier-on: '#20ab55'
  bezier-danger: '#e1535d'
typography:
  marketing-heading:
    fontSize: 44px
    fontWeight: 600
    lineHeight: 1.41
    letterSpacing: '-0.88px'
    use: Large current marketing headings
  marketing-body:
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.56
    letterSpacing: '-0.18px'
    use: Current marketing body and action copy
    fontFamily: Pretendard, Pretendard Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
  marketing-tab:
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.56
    letterSpacing: '-0.16px'
    use: Interactive marketing category tabs
  docs-body:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.59
    letterSpacing: '-0.1px'
    use: English product documentation body
  opening-title:
    fontSize: 52px
    fontWeight: 600
    lineHeight: 65px
    letterSpacing: '-1.04px'
    fontFamily: Pretendard, Pretendard Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: sentence of the opening, desktop
  section-title:
    fontSize: 36px
    fontWeight: 600
    lineHeight: 53px
    letterSpacing: '-0.72px'
    fontFamily: Pretendard, Pretendard Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: heading of a section, desktop
  phone-section-title:
    fontSize: 26px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: '-0.52px'
    fontFamily: Pretendard, Pretendard Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: heading of a section, phone
  plan-name:
    fontSize: 25px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: '-0.25px'
    fontFamily: Inter, Inter Fallback, NotoSansKR, NotoSansKR Fallback, NotoSansJP, NotoSansJP Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: name of a plan
  article-title:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: '-0.5px'
    fontFamily: Inter, Inter Fallback, NotoSansKR, NotoSansKR Fallback, NotoSansJP, NotoSansJP Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: title of an article, phone
  button:
    fontSize: 18px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: '-0.18px'
    fontFamily: Pretendard, Pretendard Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: word of the main button
  panel-text:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 25px
    letterSpacing: '-0.16px'
    fontFamily: Pretendard, Pretendard Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: text of a panel, desktop
  plan-button:
    fontSize: 15px
    fontWeight: 600
    lineHeight: 25px
    fontFamily: Inter, Inter Fallback, NotoSansKR, NotoSansKR Fallback, NotoSansJP, NotoSansJP Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: word of the button of a plan
  table-text:
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    fontFamily: Pretendard, Pretendard Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: cells of the comparison
  article-text:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    fontFamily: Inter, Inter Fallback, NotoSansKR, NotoSansKR Fallback, NotoSansJP, NotoSansJP Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: summary of an article, date and writer
  plan-line:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    fontFamily: Inter, Inter Fallback, NotoSansKR, NotoSansKR Fallback, NotoSansJP, NotoSansJP Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: one thing in a plan
  plan-group:
    fontSize: 13px
    fontWeight: 700
    lineHeight: 22px
    fontFamily: Inter, Inter Fallback, NotoSansKR, NotoSansKR Fallback, NotoSansJP, NotoSansJP Fallback, -apple-system, system-ui, Helvetica Neue, Segoe UI, Roboto, system-ui, sans-serif
    use: name of a group in a plan
rounded:
  control: 6px
  utility: 8px
  card: 35px
  full: 9999px
  plan: 20px
  panel: 40px
  bezier-dialog: 20px
spacing:
  xs: 4
  sm: 6
  md: 10
  lg: 20
  xl: 30
components:
  marketing-primary:
    type: button
    backgroundColor: '#000000'
    textColor: '#ffffff'
    rounded: 999px
    height: 52px
    size: 155.6px x 52px
    typography: 18px / 700 / Pretendard
    pressed: scale 0.97
    use: 'Main button of the home page: black, fully round at its ends; it shrinks a little when pressed.'
  marketing-outline:
    type: button
    backgroundColor: transparent
    textColor: '#000000'
    border: '1px solid #242428'
    rounded: 9999px
    padding: 10px 22px
    typography: 18px / 400
    hover: bg rgba(0, 0, 0, 0.04)
    pressed: bg rgba(0, 0, 0, 0.04)
    focus: no focus indication in the compared scope (self, its ::before/::after, 1 descendant, 3 ancestor levels) — measured 2026-09-29
    use: 'Outlined second action of the marketing pages, as read in July and September 2026. In January 2027 an outlined button was seen on the plans page: see Plan, phone.'
  marketing-card:
    type: card
    backgroundColor: '#f7f6f3'
    border: '1px solid #e4e4e5'
    rounded: 35px
    padding: 30px 35px
    use: Information card of the marketing pages, as read in July 2026. On the home page of January 2027 the panels keep the ground, have no edge and have rounder corners.
  marketing-tab:
    type: tab
    backgroundColor: transparent
    textColor: '#716f6d'
    rounded: 9999px
    padding: 6px 35px
    typography: 16px / 600
    selected: 'fg #ffffff (the dark pill behind the label is drawn by another element, not compared)'
    hover: no change in the compared scope (self, its ::before/::after, 1 descendant, 3 ancestor levels) on both 패션 and the selected 라이프스타일 — measured 2026-09-29
    pressed: no change in the compared scope (same scope, both tabs) — measured 2026-09-29
    focus: no focus indication in the compared scope (same scope) on the selected tab (Tab 14) — measured 2026-09-29
    use: Interactive category switcher on current marketing (KR home; the US page read 6px 20px padding on 2026-07-12)
  docs-icon-button:
    type: button
    backgroundColor: transparent
    textColor: rgba(0,0,0,0.85)
    rounded: 6px
    hover: bg rgba(28, 28, 28, 0.08); fg rgba(0, 0, 0, 0.6) → rgba(0, 0, 0, 0.85) on the svg icon
    pressed: bg rgba(28, 28, 28, 0.08); fg rgba(0, 0, 0, 0.6) → rgba(0, 0, 0, 0.85) on the svg icon
    focus: outline 3px rgba(97, 87, 234, 0.3), offset 0 (authored ring) — measured 2026-09-29
    use: Compact icon action in product documentation
  header-cta:
    type: button
    backgroundColor: '#242428'
    textColor: '#ffffff'
    rounded: 999px
    padding: 9px 14px
    size: 127px x 43px
    typography: 16px / 600
    hover: 'bg #3a3a3f'
    pressed: 'bg #3a3a3f'
    use: 'Signup button in the sticky header, as read in July and September 2026. In January 2027 it is smaller, black on the plans page and white over the photograph of the home page: see Top bar, phone.'
  nav-link:
    type: tab
    backgroundColor: transparent
    textColor: '#000000'
    rounded: 999px
    padding: 6px 12px
    height: 37px
    typography: 16px / 400
    hover: bg rgba(36, 36, 40, 0.05)
    pressed: bg rgba(36, 36, 40, 0.05)
    focus: 'outline 2px #242428, offset 2px (authored ring); bg rgba(36, 36, 40, 0.05) — measured 2026-09-29'
    use: Header navigation trigger at home::[data-omd-capture="1"] to [data-omd-capture="5"]
  header-login-link:
    type: button
    backgroundColor: transparent
    textColor: '#000000'
    rounded: 999px
    padding: 6px 12px
    height: 37px
    typography: 16px / 400
    states: read at rest only
    use: Header 로그인 control at home::[data-omd-capture="6"]
  marketing-band-cta:
    type: button
    backgroundColor: '#242428'
    textColor: '#ffffff'
    rounded: 1368.71px
    padding: 10px 22px
    size: 125px x 48px
    typography: 18px / 400
    states: read at rest only
    use: Dark button of a section, as read in July 2026. On the home page of January 2027 a word with a chevron stands in its place.
  customer-case-carousel-nav:
    type: button
    backgroundColor: rgba(255, 255, 255, 0.2)
    textColor: '#ffffff'
    rounded: 9999px
    padding: 0px
    size: 48px x 48px
    states: default captured 2026-07-12 (four occurrences on home and us); not probed
    use: Translucent carousel arrow over the dark customer-case media at home::[data-omd-capture="23"]
  demo-input:
    type: input
    backgroundColor: transparent
    textColor: '#0a0b0b'
    padding: 0px 4px
    size: 428px x 27px
    typography: 17px / 400
    states: read at rest only
    use: Marketing demo prompt input (role=combobox) at home::[data-omd-capture="10"]
  docs-search-button:
    type: button
    backgroundColor: rgba(0, 0, 0, 0.05)
    textColor: rgba(0, 0, 0, 0.85)
    rounded: 12px
    padding: 11px 14px
    size: 250px x 44px
    states: default captured 2026-07-12 on both documentation pages; not probed
    use: Documentation header search trigger at surface-3::[data-omd-capture="1"]
fonts:
  roles:
    ui: Pretendard
    marketing: Pretendard
    docs: Inter
---

# Design System Inspiration of Channel Talk

## Overview

### Visual Theme & Atmosphere

Channel Talk's site opens with a photograph and speech bubbles of clouded glass, then goes on in white and warm grey with a black, fully rounded main button; its product system Bezier is another look, small and violet.

On the home page a person looks at a phone under a blue sky; white words stand at the left and two bubbles of clouded glass lie over the picture. Below it the page turns white. On a desktop headings are heavy, close and mostly centred; panels are a warm grey without an edge and with large corners, and one black band compares Channel's answer with others, its own column in pale violet. The main button is a black pill; over the photograph the one in the top bar is white. Plans stand in white cards with a fine warm edge. Bezier, the company's published system for its product, works with low controls, slightly rounded corners and one violet for what one can do; what is switched on is green.

- The opening is a photograph over the whole window, and the product appears in it as two speech bubbles instead of a picture of a screen.
- The main button in the body of the home page is black and fully rounded, and so are the filled buttons of the plans. Others are not: the first plan has an outlined button, and over the photograph the one in the top bar is white. Violet stays with the logo, the strip above the top bar and the column of Channel in the table.
- Panels are kept apart by a warm grey ground and large corners; the ones read have no shadow.
- Site and product system do not share their buttons: fully rounded ones on the pages read, low violet ones with slightly rounded corners in Bezier.

This is our reading of the screens, not the company's own words.

Read on 1 January 2027 on channel.io: the home page on a desktop and on a phone, and the plans and the blog on a phone. The components called Bezier were read on the same day in the public examples of the company's own library; they are examples, not screens of the product. The product itself, desk.channel.io, does not let robots read it and was not opened. The page about the customer messenger was seen and not read; its buttons are violet, unlike those of the home page.

### Primary tasks

- Answer a customer in live chat from the team inbox
- Review the conversations a support team has handled
- Configure a customer channel using the product documentation
- Judge whether the platform fits an ongoing customer workflow

### Brand Narrative

Channel Talk presents customer communication as a durable operating capability rather than a support widget. Official rebrand material describes the visual change as a way to express the company's identity and culture more honestly, while official product updates show the platform continuing to combine messaging operations with AI-assisted service. The public Bezier repository is a separate but complementary signal: Channel has invested in reusable product primitives, even though this reference does not use that repository to fabricate current private-app values. Across these sources, the company consistently frames conversation as the place where support, sales, and long-term customer understanding meet. The visual move toward warmer editorial surfaces supports that human relationship, while the operational product story remains structured around inboxes, configuration, documentation, and AI-assisted work. Reuse should therefore strengthen continuity between people and tools, not flatten every surface into one marketing style.

### Principles

1. **The customer is the answer.** Start from a real conversation or task rather than feature spectacle.
2. **Warmth supports operational clarity.** Editorial cream, photography, and rounded cards humanize a complex service platform.
3. **Evidence domains stay separate.** Marketing, documentation, Bezier, and private product surfaces cannot silently overwrite one another.
4. **AI should remove routine work.** Describe assistance in terms of what people can focus on next, without inventing outcomes.

### Personas

Public product material supports task contexts, not verified biographical personas:
- A support lead reviewing conversations and adopting current AI-assisted operations.
- A frontline agent using product documentation to configure or troubleshoot a customer channel.
- A growth or commerce operator evaluating whether Channel Talk fits an ongoing customer relationship workflow.

Project-specific names, ages, company sizes, locations, and quantitative goals are intentionally unspecified and must come from the product brief rather than this public reference.

## Colors

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of the pages
- `surface` (`#f7f6f3`): information panels of the home page, track of the industry tabs
- `chosen-tab` (`#313130`): pill of the chosen industry

**Text**
- `foreground` (`#000000`): headings, main button, ground of the comparison
- `primary` (`#242428`): name and price of a plan, edge of the outlined button, cells of the comparison
- `rgba(0, 0, 0, 0.6)`: text under a heading, summary of an article
- `rgba(0, 0, 0, 0.4)`: date and writer of an article
- `secondary` (`#716f6d`): industries that are not chosen

**Lines**
- `hairline` (`#e4e4e5`): line under the tabs of the home page
- `plan-edge` (`#e7e3de`): edge of a plan

**Accents**
- `own-column` (`#aaa8fd`): words in Channel's column of the comparison
- `plan-highlight` (`#0049a2`): some lines of a plan, most of them about AI
- `bezier-action` (`#6157ea`): Bezier: main button, chosen tab

**Status**
- `bezier-on` (`#20ab55`): Bezier: chosen radio button, switch that is on
- `bezier-danger` (`#e1535d`): Bezier: button that deletes

### Current marketing roles
- **Charcoal** (`primary`, `#242428`): name and price of a plan, edge of the outlined button and cells of the comparison in January 2027. The filled signup buttons had it in July and September 2026; the main button is `foreground` now.
- **Canvas** (`#ffffff`): page and neutral content canvas.
- **Warm surface** (`#f7f6f3`): repeated card and section background.
- **Foreground** (`#000000`): dominant marketing and documentation text.
- **Secondary** (`#716f6d`): marketing supporting copy and inactive tab labels.
- **Dark editorial surface** (`#3a3530`): repeated customer-case media field.
- **Hairline** (`#e4e4e5`): edge of the marketing card in July 2026, line under the tabs of the home page in January 2027.

Bezier's historical Cobalt `#329BE7` is not promoted as a universal current primary: it was not the conversion color on the public pages read here. The examples of Bezier read in January 2027 use `bezier-action`. Authenticated Inbox status colors remain unresolved.

## Typography

### Type sizes in Bezier

Published in the tokens of the library, without a line height to go with each.

- size 11: size `11px`
- size 12: size `12px`
- size 13: size `13px`
- size 14: size `14px`
- size 15: size `15px`
- size 16: size `16px`
- size 17: size `17px`
- size 18: size `18px`
- size 22: size `22px`
- size 24: size `24px`
- size 30: size `30px`
- size 36: size `36px`

### Font evidence boundary

| Evidence class | Resolution |
|---|---|
| Official product-use | Bezier is an official product design-system implementation, but the inspected repository context is not treated as proof for every current private app surface. |
| Live surface-use | Pretendard loaded/high with 484 visible uses on marketing; Inter aliases loaded/high with 581 combined visible uses on product docs, both as read in July 2026. In January 2027 the home page asks for Pretendard; the plans and the blog on the same site ask for Inter and, for Hangul, Noto Sans KR, and NotoSansKR 400 and 700 were loaded on both (400 on the home page too). Which face drew each Hangul letter was not checked. |
| Official distributed asset | No Channel-exclusive redistributable brand font is promoted. |
| Declared-only | As read in July 2026: NotoSansKR, Poppins, fallback faces, and unused locale declarations, kept as metadata only. In January 2027 NotoSansKR was loaded, as said above. |
| Unresolved | Authenticated app overrides and unobserved locale behavior remain unresolved. |

`NotoSansJP` was loaded for one visible body use and remains a surface-local observation, not the universal family. No BildV5 declaration or visible use appeared in the fresh capture, so it is omitted.

### Steps read in July 2026

The steps read in January 2027 stand in the front matter, each with what it is for. The heading of a section on the home page is smaller now: see `section-title`.

| Role | Surface | Size | Weight | Line height | Tracking |
|---|---|---:|---:|---:|---:|
| Section heading | Marketing | 44px | 600 | 62px | -0.88px |
| Card heading | Marketing | 25px | 600 | 32px | -0.5px |
| Body / CTA | Marketing | 18px | 400 | 28px | -0.18px |
| Category tab | Marketing | 16px | 600 | 25px | -0.16px |
| Article heading | Docs | 24px | 700 | 34px | -0.5px |
| Article body | Docs | 17px | 400 | 27px | -0.1px |

## Layout

- Marketing uses wide centered sections with strong vertical breaks and generous 30–45px internal spacing.
- Editorial cards use large corners, 35px to 40px; documentation controls remain compact at 6–8px.
- Do not transfer marketing's full-pill geometry to uninspected product controls.
- Preserve the separation between marketing composition and documentation density.

### Columns and margins

- channel.io/kr, 1440 wide: content 1320px; 60px from the edge; 35px between blocks; pictures covered 27% of the page when it was read
- channel.io/kr, 390 wide: content 342px; 24px from the edge; 35px between blocks; pictures covered 35% of the page when it was read
- channel.io/kr/pricing, 390 wide: content 358px; 16px from the edge; 15px between blocks; pictures covered 7% of the page when it was read
- channel.io/kr/blog, 390 wide: content 350px; 20px from the edge; 32px between blocks; pictures covered 17% of the page when it was read

### Pictures

- Photo, in Opening of the home page, desktop: One person in daylight with a phone in hand, warm clothes before a blue sky, with room at the left for the words.
- Drawing, in Article in the list, phone: Title cards with large letters on one strong colour, and woollen figures for news of the company.

### Corners in Bezier

Published in the tokens of the library as numbers without a unit. The button and the field of the examples use 8, and the dialog 20.

- radius 2: corner `2`
- radius 3: corner `3`
- radius 4: corner `4`
- radius 6: corner `6`
- radius 7: corner `7`
- radius 8: corner `8`
- radius 10: corner `10`
- radius 12: corner `12`
- radius 14: corner `14`
- radius 16: corner `16`
- radius 20: corner `20`
- radius 32: corner `32`

### Responsive Behavior

The public marketing system retains full-pill controls and rounded editorial cards while reducing horizontal section padding and tab padding on narrower layouts. Exact private-product breakpoints and mobile-native behavior are unresolved and should not be inferred from the marketing site.

## Elevation & Depth

The panels of the marketing pages are flat. Marketing cards use background, border, radius, and photography for separation; no reusable shadow token was established. The dialog of Bezier carries a soft shadow, given in its list. Documentation overlays and authenticated product elevation remain unresolved.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.flat`: `none`

## Motion & Easing

No duration or easing was established on the site. Bezier publishes its own in its tokens; they are not listed here. The six tab expansions prove state change, not a universal animation specification; the site gives no motion value. The 2026-09-29 probe read transition declarations on the marketing and documentation controls; none is promoted as a motion token.

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Opening of the home page, desktop

A photograph fills the window: a person with a phone under a blue sky. At the left stand a white sentence in three lines, a black pill button, small signs of the services it connects to and one short line. Two speech bubbles of clouded glass lie over the picture, a question and an answer.

- part: 1440px × 1000px
  - picture (photo: person with a phone outdoors, wide, by the company): full × 1000px · pad 153px 527.8px 261.9px 60px · gap 15px
    - row: gap 8px · set in 546.2px 78.9px
      - box: 6px × 6px · fill #908aff · corner round
      - text (what is new): 14px/400 line 20px · canvas
      - icon (chevron-right, light): 5px × 9px · #d8d2d1
    - text (sentence of the opening): opening-title · canvas · 3 lines
    - row: full · pushed apart · 24px after the one before
      - column: gap 28px · top
        - box: 155.6px × 52px · content in the middle · row · fill foreground · corner round
          - text "무료로 시작하기": button · canvas
        - row: gap 11px
          - icon (own shape): 17px × 17px · canvas
          - icon (phone, fill): 17px × 17px · canvas
          - icon (own shape): 19px × 17px · canvas
          - icon (own shape): 17px × 17px · canvas
          - icon (own shape): 13px × 15px · canvas · 13px after the one before
          - text (a word about the services): 13.17px/400 line 20px track -0.13px · canvas
        - text (a word about the customers): 14px/400 line 22px track -0.14px · canvas · 8px after the one before
      - column: gap 23px · bottom
        - box: 299.2px × 85.8px · pad 14.8px 19.8px 16.3px 15.8px · gap 7px · fill rgba(106, 106, 106, 0.34) · corner 18.7px · shadow rgba(255, 255, 255, 0.05) 0px 0px 0px 0.78px inset, rgba(255, 255, 255, 0.32) 1px 1px 0px 0px inset, rgba(255, 255, 255, 0.16) -1px -1px 0px 0px inset, rgba(255, 255, 255, 0.08) 0px 0px 14px 0px inset · right
          - text (name of a person): 11.36px/400 line 23.95px track -0.11px · #f9f9f7 · opacity 0.7
          - text (question): 15.31px/400 line 23.95px track -0.11px · #f9f9f7
        - box: 266.6px × 112.5px · pad 15.8px 19.7px 16.3px 15.8px · gap 6px · fill rgba(106, 106, 106, 0.34) · corner 18.7px · shadow rgba(255, 255, 255, 0.05) 0px 0px 0px 0.78px inset, rgba(255, 255, 255, 0.32) 1px 1px 0px 0px inset, rgba(255, 255, 255, 0.16) -1px -1px 0px 0px inset, rgba(255, 255, 255, 0.08) 0px 0px 14px 0px inset
          - row: gap 8px
            - icon (own shape): 26.7px × 26.7px · #d6e1e7
            - text (name of the one who answers): 11.36px/400 line 23.95px track -0.11px · #f9f9f7 · opacity 0.7
          - text (answer): 15.31px/400 line 23.95px track -0.11px · #f9f9f7 · 2 lines
    - picture (drawing: edge of a pill, wide, by the company): 249.6px × 32px · corner round · laid over at top 147px middle
    - picture (drawing: thin frame over the picture, tall, by the company): 470px × 558px · corner 35px · laid over at bottom 0px middle

### Main button, home page

Main button of the home page: black, fully round at its ends; it shrinks a little when pressed.

- part: 155.6px × 52px · content in the middle · row · fill foreground · corner round
  - text "무료로 시작하기": button · canvas

### Top bar, phone

The logo, a small black pill that starts the sign-up, a magnifying glass and the menu.

- part: 390px × 72px · pad 0px 33.3px 0px 24px · gap 33px · row
  - logo (combined): 112.5px × 30px
  - box: 111.1px × 30px · content in the middle · row · fill foreground · corner round
    - text "무료로 시작하기": 14px/600 line 22px track -0.11px · canvas
  - icon (search, regular): 20px × 20px · foreground · 14.5px after the one before
  - icon (menu, regular): 18px × 16px · foreground · 23.7px after the one before

### Industry tabs, desktop

Chooses whose story stands below. The chosen one is a dark pill on a warm grey track.

- part: 597px × 50.1px · pad left 5px · gap 77px · row · fill surface · corner round
  - box: 99.2px × 40.1px · content in the middle · row · fill chosen-tab · corner round
    - text "F&B": 16px/600 line 25px · canvas
  - 4 × text "가전 | 뷰티 | 라이프스타일 | 트래블": 16px/600 line 25px · secondary · 42px after the one before

### Plan, phone

The first of the plans: name, price, an outlined button, then what is in it by groups, each line with a small sign. The plans after it have a black button.

- part: 358px × 576px · pad 29px 25px 25px · gap 6px · fill rgba(255, 255, 255, 0.34) · line 1px solid plan-edge · corner 20px
  - text (name of the plan): plan-name · primary
  - text (price of the plan): 25px/500 line 30px track -0.25px · primary · 8px after the one before
  - box: full × 44px · pad 9.5px 18px · fill canvas · line 1px solid primary · corner round · 55px after the one before
    - text "무료로 시작하기": plan-button · primary · centre
  - text (name of a group): plan-group · rgba(0, 0, 0, 0.6) · 30px after the one before
  - row: gap 15px
    - icon (circle-dollar-sign, regular): 14px × 14px · foreground
    - text (first thing in the group): 14px/700 line 22px · foreground
  - row: gap 15px
    - icon (sparkle, regular): 14px × 14px · #999999
    - text (thing in the plan): plan-line · foreground
  - row: gap 15px · set in 2px
    - icon (notebook-pen, regular): 13.5px × 14px · #999999
    - text (thing in the plan): plan-line · foreground
  - text (name of a group): plan-group · rgba(0, 0, 0, 0.6) · 20.5px after the one before
  - row: gap 15px · set in 2px
    - icon (send-horizontal, regular): 13px × 13.5px · #999999
    - text (thing in the plan): plan-line · foreground
  - text (name of a group): plan-group · rgba(0, 0, 0, 0.6) · 20.5px after the one before
  - row: gap 15px
    - icon (circle-dollar-sign, regular): 14px × 14px · foreground
    - text (first thing in the group): 14px/700 line 22px · foreground
  - row: gap 14px
    - icon (users, regular): 16px × 13px · #999999
    - text (thing in the plan): plan-line · foreground
  - box: 80.8px × 31px · pad 0px 0px 1.5px · line 0 | 0 | 1px dotted primary | 0 · 20.5px after the one before
    - text "기능별 단가표": 14px/600 line 30px · primary

### Article in the list, phone

Words at the left, a small wide picture at the right. Title and summary take two lines each and end in dots when they are longer. 48px to the one below.

- part: 350px × 136px · gap 24px · row
  - column: gap 4px
    - text (title of the article): article-title · rgba(0, 0, 0, 0.85) · 2 lines
    - text (summary): article-text · rgba(0, 0, 0, 0.6) · 2 lines
    - text (date and writer): article-text · rgba(0, 0, 0, 0.4) · 12px after the one before
  - box: 100px × 54.4px · pad 1px · fill rgba(0, 0, 0, 0.03) · line 1px solid rgba(0, 0, 0, 0.08) · corner 12px
    - picture (drawing: card with large letters, wide, by the company): full × 52.4px · corner 12px

### Button, Bezier

The main button of the system, with a sign before and after the word. The second in rank has a pale violet ground, the third none.

- part: 110.1px × 36px · pad 0px 15.5px 0px 12.5px · gap 9px · row · fill bezier-action · corner 8px
  - icon (plus, regular): 15px × 15px · canvas
  - text (action): 14px/700 line 18px · canvas
  - icon (chevron-right, regular): 7.5px × 13.5px · canvas · 13px after the one before

### Field with a label, Bezier

A heavy label with a question mark that explains it, the field, and a grey line of help below.

- part: 400px × 80px · gap 4px
  - row: gap 8px · set in 2px
    - text (label): plan-group line 18px · rgba(0, 0, 0, 0.85)
    - icon (circle-question-mark, fill): 14px × 14px · #999999
  - box: full × 36px · pad 9px 12px · fill #fbfbfb · corner 8px · shadow rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(0, 0, 0, 0.15) 0px 0px 0px 1px inset
    - text (hint): plan-line line 18px · rgba(0, 0, 0, 0.4)
  - text (help): 13px/400 line 18px · rgba(0, 0, 0, 0.4) · set in 2px 2px

### List item, Bezier

A grey sign, a name and two small lines that explain it.

- part: 400px × 66px · pad 6.5px 6px 6.5px 7.5px · gap 3px
  - row: gap 10px
    - icon (inbox, fill): 17px × 14px · #999999
    - text (name of the item): plan-line line 18px · rgba(0, 0, 0, 0.85)
  - text (what it does): 12px/400 line 16px · rgba(0, 0, 0, 0.6) · 2 lines · set in 26.5px 0px

### Tabs, Bezier

The chosen tab is violet with a rounded line below it. At the right stand links of the same size.

- part: 400px × 45px · pad 12.5px 14px 0px 1px · gap 12px · shadow rgba(0, 0, 0, 0.05) 0px -1px 0px 0px inset
  - row: gap 28px · pushed apart after 3 · set in 13px 0px
    - text (chosen tab): 14px/700 line 18px · bezier-action
    - text (tab): 14px/700 line 18px · rgba(0, 0, 0, 0.4)
    - text (last tab): 14px/700 line 18px · rgba(0, 0, 0, 0.4)
    - text (link): 14px/700 line 18px · bezier-action
    - icon (square-arrow-out-up-right, regular): 12px × 12px · bezier-action · 6.5px after the one before
    - text (second link): 14px/700 line 18px · bezier-action · 30.5px after the one before
  - box: 58.2px × 3px · fill bezier-action · corner 1.5px

### Radio buttons, Bezier

The chosen one is a green ring with a white middle, the others a grey ring.

- part: 81.4px × 108px · pad 8.5px 0px 9px 1px · gap 18px
  - row: full · gap 13px
    - box: 18px × 18px · content in the middle · row · fill bezier-on · corner round
      - box: 8px × 8px · fill canvas · corner round
    - text (first choice): plan-line line 18px · rgba(0, 0, 0, 0.85)
  - row: gap 13px
    - box: 18px × 18px · fill #fdfdff · corner round · shadow rgba(0, 0, 0, 0.15) 0px 0px 0px 2px inset
    - text (second choice): plan-line line 18px · rgba(0, 0, 0, 0.85)
  - row: gap 13px
    - box: 18px × 18px · fill #fdfdff · corner round · shadow rgba(0, 0, 0, 0.15) 0px 0px 0px 2px inset
    - text (third choice): plan-line line 18px · rgba(0, 0, 0, 0.85)

### Dialog before deleting, Bezier

Asks once more before something is deleted. In the example it is as wide as its sentence, and a pale violet line is seen around the button that goes back. The button that deletes is red and stands last.

- part: 835.6px × 156px · pad 24px · gap 12px · fill canvas · corner 20px · shadow rgba(0, 0, 0, 0.08) 0px 4px 24px 0px, rgba(0, 0, 0, 0.05) 0px 0px 2px 1px, rgba(255, 255, 255, 0.12) 0px 0px 2px 0px inset
  - text (what is asked): 16px/700 line 24px track -0.1px · rgba(0, 0, 0, 0.85)
  - text (what will happen): 15px/400 line 20px track -0.1px · rgba(0, 0, 0, 0.85)
  - row: gap 6px · right · 16.5px after the one before
    - box: 75.8px × 36px · content in the middle · row · fill rgba(0, 0, 0, 0.05) · corner 8px
      - text (way back): 14px/700 line 18px · rgba(0, 0, 0, 0.6)
    - box: 162.2px × 36px · content in the middle · row · fill bezier-danger · corner 8px
      - text (the action itself): 14px/700 line 18px · canvas

### Main button and field

- Button "무료로 시작하기", 156 × 52px, desktop: hover: no change; pressed: transform matrix(0.97, 0, 0, 0.97, 0, 0); focus: no change.
- Button "무료로 시작하기", the black filled button of a plan, not the outlined one of the first plan, 308 × 44px, phone: pressed: no change; focus: ring solid rgba(0, 73, 162, 0.28) 3px away.

### Components read in July and September 2026

These were read on channel.io and docs.channel.io before. On the home page read on 1 January 2027 the main button is black with a heavier word, 52px high, and shrinks a little when pressed; the button in the top bar is smaller; the panels have no edge and rounder corners; and a word with a chevron stands where the dark and the outlined "자세히 보기" buttons were. Those are described above.

Rest values are the July 2026-07-12 capture unless marked. Hover, pressed and keyboard focus were measured on 2026-09-29 with the fixed live state probe (logged out, keyboard walk first, nothing activated); "no change" means no computed change across the control, its ::before/::after, every descendant and 3 ancestor levels, and nothing wider.

#### Marketing outline action
- Transparent background, black label, 1px `#242428` border
- Full-pill radius, 10px × 22px padding; Pretendard 18px/400/28px
- Hover and pressed (2026-09-29): background `rgba(0, 0, 0, 0.04)`; keyboard focus: no change within scope

#### Marketing information card
- `#f7f6f3` surface, 1px `#e4e4e5` border, 35px radius
- 30px × 35px padding, with 10px internal gap in the captured variant
- July values only: no interactive element on the 2026-09-29 home matches it, so it was not probed

#### Marketing category tab
- Transparent surface, `#716f6d` label, full-pill hit area
- 6px × 35px padding on the KR home (July and 2026-09-29); the US page read 6px × 20px in July; Pretendard 16px/600/25px
- Selected state was observed in six safe tab expansions across KR/US pages; the selected label is `#ffffff`, and the dark pill behind it is drawn by another element
- Hover and pressed (2026-09-29): no change within scope on an unselected and the selected tab
- Keyboard focus: no change within scope on the selected tab; the tablist uses a roving tabindex, so the unselected tabs (tabIndex -1) are not reached by Tab and their focus is unmeasured

#### Documentation icon action
- Transparent compact control with 6px radius
- Loaded Inter alias; 20×20px
- Hover and pressed (2026-09-29): background `rgba(28, 28, 28, 0.08)` and the icon `rgba(0, 0, 0, 0.6)` → `rgba(0, 0, 0, 0.85)`; its parent sidebar item takes `rgba(0, 0, 0, 0.05)` at the same time
- Keyboard focus: a 3px `rgba(97, 87, 234, 0.3)` outline, offset 0

#### Header CTA link
- `#242428` background, `#ffffff` label, 999px pill radius
- 9px × 14px padding, 127×43px; Pretendard 16px/600
- Hover and pressed (2026-09-29): background `#3a3a3f`
- Keyboard focus: unmeasured. The link has no href attribute, so Tab never reaches it

#### Header navigation link
- Transparent, `#000000` label, 999px radius, 6px × 12px padding, 37px tall; Pretendard 16px/400
- Hover and pressed (2026-09-29, on 가격 안내): background `rgba(36, 36, 40, 0.05)`
- Keyboard focus: a 2px `#242428` outline, offset 2px, over the same background. The other four triggers are anchors without href that Tab skips; their focus is unmeasured

#### Header 로그인
- Transparent, `#000000` label, 999px radius, 6px × 12px padding, 37px tall; Pretendard 16px/400
- Default only; not probed. On 2026-09-29 it had no href attribute

#### Section band CTA
- `#242428` background, `#ffffff` label, pill (computed radius 1368.71px)
- 10px × 22px padding, 125×48px; Pretendard 18px/400; six July occurrences
- Default only; not probed

#### Customer-case carousel arrow
- `rgba(255, 255, 255, 0.2)` over the dark media, `#ffffff` icon colour, 9999px radius, 48×48px
- Default only; not probed

#### Demo prompt input
- Transparent, `#0a0b0b` text, 0px × 4px padding, 428×27px; Pretendard 17px/400; `role=combobox`
- Default only; not probed. Its submit button was captured disabled, so it gives no rest value

#### Documentation search trigger
- `rgba(0, 0, 0, 0.05)` background, `rgba(0, 0, 0, 0.85)` text, 12px radius, 11px × 14px padding, 250×44px
- Default only; not probed

Authenticated inbox rows and error or success patterns of the product are not described: no source read here shows them. The dialog above is an example of Bezier. The Channel Talk messenger widget is excluded.

### Published component roster

Bezier publishes **60 components** from `@channel.io/bezier-react`, enumerated by that package's
own public export index (`packages/bezier-react/src/index.ts`, read 2026-09-19). The repository
carries 71 directories under `src/components/`, but five of them — `AlphaTokenProvider`,
`BetaTokenProvider`, `TokenProvider`, `BaseButton`, `BaseTagBadge` — are never exported, so the
package does not publish them. Of the 66 entries the index does export, six are providers and
render utilities rather than components — `AppProvider`, `ThemeProvider`, `FeatureProvider`,
`WindowProvider`, `AutoFocus`, `VisuallyHidden` — and are excluded here. That leaves 60.

Button, FormControl, ListItem, Tabs, RadioGroup and ConfirmModal were read on 1 January 2027 in the public
examples of the package and stand above, each with Bezier in its title. They are examples of the library, not screens of
the signed-in product. Of Switch only one colour was taken, that of a switch that is on (`bezier-on`). For every other name
below no value, state or geometry is asserted. The components of the
marketing and documentation pages were read on `channel.io` and `docs.channel.io`, a different evidence domain from the
package.

Published without either prefix (44): Avatar, AvatarGroup, Badge, Banner, Box, Button, ButtonGroup, Center, CheckableAvatar, Checkbox, ConfirmModal, Divider, Emoji, FormControl, FormGroup, FormHelperText, FormLabel, Help, Icon, KeyValueItem, ListItem, Modal, NavGroup, NavItem, OutlineItem, Overlay, ProgressBar, RadioGroup, SectionLabel, SegmentedControl, Select, Slider, SmoothCornersBox, Spinner, Stack, Status, Switch, Tabs, Tag, Text, TextArea, TextField, Toast, Tooltip

Alpha-prefixed (13): AlphaAvatar, AlphaAvatarGroup, AlphaButton, AlphaDialogPrimitive, AlphaFloatingButton, AlphaFloatingIconButton, AlphaIconButton, AlphaLoader, AlphaStatusBadge, AlphaToggleButton, AlphaToggleButtonGroup, AlphaToggleEmojiButtonGroup, AlphaTooltipPrimitive

Legacy-prefixed and deprecated (3): LegacyIcon, LegacyStack, LegacyTooltip

The three-way split is the repository's own, not a grouping added here. Bezier's changelog for
2.0.1 records "Remove the `/alpha` directory and add the `Alpha` prefix to alpha components"
(PR #2140, `https://github.com/channel-io/bezier-react/blob/main/packages/bezier-react/CHANGELOG.md`),
so the prefix is how the package marks its alpha track, in the repository's own words. The three
`Legacy*` entries are deprecated by the repository itself: `LegacyIcon` and `LegacyTooltip` carry
`@deprecated` in source, and `LegacyStack`'s own documentation page warns that it "is no longer
supported for updates and may be removed in the next major version." Both tracks are published;
neither should be read as the package's current recommended surface.

### States

The July capture safely observed the marketing tab's selected state; its documentation "pressed" frames were transition frames with no value. The 2026-09-29 live state probe measured hover, pressed and keyboard focus on five controls — the hero CTA (opacity 0.85; no focus change), the outline pill (`rgba(0, 0, 0, 0.04)`; no focus change), the selected customer-case tab (no change in any state), the 가격 안내 nav link (`rgba(36, 36, 40, 0.05)`; a 2px `#242428` outline) and the docs chevron (`rgba(28, 28, 28, 0.08)`; a 3px `rgba(97, 87, 234, 0.3)` outline) — and hover and pressed on two more: the header CTA (`#3a3a3f`) and the unselected 패션 tab (no change). Their keyboard focus is unmeasured because Tab never reaches them. No canonical empty, loading, error, success, disabled, or authenticated Inbox state is promoted.

## Do's and Don'ts

### Do
- Use current surface-local evidence and label marketing versus documentation roles.
- Make the main button in the body of the home page `#000000`, with fully round ends.
- The first plan has an outlined button, the plans after it a black filled one: do not make every button of the marketing surfaces black.
- On the marketing surface of the home page keep the warm grey ground, the large corners and the black, fully rounded main button together.
- Preserve Bezier as official system history and implementation context.

### Don't
- Do not call Cobalt the universal current primary without current product evidence.
- Do not substitute a system font, BildV5, or a Noto declaration for the surface family that was loaded: Pretendard on the home page, Inter for Latin on the plans and the blog. Noto Sans KR is the Hangul face that the plans and the blog ask for, beside Inter.
- Do not generate Inbox components or semantic states from generic SaaS conventions.
- Do not give the hero CTA the header link's `#3a3a3f` hover; it faded to opacity 0.85 in September 2026, and in January 2027 it stayed as it is when pointed at and shrank a little when pressed.

## Voice & Tone

Official Channel Talk writing centers customers, conversations, and practical operational improvement. The tone is direct and optimistic rather than ceremonial: explain what a team can do, why it improves a customer relationship, and where AI removes routine work. Product updates should name the affected workflow, the person who benefits, and the next available action. Support guidance should stay calm and procedural, while brand stories may be warmer and more reflective. Avoid unsupported performance numbers, excessive futurism, and generic “all-in-one revolution” language.

## Agent Prompt Guide

> Build a page in the look of channel.io: a photograph over the whole first window with a white sentence at the left and two speech bubbles of clouded glass over it, then white ground, heavy headings in the middle, warm grey panels without an edge and with large corners, and a black, fully rounded main button. The home page asks for Pretendard; the plans and the blog ask for Inter and, for Hangul, Noto Sans KR. For a tool in the look of the product use Bezier instead: low controls, slightly rounded corners, one violet for actions and green for what is on, set in Inter. Use the documentation scale for documentation-like pages. Do not draw inbox screens as if they were Channel Talk's: none was read.

## Governance

### Known Gaps

- **Contrast, `marketing-outline`.** Text `#000000` on `#00000000` measures 1.00:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `marketing-tab`.** Text `#716f6d` on `#00000000` measures 4.20:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `docs-icon-button`.** Text `#000000d9` on `#00000000` measures 1.00:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `nav-link`.** Text `#000000` on `#00000000` measures 1.00:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `header-login-link`.** Text `#000000` on `#00000000` measures 1.00:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `customer-case-carousel-nav`.** Text `#ffffff` on `#ffffff33` measures 1.00:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `demo-input`.** Text `#0a0b0b` on `#00000000` measures 1.07:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `docs-search-button`.** Text `#000000d9` on `#0000000d` measures 1.00:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
