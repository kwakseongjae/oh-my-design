---
name: Claude (Anthropic)
colors:
  primary: '#c96442'
  parchment: '#f5f4ed'
  surface: '#ffffff'
  foreground: '#141413'
  muted: '#5e5d59'
  surface-dark: '#30302e'
  hairline: '#f0eee6'
  warm-sand: '#e8e6dc'
  canvas: '#faf9f5'
  field-dark: '#262624'
  faint: '#87867f'
  footer-note: '#b0aea5'
  edge: '#d1cfc5'
  edge-soft: '#dedcd1'
  edge-dark: '#3d3d3a'
  clay: '#c6613f'
typography:
  display:
    fontSize: 64px
    fontWeight: 500
    lineHeight: 1.1
    use: Observed Claude public-route h1
  heading:
    fontSize: 52px
    fontWeight: 500
    lineHeight: 1.2
    use: Observed Claude public-route h2
  body:
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.6
    use: Repeated public-route body and list text
  control:
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
    use: Observed public-route button and input text
  opening-title:
    fontSize: 56px
    fontWeight: 400
    lineHeight: 64.4px
    fontFamily: Noto Sans KR, Georgia, serif
    use: the opening title of claude.com on a desktop, Korean page
  plan-name:
    fontSize: 23.56px
    fontWeight: 500
    lineHeight: 25.92px
    fontFamily: Noto Sans KR, Georgia, serif
    use: name of a plan on a phone, claude.com
  plan-price:
    fontSize: 22.13px
    fontWeight: 600
    lineHeight: 35.4px
    fontFamily: Noto Sans KR, system-ui, sans-serif
    use: price of a plan on a phone, claude.com
  plan-line:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 27.2px
    fontFamily: Noto Sans KR, system-ui, sans-serif
    use: line under the name of a plan, claude.com
  opening-line:
    fontSize: 18px
    fontWeight: 400
    lineHeight: 24.75px
    fontFamily: Noto Sans KR, Georgia, serif
    use: the line under the opening title of claude.com
  button:
    fontSize: 17px
    fontWeight: 500
    lineHeight: 17px
    fontFamily: Noto Sans KR, system-ui, sans-serif
    use: words of the main button of claude.com
  sign-up-button:
    fontSize: 17px
    fontWeight: 500
    lineHeight: 25.5px
    fontFamily: anthropicSans, anthropicSans Fallback, system-ui, sans-serif
    use: words of the black button in the sign-up card of claude.com
  sign-up-button-quiet:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 25.5px
    fontFamily: anthropicSans, anthropicSans Fallback, system-ui, sans-serif
    use: words of the pale buttons around the sign-up card of claude.com
  field-text:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 28.9px
    fontFamily: Noto Sans KR, system-ui, sans-serif
    use: words in the search field of the customer stories, claude.com
  menu:
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    fontFamily: Noto Sans KR, system-ui, sans-serif
    use: top menu and lists of the plan cards on claude.com, Korean page
  list-strong:
    fontSize: 15px
    fontWeight: 600
    lineHeight: 24px
    fontFamily: Noto Sans KR, system-ui, sans-serif
    use: bold words in the list of a plan card, claude.com
  switch:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 12px
    letterSpacing: 0.12px
    fontFamily: Noto Sans KR, system-ui, sans-serif
    use: words of the plan switch on claude.com
  small-note:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 19.2px
    letterSpacing: 0.12px
    fontFamily: Noto Sans KR, system-ui, sans-serif
    use: notes under a price, links of the footer on claude.com
  placeholder:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16.8px
    fontFamily: Noto Sans KR, system-ui, sans-serif
    use: words in the empty footer field of claude.com
  statement-strong:
    fontSize: 25px
    fontWeight: 600
    lineHeight: 32.5px
    letterSpacing: '-0.25px'
    fontFamily: anthropicSans, anthropicSans Fallback, sans-serif
    use: the first sentence at the top of anthropic.com
  statement:
    fontSize: 25px
    fontWeight: 400
    lineHeight: 32.5px
    letterSpacing: '-0.25px'
    fontFamily: anthropicSerif, anthropicSerif Fallback, serif
    use: the sentences after it, in the serif
  card-title:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 25px
    fontFamily: anthropicSans, anthropicSans Fallback, sans-serif
    use: title of an announcement card on anthropic.com
  quiet-button:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24.48px
    fontFamily: anthropicSans, anthropicSans Fallback, sans-serif
    use: words of the sand-coloured button on anthropic.com
  card-text:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    fontFamily: anthropicSans, anthropicSans Fallback, sans-serif
    use: text and rows of an announcement card on anthropic.com
  pill:
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20.02px
    letterSpacing: 0.13px
    fontFamily: anthropicSans, anthropicSans Fallback, sans-serif
    use: topic and day on a card, rows of the footer on anthropic.com
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  card: 24px
  media: 32px
