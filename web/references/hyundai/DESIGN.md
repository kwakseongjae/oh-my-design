---
name: Hyundai
colors:
  primary: '#002c5f'
  accent-teal: '#007fa8'
  accent-cyan: '#00aad2'
  ink: '#000000'
  on-primary: '#ffffff'
  muted: '#999999'
  utility: '#444444'
  footer: '#1c1b1b'
typography:
  display-h2:
    fontSize: 44px
    fontWeight: 400
    lineHeight: 58px
    letterSpacing: '-0.4px'
    fontFamily: HyundaiSansHeadKR, sans-serif
    use: section title of the product home
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.15
    fontFamily: HyundaiSansTextKR, sans-serif
    use: Observed product-surface text
  action:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 18.4px
    letterSpacing: '-0.4px'
    fontFamily: HyundaiSansTextKR, sans-serif
    use: button on a vehicle
  model-hero:
    fontSize: 72px
    fontWeight: 500
    lineHeight: 82px
    letterSpacing: '-0.25px'
    fontFamily: HyundaiSansHeadKR, sans-serif
    use: model name on the first screen
  model-name:
    fontSize: 30px
    fontWeight: 400
    lineHeight: 37px
    fontFamily: HyundaiSansHeadKR, sans-serif
    use: model name on a card
  promo-title:
    fontSize: 24px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: '-0.4px'
    fontFamily: HyundaiSansHeadKR, sans-serif
    use: title of an event or a section
  spec-label:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 22px
    fontFamily: HyundaiSansHeadKR, sans-serif
    use: 'name of a figure: price, mileage'
  spec-value:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 22px
    fontFamily: HyundaiSansTextKR, sans-serif
    use: the figure beside it
  quick-action:
    fontSize: 15px
    fontWeight: 500
    lineHeight: 15px
    letterSpacing: '-0.4px'
    fontFamily: HyundaiSansTextKR, sans-serif
    use: quote, consultation, test drive
  nav:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 30px
    fontFamily: HyundaiSansHeadKRR, sans-serif
    use: main menu
  long-text:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: '-0.24px'
    fontFamily: HyundaiSansTextKRR, sans-serif
    use: introductions to a section
rounded:
  none: 0px
  pager: 6px
