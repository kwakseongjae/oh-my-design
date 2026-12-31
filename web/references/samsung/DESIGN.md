---
name: Samsung
colors:
  primary: '#000000'
  canvas: '#ffffff'
  surface: '#f7f7f7'
  foreground: '#000000'
  muted: '#707070'
  border: '#dddddd'
  carousel-arrow: '#007aff'
  one-ui-primary: '#0381fe'
  gnb-active: '#006bea'
  ink-label: '#555555'
  ink-supporting: '#666666'
  divider: '#cccccc'
  divider-faint: '#eeeeee'
  control-line: '#8f8f8f'
  legal-link: '#2189ff'
  discount: '#00838f'
  points: '#007d89'
typography:
  display:
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    fontFamily: Samsung Sharp Sans, SamsungOneKorean, Poppins, Asta Sans, sans-serif
    use: product and campaign titles
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 21px
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: text of a product card
  action:
    fontSize: 14px
    fontWeight: 700
    lineHeight: 19px
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: label of a filled button
  campaign-title:
    fontSize: 56px
    fontWeight: 700
    lineHeight: 68px
    fontFamily: Samsung Sharp Sans, SamsungOneKorean, Poppins, Asta Sans, sans-serif
    use: first headline of samsung.com/sec
  group-title:
    fontSize: 40px
    fontWeight: 700
    lineHeight: 40px
    fontFamily: Samsung Sharp Sans, SamsungOneKorean, Poppins, Asta Sans, sans-serif
    use: title of a group of products
  product-name:
    fontSize: 22px
    fontWeight: 700
    lineHeight: 30px
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: product name in a list
  price:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: price
  lead:
    fontSize: 18px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: '-0.25px'
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: one line under a product
  menu-head:
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: '-0.24px'
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: heads of the footer menu
  legal:
    fontSize: 11px
    fontWeight: 400
    lineHeight: 15px
    letterSpacing: '-0.22px'
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: footer links
  phone-section:
    fontSize: 26px
    fontWeight: 700
    lineHeight: 34.67px
    fontFamily: Samsung Sharp Sans, SamsungOneKorean, Poppins, Asta Sans, sans-serif
    use: section heading on the phone
  phone-tile-title:
    fontSize: 21.67px
    fontWeight: 700
    lineHeight: 29.25px
    fontFamily: Samsung Sharp Sans, SamsungOneKorean, Poppins, Asta Sans, sans-serif
    use: title of a product tile on the phone home
  phone-product-name:
    fontSize: 19.5px
    fontWeight: 700
    lineHeight: 26px
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: product name on the phone, heading of a card
  phone-hero-text:
    fontSize: 17.33px
    fontWeight: 400
    lineHeight: 23.83px
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: text of the hero on the phone
  nav:
    fontSize: 16px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: '-0.32px'
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: main menu on the desktop
  phone-menu:
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: '-0.32px'
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: rows of the menu and the footer on the phone
  list-name:
    fontSize: 13px
    fontWeight: 700
    lineHeight: 17.33px
    letterSpacing: '-0.26px'
    fontFamily: Samsung Sharp Sans, SamsungOneKorean, Poppins, Asta Sans, sans-serif
    use: product name in the phone list
  list-note:
    fontSize: 13px
    fontWeight: 400
    lineHeight: 17.33px
    letterSpacing: '-0.26px'
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: notes under a product
  company-text:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: company details in the footer
  list-meta:
    fontSize: 10.83px
    fontWeight: 400
    lineHeight: 15.17px
    letterSpacing: '-0.22px'
    fontFamily: SamsungOneKorean, Red Hat Display, Asta Sans, sans-serif
    use: colour name and labels in the phone list
rounded:
  sharp: 0px
  pill: 20px
  chip: 40px
spacing:
  nav-inline: 12
  action-inline: 24
  card-inset: 32