spacing:
  xs: 4
  sm: 8
  md: 12
  lg: 16
  xl: 24
  xxl: 32
  3xl: 48
components:
  overview-tab:
    type: tab
    backgroundColor: '#ffffff'
    textColor: '#141413'
    rounded: 12px
    padding: 8px 16px 8px 12px
    typography: 20px/400 Anthropic Sans
    states: selected, hover, and pressed observed on the public overview tabs
    use: Selected tab on the public Claude overview
  model-card:
    type: card
    backgroundColor: '#ffffff'
    border: '1px solid #f0eee6'
    rounded: 32px
    padding: 48px
    use: Public Claude overview model card
  pricing-card:
    type: card
    backgroundColor: '#ffffff'
    border: '1px solid #f0eee6'
    rounded: 24px
    padding: 32px
    use: Public Claude pricing card
  button-primary:
    type: button
    backgroundColor: '#141413'
    textColor: '#faf9f5'
    rounded: 8px
    height: 40px
    size: 306px x 40px
    typography: 17px / 500 / Noto Sans KR
    focus: 'outline 2px solid #c46849, offset 4px'
    use: 'The near-black button of a plan card on the public site, as wide as the card allows, with words in the page colour. Its states were read on a phone: pressed it looks the same as at rest, and in keyboard focus it has a clay ring.'
  button-sign-up:
    type: button
    backgroundColor: '#141413'
    textColor: '#faf9f5'
    rounded: 9.6px
    height: 44px
    size: 390px x 44px
    typography: 17px / 500 / anthropicSans
    pressed: scale 0.985
    focus: 'outline 2px solid #c46849, offset 2px'
    use: The lower button of the sign-up card on the public site, with rounder corners than the main button. Pressed, it shrinks a little and its words are underlined.
  button-quiet:
    type: button
    backgroundColor: '#e8e6dc'
    textColor: '#30302e'
    border: '1px solid #dedcd1'
    rounded: 10px
    height: 36px
    size: 262px x 36px
    typography: 16px / 400 / anthropicSans
    focus: 'fg #141413, outline 2px solid #154c92, offset 4px'
    use: The sand-coloured button at the foot of a card on the company's site, with an arrow after the words. Read on a phone, in keyboard focus it has a dark blue ring.
fonts:
  roles:
    ui: Anthropic Sans
    display: Anthropic Serif
---

# Design System Inspiration of Claude (Anthropic)

## Overview

### Visual Theme & Atmosphere

claude.com, the public site: near-black type and buttons on a warm off-white page, with clay seen in the logo and on one small button.

Claude is the AI product of Anthropic. What stands here is read from two public sites: claude.com, which introduces the product, and anthropic.com, the company's own. The product itself, claude.ai, refuses automated visits and was not read. Both sites stand on the same warm off-white with near-black type. On a desktop the home page of claude.com has a sign-up card beside a tall film of someone at work; on a desktop and on a phone the plans follow below as white cards. On anthropic.com announcements are cards in a slightly darker cream with quiet sand-coloured buttons. Both pages end in a near-black footer.

- The main button of claude.com is near-black, not clay. On the plan cards and in the top bar it has the same colour and corners; the one in the bar is a little smaller.
- Among the plans on claude.com white marks what one compares: the plan cards and the chosen half of the switch above them.
- Each of the four plan cards for individuals on claude.com opens with a small line drawing of a stem with dots, another one for each plan.
- The card of the largest plan on claude.com has a pale blue edge and a soft blue shadow; the edge of the others is cream.
- On anthropic.com the first sentence stands in the bold sans, and from the second on the text is in the serif; on the Korean pages of claude.com titles stand in Noto Sans KR.

