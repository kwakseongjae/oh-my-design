---
name: Nexon
colors:
  primary: '#0077ff'
  ink: '#17191d'
  muted: '#737881'
  label: '#4a4e57'
  helper: '#9fa1a7'
  pill-ink: '#080410'
  canvas: '#ffffff'
  input-ink: '#222426'
  input-line: '#dde1e5'
  guide-ink: '#222222'
  guide-meta: '#51555d'
  guide-disabled: '#a1a7b5'
  page-ground: '#f8f9fa'
  service-ground: '#fafbfc'
  developer-ground: '#0c1019'
  update-label: '#2be283'
  pick-label: '#00dbd3'
  tester-label: '#02b0ff'
  developer-chosen: '#2949b1'
  service-ink: '#17191c'
  card-text: '#777d8a'
  date: '#9097a3'
  developer-ink: '#f0f2fa'
  card-edge: '#edeff2'
  notice-line: '#e5e8eb'
  link: '#0a74ff'
typography:
  gnb:
    fontSize: 16px
    fontWeight: 400
    use: 'Portal GNB menu link in NEXON Gothic (the portal''s name for NEXON Lv.1 Gothic), #17191d'
  section:
    fontSize: 24px
    fontWeight: 400
    use: Portal section heading (h2) set in the NEXON Gothic Bold family, which registers the Lv.1 Gothic Bold cut at weight 400
    fontFamily: NEXON Gothic Bold
  card-title:
    fontSize: 16px
    fontWeight: 400
    use: Portal game-card title in the NEXON Gothic Bold family
    fontFamily: NEXON Gothic Bold
  utility:
    fontSize: 14px
    fontWeight: 400
    letterSpacing: '-0.4px'
    use: Portal utility links (보안센터, PC방 찾기) in NEXON Gothic
  body:
    fontSize: 12px
    fontWeight: 400
    use: Portal body and small print; declares the system face malgun gothic, so no brand face is claimed for it
  guide-display:
    fontSize: 52px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: '-0.52px'
    use: Brand-guide section display (Brand Articles) in KlavikaNX, 57.2px line
  guide-article-title:
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.6
    letterSpacing: '-0.18px'
    use: Brand-guide article card title in Pretendard, 28.8px line
  guide-article-text:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: '-0.16px'
    use: Brand-guide article excerpt in Pretendard, 27.2px line
  tile-title:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 18px
    fontFamily: NEXON Gothic Bold
    use: name of a recommended game
  page-title-phone:
    fontSize: 22px
    fontWeight: 400
    lineHeight: 22px
    fontFamily: NEXONLv1GothicOTFBold
    use: titles on a phone
  game-name-phone:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 18.06px
    fontFamily: NEXONLv1GothicOTFBold
    use: name of a game in a row on a phone
  notice:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 22.4px
    fontFamily: NEXONLv1GothicRegular
    use: title of a notice on a phone
  developer-button:
    fontSize: 16px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: '-0.4px'
    fontFamily: Noto Sans KR, Pretendard, sans-serif
    use: words of the long button of the site for developers
  tab-title:
    fontSize: 18px
    fontWeight: 400
    fontFamily: NEXON Gothic Bold
    use: news on the tabs over the opening art
rounded:
  pill: 19px
  badge: 7px
  guide-button: 4px
  service-card: 5px
spacing:
  gnb-top: 23
  gnb-x: 23
  pill-x: 18
  game-card-media: 224