components:
  ai-product-tabs:
    type: tab
    textColor: '#000000'
    rounded: 0px
    padding: 4px 0px
    typography: 18px/700 SamsungOneKorean
    states: selected / tab-selected observed
    use: AI products `tab__item-title`; selector surface-2::[data-omd-capture="25"]
  contained-cta:
    type: button
    backgroundColor: '#000000'
    textColor: '#ffffff'
    border: '1px solid #000000'
    rounded: 20px
    padding: 10px 24px 9px
    height: 40px
    typography: 14px / 700 / SamsungOneKorean
    focus: 'outline 2px dotted #000000'
    use: Samsung Korea homepage contained CTA (button.cta.cta-ntrns-fild, 구매하기)
  outlined-cta:
    type: button
    backgroundColor: transparent
    textColor: '#000000'
    border: '1px solid #000000'
    rounded: 20px
    padding: 10px 24px 9px
    height: 40px
    typography: 14px / 700 / SamsungOneKorean
    hover: 'bg #000000, fg #ffffff'
    pressed: 'bg #000000, fg #ffffff'
    focus: 'outline 2px dotted #000000'
    use: Samsung Korea homepage outlined CTA (button.cta.cta-outl)
  underlined-cta:
    type: button
    backgroundColor: transparent
    textColor: '#000000'
    padding: 0px 0px 2px
    height: 21px
    typography: 14px / 700 / SamsungOneKorean
    pressed: fg rgba(0, 0, 0, 0.7)
    focus: 'outline 2px dotted #000000, 1px offset'
    use: Samsung Korea homepage text CTA (a.cta.cta-undr, 더 알아보기)
  gnb-link:
    type: tab
    backgroundColor: transparent
    textColor: '#000000'
    padding: 14px 12px
    height: 47px
    typography: 16px / 700 / SamsungOneKorean
    hover: 'fg #006bea, 2px #006bea bar via ::before'
    pressed: 'fg #006bea, 2px #006bea bar via ::before'
    focus: 'fg #006bea, 2px #006bea bar, outline 2px dotted #000000 at 1px offset'
    use: Samsung Korea global navigation link (a.nv00-gnb-v4__l0-menu-link, e.g. 모바일)
  search-trigger:
    type: button
    backgroundColor: '#f7f7f7'
    border: '1px solid #f7f7f7'
    rounded: 40px
    padding: 9px
    size: 36px x 36px
    hover: bg rgba(247, 247, 247, 0.3), border 1px rgba(0, 0, 0, 0.3)
    pressed: bg rgba(247, 247, 247, 0.3), border 1px rgba(0, 0, 0, 0.3)
    focus: 'outline 2px dotted #000000'
    use: Samsung Korea header search trigger (button.search__btn); the search input opens in a fixed layer behind a click and was not measured
  product-tile:
    type: card
    backgroundColor: transparent
    textColor: '#000000'
    size: 342px x 342px
    typography: 24px / 700
    hover: image scale(1.05); opacity 0→1 on the 구매하기 CTA row
    pressed: image scale(1.05); opacity 0→1 on the 구매하기 CTA row
    focus: 'outline 2px dotted #000000 at 1px offset; image scale(1.05); opacity 0→1 on the 구매하기 CTA row'
    use: Samsung Korea homepage product tile link (a.clickable, e.g. Galaxy S26 Ultra)
  product-media-card:
    type: card
    backgroundColor: '#ffffff'
    rounded: 20px
    size: 330px x 330px
    states: read at rest only
    use: AI-products media wrapper (div.showcase-card-tab-card__img-wrap); not a general commerce-card template
  white-contained-cta:
    type: button
    backgroundColor: '#ffffff'
    textColor: '#000000'
    rounded: 20px
    padding: 10px 24px 11px
    height: 40px
    typography: 14px / 700 / SamsungOneKorean
    states: default captured 2026-07-13 on four brand-identity CTAs; no pointer-state sample
    use: Brand-identity page white contained CTA (a.cta.cta--contained.cta--white), tracking -0.28px
  icon-label-cta:
    type: button
    backgroundColor: transparent
    textColor: '#000000'
    rounded: 0px
    padding: 10px 0px 11px
    height: 40px
    typography: 14px / 700 / SamsungOneKorean
    states: default captured 2026-07-13 on six AI-products CTAs; no pointer-state sample
    use: AI-products black label CTA with an icon (a.cta.cta--icon.cta--label.cta--black)
  brand-lnb-link:
    type: tab
    backgroundColor: transparent
    textColor: '#000000'
    padding: 0px 32px
    height: 46px
    typography: 14px / 400 / SamsungOneKorean
    states: read at rest only
    use: Brand-identity page local navigation link (a.explore-lnb__link), tracking -0.28px
  buy-button-phone:
    type: button
    backgroundColor: '#000000'
    textColor: '#ffffff'
    rounded: 54.2px
    height: 34.5px
    size: 132.3px x 34.5px
    typography: 13px / 700 / SamsungOneKorean
    focus: 'bg #ffffff, fg #000000, border #000000'
    use: The filled button of a product card, as wide as the card allows.
fonts:
  roles:
    display: Samsung Sharp Sans
    ui: SamsungOneKorean
  faces:
    Samsung Sharp Sans:
      scripts:
        - latin
      evidence:
        - official-product-use
        - live-surface-use
      surface: Latin letters and digits in the headings of samsung.com/sec
      platforms:
        - web
      source: https://www.samsung.com/bd/about-us/brand-identity/color-and-typo/
      distribution: none-asserted
      note: It has no Hangul, so Korean words in a heading are drawn by SamsungOneKorean, the next in the stack.
      substitutes:
        latin:
          family: Poppins
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: The same build from circles, with a single-storey a. It is a little darker and wider.
      alternatives:
        latin:
          - family: Work Sans
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: Almost the same darkness and width. Its two-storey a makes it less round.
    SamsungOneKorean:
      name: SamsungOne Korean
      scripts:
        - hangul
        - latin
      evidence:
        - official-product-use
        - live-surface-use
      surface: everything else on samsung.com/sec, and the Hangul of its headings
      platforms:
        - web
      source: https://developer.samsung.com/design-system/font
      distribution: none-asserted
      note: Samsung publishes specimens of SamsungOne; no licence for others was found.
      substitutes:
        latin:
          family: Red Hat Display
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Nearly the same darkness and width. The letters are a little rounder.
        hangul:
          family: Asta Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Almost the same size and darkness.
      alternatives:
        latin:
          - family: Sofia Sans
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: It shares the squared-off curves and the narrow set. It is a little darker.
        hangul:
          - family: Pretendard Variable
            provider: other
            label: substitute — not the brand face
            licence: OFL-1.1
            why: It offers many more weights and lines run about as long. The letters are a little larger.
