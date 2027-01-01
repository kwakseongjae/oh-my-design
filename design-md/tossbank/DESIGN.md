---
name: Toss Bank
colors:
  brand: '#0064ff'
  brand-gray: '#202632'
  primary: '#3182f6'
  canvas: '#ffffff'
  foreground: '#212529'
  foreground-strong: '#191f28'
  foreground-secondary: '#4e5968'
  muted: '#6b7684'
  hairline: '#e5e8eb'
  border: '#d1d6db'
  surface-muted: '#f2f4f6'
  home-ground: '#101013'
  footer-ground: '#0b0b0d'
  hero-blue: '#e8f3ff'
  heading: '#333d4b'
  quiet: '#8b95a1'
  on-dark-muted: '#b0b8c1'
typography:
  marketing-title:
    fontSize: 48px
    fontWeight: 700
    lineHeight: 62.4px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: title of a part of the home page; not a size of the app
  navigation:
    fontSize: 15px
    fontWeight: 500
    lineHeight: 22.5px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: site menu
  docs-body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: Observed product-disclosure and protected-products content text (read 2026-07-12)
  docs-utility:
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.6
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: Observed compact documentation control text (read 2026-07-12)
  lead:
    fontSize: 20px
    fontWeight: 500
    lineHeight: 32px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: the line under the headline
  article-title:
    fontSize: 17px
    fontWeight: 700
    lineHeight: 27.2px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: title of an article card
  menu-item:
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: products in the menu
  article-tag:
    fontSize: 12px
    fontWeight: 500
    lineHeight: 19.2px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: topic and date of an article card
  legal:
    fontSize: 11px
    fontWeight: 400
    lineHeight: 17.6px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: footer
  docs-title:
    fontSize: 36px
    fontWeight: 700
    lineHeight: 46.8px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: page title of the product disclosures
  docs-heading:
    fontSize: 19px
    fontWeight: 700
    lineHeight: 28.5px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: heads in the disclosures
  docs-text:
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: text of the disclosures
  product-promise:
    fontSize: 30px
    fontWeight: 700
    lineHeight: 39px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: the promise at the top of a product page
  product-heading:
    fontSize: 26px
    fontWeight: 700
    lineHeight: 33.8px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: headings of the account page
  loan-heading:
    fontSize: 24px
    fontWeight: 800
    lineHeight: 31.2px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: headings of the loan page
  phone-hero:
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: title over the first picture on a phone
  button:
    fontSize: 17px
    fontWeight: 600
    lineHeight: 25.5px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: the wide button, names of the rows that open
  product-text:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 25.5px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: text of the account page
  product-name:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 20.4px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: name of the product above the promise, on the account page
rounded:
  none: 0px
  compact: 20px
  pill: 40px
spacing:
  xs: 4
  sm: 8
  md: 12
  lg: 16
  xl: 32
