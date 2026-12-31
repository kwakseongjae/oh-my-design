---
name: 29CM
colors:
  primary: '#1f1f1f'
  foreground: '#1f1f1f'
  canvas: '#ffffff'
  muted: '#6a6a6a'
  ink-secondary: '#303033'
  ink-tertiary: '#8a8a8a'
  accent: '#ff4800'
  border: '#dddddd'
  focus-outline: '#375fff'
  surface: '#f7f7f7'
  control-fill: '#f0f0f0'
  black: '#000000'
  story-line: '#d4d4d4'
typography:
  nav-display:
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    fontFamily: 29CM Editorial, Hahmlet, sans-serif
    use: Main menu at the top of the page, desktop
  editorial-title:
    fontSize: 23px
    fontWeight: 600
    lineHeight: 29.9px
    fontFamily: 29CM Editorial, sans-serif
    use: 29Magazine story title
  product-brand:
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14.96px
    fontFamily: 29CM Editorial, Hahmlet, sans-serif
    use: Product-card brand
  product-name:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16.32px
    fontFamily: 29CM Editorial, Reddit Sans, Asta Sans, sans-serif
    use: Product-card item name
  product-price:
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18.2px
    fontFamily: 29CM Editorial, Hahmlet, sans-serif
    use: Price and discount
  caption:
    fontSize: 10px
    fontWeight: 500
    lineHeight: 12px
    fontFamily: 29CM Editorial, Reddit Sans, Asta Sans, sans-serif
    use: Shipping and product flags
  nav-scrolled:
    fontSize: 24px
    fontWeight: 700
    lineHeight: 29px
    fontFamily: 29CM Editorial, Hahmlet, sans-serif
    use: Main menu once the page is scrolled
  nav-category:
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22.4px
    fontFamily: 29CM Editorial, sans-serif
    use: Category menu
  section-title:
    fontSize: 22px
    fontWeight: 700
    lineHeight: 29.92px
    fontFamily: 29CM Editorial, Hahmlet, sans-serif
    use: Home story title
  section-lead:
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22.5px
    fontFamily: 29CM Editorial, Reddit Sans, Asta Sans, sans-serif
    use: Line under a home story title
  editorial-excerpt:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 23.8px
    fontFamily: 29CM Editorial, Reddit Sans, Asta Sans, sans-serif
    use: 29Magazine story line
  page-title:
    fontSize: 28px
    fontWeight: 700
    lineHeight: 38.08px
    fontFamily: 29CM Editorial, Hahmlet, sans-serif
    use: BEST page title
  list-brand:
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16.32px
    fontFamily: 29CM Editorial, Hahmlet, sans-serif
    use: Brand in the BEST ranking
  list-name:
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18.2px
    fontFamily: 29CM Editorial, Reddit Sans, Asta Sans, sans-serif
    use: Item name in the BEST ranking
  list-filter:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 19.6px
    fontFamily: 29CM Editorial, Reddit Sans, Asta Sans, sans-serif
    use: Category filter on BEST; the chosen one is 700
  product-title:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 27.2px
    fontFamily: 29CM Editorial, Hahmlet, sans-serif
    use: Section title on a product page
  product-table:
    fontSize: 14px
    fontWeight: 600
    lineHeight: 19.6px
    fontFamily: 29CM Editorial, sans-serif
    use: Table head on a product page
  phone-month:
    fontSize: 22px
    fontWeight: 600
    lineHeight: 33px
    fontFamily: 29CM Editorial, sans-serif
    use: month over the list of stories, on a phone
  phone-list-title:
    fontSize: 20px
    fontWeight: 600
    lineHeight: 30px
    fontFamily: 29CM Editorial, sans-serif
    use: heading over the newest stories, on a phone
  nav-light:
    fontSize: 16px
    fontWeight: 200
    lineHeight: 22.4px
    fontFamily: 29CM Editorial, sans-serif
    use: two lighter entries at the end of the categories
  action:
    fontSize: 14px
    fontWeight: 700
    lineHeight: 19.6px
    fontFamily: 29CM Editorial, Hahmlet, sans-serif
    use: button with an edge
  phone-category:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 19.6px
    fontFamily: 29CM Editorial, Reddit Sans, Asta Sans, sans-serif
    use: categories above the ranking, on a phone
  phone-price-heavy:
    fontSize: 13px
    fontWeight: 800
    lineHeight: 18.2px
    fontFamily: 29CM Editorial, sans-serif
    use: discount and price of goods suggested on the product page
  count:
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16.32px
    fontFamily: 29CM Editorial, Reddit Sans, Asta Sans, sans-serif
    use: likes beside a product row, rank on a photo
  meta:
    fontSize: 11px
    fontWeight: 400
    lineHeight: 14.96px
    fontFamily: 29CM Editorial, Reddit Sans, Asta Sans, sans-serif
    use: likes and reviews in the ranking
rounded:
  sm: 2px
  md: 4px
  chip: 10px
  full: 9999px
spacing:
  xs: 2
  sm: 4
  md: 8
  base: 16
  lg: 24
  xl: 28