components:
  gnb-link:
    type: tab
    textColor: '#17191d'
    padding: 23px 23px 21px
    height: 62px
    typography: 16px / 400 NEXON Gothic
    states: rest only; the bundle holds no state frame for this link (capture 1)
    use: Portal GNB menu link at home::[data-omd-capture="1"], 107 x 62
  gnb-icon-link:
    type: tab
    textColor: '#17191d'
    padding: 21px 0px 0px
    size: 22px x 62px
    typography: 14px / 400 NEXON Gothic
    hover: 'fg #0077ff on the anchor; the icon span''s own hover value is outside the capture'
    pressed: 'fg #0077ff on the anchor, the same frame as hover'
    use: 'Portal GNB icon link at home::[data-omd-capture="2"], 22 x 62; its visible glyph is a 22 x 22 span (one records bg #191919), the label text is hidden'
  gnb-pill-link:
    type: button
    backgroundColor: transparent
    textColor: '#080410'
    border: '2px solid #17191d'
    rounded: 19px
    height: 36px
    size: 85px x 36px
    typography: 15px / 400 / NEXON Gothic Bold
    hover: 'bg #0077ff, fg #ffffff, border #0077ff'
    pressed: 'bg #0077ff, fg #ffffff, border #0077ff'
    use: 'At the right end of the top bar of the portal and the security centre on a desktop: fully round, with a thick near-black edge and near-black words on white. Under the pointer and when pressed it fills with blue and its words turn white; picked with the keyboard, the ring of the browser itself stands around it.'
  gnb-badge:
    type: badge
    backgroundColor: '#0077ff'
    textColor: '#ffffff'
    rounded: 7px
    padding: 0px 3px 0px 4px
    size: 14px x 14px
    typography: 10px / 400
    use: Portal GNB notification count badge (span.gnbBadge) at home::span, set on a GNB icon
  login-box-action:
    type: button
    backgroundColor: '#17191d'
    textColor: '#ffffff'
    rounded: 0px
    height: 60px
    size: 353px x 60px
    typography: 15px / 400 / NEXON Gothic Bold
    hover: 'bg #0077ff'
    pressed: 'bg #0077ff'
    use: 'The widest thing in the white box beside the recommended games: near-black and square, with the name of the company and white words. Under the pointer and when pressed it turns blue; picked with the keyboard, the ring of the browser itself stands around it. The green button under it belongs to another company.'
  search-input:
    type: input
    textColor: '#222426'
    border: 'bottom 1px #dde1e5'
    rounded: 0px
    padding: 0px 3px
    height: 44px
    typography: 12px / 400
    states: Under the pointer and in focus the line under it turns a little darker; in focus the ring of the browser stands around it too.
    use: Portal game search field at home::[data-omd-capture="40"], 302 x 44, underline only, letter-spacing -0.3px; its text declares the system face malgun gothic
  game-card:
    type: card
    textColor: '#17191d'
    padding: 224px 0px 0px
    size: 302px x 320px
    typography: 16px / 400 NEXON Gothic Bold
    use: 'Portal game grid card (a) at home::[data-omd-capture="42"]: a 224px image area above the title; 39 cards in the grid, each with a 20 x 20 #737881 icon link beside it'
  game-tile:
    type: card
    backgroundColor: '#ffffff'
    rounded: 0px
    size: 153px x 342px
    states: Seen at rest. A shadow was recorded on its way under the pointer in 2026, not where it comes to rest.
    use: 'Portal featured-game carousel tile (a) at home::[data-omd-capture="16"], eleven tiles; the first (capture 15) carries a 2px #f78029 bottom border'
  guide-arrow-button:
    type: button
    backgroundColor: '#222222'
    border: '1px #222222'
    rounded: 0px
    size: 40px x 40px
    disabled: 'bg #a1a7b5, 1px #a1a7b5 border, icon #adb5bd (capture 9, disabled at capture time)'
    states: 'the enabled button is a single element, so sibling agreement is unavailable; its hover and pressed frames both record bg #ffffff with the 1px #222222 border kept, recorded here rather than declared as hover or pressed keys'
    use: Brand-guide carousel arrow button at surface-2::[data-omd-capture="10"]
  guide-language-button:
    type: button
    backgroundColor: '#ffffff'
    textColor: '#2e2e2e'
    border: 1px transparent
    rounded: 4px
    size: 44px x 42px
    typography: 16px / 600 / 16px Pretendard
    states: the pressed frame records the rest values in every captured property; no hover frame
    use: Brand-guide header language button (KO) at surface-2::[data-omd-capture="4"]
  guide-family-site-select:
    type: button
    backgroundColor: '#000000'
    textColor: '#ffffff'
    border: 'bottom 1px #a1a7b5'
    padding: 11px 0px
    height: 43px
    typography: 16px / 400 / 24.8px Pretendard
    states: 'the collector''s menu interaction opened a 250 x 298 dropdown: bg #000000, 1px #e9ecef border, 8px 0px padding, items 248 x 40 in #ffffff 16px / 400 / 24.8px with 0px 12px padding'
    use: Brand-guide footer family-site select at surface-2::[data-omd-capture="17"], 248 x 43
  guide-article-card:
    type: card
    rounded: 0px
    size: 342px x 521px
    use: 'Brand-guide article card (a) at surface-2::[data-omd-capture="11"], five in a row: a 342 x 342 image over a #51555d 15px / 400 / 15px date, a #000000 18px / 500 / 28.8px title and a 16px / 400 / 27.2px excerpt; the anchor''s own 16px / 400 black equals the body''s inherited text, so no card-level label style is claimed'
  more-button-dark:
    type: button
    backgroundColor: rgba(33, 38, 58, 0.2)
    textColor: '#ffffff'
    border: 1px solid rgba(33, 38, 58, 0.4)
    rounded: 100px
    height: 63px
    size: 354px x 63px
    typography: 16px / 500 / Noto Sans KR
    hover: 'bg rgba(33, 38, 58, 0.5), border #21263a'
    pressed: 'bg rgba(33, 38, 58, 0.5), border #21263a, translateY(1px)'
    focus: 'outline 2px solid #1c7ed6, offset 2px'
    use: 'Under the list of services on the dark site for developers: a long round button that is hardly lighter than the ground, with white words and an arrow. Under the pointer its ground and edge grow a little stronger; pressed, it also moves down a touch.'
fonts:
  roles:
    ui: NEXON Gothic
    identity: KlavikaNX
---

# Design System Inspiration of Nexon

## Overview

### Visual Theme & Atmosphere