This is our reading of the screens, not the company's own words.

Read signed out on 2 January 2027: the Korean home page of claude.com on a desktop and on a phone, its download page and its page of customer stories on a phone, and the home page of anthropic.com, in English, on a phone. The product at claude.ai and the brand site were not read, because they refuse automated visits. The cookie question was left unanswered. Values with an earlier date are from the English pages of July 2026.

### Primary tasks

- Work through a problem in conversation with documents and web knowledge
- Study a topic using conversation, documents, images, and visual aids
- Compare the public plans on the pricing page
- Decide whether Claude fits the work of a business or nonprofit

### Brand Narrative

Anthropic describes itself as an AI safety and research company building reliable, interpretable, and steerable systems. Its company page says it translates that research into practical tools such as Claude for businesses, nonprofits, civil-society groups, their clients, and people around the world. The public Claude overview, separately, presents Claude as a conversational thinking partner that can connect documents, tools, and web knowledge. Those statements explain the product/category relationship without treating a marketing surface as an authenticated-product specification.

The January 2026 Constitution adds a current public articulation of Claude’s intended character and role. Anthropic says the document expresses its intentions for Claude’s values and behavior and is part of the training process; it identifies broad safety, ethics, compliance with Anthropic guidelines, and genuine helpfulness as key concerns. This is narrative and product-intent evidence, not evidence for color, typography, or component tokens.

### Principles

1. **Build systems people can rely on.** Anthropic’s company page describes reliable, interpretable, and steerable systems. *UI implication:* make the scope and consequence of a public action understandable rather than relying on visual emphasis alone.
2. **Treat safety as systematic work.** Anthropic says it treats AI safety as a science and feeds product learning back into research. *UI implication:* distinguish an observed interface state from an inference, and retain its evidence boundary.
3. **Be helpful, honest, and harmless.** The company values and Constitution both place helpfulness beside honesty and safety. *UI implication:* pair useful next steps with clear limits where the product context requires them.
4. **Serve a broad set of affected people.** Anthropic’s company page names customers, policymakers, employees, and people affected by the technology in its broad definition of users. *UI implication:* avoid assuming a single expert audience or treating one public marketing surface as the whole product.

### Personas

The following are evidence-bounded stakeholder archetypes, not fictional people or behavioral research findings.

**Individual learner or problem solver.** The Claude overview presents learning through conversation, documents, images, and visual study aids. This archetype needs plain language about what a public feature does; no private-app workflow is inferred.

**Team or organization using Claude for work.** Anthropic says Claude is a practical tool for businesses, nonprofits, civil-society groups, and their clients. This archetype needs clarity about product purpose and outcomes, while deployment, administration, and pricing behavior remain route-specific.

**Person affected by AI systems.** Anthropic’s company page explicitly broadens “users” beyond direct customers. This archetype motivates clear safety and policy explanations, but does not establish a visual or interaction variant.

## Colors

### By role

**Grounds**
- `canvas` (`#faf9f5`): ground of the pages of claude.com and anthropic.com, words on the black buttons
- `surface` (`#ffffff`): plan cards, the chosen half of the plan switch and the search field of the customer stories on claude.com
- `parchment` (`#f5f4ed`): announcement cards on anthropic.com; on 13 July 2026 the ground of the overview and pricing pages of claude.com
- `warm-sand` (`#e8e6dc`): the quiet button of an announcement card on anthropic.com
- `field-dark` (`#262624`): the field in the footer of claude.com

**Text**
- `foreground` (`#141413`): titles on both sites; also the ground of the footers and of the main button
- `surface-dark` (`#30302e`): menus and lists on claude.com, text of the cards on anthropic.com
- `muted` (`#5e5d59`): small notes, the half of a switch that is not chosen
- `faint` (`#87867f`): headings of the footers, the words in an empty field
- `footer-note` (`#b0aea5`): the choice of language in the footer of claude.com

**Lines**
- `hairline` (`#f0eee6`): edge of a plan card and the line in it; also the ground of the plan switch on claude.com
- `edge` (`#d1cfc5`): edge of the sign-up card and of the pale buttons around it on claude.com
- `edge-soft` (`#dedcd1`): lines between the rows of an announcement card on anthropic.com
- `edge-dark` (`#3d3d3a`): lines on the near-black footers

