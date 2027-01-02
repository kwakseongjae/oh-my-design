---
name: Toss Securities
colors:
  primary: '#3182f6'
  page-white: '#ffffff'
  foreground: '#1a1f29'
  body: '#4e5968'
  on-primary: '#ffffff'
  dialog-canvas: '#fbfcfd'
  canvas: '#f4f5f8'
  panel: '#fbfcfd'
  card-soft: '#f9fafb'
  notice-ground: '#f2f4f6'
  night: '#121317'
  phone-title: '#333d4b'
  question-ink: '#191f28'
  rising: '#de2b39'
  blue-deep: '#2272eb'
typography:
  compact:
    fontSize: 13px
    fontWeight: 600
    lineHeight: 20px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: menu triggers, numbers and rows
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 23.2px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: Public WTS body, tab, menu, and dialog copy (read 2026-07-13)
  marketing-heading:
    fontSize: 18px
    fontWeight: 700
    lineHeight: 28.8px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: title of a product on the page on investing
  post-text:
    fontSize: 15px
    fontWeight: 500
    lineHeight: 21.75px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: what a person writes in the feed
  tab-item:
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: tabs and side menu
  change:
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: change of a price or an index
  row-note:
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: opening hours, who buys and sells
  index-name:
    fontSize: 13px
    fontWeight: 500
    lineHeight: 13px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: name of an index
  marketing-hero:
    fontSize: 46px
    fontWeight: 700
    lineHeight: 59.8px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: first line of the page on investing
  marketing-statement:
    fontSize: 38px
    fontWeight: 700
    lineHeight: 53.2px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: statement of a part
  marketing-text:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 25.6px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: explanations
  marketing-legal:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 19.2px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: notices to investors
  products-title:
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36.4px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: the first title of the page on products, on a phone
  phone-opening:
    fontSize: 26px
    fontWeight: 700
    lineHeight: 37.7px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: the first title of the phone page of tossinvest.com
  phone-card-title:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 29px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: title of a card on that phone page
  phone-card-text:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 24.65px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: text of a card on that phone page
  list-title:
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: name of the list that is open in the stock picker
  products-lead:
    fontSize: 18px
    fontWeight: 600
    lineHeight: 28.8px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: the lines under the first title of the page on products
  question:
    fontSize: 17px
    fontWeight: 700
    lineHeight: 19.55px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: a question on the page on products
  notice:
    fontSize: 15px
    fontWeight: 700
    lineHeight: 21.75px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: the notice under the top bar of the trading site
  control:
    fontSize: 14px
    fontWeight: 600
    lineHeight: 16px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: words of the sign-in button on the trading site
  search-hint:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20.3px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: words in the search button on the trading site
  table-figure:
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    fontFamily: Toss Product Sans, IBM Plex Sans, Pretendard Variable, sans-serif
    use: figures in the table of the stock picker
rounded:
  compact-control: 7px
  primary: 8px
  menu: 12px
  dialog: 16px
  marketing-pill: 100px
spacing:
  xs: 4
  sm: 8
  md: 12
  lg: 14
  xl: 16