components:
  selected-carousel-indicator:
    type: tab
    textColor: '#000000'
    rounded: 0px
    active: true
    use: 'Selected shell observed on the home surface; its #000000 text colour is inherited and styles no visible label, and the visible mark is the carousel-pager button'
  vehicle-action:
    type: button
    backgroundColor: '#002c5f'
    textColor: '#ffffff'
    rounded: 0px
    padding: 0px
    height: 50px
    typography: 16px / 500 / HyundaiSansTextKR
    states: default captured; the bundle holds no pointer-state frame for any Hyundai element
    use: Vehicle catalogue filled action (a.btn.nuxt-link-active) at surface-2::[data-omd-capture="15"], 180 x 50; the IONIQ 6 intro carries the same values
    pressed: no visible change (measured 2026-10-16) (:hover + :active)
    focus: 'border #007fa8, outline #000000 solid 2px on :focus-visible'
  primary-nav-trigger:
    type: button
    backgroundColor: transparent
    textColor: '#000000'
    rounded: 0px
    padding: 0px
    height: 30px
    typography: 16px / 400 / HyundaiSansHeadKRR
    states: default captured; the bundle holds no pointer-state frame for any Hyundai element
    use: Top-level menu trigger (button.lnb_depth0_btn) at home::[data-omd-capture="2"]; 15 instances across the three product surfaces
  external-link-sm:
    type: button
    backgroundColor: transparent
    textColor: '#444444'
    rounded: 0px
    padding: 10px 0px
    height: 34px
    typography: 14px / 500 / HyundaiSansHeadKR
    states: default captured; the bundle holds no pointer-state frame for any Hyundai element
    use: Inline external link (a.btn.btn-external-sm.in-phrase) at home::[data-omd-capture="128"]; 9 instances across the three product surfaces
  carousel-pager:
    type: button
    backgroundColor: rgba(0, 0, 0, 0.1)
    rounded: 6px
    size: 12px x 12px
    selected: 'bg #007fa8'
    states: rest and selected variants captured; the label is hidden (font-size 0, transparent text); no pointer-state frame
    use: Home carousel pager (button.el-carousel__button) at home::[data-omd-capture="76"]; the selected one is home::[data-omd-capture="75"], paired one-to-one in document order with the aria-selected indicator li
  family-site-control:
    type: button
    backgroundColor: '#1c1b1b'
    textColor: '#999999'
    border: '1px solid #676767'
    rounded: 0px
    padding: 0px 13px
    height: 30px
    typography: 13.3333px / 400 / Arial
    states: default captured; the bundle holds no pointer-state frame for any Hyundai element
    use: Footer Family Site control at home::[data-omd-capture="146"], 190 x 30; present on all three product surfaces
  chatbot-trigger:
    type: button
    backgroundColor: '#00aad2'
    border: 4px solid transparent
    rounded: 100%
    size: 60px x 60px
    shadow: rgba(0, 0, 0, 0.15) 0px 0px 20px 0px
    states: default captured; the bundle holds no pointer-state frame for any Hyundai element
    use: Home chatbot button (button.btn.ibtn.chatbot) at home::[data-omd-capture="122"]; one instance
  quick-menu-link:
    type: button
    backgroundColor: transparent
    textColor: '#333333'
    rounded: 0px
    padding: 82px 0px 0px
    size: 100px x 100px
    typography: 15px / 500 / HyundaiSansTextKR
    states: default captured; the bundle holds no pointer-state frame for any Hyundai element
    use: Home quick-menu link (a.btn.menu-link.btn-text) at home::[data-omd-capture="36"]; 13 instances; the 82px top padding leaves room for an icon that the style dump does not record
  slide-tab:
    type: tab
    backgroundColor: transparent
    textColor: '#666666'
    rounded: 0px
    padding: 0px
    height: 30px
    typography: 16px / 400 / HyundaiSansTextKRR
    selected: 'fg #007fa8 (class is-active)'
    states: rest and is-active variants captured (role=tab, no aria-selected); no pointer-state frame
    use: Home slide-information tab (button.slideinfo-list__link, role=tab) at home::[data-omd-capture="52"] through "54"; the active one is home::[data-omd-capture="51"]
  slide-dot:
    type: button
    backgroundColor: rgba(0, 0, 0, 0.1)
    rounded: 60%
    size: 12px x 12px
    selected: 'bg #007fa8 (class is-active)'
    states: rest and is-active variants captured; no pointer-state frame
    use: Home slide dot (button.slideinfo-list__link) at home::[data-omd-capture="29"] through "34"; the active one is home::[data-omd-capture="28"]
  more-link:
    type: button
    backgroundColor: transparent
    textColor: '#002c5f'
    rounded: 0px
    padding: 0px
    height: 18px
    typography: 16px / 500 / HyundaiSansHeadKR
    states: default captured; the bundle holds no pointer-state frame for any Hyundai element
    use: Home navy more link (a.btn.btn-more-blue) at home::[data-omd-capture="58"]; a white-text instance at "57" stands on a backdrop that is not claimed
  footer-disclosure-toggle:
    type: toggle
    backgroundColor: transparent
    textColor: '#000000'
    rounded: 0px
    padding: 24px 50px 21px
    size: 1118px x 69px
    typography: 16px / 400 / HyundaiSansHeadKR
    states: default captured; the expanded state was not captured
    use: Footer disclosure toggle (span.button-toggle.area-icon) recorded as home::span at 1118 x 69 (top 6619); present on all three product surfaces
omitted:
  - section: spacing
    reason: No verified values in current evidence.