**Accents**
- `clay` (`#c6613f`): the send button in the footer field of claude.com

### Selector-backed public colors

- **Near Black** (`#141413`): repeated text, border, and dark-surface value across all three supplied public routes.
- **Parchment** (`#f5f4ed`): the background of the overview and pricing pages of claude.com on 13 July 2026, called `canvas` here until January 2027. On 2 January 2027 it was seen under the announcement cards of anthropic.com. Every page that was read that day, of both sites, stands on the lighter `canvas`. Neither is claimed as the canvas of the signed-in chat.
- **White Surface** (`#ffffff`): selected public tabs and recorded model/pricing cards.
- **Muted Warm Gray** (`#5e5d59`): repeated public overview/pricing text and border value.
- **Dark Surface** (`#30302e`): observed on the public product/pricing surfaces.
- **Hairline Cream** (`#f0eee6`): recorded border and background value, including the public card borders below.
- **Warm Sand** (`#e8e6dc`): recorded public-pricing background value and the overview appearance-toggle ring treatment.
- **Terracotta Accent** (`#c96442`): a low-frequency overview background observation of July 2026. On 2 January 2027 the send button in the footer of claude.com had a close, different value, `clay`. Treat either as an observed public accent, not a complete action scale.

### Surface boundary

The capture contains no evidence that these values govern Claude’s signed-in conversation UI, support-documentation chrome, or every Anthropic corporate page. It also includes a blue-tinted featured pricing-card variant; that single route-local card is not promoted to the general palette.

## Typography

### Evidence classes

| Evidence class | Family and boundary |
|---|---|
| Official product-use | No first-party typography guide or font license assigning a general product role was found in the reviewed official context sources. The live-font evidence below is the basis for UI-family tokens. |
| Live computed surface-use | **Anthropic Sans** is loaded/high with 1,493 computed uses across the supplied routes; **Anthropic Serif** is loaded/high with 65. Both have computed-family usage plus FontFaceSet/source-URL corroboration in the supplied artifact. |
| Official distributed brand asset | No separate official font-distribution or license page was located in this pass. The browser-served WOFF2 URLs establish delivery on the captured public routes, not a license grant for reuse. |
| Declared-only | JetBrains Mono has a captured `@font-face` source URL and no visible computed usage. `anthropicMono` had none either in July 2026; on 2 January 2027 it was loaded on anthropic.com and sets the count “01 / 04” between two arrows under a row of cards. Neither is in `tokens.typography.family`. |
| System / unresolved | Arial and Georgia appear only as CSS fallbacks in observed stacks. They are not substitutes for, or tokens representing, Anthropic Sans or Anthropic Serif. |

### Captured hierarchy

| Role | Family | Size | Weight | Line Height | Evidence boundary |
|---|---|---:|---:|---:|---|
| Public h1 | Anthropic Serif | 64px | 500 | 70.4px | two public-route h1 occurrences |
| Public h2 | Anthropic Serif | 52px | 500 | 62.4px | five public-route h2 occurrences |
| Public h3 | Anthropic Serif | 36px | 500 | 46.8px | four public-route h3 occurrences |
| Repeated body/list | Anthropic Sans | 20px | 400 | 32px | public overview/pricing text and list items |
| Public control | Anthropic Sans | 15px | 400 | 24px | observed buttons and inputs; preserve selector-specific geometry |
| Public tab | Anthropic Sans | 20px | 400 | 32px | overview and pricing tab controls |

Do not render a system fallback as a named Anthropic typeface. Anthropic Mono was seen in one small step on anthropic.com on 2 January 2027, so this reference does not claim a mono scale.

## Layout

### Columns and margins

- claude.com/ko, 1440 wide: content 1312px; 64px from the edge; pictures covered 8% of the page when it was read
- claude.com/ko, 390 wide: content 322px; 34px from the edge; 24px between blocks; pictures covered less than 1% of the page when it was read
- claude.com/ko/download, 390 wide: content 322px; 34px from the edge; pictures covered 1% of the page when it was read
- claude.com/ko/customers, 390 wide: content 322px; 34px from the edge; 41px between blocks; pictures covered 26% of the page when it was read
- www.anthropic.com, 390 wide: content 326px; 32px from the edge; pictures covered 22% of the page when it was read

### Pictures

