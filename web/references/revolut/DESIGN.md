---
name: Revolut
colors:
  primary: '#1f1f1f'
  on-primary: '#ffffff'
  canvas: '#ffffff'
  ink: '#1f1f1f'
  muted: '#717173'
  canvas-dark: '#000000'
  footer-dark: '#191c1f'
  muted-on-dark: '#c9c9cd'
  surface: '#f7f7f7'
  surface-dark: '#1c1c1e'
  link-on-dark: '#6fa0ff'
  accent: '#234fa6'
  danger: '#a90b1a'
  warning: '#774915'
  success: '#005f48'
typography:
  hero:
    fontSize: 87.5733px
    fontWeight: 500
    lineHeight: 87.5733px
    letterSpacing: '-2.08px'
    fontFamily: Aeonik Pro, Funnel Sans, sans-serif
    use: headline of the home page; the size follows the width of the window, this is it at 1440px
  section:
    fontSize: 51.7867px
    fontWeight: 500
    lineHeight: 51.7867px
    letterSpacing: '-0.6px'
    fontFamily: Aeonik Pro, Funnel Sans, sans-serif
    use: title of a part of a page, also read at 1440px
  title:
    fontSize: 24px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: '-0.24px'
    fontFamily: Aeonik Pro, Funnel Sans, sans-serif
    use: name of a plan, a question
  lead:
    fontSize: 18px
    fontWeight: 500
    lineHeight: 24px
    fontFamily: Aeonik Pro, Funnel Sans, sans-serif
    use: text under a headline
  label:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 22px
    fontFamily: Aeonik Pro, Funnel Sans, sans-serif
    use: buttons, header links, short captions
  page-title:
    fontSize: 58.0978px
    fontWeight: 500
    lineHeight: 58.0978px
    letterSpacing: '-1.2px'
    fontFamily: Aeonik Pro, Funnel Sans, sans-serif
    use: headline of the plans page and of Revolut Business, read at 1440px
  quote:
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: '-0.32px'
    fontFamily: Aeonik Pro, Funnel Sans, sans-serif
    use: a customer's words on the Business page
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: '-0.16px'
    fontFamily: Inter, sans-serif
    use: supporting text
  small:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: '-0.07px'
    fontFamily: Inter, sans-serif
    use: what a plan is for
  note:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.18px
    fontFamily: Inter, sans-serif
    use: conditions, sources and the footer
rounded:
  pill: 9999px
  card: 20px
  media: 25px
  row: 12px
spacing:
  sm: 8
  button-y: 10
  segment-x: 20
  button-x: 24
  md: 16