A plain white and pale grey frame with near-black type and, on a desktop, square corners, so that the game art brings all the colour.

Nexon makes and runs online games. Its portal opens on one wide piece of game art with a row of tabs over its foot, then shows recommended games as tall white tiles beside a box to sign in, and then every game as a white card: art on top, the name, the kind of game, small round labels and signs for the devices it runs on. On a desktop corners are square and nothing lifts off the page. On a phone the same games become rows with the art at the left, and the events above them are cards with round corners. The security centre is calmer, with thin-edged white cards on a very pale grey. The site for developers turns everything to a dark navy.

- Names and menus are set in a gothic Nexon made for itself; its bold cut stands in for a heavier weight.
- The near-black button to sign in turns blue under the pointer and when pressed.
- Small round labels are the brightest things outside the art: green for an update, turquoise for a recommended game, sky blue for a call for testers.
- The security centre and the developers' site are set in Pretendard, not in the gothic of the portal.

This is our reading of the screens, not the company's own words.

Read signed out on 2 January 2027: on a desktop the portal, the security centre and the site for developers; on a phone the list of games, the notices and the search for PC rooms. Pages behind the sign-in were not read, and nothing was typed or sent. Game art, names of games and headlines of events that stood on the pages are left out.

### Primary tasks

- Check which events and updates are running before playing
- Find and launch a game from the portal's game grid
- Look up Nexon's brand assets, CI rules and typefaces
- Read company news, history and affiliate information

### Brand Narrative

Nexon was founded in 1994 and, as its brand design team writes in the 30th-anniversary article, began by serving the world's first internet graphic online game, releasing new genres ever since with the goal of giving players fun. KartRider's league, run by Nexon from 2005 to 2021, was the longest-running regular e-sports league it operated; when KartRider closed after 18 years and returned as KartRider: Drift, the league restarted as the KartRider: Drift League with a new visual identity. MapleStory, one of the company's best-loved IPs, stages a showcase every half-year, and the brand design team produced the graphics for several of them (IGNITION, SAVIOR, NEW AGE), and its characters have moved into digital goods such as KakaoTalk themes.

The company today is a group: Nexon Games, Neople (creator of Dungeon&Fighter), devCAT (Mabinogi), Nexon Networks for game service and QA, Nexon Communications in Busan, Mintrocket for casual games, the investment arm Nexon Partners and others. The 2026 history lists Korean publishing of Overwatch, awards for ARC Raiders, the rebranded Nexon Museum and a 250-billion-won public-private fund for next-generation Korean games. The brand guide exists so that, across many game IPs and affiliates, Nexon's corporate identity stays consistent in the market — its brand assets are the CI, colour, typefaces and application examples.

### Principles

*Editorial readings of the captured surfaces and the brand guide, not Nexon statements.*

1. **The frame is quiet so the games can be loud.** White, near-black and grey chrome with square corners leaves colour to game art.
2. **Blue for what responds and what is on.** `#0077ff` marks what answers the pointer, the tab of the opening art that is shown, words that mark an event, and the count of notifications. Links of the security centre have a blue of their own, `#0a74ff`.
3. **Own the letters.** Navigation and headings are set in Nexon's own Lv.1 Gothic and the identity in the exclusive KlavikaNX.
4. **Identity is a doorway.** The symbol's "gate" framing — a passage to new fun — is the story the CI tells.

### Personas

*Personas below are fictional archetypes informed by publicly observable Nexon audience segments, not individual people.*

**박민준, 24, 서울.** A long-time MapleStory player who opens nexon.com to check events and jump into the game; he scans the grid by title and expects the menu to answer his pointer instantly.

**이수연, 33, 부산.** A returning player curious about KartRider: Drift; she likes that the portal is dense and fast and does not bury games under decoration.

**정하나, 28, 서울.** A designer at a partner studio who uses the brand guide to place the Nexon signature correctly and checks the typeface licences before using them.

**김도윤, 41, 대전.** Follows Nexon's company news and affiliates; the calm, factual company pages are what he reads.

## Colors

### By role

**Grounds**
- `canvas` (`#ffffff`): cards, tiles, bars and the pages of the phone
- `page-ground` (`#f8f9fa`): ground of the portal on a desktop
- `service-ground` (`#fafbfc`): ground of the security centre
- `developer-ground` (`#0c1019`): ground of the site for developers
- `update-label` (`#2be283`): label of a game that was updated
- `pick-label` (`#00dbd3`): label of a recommended game
- `tester-label` (`#02b0ff`): label of a game that looks for testers
- `developer-chosen` (`#2949b1`): the chosen game in the filter of the site for developers

**Text**
- `ink` (`#17191d`): names, menus, and the ground of the button to sign in
- `helper` (`#9fa1a7`): kind of a game, places of a menu that are not open
- `service-ink` (`#17191c`): titles of the cards of the security centre
- `card-text` (`#777d8a`): text of these cards
- `date` (`#9097a3`): days beside a notice of the security centre, words in an empty field of the search for PC rooms
- `developer-ink` (`#f0f2fa`): names on the site for developers