components:
  ghost-outline:
    type: button
    backgroundColor: '#ffffff'
    textColor: '#1f1f1f'
    border: '1px solid #dddddd'
    rounded: 4px
    padding: 16px 16px 16px 20px
    height: 52px
    typography: 14px / 700
    hover: no visible change (measured 2026-12-29)
    pressed: 'bg #f0f0f0'
    focus: 'outline 1px #375fff, offset 2px (authored, not the browser ring) — measured 2026-12-29'
    use: Editorial more and brand-home action
  carousel-control:
    type: button
    backgroundColor: rgba(0,0,0,0.38)
    textColor: '#ffffff'
    rounded: 9999px
    padding: 14px
    height: 52px
    typography: 16px / 400
    hover: bg rgba(0,0,0,0.9)
    pressed: 'bg #27272a'
    use: Product-image previous/next control
  product-grid-item:
    type: listItem
    backgroundColor: transparent
    rounded: 4px
    use: BEST product result with image, brand, name, discount, price, and shipping caption
  editorial-story-item:
    type: listItem
    backgroundColor: transparent
    rounded: 0px
    use: 29Magazine and Showcase story/list entry
  quantity-input:
    type: input
    backgroundColor: '#ffffff'
    textColor: '#000000'
    border: '1px solid #dddddd'
    rounded: 0px
    height: 36px
    typography: 16px / 500
    hover: no visible change (measured 2026-09-29)
    pressed: no authored change; the press focuses the field, so the browser default ring (not brand) appears — measured 2026-09-29
    focus: 'browser default ring (not brand); the border stays #dddddd — measured 2026-09-29'
    use: Product-detail quantity field
  nav-display-link:
    type: tab
    backgroundColor: transparent
    textColor: '#1f1f1f'
    height: 48px
    typography: 40px / 700 / 29CM Editorial
    hover: '::before (parent) bar #000000, height 0→6px under the link; text colour unchanged'
    pressed: same bar as hover
    focus: browser default ring (not brand) — measured 2026-09-29; the bar is not drawn on focus
    use: Desktop editorial navigation (BEST, Showcase, 29Magazine …)
  period-chip:
    type: button
    backgroundColor: '#f0f0f0'
    textColor: '#6a6a6a'
    rounded: 10px
    padding: 0px 10px
    height: 32px
    typography: 13px / 400 / 29CM Editorial (label span)
    selected: 'bg #1f1f1f, fg #ffffff, weight 500 (the chip of the period in the URL: 실시간 for period=HOURLY)'
    hover: no visible change (measured 2026-12-29)
    pressed: 'fg #8a8a8a (label)'
    focus: 'outline 1px #375fff, offset 1px (authored) — measured 2026-12-29'
    use: BEST ranking period chips (실시간, 일간, 주간, 월간)
  product-image-link:
    type: card
    backgroundColor: transparent
    size: 251px x 251px
    hover: no visible change (measured 2026-09-29)
    pressed: no visible change (measured 2026-09-29)
    focus: browser default ring (not brand) — measured 2026-09-29
    use: Image link of a BEST product item, inside product-grid-item (the rank badge is its label)
  buy-cta:
    type: button
    backgroundColor: '#1f1f1f'
    textColor: '#ffffff'
    rounded: 4px
    padding: 12px 18px
    height: 44px
    typography: 14px / 700
    states: at rest; it was not pressed
    use: Product-detail '바로 구매하기'
  quantity-stepper:
    type: button
    backgroundColor: '#ffffff'
    border: '1px solid #dddddd (no inner edge)'
    rounded: 4px 0px 0px 4px (minus); 0px 4px 4px 0px (plus)
    size: 36px x 36px
    states: default captured 2026-07-11; no state sample
    use: Quantity minus and plus buttons ('감소', '증가') either side of quantity-input
  option-thumbnail:
    type: button
    backgroundColor: transparent
    border: '1px solid #dddddd'
    rounded: 2px
    size: 74px x 74px
    selected: 'border 1px #000000'
    states: the chosen one has a black edge
    use: Product option thumbnail (colour option), an a role=button
  editorial-tag:
    type: button
    backgroundColor: transparent
    border: '1px solid #d4d4d4'
    rounded: 2px
    padding: 0px 9px
    height: 25px
    states: default captured 2026-07-11 (24 on 29Magazine); no state sample
    use: 29Magazine story tag chip
fonts:
  roles:
    sans: 29CM Editorial
  faces:
    29CM Editorial:
      scripts:
        - hangul
        - latin
      evidence:
        - official-product-use
        - live-surface-use
        - official-distributed-asset
      surface: every text of the home page, the BEST ranking, a 29Magazine list and one product page (2026-12-29)
      platforms:
        - web
      source: https://www.29cm.co.kr/content/29-editorial/about
      licence: https://www.29cm.co.kr/content/29-editorial/about
      distribution: none-asserted
      note: 'Free for non-commercial use only: any commercial use needs written permission from Musinsa, and the file may not be changed.'
      substitutes:
        latin:
          family: Reddit Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          forWeights: 300–500
          why: For Latin up to 500, measured at 400 and 500, with almost the same width and darkness. It has no Hangul, so pair it with a Korean face.
        hangul:
          family: Asta Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          forWeights: 300–500
          why: For weights up to 500, measured at 400 and 500. The width is almost the same. It is lighter, and it never turns into a serif.
      alternatives:
        hangul:
          - family: Wanted Sans Variable
            provider: other
            label: substitute — not the brand face
            licence: OFL-1.1
            forWeights: 300–500
            why: For weights up to 500, measured at 400 and 500. Its round Latin has the feel of the 29CM logo.
          - family: Hahmlet
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            forWeights: 700–800
            setAt:
              '800': 700
            why: For headlines at 700 and 800. Its 700 was compared with 800 of the 29CM face. It is close to what that face becomes when heavy, and wider.
---

# Design System Inspiration of 29CM

## Overview

### Visual Theme & Atmosphere

Large near-black words and full photos of clothes on white, with the facts of each product in very small type and one orange for discounts.