- Film, in First screen of claude.com: One tall film with round corners on the home page of claude.com on a desktop: a person from the side at a desk full of paper, in daylight colours. The same page on a phone had no film.

### Captured spacing and shape observations

- The artifact clusters 4px, 8px, 12px, 16px, 24px, 32px, and 48px spacing values. This is an observed public-style inventory, not a declared global spacing scale.
- Recorded public radii include 6px, 8px, 12px, 16px, 24px, and 32px. The 12px tab, 24px pricing card, and 32px model card have selector-backed component use above.
- The capture of July 2026 had no mobile viewport. Phone pages were read 390px wide on 2 January 2027 and stand under Columns and margins; the widths at which the layout changes were not measured.

### Responsive Behavior

No breakpoint was measured. Desktop and phone pages were read on 2 January 2027 at 1440px and 390px; what happens between them, and touch targets, is not claimed.

## Elevation & Depth

The standard public model and pricing card samples are flat white surfaces with `#f0eee6` borders and no computed shadow. One featured pricing card alone uses a cool translucent border and `rgba(98, 158, 218, 0.16) 0px 4px 20px 0px` shadow; the overview appearance control uses a one-pixel warm ring. These are selector-specific observations, not a general elevation scale.

## Motion & Easing

No duration, easing, reduced-motion, streaming, or page-transition value was captured. What was seen of interaction is the choice, the press and the opening of a tab in July 2026, and the states of three buttons and one field on 2 January 2027. That gives neither an animation curve nor a motion scale.

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### First screen of claude.com

The public site on a desktop. At the left a large title, a sign-up card with round corners and a pale button over a near-black one, and a button for the desktop app; at the right a tall film of someone at work.

- part: 1312px × 872px · pad 0px 0px 0px 92px · pushed apart · row
  - column: gap 16px
    - text (opening title): opening-title · foreground · 2 lines · centre
    - text (line under the title): opening-line · foreground · centre
    - box: 448px × 245px · pad 29px 29px 29.5px · gap 12px · fill canvas · line 1px solid edge · corner 32px · shadow rgba(0, 0, 0, 0.016) 0px 4px 24px 0px, rgba(0, 0, 0, 0.016) 0px 4px 32px 0px, rgba(0, 0, 0, 0.01) 0px 2px 64px 0px, rgba(0, 0, 0, 0.01) 0px 16px 32px 0px · 32.4px after the one before
      - box: full × 44px · content in the middle · gap 9px · row · fill canvas · line 1px solid edge · corner 9.6px
        - icon (own shape): 15px × 15px · #ea4335
        - text "Google로 계속하기": sign-up-button-quiet · foreground
      - text "또는": 12px/400 line 18px · muted · centre
      - box: full × 44px · pad 8.9px 20px 9.5px · fill foreground · corner 9.6px · 13.5px after the one before
        - text "이메일로 계속하기": sign-up-button · canvas · centre
      - text (note on terms): 12px/400 line 18px · muted · 2 lines · centre · 19.5px after the one before
    - box: 217.5px × 44px · content in the middle · gap 18px · row · fill canvas · line 1px solid edge · corner 9.6px · centre · 24px after the one before
      - icon (own shape): 17px × 19.5px · #424240
      - text "데스크톱 앱 다운로드": sign-up-button-quiet · foreground
  - picture (film: crowded desk with a person, tall, by the company): 632px × 790px · corner 16px

### Top bar of claude.com

The bar that stays at the top of the public site on a desktop: the logo at the left, five menus with small arrows and the sign-in link, then a pale button with a thin edge and the near-black one.

- part: 1440px × 84px · pad 0px 64px · gap 8px · pushed apart after 1 · row · fill canvas
  - logo (combined): 120px × 26px
  - row: gap 25px
    - 5 × row: gap 8px
      - text "제품 | 개발자 | Enterprise | 리소스 | 요금제": menu · surface-dark
      - icon (chevron-down, light): 8px × 5px · muted
  - text "로그인": menu · surface-dark · 24px after the one before
  - box: 91.4px × 36px · content in the middle · row · fill canvas · corner 8px · shadow rgb(250, 249, 245) 0px 0px 0px 0px, rgb(209, 207, 197) 0px 0px 0px 1px · 24px after the one before
    - text "도입 문의": 15px/500 line 15px · muted
  - box: 159.4px × 36px · content in the middle · row · fill foreground · corner 8px · shadow rgb(20, 20, 19) 0px 0px 0px 0px · 12px after the one before
    - text "Claude 사용해 보기": 15px/500 line 15px · canvas

