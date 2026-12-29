---
name: Starbucks
colors:
  primary: '#00754a'
  band-hover: '#00422c'
  on-primary: '#ffffff'
  canvas: '#ffffff'
  band: '#006242'
  surface: '#f5f1eb'
  ink: '#000000'
  bar: '#f9f9f9'
  bar-edge: '#edebe9'
  link: '#006241'
  rewards-canvas: '#fffcf7'
  rewards-surface: '#f3e9d9'
  rewards-card: '#f1ece4'
  rewards-ink: '#2c3d28'
  rewards-text: '#474542'
  gold: '#cba258'
  reserve: '#171717'
  on-reserve: '#f7f0e4'
typography:
  title:
    fontSize: 24px
    fontWeight: 600
    lineHeight: 33.6px
    letterSpacing: '-0.24px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: title of a part of the home page
  lead:
    fontSize: 19px
    fontWeight: 400
    lineHeight: 33.25px
    letterSpacing: '-0.19px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: text under a title
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: '-0.16px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: links of the footer, text
  action:
    fontSize: 16px
    fontWeight: 600
    lineHeight: 19.2px
    letterSpacing: '-0.16px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: buttons in a part
  header-action:
    fontSize: 14px
    fontWeight: 600
    lineHeight: 16.8px
    letterSpacing: '-0.16px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: buttons of the header
  header-menu:
    fontSize: 14px
    fontWeight: 700
    lineHeight: 21px
    letterSpacing: 1.4px
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: capitals of the header
  note:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: '-0.16px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: end of the footer; conditions of Rewards
  page-title:
    fontSize: 28px
    fontWeight: 700
    lineHeight: 38.78px
    letterSpacing: '-0.16px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: title of the menu; heads of the Rewards page
  group:
    fontSize: 24px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: '-0.16px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: head of a group of the menu
  item:
    fontSize: 19px
    fontWeight: 400
    lineHeight: 28.5px
    letterSpacing: '-0.16px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: name of a kind of drink or food
  tab:
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19.5px
    letterSpacing: '-0.16px'
    fontFamily: SoDoSans, Plus Jakarta Sans, sans-serif
    use: bar above the menu
rounded:
  pill: 50px
  group: 24px
  card: 32px
  panel: 40px
spacing:
  button-y: 7
  button-x: 16
  lg: 24
  xl: 40
