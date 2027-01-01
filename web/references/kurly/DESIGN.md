---
name: Kurly
colors:
  primary: '#5f0080'
  canvas: '#ffffff'
  foreground: '#333333'
  body: '#464c52'
  muted: '#999999'
  border: '#dfe4eb'
  control-background: '#f7f7f7'
  control-muted: '#b5b5b5'
  surface-field: '#f2f5f8'
  surface-tag: '#eceff3'
  foreground-strong: '#222222'
  foreground-secondary: '#565e67'
  foreground-quiet: '#848f9a'
  faint: '#a7b2bc'
  hairline: '#f4f4f4'
  action: '#672091'
  rank: '#8d4cc4'
  coupon: '#bd76ff'
  discount: '#fa622f'
  member-deal: '#4dbed7'
typography:
  utility:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 14px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: Repeated visible text and button default in the supplied desktop commerce capture (read 2026-07-13)
  category-tab:
    fontSize: 18px
    fontWeight: 400
    lineHeight: 23.94px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: Inactive category tab in the home and new-products surfaces; selected and hover/pressed samples are separately observed (read 2026-07-13)
  input:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 16px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: Captured form input, including the collector's error-state sample; letter-spacing -0.33px. Corrected 2026-09-29 from 20px, which no input sample records (read 2026-07-13)
  collection-name:
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: title of a row of products
  product-price:
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: price and discount
  product-name:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 22px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: name of a product on a desktop, line under the title of a row
  cart-action:
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: add to cart, coupon
  product-note:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: name of a product on a phone, price before the discount
  review-count:
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: number of reviews
  product-tag:
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: label under a product on a desktop, word under a searched picture
  rank-number:
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: place of a product in the ranking
  product-heading:
    fontSize: 22px
    fontWeight: 600
    lineHeight: 34px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: heading in the description of a product
  shop-name:
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: names of the two shops in the top bar on a desktop, heading of the search page
  field:
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: words in the search field, menu of the home page
  word-rank:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 20px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: place of a word among the searches
  product-text:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: longer text about a product
  delivery-kind:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: kind of delivery above the name, number of reviews on a phone
  phone-tag:
    fontSize: 10px
    fontWeight: 600
    lineHeight: 14px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: label under a product on a phone
rounded:
  xs: 2px
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
spacing:
  xxs: 2
  xs: 4
  sm: 8
  md: 16