The desktop home page opens with three or four words as large as a headline, which are the menu, and a row of small capitals below them. Posters follow edge to edge in columns of different widths, parted by thin lines of white and grey. Stories come next: one wide photo, a bold line, and three goods beneath it as rows with a thumbnail, a brand, a name and a price. On a phone the ranking packs three goods into a row, each with its number on a black square, while the magazine gives a whole width to one photo and one large title. The page ends on black with small white links.

- The menu is the headline: the parts of the shop are written in the largest type of the home page, above everything else.
- Goods and stories are set at opposite scales. A product has five lines of tiny type under its photo; a story has one large title and one line.
- Discount and price stand in one line at one size. The percentage is orange and the price near-black, and the price has no currency sign in the lists read.
- Facts such as a coupon or free delivery are small grey labels with barely rounded corners, in a row at the foot of a product.
- Titles in the brand's own face turn serif as they get heavier, so the bold lines of a story look like print while the small facts stay plain.

This is our reading of the screens, not the company's own words.

The look, the colours by role and the parts in this file were read on 31 December 2026 on 29cm.co.kr, signed out: the home page on a desktop; the ranking, one product and the magazine on a phone. An offer to join lay over the lower half of the product page and an offer of the app over the foot of the ranking; both were left as they were and are not described, and the bar to buy behind them is left out. The bag, the order and the app were not opened.

### Primary tasks

- Read an editorial story that builds context around a product
- Scan ranked products by brand, discount, price, and shipping
- Look through a product's photos on its detail page
- Compare product details before deciding what to buy

### Brand Narrative

29CM presents itself on its current official storefront as “감도 깊은 취향 셀렉트샵.” The five inspected surfaces support an observable editorial-commerce positioning through magazine stories, showcases, catalog ranking, and product purchase flows.

The current first-party surfaces describe the product posture but do not establish a name origin, founding mythology, mission, ownership narrative, or unpublished brand-book structure. Those topics remain omitted until a current official source is available. This preserves the useful observable story—editorial discovery leading into purchase—without converting third-party history or plausible interpretation into brand fact.

Across those surfaces, curation is expressed structurally rather than through a large set of brand effects. Magazine and Showcase create context around objects; BEST compresses comparison into a ranked grid; product detail translates that interest into price, option, delivery, and purchase information. The same black-and-white restraint lets imagery and selection do the expressive work. This is the supported narrative boundary: 29CM behaves like an editor inside a store, while claims about internal brand doctrine remain absent until first-party publication.

### Principles

Official published design or brand principles were not located in this verification pass. The following are clearly labeled implementation inferences from the captured UI, not 29CM-authored principles:

1. **Separate editorial and commerce density.** Large navigation and story titles coexist with compact product metadata.
2. **Use color sparingly.** Near-black and white structure the surface; `#ff4800` identifies current sale information.
3. **Let component geometry follow function.** Story items are square-edged, product items use small corners, and gallery controls are fully round.
4. **Require observed usage before promoting a resource.** 29CM Editorial is canonical because it loads and draws the text; Pretendard Variable, still declared, no longer does.

### Personas

No current first-party persona definitions were verified. Observable task contexts include browsing a curated story, scanning ranked products, comparing product details, and moving from editorial discovery into purchase. Do not treat fictional demographic profiles as brand facts. If persona work is needed, create a separately labeled research artifact with recruitment data, tasks, and behavioral evidence; keep it outside this canonical reference until 29CM publishes or confirms it.

## Colors

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of the pages
- `surface` (`#f7f7f7`): ground behind product photos, search field of the magazine
- `control-fill` (`#f0f0f0`): small buttons at rest on the product page
- `rgba(0, 0, 0, 0.06)`: small labels for coupon and delivery
- `black` (`#000000`): footer, square with the rank; letters of story titles

**Text**
- `foreground` (`#1f1f1f`): menu, names, prices
- `ink-secondary` (`#303033`): line under a story title in the magazine
- `muted` (`#6a6a6a`): filters, names of the tab bar, running text of the product page
- `ink-tertiary` (`#8a8a8a`): likes and reviews, categories that are not chosen
- `rgba(255, 255, 255, 0.5)`: legal text of the footer

**Lines**
- `border` (`#dddddd`): line above a product row, edge of the buttons
- `story-line` (`#d4d4d4`): line above a story and edge of its label in the magazine
- `rgba(0, 0, 0, 0.2)`: edge of the field to choose an option
- `rgba(255, 255, 255, 0.19)`: line and round signs of the footer

**Accents**
- `accent` (`#ff4800`): discount in percent; on a phone also the small button that leads to the app

### Core
Read again on 2026-12-29. Since the reading of July the greys have moved; the accent, the border and the focus color have not.

- **Primary / foreground** — `#1f1f1f`: navigation, product names and prices, the filled button and the selected chip. It was `#000000` in the July reading. Pure black is still used for category links and section titles.
- **Canvas** — `#ffffff`: page and control surfaces.
- **Muted** — `#6a6a6a`: filters, chip labels and secondary copy (was `#5d5d5d`).
- **Secondary ink** — `#303033`: magazine and product-detail copy.
- **Tertiary ink** — `#8a8a8a`: review counts and icons on product cards (the third grey was `#474747`, darker).
- **Surface** — `#f7f7f7`: ground behind product images.
- **Control fill** — `#f0f0f0`: chips at rest and the outline button when pressed.
- **Border** — `#dddddd`: live outline-button and quantity-control border.
- **Accent** — `#ff4800`: discount percentage in the lists and on the product page; on a phone it also fills the small button at the top that leads to the app.
- **Focus outline** — `#375fff`: authored 1px keyboard-focus outline on the ghost outline action (offset 2px) and the BEST period chips (offset 1px), measured 2026-09-29. Nav links, product image links and the quantity input show the browser's default ring instead, so this is not a site-wide focus rule.