### Plan switch on claude.com

Two kinds of plan over the cards of the public site. The chosen one is a white box with round corners on a cream ground; the other has grey words and no box.

- part: 199.5px × 48px · pad left 4px · gap 16px · row · fill hairline · corner 16px
  - box: 54.3px × 40px · content in the middle · row · fill surface · corner 12px
    - text "개인": switch · foreground
  - text "Team & Enterprise": switch · muted

### Plan card of claude.com on a phone

One plan on the public site. A small line drawing, the name, one line on whom it is for, the price and a note stand above the near-black button; a thin line parts them from a list with thin ticks. A small label with an edge marks what is new. 24px to the one below.

- part: 356px × 757.1px · pad 25px · gap 24px · fill surface · line 1px solid hairline · corner 16.5px
  - icon (own shape): 36px × 45px · foreground
  - text (plan name): plan-name · foreground
  - text (whom it is for): plan-line · surface-dark · 5.9px after the one before
  - text (monthly price): plan-price · foreground · 11.4px after the one before
  - text (note on paying): small-note · muted · 2 lines · 2.4px after the one before
  - box: full × 40px · pad 11.5px 24px · fill foreground · corner 8px · shadow rgb(20, 20, 19) 0px 0px 0px 0px
    - text "Claude 사용해 보기": button · canvas · centre
  - text (note under the button): placeholder line 16px · muted · centre · 7.5px after the one before
  - box: full × 372.3px · pad 18.3px 0px 18.8px · gap 9px · line 1px solid hairline | 0 | 0 | 0 · 28.8px after the one before
    - text (list heading): list-strong · foreground
    - row: gap 16px · set in 4px 29.6px · 11.9px after the one before
      - icon (check, light): 12px × 10px · foreground · at the first line
      - text (item with a detail): list-strong · surface-dark · last words 400 · 2 lines
    - row: gap 16px · set in 4px
      - icon (check, light): 12px × 10px · foreground
      - text (marked item): menu · surface-dark
      - box: 36.1px × 22px · content in the middle · row · fill canvas · line 1px solid edge-soft · corner 4px · 4.2px after the one before
        - text "신규": 12px/500 line 12px · foreground
    - 5 × row: gap 16px · set in 4px
      - icon (check, light): 12px × 10px · foreground
      - text (item): menu · surface-dark
    - row: gap 16px · set in 4px
      - icon (check, light): 12px × 10px · foreground · at the first line
      - text (long item): menu · surface-dark · 2 lines

### Main button of claude.com

The near-black button of a plan card on the public site, as wide as the card allows, with words in the page colour. Its states were read on a phone: pressed it looks the same as at rest, and in keyboard focus it has a clay ring.

- part: 306px × 40px · pad 11.5px 24px · fill foreground · corner 8px · shadow rgb(20, 20, 19) 0px 0px 0px 0px
  - text "Claude 사용해 보기": button · canvas · centre

### Black button of the sign-up card

The lower button of the sign-up card on the public site, with rounder corners than the main button. Pressed, it shrinks a little and its words are underlined.

- part: 390px × 44px · pad 9px 20px 9.5px · fill foreground · corner 9.6px
  - text "이메일로 계속하기": sign-up-button · canvas · centre

### Field in the footer of claude.com

A dark field on the near-black footer of the public site. The words in it ask what one needs help with, and the send button at its end is a small clay square with a white arrow.

- part: 280px × 46px · pad 0px 9px 0px 13px · pushed apart · row · fill field-dark · line 1px solid edge-dark · corner 12px
  - text "오늘 무엇을 도와드릴까요?": placeholder · faint
  - box: 28px × 28px · content in the middle · row · fill clay · corner 8px · shadow rgb(198, 97, 63) 0px 0px 0px 0px
    - icon (arrow-up, thin): 8px × 10px · surface

### Search field of the customer stories

On the page of customer stories of claude.com, on a phone: white with a thin cream edge, a thin magnifier and grey words.