components:
  category-tab:
    type: button
    textColor: '#b5b5b5'
    typography: 18px / 400 / Pretendard
    use: 'Switch between the two shops beside the logo, as read in July 2026. On the home page read in January 2027 both words are heavier and the one not chosen is a blue grey: see Logo and search, desktop.'
    hover: '#5f0080'
    pressed: '#5f0080'
  form-input:
    type: input
    backgroundColor: '#ffffff'
    textColor: '#333333'
    typography: 16px / 400 / Pretendard
    error: Error state was captured at home::[data-omd-interaction-capture="form-error-0-0"] and surface-3::[data-omd-interaction-capture="form-error-0-0"]; sampled computed values matched the retained default sample.
    use: Captured form input only; no focus, disabled, or success variant is specified.
  product-list-article:
    type: card
    textColor: '#333333'
    rounded: 0px
    typography: 14px / 400 / Pretendard
    use: Article wrapper in the new-products product list at surface-3::article; 249px sampled width, with no card surface or hover variant observed.
  header-nav-link:
    type: tab
    backgroundColor: transparent
    textColor: '#464c52'
    border: bottom 1px, transparent at rest
    rounded: 0px
    padding: 0px
    height: 21px
    typography: 16px / 500 / 20px
    hover: 'fg #5f0080, bottom border #5f0080'
    pressed: 'fg #5f0080, bottom border #5f0080'
    use: 'Menu link of the top bar on a desktop, as read in July 2026. On the home page read in January 2027 the same words are heavier and nearly black: see `field` and `foreground-strong`.'
  product-list-control:
    type: button
    backgroundColor: '#ffffff'
    textColor: '#333333'
    border: '1px #dfe4eb'
    rounded: 4px
    padding: 0px
    size: 249px x 36px
    typography: 14px / 400 / 14px
    states: default captured; no pointer-state sample
    use: 'Button under a product on the new-products page, as read in July 2026. On the home page read in January 2027 its corners are rounder and its word heavier: see Add to cart, desktop.'
  compact-list-control:
    type: button
    backgroundColor: '#f7f7f7'
    textColor: '#b5b5b5'
    rounded: 2px
    padding: 2px 0px 3px
    size: 22px x 22px
    typography: 13px / 400 / 17px
    states: default captured; no pointer-state sample
    use: Compact product-list control on new-products at surface-3::[data-omd-capture="60"] (18 occurrences of this variant)
  outline-button:
    type: button
    backgroundColor: transparent
    textColor: '#333333'
    border: '1px #e2e2e2'
    rounded: 3px
    padding: 0px
    size: 140px x 40px
    typography: 14px / 400 / 39px
    states: default captured; no pointer-state sample
    use: 140 x 40 outline button at home::[data-omd-capture="92"]; the variant occurs four times across home and category-list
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
      surface: every text of kurly.com
      platforms:
        - web
      source: https://github.com/orioncactus/pretendard
      licence: OFL-1.1
      distribution: public
      note: Kurly serves its own cut of the static weights 400 to 700. The few Han characters fall to the device's face.
      substitutes:
        hangul:
          family: Asta Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: For tools that take Google Fonts only. A product name that takes two lines stays almost as long.
      alternatives:
        hangul:
          - family: IBM Plex Sans KR
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: Its figures are clearer in prices. It sets a little wider, so a product name may take one more line.
---

# Design System Inspiration of Kurly (컬리 / 마켓컬리)

## Overview

### Visual Theme & Atmosphere

A white shop in which large food photographs do the showing and Kurly's purple marks the bar at the top of the phone, the chosen tab and the button that fills the cart.

In rows and grids products stand straight on white, without a frame or a shadow: a tall photograph with small corners, under it a thin outlined button with a cart, then the words. Name and price share one left edge; the discount is orange red, the price heavy and nearly black, the price before it grey and struck through. One ranking of the home page sets its products on very pale grey cards. Purple is kept for the shop itself. On a phone the best-seller page opens with a full purple bar, while a product page and the search page open in white. One wide purple button stays at the foot of the product page. Coupons are a lighter violet label on the photograph.

- In the rows of the home page and the grid of the best sellers, the button that puts a product in the cart stands between the photograph and the name, as wide as the photograph, and is only outlined. In a ranking it comes last, under the price.
- On the card prices do not use purple: the discount is orange red and the price nearly black.
- One switch in the top bar changes between two shops, Market Kurly and Beauty Kurly.
- Food is photographed on a plate or a board, on stone, wood or plain cloth; on a card the picture is taller than it is wide.

This is our reading of the screens, not the company's own words.

Read on 1 January 2027 on www.kurly.com, without signing in: the home page on a desktop, and the best sellers, one product and the search page on a phone. A coupon lay over the first screen of the home page, on a desktop at the left and on a phone over the whole, so the home page was not read on a phone and its opening is not described. The cart, the checkout and the Kurly app were not opened.

### Primary tasks

- Shop curated food delivered at a controlled temperature
- Pick a product category and see its listings
- Scan the new-products list for recently added items

### Brand Narrative

