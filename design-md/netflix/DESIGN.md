---
name: Netflix
colors:
  primary: '#e50914'
  primary-hover: '#c11119'
  primary-pressed: '#99161d'
  on-primary: '#ffffff'
  row-hover: '#414141'
  canvas: '#000000'
  ink: '#ffffff'
  surface: '#232323'
  row: '#2d2d2d'
  footer: '#161616'
  help-canvas: '#ffffff'
  help-ink: '#221f1f'
  help-action: '#0f0f0f'
  help-footer: '#fafafa'
typography:
  hero:
    fontSize: 56px
    fontWeight: 700
    lineHeight: 70px
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: headline of the home page
  heading:
    fontSize: 24px
    fontWeight: 500
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: Trending Now and the other heads of the home page
  question:
    fontSize: 24px
    fontWeight: 400
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: questions and answers at the end of the home page
  lead:
    fontSize: 20px
    fontWeight: 500
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: sentence under the headline
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: text beside the email field
  footer:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: links of the footer
  note:
    fontSize: 12px
    fontWeight: 400
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: company details at the end
  form-title:
    fontSize: 32px
    fontWeight: 700
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: headline of the sign-in page
  help-title:
    fontSize: 40px
    fontWeight: 800
    lineHeight: 50px
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: headline of the Help Center
  help-group:
    fontSize: 18px
    fontWeight: 700
    lineHeight: 27px
    fontFamily: Netflix Sans, Rubik, sans-serif
    use: head of a group of topics
rounded:
  control: 4px
  card: 8px
  panel: 16px
  help-field: 2px
spacing:
  xs: 4
  sm: 6
  md: 12
  lg: 16
  xl: 24
components:
  primary-action:
    type: button
    backgroundColor: '#e50914'
    textColor: '#ffffff'
    rounded: 4px
    padding: 12px 24px
    height: 56px
    typography: 24px / 500
    hover: '#c11119'
    pressed: 'bg #99161d; fg rgba(255, 255, 255, 0.7)'
    focus: 'outline 2px solid #ffffff; outline-offset 2px'
    use: Get Started, the main button of the home page, beside the email field and again at the end, 213.3px wide.
  sign-in:
    type: button
    backgroundColor: '#e50914'
    textColor: '#ffffff'
    rounded: 4px
    padding: 4px 16px
    height: 32px
    typography: 14px / 500
    hover: '#c11119'
    pressed: 'bg #99161d; fg rgba(255, 255, 255, 0.7)'
    focus: 'outline 2px solid #ffffff; outline-offset 2px'
    use: Sign In in the header, 76.9px wide.
  quiet-action:
    type: button
    backgroundColor: rgba(128, 128, 128, 0.4)
    textColor: '#ffffff'
    rounded: 4px
    padding: 6px 16px
    height: 40px
    typography: 16px / 500
    hover: rgba(128, 128, 128, 0.3); 3% larger
    pressed: bg rgba(128, 128, 128, 0.3); fg rgba(255, 255, 255, 0.7); 3% larger
    focus: 'outline 2px solid #ffffff; outline-offset 2px'
    use: Learn More on the panel about the plan with advertising.
  email-field:
    type: input
    backgroundColor: rgba(22, 22, 22, 0.7)
    textColor: '#ffffff'
    border: 1px solid rgba(128, 128, 128, 0.7)
    rounded: 4px
    padding: 24px 16px 8px
    height: 56px
    typography: 16px / 400
    hover: no change seen
    focus: 'outline 2px solid #ffffff; outline-offset 2px; the label moves to the top of the field'
    use: Email address beside Get Started, 366.8px wide. Fill and edge belong to a layer behind the input; the label is rgba(255, 255, 255, 0.7). Nothing was typed.
  title-card:
    type: card
    backgroundColor: '#232323'
    textColor: '#ffffff'
    rounded: 8px
    padding: 0px
    height: 252px
    hover: 1.05 times larger
    pressed: 1.05 times larger
    use: A poster in the row Trending Now, 180 by 252px, with its rank beside it at 100px. Not opened.
  question-row:
    type: button
    backgroundColor: '#2d2d2d'
    textColor: '#ffffff'
    padding: 24px
    height: 84px
    typography: 24px / 400
    hover: '#414141'
    pressed: '#414141'
    focus: 'outline 2px solid #ffffff; outline-offset 2px'
    use: A question of the list at the end of the page, 1144px wide. The fill belongs to the heading around the button.
  plan-panel:
    type: card
    textColor: '#ffffff'
    rounded: 16px
    use: The panel about the plan with advertising, 1044 by 77px, on a dark violet picture.
  help-action:
    type: button
    backgroundColor: '#0f0f0f'
    textColor: '#ffffff'
    rounded: 4px
    padding: 12px 20px
    height: 48px
    typography: 16px / 700
    hover: rgba(0, 0, 0, 0.7)
    pressed: bg rgba(0, 0, 0, 0.5); fg rgba(255, 255, 255, 0.7)
    focus: 'bg #000000; a 2px #000000 line just outside the edge'
    use: Contact Us in the Help Center.
  help-join:
    type: button
    textColor: '#000000'
    border: 1px solid rgba(182, 182, 182, 0.7)
    rounded: 4px
    padding: 5px 16px 6px
    height: 34px
    typography: 14px / 700
    hover: 'bg rgba(128, 128, 128, 0.2); border #000000'
    pressed: bg rgba(128, 128, 128, 0.1); fg rgba(0, 0, 0, 0.7)
    focus: 'a 2px #000000 line just outside the edge'
    use: Join Netflix in the header of the Help Center; Sign in beside it is the red button at 32px.
  help-search:
    type: input
    backgroundColor: '#ffffff'
    textColor: '#000000'
    rounded: 2px
    padding: 9px 16px 9px 52px
    height: 42px
    typography: 16px / 400
    hover: no change seen
    focus: no change seen on the input itself
    use: Search field of the Help Center, 596px wide, in a box with a soft shadow.
  help-card:
    type: card
    backgroundColor: '#ffffff'
    border: 1px solid rgba(128, 128, 128, 0.4)
    rounded: 8px
    padding: 12px 12px 0px
    use: A group of topics in the Help Center, 600px wide.