**Lines**
- `card-edge` (`#edeff2`): edges of the cards and lists of the security centre
- `notice-line` (`#e5e8eb`): lines between the notices on a phone

**Accents**
- `primary` (`#0077ff`): the button to sign in under the pointer, words that mark an event, the tab of the opening art that is shown
- `link` (`#0a74ff`): links of the security centre and kinds on the site for developers

### Portal (captured on nexon.com)
- **Interaction Blue** (`#0077ff`): the hover and pressed colour of the GNB icon links, the hover fill of the GNB outline pill and the fill of the notification badge. No captured page names it as a CI colour; it is the portal's working accent.
- **Ink** (`#17191d`): GNB menu links, section headings, game-card titles, the outline pill's 2px border and the dark login-box block.
- **Muted** (`#737881`): the body text colour — small links, footer and detail lines, the icon links beside game cards.
- **Label** (`#4a4e57`): secondary heading-side links at 13px.
- **Helper** (`#9fa1a7`): 12px helper text in the login box and the border of carousel arrows.
- **Pill Ink** (`#080410`): the outline pill's label.
- **Canvas** (`#ffffff`): page ground, carousel tiles, and the text on the dark login block and the badge.
- **Input Ink** (`#222426`) and **Input Line** (`#dde1e5`): the search field's text and its 1px underline.
- **Tile marker** (`#f78029`): a 2px bottom border on the first carousel tile.

### Brand guide (captured on brand.nexon.com)
- **Guide Ink** (`#222222`): the carousel arrow fill and the "MORE" control.
- **Guide Meta** (`#51555d`): article dates.
- **Guide Disabled** (`#a1a7b5`): the disabled arrow fill and the footer select's underline; the disabled arrow's icon is `#adb5bd`.
- **Black** (`#000000`) and **White** (`#ffffff`): the guide's text, the footer select and its dropdown (1px `#e9ecef` border); the language button's text is `#2e2e2e`.

### Not Nexon's
- `#00de5a` appears once on the portal: the "네이버 로그인" button in the login box, which is Naver's sign-in. It is a third-party brand element and is not part of Nexon's palette.

## Typography

### Font evidence by class
- **Official product-use (brand guide):** KlavikaNX is named Nexon's exclusive typeface, chosen to sit with the identity elements; its licence is paid and limited to Nexon works (print and websites allowed, game embedding and video subtitles not). NEXON Lv.1 Gothic is described as the readable body face for games across mobile, web and print, with a low-capacity "Low" version; NEXON Lv.2 Gothic is its more mature sibling. The guide lists further faces: 넥슨 배찌체, 넥슨 풋볼 고딕, 넥슨 메이플스토리, 던파 비트비트 v2, 던파 연단된 칼날, 넥슨 워헤이븐체, 넥슨 카트 고딕 and 마비옛체.
- **Live surface-use:** on the portal, `NEXON Gothic` and `NEXON Gothic Bold` are loaded from `rs.nxfs.nexon.com/home/fonts/` (files named `NEXON Lv1 Gothic OTF` and `… OTF Bold`); the Bold cut is registered as its own family at weight 400. On the brand guide, `KlavikaNX` (from `brand.nexon.com/font/KlavikaNX/`) sets display and card titles and `Pretendard` (from `brand.nexon.com/font/Pretendard/`) sets reading text.
- **Official distributed font assets:** the brand guide stylesheet declares Nexon's own faces from `brand.nexon.com/font/` — NexonLv1Gothic, NexonLv2Gothic, NexonBazzi, NexonFootballGothic, NexonMapleStory, NexonWarhaven, NexonKartGothic, MabinogiClassic, DNFBitBitv2 and DNFForgedBlade — none of which renders visible text on the captured pages.
- **Declared-only:** `Noto Sans KR` on the brand guide; `LatoWeb`, `Pretendard Variable` and `Pretendard Bold` from the shared GNB component; the `slick` and `swiper-icons` icon fonts.
- **System, not brand:** the portal's body text declares `"malgun gothic", "sans serif"`; it is an OS face and gets no family token or specimen.
- **Other sites of Nexon:** read on 2 January 2027, the security centre had loaded Pretendard under a name made by its framework, and the site for developers Pretendard and Noto Sans KR. On a phone the portal sets names and titles in `NEXONLv1GothicOTFBold` and `NEXONLv1GothicRegular`, the same Lv.1 Gothic under other names.
- **Unresolved:** the licence of NEXON Lv.1 Gothic and the other in-house faces sits in a collapsed FAQ on the typeface page whose answers were not read in this pass.

### Hierarchy

