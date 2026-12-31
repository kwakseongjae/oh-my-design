---
name: SOCAR
colors:
  primary: '#0078ff'
  canvas: '#ffffff'
  foreground: '#354153'
  secondary: '#697383'
  muted: '#b4bbcb'
  on-primary: '#ffffff'
  surface: '#f2f3f8'
  hairline: '#e5e8ef'
  surface-soft: '#f9f9fb'
  offer-tint: '#d6ebff'
  chosen-tint: '#ebf5ff'
  heading-strong: '#141a24'
  screen-title: '#000000'
  placeholder: '#99a1b1'
  hairline-strong: '#cbd1dc'
  tag-blue: '#0069ff'
  popular: '#4b68ff'
typography:
  h1:
    fontSize: 26px
    fontWeight: 700
    lineHeight: 1.38
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: line over the booking fields on the desktop home page
  h2:
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.36
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: heading of a section of the home page
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: text in a field, chips, questions, running text
  caption:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.57
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: line under a heading on the desktop home page, links of the footer
  card-name:
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: name of a place or a service
  offer-title:
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: title of an offer
  card-note:
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: one line under a card name
  tag:
    fontSize: 10px
    fontWeight: 600
    lineHeight: 16px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: small label such as popular
  guide-page:
    fontSize: 40px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: '-0.6px'
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: page name of the guide
  guide-lead:
    fontSize: 24px
    fontWeight: 700
    lineHeight: 34px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: first line of the guide
  main-offer-title:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: title of the main offer
  label:
    fontSize: 14px
    fontWeight: 600
    lineHeight: 22px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: sign-in, search button, the two ways to get a car
  shortcut-name:
    fontSize: 13px
    fontWeight: 600
    lineHeight: 20px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: name under a shortcut on a phone, button for foreign visitors
  small-action:
    fontSize: 12px
    fontWeight: 600
    lineHeight: 18px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: small button in an offer, tag on the booking page
  notice-note:
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    fontFamily: Pretendard, Asta Sans, sans-serif
    use: second line of the notice on the booking page
rounded:
  sm: 4px
  action: 14px
  card: 12px
  full: 48px
  large: 16px
spacing:
  xs: 4
  sm: 10
  md: 14
  base: 16
  lg: 20
components:
  primary-action:
    type: button
    backgroundColor: '#0078ff'
    textColor: '#ffffff'
    rounded: 14px
    padding: 16px 22px
    typography: 16px / 600
    hover: no visible change (measured 2026-09-29)
    pressed: 'transform scale(0.92); overlay ::after rgba(242,243,248,0.66) over the full box; bg stays #0078ff'
    focus: outline browser default ring (outline-style auto), not brand — measured 2026-09-29
    use: Prominent guide/product action
    height: 56px
  search-action:
    type: button
    backgroundColor: '#f2f3f8'
    textColor: '#b4bbcb'
    rounded: 12px
    padding: 12px 18px
    typography: 14px / 600
    disabled: '#f2f3f8'
    use: Home search action before required values are complete
  region-list:
    type: listItem
    backgroundColor: '#f9f9fb'
    textColor: '#354153'
    rounded: 12px
    padding: 24px 16px
    use: Home region or destination collection item
  floating-control:
    type: button
    backgroundColor: '#ffffff'
    textColor: '#354153'
    rounded: 48px
    padding: 11px
    typography: 14px / 600
    hover: no visible change (measured 2026-09-29 on /guide)
    pressed: overlay ::after rgba(20,26,36,0.06); transform scale(0.95)
    focus: outline browser default ring (outline-style auto), not brand — measured 2026-09-29 on /guide
    use: Floating circular navigation/control button
  nav-link:
    type: tab
    backgroundColor: transparent
    textColor: '#354153'
    padding: 0px
    typography: 16px / 600 / Pretendard
    hover: 'fg #0078ff'
    pressed: 'fg #0078ff'
    focus: outline browser default ring (outline-style auto), not brand — measured 2026-09-29
    use: Header navigation link (예약하기, 쏘카 서비스, 블로그)
  search-input:
    type: input
    backgroundColor: transparent
    textColor: '#354153'
    rounded: 0px
    padding: 0px
    height: 24px
    typography: 16px / 400 / Pretendard
    hover: no visible change (measured 2026-09-29)
    pressed: 'border 1px #99ceff on the wrapper div two levels up (the press focuses the field)'
    focus: 'border 1px #e5e8ef → 1px #99ceff on the wrapper div two levels up; no outline on the input — measured 2026-09-29'
    use: 'Home booking-strip place field 대여 장소 검색; the visible box is its wrapper (bg #ffffff, 1px solid #e5e8ef)'
  time-range-chip:
    type: button
    backgroundColor: '#ffffff'
    border: '1px solid #e5e8ef'
    rounded: 14px
    padding: 0px 12px
    height: 48px
    states: read at rest only
    use: Home booking-strip date-time chip (오늘 09:50 ~ 13:50)
  location-tile:
    type: card
    backgroundColor: '#ffffff'
    textColor: '#354153'
    border: '1px solid #e5e8ef'
    rounded: 14px
    padding: 20px
    size: 300px x 90px
    typography: 16px / 600 / Pretendard (city-name h3)
    states: read at rest only
    use: Home city and airport entry tile (the Location / Region Card in the prose)
  jeju-entry-tile:
    type: card
    backgroundColor: '#f9f9fb'
    textColor: '#354153'
    border: '1px solid #e5e8ef'
    rounded: 16px
    padding: 20px
    size: 618px x 90px
    typography: 16px / 600 / Pretendard (label span)
    hover: no visible change (measured 2026-09-29)
    pressed: no visible change (measured 2026-09-29)
    use: Home 제주에서 빌리기 entry tile (link to /jeju); the July capture has no 618px-wide tile
  row-button:
    type: button
    backgroundColor: transparent
    rounded: 0px
    padding: 14px 16px
    height: 52px
    pressed: bg rgba(20,26,36,0.06); radius 0px → 14px
    use: Full-width list row button (1248px x 52px) on home, guide and fare
  footer-link:
    type: tab
    backgroundColor: transparent
    textColor: '#697383'
    typography: 14px / 400 / Pretendard
    hover: 'fg #354153'
    pressed: 'fg #354153'
    use: Footer link in secondary text
