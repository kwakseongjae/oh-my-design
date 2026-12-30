---
name: Notion
colors:
  primary: '#000000'
  canvas: '#ffffff'
  ink: '#000000'
  on-primary: '#ffffff'
  surface: '#f6f5f4'
  surface-hover: '#dfdcd9'
  focus-ring: '#78736f'
  plan-layer: '#f9f9f8'
  help-action: '#0075de'
  help-action-hover: '#005bab'
  help-link: '#615d59'
typography:
  hero:
    fontSize: 80px
    fontWeight: 500
    lineHeight: 80px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: first headline of a marketing page
  heading:
    fontSize: 54px
    fontWeight: 500
    lineHeight: 56px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: title of a part of a marketing page
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: text under a card title
  action:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: button on a marketing page
  label:
    fontSize: 14px
    fontWeight: 420
    lineHeight: 20px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: menu trigger and small controls
  lead:
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: sentence under the first headline
  footnote:
    fontSize: 12px
    fontWeight: 420
    lineHeight: 16px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: heads of the footer
  help-title:
    fontSize: 54px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: '-1.875px'
    fontFamily: NotionInter, Inter, sans-serif
    use: Help Center, page title
  help-heading:
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: '-0.75px'
    fontFamily: NotionInter, Inter, sans-serif
    use: Help Center, section
  help-group:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: '-0.125px'
    fontFamily: NotionInter, Inter, sans-serif
    use: Help Center, group of topics
  help-text:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    fontFamily: NotionInter, Inter, sans-serif
    use: Help Center, text
  help-link:
    fontSize: 15px
    fontWeight: 400
    lineHeight: 20px
    fontFamily: NotionInter, Inter, sans-serif
    use: Help Center, list of articles
  card-title:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: title of a card
  plan-title:
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: pricing page, what a plan is for
  plan-note:
    fontSize: 13px
    fontWeight: 420
    lineHeight: 20px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: pricing page, list of a plan
rounded:
  card: 12px
  pill: 9999px
  help-topic: 4px
  help-control: 8px
  help-card: 16px
spacing:
  xs: 4
  sm: 8
  md: 12
  lg: 16
  xl: 24
  2xl: 32