| Role | Surface | Family | Size | Weight | Line height | Notes |
|------|---------|--------|------|--------|-------------|-------|
| GNB link | Portal | NEXON Gothic | 16px | 400 | normal | `#17191d` |
| Section heading | Portal | NEXON Gothic Bold | 24px | 400 (bold cut) | normal | `#17191d` |
| Game-card title | Portal | NEXON Gothic Bold | 16px | 400 (bold cut) | normal | `#17191d` |
| Utility link | Portal | NEXON Gothic | 14px | 400 | normal | tracking -0.4px |
| Body / detail | Portal | system (malgun gothic) | 12px | 400 | normal | `#737881` |
| Guide display | Brand guide | KlavikaNX | 52px | 600 | 57.2px | tracking -0.52px |
| Guide article title | Brand guide | Pretendard | 18px | 500 | 28.8px | tracking -0.18px |
| Guide article text | Brand guide | Pretendard | 16px | 400 | 27.2px | tracking -0.16px |

### Principles
- **Bold as a separate cut.** The portal switches to the NEXON Gothic Bold family for headings and titles instead of raising the weight number.
- **Brand face for navigation, system face for density.** NEXON Gothic carries menus, headings and titles; 12px system text carries the long tail of detail.
- **Latin identity in KlavikaNX.** Section display on the brand guide is Latin (Brand Articles) and set in the exclusive typeface.

## Layout

### Columns and margins

- www.nexon.com/Home/Game, 1440 wide: content 1280px; 80px from the edge; pictures covered 34% of the page when it was read
- mobile.nexon.com/game/main, 390 wide: content 358px; 16px from the edge; pictures covered 27% of the page when it was read
- mobile.nexon.com/notice/list, 390 wide: content 358px; 16px from the edge; pictures covered 0% of the page when it was read
- security-center.nexon.com, 1440 wide: content 900px; 270px from the edge; 60px between blocks; pictures covered 2% of the page when it was read
- pcbang.nexon.com/search, 390 wide: content 370px; 10px from the edge; pictures covered 31% of the page when it was read
- openapi.nexon.com, 1440 wide: content 1198px; 121px from the edge; pictures covered 87% of the page when it was read

### Pictures

- Drawing, in First screen; Recommended game; Game card of the portal; Game in the list, phone: Art of the games themselves, from bright cartoons to dark paintings, cut square and laid edge to edge.

### Spacing
- The GNB row is 62px; menu links pad 23px 23px 21px, the outline pill 7px 18px 0px.
- The login box is 353px wide with a 60px dark action.
- Game grid cards are 302 x 320 with a 224px media area; section headings span a 1304px content width.
- Carousel tiles are 153 x 342.

### Radius
- 0px on 330 of 336 captured radii.
- 19px on the GNB outline pill, 7px on the notification badge, 4px on the guide's language button.

### Whitespace
- The portal is dense: many entry points above the fold, grouped by headings rather than by cards with padding.

### Responsive Behavior

Pages were read at 1440px and at 390px; where a layout turns from one into the other was not measured. On a phone the portal has its own address, `mobile.nexon.com`, and shows the games as rows instead of cards. The measured interactive sizes on a desktop are the 62px GNB row, the 36px outline pill, the 44px search field and the 60px login-box action.

## Elevation & Depth

| Level | Treatment | Where |
|-------|-----------|-------|
| Flat | no shadow | every captured portal and guide element at rest |
| Block | `#17191d` fill | the login-box action |
| Transition (unmeasured) | a shadow the carousel tiles animate on hover | settled value not captured |

Neither surface carries a resting shadow in the capture. The carousel tiles do animate a shadow on hover, but the collector caught it in flight, so no elevation value is declared.

## Motion & Easing

The evidence collector records colours, sizes and state endpoints, not transition or animation properties, so no duration or easing is declared for Nexon here. The one motion the capture proves exists is the carousel tile's hover shadow, whose in-flight frames were recorded; its settled value, duration and curve were not. Keep interaction feedback on the `#0077ff` endpoint and collapse motion to instant under `prefers-reduced-motion: reduce`.

## Components

### How the parts below are written

Each list is one part from the outside in: a row or a column with its padding and gaps, the pictures, and the texts by step and colour name. A word in quotation marks stands on the screen; a word in round brackets says what stands there. "3 ×" in front of a line means the same thing three times, one after another, with all that is in it; words in quotation marks that are parted by " | " are said in turn, one each time.

### Top bar, phone

Stays at the top on a phone: a menu sign, the name of the company in the middle and a sign to sign in, over a thin grey line. On a desktop the menu stands at the left with its word beside it, and signs for gifts, payment and PC rooms and an outlined round button come after the name.

- part: 390px × 56px · fill canvas
  - box: full × 56px · content in the middle · gap 93px · row · line 0 | 0 | 1px solid #e4e7ea | 0
    - box: 48px × 48px · content in the middle · row
      - icon (menu, regular): 18px × 16px · service-ink
    - logo (wordmark): 98px × 15px
    - box: 48px × 48px · content in the middle · row
      - icon (log-in, bold): 18px × 18px · service-ink

### First screen

On a desktop one wide piece of dark game art fills the room under the top bar. The name of an event stands at the left as drawn letters, a film in a thin pale frame at the right. Over the foot of the art, which darkens to black, lie four square tabs of clear white in a row, each with the small pale name of a game and its news. The chosen one is lighter, its news is fully white, and its left end is blue.