The accent is rendered as text on a transparent background with 0px radius; it should not be reconstructed as the old `#ff0066` or `#ff003c` sale pill. Low-frequency page-specific values such as `#f4f4f4` were captured but remain evidence rather than canonical tokens because they were not sufficiently recurrent.

## Typography

### The face: 29CM Editorial

On 2026-07-11 the pages read here were set in Pretendard Variable. On 2026-12-29 every letter on the home page, the BEST ranking, a 29Magazine list and one product page was drawn in a typeface of 29CM's own, **29CM Editorial**, Hangul and Latin alike; Pretendard Variable was still declared and drew nothing. A press article ([ETNews](https://www.etnews.com/20261007000099)) dates the announcement to 2026-10-07 and the first use to 2026-10-09. When each page changed, and whether all have, is not established.

The face changes its nature with its weight. **At 300 it is a plain sans serif; the strokes gain slanted ends as it grows heavier; at 800 it is a serif.** Latin and digits stay round at every weight, after the 29CM logo. So weight is a choice of voice here. It comes in Light 300, Regular 400, Medium 500, SemiBold 600, Bold 700 and ExtraBold 800; names and lists are set at 400, prices, brands and the menu at 700.

**Licence, before you install it.** The file can be downloaded from 29cm.co.kr/content/29-editorial/about, for non-commercial use only: personal documents, school and non-profit work, a blog that earns nothing. Advertising, goods for sale, logos, apps, paid services and content that earns money all need written permission from Musinsa first. The file may not be changed or converted and passed on. A shop or a product made with this reference therefore needs a substitute.

### Measured steps

Read on 2026-12-29 at 1440px, all in 29CM Editorial.

| Role | Size | Weight | Line height | Surface |
|---|---:|---:|---:|---|
| Main menu, top of the page | 40px | 700 | 48px | all |
| Main menu, page scrolled | 24px | 700 | 29px | all |
| BEST page title | 28px | 700 | 38.08px | BEST |
| Magazine story title | 23px | 600 | 29.9px | 29Magazine |
| Home story title | 22px | 700 | 29.92px | Home |
| Product page section | 20px | 700 | 27.2px | product |
| Category menu | 16px | 600 | 22.4px | all |
| Line under a story title | 15px | 400 | 22.5px | Home |
| Magazine story line | 14px | 400 | 23.8px | 29Magazine |
| Category filter | 14px | 400, chosen 700 | 19.6px | BEST |
| Table head | 14px | 600 | 19.6px | product |
| Price and discount | 13px | 700 | 18.2px | cards, BEST |
| Item name in the ranking | 13px | 400 | 18.2px | BEST |
| Item name on a card | 12px | 400 | 16.32px | Home |
| Brand in the ranking | 12px | 700 | 16.32px | BEST |
| Brand on a card | 11px | 700 | 14.96px | Home |
| Shipping and product flag | 10px | 500 | 12px | all |

Before the new face, on 2026-07-11, running text was read at 16px / 400 with a line height of 1.5. It was not seen on the four pages of December, so it is not among the current sizes. Use the large-to-small contrast on purpose: menu and stories open the page, the commerce data stays small and dense.

| Evidence class | 29CM status |
|---|---|
| **Official product-use** | 29CM Editorial, by the company's own page and announcement |
| **Live surface-use** | 29CM Editorial on every text of the four pages read 2026-12-29 |
| **Official distributed asset** | 29CM Editorial, for non-commercial use only |
| **Declared-only** | Pretendard Variable, `campton` and `swiper-icons` |
| **Unresolved** | The app, which the announcement says uses the new face as well; who drew it |

### Brand face, substitute, safe default