fonts:
  roles:
    display: HyundaiSansHeadKR
    body: HyundaiSansTextKR
  faces:
    HyundaiSansHeadKR:
      name: Hyundai Sans Head KR
      scripts:
        - hangul
        - latin
      evidence:
        - live-surface-use
      surface: titles, labels and the main menu of hyundai.com/kr
      platforms:
        - web
      source: https://www.hyundai.com/kr/ko/e
      distribution: none-asserted
      note: 'Two files under two names, both declared as weight 400: HyundaiSansHeadKR is the Medium, HyundaiSansHeadKRR the Regular. CSS weight 500 draws the same Medium.'
      substitutes:
        latin:
          family: Geist
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          setAt:
            '400': 600
            '500': 600
          why: At 600 it is as dark and as even. It sets a little wider.
        hangul:
          family: Asta Sans
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          setAt:
            '400': 600
            '500': 600
          why: At 600 it is nearest in size and width. It is lighter than the brand face.
      alternatives:
        latin:
          - family: Radio Canada
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            setAt:
              '400': 600
              '500': 600
            why: At 600 it is nearer in size and width. Its slanted stroke ends make it a little softer.
        hangul:
          - family: Pretendard Variable
            provider: other
            label: substitute — not the brand face
            licence: OFL-1.1
            setAt:
              '400': 600
              '500': 600
            why: At 600 it comes nearer to the darkness of the titles. 700 works too.
    HyundaiSansTextKR:
      name: Hyundai Sans Text KR
      scripts:
        - hangul
        - latin
      evidence:
        - live-surface-use
      surface: values, buttons and text of hyundai.com/kr
      platforms:
        - web
      source: https://www.hyundai.com/kr/ko/e
      distribution: none-asserted
      note: 'As with Head: HyundaiSansTextKR is the Medium, HyundaiSansTextKRR the Regular, used for longer text.'
      substitutes:
        latin:
          family: Red Hat Display
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          setAt:
            '400': 600
            '500': 600
          why: At 600 it is almost as dark. The small letters are a little smaller.
        hangul:
          family: Pretendard Variable
          provider: other
          label: substitute — not the brand face
          licence: OFL-1.1
          setAt:
            '400': 600
            '500': 600
          why: At 600 its size, width and darkness are all almost the same.
      alternatives:
        latin:
          - family: Heebo
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            setAt:
              '400': 500
              '500': 500
            why: Its size and width are almost identical. At 600 it is darker, so 500 suits better.
        hangul:
          - family: Asta Sans
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            setAt:
              '400': 600
              '500': 600
            why: It is on Google Fonts. Even at 600 it is a little lighter and slightly smaller.
---

# Design System Inspiration of Hyundai

## Overview

### Visual Theme & Atmosphere

Founded in 1967, Hyundai Motor Company now presents itself as a mobility company as well as an automaker, with its official history tracing the shift from the Ulsan assembly plant to current IONIQ electric vehicles. On the captured Korean product surfaces, that broad automotive identity resolves into a restrained interface: black and white text, a deep navy action color (`#002c5f`), and loaded HyundaiSans families. The documented vehicle-design direction, Sensuous Sportiness, has been Hyundai's design philosophy since 2018; it connects emotional appeal with structure, proportion, styling, and technology. This reference keeps that official vehicle-design context separate from web claims: it describes the captured KR product UI, not a universal Hyundai design system.

The product capture favors flat, rectangular actions for its repeated navy vehicle CTA, but it is not a zero-radius system: the selected carousel control has a 6px radius and the chatbot is circular. Deep navy (`#002c5f`) is the repeated product action color; teal (`#007fa8`) appears in captured carousel controls, while cyan (`#00aad2`) appears on the chatbot. Black (`#000000`), white (`#ffffff`), muted gray (`#999999`), utility gray (`#444444`), and the dark footer (`#1c1b1b`) are also directly observed.

### Primary tasks

- Browse the vehicle catalogue and open a model's intro page
- Move between top-level menus on every product page
- Open the chatbot from the home page

### Brand Narrative

Hyundai Motor Company was incorporated in 1967; its official history records the Ulsan assembly plant in 1968, the Pony launch in 1976, and its present framing as a mobility solution provider. The 2024 milestone account connects that history to the current dedicated IONIQ electric-vehicle lineup.

Since 2018, Hyundai has described Sensuous Sportiness as the evolution of its design identity. Its official design page names structure, proportion, and styling, while the 2023 newsroom account separates vehicle infotainment work: the Seon design system and Hyundai Sans UI are an in-vehicle ccNC context, not proof of the KR public-web component rules above.

### Principles

1. **Progress for Humanity.** Hyundai's official materials frame this as a mobility and sustainability vision. *UI implication:* none is inferred beyond the recorded product surfaces.
2. **Sensuous Sportiness.** The official vehicle-design philosophy combines emotional appeal with structure, proportion, styling, and technology. *UI implication:* do not turn that vehicle philosophy into unsupported web tokens.
3. **Legibility in mobility UX.** Hyundai's official Hyundai Sans UI description stresses legibility and hierarchy for driving environments. *UI implication:* this supports the typeface's brand context, not a substitution or web licence.

