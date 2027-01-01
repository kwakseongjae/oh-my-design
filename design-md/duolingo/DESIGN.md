---
name: Duolingo
colors:
  primary: '#58cc02'
  primary-lip: '#58a700'
  mask: '#89e219'
  accent: '#1cb0f6'
  whale: '#1899d6'
  canvas: '#ffffff'
  foreground: '#777777'
  eel: '#4b4b4b'
  on-primary: '#ffffff'
  cardinal: '#ff4b4b'
  bee: '#ffc800'
  fox: '#ff9600'
  beetle: '#ce82ff'
  fire-ant: '#ea2b2b'
  polar: '#f7f7f7'
  swan: '#e5e5e5'
  hare: '#afafaf'
  iguana: '#ddf4ff'
  sea-sponge: '#d7ffb8'
  turtle: '#a5ed6e'
  walking-fish: '#ffdfe0'
  deep-martin: '#100f3e'
  eclipse: '#000437'
  black-text: '#3c3c3c'
  super-band: '#1a1e4c'
  night-title: '#042c60'
  chess: '#00cd9c'
typography:
  button:
    fontSize: 15px
    fontWeight: 700
    letterSpacing: 0.8px
    use: Four measured homepage CTAs; uppercase labels; computed line-height normal
  research-link:
    fontSize: 17px
    fontWeight: 700
    use: Inline research link; measured line-height 24px
  course-label:
    fontSize: 15px
    fontWeight: 700
    use: Visible English label inside a 17px/400 anchor
  language-link:
    fontSize: 13px
    fontWeight: 700
    use: Footer site-language links; measured line-height 16px
  section-title:
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    fontFamily: feather, sans-serif
    use: the second and the third of the green titles of the page on results on a phone, in the display face; the two lines of the first one stand wider apart
  page-title:
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    fontFamily: duolingo-sans, sans-serif
    use: title of the chess page on a phone, in the text face
  feature-title:
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    fontFamily: duolingo-sans, sans-serif
    use: titles under the pictures of the chess page
  question:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 24px
    fontFamily: duolingo-sans, sans-serif
    use: questions that open, names of subjects
  lead:
    fontSize: 20px
    fontWeight: 400
    lineHeight: 28px
    fontFamily: duolingo-sans, sans-serif
    use: text under the titles of the chess page
  benefit-title:
    fontSize: 19px
    fontWeight: 700
    lineHeight: 28.5px
    fontFamily: duolingo-sans, sans-serif
    use: title of a card on Super
  benefit-text:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 25.5px
    fontFamily: duolingo-sans, sans-serif
    use: text of a card on Super
  body:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 24px
    fontFamily: duolingo-sans, sans-serif
    use: text of the sections on the home page
  tile-title:
    fontSize: 17px
    fontWeight: 700
    lineHeight: 20.4px
    fontFamily: duolingo-sans, sans-serif
    use: name of a course on its tile
  tile-note:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 20px
    fontFamily: duolingo-sans, sans-serif
    use: second line on a course tile
  footer-link:
    fontSize: 15px
    fontWeight: 700
    lineHeight: 22px
    fontFamily: duolingo-sans, sans-serif
    use: links on the green footer
  course-name:
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.8px
    fontFamily: duolingo-sans, sans-serif
    use: names in the strip of courses on the home page
  row-link:
    fontSize: 15px
    fontWeight: 700
    lineHeight: 21px
    letterSpacing: 0.5px
    fontFamily: duolingo-sans, sans-serif
    use: link under the name of a subject on the company's page
  label:
    fontSize: 15px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.8px
    fontFamily: duolingo-sans, sans-serif
    use: words of the buttons on Super
rounded:
  button: 12px
  web-ui-root-default: 16px
spacing:
  button-inline: 16
  hero-cta-gap: 12