components:
  marketing-primary-action:
    type: button
    rounded: 9999px
    backgroundColor: '#000000'
    textColor: '#ffffff'
    padding: 6px 23px
    height: 44px
    typography: 16px / 500
    hover: rgba(0, 0, 0, 0.75)
    pressed: rgba(0, 0, 0, 0.898)
    focus: 'bg rgba(0, 0, 0, 0.75); outline 2px solid #78736f; outline-offset 2px'
    use: Get Notion free, the first button of the home page, 162.5px wide. Its corners compute to 9999.01px, which is a full round; 1px transparent border.
  marketing-secondary-action:
    type: button
    rounded: 9999px
    backgroundColor: '#f6f5f4'
    textColor: '#000000'
    padding: 6px 23px
    height: 44px
    typography: 16px / 500
    hover: '#dfdcd9'
    pressed: '#dfdcd9'
    focus: 'bg #dfdcd9; outline 2px solid #78736f; outline-offset 2px'
    use: Request a demo, beside the first button and as wide.
  header-try:
    type: button
    rounded: 9999px
    padding: 4px 12px
    height: 32px
    typography: 14px / 500
    hover: rgba(0, 0, 0, 0.1)
    pressed: rgba(0, 0, 0, 0.1)
    focus: 'outline 2px solid #78736f; outline-offset 2px'
    use: Try Notion in the header. The link is transparent on a wrapper filled rgba(0, 0, 0, 0.05); label rgba(0, 0, 0, 0.95).
  header-link:
    type: button
    rounded: 9999px
    padding: 2px 12px
    height: 32px
    typography: 14px / 420
    hover: '#f6f5f4'
    pressed: '#f6f5f4'
    focus: 'outline 2px solid #78736f; outline-offset 2px'
    use: Product, How to, Enterprise and Pricing in the header. Transparent; label rgba(0, 0, 0, 0.95).
  carousel-action:
    type: button
    rounded: 9999px
    backgroundColor: '#ffffff'
    border: 1px solid rgba(0, 0, 0, 0.1)
    padding: 0px
    height: 40px
    hover: '#f6f5f4'
    pressed: '#f6f5f4'
    focus: 'bg #f6f5f4; outline 2px solid #78736f; outline-offset 2px'
    use: Round arrow of the row of customer workspaces, 40 by 40px. The arrow with nowhere to go is rgba(0, 0, 0, 0.3) and marked aria-disabled.
  language-picker:
    type: button
    rounded: 9999px
    backgroundColor: '#ffffff'
    border: 1px solid rgba(0, 0, 0, 0.1)
    padding: 8px 16px
    height: 38px
    typography: 14px / 500
    hover: '#f6f5f4'
    pressed: '#f6f5f4'
    focus: 'bg #f6f5f4; outline 2px solid #78736f; outline-offset 2px'
    use: English (US) in the footer. It was not opened.
  picture-card:
    type: card
    backgroundColor: '#f6f5f4'
    rounded: 12px
    padding: 0px
    use: Customer workspaces on the home page, 400 by 550px, a picture to the edge. The softest of shadows, given under Elevation.
  plan-card:
    type: card
    backgroundColor: '#f9f9f8'
    rounded: 12px
    padding: 32px 32px 0px
    use: 'The plan the pricing page puts forward, 614px wide. The plan beside it is #ffffff with a 2px #f6f5f4 edge.'
  docs-primary-action:
    type: button
    backgroundColor: '#0075de'
    textColor: '#ffffff'
    rounded: 8px
    padding: 4px 14px
    height: 36px
    typography: 16px / 500
    hover: '#005bab'
    pressed: '#005bab'
    focus: 'bg #005bab; outline 2px solid #0075de; outline-offset 2px'
    use: Start learning, in the Help Center only. Its header button Try Notion has the same two blues at 28px high.
  docs-secondary-action:
    type: button
    backgroundColor: '#ffffff'
    border: 1px solid rgba(0, 0, 0, 0.1)
    rounded: 8px
    padding: 4px 14px
    height: 36px
    typography: 16px / 500
    hover: '#f6f5f4'
    pressed: '#f6f5f4'
    focus: 'bg #f6f5f4; outline 2px solid #0075de; outline-offset 2px'
    use: View more, in the Help Center. Label rgba(0, 0, 0, 0.95).
  help-topic-link:
    type: button
    backgroundColor: '#f9f9f8'
    textColor: '#000000'
    rounded: 4px
    padding: 4px 16px
    height: 28px
    typography: 14px / 400
    hover: opacity 0.7
    pressed: opacity 0.7
    focus: 'outline 2px solid #0075de; outline-offset 2px'
    use: Billing and the other suggested topics under the search field.
  help-card:
    type: card
    backgroundColor: '#f6f5f4'
    rounded: 16px
    padding: 24px
    use: Popular topics of the Help Center, 252px wide, three in a row; no edge and no shadow.
  help-search:
    type: input
    border: 1px solid rgba(0, 0, 0, 0.08)
    rounded: 200px
    padding: 16px 16px 16px 24px
    height: 56px
    typography: 16px / 400
    use: Search field of the Help Center, 800px wide; the box is a wrapper around a transparent input.
    states: 'hover and keyboard focus read 2026-12-29: neither the field nor its box changed'