### Personas

No first-party audience segmentation with enough detail to define personas was collected in this reverify packet. Do not use synthetic personas as evidence for Hyundai product decisions.

## Colors

### Product-surface colors

- **Primary navy** (`#002c5f`): observed filled vehicle action on both the catalogue and IONIQ 6 product surfaces.
- **Teal** (`#007fa8`): observed on home-surface carousel controls: it fills the selected carousel pager and the active slide dot, and colours the active slide tab's text. It marks the selected position in those controls; no broader semantic role is inferred.
- **Cyan** (`#00aad2`): observed as the home-surface chatbot button background.
- **Ink** (`#000000`) and **white** (`#ffffff`): repeatedly observed text and border values across the three product surfaces.
- **Muted gray** (`#999999`) and **utility gray** (`#444444`): observed in footer/list and inline external-link chrome respectively.
- **Footer dark** (`#1c1b1b`): observed on the Family Site control in the KR product footer.

Component-scoped neutrals stay in their components rather than becoming palette roles: `#333333` is the quick-menu link text, `#666666` the resting slide-tab text, and `#676767` the Family Site control border. The resting carousel pagers and slide dots are translucent `rgba(0, 0, 0, 0.1)`, kept in prose because it has no opaque hex.

## Typography

### Faces by surface and script

| Surface | Hangul | Latin and digits | Who says so |
|---|---|---|---|
| hyundai.com/kr, titles, labels, main menu | Hyundai Sans Head KR | Hyundai Sans Head KR | drawn 2026-12-29 |
| hyundai.com/kr, values, buttons, text | Hyundai Sans Text KR | Hyundai Sans Text KR | drawn 2026-12-29 |
| Screens inside the car | Hyundai Sans UI | Hyundai Sans UI | Hyundai's newsroom, 2023, on the ccNC system; not seen here |
| The myHyundai app | not established | not established | no source read here names it |

The style sheet names four families, and all of them say weight 400. `HyundaiSansHeadKR` and `HyundaiSansTextKR` are the Medium files; `HyundaiSansHeadKRR` and `HyundaiSansTextKRR`, with one more R, are the Regular ones. A CSS weight of 500 draws the same Medium. So the number says less than the eye sees: text marked 400 in `HyundaiSansTextKR` is about as dark as a 600 of Pretendard.

Hyundai describes Hyundai Sans UI as a next-generation face for driving that inherits the shapes of Hyundai Sans. That is about the car, and says nothing on the website's files. ([newsroom](https://www.hyundai.com/worldwide/en/newsroom/detail/0000000287))

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `model-hero` | Head, Medium | 72px | 82px | 500 | -0.25px | model name on the first screen | 2026-12-29 |
| `display-h2` | Head, Medium | 44px | 58px | 400 | -0.4px | — | 2026-12-29 |
| `model-name` | Head, Medium | 30px | 37px | 400 | normal | model name on a card | 2026-12-29 |
| `promo-title` | Head, Medium | 24px | 36px | 400 | -0.4px | title of an event or a section | 2026-12-29 |
| `body` | Text, Medium | 16px | 18.4px | 400 | normal | Observed product-surface text | 2026-07-13 |
| `action` | Text, Medium | 16px | 18.4px | 500 | -0.4px | — | 2026-12-29 |
| `spec-label` | Head, Medium | 16px | 22px | 400 | normal | name of a figure: price, mileage | 2026-12-29 |
| `spec-value` | Text, Medium | 16px | 22px | 400 | normal | the figure beside it | 2026-12-29 |
| `nav` | Head, Regular | 16px | 30px | 400 | normal | main menu | 2026-12-29 |
| `long-text` | Text, Regular | 16px | 34px | 400 | -0.24px | introductions to a section | 2026-12-29 |
| `quick-action` | Text, Medium | 15px | 15px | 500 | -0.4px | quote, consultation, test drive | 2026-12-29 |

In a car card, the name of a figure is set in Head and the figure itself in Text, at the same size. Most text is set 0.4px tight.