---

# Design System Inspiration of Samsung

## Overview

### Visual Theme & Atmosphere

Black type on white, and large photos of the devices.

The home is a shop window: devices are photographed large, on white or on a pale grey, and the pictures cover most of the page. Headings and prices are black and mostly bold. The product tiles of the home have neither shadow nor outline; the grey fill sets them apart. The phone list packs the same black and white more tightly: two narrow cards stand beside each other, each with the photo, colours, storage, price and buttons.

- In the phone list the buy button is black at rest and turns white with a black outline while it has the focus. The button under it is the same pill, white with a black outline.
- Product tiles on the home are pale grey without an outline. The card about membership points in the phone list is white, with a thin grey outline.
- Section headings and the titles of product tiles ask for Samsung Sharp Sans, which has no Hangul: it draws their Latin letters and digits, and SamsungOne Korean draws their Hangul. Most other text is SamsungOne Korean. Most lines are either regular or bold.
- Colour comes in small notes: blue for NEW, teal for the discount and the points one earns.
- In the hero, the lesser link is a bold word with a line under it, beside the pill button.

This is our reading of the screens, not the company's own words.

### Primary tasks

- Browse consumer devices and services across the public site
- See what each AI product does by moving between their tabs

### Brand Narrative

Samsung’s official Korean brand story dates the company’s story to 1969 and states a purpose of creating human-driven innovations that overcome barriers for a better world. It also describes people and their concerns as central to what Samsung creates, and names values around people, excellence, change, integrity, and co-prosperity. This provides context for the consumer-device and service ecosystem; it does not prove a specific public-web token. [Samsung brand story](https://www.samsung.com/sec/about-us/brand-identity/brand-story/)

The current design expression spans more than the captured commerce pages. Samsung’s brand material treats color, typography, logo, and sound as distinct visual/experiential assets, while One UI documents a platform system for phones, tablets, wearables, earbuds, and PCs. This reference retains those domains separately so a marketplace CTA is not presented as a native One UI control. [Brand identity](https://www.samsung.com/sec/about-us/brand-identity/) · [One UI overview](https://developer.samsung.com/one-ui/index.html)

### Principles

1. **Put people and tasks first.** Samsung’s brand story and One UI guidance both center human experience and focused tasks. *UI implication:* state the action clearly and avoid decorative flow interruptions.
2. **Use a connected typographic voice.** Samsung positions SamsungOne as a localized, universal family. *UI implication:* preserve the observed SamsungOneKorean UI role; do not substitute a system face as if it were SamsungOne.
3. **Keep surface domains distinct.** The public Korean web and One UI are both official but have different evidence and component contexts. *UI implication:* use `#0381fe` only when implementing the documented One UI platform context, not as a generic Samsung-commerce action color.
4. **Retain observed component boundaries.** The 2026-07-13 capture and the 2026-09-29 probe have exact evidence for the CTA, navigation, search-trigger, product-tile, media-card, and selected-tab treatments only. *UI implication:* leave unobserved variants absent instead of filling them from a generic Samsung pattern.

### Personas

No first-party audience research suitable for named personas was collected in this packet. Do not invent demographic personas.

Samsung Korea public-web and Galaxy platform audiences may be added only with a Samsung first-party audience or product-research source.

## Colors

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of the pages read; letters on black
- `surface` (`#f7f7f7`): product tiles and cards, ground of the product photos

**Text**
- `foreground` (`#000000`): nearly all letters, icons, the filled button
- `ink-label` (`#555555`): small label above a price
- `ink-supporting` (`#666666`): one line under a product name

**Lines**
- `border` (`#dddddd`): lines between the rows of a menu, outline of the filter button and of a white card
- `divider` (`#cccccc`): lines in the header menu and the footer
- `divider-faint` (`#eeeeee`): line between parts of a phone page
- `rgba(0, 0, 0, 0.2)`: edge of a colour swatch
- `control-line` (`#8f8f8f`): outline of an empty checkbox

**Accents**
- `gnb-active` (`#006bea`): NEW on a product card; the menu item under the pointer
- `legal-link` (`#2189ff`): links in the legal text of the footer

**Status**
- `discount` (`#00838f`): how much is taken off, beside the price
- `points` (`#007d89`): points one earns with a purchase

### Captured Korean public web surfaces
- **Primary action and foreground** (`#000000`): observed on the homepage contained CTA and across the AI-product card/title treatments.
- **Canvas** (`#ffffff`): observed homepage and product-card background.
- **Product/search surface** (`#f7f7f7`): observed on the AI page’s pressed search control and on official/commerce surface treatments.
- **Muted text** (`#707070`): repeated computed text color in the supplied capture; retain for secondary content only.
- **Border** (`#dddddd`): observed on homepage carousel-control chrome; not promoted as a universal product-card border.
- **Carousel arrow** (`#007aff`): the icon colour of the two homepage carousel arrows (`button.swiper-button-prev` / `-next`, 40px circles on `#ffffff` with a 1px `#dddddd` border). It is not a link colour.
- **Navigation active** (`#006bea`): global-navigation text and 2px bar on hover, press and keyboard focus; on the phone list also the NEW mark of a product card, at rest. It is neither the One UI blue nor the carousel-arrow blue.

### One UI documentation boundary
- **One UI primary** (`#0381fe`): Samsung’s official One UI color guidance assigns it to floating action buttons and sliders. It belongs to the platform design-system source, not to the captured Korean commerce CTA. [Color system and usage](https://developer.samsung.com/one-ui/color/system.html)

## Typography

### Faces by surface and script

| Surface | Hangul | Latin and digits | Who says so |
|---|---|---|---|
| samsung.com/sec, headings | SamsungOne Korean | Samsung Sharp Sans | drawn by Chromium on macOS, 2026-12-29 |
| samsung.com/sec, everything else | SamsungOne Korean | SamsungOne Korean | the same reading |
| Brand identity page | SamsungOne Korean | SamsungOne Korean | the same reading |
| Galaxy phones, One UI | not established | not established | no page read here names the face of the current version |

Headings ask for Samsung Sharp Sans first, but that face has no Hangul. In a heading such as 「Bespoke AI 콤보」 the Latin is Sharp Sans and the Hangul is SamsungOne. Samsung’s design-system font page describes SamsungOne as the family that gives its products a consistent voice, with localized fonts for a universal Samsung experience. Its brand-identity page shows Samsung Sharp Sans Bold and Medium as brand specimens. [Samsung fonts](https://developer.samsung.com/design-system/font) · [Samsung Sharp Sans specimens](https://www.samsung.com/bd/about-us/brand-identity/color-and-typo/)

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `campaign-title` | Samsung Sharp Sans | 56px | 68px | 700 | normal | first headline of samsung.com/sec | 2026-12-29 |
| `group-title` | Samsung Sharp Sans | 40px | 40px | 700 | normal | title of a group of products | 2026-12-29 |
| `display` | Samsung Sharp Sans | 24px | 32px | 700 | normal | product and campaign titles | 2026-12-29 |
| `product-name` | SamsungOne Korean | 22px | 30px | 700 | normal | product name in a list | 2026-12-29 |
| `price` | SamsungOne Korean | 20px | 26px | 700 | normal | price | 2026-12-29 |
| `lead` | SamsungOne Korean | 18px | 23px | 400 | -0.25px | one line under a product | 2026-12-29 |
| `body` | SamsungOne Korean | 16px | 21px | 400 | normal | text of a product card | 2026-12-29 |
| `action` | SamsungOne Korean | 14px | 19px | 700 | normal | label of a filled button | 2026-12-29 |
| `menu-head` | SamsungOne Korean | 12px | 16px | 700 | -0.24px | heads of the footer menu | 2026-12-29 |
| `legal` | SamsungOne Korean | 11px | 15px | 400 | -0.22px | footer links | 2026-12-29 |

Only two weights are served, 400 and 700. Product and price lines are bold and small text is set a little tight.

| Evidence class | Samsung status |
|---|---|
| **Official product-use** | SamsungOne for products, Samsung Sharp Sans as a brand face, on Samsung's own font and brand pages |
| **Live surface-use** | both faces on samsung.com/sec, from files on Samsung's own domain |
| **Official distributed asset** | SamsungOne specimens and a PDF; no licence that passes the font on ([SamsungOne](https://design.samsung.com/global/contents/samsungone/index.html)) |
| **Declared-only** | Samsung Korea Sans, SamsungOne400 and 700, Samsung Sharp Sans mixed and normal, and icon faces: in the style sheets, not in the text |
| **Unresolved** | the face One UI draws on a phone, and other languages |

### Brand face, substitute, safe default

- **Brand faces:** Samsung Sharp Sans for Latin headings, SamsungOne Korean for everything else. No licence for others and no download were found, so whether anyone else may use them is not established.
- **Substitute for Samsung Sharp Sans, not the brand face:** Poppins: the same build from circles with a single-storey a, 1.6% wider and 9% darker. Work Sans is as dark and 1.1% narrower, with a two-storey a.
- **Substitute for SamsungOne Korean, not the brand face:** Asta Sans for Hangul, 1.3% wider and just as dark; Pretendard Variable, 2.4% wider, has more weights. For Latin, Red Hat Display has the same width and darkness, and Sofia Sans the same squared curves, 3.3% narrower and 15% darker.
- **Safe default (not the brand face):** none listed.

## Layout

The one captured desktop viewport repeatedly exposes 12px navigation insets, 24px horizontal CTA padding, and a 32px product-card text inset. Treat these as local, observed spacing values rather than a complete Samsung grid scale. The capture does not compare breakpoints, measure a checkout layout, or establish a universal product-listing grid.

### Columns and margins

- www.samsung.com/sec, 1440 wide: pictures covered 77% of the page when it was read
- www.samsung.com/sec, 390 wide: content 342px; 24px from the edge; pictures covered 72% of the page when it was read
- www.samsung.com/sec/smartphones/all-smartphones, 390 wide: content 342px; 24px from the edge; pictures covered 14% of the page when it was read

### Pictures

- Photo, in Hero, desktop home: Devices held in hands, on the white of the page, cut off by the lower edge.
- Photo, in Product tile; Recommended product; Product card, phone list: One device, seen from the front, on the same pale grey; often with its reflection below.
- Icon, in Header, desktop; Menu row, phone: Thin black lines, never filled.

### Responsive Behavior

No viewport comparison was included in the supplied artifact. The values above describe the captured desktop surfaces only; no Samsung-specific mobile navigation, grid collapse, touch target, or breakpoint geometry is asserted.

## Elevation & Depth

Representative contained CTAs, AI-product cards, tabs, and menu structures in the artifact report `box-shadow: none`. Hierarchy in these observed surfaces comes from product imagery, white versus `#f7f7f7` planes, typography, and borders. No modal, tooltip, or floating-panel elevation is claimed.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.flat`: `none`

## Motion & Easing

The artifact records state and interaction kinds, not timing curves or transition durations. One UI documentation includes a separate motion section, but no motion token is promoted here without a matching captured surface/value. Preserve reduced-motion and accessibility requirements in an implementation without presenting them as measured Samsung commerce motion.

The 2026-09-29 probe read the computed transitions of six homepage controls: the outlined CTA animates `background-color, border-color, color` over 0.2s linear, the search trigger animates `border-color` over 0.5s `cubic-bezier(0.35, 0, 0.36, 1)`, and the other four switch instantly (`transition: all 0s`). These are observed values, not a motion token.

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Header, desktop

Two rows: small links at the right, below them the logo, the menu and three icons.

- part: 1440px × 104px · pad 13.5px 24px 24.5px · gap 23px
  - row: gap 19px · right
    - text "고객지원": 14px/700 line 20px track -0.28px · foreground
    - 3 × row: gap 19px · 16px after the one before
      - text "비즈니스 | 사업자몰 | 패밀리몰": 14px/700 line 20px track -0.28px · foreground
      - icon (arrow-up-right, thin): 11.5px × 12px · foreground · 5.4px after the one before
    - text "삼성스토어": 14px/700 line 20px track -0.28px · foreground
    - text "지속가능경영": 14px/700 line 20px track -0.28px · foreground · 16px after the one before
  - row: gap 24px · pushed apart after 2 · set in 0px 4px
    - logo (wordmark): 120px × 19px · foreground
    - 11 × text "기획전 | 스마트폰/태블릿 | 웨어러블 | TV/영상·음향 | 주방가전 | 리빙가전 | PC/주변기기 | 하만 | 삼성 AI 구독 | AI 신혼가전 | 홀리데이": nav · foreground · 52px after the one before
    - icon (search, light): 23px × 23px · foreground
    - icon (shopping-cart, light): 23.5px × 22px · foreground · 16.5px after the one before
    - icon (user, light): 16px × 22.5px · foreground

### Hero, desktop home

A photo fills the whole width; the name of the device is part of the picture, the text and the buttons lie on it.

- part: 1440px × 975px · fill canvas
  - picture (photo: hands holding folding phones, wide, by the company): full × 975px · pad 417px 60px 416px 760px · gap 24px
    - text (one line of the offer): 32px/400 line 39px · foreground · 2 lines
    - row: gap 24px
      - column: gap 1px
        - text "더 알아보기": action · foreground
        - rule: 62.4px × 1px · foreground
      - box: 97.6px × 40px · content in the middle · row · line 1px solid foreground · corner round
        - text "구매하기": action · foreground

### Product tile

Four beside each other on the desktop home: a name in the middle at the top, the device below. 4 stand beside each other.

- part: 366px × 342px · content in the middle · row
  - picture (photo: washing machine from the front, square, product shot on #f7f7f7): 342px × 342px · ground surface · pad 23.5px 12px 286.5px
    - text (product): display · foreground · centre

### Recommended product

Photo on grey, then name, one line and price on white, all from the left. 5 stand beside each other, 8px apart.

- part: 312px × 506px · gap 24px
  - picture (photo: phone from both sides, square, product shot on #f7f7f7): full × 312px · corner 8px · ground surface
  - text (product name): product-name · foreground
  - text (one line about it): lead · ink-supporting · 45.5px after the one before
  - text (price label): 16px/400 line 21px · ink-label · 16.5px after the one before
  - text (price): 20px/700 line 26px · foreground · 8px after the one before

### Product card, phone list

Everything needed to choose in one narrow card: photo, colours, storage, price, two buttons. 2 stand beside each other, 17.3px apart.

- part: 160.3px × 654px · pad 12.8px 14px 13.8px · gap 13px · fill surface · corner 17.3px
  - text (badge): 10.83px/700 line 15.17px track -0.22px · gnb-active
  - picture (photo: phone from both sides, square, product shot on #f7f7f7): full × 132px · ground surface · 0.1px after the one before
  - row: gap 11px · centre · 15.1px after the one before
    - box: 6.5px × 6.5px · fill foreground · corner round
    - box: 4.3px × 4.3px · fill #b2b2b2 · corner round · 7.6px after the one before
    - 3 × rule: 2.2px × 2.2px · #b2b2b2 · 9.8px after the one before
  - text (product name): list-name · foreground · 3 lines · 15px after the one before
  - text (model number): list-meta line 14.08px · foreground · 4px after the one before
  - row: gap 4px · 10.9px after the one before
    - icon (star, fill): 12.5px × 12px · #ffaa4e
    - text (rating and count): list-note line 13px · foreground · first words 700
  - text (colour name): list-meta · foreground · 16.4px after the one before
  - box: 21.7px × 21.7px · content in the middle · row · line 1px solid foreground · corner round · 4.4px after the one before
    - box: 15.7px × 15.7px · fill #3b4e47 (changes with the content) · line 1px solid rgba(0, 0, 0, 0.2) · corner round
  - row: gap 15px · right
    - text "256GB": list-meta line 10.83px · foreground
    - box: 46.1px × 26px · pad 6.6px 0px 8.6px · content in the middle · row · line 1px solid foreground · corner 4.3px
      - text "512GB": list-meta line 10.83px · foreground
    - text "1TB": list-meta line 10.83px · foreground
  - text (price label): 13px/700 line 17.33px track -0.26px · foreground
  - row: gap 5px · 2.1px after the one before
    - text (price and discount): 13px/700 line 19.5px track -0.32px · foreground · last words discount
    - icon (circle-chevron-down, fill): 13px × 13px · foreground
  - text (note): list-meta · foreground · 3 lines · 6.1px after the one before
  - text (points earned): list-meta line 14.08px · foreground · last words points
  - box: full × 34.5px · pad 7.9px 16.3px 9.2px · fill foreground · corner round
    - text "구매하기": 13px/700 line 17.33px track -0.26px · canvas · centre
  - box: full × 34.5px · pad 7.8px 16.3px 9.3px · line 1px solid foreground · corner round · 8.7px after the one before
    - text "더 알아보기": 13px/700 line 17.33px track -0.26px · foreground · centre
  - row: gap 7px
    - box: 18.4px × 18.4px · fill rgba(255, 255, 255, 0.4) · line 1px solid control-line · corner 4px
    - text "비교하기": list-note line 18.42px · foreground
  - box: 26px × 28px · fill linear-gradient(90deg, rgba(0, 0, 0, 0), rgb(247, 247, 247)) · laid over at bottom 265.8px right 13px

### Benefit card

White with a thin outline, in the phone list. It tells of membership points, not of a device.

- part: 303.3px × 296.8px · pad 35.6px 79.6px 41.1px 34.7px · gap 26px · line 1px solid border · corner 21.7px
  - picture (drawing: star in a ring, square, by the company): 52px × 52px
  - text (benefit): phone-product-name · foreground
  - text (what one gets): 15.17px/400 line 19.5px track -0.27px · foreground · 2 lines · 7.8px after the one before
  - text "자세히 보기": 17.33px/700 line 23.83px · foreground · 42.3px after the one before
  - rule: 77.2px × 1px · foreground · 2.7px after the one before

### Tabs of the list

Kinds of phones in one row; a black bar stands under the chosen one.

- part: 364px × 56.3px · pad top 16.5px bottom 12.9px · gap 26px · row
  - column: gap 5px
    - text "전체": 15.17px/700 line 19.5px track -0.38px · foreground · centre
    - rule: 25px × 2.2px · foreground
  - 4 × text "갤럭시 S | 갤럭시 Z | 갤럭시 A | 비교하기": 15.17px/700 line 19.5px track -0.38px · foreground · top

### Menu row, phone

Rows of the footer menu that open downwards.

- part: 342px × 57px · pad 16.5px 3px 18.5px 0px · pushed apart · row · line 0 | 0 | 1px solid border | 0
  - text "계정": phone-menu · foreground
  - icon (chevron-down, thin): 18px × 10px · foreground

### Buy, phone list

The filled button of a product card, as wide as the card allows.

- part: 132.3px × 34.5px · pad 7.9px 16.3px 9.2px · fill foreground · corner round
  - text "구매하기": 13px/700 line 17.33px track -0.26px · canvas · centre

### Learn more, phone list

Stands right under the filled button, same size, only an outline.

- part: 132.3px × 34.5px · pad 7.9px 16.3px 9.2px · line 1px solid foreground · corner round
  - text "더 알아보기": 13px/700 line 17.33px track -0.26px · foreground · centre

### Storage option

The chosen size has an outline; the others are plain words.

- part: 46.1px × 26px · pad 6.7px 0px 8.5px · content in the middle · row · line 1px solid foreground · corner 4.3px
  - text "512GB": list-meta line 10.83px · foreground

### Main button and field

- Button "구매하기", 132 × 34px, phone: pressed: no change; focus: fill canvas, letters foreground, line foreground, the browser's own ring.

### Homepage calls to action

**Contained CTA — Korean homepage**
- Background: `#000000`
- Text: `#ffffff`
- Border: 1px solid `#000000`
- Radius: 20px
- Padding: 10px 24px 9px
- Height: 40px
- Font: 14px / 700 / SamsungOneKorean
- Use: `home::[data-omd-capture="26"]`, class `cta cta-ntrns-fild`; 36 occurrences on the captured homepage.
- Focus: authored `outline: 2px dotted #000000`, 0px offset (keyboard Tab, `:focus-visible` matched, 2026-09-29).

**Outlined CTA — Korean homepage**
- Text: `#000000`
- Border: 1px solid `#000000`
- Radius: 20px
- Padding: 10px 24px 9px
- Height: 40px
- Font: 14px / 700 / SamsungOneKorean
- Use: `home::[data-omd-capture="20"]`, class `cta cta-outl`; six homepage occurrences. Its computed background is transparent, so no white fill is asserted.
- Hover and pressed: the button inverts to bg `#000000` and fg `#ffffff` over `background-color, border-color, color 0.2s linear` (2026-09-29, `:hover` and `:active` matched).
- Focus: authored `outline: 2px dotted #000000`, 0px offset; the fill stays transparent.

**Underlined text CTA — Korean homepage**
- Text: `#000000`, 14px / 700 / SamsungOneKorean
- Underline: a 1px `#000000` `::after` bar, not `text-decoration`
- Padding: 0 0 2px; height 21px
- Pressed: fg `rgba(0, 0, 0, 0.7)` while the bar stays `#000000` (the 2026-07-13 capture and the 2026-09-29 probe agree)
- Hover: on 2026-09-29 `:hover` matched and every compared property stayed as at rest
- Focus: authored `outline: 2px dotted #000000`, 1px offset
- Use: `home::[data-omd-capture="23"]`, class `cta cta-undr` (더 알아보기)

**Product tile — Korean homepage**
- Size: a 342 × 342px link (`a.clickable`); title `h2` in `#000000`, 24px / 700
- Hover, pressed and keyboard focus: the tile image scales to 1.05 and the tile's 구매하기 row (`div.cta-line`, 366 × 40px) fades in from opacity 0 to 1; nothing recolours. The contained CTA in that row is invisible until the tile is hovered or focused (2026-09-29)
- Focus: also draws the authored `outline: 2px dotted #000000`, 1px offset
- Use: `home::[data-omd-capture="25"]`, `"27"` and `"29"`

### Header

**Global navigation link**
- Background: transparent
- Text: `#000000`, 16px / 700 / SamsungOneKorean
- Padding: 14px 12px; height 47px
- Hover and pressed: fg `#006bea` and a 2px `#006bea` bar drawn by `::before` (opacity 0 to 1); they also open the white mega-menu panel, drawn by the menu list's `::after` (from 1440 × 0 at opacity 0 to 1440 × 406px at opacity 1)
- Focus: the same blue text and bar plus the authored `outline: 2px dotted #000000`, 1px offset; keyboard focus does not open the mega-menu panel. The blue stayed after focus moved to the next item, probably a script-applied current-item state; recorded as a lead.
- Use: `a.nv00-gnb-v4__l0-menu-link` (e.g. 모바일). The 2026-07-13 capture shows the pressed blue on every sampled link of all three surfaces, including the 14px / 700 utility row with 4px 8px padding.

**Search trigger**
- Rest with the header scrolled: bg `#f7f7f7`, border 1px solid `#f7f7f7`, radius 40px, 36 × 36px, padding 9px; the keyword text inside reads `#757575`
- Rest at the homepage page top: bg `rgba(247, 247, 247, 0.3)`, border 1px solid `rgba(0, 0, 0, 0.2)`
- Hover and pressed (scrolled header, 2026-09-29): bg `rgba(247, 247, 247, 0.3)`, border 1px `rgba(0, 0, 0, 0.3)`, keyword text `#000000`; `transition: border-color 0.5s cubic-bezier(0.35, 0, 0.36, 1)`
- Focus: authored `outline: 2px dotted #000000`, 0px offset
- Boundary: the 2026-07-13 pressed frames on the AI-products and brand-identity pages kept `#f7f7f7`; the search input opens in a fixed layer behind a click and was not measured

### AI-product content

**Product media card — AI products**
- Background: `#ffffff`
- Radius: 20px
- Use: `surface-2::div`, class `showcase-card-tab-card__img-wrap`; a 330px-square observed media wrapper. The surrounding card is not asserted as a universal commerce-card pattern.

**Selected product tab title — AI products**
- Text: `#000000`
- Radius: 0px
- Padding: 4px 0px
- Font: 18px / 700 / SamsungOneKorean
- Use: `surface-2::[data-omd-capture="25"]`, class `tab__item-title`.
- Selected: `selected` and `tab-selected` were observed by three collector tab interactions. No selected underline, panel geometry, or unmeasured color is inferred.

**Icon label CTA — AI products**
- Background: transparent
- Text: `#000000`, 14px / 700 / SamsungOneKorean
- Radius: 0px; padding 10px 0 11px; height 40px
- Use: `surface-2::[data-omd-capture="46"]`, class `cta cta--icon cta--label cta--black`; six occurrences; default only

### Brand-identity page

**White contained CTA**
- Background: `#ffffff`
- Text: `#000000`, 14px / 700 / SamsungOneKorean, tracking -0.28px
- Radius: 20px; padding 10px 24px 11px; height 40px; no border
- Use: `surface-3::[data-omd-capture="28"]`, class `cta cta--contained cta--white`; four occurrences; default only

**Local navigation link**
- Text: `#000000`, 14px / 400 / SamsungOneKorean, tracking -0.28px
- Padding: 0 32px; height 46px
- Use: `a.explore-lnb__link`. One link has hover, pressed and focus frames at `#555555` in the 2026-07-13 capture, but no sibling has any and `#555555` appears nowhere at rest, so no state is declared.

### Published component roster (8 published, none measured here)

Samsung's One UI design guidance publishes **8 components**, read from its own navigation at
`https://developer.samsung.com/one-ui/` on 2026-09-19 — the pages filed under `comp/`:

App bar, Bottom bar, Bottom navigation, Buttons, Dialog, Lists, Search, Toasts

Eight is the real number and not a shortfall in the reading. One UI's published guidance is
mostly foundations rather than a component library: the same navigation carries structure,
layout, colour, iconography, motion, sound and haptics, writing, accessibility, and large-screen
and foldable guidance, and only these eight pages document components.

## Do's and Don'ts

### Do
- Use the contained homepage CTA only with the measured black/white, 20px-corner, 40px-high treatment.
- Keep SamsungOneKorean and Samsung Sharp Sans tied to their recorded live-use roles and loaded FontFace evidence.
- Treat the AI-product selected tab as its own 18px/700, 0px-radius pattern with the observed selected state.
- Keep One UI documentation values visibly separate from Korean public-commerce measurements.
- Draw keyboard focus the way the site does: a 2px dotted `#000000` outline, not the browser's ring.

### Don't
- Do not promote declared-only faces or system fallbacks as loaded Samsung UI fonts.
- Do not apply One UI `#0381fe` as a replacement for the captured black public-web CTA.
- Do not infer a product-card shadow, checkout field, generic filter control, or error state from unobserved variants.
- Do not treat the brand-identity documentation page as native Galaxy-app evidence.
- Do not fill anything with navigation blue `#006bea`: it is the ink of the NEW mark and of navigation under the pointer, pressed or in focus.

## Voice & Tone

Samsung’s official brand story calls its expression bold, genuine, contemporary, and playful. On the captured Korean public surfaces, that broader tone becomes direct category and action language rather than a claim about every channel or locale. Use concise, specific labels that name the product or action; do not invent marketing superlatives, price claims, or product benefits. [Samsung brand story](https://www.samsung.com/sec/about-us/brand-identity/brand-story/)

## Agent Prompt Guide

### Quick reference
- Homepage contained CTA: `#000000` background, `#ffffff` text, 1px black border, 20px radius, 10px 24px 9px padding, 40px height, SamsungOneKorean 14px/700.
- AI-product selected tab: black 18px/700 SamsungOneKorean text, 4px 0px padding, sharp corners; selected/tab-selected is observed.
- AI-product media wrapper: white, 20px radius, no observed shadow.
- Outlined CTA: transparent, 1px black border, 20px radius; hover and press invert it to black with white text.
- Keyboard focus: `outline: 2px dotted #000000` on CTAs, navigation and tiles.

### Boundary-aware prompt
- "Create a Korean public-web CTA using Samsung’s captured homepage treatment: black background, white text, 20px radius, 40px height, 10px 24px 9px padding, and SamsungOneKorean 14px/700. Do not use One UI blue. The contained CTA does not change on hover; draw keyboard focus as a 2px dotted black outline."

## Governance

### Known Gaps
