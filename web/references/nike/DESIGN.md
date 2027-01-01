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
  phone-poster:
    fontSize: 40px
    fontWeight: 500
    lineHeight: 36px
    fontFamily: Nike Futura ND, Helvetica Now Text Medium, Helvetica, Arial, sans-serif
    use: capitals over a photo, on a phone
  phone-list-title:
    fontSize: 20px
    fontWeight: 500
    lineHeight: 26px
    fontFamily: Helvetica Now Text Medium, Host Grotesk, sans-serif
    use: title of a list of shoes, on a phone
  header-menu:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 28px
    fontFamily: Helvetica Now Text Medium, Host Grotesk, sans-serif
    use: menu and links above the footer
  phone-price:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 20px
    fontFamily: Helvetica Now Text Medium, Host Grotesk, sans-serif
    use: price in the list, on a phone
  phone-old-price:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 20px
    fontFamily: Helvetica Now Text, Host Grotesk, sans-serif
    use: price before it was lowered, on a phone
  phone-item-name:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    fontFamily: Helvetica Now Text Medium, Host Grotesk, sans-serif
    use: news and name of a shoe in the list, on a phone
  phone-item-kind:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    fontFamily: Helvetica Now Text, Host Grotesk, sans-serif
    use: kind of a shoe in the list, on a phone
  icon-name:
    fontSize: 12px
    fontWeight: 700
    lineHeight: 18px
    fontFamily: Helvetica Now Text, Host Grotesk, sans-serif
    use: name under a tiny shoe on the home page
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

One photo over the full width, two lines of heavy white capitals, a small white button; everything around it is white, near-black and grey.

The home page alternates. A full-width photo with capitals and white buttons gives way to three tall pictures close beside each other, each with a word or two below. Between them come the marks of the lines, such as the Jumpman, alone in the middle of a white band; rows of shoes on pale grey that run past the edge; tiny shoes with their names; and stories with a title and a few lines. Photos have square corners; the buttons on them are round. On a phone the list of shoes fills the screen from edge to edge, two beside each other with a hair of white between them. Under most of them lies a strip of the same shoe in other colours, then small lines for news, name, kind and price.

- Capitals in a face of its own are set so tight that two lines nearly touch. They mostly lie at the lower left of a photo, with a plain sentence and white buttons below them.
- Pictures stand close together with narrow gaps and no frame, no round corners and no shadow. Where a row holds more than three, the next one is cut by the edge of the screen.
- Under a picture there is little: one word for a part of the shop, a name for a shoe.
- In the list on a phone colour marks two things: red-orange for what is new, green for a lower price.
- Shoes are shown from the side on pale grey, all at one height, so that a list reads like a shelf.

This is our reading of the screens, not the company's own words.

The look, the colours by role and the parts in this file were read on 31 December 2026 on nike.com, the edition for the United States, signed out: the home page on a desktop; a list of men's shoes and the membership page on a phone. A cookie panel lay over the first screen of each page and blurred what was behind it, and a small panel offered another country; both were left as they were and are not described. The desktop header stood behind that blur, so it keeps what an earlier reading said. The list is long and only its first part was pictured. The page of one shoe, the bag, the checkout and the apps were not opened.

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

### By role

**Grounds**
- `canvas` (`#ffffff`): ground of the pages, button on a picture
- `surface` (`#f5f5f5`): ground behind a shoe on the home page, strip of news above a page

**Text**
- `ink` (`#111111`): names, titles, prices, links
- `muted` (`#707072`): kind of a shoe, old price, links of the footer
- `on-primary` (`#ffffff`): capitals and sentences on a photo

**Lines**
- `border` (`#e5e5e5`): lines between questions and groups of the footer

**Accents**
- `primary` (`#111111`): line under a word that can be pressed, line under the chosen colour of a shoe