- part: 1440px × 420px · fill #000000
  - picture (drawing: dark painted game art, wide, by the company): full × 419.9px · pad 60px 239.9px 0px 0px · gap 10px
    - row: full · pushed apart
      - picture (drawing: event name in lettering, wide, by the company): 645.1px × 270px
      - picture (film: trailer of a game, wide, by the company): 480.1px × 270px
    - row: gap 1px · set in 80px 97.1px
      - box: 255px × 80px · pad 15px 15.5px 18px 16px · gap 10px · fill rgba(255, 255, 255, 0.1)
        - text (game): 13px/700 track -0.3px · canvas · opacity 0.5
        - text (news of the game): tab-title · canvas · opacity 0.6
      - box: 255px × 80px · pad 15px 16px 18px · gap 10px · fill rgba(255, 255, 255, 0.3)
        - text (game): 13px/700 track -0.3px · canvas · opacity 0.6
        - text (news of the game): tab-title · canvas
      - box: 255px × 80px · pad 15px 16px 18px · gap 10px · fill rgba(255, 255, 255, 0.1)
        - text (game): 13px/700 track -0.3px · canvas · opacity 0.5
        - text (news of the game): tab-title · canvas · opacity 0.6
      - box: 255px × 80px · pad 15px 16px 18px · gap 10px · fill rgba(255, 255, 255, 0.1)
        - text (game): 13px/700 track -0.3px · canvas · opacity 0.5
        - text (news of the game): tab-title · canvas · opacity 0.6

### Recommended game

One of the tall white tiles that slide sideways near the top of the portal on a desktop, four to be seen at a time: art on the upper half, a small round label and the name on up to two lines, and white space below. Corners are square.

- part: 161px × 342px · pad 0px 8px 0px 0px · row
  - box: 153px × 342px · pad 0px 0px 92.5px · gap 16px · fill canvas
    - picture (drawing: painted portrait, tall, by the company): full × 192px
    - box: 32px × 16px · fill pick-label · corner round · set in 12px 109px
      - text (label): 10px/700 line 16px · canvas · centre
    - text (name of the game): tile-title · ink · set in 12px 12px · 7.5px after the one before

### Game card of the portal

Every game of the portal on a desktop, four in a row: art on top, then the name with a sign that plays a film, the kind of game in grey, a small round label when there is news, and signs for the devices at the right. White, square and flat. 24px apart.

- part: 302px × 320px · pad 0px 0px 17px · gap 24px · fill canvas
  - picture (drawing: bright cartoon game art, wide, by the company): full × 200px
  - row: pushed apart · set in 20px 22px
    - text (name of the game): card-title · ink
    - icon (own shape): 16px × 12px · #737881
  - text (kind of game): 12px/400 track -0.3px · helper · set in 20px · 8px after the one before
  - row: pushed apart · set in 20px 20px · 20px after the one before
    - box: 47px × 16px · content in the middle · row · fill update-label · line 1px solid update-label · corner round
      - text (news): 10px/400 line 12px · canvas
    - icon (monitor, bold): 20px × 18px · #c4c9d4

### Search for a game

Above the list of games on a desktop, at the right: no box, only a thin line under pale grey words that say what to type, and a magnifier at the right end. Under the pointer and in focus the line turns a little darker; in focus the ring of the browser itself stands around it too.

- part: 302px × 44px · pad 14px 3px 15px · line 0 | 0 | 1px solid #dde1e5 | 0
  - text "게임명 검색": 12px/400 track -0.3px · #c7c8cc

### Chosen tag

The first of a row of tags above the games on a desktop, each a word after a number sign. The chosen one is a near-black round chip with white words; the others are plain grey words. 15 stand beside each other, 16px apart.

- part: 48px × 21px · pad 2px 0px 4px · content in the middle · row · fill ink · line 1px solid ink · corner round
  - text "#전체": 12px/400 track -0.3px · canvas

### Button to sign in

The widest thing in the white box beside the recommended games: near-black and square, with the name of the company and white words. Under the pointer and when pressed it turns blue; picked with the keyboard, the ring of the browser itself stands around it. The green button under it belongs to another company.

- part: 353px × 60px · pad 22px 0px 20px · content in the middle · row · fill ink
  - logo (wordmark): 66px × 11px
  - text "ID 로그인": 15px/400 · canvas

### Game in the list, phone

On a phone a game is a row: art at the left, the name, signs for the devices with the kind of game, a small round label when there is news, and a sign that plays a film at the upper right.

- part: 358px × 113px · pad 0px 4px 20px 0px · gap 13px · pushed apart after 2 · row
  - picture (drawing: painted game art, wide, by the company): 140px × 93px
  - column: gap 7px
    - text (name of the game): game-name-phone · ink
    - row: gap 8px
      - icon (monitor, bold): 13px × 12px · #c4c9d4
      - text (kind of game): 12px/400 line 12px · helper
    - box: 48.8px × 16px · content in the middle · row · fill update-label · corner round · 33px after the one before
      - text (news): 10px/400 line 11px · canvas
  - icon (own shape): 16px × 12px · #737881