| Evidence class | Hyundai status |
|---|---|
| **Official product-use** | Hyundai Sans UI for the screens in the car |
| **Live surface-use** | Hyundai Sans Head KR and Text KR, Medium and Regular, on hyundai.com/kr |
| **Official distributed asset** | none found |
| **Declared-only** | `element-icons`. Arial appears only on buttons whose text is hidden |
| **Unresolved** | the app, and who drew the Hangul |

### Brand face, substitute, safe default

- **Brand face:** Hyundai Sans, in the cuts Head KR and Text KR. No licence for others and no download were found, so whether anyone else may use it is not established.
- **Substitute for Head, not the brand face:** at weight 600, Asta Sans for Hangul: 0.5% wider, but 20% lighter. Pretendard Variable is 1.1% wider and 12% lighter, and 700 brings it closer. For Latin, Geist (2.3% wider) or Radio Canada (1.4% wider), both as dark.
- **Substitute for Text, not the brand face:** at weight 600, Pretendard Variable for Hangul: 0.9% wider and as dark. Asta Sans is 7% lighter. For Latin, Red Hat Display; Heebo has the same width to within 0.1% but is 16% darker at 600, so use 500.
- **Safe default (not the brand face):** none listed.

## Layout

The supplied evidence establishes three desktop product routes, but it does not contain a responsive breakpoint or grid measurement. The catalogue and IONIQ 6 routes share the navy filled vehicle action; no universal card, spacing scale, or layout grid is promoted from the capture.

### Responsive Behavior

No responsive viewport comparison was supplied. Breakpoints, touch-target rules, and collapse behavior remain unresolved.

## Elevation & Depth

The repeated captured components in §4 have `box-shadow: none`, except the single home-surface chatbot trigger, which has `rgba(0,0,0,0.15) 0px 0px 20px 0px`. No broader elevation scale is asserted.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.chatbot`: `rgba(0,0,0,0.15) 0px 0px 20px 0px`

## Motion & Easing

No duration, easing, animation, or reduced-motion behavior was captured. Motion tokens and rules are unresolved.

## Components

Only the variants below are retained because the supplied collector evidence records their selector, surface, and computed values. The bundle holds no `::state-hover`, `::state-pressed`, or `::state-focus` frame for any element on the three surfaces, and `interactionCount: 0` records that no dialog, menu, or tab was expanded, so hover, focus, pressed, disabled, menu-open, and validation values are not asserted. The selected variants below come from the elements' own attributes: `aria-selected="true"` on the carousel indicator and the `is-active` class on the slide tabs and dots.

### Vehicle action

**Navy filled action**
- Background: `#002c5f`
- Text: `#ffffff`
- Radius: 0px
- Padding: 0px
- Height: 50px
- Font: 16px / 500 / HyundaiSansTextKR, letter-spacing -0.4px
- Use: `surface-2::[data-omd-capture="15"]`, class `btn nuxt-link-active`, 180 × 50; observed on `surface-2` (vehicle catalogue) and `surface-3` (IONIQ 6 intro), 2 occurrences, no state captured. The home page repeats the colours and size on 13 `a.btn.btn` actions (`home::[data-omd-capture="60"]`) with 10px 20px padding, and has one smaller `a.btn.btn-md` (`home::[data-omd-capture="88"]`, 120 × 40, 15px / 500 / HyundaiSansHeadKRR).

### Primary navigation

**Top-level trigger**
- Background: transparent
- Text: `#000000`
- Radius: 0px
- Font: 16px / 400 / HyundaiSansHeadKRR
- Use: `home::[data-omd-capture="2"]`, class `lnb_depth0_btn`; observed on home, vehicle catalogue, and IONIQ 6 intro, 15 occurrences, no state captured.

### Inline external link

**Small external link**
- Background: transparent
- Text: `#444444`
- Radius: 0px
- Padding: 10px 0px
- Font: 14px / 500 / HyundaiSansHeadKR
- Use: `home::[data-omd-capture="128"]`, class `btn btn-external-sm in-phrase`; observed on all three product surfaces, 9 occurrences, no state captured.

### Carousel pagination