components:
  rewards-primary-action:
    type: button
    rounded: 50px
    padding: 7px 16px
    backgroundColor: '#00754a'
    textColor: '#ffffff'
    border: '1px solid #00754a'
    height: 35.2px
    typography: 16px / 600
    hover: no change seen
    pressed: no change seen
    focus: 'outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it'
    use: Join now on the Rewards page, the filled button in the green of the brand, 101.9px wide.
  text-link:
    type: button
    textColor: '#006241'
    padding: 0px
    height: 18px
    typography: 14px / 400
    hover: the underline goes
    pressed: the underline goes
    focus: 'outline 2px solid #00754a; outline-offset 1px'
    use: A link in running text, underlined at rest.
  outline-action:
    type: button
    rounded: 50px
    padding: 7px 16px
    textColor: '#00754a'
    border: '1px solid #00754a'
    height: 35.2px
    typography: 16px / 600
    hover: rgba(0, 117, 74, 0.1)
    pressed: rgba(0, 117, 74, 0.1); 5% smaller
    focus: 'outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it'
    use: Order now on the cream parts of the home page, 115.5px wide. On the green parts the same shape is white.
  band-action:
    type: button
    backgroundColor: '#006242'
    textColor: '#ffffff'
    border: '2px solid #ffffff'
    rounded: 50px
    padding: 2px 12px
    height: 41.3px
    typography: 19px / 300
    hover: '#00422c'
    pressed: '#00422c; rings of white, #00754a and white, 4px in all'
    focus: 'rings of white, #00754a and white, 4px in all'
    use: Start an order in the green band under the header, 150.4px wide.
  header-join:
    type: button
    rounded: 50px
    padding: 7px 16px
    backgroundColor: '#000000'
    textColor: '#ffffff'
    border: '1px solid #000000'
    height: 32.8px
    typography: 14px / 600
    hover: rgba(0, 0, 0, 0.7)
    pressed: rgba(0, 0, 0, 0.7); 5% smaller
    focus: 'outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it'
    use: Join now in the header, 93.3px wide.
  header-sign-in:
    type: button
    rounded: 50px
    padding: 7px 16px
    border: 1px solid rgba(0, 0, 0, 0.87)
    height: 32.8px
    typography: 14px / 600
    hover: rgba(0, 0, 0, 0.1)
    pressed: rgba(0, 0, 0, 0.1); 5% smaller
    focus: 'outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it'
    use: Sign in in the header, 78.5px wide; label rgba(0, 0, 0, 0.87).
  header-link:
    type: button
    padding: 0px
    height: 21px
    typography: 14px / 700
    hover: 'fg #00754a'
    pressed: 'fg #00754a'
    focus: 'outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it'
    use: 'MENU, REWARDS and the others in the header: capitals, tracking 1.4px, rgba(0, 0, 0, 0.9).'
  footer-link:
    type: button
    padding: 8px 0px
    height: 40px
    typography: 16px / 400
    hover: 'fg #000000'
    pressed: 'fg #000000'
    focus: 'outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it'
    use: Links of the footer, rgba(0, 0, 0, 0.58) at rest.
  menu-tab:
    type: button
    padding: 16px 0px
    height: 51.5px
    typography: 13px / 400
    hover: no change seen
    pressed: no change seen
    focus: 'outline 2px solid #00754a; outline-offset 1px'
    use: 'Menu, Featured, Previous and Favorites in the bar above the menu, on #f9f9f9.'
  status-card:
    type: card
    backgroundColor: '#006242'
    textColor: '#f7f0e4'
    rounded: 32px
    padding: 40px 24px 72px
    use: 'Green status, 411 by 654px. Gold status is the same card in #cba258 with #2c3d28 text, Reserve status in #171717 with #f7f0e4.'
  partner-card:
    type: card
    backgroundColor: '#f1ece4'
    textColor: '#474542'
    rounded: 32px
    padding: 24px
    use: A partner of Rewards, 411 by 282px.
  join-panel:
    type: card
    backgroundColor: '#f3e9d9'
    textColor: '#2c3d28'
    rounded: 40px
    padding: 40px
    use: Free to join, easy to get started, 1264px wide.
fonts:
  roles:
    sans: SoDoSans
  faces:
    SoDoSans:
      name: SoDo Sans
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: all text read on starbucks.com
      platforms:
        - web
      source: https://www.starbucks.com/
      distribution: none-asserted
      note: The name is the one in the style sheet of the site, which serves it in 400, 600 and 700. Who drew it was not established.
      substitutes:
        latin:
          family: Plus Jakarta Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: The same two-storey a and round bowls keep the friendly look. It is 3% narrower and a little lighter.
      alternatives:
        latin:
          - family: Be Vietnam Pro
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: As dark, so text keeps its colour. Its a has a single storey and it sets 2% wider.
---

# Design System Inspiration of Starbucks

## Overview

### Visual Theme & Atmosphere