- part: 266px × 50px · pad left 15px · gap 10px · row · fill surface · line 1px solid hairline · corner 12px
  - icon (search, light): 16px × 16px · foreground
  - text "스토리 검색": field-text · muted

### Announcement card of anthropic.com

The company's own site on a phone. A cream card without an edge: a small pill with three dots, the topic and the day, a bold title, the text, then rows between thin lines and a sand-coloured button as wide as the text. 16px to the one below.

- part: 326px × 500px · pad 32px · gap 16px · fill parchment · corner 16px
  - row: gap 16px
    - box: 36px × 18px · content in the middle · row · fill warm-sand · line 1px solid edge-soft · corner round
      - icon (ellipsis, thin): 12px × 2px · #5e5e5a
    - text (topic): pill · muted
    - text (day of the post): pill · muted
  - text (title of the post): card-title · foreground · 2 lines
  - text (summary): card-text · surface-dark · 7 lines · 11.5px after the one before
  - box: full × 49.5px · content in the middle · gap 29px · row · line 1px solid edge-soft | 0 | 0 | 0 · 48.5px after the one before
    - text (paper name): card-text · foreground
    - row: gap 17px
      - 2 × row: gap 29px
        - text (a link): card-text · muted
        - icon (arrow-right, thin): 11px × 9px · #84837e · 8.4px after the one before
  - box: full × 41.5px · pad 14.2px 2px 5px · gap 8px · pushed apart after 1 · row · line 1px solid edge-soft | 0 | 0 | 0 · 0px after the one before
    - text (paper name): card-text · foreground
    - text (a link): card-text · muted
    - icon (download, light): 12px × 11.5px · muted
  - box: full × 36px · content in the middle · gap 7px · row · fill warm-sand · line 1px solid edge-soft · corner 10px
    - text "Read announcement": quiet-button · surface-dark
    - icon (arrow-right, thin): 11px × 9px · #5e5e5a

### Quiet button of anthropic.com

The sand-coloured button at the foot of a card on the company's site, with an arrow after the words. Read on a phone, in keyboard focus it has a dark blue ring.

- part: 262px × 36px · content in the middle · gap 7px · row · fill warm-sand · line 1px solid edge-soft · corner 10px
  - text "Read announcement": quiet-button · surface-dark
  - icon (arrow-right, thin): 11px × 9px · #5e5e5a

### Row in the footer of anthropic.com

On a phone the footer of the company's site is a list of groups that open: grey words, an arrow that points down at the right and a thin line above each.

- part: 326px × 52px · pad 0px 5px 0px 0px · pushed apart · row · line 1px solid edge-dark | 0 | 0 | 0
  - text "Research": pill · faint
  - icon (chevron-down, light): 10px × 6px · faint

### Main button and field

- Field "오늘 무엇을 도와드릴까요?", the field in the footer of claude.com, 222 × 25px, desktop: hover: no change; focus: line of its box #c46849, ring of its box 1px solid #c46849 2px away.
- Button "Claude 사용해 보기", the black button of a plan card on claude.com, 306 × 40px, phone: pressed: no change; focus: ring 2px solid #c46849 4px away.
- Button "Read announcement", the sand-coloured button of a card on anthropic.com, 262 × 36px, phone: pressed: no change; focus: letters foreground, ring 2px solid #154c92 4px away.

### Public product navigation

**Selected Overview Tab**
- Background: `#ffffff`
- Text: `#141413`
- Radius: 12px
- Padding: 8px 16px 8px 12px
- Font: 20px / 400 / Anthropic Sans
- Use: `surface-2::[data-omd-capture="5"]`, the selected tab on `https://claude.com/product/overview`.

**Unselected Overview Tab — pressed sample**
- Text: `#5d5c58`
- Radius: 12px
- Padding: 8px 16px 8px 12px
- Font: 20px / 400 / Anthropic Sans
- Pressed: `surface-2::[data-omd-capture="6"]::state-pressed` records `rgba(255, 255, 255, 0.004)` background and `#5d5c58` text.
- Use: Public overview tab; this is the observed pressed state, not a universal hover or focus rule.

### Public cards

**Model Card — overview**
- Background: `#ffffff`
- Text: `#141413`
- Border: 1px solid `#f0eee6`
- Radius: 32px
- Padding: 48px
- Font: 20px / 400 / Anthropic Sans
- Use: `surface-2::div.card_model_wrap.u-theme-white`; four observed overview cards.

