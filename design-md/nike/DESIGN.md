---
name: Nike
colors:
  primary: '#111111'
  on-primary: '#ffffff'
  canvas: '#ffffff'
  ink: '#111111'
  muted: '#707072'
  surface: '#f5f5f5'
  border: '#e5e5e5'
  conditions: '#ff7334'
  button-hover: '#cacacb'
  icon-hover: '#e5e5e5'
  sale: '#007d48'
  new: '#d33918'
typography:
  poster:
    fontSize: 76px
    fontWeight: 500
    lineHeight: 68.4px
    fontFamily: Nike Futura ND, sans-serif
    use: large capitals, over a picture or on the white page
  heading:
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38.4px
    fontFamily: Helvetica Now Display Medium, sans-serif
    use: Inside Nike, a large part of the page
  title:
    fontSize: 24px
    fontWeight: 500
    lineHeight: 28.8px
    fontFamily: Helvetica Now Display Medium, sans-serif
    use: title of a row
  subtitle:
    fontSize: 20px
    fontWeight: 500
    lineHeight: 24px
    fontFamily: Helvetica Now Display Medium, sans-serif
    use: head of a column in the menu
  label:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    fontFamily: Helvetica Now Text Medium, Host Grotesk, sans-serif
    use: buttons, product names and prices
  menu:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 21px
    fontFamily: Helvetica Now Text Medium, Host Grotesk, sans-serif
    use: links in the menu and the footer
  note:
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    fontFamily: Helvetica Now Text Medium, Host Grotesk, sans-serif
    use: small links
  lead:
    fontSize: 20px
    fontWeight: 400
    lineHeight: 30px
    fontFamily: Helvetica Now Text, Host Grotesk, sans-serif
    use: introduction of a part
  body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    fontFamily: Helvetica Now Text, Host Grotesk, sans-serif
    use: running text
  list-title:
    fontSize: 24px
    fontWeight: 500
    lineHeight: 31.2px
    fontFamily: Helvetica Now Text Medium, Host Grotesk, sans-serif
    use: title of a product list
rounded:
  none: 0px
  menu: 8px
  search: 24px
  button: 30px
spacing:
  sm: 6
  lg: 16
  md: 12
  page: 48
components:
  picture-action:
    type: button
    backgroundColor: '#ffffff'
    textColor: '#111111'
    rounded: 30px
    padding: 6px 16px
    height: 36px
    typography: 16px / 500
    hover: '#cacacb'
    pressed: '#cacacb and a ripple from the point pressed'
    use: Shop, on the pictures of the home page, 71.1px wide. The main button of the page.
  header-link:
    type: button
    textColor: '#111111'
    padding: 0px
    height: 30px
    typography: 16px / 500
    hover: 'a 2px #111111 line under the word'
    pressed: the same line
    use: Men, Women, Kids and the others in the header.
  search-field:
    type: input
    backgroundColor: '#f5f5f5'
    textColor: '#111111'
    rounded: 24px
    padding: 7px 0px 9px 2px
    height: 36px
    typography: 16px / 500
    hover: no change seen
    pressed: the field grows from 124 to 808px
    use: Search in the header. Nothing was typed.
  icon-action:
    type: button
    textColor: '#111111'
    rounded: 30px
    padding: 6px
    height: 36px
    hover: '#e5e5e5'
    pressed: '#e5e5e5 and a ripple from the point pressed'
    use: The bag in the header, 36 by 36px.
  product-card:
    type: card
    textColor: '#111111'
    rounded: 0px
    padding: 0px
    use: 'A shoe in the list, 348 by 568px: picture, a line in colour, name, kind and price at 16px. No edge and no shadow.'
  menu-panel:
    type: card
    backgroundColor: '#ffffff'
    border: '1px solid #e5e5e5'
    rounded: 8px
    padding: 8px 0px
    use: The small menu for the country at the foot of the page, 202px wide, with a soft shadow.
  question-row:
    type: button
    textColor: '#111111'
    padding: 30px 0px
    height: 84px
    typography: 20px / 500
    hover: no change seen
    pressed: no change seen
    use: 'What is Nike Membership? and the questions after it, 1344px wide with a 1px #e5e5e5 line. Not opened.'