components:
  docs-outline-button:
    type: button
    textColor: '#4e5968'
    border: '1px solid #4e5968'
    rounded: 40px
    padding: 4px 10px
    typography: 11/600 Toss Product Sans
    hover: bg rgba(217,217,255,0.11)
    pressed: bg rgba(217,217,255,0.11)
    focus: bg rgba(217,217,255,0.11); no outline, so the faint tint is the only focus signal — measured 2026-09-29
    use: Observed default documentation-chrome button on the two customer-information routes only.
  docs-tab:
    type: tab
    textColor: rgba(2,9,19,0.91)
    padding: 9px 14px
    typography: 16/400 Toss Product Sans (the button's computed style; the visible label span's size and weight were not read)
    selected: bg rgba(2,32,71,0.05) on a child span filling the tab (174.9px x 40px); the button stays transparent
    hover: no visible change (measured 2026-09-29)
    pressed: no visible change (measured 2026-09-29)
    focus: 'no visible indication: no change on the tab, its ::before/::after, 4 descendants or 3 ancestor levels, border included (fixed probe tool after Tab 13) — measured 2026-09-29'
    use: Observed selected documentation tab at product-disclosure only.
  pill-action:
    type: button
    backgroundColor: rgba(253,253,254,0.89)
    textColor: '#191f28'
    rounded: 100px
    padding: 18px 32px
    height: 63px
    typography: '17px / 700 / Toss Product Sans (label span; the button computes #212529 16px / 400)'
    hover: 'bg #ffffff'
    pressed: 'bg #ffffff'
    focus: 'no visible indication: outline none and no other compared property changes (measured 2026-09-29)'
    use: Home hero pill action 자세히 보기 on the dark hero; marketing evidence only
  article-card:
    type: card
    backgroundColor: transparent
    textColor: '#e5e8eb'
    rounded: 20px
    padding: 0px 0px 32px
    size: 319px x 348px
    hover: 'transform translateY(-8px); overlay gradient rgba(255,255,255,0.4) / rgba(209,209,253,0.05) → rgba(255,255,255,0.3) / rgba(217,217,255,0.11); title fg #e5e8eb → #3182f6'
    pressed: 'same as hover: transform translateY(-8px), overlay gradient to rgba(217,217,255,0.11), title fg #3182f6'
    focus: 'no visible indication: outline none and no other compared property changes (measured 2026-09-29)'
    use: Home article card (link to /articles/…); fg is the title text
  nav-menu:
    type: tab
    backgroundColor: transparent
    textColor: rgba(253,253,254,0.89)
    padding: 12px 0px
    typography: 15px / 500 / Toss Product Sans
    hover: 'fg #3182f6'
    pressed: 'fg #3182f6'
    focus: 'no visible indication: outline none and no other compared property changes (measured 2026-09-29)'
    use: Global header menu button (은행소개, 통장, 예금・적금 …) over the dark home hero
  docs-link:
    type: tab
    backgroundColor: transparent
    textColor: '#3182f6'
    padding: 0px 7px 0px 0px
    typography: 15px / 400 / Toss Product Sans
    hover: 'fg #0056b3'
    pressed: 'fg #0056b3'
    focus: outline browser default ring (outline-style auto), not brand — measured 2026-09-29
    use: Product-disclosure regulator link (금융감독원 금융소비자정보포털시스템 …)
  home-outline-button:
    type: button
    backgroundColor: transparent
    textColor: '#d1d6db'
    border: '1px solid #e5e8eb'
    rounded: 40px
    padding: 4px 10px
    height: 28px
    typography: 11px / 600 / Toss Product Sans
    hover: bg rgba(217,217,255,0.11)
    pressed: bg rgba(217,217,255,0.11)
    use: 'Home header 시작하기 over the dark hero: the same control as docs-outline-button in the home colour context'
  carousel-arrow:
    type: button
    backgroundColor: rgba(222,222,255,0.19)
    rounded: 50%
    padding: 10px
    size: 64px x 64px
    states: read at rest only
    use: Home hero carousel previous and next arrow (div role=button, outside the Tab order)
  category-tag:
    type: badge
    backgroundColor: transparent
    textColor: '#b0b8c1'
    typography: 12px / 500 / Toss Product Sans
    states: read at rest only
    use: Article-card category tag (span role=button, e.g. 일상)
  submenu-link:
    type: tab
    backgroundColor: transparent
    textColor: '#191f28'
    padding: 12px 0px
    height: 48px
    typography: 16px / 700 / Toss Product Sans
    states: read at rest only
    use: Header mega-menu product link (nav-pc-submenu), in the DOM before the menu opens
  footer-link:
    type: tab
    backgroundColor: transparent
    textColor: '#6b7684'
    typography: 13px / 400 / Toss Product Sans
    states: read at rest only
    use: Footer link
  data-table:
    type: listItem
    backgroundColor: '#ffffff'
    textColor: '#6b7684'
    border: '1px solid #d1d6db'
    height: 41px
    typography: 14px / 500 / Toss Product Sans
    states: default captured 2026-07-12 (168 body cells, 7 header cells); no state sample
    use: 'Protected-products table: header cells bg #f2f4f6 with #4e5968 text, body cells #ffffff with #6b7684 text, 1px #d1d6db grid, 41px rows'