**Pricing Card — standard**
- Background: `#ffffff`
- Text: `#141413`
- Border: 1px solid `#f0eee6`
- Radius: 24px
- Padding: 32px
- Font: 20px / 400 / Anthropic Sans
- Use: `surface-3::div.card_pricing_wrap.u-theme-white`; two observed public pricing cards.

**Pricing Card — featured**
- Background: `#ffffff`
- Border: 1px solid `color(srgb 0.415686 0.607843 0.8 / 0.2)`
- Radius: 24px
- Padding: 32px
- Shadow: `rgba(98, 158, 218, 0.16) 0px 4px 20px 0px`
- Use: `surface-3::div.card_pricing_wrap.w-variant-e2cc9fd4-13af-f05c-3a0a-f9943311e113`; one featured public pricing-card variant only.

### Public appearance control

**Appearance Toggle Tile**
- Background: `#e8e6dc` (computed as `color(srgb 0.909804 0.901961 0.862745)`)
- Text: `#4d4c48`
- Radius: 16px
- Shadow: `#e8e6dc 0px 0px 0px 0px, #d1cfc5 0px 0px 0px 1px`
- Font: 16px / 400 / Anthropic Sans
- Use: `surface-2::div.button_toggle_wrap.w-variant-ab355ea0-b722-2f23-3507-f0290f710e57`; one overview control. No selected/disabled variant was captured.

In July 2026 tab selection, tab pressed, and tab-panel expansion were the interactions observed; the states read on 2 January 2027 stand under Main button and field and beside the buttons among the tokens. No generic modal, toast, menu, error, disabled, or hover system is inferred from either.

### States

The capture of July 2026 records selected and pressed tabs and the opening of a tab panel on the public overview and pricing pages. The states of three buttons and one field, read on 2 January 2027, stand under Main button and field and beside the buttons among the tokens. Empty, loading, error, success, skeleton, and disabled treatments were not seen; those categories are left unspecified rather than filled with plausible Claude-like patterns.

## Do's and Don'ts

### Do

- Use only the selector-backed public values above when recreating these particular public card and tab patterns.
- Keep Anthropic Sans and Anthropic Serif distinct when their browser-loadable sources are available.
- Preserve the selected-tab and featured-pricing treatments as route-local variants.

### Don't

- Don't use Arial, Georgia, Inter, or a system stack while labeling the result Anthropic Sans, Anthropic Serif, or Anthropic Mono.
- Don't generalize the featured pricing-card blue shadow to ordinary cards or product surfaces.
- Don't invent chat composer, error, toast, menu, disabled, or responsive variants that this packet did not observe.

## Voice & Tone

Official Anthropic sources frame the company as an AI safety and research company building systems people can rely on, and describe Claude’s intended behavior as helpful, honest, thoughtful, and caring. This supports a source-informed public-content voice that is direct, careful about uncertainty, and oriented to practical help; it does not prove a universal copywriting ban list or an app-wide tone specification.

| Context | Source-informed guidance |
|---|---|
| Product explanation | Explain the user outcome and the relevant capability plainly, as the official Claude overview does for conversation, documents, tools, and web knowledge. |
| Safety or policy | Name the tradeoff and intent directly; the Constitution explains both broad safety and genuine helpfulness rather than reducing the topic to a slogan. |
| Company communication | Prefer specific, accountable language about reliable, interpretable, and steerable systems. |

### Do

- State what the product can help a person or organization do.
- Keep safety and helpfulness in the same explanation when both materially affect the outcome.
- Distinguish an intention or policy from an observed product behavior.

### Don't

- Don't present the Constitution’s intended values as a guarantee about every response.
- Don't turn the public product-page tone into an undocumented rule for support, legal, or signed-in surfaces.

## Agent Prompt Guide

Start from the public sites as they were read on 2 January 2027: the `canvas` colour, near-black text, white plan cards with a thin edge, and near-black buttons. The 24px and 32px cards and the `parchment` ground are from the English overview and pricing pages of July 2026. Use loaded Anthropic Sans and Serif; on the Korean pages Hangul stands in Noto Sans KR. Treat the values as public-web observations, not as a complete implementation kit for the authenticated chat product.