**Carousel pager**
- Background: `rgba(0, 0, 0, 0.1)`
- Radius: 6px
- Size: 12px × 12px
- Selected: background `#007fa8`
- Label: hidden (font-size 0, transparent text)
- Use: `button.el-carousel__button` on home; resting pagers at `home::[data-omd-capture="76"]` through `"87"` and `"110"`, the two teal selected pagers at `home::[data-omd-capture="75"]` and `"109"`. The two home carousels hold 13 and 2 pagers. In each, exactly one indicator `li` has `aria-selected="true"` and exactly one pager is teal, both first in document order, and the pager label lengths repeat the indicator label lengths one for one; that is what ties the teal fill to the selected indicator, since the button itself carries no active class or ARIA state. No pointer-state frame was captured.

**Selected indicator shell**
- Background: transparent
- Radius: 0px
- Padding: 0px 4px (first carousel); 12px 4px (second carousel)
- Use: `home::li`, class `el-carousel__indicator el-carousel__indicator--horizontal is-active`, `aria-selected="true"`; one per carousel on home, among 13 and 2 indicators. The shell's computed text colour (`#000000`) and 16px / 400 HyundaiSansTextKR font are inherited: its label is hidden and the visible mark is the pager button above, so they are not a label style. The July text said this child control was not separately measured; it was, as the teal pager.

### Footer utility control

**Family Site control**
- Background: `#1c1b1b`
- Text: `#999999`
- Border: 1px solid `#676767`
- Radius: 0px
- Padding: 0px 13px
- Use: `home::[data-omd-capture="146"]`; observed on all three product surfaces, 3 occurrences. It uses system Arial and is retained as footer utility chrome, not a HyundaiSans UI token.

### Chatbot trigger

**Circular chatbot button**
- Background: `#00aad2`
- Radius: 100%
- Shadow: rgba(0,0,0,0.15) 0px 0px 20px 0px
- Font: 16px / 500 / HyundaiSansTextKR
- Use: `home::[data-omd-capture="122"]`, class `btn ibtn chatbot`; observed once on the home product surface, no state captured. This is single-surface, low-confidence component evidence and does not establish a general floating-action pattern.

### Quick-menu link

**Icon-over-label link**
- Background: transparent
- Text: `#333333`
- Radius: 0px
- Padding: 82px 0px 0px
- Size: 100px × 100px
- Font: 15px / 500 / HyundaiSansTextKR, 15px line height, letter-spacing -0.4px
- Observed-state summary: Default captured; no pointer-state frame.
- Use: `a.btn.menu-link.btn-text` at `home::[data-omd-capture="36"]`; 13 instances on home. The 82px top padding leaves room for an icon above the label; the icon is not part of the computed style and is not claimed.

### Slide information tabs and dots

**Slide tab**
- Background: transparent
- Text: `#666666`
- Radius: 0px
- Padding: 0px
- Height: 30px
- Font: 16px / 400 / HyundaiSansTextKRR, 30px line height, letter-spacing -0.24px
- Active (class `is-active`): text `#007fa8`; every other dumped value equals the resting tab
- Observed-state summary: Resting and active variants captured (`role="tab"`, no `aria-selected`); no pointer-state frame.
- Use: `button.slideinfo-list__link` at `home::[data-omd-capture="52"]` through `"54"`; the active tab is `home::[data-omd-capture="51"]`.

**Slide dot**
- Background: `rgba(0, 0, 0, 0.1)`
- Radius: 60%
- Size: 12px × 12px
- Active (class `is-active`): background `#007fa8`
- Observed-state summary: Resting and active variants captured; no pointer-state frame.
- Use: `button.slideinfo-list__link` at `home::[data-omd-capture="29"]` through `"34"`; the active dot is `home::[data-omd-capture="28"]`. An 18px toggle control (`button.btn-control--toggle`, `home::[data-omd-capture="35"]`, background `#575757`, 10px radius) sits in the same row; it is recorded here and not tokenized.

### More link

**Navy more link**
- Background: transparent
- Text: `#002c5f`
- Radius: 0px
- Padding: 0px
- Height: 18px
- Font: 16px / 500 / HyundaiSansHeadKR, letter-spacing -0.4px
- Observed-state summary: Default captured; no pointer-state frame.
- Use: `a.btn.btn-more-blue` at `home::[data-omd-capture="58"]`; a white-text instance at `"57"` stands on a backdrop that is not claimed.