fonts:
  roles:
    poster: Nike Futura ND
    display: Helvetica Now Display Medium
    ui: Helvetica Now Text Medium
    body: Helvetica Now Text
  faces:
    Nike Futura ND:
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: the large capitals of nike.com, over pictures and once on white
      platforms:
        - web
      source: https://www.nike.com/
      distribution: none-asserted
      note: One weight. The name is the one in the style sheet of the site; who drew this cut was not established.
      substitutes:
        latin:
          family: Barlow
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          setAt:
            '400': 800
            '500': 800
          why: For capitals at 800. One of the narrower faces compared, though 4% wider and lighter than the original.
    Helvetica Now Display Medium:
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: titles of the parts of a page, 20 to 32px
      platforms:
        - web
      source: https://www.monotype.com/fonts/helvetica-now
      licence: commercial, sold by Monotype
      distribution: commercial
      note: Monotype sells the Helvetica Now family. Whether Nike uses the retail cut was not established.
    Helvetica Now Text Medium:
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: buttons, menus, product names and prices
      platforms:
        - web
      source: https://www.monotype.com/fonts/helvetica-now
      licence: commercial, sold by Monotype
      distribution: commercial
      note: Monotype sells the Helvetica Now family. Whether Nike uses the retail cut was not established.
      substitutes:
        latin:
          family: Host Grotesk
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          setAt:
            '400': 500
          why: The same width to within 1%. The running text can use the same family.
    Helvetica Now Text:
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: running text
      platforms:
        - web
      source: https://www.monotype.com/fonts/helvetica-now
      licence: commercial, sold by Monotype
      distribution: commercial
      note: Monotype sells the Helvetica Now family. Whether Nike uses the retail cut was not established.
      substitutes:
        latin:
          family: Host Grotesk
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: As dark, and 1.5% narrower. Choose it to keep buttons and text in one family.
      alternatives:
        latin:
          - family: Inter
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: Almost the same width, so lines keep their length. Its small letters are 3% larger.
---

# Design System Inspiration of Nike

## Overview

### Visual Theme & Atmosphere

Nike's shop is pictures first. On 2026-12-29 the home page of nike.com opens with one photograph over the full width, two words in heavy capitals set tighter than their own height (76px on a line of 68.4px), a sentence and a small white button. Everything around the pictures is white, near-black (`#111111`) and grey. [Home](https://www.nike.com/)

Three voices of type divide the work. Nike Futura ND shouts: in white over pictures, and once in near-black on the white page (Trending). Helvetica Now in Medium names things: menus, buttons, products, prices. Helvetica Now in Regular explains. Colour outside the pictures is a signal: green for a lower price, red-orange for something new.

**Key characteristics:**
- Full-width pictures with square corners; the controls on them are round
- `#111111` in place of black, for text, icons and dark buttons
- Capitals in Nike Futura ND at 76px with a line height of 0.9
- Every menu, button and price in Helvetica Now Medium at 12 to 16px
- No shadow on cards or buttons; a product stands on the page without a frame

### Primary tasks

- Find shoes or clothing for a sport
- Narrow a product list with filters
- Look up a price and what is new
- Read what membership offers and join
- Find a store or an order

### Brand Narrative