fonts:
  roles:
    sans: Toss Product Sans
  faces:
    Toss Product Sans:
      scripts:
        - hangul
        - latin
      evidence:
        - official-product-use
        - live-surface-use
      surface: every text of tossbank.com
      platforms:
        - web
      source: https://toss.im/tossfeed/article/beginning-of-tps
      distribution: none-asserted
      note: Drawn for Toss by Sandoll, from the second version with Leedotype. Not offered to anyone, partners included; mini apps get it only through TDS components.
      substitutes:
        latin:
          family: IBM Plex Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Almost the same width and height. It is squarer and more technical, so some of the softness is lost.
        hangul:
          family: Pretendard Variable
          provider: other
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Width, height and darkness are all close, so the density of a Toss screen stays. The enlarged figures and symbols are lost.
      alternatives:
        latin:
          - family: Manrope
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: The nearest in darkness, with rounder letters. It has no Hangul, so pair it with a Korean face.
        hangul:
          - family: Asta Sans
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: The nearest in width, and it is on Google Fonts. It looks a little lighter.
---

# Design System Inspiration of Toss Bank (토스뱅크)

## Overview

### Visual Theme & Atmosphere

A home page in near black with light picture cards, and product pages in white that open on one pale block, one drawing and one blue button.

The site has two moods. On the home page the ground is almost black, the menu is a dark band that lets the page through, and articles stand as round cards, a bright drawing above and a pale title below. A product page turns white. It begins with a tall pale block, blue for the account and grey for the loan, with the name of the product, a short promise and a drawing in the middle. One wide blue button stays at the foot. Below, lists are divided by hairlines and open with a small chevron.

- At rest the home page is dark and its button off-white and fully round. Blue comes when a menu word or the title of an article is pointed at.
- A product page shows one drawing with depth, such as a passbook or a pouch with coins.
- The blue button is as wide as the text and stays at the foot of the product pages while one scrolls.
- The pale block at the top changes with the product. On blue the promise of the account is a dark slate in two lines; on grey that of the loan is a lighter slate in one. The name of the product above it has one size on both, with a line of 20.4px on the account page and 22.1px on that of the loan.

This is our reading of the screens, not the company's own words.

Read on 1 January 2027 on tossbank.com: the home page on a desktop and on a phone, and the pages of the account and of the loan on a phone. The bank lives inside the Toss app, which was not opened; its components are described in the Toss reference from the published TDS documentation.

### Primary tasks

- Browse bank products across accounts, savings, loans, and cards
- Report an inconvenient banking experience you want changed
- Read the product disclosure and protected-product pages
- Reach a customer center at any hour of the day

### Brand Narrative