fonts:
  roles:
    product: Pretendard
    brand-center: IBM Plex Sans KR
  faces:
    Pretendard:
      scripts:
        - hangul
        - latin
      evidence:
        - live-surface-use
      surface: every text of socar.kr
      platforms:
        - web
      source: https://github.com/orioncactus/pretendard
      licence: OFL-1.1
      distribution: public
      substitutes:
        hangul:
          family: Asta Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: For tools that take Google Fonts only. A line with a car and a time stays almost as long.
      alternatives:
        hangul:
          - family: IBM Plex Sans KR
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: SOCAR sets its own brand center in it. On a product screen it runs a little wider.
    IBM Plex Sans KR:
      scripts:
        - hangul
        - latin
      evidence:
        - live-surface-use
      surface: the brand center, design.socar.kr
      platforms:
        - web
      source: https://fonts.google.com/specimen/IBM+Plex+Sans+KR
      licence: OFL-1.1
      distribution: public
      note: Read on 2026-07-12. Not a face of the product.
---

# Design System Inspiration of SOCAR

## Overview

### Visual Theme & Atmosphere

White pages, slate-grey type and thin grey lines, with blue on what one does next.

The home page opens on the booking itself: one field for the time and one for the place. Rows of cards follow, told apart by a thin grey line or a very pale grey fill, with softly rounded corners. Blue is on the symbol, the icons of the booking fields, the main offer and its button. Small pictures with depth stand beside services and offers, and a blue pixel character introduces the AI helper in a bar that stays at the foot of the home page. The list of cars is calm: a car on white, its name, and three details with line icons.

- Time and place come first: beside each other on a desktop, under each other on a phone.
- Cards are told apart by a thin line or a very pale fill. A soft shadow was seen under the articles and under the bar of the AI helper.
- The main offer is pale blue, with its title and its button in full blue. The offers beside it are pale grey with a white button.
- In the list of cars a chosen chip has a pale blue fill, a blue line and blue letters. The others are white with a grey line.
- A card in the list of cars gives the kind, the model, the maker and three details. No price stood on it.

This is our reading of the screens, not the company's own words.

The look, the colours by role and the parts in this file were read on 30 December 2026 on socar.kr, signed out: the home page on a desktop and on a phone, and on a phone the list of all cars and the booking page of one place. On the booking page the cars and prices lay further down than what was read, and the map itself is NAVER's, so only SOCAR's pins on it are described. The app was not read.

### Primary tasks

- Pick a time and a location, then see a car
- Pick a city tile to start planning a trip
- Widen the time window when no car is free
- Confirm a reservation and check its timeline, vehicle and fare
- Read the insurance terms and FAQ before booking

### Iconography & Illustration