Kurly’s official materials say that the company began its consumer service in 2015 and built it around carefully chosen products and a cold-chain delivery approach. The current company profile identifies Market Kurly and Beauty Kurly as services and describes the broader purpose as distribution innovation for a better life. [Company profile](https://newsroom.kurlycorp.com/%ED%9A%8C%EC%82%AC%EC%86%8C%EA%B0%9C/)

Its own introduction connects the service proposition to product selection, delivery quality, fair pricing, customer care, and sustainable distribution. That narrative is useful context for a reference user, but it does not convert corporate claims into component tokens or make unobserved commerce behaviors factual. [Kurly introduction](https://www.kurly.com/introduce)

### Principles

1. **Something Better.** The company says it pursues better things and better ways. *UI implication:* make a product or delivery claim specific and traceable to its supporting evidence.
2. **Integrity.** The company describes acting on trust and sincere communication. *UI implication:* do not conceal an evidence boundary behind a plausible UI token.
3. **Diversity.** The company says it respects different preferences and choices. *UI implication:* do not collapse separate product, marketing, and corporate surfaces into one fictional system.
4. **Sustainability.** Kurly connects sustainability to customers, producers, partners, and the distribution ecosystem. *UI implication:* represent a sustainability claim only when the source identifies the practice or impact.

### Personas

Kurly’s first-party material identifies stakeholder groups rather than providing customer personas: customers and families, producers, partners, shareholders, and employees. No demographic archetypes, purchase behavior, or individual personas were collected for this reference, so they are not fabricated here.

## Colors

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of the pages, outlined buttons
- `surface-field` (`#f2f5f8`): search field and picture tiles of the search page, strip above the purchase button, cards of one ranking on the home page
- `surface-tag` (`#eceff3`): ground of the label under a product

**Text**
- `foreground-strong` (`#222222`): names, prices, headings
- `foreground-secondary` (`#565e67`): notes about a product, words of a filter
- `foreground-quiet` (`#848f9a`): line under a heading, tab that is not chosen, words in the empty search field
- `faint` (`#a7b2bc`): price before the discount, number of reviews

**Lines**
- `border` (`#dfe4eb`): edge of the outlined buttons
- `hairline` (`#f4f4f4`): line under a searched word

**Accents**
- `primary` (`#5f0080`): bar at the top of the best sellers on a phone; on a desktop the chosen shop and the edge of the search field
- `action` (`#672091`): button of a product page; on a phone the chosen shop, the chosen tab and the line under it
- `rank` (`#8d4cc4`): place of a word among the searches
- `coupon` (`#bd76ff`): coupon label on a photograph

**Status**
- `discount` (`#fa622f`): discount in per cent
- `member-deal` (`#4dbed7`): label of a price for members

### Observed live product surfaces

- **Active accent** (`#5f0080`): repeated computed text and border value across the home, category-list, and new-products surfaces; the selected category tab, the category-tab hover/pressed samples, and the header navigation link hover/pressed samples use it.
- **Canvas** (`#ffffff`): repeated page/control background in the supplied product surfaces.
- **Foreground** (`#333333`): dominant computed text value on the three pages read in July 2026; the pages read in January 2027 are written in `foreground-strong`.
- **Body emphasis** (`#464c52`): observed text value in home and new-products samples; it is the header navigation link colour at rest.
- **Muted control text** (`#b5b5b5`) and **muted text** (`#999999`): observed inactive/secondary text values; no wider semantic role is inferred.
- **Control border** (`#dfe4eb`): observed 1px border on repeated 36px new-products list controls.
- **Control fill** (`#f7f7f7`): observed on compact product-list controls in the new-products surface.

## Typography

### Faces by surface and script

| Surface | Hangul | Latin and digits | Who says so |
|---|---|---|---|
| kurly.com | Pretendard | Pretendard | drawn 2026-12-29 on the home page; also read on three pages on 2026-07-13 |
| The Kurly app | not established | not established | no source read here names it |

The page asks for Pretendard, then the device's faces, and serves its own cut of the weights 400 to 700. The few Han characters on the page fall to the device's face.

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `collection-name` | Pretendard | 28px | 36px | 600 | normal | title of a row of products | 2026-12-29 |
| `category-tab` | Pretendard | 18px | 23.94px | 400 | normal | Inactive category tab in the home and new-products surfaces; selected and hover/pressed samples are separately observed. | 2026-07-13 |
| `input` | Pretendard | 16px | 16px | 400 | normal | Captured form input, including the collector's error-state sample; letter-spacing -0.33px. Corrected 2026-09-29 from 20px, which no input sample records. | 2026-07-13 |
| `product-price` | Pretendard | 16px | 22px | 700 | normal | price and discount | 2026-12-29 |
| `product-name` | Pretendard | 16px | 22px | 400 | normal | name of a product | 2026-12-29 |
| `utility` | Pretendard | 14px | 14px | 400 | normal | Repeated visible text and button default in the supplied desktop commerce capture. | 2026-07-13 |
| `cart-action` | Pretendard | 14px | 20px | 600 | normal | add to cart, coupon | 2026-12-29 |
| `product-note` | Pretendard | 14px | 20px | 400 | normal | short description, price before the discount | 2026-12-29 |
| `review-count` | Pretendard | 13px | 18px | 400 | normal | number of reviews | 2026-12-29 |
| `product-tag` | Pretendard | 12px | 16px | 600 | normal | Kurly Only, advertisement | 2026-12-29 |

- On a desktop, price and product name share one size, 16px / 22px; only the weight tells them apart, 700 against 400. On a phone the name is smaller than the price, 14px / 20px.
- A row of products is titled at 28px / 600, the largest text of the home page.
- `utility`, `category-tab` and `input` are the July readings and were not seen again on the home page in December.

| Evidence class | Kurly status |
|---|---|
| **Official product-use** | none named by Kurly |
| **Live surface-use** | Pretendard for every Korean and Latin text |
| **Official distributed asset** | none of its own; the Pretendard files come from res.kurly.com |
| **Declared-only** | `swiper-icons`; Noto Sans KR in July |
| **Unresolved** | the app |

### Brand face, substitute, safe default

- **Face of the site:** Pretendard, which its author publishes under the SIL Open Font License 1.1 (github.com/orioncactus/pretendard). It can be installed as itself.
- **Substitute, not the brand face:** only for tools that take nothing but Google Fonts: Asta Sans, 1% narrower and as dark, or IBM Plex Sans KR, 2.5% wider, whose figures are clear in prices.
- **Safe default (not the brand face):** none listed; install Pretendard itself.

## Layout

- Repeated new-products article wrappers measure 249px wide; that observation does not establish a site-wide grid, column count, gutter, or breakpoint.
- Keep product-list wrappers flat until a specific elevated/card treatment is observed on the relevant surface.

### Columns and margins

- www.kurly.com/main, 1440 wide: content 1050px; 195px from the edge; pictures covered 31% of the first 12000px, all that was read of a page 14706px tall
- www.kurly.com/collection-groups/market-best-category, 390 wide: pictures covered 22% of the page when it was read
- www.kurly.com/goods/5026468, 390 wide: content 358px; 16px from the edge; 32px between blocks; pictures covered 21% of the page when it was read
- www.kurly.com/search, 390 wide: pictures covered 5% of the page when it was read

### Pictures

- Photo, in Product card, phone; Ranked product, desktop: Food as it would be served, lit softly, on stone, wood or cloth. Taller than wide on the cards and square at the top of a product page.
- Photo, in Group of products, phone; Suggested search, phone: One thing cut out, small, in the middle of a pale circle or tile.

### Responsive Behavior

Two different pages were read, so how one page changes with the width is not known. On a desktop the ordinary products of the home page stand four in a row. On a phone the page of the best sellers sets its products two by two; a row of tabs stands under its purple bar, and four signs without words stand at its foot.

## Elevation & Depth

The retained representative category tabs, repeated product-list controls, and product-list article wrappers all compute to `box-shadow: none`. On a phone the banner for the app at the very top has a soft shadow, given in its list. No elevation scale, modal shadow, sticky-header shadow, or hover shadow is specified from this artifact.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.none`: `none`

## Motion & Easing

No motion duration, easing curve, or transition was captured. The hover and pressed samples, of the category tab and the header navigation links in July 2026 and of the chosen chip of a ranking in January 2027, establish resulting computed styles only; they do not establish motion behavior. The states of the chip stand under Main button and field.

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Product card, phone

One product; two stand side by side. The photograph first, then the button, and the words below it. 2 stand beside each other, 8px apart.

- part: 175px × 429.1px · gap 8px
  - picture (photo: stew in a pan, tall, by the company): full × 227.1px · corner 6px · pad 0px 0px 139.6px 87.5px · row
    - picture (drawing: round sticker with words, square, by the company): 87.5px × 87.5px · corner 0px 6px 0px 0px
  - box: full × 32px · content in the middle · gap 5px · row · fill canvas · line 1px solid border · corner 6px
    - icon (shopping-cart, bold): 15px × 14px · foreground-strong
    - text "담기": product-note · foreground-strong
  - text (kind of delivery): delivery-kind · foreground-quiet
  - text (name of the product): product-note · foreground-strong · 2 lines · 2px after the one before
  - text (price before the discount): product-note · faint · line-through · 2px after the one before
  - text (discount and price): product-price · foreground-strong · first words discount · -0.5px after the one before
  - row: gap 3px
    - icon (message-square-more, regular): 12px × 12px · faint
    - text (number): delivery-kind · faint
  - box: 59.3px × 20px · content in the middle · row · fill surface-tag · corner 4px
    - text (label): phone-tag · primary

### Ranked product, desktop

One product of a ranking; three stand side by side. The place is a large number above the name. 3 stand beside each other; 32px to the one below.

- part: 292px × 169px · gap 12px · row
  - picture (photo: noodle bowls from above, tall, by the company): 127px × 169px · corner 6px · pad 8px 38.1px 129px 8px · row
    - box: 80.9px × 32px · content in the middle · row · fill coupon · corner 6px
      - text (coupon): cart-action · canvas
  - column: plain
    - text (place in the ranking): rank-number · foreground-strong
    - text (name of the product): product-name · foreground-strong · 2 lines
    - text (price before the discount): product-note · faint · line-through · 4.5px after the one before
    - text (discount and price): product-price · foreground-strong · first words discount
    - box: 153px × 36px · content in the middle · gap 5px · row · fill canvas · line 1px solid border · corner 6px · 11.5px after the one before
      - icon (shopping-cart, bold): 15px × 14px · foreground-strong
      - text "담기": cart-action · foreground-strong

### Bar at the foot of a product page, phone

Stays in sight while the page is scrolled: a pale strip with one sentence, a heart in an outlined box and the purple button.

- part: 390px × 108px
  - box: full × 36px · content in the middle · gap 7px · row · fill surface-field · corner 16px 16px 0px 0px
    - icon (own shape): 18px × 14px · #7696e8
    - text (a word about delivery): cart-action line 14px · foreground-strong · last words coupon
  - box: full × 72px · content in the middle · gap 8px · row · fill canvas · shadow rgb(252, 252, 252) 0px 1px 0px 0px inset
    - box: 56px × 56px · content in the middle · row · fill canvas · line 1px solid border · corner 10px
      - icon (heart, regular): 22px × 18px · foreground-strong
    - box: 302px × 56px · content in the middle · row · fill action · corner 12px
      - text "장바구니 담기": shop-name line 18px · canvas

### Logo and search, desktop

The upper row of the home page: logo, the two shops, a search field with a purple edge, and three signs for address, liked products and cart.

- part: 1050px × 64px · pad 0px 8.5px 0px 0px · gap 8px · row
  - logo (wordmark): 82px × 41px · primary
  - text "마켓컬리": shop-name · primary · 24px after the one before
  - rule: 1px × 12px · rgba(43, 76, 122, 0.09)
  - text "뷰티컬리": shop-name · faint
  - box: 400px × 48px · pad 0px 13px 0px 12px · pushed apart · row · fill canvas · line 1px solid primary · corner 8px · 72.3px after the one before
    - text "검색어를 입력해주세요": field · foreground-quiet
    - icon (search, regular): 17px × 17px · faint
  - icon (map-pin, regular): 20px × 23.5px · foreground-strong · 204.3px after the one before
  - icon (heart, regular): 22px × 18px · foreground-strong · 27px after the one before
  - icon (shopping-cart, regular): 23px × 21px · foreground-strong · 25.5px after the one before

### Top of the best sellers, phone

A purple bar with a banner for the app, the logo, the switch between the two shops, a bell and the cart. Below it, on white, the tabs.

- part: 390px × 150px · fill canvas
  - box: full × 60px · content in the middle · row · fill primary
    - box: 366px × 44px · pad 0px 8px 0px 16.5px · gap 15px · row · fill linear-gradient(to right, rgb(177, 94, 255), rgb(141, 76, 196)) · corner 8px · shadow rgba(0, 0, 0, 0.1) 2px 2px 10px 0px
      - icon (x, regular): 11px × 11px · canvas
      - box: 28px × 28px · pad 1px · line 1px solid primary · corner 6px
        - logo (symbol): 26px × 26px
      - text (a word about the app): product-tag · canvas · 6px after the one before
      - box: 55.6px × 32px · content in the middle · row · fill canvas · corner 6px · 28.2px after the one before
        - text "앱 열기": cart-action · primary
  - box: full × 44px · pad 0px 24.5px 0px 16px · gap 39px · row · fill primary
    - logo (wordmark): 62px × 31px · canvas
    - box: 137.9px × 28px · gap 10px · row · fill #9a60ca · corner round
      - box: 71px × 28px · content in the middle · row · fill canvas · corner round
        - text "마켓컬리": 13px/600 line 18px · action
      - text "뷰티컬리": 13px/600 line 18px · canvas
    - icon (bell, bold): 20px × 21px · canvas · 49.1px after the one before
    - icon (shopping-cart, bold): 23px × 21px · canvas · 18.5px after the one before
  - row: gap 25px · centre · 13px after the one before
    - text "추천": product-note · foreground-quiet
    - text "베스트": cart-action · action
    - 5 × text "세일 | 패션 | 리빙 | 신상 | 특가/혜택": product-note · foreground-quiet
  - rule: 36px × 2px · action · set in 65px · 11px after the one before
  - rule: full × 1px · rgba(43, 76, 122, 0.09)

### Bottom bar, phone

Four signs without words: home, categories, search and my page. On the best sellers the house is filled with purple.

- part: 390px × 45px · content in the middle · gap 75px · row · fill #fcfcfc · line 1px solid #dddddd | 0 | 0 | 0
  - icon (house, fill): 22px × 22px · primary
  - icon (menu, light): 22px × 18px · #333333
  - icon (search, light): 20px × 20px · #333333 · 76.5px after the one before
  - icon (user, light): 21px × 21.5px · #333333 · 77.5px after the one before

### Group of products, phone

A round picture and a word; a row of them leads to the groups of the best sellers. 4 stand beside each other, 4px apart.

- part: 72px × 98px · pad 4px 4px 0.5px · gap 12px
  - picture (photo: noodles in a bowl, round, by the company): full × 64px · corner round · ground canvas
  - text (name of the group): review-count · foreground-secondary · centre

### Add to cart, desktop

Straight under the photograph on the upright cards, where the words stand below. In a ranking, where the words stand beside the photograph, it comes under the price.

- part: 249px × 36px · content in the middle · gap 5px · row · fill canvas · line 1px solid border · corner 6px
  - icon (shopping-cart, bold): 15px × 14px · foreground-strong
  - text "담기": cart-action · foreground-strong

### See all, desktop

Under a ranking, in the middle of the page.

- part: 516px × 56px · pad 0px 217.9px 0px 212.9px · gap 15px · row · fill canvas · line 1px solid border · corner 12px
  - text "전체보기": 18px/400 line 26px · foreground-strong
  - icon (chevron-right, light): 8.5px × 15px · foreground-strong

### Search field, phone

At the top of the search page. A pale field without an edge.

- part: 318px × 40px · pad left 13.5px · gap 12px · row · fill surface-field · corner 8px
  - icon (search, regular): 17px × 16.5px · faint
  - text "검색어를 입력해 주세요": field · foreground-quiet

### Suggested search, phone

A small picture on a pale tile and the word one would search for. 5 stand beside each other, 4px apart.

- part: 80px × 80px · gap 8px
  - picture (photo: box in purple cloth, square, by the company): 56px × 56px · corner 16px · centre
  - text (word to search for): product-tag · foreground-strong · centre

### Rising search, phone

One of ten words in two columns: a purple number, the word and a thin line below. 2 stand beside each other, 24.8px apart.

- part: 162.2px × 49px · pad top 12.5px bottom 14.5px left 10.4px · gap 16px · row · line 0 | 0 | 1px solid hairline | 0
  - text (place in the list): word-rank · rank
  - text (searched word): product-name · foreground-strong

### Main button and field

- Button "간편식 TOP50", the chosen chip of a ranking, 109 × 40px, desktop: hover: fill linear-gradient(0deg, rgba(0, 0, 0, 0.06), rgba(0, 0, 0, 0.06)); pressed: fill linear-gradient(0deg, rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.1)); focus: ring 2px solid primary 2px away.

### Category navigation

**Category tab — inactive, selected, and observed interaction states**
- Text: `#b5b5b5` inactive; `#5f0080` selected
- Radius: 0px
- Font: 18px / 400 inactive; 18px / 500 selected
- Hover: `#5f0080` text at 18px / 500 on `home::[data-omd-capture="7"]::state-hover`
- Pressed: `#5f0080` text at 18px / 500 on `home::[data-omd-capture="7"]::state-pressed`
- Use: Category control at `home::[data-omd-capture="6"]` / `"7"` and corresponding new-products controls; the selected tab is the active purple state.

### Header navigation

**Header navigation link — rest, hover, and pressed**
- Background: transparent
- Text: `#464c52`
- Border: 1px bottom border, transparent at rest
- Radius: 0px
- Height: 21px
- Font: 16px / 500 / 20px Pretendard
- Hover: text `#5f0080`, and the 1px bottom border turns `#5f0080`
- Pressed: text `#5f0080`, bottom border `#5f0080`
- Use: six links at `home::[data-omd-capture="14"]` through `"19"` and the same six on new-products; all twelve record the same rest, hover, and pressed values.

### Form input

**Captured input — default and error sample**
- Background: `#ffffff`
- Text: `#333333`
- Radius: 0px
- Font: 16px / 400 / Pretendard
- Error: Captured at `home::[data-omd-interaction-capture="form-error-0-0"]` and `surface-3::[data-omd-interaction-capture="form-error-0-0"]`; retained computed background, text, border, and radius matched the default sample.
- Use: A captured form input only; focus, disabled, success, and validation-copy variants were not observed.

### Product-list controls

**Compact product-list control — observed default**
- Background: `#f7f7f7`
- Text: `#b5b5b5`
- Radius: 2px
- Padding: 2px 0px 3px
- Font: 13px / 400 / Pretendard
- Use: Compact 22px control at `surface-3::[data-omd-capture="60"]`; default state only.

### Outline button

**Observed default**
- Background: transparent
- Text: `#333333`
- Border: 1px `#e2e2e2`
- Radius: 3px
- Size: 140px × 40px
- Font: 14px / 400 / 39px Pretendard
- Use: `home::[data-omd-capture="92"]`; the variant occurs four times across home and category-list. No pointer-state frame.

### Product-list article

**Article wrapper — observed default**
- Text: `#333333`
- Radius: 0px
- Font: 14px / 400 / Pretendard
- Use: `surface-3::article` wrapper; representative sample is 249px wide. It has a transparent computed background, no border, no shadow, and no observed hover variant.

### States

In July 2026 the collector recorded hover and pressed samples for one inactive category tab and for six header navigation links on each of two surfaces, and a form-input error sample. Corrected 2026-09-29: the July text said category-tab only; the header-link frames were in the same bundle. In January 2027 the chosen chip of a ranking on the home page was read as well. All other product states need direct surface evidence before specification.

| Category | Evidence status |
|----------|-----------------|
| Default category tab | Inactive and selected values captured |
| Hover | July 2026: inactive category tab `#b5b5b5` 18px/400 → `#5f0080` 18px/500; header navigation links `#464c52` → `#5f0080`, with the 1px bottom border turning from transparent to `#5f0080`. January 2027: the chosen chip of a ranking on the home page gets a layer of 6% black, given under Main button and field |
| Pressed | July 2026: the same values as hover, for both controls. January 2027: the chip gets a layer of 10% black |
| Error | Captured for a form input; retained computed values matched the default sample |
| Empty | Not observed in the captured routes |
| Loading | Not observed in the captured routes |
| Success | Not observed in the captured routes |
| Skeleton | Not observed in the captured routes |
| Disabled | Not observed in the captured routes |
| Focus | July 2026: no focus frame. January 2027: the chosen chip of a ranking on the home page draws a purple ring, given under Main button and field |

## Do's and Don'ts

### Do

- Use `#5f0080` for the bar at the top of the phone page and, on a desktop, for the chosen shop and the edge of the search field. On a phone the chosen shop, the chosen tab and the button of a product page are another purple, `action`.
- Use Pretendard where this reference needs the captured product-surface UI family.
- Keep the observed new-products article wrapper flat unless another surface supplies a measured treatment.
- Preserve the selector and state boundaries for category-tab and header-navigation hover/pressed and form-input error evidence.

### Don't

- Don't restore legacy purple ramps or cream fills. The purple button, the sale colour and the labels described here are the ones read on the shop's own pages.
- Don't turn declared-only Noto Sans KR or system fallbacks into Kurly’s UI-family token.
- Don't use corporate/newsroom brand narrative as an authority for commerce component geometry or color values.
- Don't invent a cart, a checkout, a dialog or further form states: none was read.

## Voice & Tone

Kurly’s first-party introduction frames the service around careful selection, delivery quality, price, customer care, and sustainable distribution. The official company profile names `Something Better`, tenacity, integrity, diversity, and sustainability as its values. This supports a practical, discriminating, and responsible voice in company material; it does not establish unobserved storefront microcopy rules.

| Context | First-party-supported direction |
|---------|-------------------------------|
| Product selection | Explain the standard or quality rationale clearly. |
| Delivery | State timing and product-condition information plainly. |
| Producer/partner story | Credit the producer and describe the relevant value chain. |
| Sustainability | Describe the specific practice or impact rather than generic “eco” claims. |

**Official language samples.**

- `Something Better` — company value label. <!-- source: newsroom.kurlycorp.com company profile -->
- `나와 내 가족이 사고 싶은 상품을 판매합니다.` — official service principle. <!-- source: kurly.com/introduce -->
- `더 나은 삶을 위한 유통 혁신` — company-profile framing. <!-- source: newsroom.kurlycorp.com company profile -->

## Agent Prompt Guide

- "Create the Kurly switch between two shops beside the logo: two words in `shop-name`, the chosen one `primary`, the other `faint`, with a thin line between them, as listed under Logo and search, desktop."
- "Create the Kurly button that adds a product to the cart: white, as wide as the photograph above it, 1px `#dfe4eb` edge, a small outlined cart and one word, as listed under Add to cart, desktop."
- "Create the menu of the Kurly top bar on a desktop: words in `field` and `foreground-strong`. In July 2026 a link turned `#5f0080` when pointed at or pressed, with a 1px line of that purple below."
- "Use a flat, transparent product-list article wrapper with `#333333` 14px/400 Pretendard; do not infer a card background, shadow, or product-image treatment."

## Governance

### Known Gaps

- **Contrast, `compact-list-control`.** Text `#b5b5b5` on `#f7f7f7` measures 1.91:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