### Menu of the account pages

A second white row under the top bar of the security centre on a desktop: six places in the middle, grey, the open one bold and near-black over a thick line.

- part: 1440px × 55px · pad left 468.1px · gap 36px · row · fill canvas · line 0 | 0 | 1px solid #e6e6e6 | 0
  - 4 × text "공지사항 | 이벤트 | 내정보 | MY결제": 16px/400 · helper
  - box: 60.4px × 55px · pad 18px 0px 19px · line 0 | 0 | 2px solid ink | 0
    - text "보안센터": 16px/700 · ink · centre
  - text "고객센터": 16px/400 · helper

### Service of the security centre

Three stand side by side on a desktop: a white card with a thin pale edge and corners that are hardly round, a bold title and grey text on up to three lines, with white space left below. 3 stand beside each other.

- part: 296px × 200px · pad 26.4px 31.1px 85.1px · gap 17px · fill canvas · line 1px solid card-edge · corner 5px
  - text (name of the service): 16px/600 line 24px · service-ink
  - text (what it does): 14px/400 line 24px · card-text · 2 lines

### Outlined pill of the top bar

At the right end of the top bar of the portal and the security centre on a desktop: fully round, with a thick near-black edge and near-black words on white. Under the pointer and when pressed it fills with blue and its words turn white; picked with the keyboard, the ring of the browser itself stands around it.

- part: 85px × 36px · pad 9px 18px · line 2px solid ink · corner round
  - text "로그인": 15px/400 · #080410 · centre

### Long button of the site for developers

Under the list of services on the dark site for developers: a long round button that is hardly lighter than the ground, with white words and an arrow. Under the pointer its ground and edge grow a little stronger; pressed, it also moves down a touch.

- part: 354px × 63px · pad 0px 130.6px 0px 125.6px · gap 14px · row · fill rgba(33, 38, 58, 0.2) · line 1px solid rgba(33, 38, 58, 0.4) · corner round
  - text "View More": developer-button · canvas
  - icon (chevron-down, bold): 9px × 5.5px · canvas

### Main button and field

- Button "ID 로그인", the near-black button to sign in, 353 × 60px, desktop: hover: fill primary; pressed: fill primary; focus: the browser's own ring.
- Field "게임명 검색", the search for a game above the list, 302 × 44px, desktop: hover: line #c7c8cc at the foot; focus: line #c7c8cc at the foot, the browser's own ring.

### Navigation

**GNB menu link**
- Text: `#17191d`
- Font: 16px NEXON Gothic, weight 400
- Padding: 23px 23px 21px
- Height: 62px

**GNB icon link**
- Text: `#17191d`
- Size: 22 x 62
- Padding: 21px 0px 0px
- Hover: anchor colour `#0077ff`
- Pressed: anchor colour `#0077ff`

**GNB outline pill**
- Text: `#080410`
- Border: 2px `#17191d`
- Radius: 19px
- Padding: 7px 18px 0px
- Height: 36px
- Font: 15px NEXON Gothic Bold
- Recorded hover frame: fill `#0077ff`, text `#ffffff`, border 2px `#0077ff`

**GNB notification badge**
- Background: `#0077ff`
- Text: `#ffffff`
- Radius: 7px
- Size: 14 x 14
- Font: 10px, weight 400

### Actions & Inputs

**Login-box action**
- Background: `#17191d`
- Text: `#ffffff`
- Size: 353 x 60
- Padding: 22px 0px 0px
- Font: 15px NEXON Gothic Bold

**Game search field**
- Text: `#222426`
- Border: bottom 1px `#dde1e5`
- Height: 44px
- Padding: 0px 3px
- Font: 12px, weight 400, tracking -0.3px

### Cards

**Game grid card**
- Title: `#17191d`, 16px NEXON Gothic Bold
- Size: 302 x 320
- Media: a 224px image area above the title

**Featured carousel tile**
- Background: `#ffffff`
- Size: 153 x 342
- Radius: 0px
- First tile: 2px `#f78029` bottom border

### Brand guide

**Carousel arrow**
- Background: `#222222`
- Border: 1px `#222222`
- Size: 40 x 40
- Disabled: fill `#a1a7b5`, border `#a1a7b5`, icon `#adb5bd`
- Recorded hover frame: fill `#ffffff`, border 1px `#222222`

**Language button**
- Background: `#ffffff`
- Text: `#2e2e2e`
- Radius: 4px
- Size: 44 x 42
- Font: 16px Pretendard, weight 600

**Family-site select**
- Background: `#000000`
- Text: `#ffffff`
- Border: bottom 1px `#a1a7b5`
- Height: 43px
- Open: a 250 x 298 dropdown on `#000000` with a 1px `#e9ecef` border and 248 x 40 `#ffffff` items