components:
  wts-primary-entry:
    type: button
    backgroundColor: '#3182f6'
    textColor: '#ffffff'
    rounded: 8px
    padding: 6px 12px
    height: 32px
    typography: 14px / 600 / 16px
    states: default, hover, pressed and keyboard focus read
    use: Public WTS compact primary link-action
    pressed: 'bg #2272eb, shadow none (:hover + :active)'
    focus: outline rgba(0, 12, 30, 0.8) solid 2px on :focus-visible
  investment-primary:
    type: button
    backgroundColor: '#3182f6'
    textColor: '#ffffff'
    rounded: 100px
    padding: 11px 14px
    height: 40px
    typography: 15px / 600 / 18px
    states: Seen at rest.
    use: Investment-products marketing primary action
  wts-selection-dialog:
    type: dialog
    backgroundColor: '#fbfcfd'
    textColor: '#4e5968'
    rounded: 16px
    size: 640px x 600px
    typography: 16px / 400 / 23.2px
    states: dialog-open observed
    use: Public WTS selection dialog container
  wts-tab:
    type: tab
    backgroundColor: transparent
    textColor: rgba(18, 31, 51, 0.47)
    rounded: 0px
    padding: 0px
    height: 36px
    typography: 16px / 400 / 18.4px
    selected: fg rgba(26, 31, 41, 0.89)
    hover: fg rgba(22, 31, 46, 0.61)
    pressed: fg rgba(22, 31, 46, 0.61)
    states: unselected rest, selected, hover, and pressed sampled; focus not sampled
    use: Public WTS tab
  wts-segmented-radio:
    type: toggle
    backgroundColor: transparent
    textColor: rgba(18, 31, 51, 0.47)
    rounded: 5px
    padding: 0px
    height: 24px
    typography: 16px / 400 / 18.4px
    checked: fg rgba(26, 31, 41, 0.89)
    hover: bg rgba(13, 25, 74, 0.02)
    pressed: bg rgba(7, 25, 76, 0.04)
    states: unchecked rest, checked, hover, and pressed sampled; focus not sampled
    use: Public WTS segmented radio option (role=radio)
  wts-content-card-link:
    type: card
    backgroundColor: transparent
    textColor: '#4e5968'
    rounded: 12px
    padding: 4px
    size: 248px x 176px
    typography: 16px / 400 / 23.2px
    hover: bg rgba(13, 25, 74, 0.02)
    pressed: bg rgba(7, 25, 76, 0.04)
    states: rest, hover, and pressed sampled; focus not sampled
    use: Public WTS content card link
  wts-nav-link:
    type: tab
    backgroundColor: transparent
    textColor: rgba(22, 31, 46, 0.61)
    rounded: 9px
    padding: 8px 12px
    height: 36px
    typography: 14px / 600 / 20px
    states: Seen at rest; it changes under the pointer, by how much was not settled.
    use: Public WTS top navigation link
  wts-menu-trigger:
    type: button
    backgroundColor: rgba(7, 25, 76, 0.04)
    textColor: rgba(26, 31, 41, 0.89)
    rounded: 7px
    padding: 4px 8px
    height: 28px
    typography: 13px / 600 / 20px
    shadow: rgba(0, 23, 51, 0.02) 0px 0px 0px 0.5px inset
    states: Seen at rest and opened.
    use: Public WTS compact menu trigger
  wts-expanded-menu:
    type: card
    backgroundColor: '#ffffff'
    textColor: '#4e5968'
    rounded: 12px
    size: 160px x 204px
    typography: 16px / 400 / 23.2px
    shadow: rgb(212, 217, 225) 0px 0px 0px 0.5px inset, 0 16px 24px -2px rgba(0,0,0,0.06), 0 8px 56px rgba(0,0,0,0.1)
    states: expanded and menu-open observed
    use: Public WTS expanded menu container
  wts-dialog-input:
    type: input
    backgroundColor: transparent
    textColor: rgba(0, 12, 30, 0.8)
    rounded: 0px
    padding: 0px
    height: 17px
    typography: 15px / 600 / 17.25px
    states: observed only inside the opened selection dialog; no pointer-state sample
    use: Text field inside the public WTS selection dialog; its visible frame belongs to a wrapper the capture did not sample
  investment-nav-link:
    type: tab
    backgroundColor: transparent
    textColor: rgba(253, 253, 255, 0.75)
    rounded: 0px
    padding: 0px 8px
    height: 14px
    typography: 14px / 600 / 14px
    hover: 'fg #3182f6'
    pressed: 'fg #3182f6'
    states: rest, hover, and pressed sampled on nine header controls; focus not sampled
    use: Investment-products header navigation link
  investment-secondary:
    type: button
    backgroundColor: rgba(2, 32, 71, 0.05)
    textColor: rgba(3, 18, 40, 0.7)
    rounded: 100px
    padding: 11px 14px
    height: 40px
    typography: 15px / 600 / 18px
    states: Seen at rest; it changes slightly under the pointer, by how much was not settled.
    use: Investment-products secondary pill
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
      surface: every text read on tossinvest.com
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

# Design System Inspiration of Toss Securities (토스증권)

## Overview

### Visual Theme & Atmosphere

A light and dense trading page: nearly white panels on pale grey, small bold type, and red and blue given to rise and fall.

Toss Securities is the brokerage of Toss. Its trading site for a computer, tossinvest.com, shows market figures, lists and charts before one signs in. There, thin lines part the rows, and the fills of controls are washes of dark blue so light that they are hardly seen. Menus, tabs and labels step down mostly by growing more transparent. On a phone the same address is a page that sends one to a computer, with large titles on soft grey cards. The page on products, a separate introduction, opens on near-black with a drawing in glass and metal.

- On the trading site a rise is red and a fall is blue; the main button has another, lighter blue.
- Menus and tabs of the trading site that are not chosen have nearly the same dark ink as the chosen one, only more transparent.
- The chosen tab on the trading site has a short dark line under its words, not a blue one.
- Controls on the trading site are small with small round corners; on the phone pages that were read, cards and buttons are large and much rounder.

This is our reading of the screens, not the company's own words.

Read signed out on 2 January 2027, a day on which the markets were closed: the home page and the stock picker of tossinvest.com on a desktop, and on a phone what the same address shows there and the page on products of home.tossinvest.com. Names of stocks, prices and figures of that day are left out. The app, accounts and orders were not read. Values with an earlier date are from July, October and December 2026.

### Primary tasks

- The products that the company presents are domestic and overseas stocks, ETFs, options and bonds.
- The trading site runs in a browser.
- The company's platform also has investment information and a community.

### Iconography & Imagery

The public WTS capture shows compact control and text-led UI; the expanded menu and dialog establish interaction containers but not a reusable icon family. The investment-products page uses product imagery and explanatory marketing content. No proprietary chart, illustration, or native-app icon system is promoted from this evidence.

### Brand Narrative