- **Brand face:** 29CM Editorial. Free to download, not free for business: see the licence above.
- **Substitute, not the brand face, for weights up to 500 (measured at 400 and 500):** Asta Sans for Hangul, the same width and 3% lower, and Reddit Sans for Latin, the same width and nearly as dark. Asta Sans sets 16% lighter. Wanted Sans Variable is the other choice: 1.4% wider and as light, with a round Latin of its own.
- **Substitute, not the brand face, for 700 and 800 (its 700 was measured against 29CM's 800):** Hahmlet, a sturdy low-contrast Hangul serif, 4% lighter and 9% wider. For 600 nothing was measured. No free face found changes from sans to serif as this one does, so the shift has to be made by hand: a sans for the data, Hahmlet for the headline.
- **Safe default (not the brand face):** none listed.

## Layout

The observed surfaces alternate between wide editorial storytelling and dense commerce lists. Home and magazine reserve large blocks for imagery and navigation; BEST compresses repeated product metadata; product detail separates gallery controls from the purchase panel. Preserve those surface-specific densities instead of forcing one universal card grid.

The canonical spacing samples are 2px, 4px, 8px, 16px, 24px, and 28px. They are measured reusable values, not a claim that every page follows a strict mathematical scale. Product and story lists should use their native list-item structure so a renderer can preserve image, label, title, price, and flag relationships.

The captured radius vocabulary is 2px, 4px, 10px, and 9999px, plus square 0px surfaces. Fully round geometry is valid for image-carousel controls; the earlier rule that prohibited radii above 8px was incorrect.

### Columns and margins

- www.29cm.co.kr, 1440 wide: pictures covered 46% of the first 12000px, all that was read of a page 12659px tall
- www.29cm.co.kr/best-products, 390 wide: pictures covered 0% of the page when it was read
- www.29cm.co.kr/products/3970725, 390 wide: content 350px; 20px from the edge; 16px between blocks
- www.29cm.co.kr/29magazine, 390 wide: content 350px; 20px from the edge; 20px between blocks; pictures covered 23% of the page when it was read

### Pictures

- Photo, in Story with goods, desktop; Photo of a product, phone: One model on a plain, pale ground, standing or half length, in soft daylight.
- Photo, in Product in the ranking, phone: Square, corners barely rounded; either a model or the goods alone on pale grey.
- Photo, in Newest story, phone; Story in the list, phone: Scenes with a mood of their own, cropped close, with square corners.

### Responsive Behavior

On a phone the large menu gives way to the wordmark, a bag and a magnifier; the magazine adds a search field between them. The ranking keeps three goods in a row, the magazine puts one story under the other, and a bar with five icons stays at the foot. The parts read on a phone say so in their title.

- Preserve image aspect ratio and metadata order when adapting product and story list items.
- Keep the full 52px carousel control target when space permits.
- Retain semantic list and button structure at every viewport.
- Widths between a phone and a desktop were not read, so no breakpoint is given.

## Elevation & Depth

| Treatment | Captured use |
|---|---|
| Flat, no shadow | Page, editorial story items, and product list items |
| `1px solid #dddddd` | Ghost outline action and quantity input |
| `rgba(0,0,0,0.5)` overlay | Product-gallery carousel control |
| Full-round geometry | 52px carousel controls |

The canonical shadow token is `none`. This does not imply that every transient or uninspected surface lacks elevation; it means no reusable box-shadow could be promoted from the five captured public routes.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.flat`: `none`

## Motion & Easing

No canonical motion duration or easing curve was published or extracted in this verification pass.

The evidence set records static default and pseudo-state snapshots only. Do not infer 150ms/250ms durations, cubic-bezier curves, image scaling, scroll reveals, stagger timing, toast dismissal, or reduced-motion substitutions from the visual captures. A future motion pass should record computed transition properties, animation names, durations, easing, and reduced-motion behavior per component.

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Menu, desktop

The parts of the shop in the largest type of the page, a heavy magnifier at the right, and one row of small capitals for the categories. The last two entries are light and lean.

- part: 1344px × 102px · pad 0px 0px 4.8px · gap 27px
  - row: full · gap 20px · pushed apart
    - 4 × text (part of the shop): nav-display · foreground
    - icon (search, bold): 37px × 37px · black · top
  - row: gap 20px
    - 14 × text "BEST | WOMEN | MEN | INTERIOR | KITCHEN | ELECTRONICS | DIGITAL | BEAUTY | FOOD | LEISURE | KIDS | TICKET | CULTURE | EARTH": nav-category · foreground
    - rule: 2px × 22px · #e4e4e4
    - text "Event": nav-light · foreground
    - text "Lookbook": nav-light · foreground

### Story with goods, desktop

One wide photo, a bold title and a line, then three goods as rows with a thin line above each. A dark label may lie on a thumbnail, a grey heart with the likes stands at the right. 2 stand beside each other.

- part: 403px × 651.5px · pad 32px 24px · gap 10px
  - picture (photo: coat on a model, wide, by the company): full × 236.7px · corner 2px
  - text (story title): section-title · black
  - text (line about the story): section-lead · black
  - box: full × 81.5px · pad 11.2px 12.9px 0.3px 0px · gap 10px · row · line 1px solid border | 0 | 0 | 0 · 12.8px after the one before
    - picture (photo: clothes on a model, square, by the company): 70px × 70px · corner 4px · pad 54px 27.4px 0px 0px · row
      - box: 42.6px × 16px · content in the middle · row · fill foreground · corner 2px
        - text (event): caption · canvas
    - column: plain
      - text (brand): product-brand · foreground
      - text (product name): product-name · foreground
      - text (discount and price): product-price · foreground · first words accent
      - row: gap 3px · 3.1px after the one before
        - box: 25.3px × 16px · content in the middle · row · fill rgba(0, 0, 0, 0.06) · corner 2px
          - text "쿠폰": caption · foreground
        - box: 70.6px × 16px · content in the middle · row · fill rgba(0, 0, 0, 0.06) · corner 2px
          - text "조건부 무료배송": caption · foreground
        - box: 25.3px × 16px · content in the middle · row · fill rgba(0, 0, 0, 0.06) · corner 2px
          - text "단독": caption · foreground
    - column: gap 2px · 12.9px after the one before
      - icon (heart, light): 20px × 18px · ink-tertiary · centre
      - text (likes): count · ink-tertiary · centre
  - box: full × 81.5px · pad 11.3px 12.6px 0.2px 0px · gap 10px · row · line 1px solid border | 0 | 0 | 0
    - picture (photo: coat on a model, square, by the company): 70px × 70px · corner 4px · pad 54px 27.4px 0px 0px · row
      - box: 42.6px × 16px · content in the middle · row · fill foreground · corner 2px
        - text (event): caption · canvas
    - column: plain
      - text (brand): product-brand · foreground
      - text (product name): product-name · foreground
      - text (price alone): product-price · foreground
      - box: 70.6px × 16px · content in the middle · row · fill rgba(0, 0, 0, 0.06) · corner 2px · 3.1px after the one before
        - text "조건부 무료배송": caption · foreground
    - column: gap 2px · 25.3px after the one before
      - icon (heart, light): 20px × 18px · ink-tertiary · centre
      - text (likes): count · ink-tertiary · centre
  - box: full × 81.5px · pad 11.3px 12.9px 0.2px 0px · gap 10px · row · line 1px solid border | 0 | 0 | 0
    - picture (photo: clothes on a model, square, by the company): 70px × 70px · corner 4px
    - column: plain
      - text (brand): product-brand · foreground
      - text (product name): product-name · foreground
      - text (discount and price): product-price · foreground · first words accent
      - box: 70.6px × 16px · content in the middle · row · fill rgba(0, 0, 0, 0.06) · corner 2px · 3.1px after the one before
        - text "조건부 무료배송": caption · foreground
    - column: gap 2px · 12.9px after the one before
      - icon (heart, light): 20px × 18px · ink-tertiary · centre
      - text (likes): count · ink-tertiary · centre

### Product in the ranking, phone

One of three beside each other. The rank stands on a black square in the corner of the photo, a white heart in the other. Brand, name, discount and price, likes and stars, then small grey labels. 3 stand beside each other, 4px apart.

- part: 124.7px × 273.5px · pad 0px 0px 15px · gap 9px
  - picture (photo: clothes in a row, square, by the company): full × 124.7px · corner 4px · pad 0px 74.1px 8px 0px · pushed apart
    - box: 24px × 24px · content in the middle · row · fill black · corner 4px
      - text (rank): count · canvas
    - box: 42.6px × 16px · content in the middle · row · fill foreground · corner 2px · right
      - text (event): caption · canvas
    - icon (heart, bold): 19px × 19px · canvas · laid over at top 10px right 8.5px
  - row: gap 8px · set in 8px
    - text (brand): list-brand · foreground
    - icon (chevron-right, light): 5px × 9px · #575757
  - text (name on two lines): list-name · foreground · 2 lines · set in 8px 4px · 2.5px after the one before
  - text (discount and price): product-price · foreground · first words accent · set in 8px · 4px after the one before
  - row: gap 3px · set in 8.5px · 5.6px after the one before
    - icon (heart, fill): 10px × 9px · ink-tertiary
    - text (likes): meta · ink-tertiary
    - icon (star, fill): 9px × 9.5px · ink-tertiary
    - text (stars and reviews): meta · ink-tertiary
  - row: gap 2px · set in 8px · 10.4px after the one before
    - box: 25.3px × 16px · content in the middle · row · fill rgba(0, 0, 0, 0.06) · corner 2px
      - text "쿠폰": caption · foreground
    - box: 70.6px × 16px · content in the middle · row · fill rgba(0, 0, 0, 0.06) · corner 2px
      - text "조건부 무료배송": caption · foreground

### Top bar with a search field, phone

The wordmark, a pale grey round field with a magnifier at its right end, and a filled bag. The ranking has the same bar without the field.

- part: 358px × 32px · pad 0px 3px 0px 0px · gap 14px · row
  - logo (wordmark): 57px × 14.5px
  - box: 249px × 32px · pad 0px 10.5px 0px 219.5px · row · fill surface · corner round
    - icon (search, regular): 19px × 19px · foreground
  - icon (handbag, fill): 18px × 20px · #19191a · 17px after the one before

### Tab bar, phone

Stays at the foot of the screen on translucent white. Five thin grey icons with tiny names below them.

- part: 390px × 51.5px · pad 8.5px 19.6px 6.3px 29px · gap 52px · row · fill rgba(255, 255, 255, 0.75)
  - column: gap 3px
    - icon (house, light): 20px × 20px · muted
    - text "홈": 9px/500 line 13.5px · muted · centre
  - column: gap 3px
    - icon (layout-grid, light): 20px × 20px · muted · centre
    - text "카테고리": 9px/500 line 13.5px · muted · centre
  - column: gap 4px
    - icon (search, light): 19px × 19px · muted
    - text "검색": 9px/500 line 13.5px · muted · centre
  - column: gap 4px · 56.8px after the one before
    - icon (heart, light): 20px × 18px · muted · set in 1.7px
    - text "좋아요": 9px/500 line 13.5px · muted · centre
  - column: gap 3px · 46.8px after the one before
    - icon (circle-user-round, light): 20px × 20px · muted · centre
    - text "마이페이지": 9px/500 line 13.5px · muted · centre

### Newest story, phone

Photo without round corners, a large title, one line, and a thin-edged label with the series beside the date. 24px to the one below.

- part: 350px × 320.8px · gap 14px
  - picture (photo: shoes in the snow, wide, by the company): full × 208.1px
  - text (title on one line): editorial-title · black
  - text (line under the title): editorial-excerpt · ink-secondary · 4.6px after the one before
  - row: gap 13px · 15.9px after the one before
    - box: 83.2px × 25px · content in the middle · row · line 1px solid story-line · corner 2px
      - text (series): 11px/400 · black
    - text (date of the story): meta line 11px · black

### Story in the list, phone

An older story: a thin line above, the large title on two lines at the left, a small square photo at the right. 20px to the one below.

- part: 350px × 149.6px · pad 20.6px 0px 0px · gap 22px · row · line 1px solid story-line | 0 | 0 | 0
  - column: gap 5px
    - text (title on two lines): editorial-title · black · 2 lines
    - text (line under the title): editorial-excerpt · ink-secondary
    - row: gap 13px · 15.9px after the one before
      - box: 111.7px × 25px · content in the middle · row · line 1px solid story-line · corner 2px
        - text (series): 11px/400 · black
      - text (date of the story): meta line 11px · black
  - picture (photo: shoes on a table, square, by the company): 105px × 105px · top

### Photo of a product, phone

The photo fills the width as a square. A white button at the lower left leads to similar goods and has two thumbnails behind it; the count of photos stands on a grey label at the right.

- part: 390px × 390px
  - picture (photo: clothes on a model, square, by the company): full × 390px · pad 342px 16px 16px 26px · pushed apart · row
    - box: 32px × 32px · pad 1px · line 1px solid rgba(255, 255, 255, 0.38) · corner 4px · shadow rgba(0, 0, 0, 0.08) -2px 0px 6px 0px
      - picture (photo: clothes on a model, square, by the company): full × 30px
      - picture (photo: clothes on a model, square, by the company): 30px × 30px · laid under in the middle
    - box: 35.2px × 28px · content in the middle · row · fill rgba(158, 158, 158, 0.5) · corner 4px
      - text (place in the row): count · canvas
    - box: 32px × 32px · pad 1px · line 1px solid rgba(255, 255, 255, 0.38) · corner 4px · shadow rgba(0, 0, 0, 0.08) -2px 0px 6px 0px · laid under at bottom 16px left 16px
      - picture (photo: clothes on a model, square, by the company): full × 30px
    - box: 92.3px × 32px · content in the middle · gap 5px · row · fill canvas · line 1px solid rgba(255, 255, 255, 0.38) · corner 4px · shadow rgba(0, 0, 0, 0.08) -2px 0px 6px 0px · laid over at bottom 16px left 36px
      - text "비슷한 상품": count · muted
      - icon (chevron-right, light): 5px × 9px · #8f8f8f

### Field to choose an option, phone

A white field with a thin edge over the full width: thumbnail, the option, a chevron at the right.

- part: 350px × 56px · pad 0px 16px 0px 11px · gap 12px · pushed apart after 2 · row · fill canvas · line 1px solid rgba(0, 0, 0, 0.2) · corner 4px
  - picture (photo: clothes on a model, square, by the company): 40px × 40px · corner 4px
  - text (option): phone-category · foreground
  - icon (chevron-down, light): 14.5px × 8.5px · black

### Ghost Outline
- Type: button
- Background: `#ffffff`
- Text: `#1f1f1f`
- Border: `1px solid #dddddd`
- Radius: 4px
- Padding: 16px 16px 16px 20px
- Height: 52px
- Font: 14px at weight 700
- Hover: no visible change (measured 2026-12-29)
- Pressed: background `#f0f0f0`, text unchanged (measured 2026-12-29; on 2026-09-29 it was `#f4f4f4` with `#474747` text)
- Focus: authored outline 1px `#375fff`, offset 2px (measured 2026-12-29)
- Use: editorial more action and brand-home action

### Carousel Control
- Type: button
- Background: `rgba(0,0,0,0.38)`
- Text: `#ffffff`
- Border: none observed
- Radius: 9999px
- Padding: 14px
- Height: 52px
- Font: 16px at weight 400
- Hover: background darkens to `rgba(0,0,0,0.9)` (measured 2026-09-29 on the enabled next button)
- Pressed: background `#27272a` (measured 2026-09-29)
- Disabled: background `rgba(93,93,93,0.4)`, icon `rgba(255,255,255,0.5)`, cursor not-allowed
- Keyboard focus was not read: in the runs with a keyboard walk the gallery moved and the button was disabled when reached
- Use: product-image previous and next controls

### Product Grid Item
- Type: listItem
- Background: transparent
- Radius: 4px
- Content: image, brand, name, `#ff4800` discount text, price, and shipping caption
- Use: BEST result grid

### Editorial Story Item
- Type: listItem
- Background: transparent
- Radius: 0px
- Content: large editorial media with story metadata
- Use: 29Magazine and Showcase lists

### Quantity Input
- Type: input
- Background: `#ffffff`
- Text: `#000000`
- Border: `1px solid #dddddd`
- Radius: 0px
- Height: 36px
- Font: 16px at weight 500
- Hover: no visible change (measured 2026-09-29)
- Focus: the browser's default ring (not brand); the border stays `#dddddd`. A mouse press focuses the field and shows the same ring. No authored focus or pressed style (measured 2026-09-29)
- Use: product-detail quantity field

### Desktop Navigation Link
- Type: navigation link
- Text: `#1f1f1f`, 40px at weight 700, 48px link box, no fill
- Hover and pressed: the parent's `::before` draws a 6px `#000000` bar under the link; the text colour does not change. Read on 2026-09-29 in the scrolled header, where the same link renders 24px / 700 and the bar is 116px wide
- Focus: the browser's default ring (not brand), measured 2026-09-29; the bar is not drawn on focus
- Use: BEST, Showcase, 29Magazine and the other desktop navigation entries

### Period Chip
- Type: button
- Background: `#f0f0f0`; label `#6a6a6a`, 13px at weight 400
- Radius: 10px; 32px tall with 0 10px padding
- Selected: background `#1f1f1f`, text `#ffffff` at weight 500 — the chip of the period in the URL (실시간 for period=HOURLY)
- Hover: no visible change. Pressed: the label turns `#8a8a8a`. Focus: authored outline 1px `#375fff`, offset 1px (all measured 2026-12-29)
- Use: BEST ranking period chips (실시간, 일간, 주간, 월간)

### Product Image Link
- Type: card
- Transparent, 251px square image link inside a BEST product item; the rank badge is its label
- Hover and pressed: no visible change. Focus: the browser's default ring, not brand (all measured 2026-09-29)

### Buy CTA
- Type: button
- Background: `#1f1f1f`; Text: `#ffffff`; Radius: 4px; Padding: 12px 18px; Height: 44px; Font: 14px at weight 700
- States: default only. It is a purchase action and was never pressed
- Use: 바로 구매하기 on the product page, beside the 44px outline 장바구니 담기

### Quantity Stepper
- Type: button
- Background: `#ffffff`; 1px `#dddddd` border with no inner edge; 36px square; radius 4px on the outer corners only
- Use: the minus and plus buttons either side of the quantity input

### Option Thumbnail
- Type: button
- 74px square, transparent, 1px `#dddddd` border, 2px radius; the selected option's border is `#000000`
- Use: product option thumbnails

### Editorial Tag
- Type: button
- Transparent, 1px `#d4d4d4` border, 2px radius, 0 9px padding, 25px tall
- Use: tag chips on 29Magazine stories

The collector found 68 component variants across the five routes: 40 button variants, 27 list-item variants, and one input variant. No safe click expansion was executed because the candidate interactions could mutate navigation or commerce state; pseudo-state capture still recorded disabled, focus, hover, and pressed variants where available. Its only carousel state frames sit on `surface-5::[data-omd-capture="17"]`, the previous button while disabled (`rgba(93,93,93,0.4)`), so they are not used as values; the hover, pressed and focus values above come from the 2026-09-29 live probe, which reads real `:hover`, `:active` and keyboard `:focus-visible`.

### States

| State | Verified treatment |
|---|---|
| Default | Captured for buttons, list items, and the product quantity input |
| Hover | Measured 2026-09-29, the ghost outline and the period chip again on 2026-12-29: no visible change on the ghost outline, period chip, product image link and quantity input; the carousel control darkens to `rgba(0,0,0,0.9)`; desktop navigation draws a 6px black bar |
| Focus | Measured 2026-09-29: authored 1px `#375fff` outline on the ghost outline and period chips; the browser's default ring on navigation links, product image links and the quantity input; carousel focus not measured |
| Pressed | Ghost outline `#f0f0f0`, period chip label `#8a8a8a` (2026-12-29); carousel `#27272a`, no change on the product image link (2026-09-29) |
| Disabled | Captured on product-gallery controls: `rgba(93,93,93,0.4)` with a half-transparent white icon |
| Sale | `#ff4800` text, transparent background, 0px radius |
| Empty | Not captured — a dedicated public empty-state capture is required |
| Loading | Not captured — a dedicated loading-state capture is required |
| Error | Not captured — a dedicated public error-state capture is required |
| Success | Not captured — a dedicated public success-state capture is required |

Pseudo-state evidence records visual variants available without executing state-changing commerce interactions. It does not prove every control implements every state.

## Do's and Don'ts

### Do
- Set text in `29CM Editorial` where its non-commercial licence allows it, and in the labeled substitutes everywhere else.
- Keep `#1f1f1f` and `#ffffff` as structural colors and `#ff4800` for observed sale text.
- Reproduce the 40px/700 navigation, 23px/600 editorial title, and compact 10–13px product metadata as distinct roles.
- Use `#dddddd` for the verified outline and quantity borders.
- Preserve list-item semantics for product grids and editorial story collections.
- Allow full-round product-gallery controls where the live component uses them.
- Distinguish loaded fonts from declared-only font resources.

### Don't
- Don't restore `#ff0066` or `#ff003c` as the current discount accent.
- Don't render discount text as a filled pill; the captured treatment is transparent with 0px radius.
- Don't promote Campton or swiper-icons to a canonical text family without observed usage.
- Don't assert that 4px is the maximum radius.
- Don't invent mobile breakpoints, motion timings, semantic state colors, or focus treatments that were not captured.
- Don't combine editorial and product metadata into a single generic typography style.
- Don't replace `#dddddd` with the obsolete `#c4c4c4` outline claim.

## Voice & Tone

The current site title identifies 29CM as “감도 깊은 취향 셀렉트샵 29CM.” Public navigation mixes Korean utility language with English editorial labels such as BEST, Showcase, and 29Magazine. Product grids use concise brand, item, discount, price, and shipping strings; editorial surfaces allow longer story titles.

These observations establish interface examples, not a complete official writing standard. They support one practical boundary: navigation and commerce metadata stay concise, while editorial stories may use longer, curatorial language. A current official voice-and-tone guide was not located, so this reference does not invent forbidden phrases, sentence endings, push copy, or error-copy rules. Future claims in those areas require first-party guidance or a captured product state.

## Agent Prompt Guide

### Quick token reference
- Canvas: `#ffffff`
- Foreground and primary: `#1f1f1f`
- Muted: `#6a6a6a`
- Secondary and tertiary ink: `#303033`, `#8a8a8a`
- Surface and control fill: `#f7f7f7`, `#f0f0f0`
- Sale accent: `#ff4800`
- Border: `#dddddd`
- Font: `29CM Editorial` (non-commercial licence); substitutes Asta Sans and Reddit Sans
- Navigation: 40px / 700 / 48px
- Editorial title: 23px / 600 / 29.9px
- Product brand: 11px / 700
- Product name: 12px / 400
- Product price and discount: 13px / 700
- Product flag: 10px / 500

### Construction prompts
- “Build a 29CM ghost action with a white background, `#1f1f1f` 14px/700 text, 1px `#dddddd` border, 4px radius, 52px height, and 16px 16px 16px 20px padding.”
- “Build a BEST product list item with image, 11px/700 brand, 12px/400 product name, transparent `#ff4800` 13px/700 discount text, 13px/700 price, and 10px/500 shipping flag.”
- “Build a product-gallery control at 52px square with `rgba(0,0,0,0.38)` background, white icon, 14px padding, and 9999px radius. Hover darkens it to `rgba(0,0,0,0.9)`, pressed is `#27272a`, and disabled is `rgba(93,93,93,0.4)` with a half-transparent white icon; no focus style was measured.”
- “Build a quantity input at 36px height with white background, black 16px/500 text, 1px `#dddddd` border, and 0px radius.”

Use the exact component evidence before extrapolating. If a requested state, viewport, or pattern is absent, mark it for capture rather than filling it with a generic commerce convention.

---