**Status**
- `new` (`#d33918`): line that says a shoe is new or how it sells
- `sale` (`#007d48`): lower price in the list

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
- In a list on a desktop a product's name, kind and price share 16px / 24px; only the face and the colour differ. On a phone the name and the kind are 14px and the price 16px, on lines of 20px.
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

### Columns and margins

- www.nike.com, 1440 wide: content 1344px; 48px from the edge; 16, 48px between blocks
- www.nike.com/membership, 390 wide: content 342px; 24px from the edge; 84, 48px between blocks

### Pictures

- Photo, in Opening photo, desktop; Opening photo, phone; Tall photo with a word below, desktop: Athletes at work or catching their breath, close, in cold light, with strong contrast. The place for the words is dark.
- Photo, in New shoe, desktop; Tiny shoe with its name, desktop; Shoe in the list, phone: One shoe from the side, toe to the left or the right, on pale grey or white, with a faint shadow under the sole.

### Responsive Behavior

On a phone the header folds to the Swoosh and four icons. Capitals over a photo go down to 40px on a line of 36px. A list shows two shoes in a row from edge to edge, the groups of the footer open and close, and margins of text are 24px. The parts read on a phone say so in their title. No width between a phone and a desktop was read.

## Elevation & Depth

Cards, buttons and the header have no shadow. The small country menu at the foot has one: `0px 4px 8px rgba(17, 17, 17, 0.06), 0px 0px 24px 4px rgba(17, 17, 17, 0.03)`.

## Motion & Easing

The controls read on the home page declare no transition: fill and line change at once. A pressed button also shows a ripple that grows from the point pressed; its timing was not read, nor was the movement of pictures and videos.

## Components

The table below was read on 2026-12-29 at 1440 by 1000px with a real pointer. The page opens with a cookie panel that offers Accept All or a choice; neither was pressed. For that reading the panel was hidden. It keeps the keyboard to itself, so **no keyboard focus could be read**. No link was followed. The parts were read on 2026-12-31 with the panel left as it was.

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

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Opening photo, desktop

A photo from edge to edge. Capitals on two lines, a sentence and a white button stand at the lower left, directly on the picture.

- part: 1440px × 700px
  - picture (photo: runners on a wet track, wide, by the company): full × 700px · pad 422.5px 0px 48px 48px · gap 8px
    - text (capitals): poster · canvas · 2 lines
    - text (one sentence): body · canvas
    - box: 71.1px × 36px · content in the middle · row · fill canvas · corner round · 24.5px after the one before
      - text "Shop": label · ink

### Tall photo with a word below, desktop

One of three close beside each other: a tall photo of an athlete with a word or two below. Here the name runs down the edge in tiny letters. 3 stand beside each other, 12px apart.

- part: 440px × 633px · gap 36px
  - picture (photo: athlete in running clothes, tall, by the company): full × 573px
  - text (part of the shop): subtitle · ink

### New shoe, desktop

A shoe from the side on a pale grey square, its name below. No price and no button. 4 stand beside each other, 12px apart.

