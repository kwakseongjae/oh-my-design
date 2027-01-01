---
name: Hyundai Card
colors:
  ink: '#000000'
  canvas: '#ffffff'
  inverse: '#ffffff'
  link-product: '#0070f0'
  link-corporate: '#1e75d6'
  panel: '#f5f5f5'
  text-secondary: '#5c5c5c'
  text-weak: '#858585'
  hairline: '#ebebeb'
  box-line: '#e0e0e0'
  control-line: '#cccccc'
typography:
  hero:
    fontSize: 40px
    fontWeight: 600
    lineHeight: 52px
    fontFamily: YouandiNewKr, Saira, Asta Sans, sans-serif
    use: headline of a group of cards
  corporate-hero:
    fontSize: 54px
    fontWeight: 700
    lineHeight: 80
    fontFamily: YouandiNewKr, Saira, Asta Sans, sans-serif
    use: Corporate-information h2 headings on the two captured routes (read 2026-07-13)
  nav:
    fontSize: 18px
    fontWeight: 500
    lineHeight: 26
    fontFamily: YouandiNewKr, Saira, Asta Sans, sans-serif
    use: Product-home second-level navigation links (read 2026-07-13)
  card-title:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 22px
    fontFamily: '-apple-system, Apple SD Gothic Neo, Pretendard Variable, sans-serif'
    use: title of a product card
  panel-title:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    fontFamily: '-apple-system, Apple SD Gothic Neo, Pretendard Variable, sans-serif'
    use: title of a panel
  text-strong:
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    fontFamily: '-apple-system, Apple SD Gothic Neo, Pretendard Variable, sans-serif'
    use: event titles and notices
  text:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    fontFamily: '-apple-system, Apple SD Gothic Neo, Pretendard Variable, sans-serif'
    use: running text and small actions
  caption:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    fontFamily: '-apple-system, Apple SD Gothic Neo, Pretendard Variable, sans-serif'
    use: phone numbers and notes
  figure:
    fontSize: 34px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: '-0.2px'
    fontFamily: '-apple-system, system-ui, AppleSDGothicNeo-regular, Spoqa Han Sans Neo, Noto Sans, Roboto, Malgun Gothic, 맑은 고딕, 돋움, Dotum, sans-serif'
    use: limits and rates on the loan page
  page-title:
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    fontFamily: YouandiNewKr, Saira, Asta Sans, sans-serif
    use: title of a group of cards on a phone, in the company's own face
  panel-text:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 26px
    fontFamily: '-apple-system, system-ui, AppleSDGothicNeo-regular, Spoqa Han Sans Neo, Noto Sans, Roboto, Malgun Gothic, 맑은 고딕, 돋움, Dotum, sans-serif'
    use: text in a panel
  list-text:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 22px
    fontFamily: '-apple-system, system-ui, AppleSDGothicNeo-regular, Spoqa Han Sans Neo, Noto Sans, Roboto, Malgun Gothic, 맑은 고딕, 돋움, Dotum, sans-serif'
    use: running text on a phone
  list-strong:
    fontSize: 14px
    fontWeight: 700
    lineHeight: 22px
    fontFamily: '-apple-system, system-ui, AppleSDGothicNeo-regular, Spoqa Han Sans Neo, Noto Sans, Roboto, Malgun Gothic, 맑은 고딕, 돋움, Dotum, sans-serif'
    use: bold lines of the running text
rounded:
  corporate-outline-action: 3px
  carousel-control: 5px
spacing:
  nav-inline: 20
  corporate-action-inline: 29