fonts:
  roles:
    sans: Netflix Sans
  faces:
    Netflix Sans:
      scripts:
        - latin
      evidence:
        - official-product-use
        - live-surface-use
      surface: every text read on netflix.com and in the Help Center; Dalton Maag also shows it in the app on a phone and on title cards
      platforms:
        - web
      source: https://www.daltonmaag.com/portfolio/custom-fonts/netflix-sans.html
      distribution: none-asserted
      note: Drawn by Dalton Maag for Netflix, 2017 to 2023, for posters and subtitles alike. Dalton Maag lists it as exclusive to Netflix.
      substitutes:
        latin:
          family: Rubik
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: The same plain, square-shouldered build, and as dark at all three weights. Its corners are slightly rounded.
      alternatives:
        latin:
          - family: Inter
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: Almost the same width, so lines keep their length. Text is a little lighter.
---

# Design System Inspiration of Netflix

## Overview

### Visual Theme & Atmosphere

Netflix's public home page is a dark wall of posters with one question on it: which address do you want to start with. On 2026-12-29 the page is pure black, with film and series art behind the first screen, a white headline of 56px and one red button beside an email field. The red `#e50914` is kept for the buttons that lead to an account and for the logo; only a thin glowing arc under the first screen comes near it. [Home](https://www.netflix.com/)

Everything is set in one family, Netflix Sans. Controls are nearly square, with 4px corners; posters have 8px. The Help Center turns the scheme round: white ground, near-black text and a black main button, with the red kept for Sign in. The catalogue behind the sign-in was not read, so nothing here describes how the player, the profiles or the rows of the app look.

**Key characteristics:**
- Pure black ground, white text, and white at 70% for everything second
- One red for the way in; a grey at 40% for any other button on black
- Netflix Sans throughout, 700 for the headline and 500 for heads and buttons
- 4px corners on controls, 8px on posters, 16px on panels
- A white ring of 2px around whatever has the keyboard

### Primary tasks

- Enter an email address to create or restart a membership
- Sign in
- Look through what is popular now
- Read what it costs and how to cancel
- Find help or get in touch