Toss Securities is a Korean securities company building an investment platform around the mission “To Empower Everyone with Investing.” Its official company page describes an aim to offer better investing experiences and access to opportunities in global capital markets.

The current public company narrative expands that scope from stock trading toward an inclusive platform for beginners and experts, with investment content, a social community, broader investment products, and WTS access. Its investment-products page makes the portfolio breadth concrete through domestic and overseas stocks, ETFs, U.S. stock options, and overseas bonds.

The company page also records current international expansion milestones, including a U.S. broker-dealer license in 2025. This is company context, not a claim about any uninspected product interface.

### Principles

1. **Opportunity should be broadly reachable.** The stated mission is to empower everyone with investing.
   *UI implication:* explain product choices and next actions without presuming expert knowledge.
2. **Global-market access should feel connected.** The company describes global products and WTS as access channels.
   *UI implication:* make market, product, and account context explicit rather than relying on implicit navigation.
3. **Technology should make investing easier.** The official narrative connects technology and AI with better decisions.
   *UI implication:* present information as decision support, not as a promise of outcomes.

### Personas

*These are official audience-scope archetypes, not user-research findings or synthetic satisfaction scores.*

- **Beginning investor:** the company explicitly names beginners among the people its inclusive platform should serve. Use plain explanations and visible product context.
- **Experienced investor:** the same platform is intended to include experts. Keep high-information paths available without representing unobserved native or authenticated UI as canonical.
- **Cross-market investor:** the official product range includes domestic and overseas investments. Make product and market boundaries explicit.

## Colors

- **Primary action** (`#3182f6`): observed on the public WTS compact primary action and the investment-products marketing CTA.
- **Canvas** (`canvas`): what the trading site stood on, on a desktop, on 2 January 2027: around the main panel, in the bars and under the watch list. The main panel itself is `panel`.
- **Page white** (`#ffffff`): the canvas of the trading site and of the marketing pages in the capture of 13 July 2026, called `canvas` here until January 2027. On 2 January 2027 it was the ground of the page on products of home.tossinvest.com and of the page that www.tossinvest.com shows on a phone.
- **Foreground** (`#1a1f29`): observed compact WTS foreground.
- **Supporting text** (`#4e5968`): observed WTS menu, dialog, and cross-surface supporting text.
- **On primary** (`#ffffff`): observed text on `#3182f6` actions.
- **Dialog canvas** (`#fbfcfd`): observed public WTS dialog container.

The capture of July 2026 did not establish colours for a rise and a fall. They were read on the trading site on 2 January 2027: `rising` for a rise and `blue-deep` for a fall. A dark trading canvas, an error colour and a success colour were not seen and stay absent. Hover and pressed treatments were measured as translucent navy washes and text-alpha steps, not as new opaque palette colors; the opaque state colours are `#3182f6` on the investment-products header links and `#2272eb` on the sign-in button.

### By role

**Grounds**
- `canvas` (`#f4f5f8`): ground of the trading site: around the main panel, in the bars at the top and the foot, under the watch list and the bar at the right
- `panel` (`#fbfcfd`): the main panel of the trading site
- `card-soft` (`#f9fafb`): cards of the phone page, the foot of the page on products
- `notice-ground` (`#f2f4f6`): ground of the notices to investors on the page on products
- `night` (`#121317`): the near-black opening of the page on products
- `rgba(13, 25, 74, 0.02)`: quiet boxes inside the main panel, such as the one with the dates of the week
- `rgba(7, 25, 76, 0.04)`: filters and the chosen list on the trading site
- `rgba(26, 122, 249, 0.09)`: a filter that is set, small labels beside a name

**Text**
- `rgba(26, 31, 41, 0.89)`: names, prices, the chosen menu on the trading site
- `rgba(22, 31, 46, 0.61)`: menus that are not chosen, heads of columns
- `rgba(18, 31, 51, 0.47)`: tabs that are not chosen
- `phone-title` (`#333d4b`): titles of the phone page
- `body` (`#4e5968`): text under the titles of the phone pages
- `question-ink` (`#191f28`): questions on the page on products

**Lines**
- `rgba(3, 31, 63, 0.09)`: lines between the rows of a list on the trading site

**Accents**
- `primary` (`#3182f6`): sign-in on the trading site, the main button of the phone page, a tip

**Status**
- `rising` (`#de2b39`): a rise on the trading site
- `blue-deep` (`#2272eb`): a fall on the trading site; also the words of a filter that is set, and the sign-in button under the pointer or pressed

## Typography

### Faces by surface and script

| Surface | Hangul | Latin and digits | Who says so |
|---|---|---|---|
| tossinvest.com, trading on the web | Toss Product Sans | Toss Product Sans | drawn 2026-12-29; also read 2026-07-13 |
| home.tossinvest.com, about investing | Toss Product Sans | Toss Product Sans | drawn 2026-12-29 (the English page, one Korean label) |
| Toss Securities inside the Toss app | not established here | not established here | see the Toss reference, which reads the design system of the app |