components:
  product-card-link:
    type: card
    backgroundColor: transparent
    textColor: '#000000'
    rounded: 0px
    size: 146px x 160px
    typography: 16px / 500 / 22px platform system stack (label span.card_name; the anchor's own font is 16px / 400)
    hover: transform (parent li) translateY(-12px); the anchor itself unchanged
    pressed: 'transform (parent li) translateY(-12px); outline auto 2px #005fcc, offset -3px (the site''s :focus rule also draws on mouse press)'
    focus: 'outline auto 2px #005fcc, offset -3px (drawn by a site :focus rule, not the browser default)'
    use: Product-home card link; transparent, borderless default
  second-level-nav-link:
    type: tab
    backgroundColor: transparent
    textColor: '#000000'
    rounded: 0px
    padding: 0px 20px
    height: 80px
    typography: 18px / 500 / 26px / YouandiNewKr
    hover: '::before 2px #000000 bar across the link width; fg and bg unchanged; the fixed header (div#header) drops its rgba(0,0,0,0.08) 0px 2px 4px 0px shadow while the mega-menu is open'
    pressed: '::before 2px #000000 bar; outline auto 2px #005fcc, offset -3px (the site''s :focus rule also draws on mouse press)'
    focus: 'outline auto 2px #005fcc, offset -3px (drawn by a site :focus rule, not the browser default); ::before 2px #000000 bar'
    use: Product-home header second-level link (Account, 카드, 혜택, 금융, 컬처, 고객 지원, Apple Pay)
  product-detail-link:
    type: tab
    backgroundColor: transparent
    textColor: '#0070f0'
    rounded: 0px
    padding: 0px
    height: 20px
    typography: 16px / 700 / platform system stack
    hover: no change among the compared properties (measured 2026-09-29)
    pressed: 'outline auto 2px #005fcc, offset -3px (the site''s :focus rule also draws on mouse press)'
    focus: 'outline auto 2px #005fcc, offset -3px (drawn by a site :focus rule, not the browser default)'
    use: Product-home 전체보기 detail link, the colors.link-product role
  search-open:
    type: button
    backgroundColor: transparent
    textColor: rgba(0,0,0,0.48)
    rounded: 0px
    size: 30px x 30px (24px x 24px once the header shrinks on scroll)
    hover: no change among the compared properties (measured 2026-09-29)
    pressed: 'outline auto 2px #005fcc, offset -3px (the site''s :focus rule also draws on mouse press)'
    focus: 'outline auto 2px #005fcc, offset -3px (drawn by a site :focus rule, not the browser default)'
    use: Header search opener (검색 영역 열기); no text input exists until it opens
  corporate-outline-action:
    type: button
    backgroundColor: transparent
    textColor: '#ffffff'
    border: 1px rgba(255,255,255,0.6)
    rounded: 3px
    padding: 0px 29px
    height: 48px
    typography: 16px / 400 / 46px / platform system stack
    hover: no change among the compared properties (measured 2026-09-29)
    pressed: no change among the compared properties (measured 2026-09-29)
    focus: 'outline auto 1px #005fcc, offset 1px (consistent with the browser default; not a brand token)'
    use: Corporate-information hero outline action; corporate routes only
  corporate-text-link:
    type: tab
    backgroundColor: transparent
    textColor: '#1e75d6'
    rounded: 0px
    padding: 0px
    height: 16px
    typography: 13px / 400 / platform system stack
    hover: no change among the compared properties (measured 2026-09-29)
    pressed: no change among the compared properties (measured 2026-09-29)
    focus: 'outline auto 1px #005fcc, offset 1px (consistent with the browser default; not a brand token)'
    use: Corporate-information text link, the colors.link-corporate role
  utility-link:
    type: tab
    backgroundColor: transparent
    textColor: '#5c5c5c'
    rounded: 0px
    padding: 2px 6px
    height: 24px
    typography: 14px / 400 / 20px / platform system stack
    states: read at rest only
    use: Product-home header utility link (법인, 가맹점, 소비자보호 포털, 상품공시실)
  corporate-menu-link:
    type: tab
    backgroundColor: transparent
    textColor: '#959595'
    rounded: 0px
    padding: 0px 0px 0px 28px
    height: 42px
    typography: 14px / 400 / 18px / YouandiNewKr
    states: read at rest only
    use: Corporate-information top menu link (About Us, Investor Relations, Ethics, Careers)
  carousel-pause-control:
    type: button
    backgroundColor: '#000000'
    rounded: 5px
    size: 20px x 10px
    states: default captured 2026-07-13; the 2026-09-29 survey labels it 일시정지; no pointer-state sample
    use: Product-home hero carousel pause control; the rounded.carousel-control radius
  login-filled-button:
    type: button
    backgroundColor: '#000000'
    rounded: 8px
    padding: 17px 4px
    size: 280px x 56px
    states: read at rest only
    use: Product-home login widget action (간편번호 등록); the anchor's own text colour equals its fill and the visible label was not read, so no text colour is declared
    height: 56px
    typography: 16px / 400
  quick-menu-box:
    type: card
    backgroundColor: transparent
    border: '1px #858585'
    rounded: 8px
    size: 280px x 78px
    states: default captured 2026-07-13; no pointer-state sample
    use: Product-home quick-menu box beside the login widget (상담·문의 …)
fonts:
  roles:
    display: YouandiNewKr
    text: Apple SD Gothic Neo
  faces:
    YouandiNewKr:
      name: Youandi New (유앤아이 New)
      scripts:
        - hangul
        - latin
      evidence:
        - official-product-use
        - live-surface-use
      surface: headlines and the main menu of hyundaicard.com; brand and company documents
      platforms:
        - web
      source: https://newsroom.hyundaicard.com/front/board/Hyundai-Card-branding-through-typeface?country=en
      distribution: none-asserted
      note: The renewal of 2021. The site serves its Title cut, in weights 300 to 800.
      substitutes:
        latin:
          family: Saira
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: It shares the letters drawn as rounded rectangles, like a card. Its a has two storeys.
        hangul:
          family: Asta Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Nearest in size and width. The strokes are thinner and the squared consonants are lost.
      alternatives:
        latin:
          - family: Oxanium
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: More plainly square and nearly as wide. Its cut corners look more mechanical.
        hangul:
          - family: Pretendard Variable
            provider: other
            label: substitute — not the brand face
            licence: OFL-1.1
            why: A little darker, so titles keep their weight. The squared look is lost here too.
    Apple SD Gothic Neo:
      scripts:
        - hangul
      evidence:
        - live-surface-use
      surface: text, product names and buttons of hyundaicard.com on Apple devices
      platforms:
        - web
      source: https://www.hyundaicard.com/index.jsp
      distribution: none-asserted
      note: Apple's system face, with San Francisco for Latin. The stack goes on to Spoqa Han Sans Neo, which the site serves, and to Malgun Gothic.
      substitutes:
        hangul:
          family: Pretendard Variable
          provider: other
          label: substitute — not the brand face
          licence: OFL-1.1
          why: For text. It is almost the same as the text of the Hyundai Card site on an Apple device.
---

# Design System Inspiration of Hyundai Card

## Overview

### Visual Theme & Atmosphere

Black words and black buttons on white; the colour comes from the plates of the cards.

The pages read are black on white. Black fills the main button, the chosen filter and the strip with a notice, while grey marks the panels behind it. The cards themselves carry the colour: upright plates in rows, each with only its name below it and no frame around it. Large titles are set in the company's own angular face, and the rest in the face of the device. On the loan page the figures do the talking, in the largest and boldest letters there, with a small black button beside them.

- The main button is black, not a brand colour, on the home page, the page of a card and the loan page alike.
- A card in the list is the plate and its name. Fees and benefits wait for the page of that card.
- A benefit is a pale grey panel with round corners: what it is about, the gain in large letters, the limit, and a grey round button to open it.
- On the page of the green card the signs of the benefits are thin green lines.
- The two ways to sign in differ by their edge: a thick black one for the chosen, a thin grey one for the other.

This is our reading of the screens, not the company's own words.

Read on 1 January 2027 on hyundaicard.com: the home page on a desktop, and on a phone the list of cards, the page of one card and the front of the loans. Nothing behind the sign-in was read, and the app was not opened.

### Primary tasks

- Find a card product from the Hyundai Card home page
- Read company information on the Hyundai Card corporate pages

### Brand Narrative

Hyundai Card pairs credit-card products with a long-running cultural and design program. Its official company overview describes a current move toward a technology-company identity while continuing the cultural work expressed through libraries, performance programs, branded spaces, card plates, and Youandi. That makes the company’s visual story broader than one web page or one card campaign.

Youandi is the clearest continuity thread. Hyundai Card developed the first version in 2003; its official account says the original letterforms drew from the physical shape and proportions of a card. The 2021 YouandiNew renewal rebuilt that asset for evolving digital media, expanded its range, and added variable-font capability. The current web capture corroborates that the newer family is not merely historical: `YouandiNewKr` is loaded and visible on current product and corporate headings.

### Principles

1. **Build identity into useful assets.** Youandi is presented as a brand asset used in product branding and official documents.
   *UI implication:* keep Youandi New for headlines and the menu, and set the text in the device's face, as the site does.
2. **Let the product and the cultural program remain distinct evidence domains.** The company’s libraries and DIVE expand brand context, but they are not product-component documentation.
   *UI implication:* do not transfer their colors or patterns into payment-product tokens without direct proof.
3. **Use surface-local rules.** The current product home and corporate-information routes intentionally expose different link and inverse-action treatments.
   *UI implication:* name a component’s source surface before reusing its geometry or colors.

### Personas

These are service-context archetypes, not claims about private user research.

- **Card product visitor** — needs a product route whose navigation, cards, and links remain clear without relying on cultural-site styling.
- **Corporate-information reader** — encounters a high-contrast informational hero and outline action on Hyundai Card’s company pages.
- **Culture-program visitor** — may meet DIVE or a Hyundai Card library; that context can inform brand understanding but must not be mistaken for payment-product UI evidence.

## Colors

The three supplied current captures share black text and white page fields. Two blue link treatments are surface-specific, so neither is promoted as a universal brand primary.

| Role | Value | Usage and evidence boundary |
| --- | --- | --- |
| Ink | #000000 | Current product home and both corporate-information routes; text and border observations |
| Canvas | #FFFFFF | Current captured surface background observations |
| Inverse text | #FFFFFF | Corporate-information hero/action context; not a global text token |
| Product link | #0070F0 | Product-home detail links only |
| Corporate link | #1E75D6 | Corporate-information links only |

The prior DIVE-only red and green content tags are omitted: they were not observed in this product/corporate packet and cannot describe the current product token set.

Keyboard focus draws a third blue, `#005fcc` (`rgb(0, 95, 204)`), as an `outline-style: auto` ring on every control probed on 2026-09-29 (§14). It is not a palette role: on the product home it comes from a site `:focus` rule, and on the corporate route it is consistent with the browser default.

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of the pages
- `panel` (`#f5f5f5`): panel of a benefit, filter that is not chosen
- `rgba(0, 0, 0, 0.04)`: strip that offers a booking on the loan page

**Text**
- `ink` (`#000000`): words, main button, chosen filter, strip with a notice
- `text-secondary` (`#5c5c5c`): small links at the top, the way to sign in that is not chosen
- `rgba(0, 0, 0, 0.64)`: small line above a title, second row of filters
- `text-weak` (`#858585`): small words in the lists of the home page

**Lines**
- `hairline` (`#ebebeb`): lines between the parts of the home page
- `box-line` (`#e0e0e0`): edge of the box with the fee
- `control-line` (`#cccccc`): edge of the way to sign in that is not chosen

**Accents**
- `link-product` (`#0070f0`): links that show all

## Typography

### Faces by surface and script

| Surface | Hangul | Latin and digits | Who says so |
|---|---|---|---|
| hyundaicard.com, headlines and main menu | Youandi New | Youandi New | drawn 2026-12-29, from Hyundai Card's own files |
| hyundaicard.com, text, product names, buttons | Apple SD Gothic Neo on Apple devices | San Francisco | drawn by Chromium on macOS, 2026-12-29 |
| the same text on other devices | the first the device has: Spoqa Han Sans Neo, which the site serves, or Malgun Gothic | the same | the stack of the page; not seen drawn |
| Corporate pages, headline | Youandi New | Youandi New | read 2026-07-13 |
| The Hyundai Card app | not established | not established | no source read here names it |

On the home page of 2026-12-29, eight elements were set in Youandi New and more than a hundred in the device's own face. Youandi is the voice of the headlines, not the text face of the site.

### The brand's own face: Youandi

Hyundai Card has used Youandi for its products and company documents since 2003, and says the letters took their shape and proportions from the card itself. The renewal of 2021, Youandi New, was drawn for screens, for a better balance of Hangul and Latin, and as a variable font. Latin letters are rounded rectangles, and Hangul consonants have the same squared corners. The site serves its Title cut. ([official history](https://newsroom.hyundaicard.com/front/board/Hyundai-Card-branding-through-typeface?country=en))

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `corporate-hero` | Youandi New | 54px | 80px | 700 | normal | Corporate-information h2 headings on the two captured routes | 2026-07-13 |
| `hero` | Youandi New | 40px | 52px | 600 | normal | headline of a group of cards | 2026-12-29 |
| `panel-title` | device | 20px | 26px | 700 | normal | title of a panel | 2026-12-29 |
| `nav` | Youandi New | 18px | 26px | 500 | normal | Product-home second-level navigation links | 2026-07-13 |
| `card-title` | device | 16px | 22px | 500 | normal | title of a product card | 2026-12-29 |
| `text-strong` | device | 16px | 22px | 700 | normal | event titles and notices | 2026-12-29 |
| `text` | device | 14px | 20px | 500 | normal | running text and small actions | 2026-12-29 |
| `caption` | device | 12px | 16px | 400 | normal | phone numbers and notes | 2026-12-29 |

The menu size follows the width of the window: 17.4px / 26px at 1440px on 2026-12-29.

| Evidence class | Hyundai Card status |
|---|---|
| **Official product-use** | Youandi and Youandi New, for branding and company documents |
| **Live surface-use** | Youandi New in headlines and the main menu; the device's face in the text |
| **Official distributed asset** | none: the company calls it a proprietary face |
| **Declared-only** | Spoqa Han Sans Neo and Youandi Modern: in the style sheets, not drawn on a Mac. A face named `pass` only draws the dots of a password |
| **Unresolved** | the face of the app |

### Brand face, substitute, safe default

- **Brand face:** Youandi New (`YouandiNewKr`), for headlines and the menu. The company calls it proprietary, and no licence for others or download was found.
- **Substitute for its Latin, not the brand face:** Saira: rounded rectangles too, 0.7% wider and as dark. Oxanium is more plainly square, 1% wider and 7% lighter.
- **Substitute for its Hangul, not the brand face:** Asta Sans, 1% wider and 18% lighter, or Pretendard Variable, 1.8% wider and 13% lighter. No open Hangul face measured here has the squared consonants.
- **For the text:** Pretendard Variable, which matches Apple SD Gothic Neo to within 1%.
- The stand-ins for Youandi New were compared at weight 500 only. The headings at 600 and 700 use the same faces without a comparison. For the text, 400 and 600 were compared, not 700.
- **Safe default (not the brand face):** none listed.

## Layout

The captured product home establishes hierarchy through a 40px YouandiNewKr heading, 18px second-level navigation, and transparent product-card links rather than a documented card-container recipe. Corporate-information routes use a separate 54px inverse hero and compact 3px outline action. Treat those as surface-specific compositions; there is no captured evidence for a shared responsive grid, spacing scale, or universal card treatment.

### Columns and margins

- www.hyundaicard.com/index.jsp, 1440 wide: 64px between blocks; pictures covered 18% of the page when it was read
- www.hyundaicard.com/cpc/ma/CPCMA0101_01.hc, 390 wide: content 342px; 24px from the edge; 6, 28px between blocks; pictures covered 29% of the page when it was read
- www.hyundaicard.com/cpc/cr/CPCCR0201_01.hc, 390 wide: content 374px; 8px from the edge; 104, 64px between blocks; pictures covered 11% of the page when it was read
- www.hyundaicard.com/cpf/ma/CPFMA0101_01.hc, 390 wide: content 342px; 24px from the edge; 6, 34px between blocks; pictures covered 4% of the page when it was read

### Pictures

- Photo, in Card in the list, phone: The plate from the front, straight and upright, cut out on white without a shadow.

### Responsive Behavior

The captures up to December 2026 are desktop only, at 1440×900. On 1 January 2027 three product pages were also read at 390px; what was seen there is in the Layout list above and in the components marked phone. No width between the two was read: preserve the surface split and remeasure before assigning breakpoints, stacking behavior or touch states.

## Elevation & Depth

The captured representatives report `box-shadow: none`. This supports a flat default for the retained components only. It does not establish that Hyundai Card never uses shadows, gradients, or elevation on other product, marketing, or native-app surfaces.

One measured cue stands in for elevation: on hover, a product-home lineup card's list item moves up 12px (`translateY(-12px)`, measured 2026-09-29). It is a transform, not a shadow.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.flat`: `none`

## Motion & Easing

No transition duration, easing curve, or motion state was observed in the 2026-07-13 capture. The 2026-09-29 probe read one motion cue: on hover, a product-home lineup card's list item moves up 12px (`translateY(-12px)`); the timing of that move was not read. The probed controls' own transitions compute `0s`. Do not derive a duration or easing scale from this; retain it as unresolved until it is measured.

## Components

The lists of parts were read on 1 January 2027. In the sections after them, rest values come from the 2026-07-13 capture unless marked. Hover, pressed and keyboard focus come from a live probe on 2026-09-29 (real `:hover`, `:active`, and Tab to `:focus-visible`) on the product home and on the English corporate route `ceh`, which is the `corporate-ceh` surface declared here; the Korean twin `ckh` was not probed.

**Two focus rings (measured 2026-09-29).** On the product home a site `:focus` rule draws `outline: auto 2px #005fcc` with a -3px offset on every probed control, and the same ring appears while a control is pressed with the mouse. Chrome draws its own ring on `:focus-visible` only, so this is an authored rule that borrows the `auto` shape; that is inferred from the press behaviour and the offset, since the stylesheet was not read. On the English corporate route the ring is `auto 1px #005fcc` with a 1px offset, on `:focus-visible` only, consistent with the browser default. Neither is a brand colour or a token.

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Card in the list, phone

The plate, upright, with its name below it in the middle. Three stand side by side, without a frame. 24px apart.

- part: 98px × 197.1px · pad 0px 0px 17px · gap 8px
  - picture (photo: upright credit card, tall, product shot on #ffffff): full × 155.1px
  - text (name of the card): 14px/500 · ink · centre

### Filters above the list, phone

Two rows. The families of cards are filled, the chosen one in black; the uses have a thin edge and a small sign.

- part: 390px × 104px · pad 8px 0px 8px 16px · gap 16px · fill canvas
  - row: gap 4px
    - box: 48.2px × 40px · pad 8.5px 0px 11.5px · content in the middle · row · fill ink · corner round
      - text "전체": list-strong line 20px · canvas
    - box: 85.6px × 40px · pad 8.5px 0px 11.5px · content in the middle · row · fill panel · corner round
      - text "Premium": list-strong line 20px · #707070
    - box: 86px × 40px · pad 8.5px 0px 11.5px · content in the middle · row · fill panel · corner round
      - text "Boutique": list-strong line 20px · #707070
    - box: 99.5px × 40px · pad 8.5px 0px 11.5px · content in the middle · row · fill panel · corner round
      - text "Summit CE": list-strong line 20px · #707070
    - box: 36.5px × 40px · pad 8.5px 0px 11.5px · content in the middle · row · fill panel · corner round
      - text "M": list-strong line 20px · #707070
  - row: gap 4px · runs past the edge
    - box: 66.8px × 32px · content in the middle · gap 5px · row · line 1px solid rgba(0, 0, 0, 0.08) · corner round
      - icon (own shape): 14px × 14px · #ffb74d
      - text "추천": 12px/700 line 16px · rgba(0, 0, 0, 0.64)
    - box: 87.5px × 32px · content in the middle · gap 6px · row · line 1px solid rgba(0, 0, 0, 0.08) · corner round
      - icon (own shape): 12px × 16.5px · #64b5f6
      - text "해외여행": 12px/700 line 16px · rgba(0, 0, 0, 0.64)
    - box: 87.5px × 32px · content in the middle · gap 5px · row · line 1px solid rgba(0, 0, 0, 0.08) · corner round
      - icon (own shape): 16px × 8.5px · #67b6ff
      - text "마일리지": 12px/700 line 16px · rgba(0, 0, 0, 0.64)
    - box: 66.8px × 32px · content in the middle · gap 5px · row · line 1px solid rgba(0, 0, 0, 0.08) · corner round
      - icon (own shape): 15.5px × 13.5px · #ffb74d
      - text "쇼핑": 12px/700 line 16px · rgba(0, 0, 0, 0.64)
    - box: 97.9px × 32px · pad left 15.5px · gap 6px · row · line 1px solid rgba(0, 0, 0, 0.08) · corner round
      - icon (own shape): 12px × 15px · #4dd0e1
      - text "생활고정비": 12px/700 line 16px · rgba(0, 0, 0, 0.64)
  - box: 56px × 56px · pad 24.5px 0px 22.5px · content in the middle · row · fill linear-gradient(to right, rgba(255, 255, 255, 0), rgb(255, 255, 255) 30%) · laid over at top 0px right 0px
    - icon (chevron-down, bold): 15px × 9px · ink

### Button at the foot of a card's page

One wide black button that stays at the foot; the page fades to white behind it.

- part: 390px × 112px · pad 40px 0px 16px · content in the middle · row · fill linear-gradient(rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.32) 7%, rgba(255, 255, 255, 0.48) 9%, rgba(255, 255, 255, 0.64) 13%, rgba(255, 255, 255, 0.76) 17%, rgba(255, 255, 255, 0.88) 21%, rgba(255, 255, 255, 0.94) 24%, rgba(255, 255, 255, 0.96) 27%, rgba(255, 255, 255, 0.98) 32%, rgb(255, 255, 255) 36%, rgb(255, 255, 255) 74%)
  - box: 358px × 56px · content in the middle · row · fill ink · corner 8px
    - text "신청하기": text-strong · canvas

### Button beside a loan, phone

The same black button, small, at the right of the figures.

- part: 104px × 48px · content in the middle · row · fill ink · corner 8px
  - text "이용하기": text-strong · canvas

### Offer of a booking, phone

A pale strip with a small line, a bold one and a button that is only an edge.

- part: 342px × 79px · pad 0px 20px · pushed apart · row · fill rgba(0, 0, 0, 0.04) · corner 16px
  - column: gap 3px
    - text (small line): list-text line 20px · rgba(0, 0, 0, 0.64)
    - text (bold line): text-strong · ink
  - box: 74.5px × 32px · content in the middle · row · line 1px solid ink · corner round
    - text (word of the button): list-strong line 20px · ink

### Two ways to sign in, desktop

The chosen one has a thick black edge, the other a thin grey one.

- part: 280px × 48px · gap 4px · row
  - box: 138px × 48px · content in the middle · row · line 2px solid ink · corner 4px
    - text "간편번호": text-strong · ink
  - box: 138px × 48px · content in the middle · row · line 1px solid control-line · corner 4px
    - text "현대카드 앱": panel-text line 22px · text-secondary

### Main button, desktop

Black and as wide as the sign-in panel it stands in.

- part: 280px × 56px · content in the middle · row · fill ink · corner 8px
  - text "간편번호 등록": text-strong · canvas

### Quick link, desktop

A thin sign above a small word. Lines stand between the neighbours.

- part: 92.7px × 76px · pad 15.5px 0px 11px · content in the middle · gap 11px · line 0 | 0 | 0 | 1px solid hairline
  - icon (own shape): 25px × 23px · ink · centre
  - text (what it opens): 12px/500 line 16px · ink

### Benefit of a card, phone

What it is about, the gain with its figure in large letters, the limits, the condition, and a grey round button to open it. 8px to the one below.

- part: 374px × 282px · pad 24px 24px 32px · gap 16px · fill panel · corner 24px
  - text (what it is about): text-strong line 26px · ink · opacity 0.64
  - row: gap 2px
    - text (rate): 28px/700 line 36px · ink
    - text (gain): panel-title · ink · bottom
  - text (limits): panel-text · ink · 2 lines
  - row: pushed apart · set in 0px 16px · 0px after the one before
    - text (condition): list-text · ink · bottom
    - box: 80px × 80px · pad 22.5px 0px 0px 18.5px · row
      - icon (own shape): 61.5px × 57.5px · #008c15
  - box: 28px × 28px · content in the middle · row · fill control-line · corner round · laid over at bottom 18px right 18px
    - icon (plus, bold): 15px × 15px · ink

### Places where points are used, phone

A pale panel: a short line, a title, then thin green signs with the names of the places, two to a row in three rows. 8px to the one below.

- part: 374px × 358px · pad 24px 24px 32px · gap 18px · fill panel · corner 24px
  - text (kind of place): text-strong line 26px · ink · opacity 0.64
  - text (what it is good for): panel-title · ink · 2 lines · 15.5px after the one before
  - row: full · 28.5px after the one before
    - box: 163px × 48px · gap 12px · row
      - box: 48px × 48px · pad 0px 11px 0px 16.5px · row
        - icon (own shape): 20.5px × 29px · #008c15
      - text (first place): list-strong line 20px · ink
    - box: 163px × 48px · gap 12px · row
      - box: 48px × 48px · content in the middle · row
        - icon (own shape): 18.5px × 29px · #008c15
      - text (second place): list-strong line 20px · ink
  - row: full
    - box: 163px × 48px · gap 12px · row
      - box: 48px × 48px · content in the middle · row
        - icon (own shape): 18.5px × 29px · #008c15
      - text (third place): list-strong line 20px · ink
    - box: 163px × 48px · gap 12px · row
      - box: 48px × 48px · pad 10.5px 0px 15px · content in the middle · row
        - icon (own shape): 27px × 22.5px · #008c15
      - text (fourth place): list-strong line 20px · ink
  - row: full
    - box: 163px × 48px · gap 12px · row
      - box: 48px × 48px · content in the middle · row
        - icon (own shape): 29px × 18.5px · #008c15
      - text (fifth place): list-strong line 20px · ink
    - box: 163px × 48px · gap 12px · row
      - box: 48px × 48px · pad 17px 0px 15px · content in the middle · row
        - icon (own shape): 29px × 16px · #008c15
      - text (sixth place): list-strong line 20px · ink
  - box: 28px × 28px · content in the middle · row · fill control-line · corner round · laid over at bottom 18px right 18px
    - icon (plus, bold): 15px × 15px · ink

### Way to another service, phone

A pale panel with a bold name, a chevron and one line on when it helps. 8px to the one below.

- part: 310px × 96px · pad 24px 24px 26.5px · gap 4px · fill panel · corner 16px
  - row: gap 6px · centre
    - text (name of the service): text-strong · ink
    - icon (own shape): 5px × 8px · ink
  - text (when it helps): list-text line 20px · ink · centre

### Product-home navigation link

**Second-level link**
- Background: transparent
- Text: #000000
- Border: none
- Radius: 0px
- Padding: 0px 20px
- Font: 18px / 500 / YouandiNewKr
- Height: 80px
- Hover: a 2px `#000000` bar appears through `::before` across the link's width; text and background stay as they are. The fixed header (`div#header`) drops its `rgba(0,0,0,0.08) 0px 2px 4px 0px` shadow while the mega-menu is open, on hover, press and focus; after a keyboard focus the shadow stays off
- Pressed: the same bar, plus the home focus ring
- Focus: the home focus ring and the bar. The bar persisted after focus moved on, most likely because focus had entered the item's sub-menu (inferred; not read on 카드 itself)
- Use: `home::[data-omd-capture="1"–"7"]` static second-level navigation links on the product home (Account, 카드, 혜택, 금융, 컬처, 고객 지원, Apple Pay); probed on 카드

### Product-card link

**Default**
- Background: transparent
- Text: #000000
- Border: none
- Radius: 0px
- Size: 146px × 160px for the first lineup card
- Label: 16px / 500 / 22px platform system stack (`span.card_name`); the anchor's own computed font is 16px / 400
- Hover: the anchor does not change, but its parent list item lifts 12px (`transform: translateY(-12px)`)
- Pressed: the same lift, plus the home focus ring
- Focus: the home focus ring
- No lift on keyboard focus among the compared properties (measured 2026-09-29)
- Use: `home::[data-omd-capture="55"–"84"]` product-card links; probed on the lineup card 'the Red'

### Product detail link
- Text: #0070F0 (the product-link role), 16px / 700 platform system stack, 20px tall, no underline
- Hover: no change among the compared properties (measured 2026-09-29)
- Pressed: the home focus ring
- Focus: the home focus ring
- Use: the four 전체보기 links on the product home; probed on the first

### Search opener
- 30px × 30px (24px × 24px once the header shrinks on scroll), transparent; the glyph is a background image and the anchor's own text colour is rgba(0,0,0,0.48)
- Hover: no change among the compared properties (measured 2026-09-29)
- Pressed: the home focus ring
- Focus: the home focus ring
- Use: header 검색 영역 열기. There is no text input until it opens, and it was not opened

### Header utility link
- Text: #5C5C5C, 14px / 400 / 20px platform system stack, padding 2px 6px, 24px tall
- No pointer-state sample
- Use: 법인, 가맹점, 소비자보호 포털, 상품공시실 (captured 2026-07-13; the 2026-09-29 survey reads the same four)

### Carousel pause control
- #000000 fill, 5px radius (the `carousel-control` radius), 20px × 10px
- No pointer-state sample
- Use: the product-home hero carousel's 일시정지 control

### Login filled button
- #000000 fill, 8px radius, padding 17px 4px, 280px × 56px
- The anchor's own text colour equals its fill and the visible label element was not read, so no text colour or label type is given
- Not hovered, pressed or focused on 2026-09-29, because it belongs to the login widget
- Use: 간편번호 등록

### Quick-menu box
- Transparent, 1px #858585 border, 8px radius, 280px × 78px
- The 2026-09-29 survey reads its items (상담·문의 …) split by 1px #EBEBEB left rules
- No pointer-state sample
- Use: the quick menu beside the login widget

### Corporate-information action

**Outline action**
- Background: transparent
- Text: #FFFFFF
- Border: 1px solid rgba(255,255,255,0.6)
- Radius: 3px
- Padding: 0px 29px
- Font: 16px / 400 / platform system stack
- Height: 48px
- Hover and pressed: no change among the compared properties (measured 2026-09-29 on the English route)
- Focus: the corporate ring, `auto 1px #005fcc`, 1px offset
- Use: `surface-2::[data-omd-capture="11"]` and `surface-3::[data-omd-capture="12"]`; corporate-information routes only. States were read on the English route (Go to Company Overview) only

### Corporate text link
- Text: #1E75D6 (the corporate-link role), 13px / 400 platform system stack, 16px tall, followed by a 12px arrow image
- Hover and pressed: no change among the compared properties (measured 2026-09-29)
- Focus: the corporate ring, `auto 1px #005fcc`, 1px offset
- Use: Go to Recruitment Homepage on the English corporate route

### Corporate top-menu link
- Text: #959595, 14px / 400 / 18px YouandiNewKr, padding 0 0 0 28px, 42px tall
- No pointer-state sample
- Use: About Us, Investor Relations, Ethics and Careers on the English route (captured 2026-07-13; the 2026-09-29 survey reads the same four). The Korean route's five links sit at 29px and 43px

No disabled, error, menu, dialog, or toast state is included. The 2026-07-13 collector reported zero interaction expansions and zero observed states; the hover, pressed and focus values above come from the 2026-09-29 probe.

### States

The 2026-07-13 packet captured default styles only (`interactionCount: 0`, `interactionKinds: 0`, `observedStates: 0`). A live probe on 2026-09-29 measured hover, pressed and keyboard focus on six controls: four on the product home (the second-level link 카드, the lineup card 'the Red', 전체보기, the search opener) and two on the English corporate route (Go to Company Overview, Go to Recruitment Homepage). No state token is published; the values sit on the §4 components.

| Category | Status |
| --- | --- |
| Default | Observed for the §4 components (2026-07-13) |
| Hover | Measured 2026-09-29: a 2px `#000000` `::before` bar on the second-level link; a 12px lift of the lineup card's list item |
| Hover, the other four probed controls | No change among the compared properties (measured 2026-09-29) |
| Focus | Measured 2026-09-29 on all six: product home `outline: auto 2px #005fcc`, -3px offset, from a site `:focus` rule; English corporate route `auto 1px #005fcc`, 1px offset, consistent with the browser default. No brand focus colour |
| Pressed, product home | Measured 2026-09-29: the site's focus ring appears on mouse press, with the bar or the lift where hover has one |
| Pressed, corporate route | No change among the compared properties (measured 2026-09-29) |
| Disabled | Not observed |
| Error | Not observed |
| Loading | Not observed |
| Success | Not observed |
| Empty | Not observed |
| Skeleton | Not observed |

## Do's and Don'ts

### Do

- Use YouandiNewKr for headlines and the main menu only, and only when it is licensed and actually available from Hyundai Card-controlled sources.
- Set text, product names and buttons in the device's own face, or in Pretendard where one look is needed everywhere.
- Preserve the product/corporate split: black-and-white foundation, product link #0070F0, corporate link #1E75D6.
- Keep the observed product navigation and card links transparent and borderless.
- Use the 3px corporate outline action only for the corporate-information context from which it was measured.

### Don't

- Treat DIVE tag colors or Design Library visuals as current payment-product tokens.
- Replace unavailable YouandiNewKr with a system face while labeling it Youandi.
- Generalize the corporate white outline action into a product-home primary button.
- Invent interaction states, motion, a spacing scale, or component variants absent from the capture and the 2026-09-29 probe.

## Voice & Tone

The official materials frame Hyundai Card as a financial company that has deliberately built a wider culture-and-design practice through its branded spaces, card plates, and typeface. The usable voice is therefore precise, design-literate, and concrete rather than “luxury” by default.

| Do | Don't |
| --- | --- |
| Describe a specific product, design choice, or cultural program plainly. | Claim an unmeasured visual rule as a universal brand mandate. |
| Let Youandi’s card-derived construction carry a factual brand story. | Use vague premium language in place of evidence. |
| Keep product and cultural surfaces named and separated. | Fold DIVE or library material into payment-product UI claims. |

## Agent Prompt Guide

When using the verified current Hyundai Card web cues, prompt for a restrained black-and-white base with surface-local blue links, not a generic monochrome luxury system. Use licensed YouandiNewKr for verified display/nav moments only; otherwise keep the observed platform stack honestly labeled. On a product-home composition, use transparent 18px/500 YouandiNewKr second-level links with 20px inline padding and transparent product-card links. Do not import DIVE category tags, a 48px pill, Noto Sans KR, or any invented state behavior. Keep the 54px inverse corporate hero and 3px white outline action confined to corporate-information-like contexts. The measured interaction cues (2026-09-29) are small and physical: a 2px black `::before` bar on a hovered second-level link and a 12px lift on a hovered lineup card.

## Governance

### Known Gaps