### Brand Narrative

Netflix says of itself that it is here to entertain the world, one fan at a time: series, films and games, for more than half a billion people in more than 190 countries and 50 languages. [About Netflix](https://about.netflix.com/en), read on 2026-12-29.

The type tells a part of the same story. Dalton Maag drew Netflix Sans between 2017 and 2023 to give the brand one voice from billboards to subtitles, working with the marketing and the product teams; it covers Latin, Greek, Cyrillic and Vietnamese. [Dalton Maag](https://www.daltonmaag.com/portfolio/custom-fonts/netflix-sans.html)

### Principles

Netflix publishes principles about how it works, not about design. Its culture memo names four: the dream team, people over process, uncomfortably exciting, and great and always better. [Culture memo](https://jobs.netflix.com/culture)

What the pages do, read on 2026-12-29:

1. **The art is the colour.** The interface is black, white and grey; posters bring the rest.
2. **Red is the way in.** It marks Get Started, Sign In and, on the sign-in page, Continue. No other control that was read has it.
3. **One thing to do.** The first screen has a single field and a single button.

### Personas

Netflix speaks of fans of any mood and taste, in more than 190 countries. No individual persona was verified.

## Colors

### Home and sign-in

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `primary` | `#e50914` | Get Started, Sign In, Continue on the sign-in page |
| `primary-hover` | `#c11119` | the same buttons on hover |
| `primary-pressed` | `#99161d` | the same buttons pressed |
| `on-primary` | `#ffffff` | their label |
| `canvas` | `#000000` | home and sign-in page |
| `ink` | `#ffffff` | headlines and heads |
| `surface` | `#232323` | behind a poster while it loads |
| `row` | `#2d2d2d` | a question at the end of the home page |
| `row-hover` | `#414141` | the same on hover |
| `footer` | `#161616` | foot of the sign-in page |

### Help Center

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `help-canvas` | `#ffffff` | page |
| `help-ink` | `#221f1f` | heads of the topics |
| `help-action` | `#0f0f0f` | Contact Us |
| `help-footer` | `#fafafa` | foot of the page |

Text on black is white with alpha rather than a set of greys: `rgba(255, 255, 255, 0.7)` for supporting text and links, `rgba(255, 255, 255, 0.5)` for the smallest print. The Help Center does the same with `rgba(0, 0, 0, 0.7)`.

## Typography

### Faces by surface and script

| Surface | Latin | Who says so |
|---|---|---|
| Home page and sign-in page, South Korea in English | Netflix Sans | drawn by Chromium, 2026-12-29 |
| Help Center | Netflix Sans | the same |
| The app and title cards | Netflix Sans | shown by its maker, [Dalton Maag](https://www.daltonmaag.com/portfolio/custom-fonts/netflix-sans.html); not opened |

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `hero` | Netflix Sans | 56px | 70px | 700 | normal | headline of the home page | 2026-12-29 |
| `help-title` | Netflix Sans | 40px | 50px | 800 | normal | headline of the Help Center | 2026-12-29 |
| `form-title` | Netflix Sans | 32px | normal | 700 | normal | headline of the sign-in page | 2026-12-29 |
| `heading` | Netflix Sans | 24px | normal | 500 | normal | Trending Now and the other heads of the home page | 2026-12-29 |
| `question` | Netflix Sans | 24px | normal | 400 | normal | questions and answers at the end of the home page | 2026-12-29 |
| `lead` | Netflix Sans | 20px | normal | 500 | normal | sentence under the headline | 2026-12-29 |
| `help-group` | Netflix Sans | 18px | 27px | 700 | normal | head of a group of topics | 2026-12-29 |
| `body` | Netflix Sans | 16px | 24px | 400 | normal | text beside the email field | 2026-12-29 |
| `footer` | Netflix Sans | 14px | 21px | 400 | normal | links of the footer | 2026-12-29 |
| `note` | Netflix Sans | 12px | normal | 400 | normal | company details at the end | 2026-12-29 |

- 700 is for the headline, 500 for heads and buttons, 400 for reading. The Help Center goes up to 800 and uses 700 for its buttons.
- Tracking is normal at every size of the home page; the buttons of the Help Center open by 1%.
- Where the table says normal for the line height, the page leaves it to the font.

| Evidence class | Netflix status |
|---|---|
| **Official product-use** | Netflix Sans, by the account of its maker |
| **Live surface-use** | Netflix Sans on the three pages read |
| **Official distributed asset** | none; the maker lists it as exclusive to Netflix |
| **Unresolved** | other scripts: the Korean page was not read |

### Brand face, substitute, safe default

- **Brand face:** Netflix Sans. Dalton Maag lists it as exclusive to Netflix, and no public way to get it was found.
- **Substitute, not the brand face:** Rubik: the same plain build, 1.6% wider at 400 and as dark at 400, 500 and 700; its corners are slightly rounded. Inter keeps the line length, the same width to within 0.2% at 400, and is 2.5% lighter.
- The comparison was made at 400, 500 and 700; the 800 of the Help Center was not compared.
- **Safe default (not the brand face):** none listed.

## Layout

Read at 1440px wide. The content of the home page is 1144px wide, 148px from each side. The email field (367px) and the button (213px) stand side by side with 8px between them, both 56px high. Posters are 180 by 252px in a row that goes on past the edge. Questions are bars of 1144 by 84px. The Help Center keeps its topics in cards of 600px.

### Responsive Behavior

Only the desktop width of 1440px was read. How the header folds, and the sizes on a phone, are not known here.

## Elevation & Depth

On black nothing read has a shadow. In the Help Center the search box has one, `0px 3px 10px rgba(0, 0, 0, 0.125)`; its cards have an edge instead.

## Motion & Easing

Read from the controls on 2026-12-29: buttons change their fill in `0.25s` with `cubic-bezier(0.4, 0, 0.68, 0.06)`, and at once when pressed; posters grow in `0.2s`, ease-in-out; the label of the email field moves in `0.25s` with the same curve as the buttons. The Help Center uses `0.15s`, ease.

## Components

Read at 1440 by 1000px with a real pointer and the Tab key. Nothing was typed, no form was sent and no poster was opened.

| Component | Height and corners | Padding and type | At rest |
|---|---|---|---|
| `primary-action` | 56px, corners 4px | 12px 24px; 24px / 500 | fill `#e50914`, label `#ffffff` |
| `sign-in` | 32px, corners 4px | 4px 16px; 14px / 500 | fill `#e50914`, label `#ffffff` |
| `quiet-action` | 40px, corners 4px | 6px 16px; 16px / 500 | fill `rgba(128, 128, 128, 0.4)`, label `#ffffff` |
| `email-field` | 56px, corners 4px | 24px 16px 8px; 16px / 400 | fill `rgba(22, 22, 22, 0.7)`, label `#ffffff`, edge `1px solid rgba(128, 128, 128, 0.7)` |
| `title-card` | 252px, corners 8px | 0px | fill `#232323`, label `#ffffff` |
| `question-row` | 84px, square | 24px; 24px / 400 | fill `#2d2d2d`, label `#ffffff` |
| `plan-panel` | corners 16px | — | no fill of its own, label `#ffffff` |
| `help-action` | 48px, corners 4px | 12px 20px; 16px / 700 | fill `#0f0f0f`, label `#ffffff` |
| `help-join` | 34px, corners 4px | 5px 16px 6px; 14px / 700 | no fill of its own, label `#000000`, edge `1px solid rgba(182, 182, 182, 0.7)` |
| `help-search` | 42px, corners 2px | 9px 16px 9px 52px; 16px / 400 | fill `#ffffff`, label `#000000` |
| `help-card` | corners 8px | 12px 12px 0px | fill `#ffffff`, edge `1px solid rgba(128, 128, 128, 0.4)` |

- `primary-action`: Get Started, the main button of the home page, beside the email field and again at the end, 213.3px wide.
- `sign-in`: Sign In in the header, 76.9px wide.
- `quiet-action`: Learn More on the panel about the plan with advertising.
- `email-field`: Email address beside Get Started, 366.8px wide. Fill and edge belong to a layer behind the input; the label is rgba(255, 255, 255, 0.7). Nothing was typed.
- `title-card`: A poster in the row Trending Now, 180 by 252px, with its rank beside it at 100px. Not opened.
- `question-row`: A question of the list at the end of the page, 1144px wide. The fill belongs to the heading around the button.
- `plan-panel`: The panel about the plan with advertising, 1044 by 77px, on a dark violet picture.
- `help-action`: Contact Us in the Help Center.
- `help-join`: Join Netflix in the header of the Help Center; Sign in beside it is the red button at 32px.
- `help-search`: Search field of the Help Center, 596px wide, in a box with a soft shadow.
- `help-card`: A group of topics in the Help Center, 600px wide.

---
**Verified:** 2026-12-29
**Tier 1 sources:** [home](https://www.netflix.com/), served as South Korea in English, [sign-in](https://www.netflix.com/login), [Help Center](https://help.netflix.com/en), [About](https://about.netflix.com/en).
**Earlier text:** until this day the file described the signed-in app from memory, with a canvas of #141414, a scale of greys and timings for hover previews. None of it had a source and none was kept.
**Conflicts unresolved:** none

### States

| Component | Hover | Pressed | Keyboard focus |
|---|---|---|---|
| `primary-action` | #c11119 | bg #99161d; fg rgba(255, 255, 255, 0.7) | outline 2px solid #ffffff; outline-offset 2px |
| `sign-in` | #c11119 | bg #99161d; fg rgba(255, 255, 255, 0.7) | outline 2px solid #ffffff; outline-offset 2px |
| `quiet-action` | rgba(128, 128, 128, 0.3); 3% larger | bg rgba(128, 128, 128, 0.3); fg rgba(255, 255, 255, 0.7); 3% larger | outline 2px solid #ffffff; outline-offset 2px |
| `email-field` | no change seen | not read | outline 2px solid #ffffff; outline-offset 2px; the label moves to the top of the field |
| `title-card` | 1.05 times larger | 1.05 times larger | not read |
| `question-row` | #414141 | #414141 | outline 2px solid #ffffff; outline-offset 2px |
| `help-action` | rgba(0, 0, 0, 0.7) | bg rgba(0, 0, 0, 0.5); fg rgba(255, 255, 255, 0.7) | bg #000000; a 2px #000000 line just outside the edge |
| `help-join` | bg rgba(128, 128, 128, 0.2); border #000000 | bg rgba(128, 128, 128, 0.1); fg rgba(0, 0, 0, 0.7) | a 2px #000000 line just outside the edge |
| `help-search` | no change seen | not read | no change seen on the input itself |

The ring around a poster on keyboard focus is the one the browser draws by itself, so it is not listed. Error states of the field were not triggered.

## Do's and Don'ts

### Do

- Keep the ground pure black and let pictures bring the colour.
- Use #e50914 for the one action that leads to an account.
- Give any other button on black the grey fill at 40%.
- Set text in Rubik named as the substitute where Netflix Sans is not licensed.

### Don't

- Don't use the red as a background or for links.
- Don't round controls beyond 4px.
- Don't describe the player, the profiles or the rows of the app from these pages.
- Don't put a drop shadow on black.

## Voice & Tone

Direct and generous. The headline says what there is ("Unlimited movies, TV shows, and more"), the next line what it costs and that one can cancel, and the button what happens: Get Started. Questions at the end are asked in the reader's words. [Home](https://www.netflix.com/)

## Agent Prompt Guide

- Main button: `#e50914`, white label, 4px corners, 56px high beside a field of the same height, 24px / 500; `#c11119` on hover, `#99161d` pressed.
- Field on black: `rgba(22, 22, 22, 0.7)` with a 1px `rgba(128, 128, 128, 0.7)` edge.
- Second button: `rgba(128, 128, 128, 0.4)`, white label.
- Headline: Netflix Sans 700, 56px / 70px, white on `#000000`; supporting text white at 70%.
- Poster: 180 by 252px, 8px corners, 1.05 times larger on hover in 0.2s.

## Governance

### Known Gaps

- The app behind the sign-in is not described here.
- The page on a phone and on a television was not read.
- Error and loading states were not seen.