**Article card**
- Size: 342 x 521
- Image: 342 x 342
- Date: `#51555d`, 15px Pretendard
- Title: `#000000`, 18px Pretendard, weight 500

### State evidence

Four GNB icon links settled on the identical `#0077ff` in 2026. On 2 January 2027 the outlined pill and the login-box action were read under the pointer, pressed and in keyboard focus, and carry what was read. The guide's enabled arrow is a single element whose hover frame is recorded but not declared. The carousel tiles' hover was caught on its way and is unmeasured.
### States

| State | Treatment (observed) |
|---|---|
| Hover — GNB icon link | anchor colour `#0077ff` (four siblings agree) |
| Pressed — GNB icon link | anchor colour `#0077ff` |
| Hover and pressed — GNB outline pill | fill `#0077ff`, text `#ffffff`, border 2px `#0077ff` (read on 2 January 2027) |
| Hover frame — guide arrow | fill `#ffffff`, border 1px `#222222` (single element; recorded) |
| Disabled — guide arrow | fill `#a1a7b5`, icon `#adb5bd` |
| Hover — carousel tile | caught mid-transition; unmeasured |
| Open — guide family-site select | 250 x 298 dropdown on `#000000`, 1px `#e9ecef` border |

Read on a desktop on 2 January 2027: the login-box action and the outlined pill of the top bar turn blue under the pointer as well as when pressed, and the line under the search field turns a little darker. Picked with the keyboard, all three show the ring of the browser. Loading, empty and error states did not occur on these public pages and are not specified.

Live state probe, 2026-10-16 (`https://www.nexon.com/Home/Game`), `login-box-action`: pressed — bg #0077ff.

## Do's and Don'ts

### Do
- Set navigation, headings and titles in NEXON Gothic, switching to its Bold cut for headings
- Keep the chrome white and `#17191d`, with `#737881` for dense detail
- Use `#0077ff` for hover emphasis and notification counts
- Keep corners square; reserve the 19px pill for the one outline action
- Let game art carry colour

### Don't
- Don't treat `#00de5a` as a Nexon colour; it belongs to Naver's sign-in button
- Don't set KlavikaNX outside Nexon's own works; its licence forbids it
- Don't render a substitute font as though it were NEXON Gothic
- Don't add resting drop shadows to cards or tiles
- Don't distort or recolour the symbol mark; the guide requires its specified colours and angles

## Voice & Tone

Nexon talks in two registers. The company and brand pages are warm and first-person-plural, often in the soft "~해요" ending ("안녕하세요, 넥슨코리아 브랜드디자인팀입니다."), explaining why a design decision was made. The CI rules are firm and prescriptive. Player-facing copy on the portal is short and functional.

| Context | Tone |
|---|---|
| Company mission | Aspirational, plural — "도전과 변화를 즐기는 모험가들이 재미의 진화를 이끌어갑니다." |
| Social responsibility | Warm — "게임으로 더 재미있고 더 따뜻한 세상을 만듭니다." |
| Brand rules | Prescriptive — "지정된 컬러와 각도 등 형태의 원칙을 반드시 준수하여 왜곡, 변형이 없도록 해야 합니다." |
| Brand articles | Conversational, explanatory, "~해요" endings |

**Voice samples (verbatim, read 2026-09-30):**
- "넥슨은 우수한 IP와 탄탄한 개발력, 30년 이상의 온라인게임 서비스 경험을 바탕으로 글로벌 종합 엔터테인먼트 기업으로 거듭나고 있습니다." — company site description
- "도전과 변화를 즐기는 모험가들이 재미의 진화를 이끌어갑니다." — company site, PEOPLE
- "넥슨 Lv.1 고딕은 넥슨이 추구하는 젊음, 즐거운 세상에 전하는 서체입니다." — brand guide, typeface

## Agent Prompt Guide

### Quick Color Reference
- Interaction blue: `#0077ff`
- Ink: `#17191d`
- Detail text: `#737881`
- Secondary label: `#4a4e57`
- Helper text: `#9fa1a7`
- Canvas: `#ffffff`
- Search underline: `#dde1e5`

### Example Component Prompts
- "GNB on white, 62px tall: menu links 16px NEXON Gothic in `#17191d`, padding 23px 23px 21px; icon links turn `#0077ff` on hover; a 14 x 14 `#0077ff` badge with white 10px count and 7px radius sits on an icon."
- "Outline pill action: 2px `#17191d` border, 19px radius, 36px tall, 15px NEXON Gothic Bold label in `#080410`."
- "Game grid: cards 302 x 320 with a 224px image area and a 16px NEXON Gothic Bold title in `#17191d`, square corners, no shadow."

### Iteration Guide
1. One accent — `#0077ff` — for what responds, what is shown, events and counts
2. Square by default
3. NEXON Gothic for navigation and headings, system text for 12px detail
4. The game art is the colour; keep the frame grey

## Governance

### Known Gaps

- **Contrast, `gnb-badge`.** Text `#ffffff` on `#0077ff` measures 4.13:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