components:
  button-primary:
    type: button
    backgroundColor: '#58cc02'
    textColor: '#ffffff'
    rounded: 12px
    height: 46px
    size: 330px x 46px
    typography: 15px / 700 / duolingo-sans
    hover: filter brightness(1.1)
    shadow: '#58a700 0px 4px 0px 0px'
    pressed: shadow none, translateY(4px), filter brightness(1.1)
    use: The green button under the headline. It stands on a strip of a darker green. Under the pointer it grows a little lighter; pressed, it goes down onto the strip and the strip is gone.
  button-outline:
    type: button
    backgroundColor: '#ffffff'
    textColor: '#1cb0f6'
    border: '2px solid #e5e5e5'
    rounded: 12px
    height: 48px
    size: 330px x 48px
    typography: 15px / 700 / duolingo-sans
    hover: filter brightness(0.9)
    shadow: '#e5e5e5 0px 2px 0px 0px'
    pressed: shadow none, translateY(2px), filter brightness(0.9)
    use: 'The white button under the green one, for those who have an account: a grey edge, a thin grey strip under it and blue words. Under the pointer it grows a little darker; pressed, it goes down onto the strip.'
  button-super-trial:
    type: button
    textColor: '#000437'
    rounded: 12px
    padding: 0px 16px
    height: 50px
    typography: 15px / 700
    hover: 'filter brightness(1.1); computed ::before fill remains #ffffff and label #000437'
    pressed: 'transform: matrix(1, 0, 0, 1, 0, 4); ::before box-shadow: none; hover filter brightness(1.1) retained'
    use: 'Try 1 week free is a 154px-wide button on the #100f3e Super section. Its transparent element has a white ::before face and a 4px rgba(255, 255, 255, 0.5) lip.'
  button-certify:
    type: button
    textColor: '#1cb0f6'
    rounded: 12px
    padding: 0px 16px
    height: 50px
    typography: 15px / 700
    hover: 'filter brightness(0.9); computed ::before fill remains #ffffff and label #1cb0f6'
    pressed: 'transform: matrix(1, 0, 0, 1, 0, 2); ::before box-shadow: none; hover filter brightness(0.9) retained'
    use: 'Certify your English is a 330px-wide link to the Duolingo English Test. Its transparent element sits on white; ::before paints white with a 2px #e5e5e5 border and 2px lip.'
fonts:
  roles:
    sans: duolingo-sans
    display: feather
---

# Design System Inspiration of Duolingo

## Overview

### Visual Theme & Atmosphere

White pages with round thick letters, and buttons that stand on a solid strip. The page on chess turns to teal, the one on Super to dark blue.

Duolingo teaches languages, chess, maths and music. The home page is white with much room around few things, and green marks the logo, most titles of the sections and the main button. Buttons and tiles have no blurred shadow there: a strip of a darker tone, or of grey, lies under them, so that they look like keys to press. A drawing of cartoon characters takes one half of most of its sections, a title and a few lines the other. Super, the paid plan, has pages in dark blue, and the page on chess a pale teal ground with teal buttons.

- The depth of a button is a hard edge: a darker green strip under the green one, a grey strip under the white one.
- The ground says where one is: white on the home page, a sky-blue bar over the list of courses, dark blue on Super, pale teal on chess.
- Most section titles on the home page stand in the round display face in green, those of Super in white; questions and names of courses are in the text face, bold and dark grey.
- The footer of the home page is a whole green field, and its links are paler greens instead of white.
- Pressed, a button goes down as far as its strip is high, and the strip is gone.

This is our reading of the screens, not the company's own words.

Read signed out on 2 January 2027: the home page on a desktop; on a phone the list of courses, Super, chess, the page on results and the company's own page, which is in English. The app, the lessons and everything behind the sign-in were not read. The address of the design guide, design.duolingo.com, leads to the design articles of the company's blog, so no published values stand here.

### Primary tasks