fonts:
  roles:
    sans: Die Grotesk
    hangul: '-apple-system'
    help: NotionInter
  faces:
    Die Grotesk:
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: headlines and text of the marketing pages of notion.com
      platforms:
        - web
      source: https://klim.co.nz/fonts/die-grotesk/
      licence: commercial, sold by Klim Type Foundry
      distribution: commercial
      note: Klim's reading of Helvetica, a variable font of 2025. Notion names it nowhere; it was read from the page.
      substitutes:
        latin:
          family: Hanken Grotesk
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: It shares the plain build and two-storey a of the Helvetica family. It is a little lighter and sets slightly wider.
      alternatives:
        latin:
          - family: Heebo
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: Almost the same darkness. Its small letters are larger, so one step smaller will do.
    NotionInter:
      name: Notion Inter
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: the Help Center; the comparison table and the questions of the pricing page; the cookie panel
      platforms:
        - web
      source: https://www.notion.com/help
      distribution: none-asserted
      note: The stack names Inter right after it, and the measured letters are almost Inter's. It set the whole site on 2026-07-13.
      substitutes:
        latin:
          family: Inter
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: The next name in Notion's own font stack. Width and height are almost the same.
    '-apple-system':
      name: the device's own face
      scripts:
        - hangul
      evidence:
        - live-surface-use
      surface: Hangul on notion.com/ko
      platforms:
        - web
      source: https://www.notion.com/ko
      distribution: none-asserted
      note: Die Grotesk has no Hangul and the stack names no Korean face, so each device draws its own. On the Mac of this reading that was Apple SD Gothic Neo.
      substitutes:
        hangul:
          family: Pretendard Variable
          provider: other
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Almost the same as the Korean page on an Apple device. Pair it with Hanken Grotesk for Latin.
---

# Design System Inspiration of Notion

## Overview

### Visual Theme & Atmosphere