Toss Bank frames itself publicly as a bank that changes banking: its home lists everyday bank products and services, while its campaign says it is still changing banks and invites people to name the experiences they want improved. The bank’s site also identifies a 24-hour customer center, placing accessibility of assistance alongside its product navigation. [Toss Bank home](https://www.tossbank.com/) · [campaign](https://www.tossbank.com/ten-million)

Within the wider Toss identity, the official resource center supplies the group’s blue and gray brand assets and an affiliate-logo listing for Toss Bank. This is the right evidence for group identity and logo treatment, not for app-screen behavior or financial-product UI tokens. [Brand Resource Center](https://brand.toss.im/)

### Principles

1. **Make the promised outcome easy to scan.** The home groups products by account, savings, loans, foreign exchange, cards, and help. *UI implication:* public information should use clear categorization before decorative treatment.
2. **Ask for a concrete banking problem.** The campaign explicitly requests an inconvenient bank experience. *UI implication:* feedback prompts should ask for one specific experience and clearly say how the response will be used.
3. **Separate brand assets from product evidence.** Official group color rules and live public CSS answer different questions. *UI implication:* never convert a logo color or shared design-kit convention into an unobserved banking-flow token.

### Personas

The public campaign names customers with roles including self-employed people, office workers, university students, and families. These are examples presented by Toss Bank, not a validated user-research segmentation model. [Campaign](https://www.tossbank.com/ten-million)

**Public-source audience cues:** people managing everyday accounts, people considering loans or foreign exchange, card users, and people who want to report a frustrating banking experience. No invented personal profiles are included because the current evidence does not support them.

## Colors

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of the product pages
- `home-ground` (`#101013`): ground of the home page
- `footer-ground` (`#0b0b0d`): footer of the product pages
- `hero-blue` (`#e8f3ff`): block at the top of the account page
- `surface-muted` (`#f2f4f6`): block at the top of the loan page, line between rows

**Text**
- `foreground-strong` (`#191f28`): headings of the loan page, word of the off-white button
- `heading` (`#333d4b`): promise and headings of the account page, names of both products above their promise
- `foreground-secondary` (`#4e5968`): promise of the loan page, text of the product pages, names of the rows that open
- `muted` (`#6b7684`): small print, lines of the footer
- `quiet` (`#8b95a1`): date of an article
- `on-dark-muted` (`#b0b8c1`): topic of an article, heads in the footer
- `hairline` (`#e5e8eb`): titles of articles on the dark home page, edge of its small button

**Accents**
- `primary` (`#3182f6`): the wide button at the foot of a product page

### Official brand assets

- **Toss Blue** (`#0064ff`): official Toss brand color, specified by the group resource center for brand use.
- **Toss Gray** (`#202632`): official Toss brand gray, also specified by the group resource center.

### Observed public surfaces

- **Public control blue** (`#3182f6`): repeated public-site text and border value on all three captured routes.
- **Canvas** (`#ffffff`): observed documentation-route background.
- **Foreground** (`#212529`): repeated public text value across the capture.
- **Strong foreground** (`#191f28`): observed on both documentation routes.
- **Secondary foreground** (`#4e5968`) and **muted text** (`#6b7684`): observed documentation and public-site text values.
- **Border** (`#d1d6db`) and **hairline** (`#e5e8eb`): observed public-route border values.
- **Muted surface** (`#f2f4f6`): observed background on the protected-products route.

### Boundary

No captured evidence establishes semantic success/error colors, a universal CTA fill, or a Toss Bank app color system. Brand-asset colors are not promoted to product controls, and the observed public control blue is not presented as a replacement for the official brand color.

## Typography

### Faces by surface and script

| Surface | Hangul | Latin and digits | Who says so |
|---|---|---|---|
| tossbank.com, home and customer pages | Toss Product Sans | Toss Product Sans | drawn 2026-12-29, from static.toss.im |
| Toss Bank inside the Toss app | Toss Product Sans | Toss Product Sans | Toss: its apps apply the face by themselves ([TDS guidance](https://developers-apps-in-toss.toss.im/design/prepare/design.html)) |

Toss drew Toss Product Sans as a product typeface for finance on small screens, first with Sandoll and later with Leedotype. Figures and symbols are enlarged so that an amount can be read at a glance. The bank uses the same face as the rest of Toss. [Official typeface history](https://toss.im/tossfeed/article/beginning-of-tps)

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `marketing-title` | Toss Product Sans | 48px | 62.4px | 700 | normal | title of a part of the home page; not a size of the app | 2026-12-29 |
| `docs-title` | Toss Product Sans | 36px | 46.8px | 700 | normal | page title of the product disclosures | 2026-12-29 |
| `lead` | Toss Product Sans | 20px | 32px | 500 | normal | the line under the headline | 2026-12-29 |
| `docs-heading` | Toss Product Sans | 19px | 28.5px | 700 | normal | heads in the disclosures | 2026-12-29 |
| `article-title` | Toss Product Sans | 17px | 27.2px | 700 | normal | title of an article card | 2026-12-29 |
| `docs-body` | Toss Product Sans | 16px | 24px | 400 | normal | Observed product-disclosure and protected-products content text. | 2026-07-12 |
| `menu-item` | Toss Product Sans | 16px | 24px | 700 | normal | products in the menu | 2026-12-29 |
| `navigation` | Toss Product Sans | 15px | 22.5px | 500 | normal | site menu | 2026-12-29 |
| `docs-text` | Toss Product Sans | 15px | 24px | 400 | normal | text of the disclosures | 2026-12-29 |
| `article-tag` | Toss Product Sans | 12px | 19.2px | 500 | normal | topic and date of an article card | 2026-12-29 |
| `docs-utility` | Toss Product Sans | 11px | 17.6px | 600 | normal | Observed compact documentation control text. | 2026-07-12 |
| `legal` | Toss Product Sans | 11px | 17.6px | 400 | normal | footer | 2026-12-29 |

Sizes and line heights here are the website's. They are not the steps of TDS, the design system of the Toss app.

| Evidence class | Toss Bank status |
|---|---|
| **Official product-use** | Toss Product Sans, for every Toss service |
| **Live surface-use** | Toss Product Sans for every text of tossbank.com |
| **Official distributed asset** | none: Toss says the face is hard to hand out, and its Figma kit uses SF Pro instead |
| **Declared-only** | Tossface, SF Pro, Apple SD Gothic Neo, Roboto and others, later in the stack |
| **Unresolved** | sizes inside the app's banking screens |

### Brand face, substitute, safe default

- **Brand face:** Toss Product Sans. Toss does not provide the files ([Apps in Toss](https://developers-apps-in-toss.toss.im/faq.html)).
- **Substitute, not the brand face:** Pretendard Variable for Hangul: 1.3% wider and almost as dark, so a dense list of accounts keeps its density. Asta Sans, on Google Fonts, is nearer in width (0.3%) and 3% lighter. For Latin, IBM Plex Sans (0.5% wider) or, rounder, Manrope (2.1% wider). The enlarged figures are lost in all of them.
- **Safe default (not the brand face):** none listed.

## Layout

The supplied desktop capture exposes public marketing and documentation layouts, not an authenticated banking-screen grid. Observed spacing values cluster at 4, 8, 12, 16, and 32px; documentation controls use compact padding while the home pill action uses 18px 32px. A 375px baseline, transaction alignment rules, safe-area behavior, and an app layout grid were not captured and are omitted.

### Columns and margins

- www.tossbank.com, 1440 wide: pictures covered 29% of the first 12000px, all that was read of a page 13246px tall
- www.tossbank.com, 390 wide: content 350px; 20px from the edge; 24px between blocks; pictures covered 44% of the first 12000px, all that was read of a page 19789px tall
- www.tossbank.com/product-service/savings/account, 390 wide: content 342px; 24px from the edge; 134px between blocks; pictures covered 20% of the page when it was read
- www.tossbank.com/product-service/loans/loan, 390 wide: content 342px; 24px from the edge; pictures covered 14% of the page when it was read

### Pictures

- Drawing, in product hero: Things drawn with depth and a soft shine, a passbook, a pouch, coins, without an outline and without people.
- Drawing, in Article card of the home page, desktop: Bright scenes on a pastel ground with round people and large things.

### Responsive Behavior

The captures up to December 2026 are desktop only, at 1440×900. On 1 January 2027 the home page and two product pages were also read at 390px; what was seen there is in the Layout list above and in the components marked phone. No width between the two was read, so no breakpoint, touch-target policy or safe-area behavior is stated.

## Elevation & Depth

The representative public controls have `box-shadow: none`. No evidence in this run supports a card, sheet, modal, floating-action, or elevation scale. The home article card does move on hover — `translateY(-8px)` with box-shadow still none (measured 2026-09-29) — so motion stands in for elevation there; it is not an elevation token. Use flat public-surface controls only where their documented source domain applies; do not infer banking-product depth rules.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.none`: `none`

## Motion & Easing

Computed transitions read on 2026-09-29 (observations, not tokens): the pill action `background 0.15s ease-in`; the article card `transform 0.15s ease-in, background 0.3s ease-out` with its 8px lift; the documentation button, tab, link and header menu `all 0s`. Reduced-motion behavior was not checked, and motion tokens remain intentionally absent.

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Head of the account page, phone

The name of the product, a promise in two lines and one drawing, all in the middle of a pale block.

- part: 390px × 560.4px · pad 111.3px 50px 0px · gap 16px · fill hero-blue
  - text (name of the product): product-name · heading · centre
  - text (promise): product-promise · heading · 2 lines · centre
  - picture (drawing: passbook and coins, square, by the company): full × 290px · ground hero-blue · 44.5px after the one before

### Button at the foot of a product page

As wide as the text, and in sight while the page is scrolled.

- part: 342px × 56px · content in the middle · row · fill primary · corner 16px
  - text "시작하기": button · canvas

### Row that opens, phone

One line of the terms. A hairline above, a name at the left and a chevron at the right.

- part: 342px × 68.2px · pad 0px 31px 0px 24px · pushed apart · row · line 1px solid surface-muted | 0 | 0 | 0
  - text "상품안내": button · foreground-secondary
  - icon (chevron-down, regular): 10px × 6px · on-dark-muted

### Top bar of the home page, desktop

A dark band that lets the page through, ten menu words in the middle and a small round-ended button at the right.

- part: 1440px × 56px · content in the middle · gap 29px · row · fill rgba(16, 16, 19, 0.7)
  - logo (combined): 118px × 20px · canvas
  - 10 × text "은행소개 | 통장 | 예금・적금 | 대출 | 투자 | 외환 | 카드 | 고객센터 | 채용 | 비즈니스": 15px/500 line 22.5px · rgba(253, 253, 254, 0.89) · 225.5px after the one before
  - box: 71px × 34.8px · content in the middle · row · line 1px solid hairline · corner round · 272.5px after the one before
    - text "시작하기": 13px/700 line 20.8px · #d1d6db

### Off-white button of the home page

The main button on the dark home page. Its ends are fully round.

- part: 141.1px × 63.2px · content in the middle · row · fill rgba(253, 253, 254, 0.89) · corner round
  - text "자세히 보기": article-title · foreground-strong

### Article card of the home page, desktop

A bright drawing above, then the topic, a title in pale letters and the date, straight on the dark page. 3 stand beside each other, 32px apart.

- part: 319.4px × 348.4px · pad 0px 0px 32.1px · gap 20px · fill linear-gradient(rgba(255, 244, 210, 0.4) 50%, rgba(209, 209, 253, 0.05) 100%) · corner 20px
  - picture (drawing: person with phone and money, wide, by the company): full × 179.7px · corner 20px 20px 0px 0px
  - row: gap 8px · set in 16px
    - text (topic): article-tag · on-dark-muted
    - rule: 1px × 10px · on-dark-muted
    - text (writer): article-tag · on-dark-muted
  - text (title of the article): article-title · hairline · 2 lines · set in 16px 16px · 8px after the one before
  - text (day of the article): article-tag · quiet · set in 16px 16px · 16px after the one before

### Public marketing home

**Pill action** (`pill-action`)
- Background: `rgba(253,253,254,0.89)`, a near-white fill at 89% alpha in both the July capture and the 2026-09-29 probe (the opaque #fdfdfe written here earlier dropped the alpha)
- Label: `#191f28`, 17px / 700 / Toss Product Sans, the visible label span (2026-09-29). The button element's own computed style is `#212529` 16px / 400
- Radius: 100px
- Padding: 18px 32px
- Hover and pressed: the fill turns opaque `#ffffff`; only the alpha changes, over `background 0.15s ease-in`. Focus: no visible indication — outline none and no other compared property changes (Tab 13, measured 2026-09-29)
- Use: `home::[data-omd-capture="28"]` 자세히 보기, a single public-home action with a 63px rendered height on the dark hero. It is marketing evidence only.

### Customer-information documentation chrome

**Outline button — observed default**
- Text: #4e5968
- Border: 1px solid #4e5968
- Radius: 40px
- Padding: 4px 10px
- Font: 11px / 600 / Toss Product Sans
- Use: `surface-2::[data-omd-capture="10"]`, also repeated on `surface-3`; 28px rendered height.
- Hover, pressed and keyboard focus: the background turns `rgba(217,217,255,0.11)` (measured 2026-09-29 in two loads, Tab 12; the July state frames read the same). Focus draws no outline, so this faint tint, roughly 1.03:1 against white (arithmetic), is the only focus signal
- The same-labelled home header button sits in another colour context: `#d1d6db` text and a `1px solid #e5e8eb` border over the dark hero, with the same tint in its July hover and pressed frames (`home-outline-button` below; not state-read on 2026-09-29)

**Documentation tab — observed selected** (`docs-tab`)
- Text: the visible label span reads `rgba(2,9,19,0.91)` (2026-09-29). The #212529 recorded here earlier is the button element's own colour; a bold copy of the label (`#4e5968`, 15px / 700) sits at opacity 0 and only reserves width
- Padding: 9px 14px
- Font: 16px / 400 / Toss Product Sans is the button element's computed style; the visible label span's size and weight were not read
- Selected: a child span fills the tab with `rgba(2,32,71,0.05)` (174.9px × 40px); the button itself stays transparent
- Hover and pressed: no visible change over the tab, 4 descendants and 2 ancestors (measured 2026-09-29, probe tool and cross-check). Focus: Tab 13 reaches it although `tabIndex` reads -1; no visible indication — no change on the tab, its pseudo-elements, 4 descendants or 3 ancestor levels, border included (fixed probe tool, `probe-tool-fix.md`; an earlier cross-check agreed)
- Use: `surface-2::[data-omd-capture="29"]`, `role="tab"` and `aria-selected="true"`; 40px rendered height.

The July artifact carries hover, pressed and focus state frames for several public buttons but no dialog or menu interaction snapshots (`interactionCount: 0`). The 2026-09-29 live probe re-measured six controls with real `:hover`, `:active` and Tab to `:focus-visible`; their states are recorded above and below. No authenticated-app button, account card, input, badge, toast, sheet, toggle, error, success, or mobile navigation variant had selector and surface provenance in this update.

### Measured and added components (captured 2026-07-12; states measured 2026-09-29)

Every value below is from tossbank.com: the July capture of the home, product-disclosure and protected-products routes, and the 2026-09-29 probe of the home and product-disclosure routes. Nothing here speaks for toss.im or the authenticated app.

**Article card** (`article-card`, home)
- Link box 319px × 348px, 20px radius, padding 0 0 32px, transparent, with an overlay gradient `linear-gradient(rgba(255,255,255,0.4) 50%, rgba(209,209,253,0.05) 100%)`; title text `#e5e8eb` on the dark section; 24 cards
- Hover and pressed: the card lifts `translateY(-8px)`, the gradient becomes `rgba(255,255,255,0.3)` / `rgba(217,217,255,0.11)` (the same tint at 0.11 as the documentation button), and the title turns `#3182f6`. Box-shadow stays none, so the lift is a transform, not elevation; transition `transform 0.15s ease-in, background 0.3s ease-out`
- Focus: no visible indication — outline none and no other compared property changes on the card, 9 descendants or 2 ancestors (Tab 14, measured 2026-09-29, confirmed by a cross-check)
- The link element's own colour (#007bff, #0056b3 on hover) is a stylesheet default that no visible text renders, so it is not declared as a state

**Header menu button** (`nav-menu`, home)
- `rgba(253,253,254,0.89)` text over the dark hero, 15px / 500 / Toss Product Sans, padding 12px 0, no fill
- Hover and pressed: fg `#3182f6`. Nine July header buttons agree, and the 2026-09-29 probe read the same on 은행소개. On the documentation routes the same buttons rest at `#4e5968` and turn `#3182f6` (18 July frames)
- Focus: no visible indication — outline none and no other compared property changes (Tab 3, measured 2026-09-29). The July focus frames also read `#3182f6`, but they were taken with the pointer still over the control, so they show the hover colour

**Regulator link** (`docs-link`, product-disclosure)
- `#3182f6`, 15px / 400 / Toss Product Sans, padding 0 7px 0 0; nine links
- Hover and pressed: fg `#0056b3` (two loads agree). The July logo link shows the same #007bff → `#0056b3` pair, which reads like a stylesheet-default link pair (an inference from the values), so `#0056b3` is not promoted to `tokens.colors`
- Focus: the browser's default ring (`#005fcc`, outline-style auto), not brand (Tab 14, measured 2026-09-29)

**Home header outline button** (`home-outline-button`)
- `#d1d6db` text, `1px solid #e5e8eb` border, 40px radius, padding 4px 10px, 28px tall, 11px / 600 over the dark hero: the 시작하기 control in its home colour context
- Hover and pressed: bg `rgba(217,217,255,0.11)` in its July frames, the tint the documentation button shows in the 2026-09-29 probe. Keyboard focus not measured

**Hero carousel arrow** (`carousel-arrow`)
- 64px × 64px, 50% radius, padding 10px, fill `rgba(222,222,255,0.19)`; two arrows, `div role="button"` outside the Tab order (`tabIndex` -1). The 2026-09-29 probe survey lists them with the same values. No state was read

**Category tag** (`category-tag`)
- `#b0b8c1`, 12px / 500 / Toss Product Sans, `span role="button"`; one per article card (24). No state sample

**Mega-menu link** (`submenu-link`)
- `#191f28`, 16px / 700 / Toss Product Sans, padding 12px 0, 48px tall on the documentation routes; the same links read `#d1d6db` on home. They sit in the DOM before the menu opens. No state sample

**Footer link** (`footer-link`)
- `#6b7684`, 13px / 400 / Toss Product Sans on the documentation routes; the home footer sets the same colour at 11px / 400. No state sample

**Protected-products table** (`data-table`)
- Header cells `#f2f4f6` with `#4e5968` text; body cells `#ffffff` with `#6b7684` text; a `1px solid #d1d6db` grid; 41px rows; 14px / 500. No state sample

Five controls have hover, pressed and keyboard focus all measured by the probe tool, cross-checked where noted: the pill action, the article card, the header menu button, the documentation outline button and the regulator link. The documentation tab is a sixth, its focus read by the fixed probe tool with border compared. The pill action, the article card, the header menu button and the documentation tab show no visible keyboard focus at all.

### States

Measured 2026-09-29 on tossbank.com (real `:hover`, `:active`, and Tab to `:focus-visible`):

- **Hover and pressed.** The documentation outline button fills with `rgba(217,217,255,0.11)`; the pill action's fill goes from `rgba(253,253,254,0.89)` to `#ffffff`; the header menu button and the article-card title turn `#3182f6`; the article card lifts `translateY(-8px)`; the regulator link turns `#0056b3`. The selected documentation tab shows no visible change.
- **Focus.** The documentation outline button shows only its faint tint; the regulator link shows the browser's default ring; the pill action, the article card, the header menu button and the documentation tab show no visible indication. There is no authored focus ring.
- **Selected.** The documentation tab (`aria-selected="true"`) carries a `rgba(2,32,71,0.05)` fill on a child span.

There is no selector-backed empty, loading, error, success, disabled, toast, or skeleton state. Those state specifications are intentionally absent rather than inferred from generic banking conventions.

## Do's and Don'ts

### Do

- Keep official brand assets (`#0064ff`, `#202632`) distinct from live public-interface observations.
- Use Toss Product Sans only when the deployment can load the verified family or is explicitly within its official platform boundary.
- Preserve the marketing-home and customer-information source domains on documented controls.
- Treat the selected documentation tab as a selected documentation state, not a general app tab pattern.

### Don't

- Do not turn the observed `#3182f6` text/border value into a universal filled banking CTA.
- Do not reuse the public pill action as a transfer, account-opening, or confirmation component.
- Do not invent error, disabled, success, or responsive variants from this artifact; hover, pressed and focus are declared only where §4 records a measurement.
- Do not substitute a system font and call it Toss Product Sans.

## Voice & Tone

The official home uses concise, benefit-led Korean phrasing such as “하루만 넣어도 이자가 쌓이는” and “쉽고 간편하게 시작해요.” The campaign directly asks for “바꾸고 싶은 불편한 은행 경험,” then says the bank will use those opinions to make a better bank. This supports a clear, constructive public voice; legal and disclosure wording remains a separate regulated content domain. [Home](https://www.tossbank.com/) · [campaign](https://www.tossbank.com/ten-million)

| Context | Observed direction |
|---------|--------------------|
| Product marketing | Short benefit plus a plain-language explanation |
| Participation campaign | Ask directly for a concrete inconvenient experience |
| Documentation | Keep product information distinct from promotional claims |

Voice samples are quoted/paraphrased from the cited public pages, not a specification for unobserved in-app copy.

## Agent Prompt Guide

For a public Toss Bank marketing or customer-information concept, use the verified source boundary: official group blue `#0064ff` for brand context; observed public control blue `#3182f6` as the fill of the wide button at the foot of the two product pages read, and otherwise as a text and border colour; neutral text and hairlines; and Toss Product Sans only when it can actually load. Do not generate an account dashboard, money transfer flow, banking status state, or universal TDS component from this reference—the current evidence does not establish them.

## Governance

### Known Gaps