The Starbucks site is a wall of warm halves. On 2026-12-29 the home page of starbucks.com stacks full-width parts, each half photograph and half colour: the house green `#006242` with white text, or a cream (`#f5f1eb`) with green text. The text is centred, short, and set in SoDo Sans; the button under it is a thin green outline. Above them all a green band asks the one question that matters in the morning: start an order. [Home](https://www.starbucks.com/)

Three greens share the work. `#006242` fills the green parts and the band under the header, with the button inside it. `#00754a` is the outline button, the filled button of the Rewards page and the focus ring. `#006241` is for the links in text. The Rewards page has a palette of its own around them: creams, a dark leaf green for headlines, gold and near-black for the higher levels.

**Key characteristics:**
- Full-width parts, half picture and half colour, without rounded corners
- Every button a full round with a thin edge, 33 to 41px high
- SoDo Sans throughout, tightened by 1%; capitals and wide tracking only in the header
- Cream in place of grey behind text
- Large round corners (24 to 40px) on the Rewards page only

### Primary tasks

- Start an order
- Look through the menu
- Join Rewards or sign in
- See what is new this season
- Find a café

### Brand Narrative

The home page follows the season: on 2026-12-29 it sold the last of the holiday drinks before the new year. [Home](https://www.starbucks.com/)

Membership is built on Stars. The Rewards page sets out three levels, Green, Gold from 500 Stars a year and Reserve from 2,500, each with its own colour and list of benefits. [Rewards](https://www.starbucks.com/rewards)

about.starbucks.com refused the reading on that day, so the history of the company is not told here.

### Principles

No design principles by Starbucks could be read. What the pages do, read on 2026-12-29:

1. **One drink, one part.** Each part has a title, one or two sentences and one button.
2. **The button takes its colour from its ground.** Green edge on cream, white edge on green, black in the white header.
3. **Status has a colour.** Green, gold and near-black tell the levels of Rewards apart before the text does.

### Personas

The pages speak to guests who order for now and to members of Rewards at three levels. No individual persona was verified.

## Colors

### Home and menu

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `primary` | `#00754a` | edge and label of the outline button; fill of Join now on the Rewards page; focus ring |
| `on-primary` | `#ffffff` | text on green |
| `band` | `#006242` | green parts, the band under the header and the button in it |
| `band-hover` | `#00422c` | Start an order on hover |
| `canvas` | `#ffffff` | page, header, footer |
| `surface` | `#f5f1eb` | cream parts |
| `ink` | `#000000` | Join now in the header; with alpha, the text of the menu and the footer |
| `bar` | `#f9f9f9` | bar above the menu; conditions of Rewards |
| `bar-edge` | `#edebe9` | line under that bar |

### Rewards

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `link` | `#006241` | links in text |
| `rewards-canvas` | `#fffcf7` | page |
| `rewards-surface` | `#f3e9d9` | first part, the panel to join |
| `rewards-card` | `#f1ece4` | cards of partners |
| `rewards-ink` | `#2c3d28` | headlines |
| `rewards-text` | `#474542` | text |
| `gold` | `#cba258` | card of Gold status |
| `reserve` | `#171717` | card of Reserve status |
| `on-reserve` | `#f7f0e4` | text on the green and the near-black card |

Text on white is black with alpha: `rgba(0, 0, 0, 0.87)` for heads and text, `rgba(0, 0, 0, 0.58)` for links of the footer and the kinds in the menu.

## Typography

### Faces by surface and script

| Surface | Latin | Who says so |
|---|---|---|
| starbucks.com, all three pages read | SoDo Sans | drawn by Chromium, 2026-12-29 |
| The app, cups and stores | not established | not read |

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `page-title` | SoDoSans | 28px | 38.78px | 700 | -0.16px | title of the menu; heads of the Rewards page | 2026-12-29 |
| `title` | SoDoSans | 24px | 33.6px | 600 | -0.24px | title of a part of the home page | 2026-12-29 |
| `group` | SoDoSans | 24px | 36px | 700 | -0.16px | head of a group of the menu | 2026-12-29 |
| `lead` | SoDoSans | 19px | 33.25px | 400 | -0.19px | text under a title | 2026-12-29 |
| `item` | SoDoSans | 19px | 28.5px | 400 | -0.16px | name of a kind of drink or food | 2026-12-29 |
| `body` | SoDoSans | 16px | 24px | 400 | -0.16px | links of the footer, text | 2026-12-29 |
| `action` | SoDoSans | 16px | 19.2px | 600 | -0.16px | buttons in a part | 2026-12-29 |
| `header-action` | SoDoSans | 14px | 16.8px | 600 | -0.16px | buttons of the header | 2026-12-29 |
| `header-menu` | SoDoSans | 14px | 21px | 700 | 1.4px | capitals of the header | 2026-12-29 |
| `note` | SoDoSans | 14px | 21px | 400 | -0.16px | end of the footer; conditions of Rewards | 2026-12-29 |
| `tab` | SoDoSans | 13px | 19.5px | 400 | -0.16px | bar above the menu | 2026-12-29 |

- Almost all text is tightened by about 1%. Only the capitals of the header open, by 1.4px.
- 600 is for titles and buttons of the home page, 700 for the heads of the menu and of Rewards, 400 for reading.
- The band under the header sets its button at 300, a weight the site does not serve; the page draws it in 400.

| Evidence class | Starbucks status |
|---|---|
| **Official product-use** | no page of Starbucks that names its typefaces was read |
| **Live surface-use** | SoDo Sans on the three pages read |
| **Official distributed asset** | none found |
| **Declared-only** | LanderTall, in the style sheet of the home page and not seen drawn |
| **Unresolved** | who drew SoDo Sans, and other faces of the brand |

### Brand face, substitute, safe default

- **Brand face:** SoDo Sans (`SoDoSans`). No licence for others and no public way to get it was found.
- **Substitute, not the brand face:** Plus Jakarta Sans: the same two-storey a and round bowls, 2.6% narrower and 8% lighter at 400. Be Vietnam Pro is as dark, 2.1% wider, with a single-storey a.
- The comparison was made at 400, 600 and 700.
- **Safe default (not the brand face):** none listed.

## Layout

Read at 1440px wide. The header is 100px high with the logo at the left. Parts of the home page fill the width, 420px high, split in two halves of 720px, with 32px of white between them; the green band is 110px high. On the Rewards page the content is 1264px wide and the three levels stand side by side as cards of 411px.

### Responsive Behavior

Only the desktop width of 1440px was read. How the header folds, and the sizes on a phone, are not known here.

## Elevation & Depth

The header and the footer have a faint shadow: `0px 1px 3px rgba(0, 0, 0, 0.1), 0px 2px 2px rgba(0, 0, 0, 0.06), 0px 0px 2px rgba(0, 0, 0, 0.07)`, turned upwards for the footer. Parts, cards and buttons have none.

## Motion & Easing

Read from the controls of the home page: buttons change in `0.25s`, ease, and shrink to 95% while pressed. Links in the header and the footer change at once. The movement of pictures was not read.

## Components

Read at 1440 by 1000px with a real pointer and the Tab key. The site shows a cookie panel that offers Agree or settings; neither was pressed, and the panel was hidden for the reading. No link was followed.

| Component | Height and corners | Padding and type | At rest |
|---|---|---|---|
| `rewards-primary-action` | 35.2px, corners 50px | 7px 16px; 16px / 600 | fill `#00754a`, label `#ffffff`, edge `1px solid #00754a` |
| `text-link` | 18px, square | 0px; 14px / 400 | no fill of its own, label `#006241` |
| `outline-action` | 35.2px, corners 50px | 7px 16px; 16px / 600 | no fill of its own, label `#00754a`, edge `1px solid #00754a` |
| `band-action` | 41.3px, corners 50px | 2px 12px; 19px / 300 | fill `#006242`, label `#ffffff`, edge `2px solid #ffffff` |
| `header-join` | 32.8px, corners 50px | 7px 16px; 14px / 600 | fill `#000000`, label `#ffffff`, edge `1px solid #000000` |
| `header-sign-in` | 32.8px, corners 50px | 7px 16px; 14px / 600 | no fill of its own, edge `1px solid rgba(0, 0, 0, 0.87)` |
| `header-link` | 21px, square | 0px; 14px / 700 | no fill of its own |
| `footer-link` | 40px, square | 8px 0px; 16px / 400 | no fill of its own |
| `menu-tab` | 51.5px, square | 16px 0px; 13px / 400 | no fill of its own |
| `status-card` | corners 32px | 40px 24px 72px | fill `#006242`, label `#f7f0e4` |
| `partner-card` | corners 32px | 24px | fill `#f1ece4`, label `#474542` |
| `join-panel` | corners 40px | 40px | fill `#f3e9d9`, label `#2c3d28` |

- `rewards-primary-action`: Join now on the Rewards page, the filled button in the green of the brand, 101.9px wide.
- `text-link`: A link in running text, underlined at rest.
- `outline-action`: Order now on the cream parts of the home page, 115.5px wide. On the green parts the same shape is white.
- `band-action`: Start an order in the green band under the header, 150.4px wide.
- `header-join`: Join now in the header, 93.3px wide.
- `header-sign-in`: Sign in in the header, 78.5px wide; label rgba(0, 0, 0, 0.87).
- `header-link`: MENU, REWARDS and the others in the header: capitals, tracking 1.4px, rgba(0, 0, 0, 0.9).
- `footer-link`: Links of the footer, rgba(0, 0, 0, 0.58) at rest.
- `menu-tab`: Menu, Featured, Previous and Favorites in the bar above the menu, on #f9f9f9.
- `status-card`: Green status, 411 by 654px. Gold status is the same card in #cba258 with #2c3d28 text, Reserve status in #171717 with #f7f0e4.
- `partner-card`: A partner of Rewards, 411 by 282px.
- `join-panel`: Free to join, easy to get started, 1264px wide.

---
**Verified:** 2026-12-29
**Tier 1 sources:** [home](https://www.starbucks.com/), [menu](https://www.starbucks.com/menu), [Rewards](https://www.starbucks.com/rewards); United States edition.
**Earlier text:** until this day the file held values worked out from descriptions. None was kept without being read.
**Conflicts unresolved:** none

### States

| Component | Hover | Pressed | Keyboard focus |
|---|---|---|---|
| `rewards-primary-action` | no change seen | no change seen | outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it |
| `text-link` | the underline goes | the underline goes | outline 2px solid #00754a; outline-offset 1px |
| `outline-action` | rgba(0, 117, 74, 0.1) | rgba(0, 117, 74, 0.1); 5% smaller | outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it |
| `band-action` | #00422c | #00422c; rings of white, #00754a and white, 4px in all | rings of white, #00754a and white, 4px in all |
| `header-join` | rgba(0, 0, 0, 0.7) | rgba(0, 0, 0, 0.7); 5% smaller | outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it |
| `header-sign-in` | rgba(0, 0, 0, 0.1) | rgba(0, 0, 0, 0.1); 5% smaller | outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it |
| `header-link` | fg #00754a | fg #00754a | outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it |
| `footer-link` | fg #000000 | fg #000000 | outline 2px solid #00754a; outline-offset 2px; a white band of 5px inside it |
| `menu-tab` | no change seen | no change seen | outline 2px solid #00754a; outline-offset 1px |

The filled Join now of the Rewards page did not change under the pointer. Disabled, sold-out and error states were not seen.

## Do's and Don'ts

### Do

- Split a part into a picture and a flat colour of the same height.
- Use #00754a for the outline button and the focus ring, and #006242 to fill a part.
- Put text on cream rather than on grey.
- Give buttons a full round and a thin edge.

### Don't

- Don't round the corners of the parts of the home page.
- Don't set headlines in capitals; only the header has them.
- Don't use gold or near-black outside the levels of Rewards.
- Don't use the greens as if they were one.

## Voice & Tone

Warm and brief, like a note on a board: a title with a wink ("One last toast before they go"), one or two sentences about how a drink tastes or how long it stays, and a plain button: Order now. Conditions of Rewards are long and exact, set small at the end. [Home](https://www.starbucks.com/) · [Rewards](https://www.starbucks.com/rewards)

## Agent Prompt Guide

- Button: `#00754a` edge of 1px and label, no fill, full round, 35px high, 7px 16px, 16px / 600; a 10% green fill on hover, 95% of its size while pressed.
- Part: 420px high, half picture, half `#f5f1eb` or `#006242`, text centred.
- Title: SoDo Sans 600, 24px / 33.6px, tracking -0.24px; text 19px / 33.25px.
- Focus: 2px `#00754a` outline, 2px away, with white between.

## Governance

### Known Gaps

- The history of the company is missing: about.starbucks.com refused the reading.
- The page of a single drink, the bag and the app were not read.
- The pages on a phone were not read.