components:
  primary-action:
    type: button
    rounded: 9999px
    padding: 10px 24px
    height: 42px
    typography: 16px / 500
    backgroundColor: '#1f1f1f'
    textColor: '#ffffff'
    hover: 'opacity 0.85 under a #f7f7f7 layer at 8%'
    pressed: 'opacity 0.75 under a #f7f7f7 layer at 16%'
    focus: outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(66, 117, 219, 0.5) and a white line
    use: Download the app, the main button of the home page, 181.5px wide.
  header-sign-up:
    type: button
    rounded: 9999px
    padding: 10px 24px
    height: 42px
    typography: 16px / 500
    backgroundColor: '#ffffff'
    textColor: '#000000'
    hover: 'opacity 0.85 under a #080808 layer at 8%'
    pressed: 'opacity 0.75 under a #080808 layer at 16%'
    focus: outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line
    use: Sign up in the header, white on the picture, 102.9px wide.
  header-log-in:
    type: button
    rounded: 9999px
    padding: 10px 24px
    height: 42px
    typography: 16px / 500
    textColor: '#ffffff'
    hover: rgba(255, 255, 255, 0.06); opacity 0.85
    pressed: rgba(255, 255, 255, 0.06); opacity 0.75
    focus: outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line
    use: Log in in the header, beside Sign up.
  header-link:
    type: button
    textColor: '#ffffff'
    rounded: 50px
    padding: 8px 20px
    height: 38px
    typography: 16px / 500
    hover: rgba(0, 0, 0, 0.15); opacity 0.85
    pressed: rgba(0, 0, 0, 0.15); opacity 0.75
    focus: bg rgba(0, 0, 0, 0.15); outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(66, 117, 219, 0.5) and a white line
    use: Personal, Business, Kids & Teens and Company in the header.
  choice-chip:
    type: button
    rounded: 9999px
    padding: 10px 24px
    height: 42px
    typography: 16px / 500
    border: '2px solid #ffffff'
    textColor: '#ffffff'
    hover: rgba(255, 255, 255, 0.2); opacity 0.85
    pressed: opacity 0.8
    focus: outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line
    selected: 'bg #ffffff; fg #000000; no edge; padding 10px 26px'
    use: Adventure, Wedding and the other subjects over a full-width picture. The chips not chosen are filled rgba(255, 255, 255, 0.1). Hover and pressed were read on a chip not chosen.
  business-primary:
    type: button
    rounded: 9999px
    padding: 10px 24px
    height: 42px
    typography: 16px / 500
    backgroundColor: '#ffffff'
    textColor: '#000000'
    hover: 'opacity 0.85 under a #080808 layer at 8%'
    pressed: 'opacity 0.75 under a #080808 layer at 16%'
    focus: outline 2px solid rgba(111, 160, 255, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line
    use: Open a bank account, the main button of Revolut Business, 204.9px wide on black.
  business-secondary:
    type: button
    rounded: 9999px
    padding: 10px 24px
    height: 46px
    typography: 16px / 500
    border: '2px solid #ffffff'
    textColor: '#ffffff'
    hover: 'opacity 0.85 under a #ffffff layer at 5%'
    pressed: 'opacity 0.75 under a #ffffff layer at 10%'
    focus: outline 2px solid rgba(111, 160, 255, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line
    use: Speak to Sales, beside it.
  question-row:
    type: button
    textColor: '#ffffff'
    rounded: 12px
    padding: 24px 0px
    height: 80px
    typography: 24px / 500
    hover: no change seen
    pressed: no change seen
    focus: outline 2px solid rgba(111, 160, 255, 0.5); outline-offset 2px
    use: A question of the Business page, 1000px wide. Not opened.
  figure-card:
    type: card
    backgroundColor: '#1c1c1e'
    rounded: 20px
    padding: 24px
    use: A figure and its explanation on the Business page, on black; no edge and no shadow.
  plan-column:
    type: card
    backgroundColor: '#f7f7f7'
    textColor: '#1f1f1f'
    rounded: 20px
    padding: 0px 16px
    use: 'A column of the table of plans: one rounded block of cells, the text 12px Inter.'
  plan-card:
    type: card
    backgroundColor: '#000000'
    textColor: '#ffffff'
    rounded: 20px
    padding: 24px 24px 0px
    use: Standard, Plus and Premium on the dark foot of the page, 312px wide; Metal and Ultra stand below them and are wider.
fonts:
  roles:
    display: Aeonik Pro
    ui: Aeonik Pro
    body: Inter
  faces:
    Aeonik Pro:
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: headlines, lead text and buttons of revolut.com
      platforms:
        - web
      source: https://cotypefoundry.com/our-fonts/aeonik/
      licence: commercial, sold by CoType Foundry
      distribution: commercial
      note: By Mark Bloom and Joe Leadbeater; CoType calls it a neo-grotesque with a geometric skeleton. The site declares Aeonik Pro in 500 and 700; 500 is the only weight seen drawn.
      substitutes:
        latin:
          family: Funnel Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: The same round bowls, flat ends and two-storey a. It sets 1% narrower and a little lighter.
      alternatives:
        latin:
          - family: Host Grotesk
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: Closer in its heavy, wide look at headline sizes. It sets 2% wider, with slightly smaller letters.
    Inter:
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: small text, notes and the footer of revolut.com
      platforms:
        - web
      source: https://github.com/rsms/inter
      licence: OFL-1.1
      distribution: public
      note: Revolut serves the variable file of Inter 4.2 from its own domain.
---

# Design System Inspiration of Revolut

## Overview

### Visual Theme & Atmosphere

Revolut's website sells a bank with big, calm type on photographs. On 2026-12-29 the home page opens with one full-width picture, a headline of 87.6px in Aeonik Pro, one sentence and one black round button. Below it, parts alternate between white and pure black, each with a headline of 51.8px and little else. The palette of the pages is black, white and four greys; the accent blue shows in links on black and in the ring around a focused control. [Home](https://www.revolut.com/)

The numbers do the persuading. Rates, limits and conditions are set small, in Inter at 12px, and there are many of them: a bank has to say them, and Revolut puts them under the part they belong to. The Business page keeps the same type and buttons on an all-black ground. The app was not read; it is behind a sign-in, and nothing here describes it.

**Key characteristics:**
- Aeonik Pro at 500 for everything large, with tracking that tightens as the size grows
- Inter for small text, slightly opened at 12px
- Every button a full round, 42px high, 16px / 500
- `#1f1f1f` for ink and the main button on white, `#ffffff` for the button on black
- No shadow on any card or button read; parts are told apart by black, white and `#f7f7f7`

### Primary tasks

- Download the app and open an account
- Compare the plans and what each costs
- Move a salary to Revolut
- Open a business account or talk to sales

### Brand Narrative

Revolut describes itself as building the world's first truly global bank, with the goal of giving people and businesses more control over their money. Its About page names more than 85 million personal customers, more than 800,000 business customers and more than 30 countries where it operates as a bank. Martin Gilbert chairs the board. [About](https://www.revolut.com/about/), read on 2026-12-29.

The site speaks to three groups at the top of every page: Personal, Business, and Kids & Teens. The headline of the home page, "Banking & Beyond", covers all of them; the Business page answers with "This is business banking". [Home](https://www.revolut.com/) · [Business](https://www.revolut.com/business/)

### Principles

Revolut publishes no design principles that were found. What the pages do, read on 2026-12-29:

1. **One message to a screen.** A part has a headline, a sentence and one or two buttons.
2. **Conditions stay near the promise.** Rates carry a footnote mark, and the note stands at the end of the same page at 12px.
3. **One shape for every action.** Buttons, chips and header links are all full rounds; colour and fill say which comes first.

### Personas

The site names its groups itself: personal customers, businesses, and children and teenagers with their parents. No individual persona was verified.

## Colors

### Pages on white

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `primary` | `#1f1f1f` | fill of Download the app; `--rui-color-black` |
| `on-primary` | `#ffffff` | its label |
| `canvas` | `#ffffff` | page and white parts |
| `ink` | `#1f1f1f` | headlines and text on white; `--rui-color-foreground` |
| `muted` | `#717173` | supporting text on white and on black; `--rui-color-grey-50` |
| `surface` | `#f7f7f7` | the table of plans; `--rui-color-grouped-background` |

### Parts on black

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `canvas-dark` | `#000000` | savings, investing and the whole Business page |
| `surface-dark` | `#1c1c1e` | cards with a figure on the Business page |
| `footer-dark` | `#191c1f` | the foot of every page |
| `muted-on-dark` | `#c9c9cd` | text of the foot; `--rui-color-grey-20` |
| `link-on-dark` | `#6fa0ff` | Read more customer stories; at half strength also the focus ring on black |

### Named in the style sheet

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `accent` | `#234fa6` | `--rui-color-accent`; seen at half strength in the focus ring |
| `danger` | `#a90b1a` | `--rui-color-danger`, not seen drawn |
| `warning` | `#774915` | `--rui-color-warning`, not seen drawn |
| `success` | `#005f48` | `--rui-color-success`, not seen drawn |

The style sheet names a wider set for the products (`--rui-color-*`: greens, pinks, purples, and colours of each plan). None was seen on the three pages, so none is listed. Text over pictures is `#ffffff`; captions on white are `rgba(31, 31, 31, 0.8)`.

## Typography

### Faces by surface and script

| Surface | Latin | Who says so |
|---|---|---|
| revolut.com, headlines, lead text and buttons | Aeonik Pro | drawn by Chromium, 2026-12-29, on three pages |
| revolut.com, small text and the footer | Inter | the same |
| Footnotes of the plans page | the device's own face, `-apple-system` first | the same |
| The app | not established | behind a sign-in |

The site serves its own files of both faces. Aeonik Pro is declared at 500 and 700 and was seen drawn at 500 only.

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `hero` | Aeonik Pro | 87.5733px | 87.5733px | 500 | -2.08px | headline of the home page; the size follows the width of the window, this is it at 1440px | 2026-12-29 |
| `page-title` | Aeonik Pro | 58.0978px | 58.0978px | 500 | -1.2px | headline of the plans page and of Revolut Business, read at 1440px | 2026-12-29 |
| `section` | Aeonik Pro | 51.7867px | 51.7867px | 500 | -0.6px | title of a part of a page, also read at 1440px | 2026-12-29 |
| `quote` | Aeonik Pro | 32px | 38px | 500 | -0.32px | a customer's words on the Business page | 2026-12-29 |
| `title` | Aeonik Pro | 24px | 28px | 500 | -0.24px | name of a plan, a question | 2026-12-29 |
| `lead` | Aeonik Pro | 18px | 24px | 500 | normal | text under a headline | 2026-12-29 |
| `label` | Aeonik Pro | 16px | 22px | 500 | normal | buttons, header links, short captions | 2026-12-29 |
| `body` | Inter | 16px | 24px | 400 | -0.16px | supporting text | 2026-12-29 |
| `small` | Inter | 14px | 22px | 400 | -0.07px | what a plan is for | 2026-12-29 |
| `note` | Inter | 12px | 18px | 400 | 0.18px | conditions, sources and the footer | 2026-12-29 |

- Large text is always 500. Size and black against white make the order, not weight.
- Tracking tightens with size: -0.24px at 24px, -0.6px at 51.8px, -2.08px at 87.6px; Inter opens by 0.18px at 12px.
- The three largest sizes follow the width of the window. The numbers are what they were at 1440px.

| Evidence class | Revolut status |
|---|---|
| **Official product-use** | no page of Revolut that names its typefaces was found |
| **Live surface-use** | Aeonik Pro and Inter on the three pages read |
| **Official distributed asset** | none by Revolut. Aeonik is sold by [CoType](https://cotypefoundry.com/our-fonts/aeonik/), Inter is free |
| **Unresolved** | the app |

### Brand face, substitute, safe default

- **Brand faces:** Aeonik Pro, which CoType sells, and Inter, which its author publishes under the SIL Open Font License 1.1 and can be installed as itself.
- **Substitute for Aeonik Pro, not the brand face:** Funnel Sans: round bowls and flat ends like Aeonik's, 1.2% narrower and 3% lighter. Host Grotesk is heavier in look, 1.8% wider, with letters 3% smaller.
- The comparison was made at 500, the weight the site uses.
- **Safe default (not the brand face):** none listed.

## Layout

Read at 1440px wide. The content stands in a column of 1000px (`--website-layout-max-width`) with twelve parts and gaps of 16px; the header is 72px high. A part on black fills the window: 1000px high at this size. On the dark foot three cards of plans stand in a row, 312px wide, with two wider ones below; the table of plans has one block of cells per plan.

### Responsive Behavior

Only the desktop width of 1440px was read. How the header folds, and the sizes on a phone, are not known here.

## Elevation & Depth

The cards, buttons and parts that were read have no shadow. The style sheet defines one for the site (`--website-shadow-level-5`), which was not seen drawn on them.

## Motion & Easing

Read from the buttons on 2026-12-29: fill, text colour and opacity change in `0.3s` with `cubic-bezier(0.15, 0.5, 0.5, 1)`, the focus ring in `0.2s` with `cubic-bezier(0.4, 0.3, 0.8, 0.6)`. The movement of pictures and numbers on the page was not read.

## Components

Read at 1440 by 1000px with a real pointer and the Tab key, optional cookies refused. No link was followed.

| Component | Height and corners | Padding and type | At rest |
|---|---|---|---|
| `primary-action` | 42px, corners 9999px | 10px 24px; 16px / 500 | fill `#1f1f1f`, label `#ffffff` |
| `header-sign-up` | 42px, corners 9999px | 10px 24px; 16px / 500 | fill `#ffffff`, label `#000000` |
| `header-log-in` | 42px, corners 9999px | 10px 24px; 16px / 500 | no fill of its own, label `#ffffff` |
| `header-link` | 38px, corners 50px | 8px 20px; 16px / 500 | no fill of its own, label `#ffffff` |
| `choice-chip` | 42px, corners 9999px | 10px 24px; 16px / 500 | no fill of its own, label `#ffffff`, edge `2px solid #ffffff` |
| `business-primary` | 42px, corners 9999px | 10px 24px; 16px / 500 | fill `#ffffff`, label `#000000` |
| `business-secondary` | 46px, corners 9999px | 10px 24px; 16px / 500 | no fill of its own, label `#ffffff`, edge `2px solid #ffffff` |
| `question-row` | 80px, corners 12px | 24px 0px; 24px / 500 | no fill of its own, label `#ffffff` |
| `figure-card` | corners 20px | 24px | fill `#1c1c1e` |
| `plan-column` | corners 20px | 0px 16px | fill `#f7f7f7`, label `#1f1f1f` |
| `plan-card` | corners 20px | 24px 24px 0px | fill `#000000`, label `#ffffff` |

- `primary-action`: Download the app, the main button of the home page, 181.5px wide.
- `header-sign-up`: Sign up in the header, white on the picture, 102.9px wide.
- `header-log-in`: Log in in the header, beside Sign up.
- `header-link`: Personal, Business, Kids & Teens and Company in the header.
- `choice-chip`: Adventure, Wedding and the other subjects over a full-width picture. The chips not chosen are filled rgba(255, 255, 255, 0.1). Hover and pressed were read on a chip not chosen.
- `business-primary`: Open a bank account, the main button of Revolut Business, 204.9px wide on black.
- `business-secondary`: Speak to Sales, beside it.
- `question-row`: A question of the Business page, 1000px wide. Not opened.
- `figure-card`: A figure and its explanation on the Business page, on black; no edge and no shadow.
- `plan-column`: A column of the table of plans: one rounded block of cells, the text 12px Inter.
- `plan-card`: Standard, Plus and Premium on the dark foot of the page, 312px wide; Metal and Ultra stand below them and are wider.

---
**Verified:** 2026-12-29
**Tier 1 sources:** [home](https://www.revolut.com/), [plans](https://www.revolut.com/our-pricing-plans/), [Revolut Business](https://www.revolut.com/business/), [About](https://www.revolut.com/about/); United Kingdom edition.
**Earlier text:** until this day the file held values worked out from a description, among them buttons with 14px 32px of padding and a palette of twenty colours. None of them was kept without being read.
**Conflicts unresolved:** none

### States

| Component | Hover | Pressed | Keyboard focus |
|---|---|---|---|
| `primary-action` | opacity 0.85 under a #f7f7f7 layer at 8% | opacity 0.75 under a #f7f7f7 layer at 16% | outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(66, 117, 219, 0.5) and a white line |
| `header-sign-up` | opacity 0.85 under a #080808 layer at 8% | opacity 0.75 under a #080808 layer at 16% | outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line |
| `header-log-in` | rgba(255, 255, 255, 0.06); opacity 0.85 | rgba(255, 255, 255, 0.06); opacity 0.75 | outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line |
| `header-link` | rgba(0, 0, 0, 0.15); opacity 0.85 | rgba(0, 0, 0, 0.15); opacity 0.75 | bg rgba(0, 0, 0, 0.15); outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(66, 117, 219, 0.5) and a white line |
| `choice-chip` | rgba(255, 255, 255, 0.2); opacity 0.85 | opacity 0.8 | outline 2px solid rgba(35, 79, 166, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line |
| `business-primary` | opacity 0.85 under a #080808 layer at 8% | opacity 0.75 under a #080808 layer at 16% | outline 2px solid rgba(111, 160, 255, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line |
| `business-secondary` | opacity 0.85 under a #ffffff layer at 5% | opacity 0.75 under a #ffffff layer at 10% | outline 2px solid rgba(111, 160, 255, 0.5); outline-offset 2px; inside, 2px rgba(111, 160, 255, 0.5) and a black line |
| `question-row` | no change seen | no change seen | outline 2px solid rgba(111, 160, 255, 0.5); outline-offset 2px |

A button does two things at once on hover: the whole button goes to 85% and a thin layer of the opposite tone lies over the fill. Disabled, loading and error states were not seen.

## Do's and Don'ts

### Do

- Set large text in Aeonik Pro at 500 where it is licensed, or in Funnel Sans named as its substitute.
- Give every action the same full round, 42px high.
- Change the ground from white to black to start a new subject.
- Set conditions at 12px in Inter, close to the promise they limit.

### Don't

- Don't set headlines in bold; the site has none.
- Don't add shadows to cards; tell them apart by their fill.
- Don't use the product colours of the style sheet as page colours.
- Don't describe the app from these pages.

## Voice & Tone

Short and sure of itself. Headlines are half a sentence ("Your salary, reimagined"), the text under them one or two plain sentences, and buttons name the act: Download the app, Move your salary, Open a bank account. Conditions are written out in full, in the third person. [Home](https://www.revolut.com/)

## Agent Prompt Guide

- Main button on white: `#1f1f1f`, white label, full round, 42px high, 10px 24px, 16px / 500. On black: `#ffffff` with a black label. Second button on black: 2px white edge, no fill.
- Headline: Aeonik Pro 500, line height 1, tightened; 52px for a part, 58px for a page, 88px for the first screen.
- Ground: white, then `#000000` for the next subject; grouped cells on `#f7f7f7` with 20px corners.
- Small print: Inter 12px / 18px, tracking 0.18px.

## Governance

### Known Gaps

- The app, its colours and its states are not described here.
- The page on a phone was not read.
- The product colours of the style sheet are named above but were not seen in use.