- **Symbol-first brand mark.** The SOCAR Space Frame, a slanted symbol, is the primary brand asset. The case study of the rebrand has it beneath the wordmark; in the header of the site it stands to the left of it. Described in official brand materials as *"a vessel that carries new experiences, freedom of movement, and life expansion"* ([abocado.kr](https://abocado.kr/brand_news/news_detail?no=52)).
- **Small pictures and a character on the home page.** Services and offers carry small pictures with depth, such as a stone figure, a ribbon or coupons, and a blue pixel character stands for the AI booking helper.
- **Icons are thin lines in one colour.** Those in the booking fields are `#0078ff`; chevrons and the details of a car are `#697383`. The four advantages on the home page have filled icons in `#0078ff`.
- **Brand symbol stays blue.** When the Space Frame appears, it appears in SOCAR Blue. App-store badges follow the platform-specified treatment.

### Imagery & Photography

- **Editorial / lifestyle photography** for the travel and tip cards: cars on the road and by the sea, the inside of a car, a family, a skier. People do stand in the foreground.
- **Vehicle photography** in the list of cars: the car alone on white, seen from the front at an angle.
- **Card crop:** the photo fills the top of the card from edge to edge and takes its 16px corners.
- **No stock-photo register.** Imagery reads like commissioned location work, not the generic stock vocabulary common in Korean SaaS pages.

### Brand Narrative

SOCAR was founded in **2011** in Jeju as Korea's first car-sharing service and has since become the country's dominant car-sharing platform, with the rebrand to its current identity rolling out from **2024** ([abocado.kr 리브랜딩 케이스](https://abocado.kr/brand_news/news_detail?no=52)). The rebrand reframed the company from *"car-sharing service"* to *"car-sharing that transforms everyday life and mobility throughout the city"* — a deliberate broadening of scope from a transactional product to an everyday-life platform.

The rebrand is design's load-bearing artifact. The previous identity leaned playful and consumer-app; the new identity replaced that with the **SOCAR Space Frame** symbol — a trapezoid below the wordmark, intended as *"a vessel that carries new experiences, freedom of movement, and life expansion"* — and substituted **SOCAR Blue** for the previous palette, chosen *"to convey gravity and seriousness"* ([abocado.kr](https://abocado.kr/brand_news/news_detail?no=52)). The supporting palette is intentionally achromatic so the blue does the brand-flagging work.

In parallel, SOCAR has been publishing the **SOCAR FRAME** design system since 2020 ([SOCAR Tech Blog, FRAME #1](https://tech.socarcorp.kr/design/2020/06/23/socar-design-system-01.html)) — the internal cross-platform component library, recently relaunched as **FRAME 2.0** with an explicit design-code integration stack ([SOCAR Tech Blog, FRAME 2.0 web, 2026](https://tech.socarcorp.kr/fe/2026/02/23/socar-frame2-web.html)). FRAME is the engineering substrate; the rebrand is the brand vocabulary that sits on top of it. They share the same underlying restraint: clear naming, repeatable rules, one decision per artifact.

What SOCAR refuses: the playful consumer-app vocabulary of its earlier identity (bright accents, illustrated states), the institutional-blue gravity of legacy car rental brands (Avis, Hertz, Lotte Rent-a-Car), and the gamified booking flows common in Southeast-Asian super-apps. What it embraces: a calm achromatic chrome with a single load-bearing brand color, mobile-first sizing on every surface, and a public site that opens directly on the form you came to fill out.

### Principles

1. **Service over spectacle.** The home page opens with a booking form, not a marketing video. If the user came to reserve a car, the reservation form is the hero. Anything else is below it.
2. **Grey chrome, blue for what acts.** SOCAR Blue is on the symbol, the icons of the booking fields, the main offer and its button, a chosen chip and the kind of a car. Most text stays `#354153` or `#697383`.
3. **Mobile-first sizing on every surface.** Hero headings cap at 26px even on desktop. SOCAR is an app-first company; the web is a slightly-relaxed mobile surface, not an inflated desktop poster.
4. **Pretendard, not a custom face.** The web does not run a bespoke variable font. Brand documents specify Sandoll Gothic Neo2 + Avenir for the printed identity; web operationalizes that as Pretendard. The decision is honest, not aspirational.
5. **One soft shadow, few radii.** Article cards have a single soft shadow; most other cards have a line. Corners of cards and fields are 12, 14 or 16px. Chips, round buttons and the bar of the AI helper are full rounds.
6. **Body text is `#354153`, not black.** A cool grey-blue softens the chrome and signals "we are not a bank, we are not a government form".
7. **Brand vocabulary is a service contract.** *"소유를 줄여 삶의 여유를 더한다"* is not a tagline pasted over a hero — it is the company's contract with the user. Every surface should make ownership feel smaller and ease feel larger.
8. **FRAME is the substrate.** Designers do not improvise components for the public surface. If a button is needed, FRAME is the source of truth — naming and behavior pulled from the documented library, not freestyled.

### Personas

*Personas below are fictional archetypes informed by publicly observable Korean car-sharing user segments, not individual people.*

**민호 (Minho), 29, Seoul.** Software engineer renting a car for a Jeju trip with friends. Opens SOCAR app first, switches to web only because his friend is coordinating the booking on a laptop. Expects the web surface to mirror the app's reservation flow exactly — same fields in the same order. If the web booking funnel diverges from the app's, he loses confidence in the brand's internal consistency.

**지영 (Jiyoung), 34, Bundang.** Mother of two, no second car at home. Books a 4-hour SOCAR every other Saturday for Costco runs and family errands. Never uses the marketing content; goes straight from app icon to "예약" to "결제". Cares deeply that the time-window picker confirms exactly what she selected — she has been burned by overlapping reservations on legacy rental sites.

**대훈 (Daehoon), 42, Busan.** Small business owner. Uses SOCAR Business for client visits when his own car is in the shop. Reads the FAQ and insurance terms before each booking — values that SOCAR publishes its insurance coverage in plain Korean rather than hiding it in a PDF. Considers the calm achromatic chrome a sign that the company "is serious".

**서연 (Seoyeon), 23, Daegu.** University student. SOCAR was her first car-rental experience — she had never used a legacy car-rental brand. Treats SOCAR Blue as "the color of borrowed cars" the way an older generation treats yellow as "the color of taxis". Heavy user of weekend short rentals (4–6 hours). Notices immediately when other mobility brands lean into a similar achromatic-plus-blue palette and reads it as imitation.

## Colors

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of the pages, header and footer, fields, tiles of cities, cards of cars
- `surface-soft` (`#f9f9fb`): cards of services, the lesser offers, the box with time and place on the booking page
- `surface` (`#f2f3f8`): round buttons, small tags, the search button while it cannot be used
- `offer-tint` (`#d6ebff`): ground of the main offer on the home page
- `chosen-tint` (`#ebf5ff`): chosen chip in the list of cars, tag and notice on the booking page

**Text**
- `foreground` (`#354153`): headings, names, menu, text of the fields; line under the chosen tab
- `heading-strong` (`#141a24`): titles of the lesser offers
- `screen-title` (`#000000`): title in the top bar of the phone pages below the home page
- `secondary` (`#697383`): line under a name or a heading, details of a car, chevrons
- `placeholder` (`#99a1b1`): prompt in an empty field and in the bar of the AI helper
- `muted` (`#b4bbcb`): label of a button that cannot be used yet
- `on-primary` (`#ffffff`): letters on blue

**Lines**
- `hairline` (`#e5e8ef`): edge of cards, fields and chips, line under the desktop header, between questions
- `hairline-strong` (`#cbd1dc`): edge of the button for foreign visitors

**Accents**
- `primary` (`#0078ff`): icons of the booking fields, main offer and its button, chosen chip, kind of a car
- `tag-blue` (`#0069ff`): letters of the small tag before the place on the booking page
- `popular` (`#4b68ff`): heart and letters of the tag for popular places

### Primary (Brand)
- **SOCAR Blue / current action** (`#0078ff`): repeated live text/border color and filled guide action across current product surfaces.
- **Pure White** (`#ffffff`): Page background, card surface, header background.

### Neutral Scale (verified live)
- **Text Default** (`#354153` / `rgb(53, 65, 83)`): body text, most headings and the links of the header. Not black. A cool blue-grey that does the work black would do in another system.
- **Text Secondary** (`#697383` / `rgb(105, 115, 131)`): repeated supporting copy across home, service, guide, and fare.
- **Footer Grey** (`#f5f5f5`): ground of the footer in an earlier reading. The footer of the home page is `#ffffff` now.
- **Border Default** (`#e5e8ef` / `rgb(229, 232, 239)`): Card and tile borders.
- **Input Fill** (`#f2f3f8` / `rgb(242, 243, 248)`): Search button / filled input background.
- **Region Surface** (`#f9f9fb`): observed background for home destination/region collection items.
- **Disabled Text** (`#b4bbcb`): label of the search button while it cannot be used. The prompt in an empty field is a darker grey, `placeholder` under By role.

### Supporting (post-rebrand brand system)
- Achromatic / neutral palette acts as the entire supporting system, by design — *"the brand uses an achromatic palette to make SOCAR Blue stand out more clearly"* ([abocado.kr](https://abocado.kr/brand_news/news_detail?no=52)). The grey scale above is the operational expression of that decision.

### Inferred Semantic Slots (not directly verified on web home; consistent with SOCAR FRAME's documented practice)
- **Success / Confirmation**: Reserved for booking-success states inside the product. Not visible on the public home.
- **Warning / Alert / Danger**: Reserved for in-app states (insurance reminders, late-return alerts). The marketing home avoids semantic colors entirely.

## Typography

### Faces by surface and script

| Surface | Hangul | Latin and digits | Who says so |
|---|---|---|---|
| socar.kr | Pretendard | Pretendard | drawn 2026-12-29 on the home page and the guide; also read on four pages on 2026-07-12 |
| The brand center, design.socar.kr | IBM Plex Sans KR | IBM Plex Sans KR | read 2026-07-12 |
| The SOCAR app | not established | not established | no source read here names it |

The two sites have two faces, and neither borrows the other's. The case study of the agency behind the rebrand (abocado.kr) names Sandoll Gothic Neo2 and Avenir for the identity; SOCAR's own pages read here do not.

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `guide-page` | Pretendard | 40px | 50px | 700 | -0.6px | page name of the guide | 2026-12-29 |
| `h1` | Pretendard | 26px | 35.88px | 700 | normal | Large product heading | 2026-07-12 |
| `guide-lead` | Pretendard | 24px | 34px | 700 | normal | first line of the guide | 2026-12-29 |
| `h2` | Pretendard | 22px | 29.92px | 700 | normal | Section heading | 2026-07-12 |
| `offer-title` | Pretendard | 18px | 26px | 600 | normal | title of an offer | 2026-12-29 |
| `body` | Pretendard | 16px | 24px | 400 | normal | Product body and list text | 2026-07-12 |
| `card-name` | Pretendard | 16px | 24px | 600 | normal | name of a place or a service | 2026-12-29 |
| `caption` | Pretendard | 14px | 21.98px | 400 | normal | Supporting product copy | 2026-07-12 |
| `card-note` | Pretendard | 13px | 20px | 400 | normal | one line under a card name | 2026-12-29 |
| `tag` | Pretendard | 10px | 16px | 600 | normal | small label such as popular | 2026-12-29 |

- The home page keeps to 26px and below even on a wide screen; only the page name of the guide goes to 40px, and it is the only step with tracking.
- Names are set at 600, headings at 700, everything read as a sentence at 400.
- The same grey-navy, `#354153`, is used at every level: size and weight make the order, not colour.

| Evidence class | SOCAR status |
|---|---|
| **Official product-use** | none named by SOCAR for the product |
| **Live surface-use** | Pretendard on the product site, IBM Plex Sans KR on the brand center |
| **Official distributed asset** | none of its own; the brand center serves IBM Plex Sans KR |
| **Declared-only** | `swiper-icons` |
| **Unresolved** | the app; whether Sandoll Gothic Neo2 and Avenir are in use now |

### Brand face, substitute, safe default

- **Face of the site:** Pretendard, which its author publishes under the SIL Open Font License 1.1 (github.com/orioncactus/pretendard). It can be installed as itself.
- **Substitute, not the brand face:** only for tools that take nothing but Google Fonts: Asta Sans, 1% narrower and as dark, or IBM Plex Sans KR, 2.5% wider, which SOCAR itself uses for the brand center.
- **Safe default (not the brand face):** none listed; install Pretendard itself.

## Layout

### Columns and margins

- www.socar.kr, 1440 wide: content 1248px; 96px from the edge; pictures covered 14% of the page when it was read
- www.socar.kr, 390 wide: content 358px; 16px from the edge; pictures covered 12% of the page when it was read
- www.socar.kr/rentacar/places/seoul-station, 390 wide: pictures covered 42% of the page when it was read
- www.socar.kr/cars, 390 wide: content 358px; 16px from the edge; 32px between blocks; pictures covered 32% of the page when it was read

### Pictures

- Drawing, in Service card, desktop; Main offer, phone; Lesser offer, desktop: Small objects with depth and soft light, without a frame, right on the ground of the card.
- Photo, in Car, phone: The car alone on white, seen from the front at an angle, all from about the same height.
- Photo, in Article, phone: Cars on the road and by the sea, and people on their way; the photo fills the top of the card.
- Icon, in map of the booking page: Places stand on the map as drop-shaped pins with a white S, blue or grey. What the grey ones mean was not read.

### Spacing System
- No published numeric scale on the public home. Inspected paddings cluster at **12px / 18px / 20px / 30px**, which reads as an 8–4 hybrid grid (8 / 12 / 16 / 20 / 24 / 30) rather than a strict 8-multiple.
- Card padding: **20px**.
- Input padding: **12px 18px**.

### Grid & Container
- Single-column hero with the booking strip centered.
- City and airport tiles stand four in a row on a desktop and two on a phone.
- Article cards in a responsive horizontal-scroll row.
- Generous side gutters at desktop — content rarely runs to viewport edges.

### Whitespace Philosophy
- **Calm chrome, busy form.** The booking strip is the densest UI on the page; everything around it intentionally backs off so the form is the obvious next action.
- **Soft separation.** Sections are delineated by spacing and small heading shifts, not by colored bands. The home page keeps one background (`#ffffff`), footer included.
- **The shadow is the border.** Article cards have one soft shadow in place of a border.

### Border Radius Scale
- **12px** — search button, offers, the box with time and place on the booking page
- **14px** — the two booking fields, city and airport tiles, the shortcuts on a phone
- **16px** — cards of services, articles and cars
- **20px+** — reserved for full-bleed promotional units (not verified on home, but consistent with rebrand asset templates)
- **Full round** — chips, round buttons, the bar of the AI helper, the small beta tag

## Elevation & Depth

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.flat`: `none`
- `shadow.floating`: `rgba(38,47,60,0.04) 0px 0px 6px, rgba(38,47,60,0.04) 0px 3px 2px, rgba(38,47,60,0.08) 0px 2px 8px`

## Motion & Easing

The public home page is mostly static — SOCAR earns its trust through restraint rather than kinetic flourish. The motion vocabulary below is the principled extension of FRAME's documented practice into SOCAR Blue brand-tier surfaces; specific token values are not published on the public site and are reasoned from observed behavior.

Measured on 2026-09-29 (computed `transition`, not tokens): the primary action, the floating button and the search button run `all 0.1s ease-in-out`; the nav link, the 제주 tile and the place field have no transition (`all 0s`). The list rows' class list names a 200ms transform transition (class evidence only). The tables below remain reasoned values, not measurements.

**Durations**:

| Token | Value | Use |
|---|---|---|
| `motion-instant` | 0ms | Toggle states, selection commits |
| `motion-fast` | 150ms | Hover, focus, button press overlay |
| `motion-standard` | 240ms | Bottom-sheet rise, card expand, tab switch — the default |
| `motion-slow` | 360ms | Reservation-success transition, the only screen that earns extra weight |

**Easings**:

| Token | Curve | Use |
|---|---|---|
| `ease-enter` | `cubic-bezier(0.2, 0.0, 0.0, 1)` | Things arriving — bottom sheets, drop-downs |
| `ease-exit` | `cubic-bezier(0.4, 0.0, 1, 1)` | Things leaving |
| `ease-standard` | `cubic-bezier(0.4, 0.0, 0.2, 1)` | Two-way transitions — collapsibles, tab content |

**Signature motions.**

1. **Booking-confirmed.** When a reservation is confirmed, the confirmation screen does *not* cross-fade from the form. It pushes in from the right at `motion-standard / ease-enter`, the form fades behind it. The completion is a destination, not a state change.
2. **Time-window selection.** Picking a date or time slides the chip's content up/in (`motion-fast`) rather than cross-fading — the user must see the value change to trust it.
3. **Card hover.** Article cards on desktop lift their shadow from `4px 8px` to roughly `8px 16px` at `motion-fast`. No translate, no scale — only shadow depth. The motion reads as "available", not "playful".
4. **Reduce motion.** Under `prefers-reduced-motion: reduce`, all `motion-*` tokens collapse to `motion-instant` and pushes become instant swaps. Booking remains fully usable.

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there.

### Top bar, desktop

The logo and four links on the left, the second with the character of the AI helper and a small tag. On the right a button for foreign visitors and the sign-in.

- part: 1440px × 60px · pad 0px 100px 0px 96px · gap 23px · pushed apart after 7 · row · fill canvas · line 0 | 0 | 1px solid hairline | 0
  - logo (combined): 101px × 21.5px
  - text "예약하기": card-name · foreground · 32px after the one before
  - picture (drawing: pixel mascot with glasses, square, by the company): 24px × 24px
  - text "AI 예약": card-name · foreground · 4px after the one before
  - box: 41.3px × 22px · content in the middle · row · fill primary · line 1px solid canvas · corner round · 4px after the one before
    - text "beta": 11px/700 line 16px · canvas
  - text "쏘카 서비스": card-name · foreground
  - text "블로그": card-name · foreground
  - box: 116.4px × 24px · content in the middle · gap 5px · row · line 1px solid hairline-strong · corner 6px
    - icon (globe, bold): 11px × 11px · primary
    - text "For Foreigners": shortcut-name · foreground
  - rule: 1px × 22px · hairline · 14px after the one before
  - text "로그인": label · foreground · 18px after the one before

### Rental time, desktop

The first field of the booking: a blue calendar and the day with its hours.

- part: 343px × 48px · pad left 15.5px · gap 13px · row · fill canvas · line 1px solid hairline · corner 14px
  - icon (calendar-check, light): 19px × 21.5px · primary
  - text (day and hours): body · foreground

### Search for a place, desktop

The second field of the booking, beside the time. Its line turns pale blue while the field has the focus.

- part: 808.8px × 48px · pad left 14px · gap 11px · row · fill canvas · line 1px solid hairline · corner 14px
  - icon (search, light): 22px × 22px · primary
  - text "대여 장소 검색": body · placeholder

### AI helper bar, desktop

Floats at the foot of the home page with a blue glow around it. The pixel character stands at the left with a small tag over its corner, the round button to send at the right.

- part: 760px × 54px · content in the middle · row
  - box: 712px × 54px · pad 0px 10px 0px 12px · pushed apart · row · fill canvas · corner round · shadow rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 120, 255, 0.36) 0px 6px 28px 0px
    - row: gap 8px
      - picture (drawing: pixel mascot in blue, round, by the company): 32px × 32px · corner round
      - text "어디로 가시나요? 두두가 예약을 도와드릴게요!": body · placeholder
    - box: 32px × 32px · content in the middle · row · fill surface · corner round
      - icon (arrow-up, light): 16px × 17.5px · muted
    - box: 31px × 16px · content in the middle · row · fill primary · line 1px solid canvas · corner round · laid over at top 4px left 23px
      - text "beta": 9px/700 line 14px · canvas

### Service card, desktop

One way to get a car: a small picture, the name with one line below, and a chevron. 4 stand beside each other, 12px apart.

- part: 303px × 90px · pad 0px 24.5px 0px 21px · gap 16px · row · fill surface-soft · line 1px solid hairline · corner 16px
  - picture (drawing: stone figure with a tangerine, square, by the company): 52px × 52px · corner 16px · ground surface-soft
  - column: gap 2px
    - text (service name): card-name · foreground
    - text (one line about it): card-note · secondary
  - icon (chevron-right, regular): 8px × 13.5px · secondary · 29.1px after the one before

### Main offer, phone

The pale blue card that opens the row of offers: a bold blue title, what it asks, a small filled button and a picture on the right.

- part: 343px × 182px · pad 0px 0px 0px 20px · gap 20px · row · fill offer-tint · corner 12px
  - column: gap 4px
    - text (offer title): main-offer-title · primary · 2 lines
    - text (condition): body · secondary
    - box: 99.1px × 30px · pad 0px 12.5px 0px 10px · gap 6px · row · fill primary · corner 8px · 20.5px after the one before
      - text "혜택 확인하기": small-action · canvas
      - icon (chevron-right, regular): 6px × 10px · canvas
  - picture (drawing: coupons in a fan, square, by the company): 160px × 152.1px · corner 12px · ground offer-tint

### Lesser offer, desktop

The other offers: pale grey with a thin line, a dark title and a white button with blue letters. 2 stand beside each other.

- part: 353px × 154px · pad 0px 1px 0px 21px · pushed apart · row · fill surface-soft · line 1px solid hairline · corner 12px
  - column: gap 5px
    - text (offer title): offer-title · heading-strong
    - text (condition): caption · secondary
    - box: 101.1px × 32px · pad 0px 13.5px 0px 11px · gap 6px · row · fill canvas · line 1px solid hairline · corner 8px · 22px after the one before
      - text "미리 예약하기": small-action · primary
      - icon (chevron-right, regular): 6px × 10px · primary
  - picture (drawing: calendar on a stand, tall, by the company): 125px × 151.8px · corner 12px · ground surface-soft

### City tile, phone

One place to start from. A popular one has a tag with a heart; the others have the name and the line below. 2 stand beside each other, 16px apart.

- part: 171px × 90px · pad 20.5px 21px 21.5px · gap 4px · fill canvas · line 1px solid hairline · corner 14px
  - row: gap 8px
    - text (city): card-name · foreground
    - box: 49.3px × 24px · content in the middle · gap 4px · row · fill surface · corner 6px
      - icon (heart, fill): 11px × 10px · popular
      - text "인기": tag · popular
  - text (places in it): card-note · secondary

### Article, phone

A travel story or a tip. The photo fills the top from edge to edge, and a soft shadow takes the place of a line.

- part: 318px × 384px · pad 0px 0px 24.5px · gap 24px · corner 16px · shadow rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.1) 0px 4px 8px 0px
  - picture (photo: car on a trip, wide, by the company): full × 260px · corner 16px
  - text (article title): offer-title · foreground · 2 lines · set in 24px 24px
  - text (first line of the article): card-note · secondary · set in 24px 24px · 4px after the one before

### Advantage, phone

One of four short claims between the lists of places: a filled blue icon, a bold line, and grey words with a thin upright line between them. 16px to the one below.

- part: 358px × 98px · pad 0px 139px 0px 18px · gap 16px · row · fill surface-soft · corner 12px
  - icon (thumbs-up, fill): 32px × 30px · primary
  - column: plain
    - text (advantage): offer-title · foreground
    - row: gap 8px
      - text (score in one store): body · secondary
      - rule: 1px × 16px · placeholder
      - text (score in the other): body · secondary

### Car, phone

One model in the list of all cars: a tag with the kind, the car on white, the name, the maker, and three details, each behind a line icon.

- part: 358px × 300px · pad 17px 17px 17.5px · fill canvas · line 1px solid hairline · corner 16px
  - box: 49.7px × 28px · content in the middle · row · fill surface · corner 6px
    - text (kind of car): card-note · primary
  - picture (photo: car at an angle, wide, product shot on #ffffff): full × 128px · ground canvas
  - text (model): offer-title · foreground · 31.5px after the one before
  - text (maker and mileage fee): card-note · secondary · 4px after the one before
  - row: gap 5px · 8px after the one before
    - icon (fuel, regular): 14.5px × 14.5px · secondary
    - text (fuel): card-note · secondary
    - icon (users, regular): 15.5px × 11.5px · secondary · 8px after the one before
    - text (seats): card-note · secondary
    - icon (car-front, regular): 15.5px × 13px · secondary · 8.4px after the one before
    - text (gearbox): card-note · secondary

### Chosen chip, phone

First of a row of car kinds over the list of cars. Pressed, it shrinks a little under a faint dark veil; with the keyboard on it a blue ring lies around it. The ones not chosen are white with a grey line and slate letters. 6 stand beside each other, 8px apart.

- part: 53.7px × 42px · content in the middle · row · fill chosen-tint · line 1px solid primary · corner round
  - text "전체": body · primary

### Time and place, phone

What was chosen so far on the booking page, in two rows with a line between them. The tag says that the car goes back to the same place.

- part: 358px × 97px · pad 13px · gap 12px · fill surface-soft · line 1px solid hairline · corner 12px
  - row: pushed apart · set in 0px 2px
    - text (day and hours): label · foreground
    - icon (calendar-check, light): 16px × 18.5px · #262f3c
  - rule: full × 1px · hairline
  - row: full · gap 6px · pushed apart after 2
    - box: 58.8px × 24px · content in the middle · row · fill chosen-tint · line 1px solid offer-tint · corner 6px
      - text "대여·반납": small-action · tag-blue
    - text (place): card-name · foreground
    - icon (search, light): 18px × 18px · #262f3c

### Main button and field

- Field "대여 장소 검색", 711 × 24px, desktop: hover: no change; focus: line of its box #99ceff.

### Buttons

**Primary CTA (booking surface)**

- Background: SOCAR Blue `#0078ff` (the /guide '웹에서 예약하기' link, captured 2026-07-12 and re-read 2026-09-29)
- Text: `#ffffff`
- Radius: 14px (the 12px written here earlier is the search button's radius)
- Font: 16px Pretendard, weight 600
- Padding: 16px 22px
- Hover: no visible change. Pressed: the button shrinks to `scale(0.92)` (148.6px × 56px renders 136.7px × 51.5px) under a full-size `::after` veil `rgba(242,243,248,0.66)`; the fill stays `#0078ff`, so the pressed look is paler, not darker. Focus: the browser's default ring (`#005fcc`, outline-style auto), not a brand ring (all measured 2026-09-29)
- Use: "예약하기" final confirm in the reservation flow; app download badge background
- Note: On the home page `예약하기` is a plain text link in the header. A smaller filled blue button stands in the main offer.

**Search Button (filled, neutral)**

- Background: `#f2f3f8`
- Text: `#b4bbcb` (when in disabled / placeholder state)
- Radius: 12px
- Padding: 12px 18px
- Font: 14px Pretendard / weight 600
- Border: none
- Use: Main "검색" trigger on the hero booking strip — neutral until the form is complete, then state-swaps to the SOCAR Blue active treatment in the booking flow.

**Text Link (nav)**

- Background: transparent
- Text: `#354153`
- Font: 16px Pretendard / weight 600
- Padding: 0
- Use: "예약하기", "쏘카 서비스", "블로그" in the top nav. No underline, no hover bg — pure typographic link.
- Hover and pressed: the text turns SOCAR Blue `#0078ff` (22 July state frames on four surfaces; re-measured 2026-09-29). Focus: the browser's default ring, not brand (measured 2026-09-29)

### Cards & Containers

**Content Card (article / promo)**

- Background: `#ffffff`
- Border: none (visual edge comes from the shadow)
- Radius: 16px
- Shadow: `rgba(0, 0, 0, 0.1) 0px 4px 8px 0px`
- Padding: 24px at the sides of the text, none around the photo
- Use: "쏰쏰 여행 정보" article tiles on the home

**Location / Region Card (booking entry tile)**

- Background: `#ffffff`
- Border: `1px solid #e5e8ef`
- Radius: 14px
- Padding: 20px
- Font: 16px Pretendard / weight 400 (label) and 600 (city name)
- Color: `#354153`
- Use: "어디로 떠날까요?" — Jeju / Seoul / Busan tiles; airport tiles

**Time-Range Chip**

- Background: `#ffffff`
- Border: `1px solid #e5e8ef`
- Radius: 14px
- Padding: 0 12px
- Font: 16px Pretendard / weight 400
- Use: "오늘 15:00 ~ 19:00" date-time selector on hero strip

### Inputs

- Background: `#ffffff` (search field) or `#f2f3f8` (filled state)
- Border: `1px solid #e5e8ef` on white-bg variant; borderless on filled variant
- Radius: 12–14px
- Text: 16px Pretendard / 400 / `#354153`
- Placeholder: `placeholder` under By role, darker than the `#b4bbcb` of a button that cannot be used
- Padding: 12px 18px (filled) / 0 13px (search bar)
- Focus (measured 2026-09-29 on the home place field '대여 장소 검색', Tab 9): the input draws nothing itself (outline width 0); its wrapper two levels up changes its border from `1px solid #e5e8ef` to `1px solid #99ceff`, a pale blue rather than SOCAR Blue. A mouse press shows the same change because it focuses the field. Hover: no visible change (measured 2026-09-29)

### Navigation (Header)

- Background: `#ffffff`
- Layout on a desktop: symbol and wordmark at the left with four links beside them, the button for foreign visitors and the sign-in at the right
- Link font: Pretendard 16px / weight 600 / `#354153`
- A 1px line in `#e5e8ef` runs under the header on a desktop. The phone header has none.
- Sticky behavior: visible on initial scroll; not transparent

### Footer

- Background: `#ffffff`
- Text: links in `#697383`, heads of the columns in `#354153`, both Pretendard
- On a desktop four columns of links stand at the right and the company details at the left; on a phone they stand under each other with thin lines in `#e5e8ef` between the groups

### Badges

- The tag `인기` beside a city is a small box in `#f2f3f8` with a heart and blue letters. City tile, phone, shows it.

### Measured components (captured 2026-07-12; states measured 2026-09-29)

Rest values below come from the July capture unless marked 2026-09-29; hover, pressed and focus come from the 2026-09-29 live probe (real `:hover`, `:active`, and Tab to `:focus-visible`) or from July state frames where siblings agree, as each entry says.

**Header Nav Link** (`nav-link`)
- Text `#354153`, 16px / 600 / Pretendard, no fill, no padding
- Hover and pressed: fg `#0078ff`. The July capture holds 22 state frames on the header links of home, service, guide and fare, all `#0078ff`; the 2026-09-29 probe read the same on 예약하기
- Focus: the browser's default ring (`#005fcc`, outline-style auto, offset 1px), not brand (Tab 2, measured 2026-09-29)

**Place Search Field** (`search-input`)
- The input is transparent with `#354153` text, 16px / 400 / Pretendard, a 24px line box, no padding and no radius. The visible box is its wrapper: `#ffffff` with a `1px solid #e5e8ef` border and a 14px corner
- Hover: no visible change (measured 2026-09-29)
- Pressed and focus: the wrapper border turns `1px #99ceff`; nothing is drawn on the input (Tab 9, measured 2026-09-29). Focus also opens a place layer (제주예약, 닫기)

**Date-Time Chip** (`time-range-chip`)
- `#ffffff` fill, `1px solid #e5e8ef` border, 14px radius, padding 0 12px, 48px tall, 343px wide on home. The 2026-09-29 probe survey lists the same chip at 343px × 48px with the same radius and border
- No state sample. Its label element was not captured, so no text colour or type is declared

**City and Airport Tile** (`location-tile`)
- `#ffffff` fill, `1px solid #e5e8ef` border, 14px radius, 20px padding; 14 tiles at 300px × 90px and 24 at 300px × 66px; the city name is an `h3` in `#354153`, 16px / 600
- No hover or pressed value: the July frames move the border by one to five channel units (`#e4e8ef`, `#e4e7ef`, `#e1e6ef`, `#e0e6ef`) and no two siblings agree, which reads as transition frames rather than a settled state

**Jeju Entry Tile** (`jeju-entry-tile`, 2026-09-29 only)
- `#f9f9fb` fill, `1px solid #e5e8ef` border, 16px radius, 20px padding, 618px × 90px; label `#354153`, 16px / 600
- Hover and pressed: no visible change (probe tool plus a cross-check over all seven descendants, measured 2026-09-29)
- Focus: UNMEASURED. 300 Tab presses never reached it, because the place layer traps the walk
- The July capture has no 618px-wide tile. This is not the `region-list` item (see below)

**List Row Button** (`row-button`)
- Transparent, padding 14px 16px, 52px tall, 1248px wide; 18 rows on home, guide and fare. The button element computes `#354153` 16px / 400, but its label span was not captured, so no text colour or type is declared
- Pressed: bg `rgba(20,26,36,0.06)` and the radius goes from 0px to 14px. All 12 pressed frames on guide and fare agree (2026-07-12), and the fill is the same `rgba(20,26,36,0.06)` the floating button uses
- Hover and focus: not sampled

**Footer Link** (`footer-link`)
- Text `#697383`, 14px / 400 / Pretendard, no fill; 56 links on home, service, guide and fare
- Hover and pressed: fg `#354153`; all four sampled links on service and fare agree (2026-07-12). Focus: not sampled

**Floating Control, re-measured** (`floating-control`)
- Measured on /guide, not on home: on home the fixed wrapper stays at opacity 0 until the page scrolls, and the fixed probe tool reads the button there as `pointer-events: none` and `inert` (`probe-tool-fix.md`), so neither the pointer nor the Tab walk reaches it. The /guide button is the same component (44px × 44px, 48px radius, 11px padding, `#ffffff` / `#354153`, the three-layer `shadow.floating`)
- Hover: no visible change. Pressed: `::after` overlay `rgba(20,26,36,0.06)` plus `scale(0.95)` (44px renders 41.8px). Focus: the browser's default ring, not brand (Tab 18; all measured 2026-09-29)

**Region List Item, scope** (`region-list`)
- The July values (`#f9f9fb`, 12px radius, padding 24px 16px) match four `li` items on home in the July capture (300px × 98px, 14px gap). The 2026-09-29 probe's candidate, the 제주에서 빌리기 tile, is a different element (16px radius, 20px padding, a border) and is recorded above as `jeju-entry-tile`; its hover and pressed reads are not attached here. Whether the July items are still on the page was not re-measured. Keyboard focus for `region-list`: UNMEASURED (neither the July capture nor the 2026-09-29 Tab walk reached it)

**Search Button, re-measured** (`search-action`)
- Still `disabled=true` with `cursor: not-allowed` on 2026-09-29, so the probe's hover and pressed reads are its disabled rendering, not states, and it takes no keyboard focus. The enabled look needs a completed booking form, which was not used

Four controls have hover, pressed and keyboard focus all measured: the primary action, the floating control, the nav link and the place field. None of them draws an authored focus outline.

### `design.socar.kr` is a brand centre, not a component system

This reference's `ds:` block is typed `system` and points at `https://design.socar.kr/`. Opened in
a browser on 2026-09-19, that host publishes four pages — 브랜드 로고, 브랜드 에셋, 브랜드 표기 규정,
새로운 쏘카 — and its own title is 쏘카 브랜드 센터, the Socar Brand Centre. There is no component
index, and the one link that suggests otherwise, `/socar.design/`, redirects to the same root.

No roster is recorded because there is nothing to enumerate. The absence is the finding: SOCAR
publishes brand assets and naming rules at this address, not a component library, and the `ds`
type says otherwise.

### Patterns

- **Hero = booking form.** The page's main interaction lives above the fold as a horizontal strip of pickers (place, date-time, car-class). Marketing copy is secondary. The pattern is: *if you came here to book, the booking form is here.*
- **Article cards as soft promotion.** Below the booking strip, travel-content cards run horizontally — the secondary surface that converts non-intending visitors into trip-planners.
- **Region tiles as exploration.** "어디로 떠날까요?" exposes the catalog as a grid of city tiles — a familiar Korean e-commerce pattern (Coupang, Kakao) applied to mobility.
- **Footer as utility.** The footer carries terms, customer service phone, regulatory text, and app download badges. It is informational, not promotional — no email capture, no banner CTAs.

### States

| State | Treatment |
|---|---|
| **Empty (no recent reservations)** | Single Korean sentence in `#354153` body text: *"아직 이용 내역이 없어요"*. One secondary action linking to the booking flow. No illustration. |
| **Empty (no available cars in this location)** | One line in `#354153`: *"이 시간대에 이용할 수 있는 차가 없어요"* plus a suggested-action link to widen the time window. Never *"검색 결과가 없습니다"*. |
| **Loading (first paint)** | Skeleton blocks in the card grid at `#e5e8ef` (border-default color) over white. Card geometry preserved at exact radii (14–16px). |
| **Loading (booking submit)** | Inline spinner inside the primary CTA. Button width does not change. SOCAR Blue retained on the button surface; user cannot double-tap. |
| **Error (input validation)** | Inline below the field, single Korean sentence describing what was invalid and what would be valid (e.g. *"이용 종료 시간이 시작 시간보다 빨라요"*). Field border shifts to the FRAME alert color. |
| **Error (server / no availability)** | Modal or banner with one-sentence cause, one retry CTA, link to customer service. Never a generic *"문제가 발생했습니다"*. |
| **Success (reservation confirmed)** | Dedicated confirmation screen — not a toast. The reservation timeline, location, vehicle, and total fare laid out in a single readable column. Single primary CTA: *"확인"*. Money-moving events are never reduced to a toast. |
| **Success (small action, e.g. saved location)** | Brief 3s toast at the bottom of the viewport, dark background, white text, no emoji. |
| **Skeleton** | `#e5e8ef` blocks at exact card dimensions. Subtle shimmer. Fare amounts never render as skeletons — they show *"--"* until resolved. |
| **Hover (measured 2026-09-29)** | Header links recolour `#354153` → `#0078ff`; footer links `#697383` → `#354153` (July frames). The primary action, floating button, place field and 제주 tile show no visible change. |
| **Pressed (measured)** | Buttons shrink under a pale overlay: the primary action to `scale(0.92)` with `rgba(242,243,248,0.66)`, the floating button to `scale(0.95)` with `rgba(20,26,36,0.06)`; list rows take a `rgba(20,26,36,0.06)` fill with 14px corners (July frames). |
| **Focus (measured 2026-09-29)** | The place field's wrapper border turns `#99ceff`; the other reached controls show only the browser's default ring. No authored focus outline. |
| **Disabled (CTA, form incomplete)** | Search button drops to `#f2f3f8` background with `#b4bbcb` label — the verified default disabled state on the home. The geometry stays stable; only the color contrast changes. |
| **No connectivity** | Top-bar banner: *"인터넷 연결을 확인해 주세요"*. Last-known content stays visible. Critical actions (confirm reservation) are blocked until connectivity returns. |

## Do's and Don'ts

### Do
- Set body text and most headings in cool blue-grey #354153 on white #ffffff. The title in the top bar of a phone page is black
- Keep SOCAR Blue for the symbol, the icons of the booking fields, the main offer, buttons and what is chosen, and leave the rest of the chrome grey
- Keep cards and fields on the 12 / 14 / 16px ladder: 12px for offers and the search button, 14px for the booking fields and city tiles, 16px for cards of services, articles and cars
- Contain article cards with the single soft shadow rgba(0,0,0,0.1) 0 4px 8px and let it act as the border, rather than adding outlines
- Cap headings at the mobile-first scale (H1 26px/700, H2 22px/700, H3 16px/600) even on desktop, and separate hierarchy by size and weight, not by a darker color
- Render booking and payment confirmations as a dedicated single-column screen with one '확인' CTA, never reducing money-moving events to a toast

### Don't
- Spread SOCAR Blue across large background areas or general chrome — it must stay achromatic so the blue does the brand-flagging where it matters
- Reuse the #b4bbcb grey of a disabled label for active text, since it only measures ~2.5:1 on white and fails WCAG AA
- Introduce sharp-corner (0px) cards or fields, or chromatic shadow stacks on cards
- Swap Pretendard for a bespoke web display face or add letter-spacing to Korean text; the type voice comes from disciplined sizing with tracking left at normal
- Spread the small pictures and the pixel character everywhere: they were seen on services, offers and the AI helper, not in the lists of places and cars
- Write generic error copy like '검색 결과가 없습니다' or '문제가 발생했습니다', or put exclamation marks and emoji on booking, payment, or return surfaces

## Voice & Tone

SOCAR speaks like a service that has done this hundreds of millions of times and would rather get you to the car than make a moment of it. Calm Korean, short sentences, zero hedging — *"차가 필요할 땐, 쏘카"* ("When you need a car, SOCAR"), full stop. The tagline of the rebrand is *"소유를 줄여 삶의 여유를 더한다"* — *"reduce ownership, add life's ease"* ([abocado.kr](https://abocado.kr/brand_news/news_detail?no=52)). Both register the same posture: SOCAR is not selling adventure; it is removing friction from a thing you were going to do anyway.

| Context | Tone |
|---|---|
| Headlines | Declarative Korean. Short. Service-confirmation register, not marketing register. *"차가 필요할 땐, 쏘카"*, *"어디로 떠날까요?"* |
| Booking CTAs | Imperative verb form — `예약하기`, `검색`, `찾기`. Never `Get started`, never `Start your journey`. |
| Travel-content cards | One-line topical headlines ("5월 드라이브 코스 추천 2026 | 봄 당일치기 명소") — useful, dated, specific. No clickbait stacking. |
| Empty / error states | Should follow Korean fintech-app convention: explain the cause in one line, offer one action, never `오류가 발생했습니다`. |
| Legal / terms | Formal Korean `합니다` endings, regulator-readable. Same pattern as other Korean mobility platforms. |
| Customer-service surfaces | Direct, warm but procedural. Phone number visible in the footer. |

**Forbidden phrases.** *"Revolutionary"*, *"Game-changer"*, *"새로운 경험을 시작하세요"* as marketing decoration without an action attached, exclamation marks on routine CTAs, emoji on transactional surfaces (booking, payment, return). Travel-content cards may carry editorial color; the booking funnel may not.

## Governance

### Accessibility

- **Text contrast.** Body `#354153` on `#ffffff` measures ~9.4:1 — well above WCAG AAA for body text.
- **Contrast of a disabled label.** `#b4bbcb` on `#ffffff` measures ~2.5:1, below WCAG AA for normal text. Acceptable for a label that cannot be used; care needed if the same color is reused for active text. The prompt of an empty field is `placeholder`, a darker grey.
- **Focus states** (measured 2026-09-29 after real Tab presses): the home place field turns its wrapper border `#99ceff`; the header nav link, the guide primary action and the floating button show the browser's default ring (`#005fcc`, outline-style auto). No authored focus outline was found, and a pale `#99ceff` border on a white field is a weak cue. Region tiles and everything after the place field were not reached, because focusing the field opens a place layer that traps the Tab walk.
- **Korean as primary script.** All copy is set in Pretendard, which carries an explicit Korean glyph set — no fallback flicker, no width mismatch.
- **Touch targets.** Search button at 12px 18px padding plus 14px-font line height clears the 44×44px iOS recommendation. City tiles at 20px padding clear it comfortably.
- **Motion / reduced motion.** Not directly verified — should be added to the SOCAR Frame docs review before a strict claim is made.

---

### Known Gaps

- **Contrast, `primary-action`.** Text `#ffffff` on `#0078ff` measures 4.09:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `search-action`.** Text `#b4bbcb` on `#f2f3f8` measures 1.74:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