- Start learning or return to an existing account through the two hero actions.
- Choose a language course, Chess or Math in the course strip.
- Follow the research link, explore Super, or visit the English Test through the corresponding homepage actions.
- Maintain a practice habit: the [official widget article](https://blog.duolingo.com/widget-feature/) explains how the widget shows daily lesson status and streak length to encourage another lesson.

### Brand Narrative

In the founder's 2020 retrospective, the idea for Duolingo emerges in 2011 while Luis von Ahn is a computer-science professor at Carnegie Mellon; he names Severin Hacker as his cofounder. The account describes an initially free website combining language learning with a game and says the app launched in 2012. Free access and motivation are connected in that account, rather than treated as separate brand themes.

The custom display typography has a similarly concrete origin. Monotype's creator account describes refining Johnson Banks' logotype concept and extending forms inspired by Duo into the Feather Bold display face. It places that work within a wider refresh with Duolingo's design and marketing team. This is documented brand history, distinct from the current CSS-family measurements.

The 2026 core-tabs article adds a present-day design direction: reconcile a growing set of tabs through clearer hierarchy, purposeful spacing and a consistent framework while allowing each tab to retain its purpose. Its stated rollout was live on iOS and forthcoming on Android at publication; no later rollout status is inferred here.

### Principles

- **Learners first.** The founder's letter names this operating principle and describes testing assumptions with data.
- **Make practice inviting.** The same letter connects fun and gamification with persistence; the widget article gives an example focused on daily practice and streak status.
- **Consistency with purpose.** The core-tabs article explains why artwork or a repeated layout should still communicate something useful.
- **Simplicity with clarity.** That article treats removal of elements as a decision about what learners need to understand.
- **Visible construction.** In the measured homepage actions, a solid face, distinct bottom lip and whole-control hover filter provide the reference's concrete button treatment. This is an observed implementation pattern.

### Personas

No first-party persona study was verified; the prior fictional profiles are not treated as research.

## Colors

The homepage exposes 362 computed root custom properties, including 301 `--color-*` entries. The following values come from those properties; actual uses are specified only where the capture identifies them. The names are the live CSS names, rather than a reconstructed official palette.

| Role or live name | Value | Evidence and use |
|---|---|---|
| Primary / owl | `#58cc02` | `--color-owl`; Get started `::before` face |
| Primary lip / tree-frog | `#58a700` | `--color-tree-frog`; primary face's solid bottom shadow |
| Mask green | `#89e219` | `--color-mask-green`; root palette value |
| Accent / macaw | `#1cb0f6` | `--color-macaw`; outlined action labels and research link |
| Whale | `#1899d6` | `--color-whale`; root palette value |
| Canvas / snow | `#ffffff` | `--color-snow`; homepage surface and white button faces |
| Foreground / wolf | `#777777` | `--color-wolf`; dominant paragraph ink, five `<p>` observations |
| Eel | `#4b4b4b` | `--color-eel`; also present in the text census |
| On-primary | `#ffffff` | Primary action's visible label |
| Cardinal | `#ff4b4b` | `--color-cardinal`; root palette value |
| Bee | `#ffc800` | `--color-bee`; root palette value |
| Fox | `#ff9600` | `--color-fox`; root palette value |
| Beetle | `#ce82ff` | `--color-beetle`; root palette value |
| Fire-ant | `#ea2b2b` | `--color-fire-ant`; root palette value |
| Polar | `#f7f7f7` | `--color-polar`; root palette value |
| Swan | `#e5e5e5` | `--color-swan`; outlined action faces' border and lip |
| Hare | `#afafaf` | `--color-hare`; site-language button text in the survey |
| Iguana | `#ddf4ff` | `--color-iguana`; root palette value |
| Sea-sponge | `#d7ffb8` | `--color-sea-sponge`; root palette value |
| Turtle | `#a5ed6e` | `--color-turtle`; footer link ink |
| Walking-fish | `#ffdfe0` | `--color-walking-fish`; root palette value |
| Deep-martin | `#100f3e` | `--color-deep-martin`; background behind the Super action |
| Eclipse | `#000437` | `--color-eclipse`; Super action label |
| Black-text | `#3c3c3c` | `--color-black-text`; survey's site-language wrapper ink |

The paragraph census separates reading text from navigation: paragraphs are `#777777` ×5 and link blue `#1cb0f6` ×1. The most frequent text colour overall is footer green `#a5ed6e` ×67. It should not become the body foreground just because it leads that count.

The logo anchor's own raw colour is `#0000ee` in the survey. Its visible content is a graphic; that default link colour is not used as the brand's visible link token.

Cardinal, Bee, Fox, Beetle and the lighter palette values above are confirmed CSS values. Their precise assignment to lesson errors, XP, hearts, streaks or selected answers was not measured here.

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of the home page, tiles and white buttons
- `rgba(0, 205, 156, 0.1)`: ground at the top and the foot of the chess page, laid over white
- `eclipse` (`#000437`): ground of the Super page and its top bar
- `super-band` (`#1a1e4c`): the lighter bands and the footer of the Super page
- `deep-martin` (`#100f3e`): the dark section on Super within the home page
- `rgba(255, 255, 255, 0.1)`: a card on the dark blue of Super

**Text**
- `eel` (`#4b4b4b`): headline of the home page, questions, names of courses
- `black-text` (`#3c3c3c`): text in the list on the page on results
- `foreground` (`#777777`): running text under a title
- `hare` (`#afafaf`): small labels, links at the foot of a page, arrows
- `night-title` (`#042c60`): the title over the falling phones on the home page
- `sea-sponge` (`#d7ffb8`): headings on the green footer
- `turtle` (`#a5ed6e`): links on the green footer and the line across it

**Lines**
- `swan` (`#e5e5e5`): edges of tiles and white buttons, lines between questions

**Accents**
- `primary` (`#58cc02`): the main button, section titles and the footer of the home page
- `accent` (`#1cb0f6`): words of the white button, links in text, the bar over the list of courses
- `chess` (`#00cd9c`): the main button of the chess page and the words of its white ones

## Typography

### Evidence classes

| Evidence class | Finding |
|---|---|
| Official product use | The former Duolingo typography-guidelines URL redirects to the design blog. Its old product-use instructions were not recovered as a live document. |
| Live-loaded | `document.fonts` lists `duolingo-sans 100 900 normal`, `duolingo-sans 100 900 italic` and `feather 700 normal` on the homepage. These exact CSS family names populate the family tokens. |
| Creator-documented brand history | [Monotype's project account](https://www.monotype.com/studio/portfolio/duolingo) names Feather Bold as a custom display face developed with Johnson Banks from Duo's forms and used in the brand refresh. This documents its origin and communications role; it does not identify the font of every current product control. |
| Official distributed assets | No downloadable font package or font licence was opened. No font file was downloaded. |
| Declared-only | The census reports `sans-serif` on the body and `duolingo-sans, sans-serif` on the first h1 and button. The generic declaration is not a brand family token. |
| Unresolved | The census's `fontFaces` list is empty and eight first-party CDN stylesheets were unreadable to its stylesheet walk. Text inspection of those stylesheets found no `@font-face` rule. The actual font-file URLs and the commercial identity behind `duolingo-sans` remain unresolved. Substitute: none chosen. |

Only the live-loaded families are eligible for a live specimen. The documented Feather Bold history remains useful independently of identifying the census alias `feather`; the alias alone is not proof of a particular font file or licence.

### Measured interface metrics

| Element | Family | Size / weight | Line height | Tracking |
|---|---|---|---|---|
| Four measured CTA labels | `duolingo-sans` | 15px / 700 | `normal` | 0.8px |
| English course anchor | `duolingo-sans` | 17px / 400 | 20px | `normal` |
| Visible English label inside that anchor | `duolingo-sans` | 15px / 700 | Not separately captured | Not separately captured |
| Inline research link | `duolingo-sans` | 17px / 700 | 24px | `normal` |
| Footer site-language links | `duolingo-sans` | 13px / 700 | 16px | Not captured by survey |

The CTA labels appear uppercase in the viewport and control crops. Their measured family is `duolingo-sans`.

The root also exposes a type vocabulary: page-title large `2.5rem / 2.75rem`, page-title small `2rem / 2.25rem`; heading large `1.75rem / 2rem`, medium `1.5rem / 2rem`, small `1.25rem / 1.5rem`, xsmall `1rem / 1.25rem`. Those title and heading weights are 700. Body size is `1.25rem`, line height `1.75rem`, with spacious line height `2rem` and weights 400/700. Caption is `1rem / 1.5rem`, weights 400/700. Label medium is `1rem / 1rem`, large `1.5rem / 1.5rem`, both 700, uppercase, with `0.04em` tracking. These are computed custom-property values, not measurements of the hero or a complete app type scale; no root rem-to-pixel conversion is assumed.

## Layout

At 1440×1000, the hero places the character illustration on the left and its headline and actions on the right. The two actions are 330px wide and aligned, and the gap between their 50px boxes is 12px. A horizontal course strip sits at the bottom of the first viewport.

The full-page capture alternates illustration-and-copy sections, then opens into a device illustration, a dark Super panel, an English Test section and a green closing/footer area. White space separates the major content groups. These observations do not establish shared web and app spacing tokens.

Use the measured 16px horizontal action padding and 12px hero action gap for this layout. The actual measured action radius is 12px, while the root property `--web-ui_button-border-radius` reads `16px`. The root default is recorded separately from the control geometry. No global spacing unit or card-radius scale was established.

### Columns and margins

- www.duolingo.com, 1440 wide: content 988px; 226px from the edge; pictures covered 40% of the page when it was read
- www.duolingo.com/courses, 390 wide: pictures covered 10% of the page when it was read
- www.duolingo.com/super, 390 wide: content 358px; 16px from the edge; 16, 56px between blocks; pictures covered 23% of the page when it was read
- www.duolingo.com/chess, 390 wide: content 358px; 16px from the edge; 86px between blocks; pictures covered 26% of the page when it was read
- www.duolingo.com/efficacy, 390 wide: content 343px; 24px from the edge; 130px between blocks; pictures covered 38% of the page when it was read
- about.duolingo.com, 390 wide: content 330px; 30px from the edge; 28px between blocks; pictures covered 21% of the page when it was read

### Pictures

- Drawing, in First screen of the home page; Section with a drawing: Cartoon characters in flat colours, cut out on white without a frame. They play, fall or carry things, and objects around them are tilted like tiles.

### Responsive Behavior

The homepage was measured at 1440×1000. The list of courses, Super, chess, the page on results and the company page were read 390px wide on 2 January 2027. The widths at which the layout changes, side-rail collapse and touch-target rules remain unverified.

## Elevation & Depth

The solid lip survives re-measurement as a specific layered treatment:

| Measured face | Shadow on `::before` | Surface behind it |
|---|---|---|
| Green hero primary | `rgb(88, 167, 0) 0px 4px 0px 0px` | White homepage |
| White outlined account and certification actions | `rgb(229, 229, 229) 0px 2px 0px 0px` | White homepage |
| White Super action | `rgba(255, 255, 255, 0.5) 0px 4px 0px 0px` | Deep-martin `#100f3e` |

All three treatments have zero blur and spread. The Super lip is translucent white, so a rule that every lip must be a darker shade of its face would misdescribe this measured variant. No card elevation ladder, modal scrim or backdrop blur was established.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.button-3d`: `0 4px 0 0 #58a700`
- `shadow.button-outline-lip`: `0 2px 0 0 #e5e5e5`

## Motion & Easing

All six controls report the raw computed self transition `all 0s ease 0s`. The second four-action follow-up repeats that string and records `matrix(1, 0, 0, 1, 0, 0)` at rest, hover and keyboard focus. On press, Get started and Super change to `matrix(1, 0, 0, 1, 0, 4)`, while the account and certification actions change to `matrix(1, 0, 0, 1, 0, 2)`. Each `::before` box-shadow changes to `none`, removing the resting lip as the control moves through its depth. The hovered press retains `brightness(1.1)` on Get started and Super, and `brightness(0.9)` on the outlined actions. These are measured 3D press states; the captures do not establish a named duration scale, additional animation curves, release spring, celebration timing or reduced-motion behaviour.

---

Measured 2026-11-02. Live tokens and controls: [homepage](https://www.duolingo.com/). Narrative: [founder letter](https://blog.duolingo.com/duolingos-values-a-letter-from-the-ceo/), [app-design refresh](https://blog.duolingo.com/core-tabs-redesign/), [widget design](https://blog.duolingo.com/widget-feature/), [company and imprint](https://about.duolingo.com/?imprint#contact). Typeface creation: [Monotype's account](https://www.monotype.com/studio/portfolio/duolingo).

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### First screen of the home page

On white, a large drawing of floating characters stands at the left, the headline over two buttons of one width at the right: the green one with a darker green strip under it, below it the white one with a grey edge and blue words. A strip of courses with small flags runs along the foot between two grey lines.

- part: 1440px × 1000px · pad 283px 0px 0px · gap 213px
  - row: pushed apart · set in 295px 239.8px
    - picture (drawing: cartoon characters floating together, square, by the company): 424px × 424px · ground canvas
    - column: gap 43px
      - text (headline): 32px/700 · eel · 2 lines · centre
      - box: 330px × 46px · content in the middle · row · fill primary · corner 12px · shadow rgb(88, 167, 0) 0px 4px 0px 0px · centre
        - text "시작하기": 15px/700 track 0.8px · canvas
      - box: 330px × 48px · content in the middle · row · fill canvas · line 2px solid swan · corner 12px · shadow rgb(229, 229, 229) 0px 2px 0px 0px · centre · 16px after the one before
        - text "계정이 이미 있습니다": 15px/700 track 0.8px · accent
  - box: full × 80px · pad left 177.5px · gap 10px · row · line 2px solid swan | 0 | 2px solid swan | 0
    - icon (chevron-left, regular): 7px × 13px · hare
    - icon (own shape): 36px × 28px · #ff4b4b · 34.5px after the one before
    - text (course): course-name · foreground
    - icon (own shape): 35.5px × 28px · chess · 23.5px after the one before
    - text (course): course-name · foreground
    - icon (own shape): 36px × 28px · #ff4b4b · 22.9px after the one before
    - text (course): course-name · foreground
    - icon (own shape): 36px × 28px · accent · 23px after the one before
    - text (course): course-name · foreground
    - icon (own shape): 35.5px × 28px · #ff4b4b · 23px after the one before
    - text (course): course-name · foreground
    - icon (own shape): 35.5px × 28px · #78c800 · 23.6px after the one before
    - text (course): course-name · foreground
    - icon (own shape): 35.5px × 28px · #78c800 · 23.4px after the one before
    - text (course): course-name · foreground
    - box: 36px × 28px · content in the middle · row · fill #eeeeee · corner 4px · 23px after the one before
      - icon (own shape): 15px × 15px · #ff4b4b
    - text (course): course-name · foreground
    - icon (own shape): 36px × 28px · #ff4b4b · 23.1px after the one before
    - text (course): course-name · foreground
    - icon (chevron-right, regular): 7px × 13px · hare · laid under at middle right 177.5px

### Main button of the home page

The green button under the headline. It stands on a strip of a darker green. Under the pointer it grows a little lighter; pressed, it goes down onto the strip and the strip is gone.

- part: 330px × 50px · pad 0px 0px 4px · corner 12px
  - box: full × 46px · content in the middle · row · fill primary · corner 12px · shadow rgb(88, 167, 0) 0px 4px 0px 0px
    - text "시작하기": 15px/700 track 0.8px · canvas

### Second button of the home page

The white button under the green one, for those who have an account: a grey edge, a thin grey strip under it and blue words. Under the pointer it grows a little darker; pressed, it goes down onto the strip.

- part: 330px × 50px · pad 0px 0px 2px · corner 12px
  - box: full × 48px · content in the middle · row · fill canvas · line 2px solid swan · corner 12px · shadow rgb(229, 229, 229) 0px 2px 0px 0px
    - text "계정이 이미 있습니다": 15px/700 track 0.8px · accent

### Top bar of the home page

White, with the logo at the left and the choice of the site language at the right, in small grey letters with an arrow.

- part: 1440px × 72px · pad 12px 226px 18px · gap 8px · pushed apart after 1 · row · fill canvas
  - logo (combined): 178.5px × 41.5px · primary
  - text (site language): course-name line 17.25px · hare
  - icon (chevron-down, regular): 14px × 8px · hare

### Section with a drawing

A tall drawing beside a green title and three lines of grey text. On the home page the drawing changes sides from one section to the next.

- part: 988px × 530px · pad 0px 4.6px 0px 0px · pushed apart · row
  - picture (drawing: cartoon characters with a microscope, tall, by the company): 414px × 530px · ground canvas
  - column: gap 26px
    - text (section title): 48px/700 · primary
    - text (section text): body · foreground · 3 lines

### Blue bar over the courses

The bar that stays at the top of the list of courses on a phone: the white wordmark at the left, the menu at the right, on sky blue.

- part: 390px × 70px · pad 18px 29px 16px 24px · pushed apart · row · fill accent
  - logo (wordmark): 153px × 36px · canvas
  - icon (menu, bold): 30px × 20px · canvas

### Course tile

On the list of courses on a phone: a white tile with a grey edge that is thicker at the foot, so that it looks like a key of a keyboard. That of a language has the flag above, the name of the course and a grey line of the number of learners below it, all in the middle. 2 stand beside each other, 12px apart.

- part: 159px × 217px · pad 46px 14px 34.6px · gap 22px · fill canvas · line 2px solid swan | 2px solid swan | 4px solid swan | 2px solid swan · corner 16px
  - picture (drawing: flag of a country, wide, by the company): 88px × 67.9px · corner 16px · centre
  - text (course title): tile-title · eel · centre
  - text (number of learners): tile-note · foreground · centre · 6.2px after the one before

### First screen of Super on a phone

The paid plan opens on dark blue. A drawing of a cartoon bird in a beam of light fills the upper part, the title in large white letters lies over its foot, and below it stand two lines and a white button whose words run from green through blue to pink.

- part: 390px × 596.8px · pad 0px 0px 28px · gap 34px
  - picture (drawing: cartoon bird in light, square, by the company): full × 400px · ground eclipse
  - text (super text): 24px/400 line 31.92px · canvas · 2 lines · centre
  - box: 358px × 46px · content in the middle · row · fill canvas · corner 16px · shadow rgba(255, 255, 255, 0.4) 0px 4px 0px 0px · centre · 24.9px after the one before
    - text "1주 무료 체험 시작하기": label · linear-gradient(175deg, rgb(38, 246, 99) -20%, rgb(38, 138, 255) 50%, rgb(252, 85, 255) 115%)
  - text (super title): 44px/700 line 47.52px · canvas · 2 lines · laid over at bottom 178px middle

### Top bar of Super

On the page of Super on a phone: dark blue, with the plan's own lettering over the wordmark at the left. The sign-in button has no fill: a half clear white edge, thicker at the foot, and white words.

- part: 390px × 66px · pad 11px 8px 3px · pushed apart · row · fill eclipse
  - logo (combined): 122.5px × 51.5px · canvas
  - box: 160px × 42px · content in the middle · row · line 2px solid rgba(255, 255, 255, 0.5) · corner 16px · shadow rgba(255, 255, 255, 0.5) 0px 2px 0px 0px · top
    - text "로그인": label · canvas

### Card on Super

One card of a row that is turned sideways on a phone: a bold line and two lines of text in the middle, on a slightly lighter blue without an edge. The dots that count the cards stand under it on the page.

- part: 300px × 180px · pad 45.6px 32px 46.9px · gap 8px · fill rgba(255, 255, 255, 0.1) · corner 16px
  - text (card title): benefit-title · canvas · centre
  - text (card text): benefit-text · canvas · 2 lines · centre

### Feature on the chess page

On the page on chess on a phone, one of several that follow each other: a tall drawing of a phone with a lesson on it, a small grey label, a bold title, two lines of text and a white button with teal words, all in the middle. 86px to the one below.

- part: 358px × 691.8px · pad 0px 0px 4px · gap 36px
  - picture (drawing: phone with a chess lesson, tall, by the company): 220px × 455.8px · centre
  - text (feature label): 16px/700 line 16px track 0.64px · hare · centre
  - text (feature name): feature-title · eel · centre · 8px after the one before
  - text (feature text): lead · foreground · 2 lines · centre · 12.5px after the one before
  - box: full × 44px · content in the middle · row · fill canvas · line 1px solid swan · corner 16px · shadow rgb(229, 229, 229) 0px 3px 0px 1px · 28px after the one before
    - text "플레이하기": 16px/700 line 42px track 0.64px · chess

### Question that opens

On the page on chess on a phone: a bold question with a grey arrow at the right and a thick grey line under it. Closed, as it was read. 32px to the one below.

- part: 358px × 58px · pushed apart
  - row: pushed apart · set in 0px 4px
    - text (question in one line): question · eel
    - icon (chevron-down, light): 17.5px × 9.5px · hare
  - rule: full × 2px · swan

### Subject on the company's page

On the company's own page on a phone: a pale tile with a small coloured sign at the left, the name of a subject and a blue link in capitals beside it.

- part: 330px × 80px · pad 0px 64.8px 0px 0px · gap 20px · row
  - picture (drawing: subject sign on a tile, wide, by the company): 120px × 80px · corner 10px
  - column: gap 8px
    - text (subject name): question · eel
    - text "LEARN MORE": row-link · accent

### Main button and field

- Button "시작하기", the green button of the first screen, 330 × 50px, desktop: hover: filter brightness(1.1); pressed: moves 4px down, filter brightness(1.1), shadow none; focus: no change.
- Button "계정이 이미 있습니다", the white button under it, 330 × 50px, desktop: hover: filter brightness(0.9); pressed: moves 2px down, filter brightness(0.9), shadow none; focus: no change.
- Button "1주 무료 체험 시작하기", the white button of the first screen of Super, 358 × 50px, phone: pressed: moves 4px down, shadow none; focus: no change.
- Button "플레이하기", the teal button at the top of the chess page, 358 × 48px, phone: pressed: moves 4px down, shadow none; focus: no change.
- Button "계정이 이미 있습니다", the pale button under it, 358 × 48px, phone: pressed: moves 4px down, shadow none; focus: no change.

### Shared action construction

The four CTAs measured on 2 November 2026 are 50px high with 12px corner radii, `0px 16px` element padding and 15px/700 labels with 0.8px tracking. Their own backgrounds are `rgba(0, 0, 0, 0)` and their own box shadows are `none`. The visible faces and lips are on `::before`. Keep that distinction when implementing the layered construction. The entries `button-primary` and `button-outline`, read again on 2 January 2027, give the face as one sees it, without the lip, which is their shadow; the other two omit the transparent element's `bg`.

| Control | Width | Label | Visible `::before` face and depth | Hover change | Measured pressed change |
|---|---|---|---|---|---|
| Get started, hero link to `/register` | 330px | `#ffffff` | `#58cc02`, 330×46px; `#58a700` shadow `0px 4px 0px 0px` | Element filter `none` → `brightness(1.1)` | Transform `matrix(1, 0, 0, 1, 0, 4)`; `::before` box-shadow `none` |
| I ALREADY HAVE AN ACCOUNT, button | 330px | `#1cb0f6` | `#ffffff`, 330×48px; 2px solid `#e5e5e5` border and `0px 2px 0px 0px` shadow | `none` → `brightness(0.9)` | Transform `matrix(1, 0, 0, 1, 0, 2)`; `::before` box-shadow `none` |
| Try 1 week free, Super button | 154px | `#000437` | `#ffffff`, 153.984×46px; `rgba(255, 255, 255, 0.5)` shadow `0px 4px 0px 0px` over `#100f3e` | `none` → `brightness(1.1)` | Transform `matrix(1, 0, 0, 1, 0, 4)`; `::before` box-shadow `none` |
| Certify your English, English Test link | 330px | `#1cb0f6` | `#ffffff`, 330×48px; same 2px `#e5e5e5` border and 2px lip as the account action | `none` → `brightness(0.9)` | Transform `matrix(1, 0, 0, 1, 0, 2)`; `::before` box-shadow `none` |

The computed face and text colour values remain unchanged during hover; the filter acts on their rendered composite. These are filter states, not separately measured hover hex colours.

For the measured 3D press, move the complete control down by its resting lip depth and remove the `::before` shadow: 4px for Get started and Super, 2px for the account and certification actions. All four start at `matrix(1, 0, 0, 1, 0, 0)`. Their pressed snapshots match both `:active` and `:hover`, retaining the respective hover brightness filter; face fill, label colour, border and dimensions do not change in the compared styles.

### Text links

The English course anchor is 106.8×27.8px, square, unpadded, transparent over white, with `#777777` visible label ink. The inline research link is 210.1×20px, square, unpadded, transparent over white, with `#1cb0f6` ink and no border or shadow. Neither acquired a style change on hover or keyboard focus within the measured scope. They remain prose examples rather than interactive component tokens.

No search input, interactive card, lesson answer tile, badge, progress bar, feedback bar, dialog or toggle was measured on this surface.

### States

| Control | Rest | Hover | Pressed | Keyboard focus |
|---|---|---|---|---|
| `get-started` | Green pseudo face, white label, 4px green lip | Filter `brightness(1.1)` | `matrix(1, 0, 0, 1, 0, 4)`; pseudo shadow `none`; hover filter retained | Tab #4; no style change in scope |
| `existing-account` | White pseudo face, blue label, grey 2px border/lip | Filter `brightness(0.9)` | `matrix(1, 0, 0, 1, 0, 2)`; pseudo shadow `none`; hover filter retained | Tab #5; no style change in scope |
| `course-english` | Transparent over white, grey visible label | No style change in scope | UNMEASURED | Tab #6; no style change in scope |
| `research-link` | Transparent over white, blue text | No style change in scope | UNMEASURED | Tab #48; no style change in scope |
| `super-trial` | White pseudo face, dark-blue label, translucent 4px lip | Filter `brightness(1.1)` | `matrix(1, 0, 0, 1, 0, 4)`; pseudo shadow `none`; hover filter retained | Tab #51; no style change in scope |
| `certify-english` | White pseudo face, blue label, grey 2px border/lip | Filter `brightness(0.9)` | `matrix(1, 0, 0, 1, 0, 2)`; pseudo shadow `none`; hover filter retained | Tab #52; no style change in scope |

Every hover snapshot matched `:hover`; a second capture reproduced the two hero controls' geometry, rest layers and hover filters. The second four-action follow-up reproduced all four identities, rest layers, hover filters and focus results, and measured the pressed changes above with `:active=true`. The earlier failed press attempts are superseded for these four actions; the two text links remain UNMEASURED. Hover and active then stopped matching during their respective crops, so the computed snapshots establish these states while the resulting crops do not establish their visual appearance.

“No style change” is limited to the probe's computed-style and DOM-attribute comparison: the element and its pseudos, descendants and their pseudos, and three ancestor levels and their pseudos. The action controls have one descendant each; English has two including an image; research has none. The comparison includes colour, backgrounds, borders, drawn outlines, shadows, filters, transforms, opacity, size, decoration, image/source attributes, masks and SVG internals. It does not prove absence of changes in siblings, external sprite internals, canvas, video or other out-of-scope rendering. No focus indicator or browser `auto` ring was observed in this scope. Disabled, loading, lesson success, lesson error and empty states were not measured.

## Do's and Don'ts

The following implementation guidance is derived from the measured homepage:

- Keep the primary's green face and solid 4px lip together; keep the outlined action's 2px border and 2px lip together.
- Set these action labels in the loaded `duolingo-sans`, 15px/700, with 0.8px tracking and uppercase presentation.
- Apply hover brightness to the complete layered control so face, lip and label participate together.
- Use `#777777` for the measured paragraph foreground and `#1cb0f6` for the measured research link.
- Retain the measured 50px action height and the aligned 330px hero pair.
- Preserve the white Super action on its dark panel when reproducing that section.

Do not infer lesson-state colours from the existence of similarly named root tokens. Do not replace the measured fonts with an unlabelled substitute, assign a new hover hex by multiplying RGB channels, or add an unmeasured press animation.

## Voice & Tone

The homepage combines short action labels with benefit-led, friendly section language. Starting, returning to an account, trying Super and certifying English each get a direct instruction. The character artwork carries much of the playful expression.

The official widget article supplies a concrete example of personality serving a task: Duo's illustrated mood changes with the time of day and whether the learner has practised, becoming increasingly desperate as midnight approaches. That supports expressive reminders. It does not establish a universal rule for error messages or a prohibition on particular words inside lessons.

## Agent Prompt Guide

### Quick reference

Hero primary: `#58cc02` face, `#58a700` lip, `#ffffff` label. Outline: white face, `#e5e5e5` border/lip, `#1cb0f6` label. Reading ink: `#777777`. Super: `#100f3e` panel, white face, `#000437` label, translucent white lip.

### Component prompts

- “Build the measured hero Get started link: a transparent 330×50px anchor on white, 12px radius, `0px 16px` padding, and a `::before` face in `#58cc02` with a solid `#58a700` 4px bottom shadow. Use loaded `duolingo-sans` 15px/700 uppercase text, 0.8px tracking. Hover changes the element filter to `brightness(1.1)`.”
- “Pair it with the measured account button: the same outer geometry, a white `::before` face with 2px `#e5e5e5` border and a 2px lip, and `#1cb0f6` label. Hover applies `brightness(0.9)` to the complete control.”
- “For the Super section, use the measured 154×50px white-faced action over `#100f3e`, label `#000437`, and a 4px bottom lip in `rgba(255, 255, 255, 0.5)`.”

## Governance

### Known Gaps

- **Contrast, `button-primary`.** Text `#ffffff` on `#58cc02` measures 2.09:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `button-outline`.** Text `#1cb0f6` on `#ffffff` measures 2.44:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