- part: 440px × 500px · gap 36px
  - picture (photo: shoe from the side, square, product shot on #f5f5f5): full × 440px · ground surface
  - text (shoe): subtitle · ink

### Tiny shoe with its name, desktop

One of eight in a row: a small cut-out on white and a bold name, both centred. 8 stand beside each other, 4px apart.

- part: 108px × 100px · pad 0px 18px 10.5px
  - picture (photo: shoe from the side, square, product shot on #ffffff): full × 72px · ground canvas
  - text (line of shoes): icon-name · ink · centre

### Story, desktop

A wide photo, a title and two lines of plain text. It stands close to the next one. 4 stand beside each other, 12px apart.

- part: 440px × 413.7px · pad 0px 0px 24.5px · gap 16px
  - picture (photo: sole in a mould, wide, by the company): full × 293.7px
  - text (story title): subtitle · ink
  - text (story text): body · ink · 2 lines · 8px after the one before

### Top bar, phone

The Swoosh at the left and four thin black icons at the right: search with a small star, account, bag, menu. No line below.

- part: 390px × 60px · pad 0px 33px 0px 14.3px · gap 22px · pushed apart after 1 · row · fill canvas
  - box: 78.5px × 60px · content in the middle · row
    - logo (symbol): 58.5px × 21px · ink
  - box: 36px × 36px · content in the middle · row · fill canvas · corner round
    - icon (own shape): 20px × 22.5px · ink
  - icon (user, regular): 18px × 18px · ink · 13px after the one before
  - icon (own shape): 18px × 18px · ink
  - icon (menu, light): 18px × 15px · ink

### Kinds above a list, phone

Plain words in one row that runs past the right edge, without a fill or a line.

- part: 390px × 40px · pad top 1.5px bottom 14.5px left 20px · gap 32px · row
  - 4 × text "Jordan | Lifestyle | Running | Basketball": label · ink

### Shoe in the list, phone

Half the width of the screen without a margin. Photo, a strip of small ones in other colours with a black line under the chosen one, then news in red-orange, name, kind in grey and price. 2 stand beside each other.

- part: 195px × 356px · pad 0px 3px 19.5px 0px · gap 1px
  - picture (photo: shoe from the side, square, product shot on #ececec): full × 192px · ground #ececec
  - row: full · gap 1px
    - column: gap 3px
      - picture (photo: shoe from the side, square, product shot on #ececec): 48px × 48px · ground #ececec
      - rule: 48px × 2px · ink
    - picture (photo: shoe from the side, square, product shot on #ececec): 48px × 48px · ground #ececec · top
    - picture (photo: shoe from the side, square, product shot on #ececec): 48px × 48px · ground #ececec · top
    - picture (photo: shoe from the side, square, product shot on #f8f8f8): 45px × 48px · ground #f8f8f8 · top
  - text (news): phone-item-name · new · set in 12px · 4.5px after the one before
  - text (shoe): phone-item-name · ink · set in 12px 12px
  - text (kind of shoe): phone-item-kind · muted · set in 12px 12px
  - text (shoe price): phone-price · ink · set in 12px · 4px after the one before
  - box: 44px × 58px · fill linear-gradient(to right, rgba(0, 0, 0, 0) 0%, rgb(255, 255, 255) 20px, rgb(255, 255, 255) 44px) · laid over at bottom 105px right 3px

### Opening photo, phone

The same as on a desktop at the size of a phone: capitals on two lines, a sentence on two lines and the white button at the foot of the photo.

- part: 390px × 471px
  - picture (photo: athlete resting in a street, tall, by the company): full × 471px · pad 259px 24px 24px · gap 8px
    - text (capitals): phone-poster · canvas · 2 lines
    - text (sentence on two lines): body · canvas · 2 lines
    - box: 90.7px × 36px · content in the middle · row · fill canvas · corner round · 24.5px after the one before
      - text "Sign Up": label · ink

### Underlined word, phone

A quiet action on the white page: one word in medium weight on a thin black line.

- part: 57.5px × 25px · pad 0px 0px 1.5px · line 0 | 0 | 1px solid ink | 0 · shadow rgb(17, 17, 17) 0px 0px 0px 0px inset
  - text "Explore": label · ink

### Open group of the footer, phone

A dark heading with a chevron that points up, grey links one under the other, and a pale line at the end.

- part: 342px × 333px · pad 24px 0px 42px · gap 12px · shadow rgb(229, 229, 229) 0px -1px 0px 0px inset
  - row: pushed apart · set in 0px 4.5px
    - text "Resources": menu · ink
    - icon (chevron-up, light): 15px × 8.5px · ink
  - 7 × text "Gift Cards | Corporate Sales | Find a Store | Membership | Product News | Magazine | Site Feedback": menu · muted · 27px after the one before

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
- The apps were not read. On a phone only a list of shoes and the membership page were read, at rest.