Toss presented the face as one made for the numbers and signs of finance, on phones, on computers and offline ([Simplicity 21](https://toss.im/simplicity-21/sessions/3-3)). On the trading page nearly every row is a number.

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `marketing-hero` | Toss Product Sans | 46px | 59.8px | 700 | normal | first line of the page on investing | 2026-12-29 |
| `marketing-statement` | Toss Product Sans | 38px | 53.2px | 700 | normal | statement of a part | 2026-12-29 |
| `marketing-heading` | Toss Product Sans | 18px | 28.8px | 700 | normal | title of a product on the page on investing | 2026-12-29 |
| `body` | Toss Product Sans | 16px | 23.2px | 400 | normal | Public WTS body, tab, menu, and dialog copy | 2026-07-13 |
| `marketing-text` | Toss Product Sans | 16px | 25.6px | 400 | normal | explanations | 2026-12-29 |
| `post-text` | Toss Product Sans | 15px | 21.75px | 500 | normal | what a person writes in the feed | 2026-12-29 |
| `tab-item` | Toss Product Sans | 14px | 20px | 600 | normal | tabs and side menu | 2026-12-29 |
| `compact` | Toss Product Sans | 13px | 20px | 600 | normal | menu triggers, numbers and rows | 2026-12-29 |
| `index-name` | Toss Product Sans | 13px | 13px | 500 | normal | name of an index | 2026-12-29 |
| `change` | Toss Product Sans | 12px | 16px | 600 | normal | change of a price or an index | 2026-12-29 |
| `row-note` | Toss Product Sans | 12px | 16px | 500 | normal | opening hours, who buys and sells | 2026-12-29 |
| `marketing-legal` | Toss Product Sans | 12px | 19.2px | 400 | normal | notices to investors | 2026-12-29 |

- The home page of the trading site is set mostly at 12 to 14px, above all 13px / 600 and 12px / 500: numbers in the lists are bold, notes medium. In the stock picker the figures of the table are 13px / 500, and the name of the open list is 18px / 700.
- The page on investing goes from 46px headlines to 12px notices, with a line height of 1.6 for reading.
- `body` is the July reading.

| Evidence class | Toss Securities status |
|---|---|
| **Official product-use** | Toss describes Toss Product Sans as its face for figures and products |
| **Live surface-use** | Toss Product Sans leads the stack of every text on the four pages read on 2 January 2027, two of tossinvest.com on a desktop, its phone page and the page on products of home.tossinvest.com; Tossface, the emoji face, comes second in the stack and was loaded on the home page of the trading site |
| **Official distributed asset** | Toss Product Sans is not given out: [Apps in Toss](https://developers-apps-in-toss.toss.im/faq.html) tells partners to use it through the TDS components |
| **Declared-only** | none |
| **Unresolved** | the app |

### Brand face, substitute, safe default

- **Brand face:** Toss Product Sans. Toss does not provide the files, not even to its partners.
- **Substitute for its Latin and digits, not the brand face:** IBM Plex Sans, 0.5% wider and as dark, or Manrope, 2% wider and rounder.
- **Substitute for its Hangul, not the brand face:** Pretendard Variable, 1.3% wider, or Asta Sans, 0.3% wider and on Google Fonts.
- **Safe default (not the brand face):** none listed.

## Layout

### Columns and margins

- www.tossinvest.com, 1440 wide: pictures covered 6% of the page when it was read
- www.tossinvest.com/screener, 1440 wide: pictures covered less than 1% of the page when it was read
- www.tossinvest.com, 390 wide: content 341px; 25px from the edge; 40px between blocks; pictures covered 36% of the page when it was read
- home.tossinvest.com/ko/investment-products, 390 wide: content 330px; 30px from the edge; 12px between blocks; pictures covered 13% of the page when it was read

### Pictures

- Drawing, in Card of the phone page; Opening of the page on products: Two kinds were read on the phone pages: flat drawings of the trading site on soft grey cards, and on the page on products solid objects in glass and metal, lit on near-black.

### Layout & Spacing

The observed public WTS uses compact 4px, 8px, 12px, and 16px spacing clusters; the investment-marketing CTA contributes a 14px horizontal inset. Treat this as a small observed set, not as a complete spacing scale. WTS has square-edged tabs, 7–8px compact controls, a 12px menu, and a 16px dialog; the 100px radius was read on the blue and the pale button of the marketing page in July 2026.

## Elevation & Depth

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.menu`: `0 16px 24px -2px rgba(0,0,0,0.06), 0 8px 56px rgba(0,0,0,0.1)`
- `shadow.dialog`: `0 12px 28px -4px rgba(0,0,0,0.12), 0 8px 56px -4px rgba(0,0,0,0.1)`

## Motion & Easing

No duration, easing, or transition token was measured in the supplied evidence. The captured hover, focus, pressed, menu, and dialog snapshots establish state presence only; they do not authorize a motion scale. Several state frames were caught mid-transition (fractional inset-shadow widths, text alpha that differs link to link), which shows that transitions exist but not their duration or easing. Keep any future motion specification separate until first-party computed transition evidence is available.

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Top bar of the trading site

On tossinvest.com on a desktop: the logo in black and four menus at the left, the chosen one darker; at the right a search button with the key to press in a small grey box, and the small blue sign-in button.

- part: 1040px × 52px · gap 24px · pushed apart after 3 · row
  - logo (combined): 70.1px × 18px
  - text "홈": tab-item · rgba(26, 31, 41, 0.89) · 29.9px after the one before
  - 3 × text "피드 | 주식 골라보기 | 내 계좌": tab-item · rgba(22, 31, 46, 0.61)
  - box: 200px × 32px · pad left 12px · gap 10px · row · fill rgba(2, 32, 71, 0.05) · line 1px solid rgba(2, 32, 71, 0.05) · corner 8px
    - icon (search, bold): 13px × 13px · #8f959e
    - box: 20px × 20px · content in the middle · row · fill rgba(2, 32, 71, 0.05) · corner 5px
      - text "/": 12px/700 line 17.4px · #8b95a1
    - text "를 눌러 검색하세요": search-hint · #6b7684 · 4px after the one before
  - box: 60.3px × 32px · content in the middle · row · fill primary · corner 8px · shadow rgba(0, 0, 0, 0) 0px 0px 0px 1px inset · 8px after the one before
    - text "로그인": control · #ffffff

### Tabs of the trading site

Tabs over the list on the home page of the trading site. The chosen one is dark with a short dark line under it, the others are fainter, and a hairline runs along the whole row. At the far right stands a small button that folds the summary, which the list leaves out.

- part: 1008px × 36px · pad 8px 695.9px 0px 0px · gap 6px · shadow rgba(0, 27, 55, 0.1) 0px -0.75px 0px 0px inset
  - row: full · gap 24px
    - text (tab): tab-item · rgba(26, 31, 41, 0.89)
    - text (tab): tab-item · rgba(18, 31, 51, 0.47)
    - text (tab): tab-item · rgba(18, 31, 51, 0.47)
  - rule: 63px × 2px · rgba(0, 12, 30, 0.8)

### Row of the watch list

In the list at the right of the trading site: the company's logo in a small tile with round corners and a tiny flag over its corner, the name, the price over its change, both set to the right, and a grey heart. The change is blue for a fall, as here, and red for a rise.

- part: 304px × 52px · pad 0px 12.5px 0px 12px · gap 8px · pushed apart after 2 · row · corner 10px
  - box: 30px × 30px · pad 7px 1px 1px 3.5px · row · fill rgba(7, 25, 76, 0.04)
    - icon (own shape): 25.5px × 22px · #010101
  - text (name of the stock): compact · rgba(26, 31, 41, 0.89)
  - column: plain
    - text (price now): compact · rgba(26, 31, 41, 0.89) · right
    - text (change of the day): row-note · blue-deep
  - icon (heart, fill): 15px × 13.5px · #b0b4bd
  - box: 14px × 10.5px · fill #ffffff · corner 1px · shadow rgb(255, 255, 255) 0px 0px 0px 0.5px · laid over at bottom 10px left 30px
    - icon (own shape): 13.5px × 10.5px · blue-deep

### Tip over the page

A blue box that lies over the home page of the trading site and points at something new: a bold line, two lines of text in white and a round button to close it. When the page opened, that button had a dark ring around it, which the list leaves out.

- part: 300px × 96px · corner 16px · shadow rgba(0, 27, 55, 0.1) 0px 0px 0px 1px inset
  - box: full × 96px · pad 12px 12px 16px 16px · gap 4px · fill primary · corner 16px
    - row: full · pushed apart
      - text (tip title): 14px/700 line 20px · #ffffff
      - box: 24px × 24px · content in the middle · row · fill rgba(2, 32, 59, 0.17) · corner round · shadow rgba(7, 25, 76, 0.04) 0px 0px 0px 1px inset
        - icon (x, bold): 9px × 9px · #ffffff
    - text (tip text): search-hint line 20px · #ffffff · 2 lines

### Button that adds a filter

In the stock picker of the trading site: a small button on a hardly visible wash, with a sign of sliders before the words.

- part: 81px × 28px · content in the middle · gap 6px · row · fill rgba(7, 25, 76, 0.04) · corner 7px · shadow rgba(0, 23, 51, 0.02) 0px 0px 0px 0.5px inset
  - icon (sliders-horizontal, bold): 13px × 13px · #4a505a
  - text "필터추가": compact · rgba(26, 31, 41, 0.89)

### Filter that is set

It stands to the right of the button that adds a filter and is as high as that one: a pale blue wash, blue words and a blue arrow. This one also shows a flag.

- part: 78.5px × 28px · content in the middle · gap 5px · row · fill rgba(26, 122, 249, 0.09) · corner 7px · shadow rgba(0, 23, 51, 0.02) 0px 0px 0px 0.5px inset
  - icon (own shape): 15px × 11px · #f44336
  - text "해외": compact · blue-deep
  - icon (chevron-down, bold): 11px × 6.5px · blue-deep · 7px after the one before

### Chosen list in the stock picker

One line of the lists at the left of the stock picker. The open one lies on a light wash with round corners; a small blue label may follow the name.

- part: 184px × 32px · pad 0px 82.3px 0px 10px · gap 4px · row · fill rgba(7, 25, 76, 0.04) · corner 8px · shadow rgba(13, 25, 74, 0.02) 0px 0px 0px 0.75px inset
  - text (name of the list): compact · rgba(26, 31, 41, 0.89)
  - box: 28.8px × 20px · content in the middle · row · fill rgba(26, 122, 249, 0.09) · corner 5px · shadow rgba(13, 25, 74, 0.02) 0px 0px 0px 0.75px inset
    - text "인기": row-note · blue-deep

### Bar at the foot of the phone page

What tossinvest.com shows at the foot of a phone: one line that asks to come by computer and a large blue button that copies the address. The bar fades into the page above it.

- part: 390px × 162px · pad 45.9px 20px 30px · gap 16px · fill linear-gradient(to top, rgb(255, 255, 255) 75%, rgba(0, 0, 0, 0))
  - text "PC로 접속해주세요": 15px/400 line 21.75px · question-ink · centre
  - box: full × 48px · content in the middle · row · fill primary · corner 16px · shadow rgba(0, 0, 0, 0) 0px 0px 0px 1px inset
    - text "토스증권 PC 링크 복사하기": 17px/600 line 20px · #ffffff

### Card of the phone page

A soft grey card with wide round corners on the phone page of tossinvest.com: a bold title on two lines, two lines of text, and a drawing of the trading site that runs to the edges.

- part: 341px × 436.8px · pad 32px 0px 3.2px · gap 7px · fill card-soft · corner 32px
  - text (card title): phone-card-title · phone-title · 2 lines · set in 32px 46px
  - text (card text): phone-card-text · body · 2 lines · set in 32px 46px
  - picture (drawing: chart window with a checklist, wide, by the company): full × 283.3px · ground #ffffff · 3.9px after the one before

### Opening of the page on products

On home.tossinvest.com on a phone: white title and two paler lines in the middle of a near-black ground, over a drawing of a glass window with a chart.

- part: 230px × 364px · gap 20px
  - text (page title): products-title · #ffffff · centre
  - text (lines under the title): products-lead · rgba(253, 253, 255, 0.75) · 2 lines · centre
  - picture (drawing: glass window with a chart, square, by the company): full × 230px · ground night

### Question on the page on products

A closed question on home.tossinvest.com on a phone: bold words on a very light wash with wide round corners, an arrow at the right. 10px to the one below.

- part: 298px × 71.1px · pad 0px 23px 0px 16px · pushed apart · row · fill rgba(0, 23, 51, 0.02) · corner 20px
  - text (question): question · question-ink · 2 lines
  - icon (chevron-down, bold): 10px × 6px · #4d5767

### Main button and field

- Button "로그인", the blue button at the right of the top bar of tossinvest.com, 60 × 32px, desktop: hover: fill blue-deep, shadow none; pressed: fill blue-deep, shadow none; focus: ring 2px solid rgba(0, 12, 30, 0.8) 2px away.

### Public WTS compact primary entry

**Default / focus / pressed**
- Background: `#3182f6`
- Text: `#ffffff`
- Radius: `8px`
- Padding: `6px 12px`
- Height: `32px`
- Font: `14px / 600 / 16px Toss Product Sans`
- Focus: the frame of July 2026 followed a mouse press and showed no change. In its state of keyboard focus, read on 2 January 2027, the button has a dark ring, 2px wide and 2px away.
- Pressed: the capture of July 2026 showed no change. On 16 October 2026 its pressed state had `#2272eb`; on 2 January 2027 it had that colour both pressed and under the pointer.
- Use: public WTS compact link-action at `home::[data-omd-capture="6"]`

### Investment-products marketing primary

**Default**
- Background: `#3182f6`
- Text: `#ffffff`
- Radius: `100px`
- Padding: `11px 14px`
- Height: `40px`
- Font: `15px / 600 / 18px Toss Product Sans`
- Use: investment-products marketing action at `surface-3::[data-omd-capture="11"]`

### Public WTS expanded menu

**Menu-open**
- Background: `#ffffff`
- Text: `#4e5968`
- Radius: `12px`
- Size: `160px x 204px`
- Shadow: `0 16px 24px -2px rgba(0,0,0,0.06), 0 8px 56px rgba(0,0,0,0.1)`
- Hairline: the computed box-shadow also opens with `rgb(212, 217, 225) 0px 0px 0px 0.5px inset`, which the shadow token leaves out
- Font: `16px / 400 / 23.2px Toss Product Sans`
- States: expanded and menu-open observed
- Use: public WTS menu container at `home::[data-omd-interaction-capture="menu-0-0"]`

### Public WTS selection dialog

**Dialog-open**
- Background: `#fbfcfd`
- Text: `#4e5968`
- Radius: `16px`
- Size: `640px x 600px`
- Shadow: `0 12px 28px -4px rgba(0,0,0,0.12), 0 8px 56px -4px rgba(0,0,0,0.1)`
- Font: `16px / 400 / 23.2px Toss Product Sans`
- States: dialog-open observed
- Use: public WTS dialog container at `home::[data-omd-interaction-capture="dialog-1-0"]`

### Public WTS tab

**Unselected / selected / hover / pressed**
- Background: transparent
- Text: `rgba(18, 31, 51, 0.47)` unselected; `rgba(26, 31, 41, 0.89)` selected
- Radius: `0px`
- Padding: `0px`
- Height: `36px`
- Font: `16px / 400 / 18.4px Toss Product Sans`
- Hover: text `rgba(22, 31, 46, 0.61)`
- Pressed: text `rgba(22, 31, 46, 0.61)`
- Use: public WTS tabs (`role=tab`) at `home::[data-omd-capture="13"]` and `home::[data-omd-capture="14"]`; selected sample `home::[data-omd-capture="12"]`

### Public WTS segmented radio

**Unchecked / checked / hover / pressed**
- Background: transparent
- Text: `rgba(18, 31, 51, 0.47)` unchecked; `rgba(26, 31, 41, 0.89)` checked
- Radius: `5px`
- Padding: `0px`
- Height: `24px`
- Font: `16px / 400 / 18.4px Toss Product Sans`
- Hover: fill `rgba(13, 25, 74, 0.02)`
- Pressed: fill `rgba(7, 25, 76, 0.04)`
- Use: `role=radio` options at `home::[data-omd-capture="18"]`, `"19"`, `"22"`, and `"23"`, which all record the same values; checked sample `home::[data-omd-capture="17"]`

### Public WTS content card link

**Rest / hover / pressed**
- Background: transparent
- Text: `#4e5968`
- Radius: `12px`
- Padding: `4px`
- Size: `248px x 176px`
- Font: `16px / 400 / 23.2px Toss Product Sans`
- Hover: fill `rgba(13, 25, 74, 0.02)`
- Pressed: fill `rgba(7, 25, 76, 0.04)`, the same wash the compact menu trigger carries at rest
- Use: content card link at `home::[data-omd-capture="11"]`

### Public WTS top navigation link

**Rest**
- Background: transparent
- Text: `rgba(22, 31, 46, 0.61)`
- Radius: `9px`
- Padding: `8px 12px`
- Height: `36px`
- Font: `14px / 600 / 20px Toss Product Sans`
- Use: top navigation links at `home::[data-omd-capture="2"]`, `"3"`, and `"4"`

### Public WTS compact menu trigger

**Rest / expanded**
- Background: `rgba(7, 25, 76, 0.04)`
- Text: `rgba(26, 31, 41, 0.89)`
- Radius: `7px`
- Padding: `4px 8px`
- Height: `28px`
- Font: `13px / 600 / 20px Toss Product Sans`
- Shadow: `rgba(0, 23, 51, 0.02) 0px 0px 0px 0.5px inset`
- States: the captured menu interaction expanded it (expanded, menu-open); no pointer-state frame was sampled for it
- Use: menu trigger at `home::[data-omd-capture="27"]`, which opened the expanded menu above

### Public WTS dialog text field

**Dialog-open**
- Background: transparent
- Text: `rgba(0, 12, 30, 0.8)`
- Radius: `0px`
- Padding: `0px`
- Height: `17px`
- Font: `15px / 600 / 17.25px Toss Product Sans`
- States: observed only inside the opened selection dialog; no pointer-state frame
- Use: text field at `home::[data-omd-interaction-capture="dialog-1-2"]`. The input element itself is borderless; its visible frame belongs to a wrapper the capture did not sample, so no field border or fill is claimed.

### Investment-products header navigation link

**Rest / hover / pressed**
- Background: transparent
- Text: `rgba(253, 253, 255, 0.75)`
- Radius: `0px`
- Padding: `0px 8px`
- Height: `14px`
- Font: `14px / 600 / 14px Toss Product Sans`
- Hover: text `#3182f6`
- Pressed: text `#3182f6`
- Use: eight header links, `surface-3::[data-omd-capture="1"]` through `"8"`, and the header button `"9"` record the same rest and state values. The light text implies a dark backdrop, but the backdrop's own fill was not part of the sampled elements and is not claimed.

### Investment-products secondary pill

**Rest**
- Background: `rgba(2, 32, 71, 0.05)`
- Text: `rgba(3, 18, 40, 0.7)`
- Radius: `100px`
- Padding: `11px 14px`
- Height: `40px`
- Font: `15px / 600 / 18px Toss Product Sans`
- Use: secondary pill at `surface-3::[data-omd-capture="13"]`, sharing the `css-f411df` class and 40px geometry with the blue primary

The entries from “Public WTS compact primary entry” down to here describe the capture of July 2026, except the two lines on focus and on the press of that first entry, which carry their own dates. The capture did not establish native-order, toast, error, disabled, or checkout variants. Focus frames exist for some of its controls, but the collector pressed the mouse before calling `.focus()`, so none of those frames is a keyboard `:focus-visible` measurement.

### States

| State | Evidence boundary |
|---|---|
| Focus | The state of keyboard focus of the blue button in the top bar of the trading site, read on 2 January 2027, has a dark ring, 2px wide and 2px away. The focus frames of July 2026 followed a mouse press, so no focus value is taken from them, and none is claimed for the other controls. |
| Hover | Measured: WTS tab text `rgba(18, 31, 51, 0.47)` → `rgba(22, 31, 46, 0.61)`; segmented radio and content card fill transparent → `rgba(13, 25, 74, 0.02)`; investment header links `rgba(253, 253, 255, 0.75)` → `#3182f6`. WTS top-navigation links and the investment secondary pill were sampled mid-transition, so no hover value is declared for them. The marketing primary has no hover frame (corrected 2026-09-29). |
| Pressed | Measured in July 2026: WTS tab text → `rgba(22, 31, 46, 0.61)`; segmented radio and content card fill → `rgba(7, 25, 76, 0.04)`, the wash the compact menu trigger carries at rest; investment header links → `#3182f6`. Measured on 2 January 2027: the blue button in the top bar → `#2272eb`, as under the pointer. The marketing primary has no pressed frame. |
| Expanded / menu-open | One public WTS menu interaction was expanded and recorded. |
| Dialog-open | One public WTS dialog interaction was opened and recorded. |
| Selected / unchecked | Public WTS tab and radio-like controls exposed selected and unchecked states: selected tab and checked radio text `rgba(26, 31, 41, 0.89)`, unselected and unchecked `rgba(18, 31, 51, 0.47)`. |
| Disabled | Not observed; no disabled token or variant is claimed. |
| Error | Not observed; no error token or variant is claimed. |
| Loading / skeleton | Not observed; no loading or skeleton token is claimed. |
| Empty / success | Not observed; no empty or success treatment is claimed. |

Live state probe, 2026-10-16 (`https://www.tossinvest.com/?focusedProductCode=A000660`), `wts-primary-entry`: pressed — bg #2272eb, shadow none; focus — outline rgba(0, 12, 30, 0.8) solid 2px.

## Voice & Tone

### Voice

The official corporate language is direct, inclusive, and opportunity-oriented: it frames the service around better investment experiences, access to global markets, and technology that makes investing easier. The samples below are original tone guidance, not verbatim Toss Securities copy.

- “See the choice clearly, then decide.”

| Attribute | Do | Don't |
|---|---|---|
| Inclusive | Explain options for a broad investor range. | Assume expertise or exclude beginners. |
| Direct | Name the product, market, and next action plainly. | Make a regulated choice sound effortless or guaranteed. |
| Useful | Pair a feature with the decision it supports. | Use market drama as decoration. |

The examples in §9 are illustrative paraphrases only; no tagline or customer promise is reproduced as official copy.

## Governance

### Usage Guidelines

#### Do

- Keep public WTS compact actions distinct from the 40px marketing pill.
- Use `#3182f6` with `#ffffff` for the observed primary action pairing.
- Preserve the recorded WTS container progression: 12px menu, 16px dialog.
- Use Toss Product Sans where the verified public web family is available; label unavailable specimens rather than substituting a system face as if it were Toss Product Sans.
- Limit interaction claims to the sampled states: WTS tab and segmented-radio hover and pressed, content-card hover and pressed, investment header-link hover and pressed, hover, press and keyboard focus of the blue button in the top bar, expanded/menu-open, and dialog-open. Keyboard focus was measured on that button alone.

#### Don't

- Reintroduce an unverified dark trading canvas. Red for a rise and blue for a fall were read on 2 January 2027; other market shades of the legacy snapshot stay out.
- Treat the corporate or investment-marketing page as proof of authenticated or native trading UI.
- Generalize the 100px marketing pill to WTS controls.
- Promote Tossface to the UI family merely because it is declared in the stack.
- Invent disabled, error, loading, toast, or checkout variants, or card treatments beyond the sampled content card link.

### Accessibility & Density

The public WTS samples use `#1a1f29` and `#4e5968` on light surfaces, while primary actions use `#ffffff` on `#3182f6`. The packet establishes visible selected and unselected tab/radio controls plus menu and dialog expansion, but it does not provide a full keyboard, screen-reader, contrast, disabled, error, or responsive audit. Retain the observed state distinction and perform a product-specific accessibility audit before extending it to account or order entry.

### Reference URLs

- Public WTS surface: https://www.tossinvest.com/?focusedProductCode=A000660
- Corporate context: https://home.tossinvest.com/en/corporate-info
- Investment-products marketing: https://home.tossinvest.com/en/investment-products
- Toss Product Sans context: https://toss.im/simplicity-21/sessions/3-3
- Tossface official repository: https://github.com/toss/tossface

### Known Gaps

- **Contrast, `wts-primary-entry`.** Text `#ffffff` on `#3182f6` measures 3.71:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `investment-primary`.** Text `#ffffff` on `#3182f6` measures 3.71:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