Notion is an all-in-one workspace for notes, docs, project work, knowledge and work with AI agents. Its website was redesigned in the second half of 2026. On 2026-12-29 the first page is white, with near-black headlines up to 80px in Die Grotesk, fully round buttons, a black first button and a warm grey (`#f6f5f4`) for everything second. Colour is left to the pictures: the app is shown on a painted ground, and customers' workspaces stand in a row of picture cards. Notion's own history presents the product as an answer to scattered work tools; the first headline of the site now speaks of a brain shared by a team and its agents. [About Notion](https://www.notion.com/about) · [Home](https://www.notion.com/)

The site holds two designs at once. The marketing pages have the new one. The Help Center still has the one that all three pages read on 2026-07-13 had: Notion Inter, 8px corners and a blue main button (`#0075de`). The pricing page is between the two: its plans are in Die Grotesk, its comparison table and its questions in Notion Inter. The app itself is behind a sign-in and was not read; the picture of it on the home page is not used for any value here.

**Key characteristics:**
- White canvas, near-black text (`rgba(0,0,0,0.95)` for headlines, `rgba(0,0,0,0.898)` and `rgba(0,0,0,0.54)` for text)
- A black round button for the first action, the same shape in `#f6f5f4` for the second
- Die Grotesk at 500 for headlines with no tightened tracking; Notion Inter in the Help Center
- Full rounds for controls, 12px for cards and pictures; 8px buttons and 16px cards in the Help Center
- Blue only in the Help Center

### Primary tasks

- Start using Notion free from the public marketing site
- Organize personal work in configurable pages and blocks
- Coordinate docs and projects so a team can find them
- Shape a workspace around a team's process instead of a fixed workflow
- Work alongside AI agents while keeping ownership of the work

### Brand Narrative

Notion’s own About page locates the company in a critique of fragmented office tools: people stitch together email, chat, documents, and storage rather than shaping software around the work at hand. Its stated response is an all-in-one workspace composed from building blocks that can be adapted to a task list, roadmap, or design repository. The page explicitly connects this goal to computing pioneers who imagined computers amplifying imagination and augmenting intellect. [About](https://www.notion.com/about)

That founding frame now includes AI. In Ivan Zhao’s official account of Notion AI, the company describes its mission as making software toolmaking ubiquitous and positions AI as a way for people to mold computers to their needs. On 2026-12-29 the home page opens with “A shared brain for your team and agents.” These are first-party statements, not evidence for a particular authenticated product UI. [Notion AI story](https://www.notion.com/blog/behind-the-scenes-notion-ai) · [Home](https://www.notion.com/)

### Principles

1. **Software should be moldable.** Notion’s official mission is to make software toolmaking ubiquitous. *UI implication:* prefer composable structures and clear primitives over forced linear workflows.
2. **Customer outcomes are the point.** “Customer in every room” is a current careers value. *UI implication:* explain benefits in the user’s task language and make the next action concrete.
3. **Own the outcome.** Notion names agency and initiative as a current value. *UI implication:* give people understandable controls, consequences, and recovery paths rather than opaque automation.
4. **Move with judgment and urgency.** “Why not today” describes the company’s speed value. *UI implication:* keep routine actions short without removing necessary context or accessibility.
5. **Humans remain central to AI.** The official AI narrative describes AI as a companion that users can mold. *UI implication:* surface user intent, sources, and control rather than presenting autonomous output as unquestionable.

### Personas

The following are product-role archetypes inferred from the first-party product categories and stated mission; they are not claims about research participants or user counts.

- **Individual organizer.** Uses configurable pages and blocks to make personal work legible. Needs an approachable starting point and room to adapt it.
- **Project or knowledge-team member.** Coordinates docs, projects, and shared information with others. Needs clear structure, findability, and trustworthy handoff.
- **Toolmaking operator.** Shapes a workspace around a team’s process rather than accepting a fixed workflow. Needs composability and understandable control.
- **AI-assisted collaborator.** Works alongside AI features or agents while retaining ownership of work. Needs explicit intent, review, and source-aware guidance.

## Colors

### Marketing pages

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `primary` | `#000000` | fill of the first button; hover `rgba(0,0,0,0.75)`, pressed `rgba(0,0,0,0.898)` |
| `on-primary` | `#ffffff` | its label |
| `surface` | `#f6f5f4` | second button, picture cards, hover of header links |
| `surface-hover` | `#dfdcd9` | second button on hover, pressed and focus |
| `plan-layer` | `#f9f9f8` | the plan put forward on the pricing page |
| `canvas` | `#ffffff` | page, footer, plan cards |
| `ink` | `#000000` | label of the second button, titles of the plans |
| `focus-ring` | `#78736f` | 2px outline, 2px away, on every control of these pages; also small notes on the pricing page |

Text is black with alpha, not a set of greys: `rgba(0,0,0,0.95)` for headlines and header links, `rgba(0,0,0,0.898)` for card titles and the sentence under the headline, `rgba(0,0,0,0.54)` for card text and the footer. Edges are `rgba(0,0,0,0.1)`.

### Help Center

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `help-action` | `#0075de` | main button, header button, focus outline |
| `help-action-hover` | `#005bab` | both buttons on hover and pressed |
| `help-link` | `#615d59` | links at the foot of the side menu |

The suggested topics under the search field are filled `#f9f9f8`, the topic cards `#f6f5f4`. On 2026-07-13 the blue was the colour of the main button on all three pages read.

## Typography

### Faces by surface and script

| Surface | Latin and digits | Hangul | Who says so |
|---|---|---|---|
| notion.com, marketing pages | Die Grotesk | the device's own: Apple SD Gothic Neo on the Mac of the reading | drawn by Chromium on macOS, 2026-12-29 |
| Pricing page | Die Grotesk for headlines and plans, Notion Inter for the comparison table and the questions | not read in Korean | drawn 2026-12-29 |
| Help Center | Notion Inter | not read in Korean | drawn 2026-12-29 |
| The app | not established | not established | behind a sign-in; the picture of it on the home page is set in the device's system face |

**The website changed its face.** On 2026-07-13 the pages read (home, product and Help Center) were set in Notion Inter (`NotionInter`). By 2026-12-29 the marketing pages had moved to Die Grotesk, with lighter headlines and no tightened tracking, while the Help Center kept Notion Inter. Notion announced nothing about it that was found here; the name is the one its own style sheet gives.

Die Grotesk is by Klim Type Foundry, a variable font of 2025 shaped, as Klim puts it, "in the long shadow of Helvetica" ([Klim](https://klim.co.nz/fonts/die-grotesk/)). It has no Hangul, and the stack names no Korean face, so a Korean page looks different on each device.

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `hero` | Die Grotesk | 80px | 80px | 500 | normal | first headline of a marketing page | 2026-12-29 |
| `heading` | Die Grotesk | 54px | 56px | 500 | normal | title of a part of a marketing page | 2026-12-29 |
| `help-title` | Notion Inter | 54px | 56px | 700 | -1.875px | Help Center, page title | 2026-12-29 |
| `plan-title` | Die Grotesk | 32px | 40px | 700 | normal | pricing page, what a plan is for | 2026-12-29 |
| `help-heading` | Notion Inter | 32px | 40px | 700 | -0.75px | Help Center, section | 2026-12-29 |
| `help-group` | Notion Inter | 20px | 28px | 700 | -0.125px | Help Center, group of topics | 2026-12-29 |
| `lead` | Die Grotesk | 18px | 28px | 400 | normal | sentence under the first headline | 2026-12-29 |
| `card-title` | Die Grotesk | 16px | 24px | 500 | normal | title of a card | 2026-12-29 |
| `body` | Die Grotesk | 16px | 24px | 400 | normal | text under a card title | 2026-12-29 |
| `action` | Die Grotesk | 16px | 24px | 500 | normal | button on a marketing page | 2026-12-29 |
| `help-text` | Notion Inter | 16px | 24px | 400 | normal | Help Center, text | 2026-12-29 |
| `help-link` | Notion Inter | 15px | 20px | 400 | normal | Help Center, list of articles | 2026-12-29 |
| `label` | Die Grotesk | 14px | 20px | 420 | normal | menu trigger and small controls | 2026-12-29 |
| `plan-note` | Die Grotesk | 13px | 20px | 420 | normal | pricing page, list of a plan | 2026-12-29 |
| `footnote` | Die Grotesk | 12px | 16px | 420 | normal | heads of the footer | 2026-12-29 |

Headlines on the marketing pages are Medium (500), small text is 420, a step between Regular and Medium that only a variable font has.

| Evidence class | Notion status |
|---|---|
| **Official product-use** | not stated; Notion's pages about itself name no typeface |
| **Live surface-use** | Die Grotesk on the marketing pages, Notion Inter in the Help Center and on part of the pricing page, quotations in Termoli on the marketing pages and in Lyon Text in the Help Center |
| **Official distributed asset** | none. Die Grotesk is sold by Klim; the Notion Inter files on notion.com come with no licence |
| **Declared-only** | Noto Sans Arabic, Noto Sans Hebrew, NotionHand, Permanent Marker |
| **Unresolved** | the app, and Hangul in the Help Center |

### Brand face, substitute, safe default

- **Brand faces:** Die Grotesk, which Klim sells, and Notion Inter, for which no public way to get it was found.
- **Substitute for Die Grotesk, not the brand face:** Hanken Grotesk: the same plain build of the Helvetica family, 4.5% wider and 12% lighter. Heebo is as dark, 3.4% wider, with taller small letters.
- **Substitute for Notion Inter, not the brand face:** Inter, the next name in Notion's own stack: 0.6% narrower and 4% darker.
- **For Hangul:** Pretendard Variable, which matches Apple SD Gothic Neo to within 1%.
- Die Grotesk was compared at 400 and 500, Notion Inter at 400 and 600; the 700 of the Help Center and of the plan titles was not compared.
- **Safe default (not the brand face):** none listed.

## Layout

Read at 1440px wide. The marketing pages keep their content in a column of 1252px, 94px from each side, under a white header 64px high with the logo in its middle. The first screen is centred: headline, one sentence, two buttons side by side with 8px between them, then the picture of the app over the whole column. The pricing page sets two plans of 614px beside each other with 24px between them.

The Help Center has a side menu of 280px and a column of 800px; its topic cards stand three in a row with 24px between them.

The paddings read are 4, 8, 12, 16, 24 and 32px. The 6px 23px of the large buttons is 24px less their 1px border.

### Responsive Behavior

Only the desktop width was read. How the header folds, and the sizes on a phone, are not known here.

## Elevation & Depth

The pages are flat. Buttons and header have no shadow; plan cards differ by their fill or a 2px edge. The picture cards of the home page have one very soft shadow in four layers, and nothing else read on the page's own design has one. The windows drawn inside the pictures have shadows of their own, which belong to the pictures.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.picture-card`: `rgba(0,0,0,0.01) 0px 0.175px 1.041px, rgba(0,0,0,0.02) 0px 0.8px 2.925px, rgba(0,0,0,0.027) 0px 2.025px 7.847px, rgba(0,0,0,0.04) 0px 4px 18px`

## Motion & Easing

Read from the controls of the home page on 2026-12-29:

- Large buttons, carousel arrows: background and text colour in `0.2s`, `cubic-bezier(0.42, 0, 1, 1)`
- Header links and the header button: background in `0.15s`, `cubic-bezier(0, 0, 0.58, 1)`
- Buttons of the Help Center: no transition

The movement of pictures and pages was not read.

## Components

Read on 2026-12-29 at 1440 by 1000px with a real pointer and the Tab key. No link was followed and no form was sent.

### Marketing pages

| Component | Size and corners | Padding and type | At rest |
|---|---|---|---|
| `marketing-primary-action`, Get Notion free | 162.5 by 44px, full round | 6px 23px; 16px / 500 | `#000000`, label `#ffffff` |
| `marketing-secondary-action`, Request a demo | 162.5 by 44px, full round | 6px 23px; 16px / 500 | `#f6f5f4`, label `#000000` |
| `header-try`, Try Notion | 91 by 32px, full round | 4px 12px; 14px / 500 | `rgba(0,0,0,0.05)`, on the wrapper of the link |
| `header-link`, Product | 32px high, full round | 2px 12px; 14px / 420 | transparent |
| `carousel-action`, the arrows | 40 by 40px, full round | none | `#ffffff`, 1px `rgba(0,0,0,0.1)` |
| `language-picker`, English (US) | 163.8 by 38px, full round | 8px 16px; 14px / 500 | `#ffffff`, 1px `rgba(0,0,0,0.1)` |
| `picture-card`, a customer's workspace | 400 by 550px, 12px | none | `#f6f5f4` behind a picture |
| `plan-card`, the plan put forward | 614px wide, 12px | 32px | `#f9f9f8` |

### Help Center

| Component | Size and corners | Padding and type | At rest |
|---|---|---|---|
| `docs-primary-action`, Start learning | 133.8 by 36px, 8px | 4px 14px; 16px / 500 | `#0075de`, label `#ffffff` |
| `docs-secondary-action`, View more | 111 by 36px, 8px | 4px 14px; 16px / 500 | `#ffffff`, 1px `rgba(0,0,0,0.1)` |
| `help-search` | 800 by 56px, 200px | 16px, 24px on the left; 16px / 400 | 1px `rgba(0,0,0,0.08)` |
| `help-topic-link`, Billing | 28px high, 4px | 4px 16px; 14px / 400 | `#f9f9f8` |
| `help-card`, Getting started | 252px wide, 16px | 24px | `#f6f5f4` |

### States

| Component | Hover | Pressed | Keyboard focus |
|---|---|---|---|
| `marketing-primary-action` | fill `rgba(0,0,0,0.75)` | fill `rgba(0,0,0,0.898)` | hover fill, 2px outline `#78736f`, 2px away |
| `marketing-secondary-action` | `#dfdcd9` | `#dfdcd9` | hover fill, the same outline |
| `header-try` | `rgba(0,0,0,0.1)` | the same | the same outline |
| `header-link`, `carousel-action`, `language-picker` | `#f6f5f4` | the same | the same outline |
| `docs-primary-action` | `#005bab` | `#005bab` | hover fill, 2px outline `#0075de`, 2px away |
| `docs-secondary-action` | `#f6f5f4` | the same | hover fill, the blue outline |
| `help-topic-link` | opacity 0.7 | the same | the blue outline |
| `help-search` | no change | not read | no change, neither of the field nor of its box |

A carousel arrow with nowhere to go is `rgba(0,0,0,0.3)` and marked `aria-disabled`. Loading, error, success and empty states were not seen.

---
**Verified:** 2026-12-29
**Tier 1 sources:** [home](https://www.notion.com/), [pricing](https://www.notion.com/pricing), [Help Center](https://www.notion.com/help), [Korean home](https://www.notion.com/ko) for Hangul. [notion.com/product](https://www.notion.com/product) shows the home page.
**Earlier reading:** 2026-07-13, before the redesign: a blue main button of 36 and 38px with 8px corners, and Notion Inter on the three pages read. None of those values is current on the marketing pages.
**Conflicts unresolved:** none

## Do's and Don'ts

### Do
- Make the first action black and fully round, and the second the same shape in `#f6f5f4`.
- Keep headlines at weight 500 with normal tracking, near black on white.
- Set marketing headlines in Die Grotesk where it is licensed, or in Hanken Grotesk named as its substitute; use Inter for a Help Center look.
- Let pictures carry the colour; keep buttons, cards and text neutral.
- Use the blue `#0075de` with 8px corners only for a Help Center look.

### Don't
- Do not put the blue button of July on a marketing page.
- Do not mix the full rounds of the marketing pages with the 8px buttons of the Help Center.
- Do not use Noto Sans Arabic, NotionHand or Permanent Marker as visible web typography; they are only declared.
- Do not claim an authenticated Notion workspace, native-app controls, dashboard states, or a complete design-system API from these public routes.

## Voice & Tone

Notion’s official voice pairs direct utility with an expansive “tools for thought” frame. Public CTA copy is concise and action-led (“Get Notion free”); the About page explains the product through the history of work tools and early computing; the careers page speaks about craft, agency and customers. [About](https://www.notion.com/about) · [Careers](https://www.notion.com/careers)

| Do | Don't |
|---|---|
| Name the job or next action plainly. | Promise undefined transformation or use hype as a substitute for an outcome. |
| Explain a complex capability through a concrete workflow. | Treat AI as a separate, magical product layer. |
| Be direct and kind when giving guidance. | Use synthetic congratulations, blame, or invented brand aphorisms. |

Official voice examples: “Get Notion free” (public CTA); “Solve your problems your way” (About); “Customer in every room” and “Why not today” (Careers values). These examples are source-bound, not a license to reproduce product copy wholesale.

## Agent Prompt Guide

### Quick reference
- First button: `#000000`, white label, full round, 44px high, 16px / 500 in Die Grotesk; 75% black on hover.
- Second button: `#f6f5f4`, black label, the same shape; `#dfdcd9` on hover.
- Focus: a 2px `#78736f` outline, 2px away.
- Card: 12px corners, `#f6f5f4` or `#f9f9f8`, no edge.
- Help Center: `#0075de` buttons of 36px with 8px corners, `#f6f5f4` cards with 16px corners, a round search field of 56px.

### Implementation boundary
Treat the marketing pages and the Help Center as two separate looks. Do not call a substitute Die Grotesk or Notion Inter and do not fill missing authenticated-workspace components with generic substitutes.