NIKE, Inc. presents itself together with Converse and the Jordan brand, and says whom it serves in a list that runs from kids and beginners to pros and coaches; an asterisk adds that anyone with a body is an athlete. [About Nike](https://about.nike.com/en), read on 2026-12-29.

The shop keeps that breadth in order by sport and by person: Men, Women, Kids, Jordan and sport itself stand in the header, and membership is offered as the way to get more from all of it. [Home](https://www.nike.com/) · [Membership](https://www.nike.com/membership)

### Principles

No design principles published by Nike were found. What the pages do, read on 2026-12-29:

1. **The picture carries the message.** Text over it is two or three words and a sentence.
2. **The product has no frame.** It stands on the page; the name and the price below it have one size.
3. **Colour means something.** Green is a lower price, red-orange is news. Neither decorates.

### Personas

About Nike names them itself: kids, pros, dreamers, women, teams, coaches, men, beginners, girls, rebels, athletes. No individual persona was verified.

## Colors

### Pages

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `primary` | `#111111` | fill of the dark buttons in the cookie and the country panels |
| `on-primary` | `#ffffff` | their label |
| `canvas` | `#ffffff` | page, menus, the button on a picture |
| `ink` | `#111111` | text and icons |
| `muted` | `#707072` | links of the footer, the kind of a product |
| `surface` | `#f5f5f5` | the bar above the header, the search field |
| `border` | `#e5e5e5` | lines between questions, edge of a small menu |

### Controls

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `button-hover` | `#cacacb` | the white button on hover and pressed |
| `icon-hover` | `#e5e5e5` | the round icon buttons on hover |

### Signals

| Role | Value | Where it was read, 2026-12-29 |
|---|---|---|
| `sale` | `#007d48` | price cut and See Price in Bag in a product list |
| `new` | `#d33918` | Just In and other news in a product list |
| `conditions` | `#ff7334` | the link All Conditions Gear in the menu |

Text over pictures is `#ffffff`.

## Typography

### Faces by surface and script

| Surface | Latin | Who says so |
|---|---|---|
| nike.com, large capitals | Nike Futura ND | drawn by Chromium, 2026-12-29 |
| nike.com, titles of 20 to 32px | Helvetica Now Display Medium | the same |
| nike.com, buttons, menus, products | Helvetica Now Text Medium | the same |
| nike.com, running text | Helvetica Now Text | the same |
| The Nike apps | not established | not opened |

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `poster` | Nike Futura ND | 76px | 68.4px | 500 | normal | large capitals, over a picture or on the white page | 2026-12-29 |
| `heading` | Helvetica Now Display Medium | 32px | 38.4px | 500 | normal | Inside Nike, a large part of the page | 2026-12-29 |
| `title` | Helvetica Now Display Medium | 24px | 28.8px | 500 | normal | title of a row | 2026-12-29 |
| `list-title` | Helvetica Now Text Medium | 24px | 31.2px | 500 | normal | title of a product list | 2026-12-29 |
| `subtitle` | Helvetica Now Display Medium | 20px | 24px | 500 | normal | head of a column in the menu | 2026-12-29 |
| `lead` | Helvetica Now Text | 20px | 30px | 400 | normal | introduction of a part | 2026-12-29 |
| `label` | Helvetica Now Text Medium | 16px | 24px | 500 | normal | buttons, product names and prices | 2026-12-29 |
| `body` | Helvetica Now Text | 16px | 24px | 400 | normal | running text | 2026-12-29 |
| `menu` | Helvetica Now Text Medium | 14px | 21px | 500 | normal | links in the menu and the footer | 2026-12-29 |
| `note` | Helvetica Now Text Medium | 12px | 18px | 500 | normal | small links | 2026-12-29 |

- The capitals are set with a line height of 0.9: two lines nearly touch.
- Medium is a file of its own, not a weight of the text face; the pages ask for it at 500.
- A product's name, kind and price share 16px / 24px; only the face and the colour differ.
- Tracking is normal at every size.

| Evidence class | Nike status |
|---|---|
| **Official product-use** | no page of Nike that names its typefaces was found |
| **Live surface-use** | the four faces above, on the three pages read |
| **Official distributed asset** | none by Nike; the Helvetica Now family is sold by [Monotype](https://www.monotype.com/fonts/helvetica-now) |
| **Unresolved** | who drew Nike Futura ND; the apps |

### Brand face, substitute, safe default

- **Brand faces:** Helvetica Now, which Monotype sells, and Nike Futura ND, for which no public way to get it was found.
- **Substitute for Nike Futura ND, not the brand face:** Barlow at weight 800: 4% wider and 15% lighter. It has none of Futura's round o and pointed capitals.
- **Substitute for Helvetica Now Text and its Medium, not the brand face:** Host Grotesk: 1.5% narrower and as dark at 400, 0.8% narrower and 4% lighter at 500. For text alone, Inter has the same width to within 0.2%.
- Helvetica Now Display Medium was not compared, so no stand-in is given for it.
- **Safe default (not the brand face):** none listed.

## Layout

Read at 1440px wide. Pages keep 48px free on each side, so the content is 1344px wide; the first picture takes the full width at 700px high. Pictures of a row are 440px wide, three beside each other with 12px between them. In a product list a card is 348 by 568px. The header is 60px high, with a grey bar above it.

### Responsive Behavior

Only the desktop width of 1440px was read. How the header folds, and the sizes on a phone, are not known here.

## Elevation & Depth

Cards, buttons and the header have no shadow. The small country menu at the foot has one: `0px 4px 8px rgba(17, 17, 17, 0.06), 0px 0px 24px 4px rgba(17, 17, 17, 0.03)`.

## Motion & Easing

The controls read on the home page declare no transition: fill and line change at once. A pressed button also shows a ripple that grows from the point pressed; its timing was not read, nor was the movement of pictures and videos.

## Components

Read at 1440 by 1000px with a real pointer. The page opens with a cookie panel that offers Accept All or a choice; neither was pressed. The panel was hidden for the reading, and it keeps the keyboard to itself, so **no keyboard focus could be read**. No link was followed.

| Component | Height and corners | Padding and type | At rest |
|---|---|---|---|
| `picture-action` | 36px, corners 30px | 6px 16px; 16px / 500 | fill `#ffffff`, label `#111111` |
| `header-link` | 30px, square | 0px; 16px / 500 | no fill of its own, label `#111111` |
| `search-field` | 36px, corners 24px | 7px 0px 9px 2px; 16px / 500 | fill `#f5f5f5`, label `#111111` |
| `icon-action` | 36px, corners 30px | 6px | no fill of its own, label `#111111` |
| `product-card` | corners 0px | 0px | no fill of its own, label `#111111` |
| `menu-panel` | corners 8px | 8px 0px | fill `#ffffff`, edge `1px solid #e5e5e5` |
| `question-row` | 84px, square | 30px 0px; 20px / 500 | no fill of its own, label `#111111` |

- `picture-action`: Shop, on the pictures of the home page, 71.1px wide. The main button of the page.
- `header-link`: Men, Women, Kids and the others in the header.
- `search-field`: Search in the header. Nothing was typed.
- `icon-action`: The bag in the header, 36 by 36px.
- `product-card`: A shoe in the list, 348 by 568px: picture, a line in colour, name, kind and price at 16px. No edge and no shadow.
- `menu-panel`: The small menu for the country at the foot of the page, 202px wide, with a soft shadow.
- `question-row`: What is Nike Membership? and the questions after it, 1344px wide with a 1px #e5e5e5 line. Not opened.

---
**Verified:** 2026-12-29
**Tier 1 sources:** [home](https://www.nike.com/), [a product list](https://www.nike.com/w/mens-shoes-nik1zy7ok), [membership](https://www.nike.com/membership); United States edition. [About Nike](https://about.nike.com/en) for the story.
**Earlier text:** until this day the file held values worked out from descriptions. None was kept without being read.
**Conflicts unresolved:** none

### States

| Component | Hover | Pressed | Keyboard focus |
|---|---|---|---|
| `picture-action` | #cacacb | #cacacb and a ripple from the point pressed | not read |
| `header-link` | a 2px #111111 line under the word | the same line | not read |
| `search-field` | no change seen | the field grows from 124 to 808px | not read |
| `icon-action` | #e5e5e5 | #e5e5e5 and a ripple from the point pressed | not read |
| `question-row` | no change seen | no change seen | not read |

Disabled, sold-out, loading and error states were not seen.

## Do's and Don'ts

### Do

- Let one picture fill the width and put a white round button on it.
- Set capitals tight, with a line height of 0.9: white over a picture, #111111 on the page.
- Use #111111 for text and icons.
- Keep green for a lower price and red-orange for news.

### Don't

- Don't round the corners of pictures or products.
- Don't put a frame or a shadow around a product.
- Don't use the capitals for menus or text.
- Don't use the signal colours for decoration.

## Voice & Tone

Commands and few words. Over pictures two or three words in capitals, then one sentence that speaks to the reader as someone who trains; buttons are a single verb, Shop. Questions about membership are answered in plain sentences. [Home](https://www.nike.com/) · [Membership](https://www.nike.com/membership)

## Agent Prompt Guide

- Button on a picture: `#ffffff`, label `#111111`, 30px corners, 36px high, 6px 16px, 16px / 500; `#cacacb` on hover.
- Capitals: 76px on a line of 68.4px, white, over a full-width picture.
- Product: square picture, below it name, kind (`#707072`) and price at 16px / 24px, no frame.
- Page: white, 48px free at the sides, 12px between pictures.

## Governance

### Known Gaps

- Keyboard focus was not read, because the cookie panel holds the keyboard.
- The page of a single product, the bag and the checkout were not read.
- The apps and the page on a phone were not read.