### Footer disclosure toggle

**Full-width toggle row**
- Background: transparent
- Text: `#000000`
- Radius: 0px
- Padding: 24px 50px 21px
- Size: 1118px × 69px
- Font: 16px / 400 / HyundaiSansHeadKR, 24px line height, letter-spacing -0.4px
- Observed-state summary: Default captured; the expanded state was not captured.
- Use: `span.button-toggle.area-icon`, recorded as `home::span` at top 6619; present on all three product surfaces.

---

**Verified:** 2026-07-13
**Tier 1 sources:** https://www.hyundai.com/kr/ko/e; https://www.hyundai.com/kr/ko/e/vehicles; https://www.hyundai.com/kr/ko/e/vehicles/the-new-ioniq-6/intro; https://www.hyundai.com/worldwide/en/company/innovation/design; https://www.hyundai.com/worldwide/en/newsroom/detail/0000000287; https://www.hyundai.com/worldwide/en/footer/corporate/history/1967-2000

**Tier 2 sources:** https://getdesign.md/hyundai — attempted 2026-07-13, web fetch returned an internal error; https://styles.refero.design/?q=hyundai — attempted 2026-07-13, web fetch returned an internal error.
**Conflicts unresolved:** none

Tier 2 data was unavailable, so it was not used to establish any token or component value.

### States

The bundle holds no pointer-state frame (`::state-hover`, `::state-pressed`, `::state-focus`) for any element on the three surfaces, and `interactionCount: 0` records that no dialog, menu, or tab was expanded. Hover and pressed values are therefore unresolved. Focus is not declared: this bundle has no focus frame, and where the collector samples one it follows a mouse press, which is not a keyboard `:focus-visible` measurement. The observed state variants are selections carried by the elements themselves:

| Variant | Evidence |
|---|---|
| Carousel indicator selected | `aria-selected="true"` on one indicator `li` per carousel; its pager button is filled `#007fa8`, the other pagers `rgba(0, 0, 0, 0.1)`. |
| Slide tab active | class `is-active`: text `#666666` → `#007fa8`. |
| Slide dot active | class `is-active`: fill `rgba(0, 0, 0, 0.1)` → `#007fa8`. |

Empty, loading, error, success, skeleton, and disabled treatments are unresolved.

Live state probe, 2026-10-16 (`https://www.hyundai.com/kr/ko/e/vehicles`), `vehicle-action`: pressed — no visible change (measured 2026-10-16); focus — border #007fa8, outline #000000 solid 2px.

## Do's and Don'ts

### Do

- Use the observed navy vehicle action only when the same product action pattern is intended.
- Use the loaded HyundaiSans KR families only where licensed assets are provided by Hyundai.
- Preserve a component's surface and state boundary when reusing this reference.

### Don't

- Treat teal, cyan, or the circular chatbot as a general-purpose accent or floating-action system.
- Substitute a system font while labelling it Hyundai Sans.
- Invent hover, focus, disabled, form-error, or responsive variants from this capture.

## Voice & Tone

Official corporate language frames Hyundai around “Progress for Humanity,” while the official design material describes Sensuous Sportiness as combining emotional appeal with structure, proportion, styling, and technology. The supplied capture does not preserve reliable product-copy text, so no verbatim voice samples or prescriptive copy rules are claimed here.

## Agent Prompt Guide

Apply only source-bound values: a navy vehicle action (`#002c5f`, white text, 0px radius, 16px/500 HyundaiSansTextKR) is supported on the two vehicle product surfaces. The home carousels and slide lists mark the selected position with teal `#007fa8` (pager fill, dot fill, tab text). Do not derive card, input, error-state, hover, or motion specifications from this reference.

## Governance

### Known Gaps

- **Contrast, `primary-nav-trigger`.** Text `#000000` on `#00000000` measures 1.00:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `external-link-sm`.** Text `#444444` on `#00000000` measures 2.16:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `quick-menu-link`.** Text `#333333` on `#00000000` measures 1.66:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `slide-tab`.** Text `#666666` on `#00000000` measures 3.66:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `more-link`.** Text `#002c5f` on `#00000000` measures 1.53:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `footer-disclosure-toggle`.** Text `#000000` on `#00000000` measures 1.00:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
