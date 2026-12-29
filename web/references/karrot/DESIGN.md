---
name: Karrot
colors:
  primary: '#ff6600'
  primary-pressed: '#e14d00'
  marketing: '#ff6600'
  canvas: '#ffffff'
  background: '#f3f4f5'
  surface: '#f7f8f9'
  foreground: '#1a1c20'
  muted: '#868b94'
  on-primary: '#ffffff'
  hairline: '#efefef'
  brand-tint: '#fff2ec'
  error: '#fa342c'
  info: '#217cf9'
  success: '#079171'
  foreground-muted: '#555d6d'
  neutral-solid: '#2a3038'
  warning: '#9b7821'
  focus-ring: '#5e98fe'
typography:
  h1:
    fontSize: 48px
    fontWeight: 700
  h2:
    fontSize: 42px
    fontWeight: 700
  h3:
    fontSize: 34px
    fontWeight: 700
  title:
    fontSize: 24px
    fontWeight: 700
  body:
    fontSize: 16px
    fontWeight: 400
  body-small:
    fontSize: 14px
    fontWeight: 400
  t1:
    fontSize: 11px
    lineHeight: 15px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t2:
    fontSize: 12px
    lineHeight: 16px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t3:
    fontSize: 13px
    lineHeight: 18px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t4:
    fontSize: 14px
    lineHeight: 19px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t5:
    fontSize: 16px
    lineHeight: 22px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t6:
    fontSize: 18px
    lineHeight: 24px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t7:
    fontSize: 20px
    lineHeight: 27px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t8:
    fontSize: 22px
    lineHeight: 30px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t9:
    fontSize: 24px
    lineHeight: 32px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t10:
    fontSize: 26px
    lineHeight: 35px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t11:
    fontSize: 28px
    lineHeight: 38px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t12:
    fontSize: 32px
    lineHeight: 42px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t13:
    fontSize: 40px
    lineHeight: 52px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  t14:
    fontSize: 48px
    lineHeight: 60px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
  screenTitle:
    fontSize: 26px
    fontWeight: 700
    lineHeight: 35px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
    use: 'SEED: the main title of a screen'
  articleBody:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
    use: 'SEED: body text of a post or article'
  articleNote:
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    fontFamily: Apple SD Gothic Neo, Pretendard Variable, sans-serif
    use: 'SEED: notes and secondary lists, not running text'
  web-section:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 27px
    fontFamily: Pretendard Variable, sans-serif
    use: daangn.com section title
  web-item:
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    fontFamily: Pretendard Variable, sans-serif
    use: daangn.com item title
  web-label:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 19px
    fontFamily: Pretendard Variable, sans-serif
    use: daangn.com navigation and labels
  web-meta:
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    fontFamily: Pretendard Variable, sans-serif
    use: daangn.com counts and secondary lines
  brand-hero:
    fontSize: 64px
    fontWeight: 700
    lineHeight: 84px
    fontFamily: Karrot Sans, Noto Sans KR, sans-serif
    use: about.daangn.com first headline
  brand-title:
    fontSize: 42px
    fontWeight: 700
    lineHeight: 58px
    letterSpacing: '-0.6px'
    fontFamily: Karrot Sans, Noto Sans KR, sans-serif
    use: about.daangn.com section title
  brand-subtitle:
    fontSize: 28px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: '-0.6px'
    fontFamily: Karrot Sans, Noto Sans KR, sans-serif
    use: about.daangn.com statement
  brand-body:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: '-0.6px'
    fontFamily: Karrot Sans, Noto Sans KR, sans-serif
    use: about.daangn.com body text
rounded:
  sm: 6px
  md: 8px
  full: 9999px
spacing:
  sm: 4
  md: 8
  lg: 12
  xl: 16
  section: 64
components:
  marketing-primary:
    type: button
    backgroundColor: '#ff6600'
    textColor: '#ffffff'
    rounded: 9999px
    height: 36px
    padding: 4px 12px
    typography: 14px / 500
    hover: 'overlay #ffffff at 0.08 via ::before; bg stays #ff6600'
    pressed: 'overlay #ffffff at 0.12 via ::before; bg stays #ff6600'
    focus: 'ring 0 0 0 2px #ffffff, 0 0 0 4px #e14d00'
    states: 'default on two public surfaces (2026-07-11); hover, pressed and keyboard focus-visible measured 2026-09-29 with :hover, :active and :focus-visible matched; the fill never changes, so a background-only reading sees no change (corrected 2026-09-29: earlier text said hover not captured)'
    use: Karrot marketing-site CTA
  text-field:
    type: input
    states: outlined, underlined, focused, disabled, readonly, required, invalid
    use: SEED single-line form field
  tabs:
    type: tab
    states: selected, disabled, focus
    use: SEED category switching with indicator
  snackbar:
    type: toast
    states: default, success, warning, action focus
    use: SEED transient action feedback
  marketing-secondary:
    type: button
    backgroundColor: transparent
    textColor: '#1a1c20'
    border: 1px solid rgba(26, 28, 32, 0.118)
    rounded: 9999px
    padding: 3px 11px
    height: 36px
    typography: 14px / 500 / 20px
    hover: 'overlay #eeeff1 at 0.24 via ::before'
    pressed: 'overlay #eeeff1 at 0.36 via ::before'
    focus: 'ring 0 0 0 2px #ffffff, 0 0 0 4px #e14d00'
    states: 'rest on both public surfaces in the 2026-07-11 capture and unchanged on 2026-09-29; hover, pressed and keyboard focus-visible measured 2026-09-29 with :hover, :active and :focus-visible matched; the fill stays transparent while a #eeeff1 ::before overlay carries hover and pressed; focus is a box-shadow ring with outline none'
    use: karrotmarket.com header outlined pill (About us)
  marketing-ghost:
    type: button
    backgroundColor: transparent
    textColor: '#1a1c20'
    rounded: 9999px
    padding: 4px 12px
    height: 36px
    typography: 14px / 500 / 20px
    states: rest on both public surfaces in the 2026-07-11 capture; no hover, pressed or focus sample exists, so none is declared
    use: karrotmarket.com header ghost pill (Sign In)
  flag-menu-button:
    type: button
    backgroundColor: transparent
    textColor: '#1a1c20'
    border: 1px solid rgba(26, 28, 32, 0.118)
    rounded: 9999px
    size: 40px x 40px
    typography: 14px / 400 / 14px
    hover: 'bg #f3f4f5'
    pressed: 'bg #f3f4f5'
    states: 'rest, hover and pressed sampled on the home surface (2026-07-11): hover and pressed both fill #f3f4f5, the value the location chip also records; the about-page capture caught this control already at #f3f4f5, so rest is taken from home; opens a two-item menu (dialog-open); focus not sampled, and the control was not re-probed on 2026-09-29'
    use: karrotmarket.com header 40px circle showing a flag emoji; opens the flag menu
  flag-menu:
    type: card
    backgroundColor: '#ffffff'
    textColor: '#1a1c20'
    rounded: 8px
    padding: 4px
    size: 219px x 80px
    typography: 14px / 400 / 20px
    shadow: rgba(26, 28, 32, 0.08) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 5px 10px 0px, rgba(0, 0, 0, 0.07) 0px 15px 25px 0px
    states: dialog-open observed on both public surfaces (2026-07-11)
    use: Popover menu opened by the flag button
  flag-menu-item:
    type: listItem
    backgroundColor: transparent
    textColor: '#1a1c20'
    rounded: 6px
    size: 211px x 36px
    typography: 14px / 400 / 20px
    states: rest observed inside the open menu (2026-07-11); no pointer-state sample
    use: Menu item (role=menuitem) inside the flag menu
  location-chip:
    type: button
    backgroundColor: transparent
    textColor: '#1a1c20'
    rounded: 9999px
    padding: 4px 8px
    height: 25px
    typography: 14px / 500 / 16.8px
    hover: 'bg #f3f4f5'
    pressed: 'bg #f3f4f5'
    states: 'rest, hover and pressed sampled (2026-07-11): hover and pressed both fill #f3f4f5, matching the flag button; keyboard focus not recorded'
    use: Location chip inside the search pill (area and radius, Manhattan · 30mi on 2026-09-29)
  search-field:
    type: input
    backgroundColor: '#ffffff'
    textColor: '#2a3038'
    rounded: 9999px
    height: 60px
    typography: 18px / 400 / 20px
    shadow: 'rgba(0, 0, 0, 0.05) 0px 5px 10px 0px, rgba(0, 0, 0, 0.07) 0px 15px 25px 0px, #1a1c20 0px 0px 0px 2px'
    hover: 'ring 0 0 0 2px #1a1c20 (unchanged)'
    pressed: 'ring 0 0 0 2px #e14d00 (mouse-down focuses the field)'
    focus: 'ring 0 0 0 2px #e14d00'
    states: rest, hover, pressed and keyboard focus-visible measured 2026-09-29 with :hover, :active and :focus-visible matched; bg, radius, height and shadow belong to the 60px wrapper that carries the ring, fg and font to the input, whose values the 2026-07-11 capture records identically; hover changes nothing; pressed is the mouse-focus ring, not a separate :active style; the input itself keeps outline none
    use: 'karrotmarket.com search pill: a combobox input inside a ring-bearing wrapper'
  listing-card:
    type: card
    backgroundColor: transparent
    textColor: '#2a3038'
    rounded: 0px
    size: 187px x 255px
    typography: 16px / 700
    hover: image scale(1.05)
    pressed: image scale(1.05)
    states: 'hover and pressed measured 2026-09-29 with :hover and :active matched: the inner image scales to 1.05 and nothing else moves or recolours; keyboard focus shows only the browser default ring (outline auto), so no focus value is declared; fg and font are the title label, not the anchor (#2a3038 14px / 400); the 2026-07-11 capture holds 60 list items of the same 187 x 255 size'
    use: karrotmarket.com listing card link in the home feed (web only)
  footer-link:
    type: button
    backgroundColor: transparent
    textColor: '#555d6d'
    height: 24px
    typography: 16px / 400
    hover: 'underline #555d6d'
    pressed: 'underline #555d6d'
    states: 'hover and pressed measured 2026-09-29 with :hover and :active matched (the Accept-only consent panel covering the link was hidden for the pointer pass): an underline appears; keyboard focus shows only the browser default ring (outline auto), so no focus value is declared; fg and font are the visible label, not the anchor (#2a3038 14px / 400)'
    use: karrotmarket.com footer text link (About Karrot)
  category-link:
    type: button
    backgroundColor: transparent
    textColor: '#1a1c20'
    height: 17px
    typography: 16px / 500
    hover: 'overlay (label span) #eeeff1 opacity 0→0.32; fg #1a1c20 unchanged'
    pressed: 'overlay (label span) #eeeff1 opacity 0→0.48; fg #1a1c20 unchanged'
    states: 'hover and pressed measured 2026-09-29 with :hover and :active matched: a #eeeff1 ::before overlay on the label span (99.4 x 48px) goes from opacity 0 to 0.32 on hover and 0.48 on pressed while the label stays #1a1c20, the About us overlay mechanism at higher opacities; the same on a second load and on the sibling Electronics & Appliances (corrected 2026-09-29: earlier text said no visible change, from a read that compared pseudo-elements on the anchor only); keyboard focus shows only the browser default ring (outline auto), so no focus value is declared; fg and font are the visible label, not the anchor (#2a3038 14px / 400)'
    use: karrotmarket.com category link in the home feed (Furniture and siblings)
  search-keyword-link:
    type: button
    backgroundColor: transparent
    textColor: '#1a1c20'
    height: 18px
    typography: 16px / 400 / 24px
    states: rest identical across the captured keyword links (2026-07-11, captures 8 to 39 checked); no pointer-state or focus sample, so none is declared
    use: Keyword text links listed under the search pill (ikea and siblings)
  action-button:
    type: button
    backgroundColor: '#ff6600'
    textColor: '#ffffff'
    rounded: 12px
    height: 52px
    padding: 14px 20px
    typography: 18px / 700 / 24px
    pressed: 'bg #e14d00'
    disabled: 'bg #f3f4f5 fg #d1d3d8'
    states: enabled, pressed, loading, disabled; loading keeps the pressed fill and shows a ring; no hover is defined
    use: 'SEED Action Button, Brand Solid at size large: the primary action of a screen, one per screen'
  action-button-neutral:
    type: button
    backgroundColor: '#2a3038'
    textColor: '#ffffff'
    rounded: 12px
    height: 52px
    padding: 14px 20px
    typography: 18px / 700 / 24px
    pressed: 'bg #555d6d'
    disabled: 'bg #f3f4f5 fg #d1d3d8'
    states: enabled, pressed, loading, disabled; loading keeps the pressed fill and shows a ring; no hover is defined
    use: 'SEED Action Button, Neutral Solid at size large: the call to action on most screens'
  action-button-weak:
    type: button
    backgroundColor: '#f3f4f5'
    textColor: '#1a1c20'
    rounded: 12px
    height: 52px
    padding: 14px 20px
    typography: 18px / 700 / 24px
    pressed: 'bg #eeeff1'
    disabled: 'bg #f3f4f5 fg #d1d3d8'
    states: enabled, pressed, loading, disabled; loading keeps the pressed fill and shows a ring; no hover is defined
    use: 'SEED Action Button, Neutral Weak at size large: every action that is not the call to action'
fonts:
  roles:
    sans: System
    ios: Apple SD Gothic Neo
    android: Noto Sans KR
    web: Pretendard Variable
    brand: Karrot Sans
  faces:
    Pretendard Variable:
      name: Pretendard
      scripts:
        - hangul
        - latin
      evidence:
        - official-product-use
        - live-surface-use
      surface: SEED on Windows; the Hangul of daangn.com and business.daangn.com
      platforms:
        - windows
        - web
      source: https://github.com/orioncactus/pretendard
      licence: OFL-1.1
      distribution: public
      note: SEED names it for Windows only; daangn.com serves it to everyone and lists it after the system faces.
    Apple SD Gothic Neo:
      scripts:
        - hangul
      evidence:
        - official-product-use
        - live-surface-use
      surface: 'the app on iOS and macOS: SEED asks for the platform''s own face there'
      platforms:
        - ios
        - macos
      source: https://seed-design.io/foundations/typography
      distribution: none-asserted
      note: Apple's system face for Hangul, with San Francisco for Latin; it comes with the device and is not shipped with an app or a page.
      substitutes:
        hangul:
          family: Pretendard Variable
          provider: other
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Width, height and darkness are almost the same. SEED itself uses it on Windows.
      alternatives:
        hangul:
          - family: Asta Sans
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: One of the two nearest faces on Google Fonts. It sets a touch narrower.
    Noto Sans KR:
      scripts:
        - hangul
      evidence:
        - official-product-use
      surface: 'the app on Android: SEED asks for the platform''s own face there'
      platforms:
        - android
      source: https://seed-design.io/foundations/typography
      licence: OFL-1.1
      distribution: public
      note: SEED's own example; the default face changes with the phone's maker, Android version and settings.
    Karrot Sans:
      scripts:
        - hangul
        - latin
      evidence:
        - official-product-use
        - live-surface-use
      surface: 'brand: wordmark, titles and text on about.daangn.com and team.daangn.com'
      platforms:
        - web
      source: https://careers.daangn.com/blog/post/%EB%8B%B9%EA%B7%BC-%EB%A6%AC%EB%B8%8C%EB%9E%9C%EB%94%A9-%ED%94%84%EB%A1%9C%EC%84%B8%EC%8A%A4-%EB%B8%8C%EB%9E%9C%EB%93%9C/
      distribution: none-asserted
      note: Made with Leedotype for the rebrand; no download or licence is offered.
      substitutes:
        latin:
          family: Noto Sans KR
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: It shares the humanist build and nearly the same darkness. The lifted strokes and the large first consonants are lost.
        hangul:
          family: Noto Sans KR
          provider: google
          label: substitute — not the brand face
          licence: OFL-1.1
          why: It shares the humanist build and nearly the same darkness. The lifted strokes and the large first consonants are lost.
      alternatives:
        latin:
          - family: Radio Canada
            provider: google
            label: substitute — not the brand face
            licence: OFL-1.1
            why: Open Latin letters with slanted ends, as in Karrot Sans. It has no Hangul, so pair it with a Korean face.
        hangul:
          - family: NanumHuman
            provider: other
            label: substitute — not the brand face
            licence: 'NAVER font licence: free, commercial use and redistribution allowed'
            why: Its strokes keep a trace of the hand, close to the warmth of Karrot Sans. It looks a little darker.
    System:
      name: the system face of each phone (iOS Apple SD Gothic Neo, Android Noto Sans KR)
      evidence:
        - official-product-use
      surface: the Karrot app
      platforms:
        - ios
        - android
      source: https://seed-design.io/foundations/typography
      distribution: none-asserted
      note: SEED puts the platform's own face first and Pretendard behind it, for Windows. Its Android example is Noto Sans KR; makers and settings change it.
---

# Design System Inspiration of Karrot (당근)

## Overview

### Visual Theme & Atmosphere

Karrot is a hyperlocal platform built around the idea that technology should make neighborhood relationships feel more human, not more anonymous. Its design keeps community content dominant through warm orange accents, calm neutrals, direct language, and light interface chrome. Two related but non-identical public surfaces express that identity: SEED, now in its third version, defines the brand colour as carrot-600 (`#ff6600`), and the public Karrot marketing site paints its call to action in the same orange. Until V3 the product used a slightly yellower carrot, `#ff6f0f`.

SEED is the canonical source for product-system colors, type roles, and component behavior. The public karrotmarket.com pages are evidence for the karrotmarket.com controls in §4 only; that host served an English-language surface in both captures (a US feed, Manhattan listings, on 2026-09-29), not the Korean daangn.com service. Both use warm neutrals, direct hierarchy, and restrained ornament so neighborhood content remains dominant.

**Key Characteristics:**
- One orange, `#ff6600`, for SEED's brand role and the marketing CTA; pressed it turns darker, `#e14d00`
- The device's own face in the app (Apple SD Gothic Neo on iOS), Pretendard on Windows and on daangn.com, Karrot Sans for the brand
- Colours named by role (`bg`, `fg`, `stroke`) over a seven-hue, ten-step palette, light and dark, all published
- Components documented as behavior/state contracts, with marketing geometry kept surface-specific

### Primary tasks

- Scan many listings from your own neighborhood in one sitting
- Switch the neighborhood whose listings you are looking at
- Work out with a nearby seller where to hand the item over
- Close a finished trade and leave the other person a manner rating
- Share local information or ask neighbors for help

### Brand Narrative

Karrot (당근, *daangn*) launched in 2015 in Pangyo, South Korea, founded by Kim Yong-hyun and Kim Jae-hyun — both former Kakao engineers who had watched the open-marketplace model (Korean e-commerce giants, nationwide shipping, anonymous counterparties) fail the one job users actually cared about: trust. Their founding bet was that secondhand transactions are not a logistics problem; they are a **neighborhood problem**. The first version of the app hard-capped transactions to a **6 km radius** (later relaxed to 10 km in KR/JP, up to 50 km in North America), on the theory that if you can walk to the meeting, you can look the other person in the eye ([Crunchbase](https://www.crunchbase.com/organization/daangn-market), [KED Global](https://www.kedglobal.com/korean-startups/newsView/ked202407040005)).

The product is built around that proximity constraint. Every listing surfaces the neighborhood name. Every match is geo-scoped. Every CTA assumes the buyer and seller will eventually stand in the same parking lot. The design language follows suit: a warm orange (`#ff6600`) that reads as a fresh carrot — not the corporate orange of enterprise dashboards, not the alarm orange of warnings — and, inside the app, the phone's own typeface, so that user content sounds like the neighborhood itself. The brand keeps a face of its own, Karrot Sans, for its name and its company pages. **Series D $162M August 2021** at **$2.7B valuation** made **Danggeun Market Inc.** Korea's **13th unicorn** (>1 trillion KRW). Earlier September 2019 raise: 40 billion KRW from **Altos Ventures + Goodwater Capital** (Silicon Valley). By early 2025 the company reports 40M+ cumulative registered users and 20M+ monthly active users across 1,400+ regions worldwide, with 227B KRW in cumulative funding ([Crunchbase — Karrot Market](https://www.crunchbase.com/organization/daangn-market), [KED Global — Korea's top flea market $180M](https://www.kedglobal.com/newsView/ked202102010008), [about.daangn.com](https://about.daangn.com)). <!-- about.daangn.com retrieved 2026-04 -->

What Karrot refuses: the anonymity of nationwide marketplaces (eBay, Coupang), the impersonal aesthetics of enterprise commerce (data-heavy dashboards, filter-rich search UIs), and the gamified engagement loops of consumer social (streaks, badges, algorithmic feeds). The brand's mission, stated on its own corporate page, is *"로컬의 모든 것을 연결해 동네의 숨은 가치를 기술로 깨우는"* — connecting everything local, awakening hidden neighborhood value through technology ([medium.com/daangn](https://medium.com/daangn)). Orange is the accent because the brand is supposed to feel like one warm thing in an otherwise neutral room.

### Principles

1. **Orange is scarce, on purpose.** `#ff6600` appears only on the primary CTA, active states, and a small set of brand moments. It never decorates, never fills a hero background, never tints a shadow. *UI implication:* at most one orange element per viewport in the primary flow; if a design has two orange CTAs competing on one screen, one must demote to neutral-weak.
2. **The device's face in the product, the brand's face around it.** SEED sets product text in each platform's own face, and in Pretendard on Windows; Karrot Sans is for the wordmark and the company's pages. The community's listings *are* the product; the UI's job is to disappear behind them. *UI implication:* never set a listing or a control in Karrot Sans. If a heading needs weight, use weight 700, not a display face.
3. **Proximity is surfaced, always.** Every listing, chat, and search result shows a neighborhood name. Distance is not a filter you have to remember to toggle — it's a default. *UI implication:* every card, row, or summary that represents user content must show the neighborhood (`동` / `neighborhood`) as visible metadata, not hidden in a detail screen.
4. **Trust comes from calm, not from badges.** No padlock icons in the main flow, no "Verified Seller" trophies, no red "FRAUD WARNING" banners on first paint. Trust is communicated through consistency, neutrality, and the user's ability to meet in person. *UI implication:* trust-and-safety copy lives in body-weight neutral text; reserve red and warning-iconography for actual errors, not ambient advisories.
5. **Everything on the 4px grid.** The Seed Design system snaps all measurements to multiples of 4px. Off-grid values accrete into visual noise. *UI implication:* any padding, gap, or component height not in `{4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64}` must be justified in a comment or corrected.
6. **One accent. One system. One rhythm.** No secondary brand hue exists. No "Karrot Blue" for utility, no "Karrot Green" for success-branded promo. Semantic colors (`fg-critical`, `fg-informative`, `fg-positive`) exist — but they are utility, not brand. *UI implication:* if a design introduces a second brand-scale color, it has drifted off-system; reject or re-scope to semantic.
7. **Dark mode is a remap, not an inversion.** Semantic tokens point to different palette entries in dark mode; brand solid, critical, and informative are intentionally re-tuned rather than auto-computed. *UI implication:* never rely on `filter: invert()` or runtime HSL math. Every component reads from semantic tokens that already account for theme.
8. **Content-dense, chrome-light.** Users scan many listings in one session — a listing card is closer to an SMS than to a Pinterest tile. *UI implication:* target 3–4 listings visible per mobile viewport; chrome (borders, shadows, decorative space) must not push that below 3.

### Personas

These are official product and stakeholder contexts, not invented demographic personas.

- **A neighbor buying or selling nearby:** needs location, distance, conversation, and handoff expectations to stay visible without marketplace-style complexity.
- **A local resident sharing information or help:** needs plain community language and enough neighborhood context to judge relevance and trust.
- **A local business connecting with nearby customers:** needs technology translated into familiar, human communication rather than enterprise marketing language.
- **A person entering a new neighborhood:** needs recognizable local cues and low-pressure participation before the product asks for deeper commitment.

## Colors

### SEED roles, current

Published at seed-design.io/foundations/color (read 2026-12-29). A colour is named by where it goes, `bg`, `fg` or `stroke`, then by its role. The same values are live as `--seed-color-*` on seed-design.io and on daangn.com.

| Front matter | SEED token | Light | Dark |
|---|---|---|---|
| `primary` | `bg.brand-solid` | `#ff6600` carrot-600 | `#ff6600` carrot-700 |
| `primary-pressed` | `bg.brand-solid-pressed` | `#e14d00` carrot-700 | `#ff9e65` carrot-800 |
| `canvas` | `bg.layer-default` | `#ffffff` gray-00 | `#16171b` gray-100 |
| `background` | `bg.layer-basement` | `#f3f4f5` gray-200 | `#000000` gray-00 |
| `surface` | `bg.neutral-muted` | `#f7f8f9` gray-100 | `#1d2025` gray-200 |
| `foreground` | `fg.neutral` | `#1a1c20` gray-1000 | `#f3f4f5` gray-1000 |
| `foreground-muted` | `fg.neutral-muted` | `#555d6d` gray-800 | `#dcdee3` gray-800 |
| `muted` | `fg.neutral-subtle` | `#868b94` gray-700 | `#b0b3ba` gray-700 |
| `on-primary` | `fg.on-brand-solid` | `#ffffff` static-white | `#ffffff` static-white |
| `hairline` | `stroke.neutral-muted` | `#00000010` static-black-alpha-300 | `#ffffff17` static-white-alpha-100 |
| `brand-tint` | `bg.brand-weak` | `#fff2ec` carrot-100 | `#31241f` carrot-100 |
| `neutral-solid` | `bg.neutral-solid` | `#2a3038` gray-900 | `#f3f4f5` gray-1000 |
| `error` | `fg.critical` | `#fa342c` red-700 | `#ff6e60` red-700 |
| `info` | `fg.informative` | `#217cf9` blue-700 | `#41a2f9` blue-700 |
| `success` | `fg.positive` | `#079171` green-700 | `#22b27f` green-700 |
| `warning` | `fg.warning` | `#9b7821` yellow-700 | `#ca901c` yellow-700 |
| `focus-ring` | `stroke.focus-ring` | `#5e98fe` blue-600 | `#1e82eb` blue-600 |

`hairline` is published as black at 6% (`#00000010`); the front matter holds what that paints on the white canvas, `#efefef`. On another ground use the token.

Pairs worth knowing, in light theme: a solid fill takes white text, except `bg.warning-solid` (`#fbdc65`), which takes near-black. SEED shows `bg.critical-weak` (`#fdf0f0`) with `fg.critical-contrast` (`#921708`), and the other roles have the same two tokens. An outlined control is drawn with `stroke.neutral-weak` (`#000f3323`); `stroke.neutral-muted` only divides, and is too faint to draw a shape. Disabled is `#f3f4f5` with `#d1d3d8`.

### Palette

Seven hues in ten steps. Each step has the same visual contrast in every hue, so two hues at one step carry equal weight. Use a role where there is one; the palette is for the cases no role covers. In dark mode the same step points to another value.

Light theme. `gray-00` is `#ffffff`.

| Step | gray | carrot | red | yellow | green | blue | purple |
|---:|---|---|---|---|---|---|---|
| 100 | `#f7f8f9` | `#fff2ec` | `#fdf0f0` | `#fff7de` | `#edfaf6` | `#eff6ff` | `#f5f3fe` |
| 200 | `#f3f4f5` | `#ffe8db` | `#fde7e7` | `#fdefb9` | `#d9f6e9` | `#e2edfc` | `#efeafe` |
| 300 | `#eeeff1` | `#ffd5c0` | `#fed4d2` | `#fbdc65` | `#b9e9d2` | `#cbdffa` | `#e1d8ff` |
| 400 | `#dcdee3` | `#ffb999` | `#feb7b3` | `#e9c647` | `#7ddcb3` | `#aacefd` | `#d0c0ff` |
| 500 | `#d1d3d8` | `#ff9364` | `#fe928d` | `#d4ab28` | `#42c593` | `#85b8fd` | `#b8a1ff` |
| 600 | `#b0b3ba` | `#ff6600` | `#fc6a66` | `#c49725` | `#10ab7d` | `#5e98fe` | `#9f84fb` |
| 700 | `#868b94` | `#e14d00` | `#fa342c` | `#9b7821` | `#079171` | `#217cf9` | `#8969ea` |
| 800 | `#555d6d` | `#b93901` | `#ca1d13` | `#755b22` | `#00745f` | `#135fcd` | `#6d50cb` |
| 900 | `#2a3038` | `#862b00` | `#921708` | `#4f3e1f` | `#075445` | `#0b4596` | `#50379b` |
| 1000 | `#1a1c20` | `#471601` | `#4a1209` | `#2c2512` | `#0a2b24` | `#032451` | `#29175d` |

Dark theme. `gray-00` is `#000000`.

| Step | gray | carrot | red | yellow | green | blue | purple |
|---:|---|---|---|---|---|---|---|
| 100 | `#16171b` | `#31241f` | `#322323` | `#302819` | `#202926` | `#202742` | `#28213b` |
| 200 | `#1d2025` | `#4b291c` | `#4f2624` | `#413218` | `#20362e` | `#1e3352` | `#3b2873` |
| 300 | `#2b2e35` | `#6b311c` | `#742826` | `#543e15` | `#20493b` | `#1a4275` | `#443081` |
| 400 | `#393d46` | `#923600` | `#a12621` | `#714e15` | `#19604c` | `#0f559e` | `#5a3bb1` |
| 500 | `#5b606a` | `#bd4201` | `#ca2319` | `#91601b` | `#117956` | `#1964d8` | `#764fd9` |
| 600 | `#868b94` | `#e65200` | `#f73526` | `#b6720d` | `#1b946d` | `#1e82eb` | `#8e6bee` |
| 700 | `#b0b3ba` | `#ff6600` | `#ff6e60` | `#ca901c` | `#22b27f` | `#41a2f9` | `#a78df0` |
| 800 | `#dcdee3` | `#ff9e65` | `#ffa299` | `#dab156` | `#35ce9a` | `#83bcf9` | `#beadf2` |
| 900 | `#e9eaec` | `#eecebc` | `#f8c5c3` | `#e5d49b` | `#93e5c0` | `#b9d7fb` | `#d9cefa` |
| 1000 | `#f3f4f5` | `#f4eeea` | `#fdf2f2` | `#f7f0cd` | `#d4f6ef` | `#e5f0fe` | `#f0edfc` |

### What moved from SEED v2

SEED rebuilt its colours in V3 for contrast. Until 2026-12-29 this file held the v2 values, which v2.seed-design.io still shows.

| | v2 | Now |
|---|---|---|
| Primary | `#ff6f0f` carrot-500 | `#ff6600` carrot-600 |
| Primary, pressed | `#ff9e66`, lighter | `#e14d00` carrot-700, darker |
| Primary, hover | `#ff9e66` | none defined |
| Text | `#212124` | `#1a1c20` |
| Background | `#f2f3f6` | `#f3f4f5` |
| Surface | `#f7f8fa` | `#f7f8f9` |
| Divider | `#eaebee` | `#00000010`, black at 6% |
| Brand tint | `#fff5f0` | `#fff2ec` |
| Error, info, success | `#fa2314`, `#009ceb`, `#1aa174` | `#fa342c`, `#217cf9`, `#079171` |

### karrotmarket.com

- **Marketing CTA** (`#ff6600`): computed on both inspected pages on 2026-07-11. It is now the same value as SEED's brand colour.
- **Focus ring** (`#e14d00`): outer ring of the keyboard focus on the header pills (`0 0 0 2px #ffffff, 0 0 0 4px #e14d00`) and the 2px ring of the search pill, measured 2026-09-29. It equals carrot-700.

## Typography

### Faces by surface and script

| Surface | Hangul | Latin and digits | Who says so |
|---|---|---|---|
| App on iOS and macOS | Apple SD Gothic Neo | San Francisco | SEED asks for the platform's own face and names Apple SD Gothic Neo |
| App on Android | the phone's own face, for example the Noto Sans KR family | the phone's own face | SEED; it changes with the maker, the Android version and the settings |
| App on Windows | Pretendard | Pretendard | SEED, because Malgun Gothic and Segoe UI stray from the design |
| daangn.com, business.daangn.com | Pretendard Variable | San Francisco on a Mac | drawn by Chromium on macOS, 2026-12-29 |
| about.daangn.com, team.daangn.com, wordmark | Karrot Sans | Karrot Sans | company article and the pages themselves |
| karrotmarket.com (English) | none | San Francisco on a Mac | drawn by Chromium on macOS, 2026-12-29 |

SEED publishes the stack as `--seed-font-family`: `-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard Variable", Pretendard, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`. The variable downloads nothing: a page that wants Pretendard on Windows has to load it.

### Scale: SEED, current

Published at seed-design.io/foundations/typography (read 2026-12-29). Each size has its own line height, and every step comes in three weights: `regular` 400, `medium` 500, `bold` 700. No tracking is set. The values are in rem (1rem = 16px); a `-static` twin of each step keeps the pixels when the reader enlarges text.

| Step | Size / line height | Step | Size / line height |
|---|---|---|---|
| t1 | 11 / 15px | t8 | 22 / 30px |
| t2 | 12 / 16px | t9 | 24 / 32px |
| t3 | 13 / 18px | t10 | 26 / 35px |
| t4 | 14 / 19px | t11 | 28 / 38px |
| t5 | 16 / 22px | t12 | 32 / 42px |
| t6 | 18 / 24px | t13 | 40 / 52px |
| t7 | 20 / 27px | t14 | 48 / 60px |

- t1 to t5 are for body and supporting text, t6 to t10 for titles, t11 to t14 for large titles from the `sm` breakpoint up.
- Named styles: `screenTitle` 26 / 35px 700, `articleBody` 16 / 24px 400, `articleNote` 14 / 22px 400. SEED asks for these before the numbered steps.
- Medium does not weigh the same everywhere: SEED warns that Android draws Hangul 500 a little heavier than iOS.

### Scale: SEED v2, the version before

v2.seed-design.io is still up and names its styles by role. H1, H2, H3, Title 1 Bold, Body L1 and Body L2 are kept in the front matter as `h1`, `h2`, `h3`, `title`, `body` and `body-small`. For new work use the current steps.

| Role | Size | Weight | Line height | Tracking |
|---|---:|---:|---:|---:|
| H1 | 48px | 700 | 135% | 0 |
| H2 | 42px | 700 | 135% | 0 |
| H3 | 34px | 700 | 135% | 0 |
| Title 1 Bold | 24px | 700 | 135% | 0 |
| Body L1 | 16px | 400 | 150% | -0.02em on web |
| Body L2 | 14px | 400 | 150% | -0.02em on web |

### Measured on the web

daangn.com sets SEED's steps: section titles 20 / 27px 700, item titles 16 / 22px 700, navigation and labels 14 / 19px 500, counts 13 / 18px 400. The company site has a larger scale of its own in Karrot Sans: 64 / 84px, 42 / 58px and 28 / 44px at 700, body 16 / 28px at 400, with -0.6px tracking below the first headline.

### The brand's own face: Karrot Sans

Karrot drew its first typeface with Leedotype (이도타입) for the rebrand from 당근마켓 to 당근, and described it on 2024-07-26. The old lettering was heavy, blunt and rounded, and the company found it dull. The new one is a humanist sans with a hand still in it: strokes that start with a slight lift, like setting out for a trade, and first consonants a little larger than usual, for openness between neighbours. It was made for wordmark, titles and body alike, so that services such as jobs and ads could carry one name style. The company pages load Regular and Bold.

| Evidence class | Karrot status |
|---|---|
| **Official product-use** | SEED: system faces on iOS, Android and macOS, Pretendard on Windows. Karrot Sans for the brand |
| **Live surface-use** | Pretendard Variable for Hangul on daangn.com; Karrot Sans on the company pages; San Francisco for Latin on a Mac |
| **Official distributed asset** | SEED's tokens and components are open source; Karrot Sans is not offered for download |
| **Declared-only** | Karrot Sans in the style sheets of daangn.com and business.daangn.com; Pretendard Variable on karrotmarket.com |
| **Unresolved** | Which face a given Android phone draws |

### Brand face, substitute, safe default

- **Brand face:** Karrot Sans, on company and brand pages. No licence or download is offered, so nobody outside Karrot can install it. The app has no brand face by design: it is set in the device's own.
- **Substitute for Karrot Sans, not the brand face:** Noto Sans KR for both scripts. It has the same humanist build and sets almost as dark (ink 0.242 against 0.249); its syllables are 1.6% wider and 3% taller, and the lifted strokes and larger first consonants are lost. For more of the hand, NanumHuman: 1.2% narrower and slightly darker. For Latin alone, Radio Canada has the same open letters with slanted ends and runs 4% narrower.
- **Substitute for the app's Apple SD Gothic Neo, not the brand face:** Pretendard Variable, which is also what SEED itself falls back on. Same width to within half a percent. From Google Fonts only, Asta Sans (1.5% narrower) and IBM Plex Sans KR (2% wider, lighter) are equally near.
- **Safe default (not the brand face):** none listed; Pretendard, SEED's own second choice, can be installed as it is.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `typography.h1.lineHeight`: `135%`
- `typography.h2.lineHeight`: `135%`
- `typography.h3.lineHeight`: `135%`
- `typography.title.lineHeight`: `135%`
- `typography.body.lineHeight`: `150%`
- `typography.body-small.lineHeight`: `150%`

## Layout

### Spacing System
- Base unit: 4px
- Observed public-web clusters: 4px, 8px, 12px, 16px, and 64px
- Treat larger marketing gaps as surface composition, not universal product tokens

### Grid & Container
- Marketing pages use responsive full-width sections and a centered content column.
- SEED keeps 16px between content and the edge of the screen (`global-gutter`).

### Whitespace Philosophy
- Keep content dominant and chrome quiet.
- Use the observed 4/8/12/16 rhythm locally; do not extrapolate undocumented marketplace grid rules from the marketing site.

### Border Radius Scale
- Small: 6px, observed on a public CTA.
- Medium: 8px, observed on a public CTA.
- Full: 9999px, dominant public-web button geometry.
- Component-specific radii from SEED must be taken from that component's current style page, not inferred from this marketing scale.

### Responsive Behavior

#### Observed and documented behavior
- Public marketing controls render as compact 36px pills in the header and larger 40–48px CTAs deeper in the page.
- SEED Action Button comes in four sizes, 32, 36, 40 and 52px high, and fills its container or hugs its label.
- SEED Tabs supports `hug` and `fill`; fill is limited to five stable top-level items, while hug is recommended for six or more or variable categories.
- Text Field labels and descriptions may wrap; the input value itself remains one line and clips horizontally.

## Elevation & Depth

The header controls on karrotmarket.com are flat at rest (`box-shadow: none`). Two measured exceptions are component-local: the search pill wrapper (two soft shadows plus a 2px ring, 2026-09-29) and the flag menu popover (an inset hairline plus two soft shadows, 2026-07-11). Keyboard focus on the header pills is also drawn with box-shadow. No universal shadow tokens are published in the canonical frontmatter until current component-style sources are captured claim by claim.

## Motion & Easing

**Durations** (named, not raw milliseconds):

| Token | Value | Use |
|---|---|---|
| `motion-instant` | 0ms | Toggle flips, checkbox state changes |
| `motion-fast` | 150ms | Hover, focus, button press overlays, inline flash success |
| `motion-standard` | 250ms | The default — card taps, tab switches, bottom-sheet reveals |
| `motion-slow` | 350ms | Emphasized transitions — full-sheet presentations, success screens |
| `motion-page` | 300ms | Native-style push/pop between routes |

Measured on the web (2026-09-29): the karrotmarket.com header pills transition `background-color, box-shadow, border-color, color, transform` over 0.2s with `cubic-bezier(0.4, 0, 0.2, 1)`.

**Easings:**

| Token | Curve | Use |
|---|---|---|
| `ease-enter` | `cubic-bezier(0.0, 0.0, 0.2, 1)` | Sheets, toasts, screen pushes appearing |
| `ease-exit` | `cubic-bezier(0.4, 0.0, 1, 1)` | Dismissals, pops, toast auto-close |
| `ease-standard` | `cubic-bezier(0.4, 0.0, 0.2, 1)` | Two-way transitions — expandable cards, tab content |

**Spring stance.** **Spring and overshoot easings are forbidden across Karrot surfaces.** The brand is a neighborhood marketplace between strangers; playful bounce undermines the calm trust the rest of the system works to establish. Money and goods change hands on this app — a button that wobbles on press reads as toy-like, and a success card that springs in reads as celebratory in a way Karrot deliberately isn't. The one licensed exception is the native-platform pull-to-refresh indicator, which inherits the OS's default spring because overriding it would feel *more* jarring than accepting it. Every other motion uses `ease-enter`, `ease-exit`, or `ease-standard`.

**Signature motions.**

1. **Listing-card tap.** Card compresses to 98% scale on press (`motion-fast / ease-standard`), releases on tap-up before navigation begins. Feedback is immediate; the route transition follows on `motion-page / ease-enter`. On the karrotmarket.com web card no press compression was observed: pressed only keeps the hover image zoom (scale 1.05, 2026-09-29).
2. **Bottom-sheet presentation.** Sheets rise from `y+40px` with `motion-standard / ease-enter` and a synchronized backdrop fade from `rgba(0,0,0,0)` to `rgba(0,0,0,0.5)` (`bg-overlay-muted`). Dismissal uses `motion-fast / ease-exit` — leaving is lighter than entering.
3. **Neighborhood switch.** When the user changes their 동 (neighborhood), the listings feed cross-fades over `motion-slow` rather than sliding — sliding would imply geographic direction, which is misleading (Korean neighborhoods aren't ordered on an axis).
4. **Reduce motion.** Under `prefers-reduced-motion: reduce`, all `motion-*` tokens collapse to `motion-instant`. No exceptions. Cross-fades replace slides. Pull-to-refresh indicator simplifies to a static spinner. The app stays fully usable; just less kinetic.

<!--
OmD v0.1 Sources — Philosophy Layer (sections 10–15)

Tier 1 — Direct verification (WebFetch, 2026-04):
- https://www.karrotmarket.com — live English microcopy: "Buy and sell for free with locals",
  "Welcome to your new neighborhood buy & sell", "It's easier in the apps",
  "Download the Karrot app", category labels, CTAs, footer taxonomy.
- https://about.daangn.com — corporate site confirms mission tagline
  "동네를 여는 문, 당근", full mission statement "로컬의 모든 것을 연결해,
  동네의 숨은 가치를 깨워요", Jan-2025 metrics (40M+ registered users,
  20M+ MAU, 1,400+ regions, 227B KRW funding).
- https://medium.com/daangn — engineering publication confirms
  "로컬의 모든 것을 연결해 동네의 숨은 가치를 기술로 깨우는" as the tech-focused
  mission variant; 4.3K followers; categories (Engineering, AI/ML, Data, Search).

Tier 2 — Press / secondary (WebSearch, 2026-04):
- https://www.crunchbase.com/organization/daangn-market — confirms 2015 founding,
  co-founders Kim Yong-hyun and Kim Jae-hyun, both ex-Kakao.
- https://www.kedglobal.com/korean-startups/newsView/ked202407040005 —
  confirms initial 6 km transaction radius, later 10 km (KR/JP) and up to
  50 km (US/CA), Canada expansion (2024).

Base DESIGN.md (sections 1–9) is the source for token-level claims including
Karrot Orange #ff6600, Seed Design system, 4px grid, semantic token architecture
and shadow levels. The typography was read again on 2026-12-29 from SEED itself.

Re-verification status:
- The 40M+ registered / 20M+ MAU / 1,400+ regions / 227B KRW figures in §11 are
  carried from about.daangn.com as of the retrieval date. Numbers may drift;
  re-verify before quoting publicly. <!-- source: about.daangn.com, 2026-04,
  not independently cross-checked against financial filings -->
- The 6 km / 10 km / 50 km radius progression is widely reported in press
  (KED Global, Crunchbase, TechCrunch 2020/2021). Current product-level radius
  may differ; verify before using as a design constraint.

Not independently verified — widely documented public facts:
- Karrot (Danggeun Market Inc.) founded 2015 in Pangyo by Kim Yong-hyun and
  Kim Jae-hyun, both formerly at Kakao Corp.
- Korean "동네" (neighborhood / dong) is a real administrative unit; the
  characterization of nationwide Korean e-commerce incumbents is general
  industry knowledge, not a sourced Karrot statement.

Personas (§13) are fictional archetypes informed by publicly described Karrot
user segments (KR urban young adult, KR secondary-city student, NA expat,
KR retiree 동네생활 user). Any resemblance to specific individuals is unintended.

Interpretive claims (editorial, not documented Karrot statements):
- "Orange is the accent because the brand is supposed to feel like one warm
  thing in an otherwise neutral room" (§11 closing) — editorial reading of the
  design, not a sourced brand statement.
- The characterization of the Karrot orange as "fresh carrot, not corporate
  orange, not alarm orange" (§11) — editorial framing based on observed usage.
- The spring-forbidden stance (§15) — derived from the overall brand posture
  (trust between strangers, calm neutrality) as expressed in base §6 Shadow
  Philosophy and §7 Do's/Don'ts; not a documented Seed Design rule.
-->

---

**Verified:** 2026-07-11 (CAP0 evidence v1 + SEED v2 source reconciliation)
**Tier 1 sources:** https://www.karrotmarket.com/ (marketing live DOM); https://www.karrotmarket.com/about/ (second public surface); https://seed-design.io/foundations/color/color-role, https://seed-design.io/foundations/color/palette and https://seed-design.io/foundations/typography (official SEED, current); https://v2.seed-design.io/foundation/color/palette/ and https://v2.seed-design.io/foundation/typography/ (SEED v2); https://github.com/daangn/seed-design/blob/fb4459e90f84e049112395964319b163f980b821/packages/stylesheet/global.css (official token source).
**Tier 2 sources:** https://getdesign.md/karrot and https://styles.refero.design/?q=Karrot were attempted; neither yielded an importable Karrot claim in this run.
**Tier 2 (Philosophy/founders):** Crunchbase (Karrot + Kim Jae-hyun + Kim Yong-hyun profiles), KED Global ($180M unicorn 2021), Korea Herald (Canada 2M), ZoomInfo (HQ Gangnam), KoreaTechDesk.
**Style ref:** `toss` (KR neighbor tone, retained).
**Conflicts unresolved:** none
**Resolved drift:** SEED moved from v2 to V3. On 2026-12-29 its colours (Primary `#ff6f0f` to `#ff6600`, text `#212124` to `#1a1c20`), its scale (t1 to t14) and its Action Button were read from seed-design.io, and Pretendard and Karrot Sans were added. Text Field, Tabs and Snackbar below still come from the v2 pages.

## Components

### Marketing Web

These controls are measured on `https://www.karrotmarket.com/`, which served an English-language surface in both captures (a US feed, Manhattan listings, on 2026-09-29). Rest values of the header pills, flag menu, location chip, search input and keyword links come from the 2026-07-11 capture. The search wrapper, the listing card and the text links, and every hover, pressed and keyboard-focus value dated 2026-09-29, come from a targeted live probe with `:hover`, `:active` and `:focus-visible` confirmed. Nothing here is measured on the Korean daangn.com service.

**Primary CTA**
- Background: `#ff6600`
- Text: `#ffffff`
- Radius: 9999px
- Padding: 4px 12px
- Height: 36px
- Font: 14px / 500, the device's own face (San Francisco on a Mac)
- Hover: a white `::before` overlay at opacity 0.08; the background stays `#ff6600`
- Pressed: the same overlay at opacity 0.12
- Focus (keyboard): box-shadow ring `0 0 0 2px #ffffff, 0 0 0 4px #e14d00`, outline none
- States: default observed on two public surfaces (2026-07-11); hover, pressed and keyboard focus measured 2026-09-29. The 2026-07-11 capture holds no state frame for this button, and its style dump records no pseudo-elements, so it could not have seen the overlay; the background colour itself never changes.
- Use: Header-level marketing action

**Outlined Pill (About us)**
- Background: transparent
- Text: `#1a1c20`
- Border: 1px solid `rgba(26, 28, 32, 0.118)`
- Radius: 9999px
- Padding: 3px 11px
- Height: 36px
- Font: 14px / 500 / 20px
- Hover / Pressed: `#eeeff1` `::before` overlay at opacity 0.24 / 0.36 (2026-09-29)
- Focus (keyboard): the same `#ffffff` + `#e14d00` ring as the primary CTA (2026-09-29)

**Ghost Pill (Sign In)**
- Background: transparent
- Text: `#1a1c20`
- Radius: 9999px
- Padding: 4px 12px
- Height: 36px
- Font: 14px / 500 / 20px
- States: rest only; no state was sampled

**Flag Menu**
- Button: 40px circle, transparent, 1px solid `rgba(26, 28, 32, 0.118)`, `#1a1c20`; hover and pressed fill `#f3f4f5`; opens the menu
- Menu: `#ffffff`, 8px radius, 4px padding, 219 × 80px, shadow `rgba(26, 28, 32, 0.08) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 5px 10px 0px, rgba(0, 0, 0, 0.07) 0px 15px 25px 0px`
- Menu item: 211 × 36px, 6px radius, `#1a1c20` 14px / 400 / 20px
- Focus was not recorded for any of the three

**Search Pill**
- Wrapper: `#ffffff`, 9999px radius, 60px tall, shadow `rgba(0, 0, 0, 0.05) 0px 5px 10px 0px, rgba(0, 0, 0, 0.07) 0px 15px 25px 0px` plus a 2px `#1a1c20` ring
- Input: `#2a3038`, 18px / 400 / 20px
- Hover: no change. Pressed (mouse-down focuses the field) and keyboard focus: the wrapper ring turns `#e14d00`, still 2px (2026-09-29). The input keeps `outline: none`, so the indicator exists only on the wrapper.
- Location chip inside the pill: transparent, `#1a1c20` 14px / 500 / 16.8px, 25px tall, padding 4px 8px, 9999px radius; hover and pressed fill `#f3f4f5`
- Keyword links under the pill: `#1a1c20` 16px / 400 / 24px text links, rest only

**Listing Card (home feed)**
- Transparent 187 × 255px link; title label `#2a3038` 16px / 700
- Hover and pressed: the image scales to 1.05; nothing recolours (2026-09-29)
- Focus: the browser default ring only, which is not a Karrot style and is not tokenized

**Text Links**
- Footer link (About Karrot): label `#555d6d` 16px / 400; hover and pressed underline; focus shows the browser default ring only
- Category link (Furniture): label `#1a1c20` 16px / 500; hover and pressed fade in a `#eeeff1` overlay on the label span (`::before`, 99.4 × 48px) from opacity 0 to 0.32 (hover) and 0.48 (pressed), the About us overlay at higher opacities, while the label colour stays; focus shows the browser default ring only (2026-09-29)
- Both anchors compute `#2a3038` 14px / 400; the visible label is the child element, and its style is the one given here

### SEED Product Components

**Action Button** (read 2026-12-29; it replaced v2's Box Button)

| Size | Height, at least | Radius | Padding | Label |
|---|---:|---:|---|---|
| xsmall | 32px | full | 6px 14px | 13 / 18px 700 |
| small | 36px | 8px | 8px 14px | 14 / 19px 700 |
| medium | 40px | 8px | 10px 16px | 14 / 19px 700 |
| large | 52px | 12px | 14px 20px | 18 / 24px 700 |

| Variant | Fill | Label | Pressed | For |
|---|---|---|---|---|
| Brand Solid | `#ff6600` | `#ffffff` | `#e14d00` | what connects two neighbours, such as chat; once on a screen |
| Neutral Solid | `#2a3038` | `#ffffff` | `#555d6d` | the call to action on most screens; once on a screen |
| Neutral Weak | `#f3f4f5` | `#1a1c20` | `#eeeff1` | everything that is not the call to action |
| Critical Solid | `#fa342c` | `#ffffff` | `#ca1d13` | what cannot be undone |
| Brand Outline | none, 1px `#000f3323` | `#ff6600` | `#00000007` | a lesser action, never beside a solid one |
| Neutral Outline | none, 1px `#000f3323` | `#1a1c20` | `#00000007` | the least of them |
| Ghost | none | `#1a1c20` | `#00000007` | text and icon only |

- Disabled: fill `#f3f4f5`, label `#d1d3d8`; the outlines and Ghost keep their empty fill. Loading keeps the pressed fill and shows a ring
- A press also shrinks the button for a moment. SEED defines no hover
- Labels say what will happen, as a verb: `시작하기`, not `다음`. Never four buttons in a row, and three are discouraged

**Text Field**
- States: outlined, underlined, focused, disabled, readonly, required, invalid
- Use: Single-line form input with label, description, error message, and optional prefix/suffix

**Tabs**
- States: selected, disabled, focus
- Use: Hug or fill category navigation with a current-selection indicator

**Snackbar**
- States: default, success, warning, action focus
- Use: Brief action feedback with at most one related action

### Published component roster (34 published, none measured here)

SEED Design publishes **34 components**, read from its own index at `https://v2.seed-design.io/component/` on
2026-09-19. Every host in this group serves a shell to a plain fetch, so the names come from the
rendered page in a browser. No value, state or geometry below is asserted by this reference.

Action Sheet, Alert Dialog, Avatar, Avatar Group, Bottom Sheet, Box Button, Box Toggle Button, Capsule Toggle Button, Text Button, Actionable Callout, Callout, Dismissable Callout, Checkbox, Chip Button, Chip Filter, Chip Radio Group, Chip Toggle Button, Extended Floating Action Button, Floating Action Button, Menu Floating Action Button, Help Bubble, Actionable Inline Alert, Dismissable Inline Alert, Inline Alert, Radio Group, Select Box, Range Slider, Slider, Snackbar, Spinner, Switch, Tabs, Multiline Text Field, Text Field

The host groups variants under a shared heading — Buttons, Callouts, Chips, FABs, Inline Alerts,
Sliders, Text Fields — and each variant above is its own documented component.

### States

| State | Treatment |
|---|---|
| **Empty (no listings nearby)** | Warm one-line explanation (`아직 우리 동네에 올라온 물건이 없어요`) + one secondary CTA in neutral-weak (`내 동네 바꾸기` / change neighborhood). Never an illustration. Never `데이터가 없습니다`. |
| **Empty (filter cleared)** | Single line of `gray-700` caption (`조건에 맞는 물건이 없어요`). No button — user resets the filter themselves. |
| **Empty (new user, first paint)** | Single welcome sentence naming the user's detected neighborhood, plus a primary CTA `둘러보기` (browse) in Karrot Orange. No onboarding carousel. |
| **Loading (first paint)** | Skeleton blocks at `gray-200` matching the final listing-card layout — 1:1 thumbnail box, two text lines, one metadata line. Shimmer at 1.2s with 8% white highlight. |
| **Loading (infinite scroll)** | Bottom-of-list spinner in Karrot Orange, 24px diameter. No overlay. Existing cards stay visible. |
| **Loading (refresh / pull-to-refresh)** | Pull-down reveals a carrot-glyph progress indicator in Karrot Orange; never a generic iOS spinner on branded surfaces. |
| **Error (inline field)** | Input border becomes `#fa342c` (red-700) 2px, helper text below in red-700 13px. One actionable sentence (`동네를 다시 선택해 주세요`). |
| **Error (toast)** | `#1a1c20` (gray-1000) background, white 14px weight 400 text, 3s auto-dismiss. Bottom of screen with 16px inset above the tab bar. One sentence. No icon. |
| **Error (network / server-blocking)** | Full-screen centered message in `gray-1000` 16px weight 600, `gray-800` 14px weight 400 subline, retry button in Karrot Orange. No illustration. |
| **Success (inline flash)** | Brief 300ms flash of `#fff2ec` (carrot-100) behind the updated element, fading back to default. For routine confirmations (favorited, saved search). |
| **Success (transaction complete)** | Dedicated confirmation screen — not a toast. `#079171` (positive green) check icon top-center, one-line past-tense sentence (`거래가 완료되었어요`), and a single primary button `매너 평가 남기기` (leave manner rating). |
| **Skeleton** | `gray-200` blocks at exact final dimensions matching the listing-card layout (1:1 thumbnail, two text lines, one metadata line). Shimmer 1.2s with 8% white highlight. Never over the neighborhood-name metadata — that slot stays blank until resolved, so the UI never implies a location that hasn't been confirmed. |
| **Disabled** | Button background drops to `gray-200`, text to `gray-500`. No color inversion. Geometry stays identical so re-enable is frame-stable. |

#### Measured interaction states — karrotmarket.com

| Control | Hover | Pressed | Keyboard focus | Evidence |
|---|---|---|---|---|
| Sell (primary pill) | `#ffffff` overlay 0.08 | overlay 0.12 | `#ffffff` 2px + `#e14d00` ring | 2026-09-29 probe |
| About us (outlined pill) | `#eeeff1` overlay 0.24 | overlay 0.36 | same ring | 2026-09-29 probe |
| Search pill | no change | wrapper ring `#e14d00` (mouse focus) | wrapper ring `#e14d00` | 2026-09-29 probe |
| Listing card | image scale 1.05 | image scale 1.05 | browser default only | 2026-09-29 probe |
| Footer link | underline | underline | browser default only | 2026-09-29 probe |
| Category link | `#eeeff1` overlay 0.32 (label span) | overlay 0.48 | browser default only | 2026-09-29 probe |
| Flag button, location chip | fill `#f3f4f5` | fill `#f3f4f5` | not recorded | 2026-07-11 capture |

## Do's and Don'ts

### Do
- Use `#ff6600` for the brand and for the one action that connects two neighbours; use Neutral Solid `#2a3038` for most other calls to action.
- Set product text in SEED's stack: the platform's own face first, Pretendard where that is Malgun Gothic.
- Follow each SEED component's documented states and accessibility behavior.
- Darken the orange when pressed, to `#e14d00`; V3 no longer lightens it.

### Don't
- Don't use the v2 orange `#ff6f0f` or its light hover `#ff9e66` in new work.
- Don't set product text in Karrot Sans, and don't call its substitute by its name.
- Don't reuse the retired 26px maximum; current SEED heading roles reach 48px.
- Don't turn the karrotmarket.com listing card into native-app cards or sheets; it is a measured web-feed component, and native-app geometry remains unmeasured.
- Don't read the browser's default focus ring on the listing card, footer link and category link as a Karrot focus style; those three controls have no authored focus style.

## Voice & Tone

Karrot speaks like a trustworthy neighbor who just moved in next door: warm, plain-spoken, low-friction, and allergic to anything that sounds like corporate marketing. The voice assumes two strangers are about to hand each other a used crib across a parking lot — it protects that trust with earnestness, removes barriers with `부담 없이` (without burden) framing, and stays in everyday Korean sentence endings (`-어요`, `-예요`) rather than the formal `-ㅂ니다`. English surfaces (Karrot in US/Canada/UK/JP) mirror this in plain, contraction-friendly English — *"Buy and sell for free with locals"*, not *"Discover premium local marketplace experiences"*.

| Context | Tone |
|---|---|
| CTAs | Short verb-first Korean (`판매하기`, `채팅하기`, `거래 완료`) / plain imperative English (`Sell`, `Chat`, `Apply`) |
| Empty states | One warm line explaining *why it's empty* + one low-pressure suggestion. Never `데이터가 없습니다`. |
| Error messages | Specific, blameless, actionable. Prefer `다시 시도해 주세요` over `오류가 발생했습니다`. |
| Success toasts | Past-tense single sentence (`거래가 완료되었어요`). Quiet, not celebratory. |
| Community guidelines | Second-person, direct, grounded in neighborhood norms. Reads like a house rule, not a ToS. |
| Trust & safety | Calm, factual, never fearmongering. The goal is to keep people transacting, not to scare them off. |
| Local / hyperlocal copy | Always name the neighborhood (`강남구 역삼동`, `Manhattan`). Proximity is the brand — surface it. |
| Onboarding | One screen, one idea, one action. No bullet lists. No feature tours. |

**Forbidden phrases.** `불편을 드려 죄송합니다`, `죄송하지만`, `데이터가 없습니다`, `오류가 발생했습니다`, `혁신적인`, English boilerplate like `Oops, something went wrong` or `We apologize for the inconvenience`. Marketing-speak bans: `amazing deals`, `best-in-class`, `revolutionary`, `world-class`. Emoji are permitted sparingly in community chat and stickers, but never in error messages, never in trust/safety copy, and never in financial/payment confirmations.

**Voice samples.**

- `Buy and sell for free with locals` — homepage hero, English. <!-- verified: https://www.karrotmarket.com, 2026-04 -->
- `Welcome to your new neighborhood buy & sell` — homepage sub-hero. <!-- verified: https://www.karrotmarket.com, 2026-04 -->
- `It's easier in the apps` / `Download the Karrot app` — app-install nudge. <!-- verified: https://www.karrotmarket.com, 2026-04 -->
- `동네를 여는 문, 당근` — brand narrative tagline (corporate site). <!-- verified: https://about.daangn.com, 2026-04 -->
- `로컬의 모든 것을 연결해, 동네의 숨은 가치를 깨워요` — mission statement. <!-- cited: about.daangn.com mission page, 2026-04 -->
- `<neighborhood>에서 <product>을(를) 찾고 있어요` — illustrative search/wanted-listing pattern (variable placeholders). <!-- illustrative: not verified as live Karrot copy -->
- `이 거래, 직접 만나서 할까요?` — illustrative in-chat nudge for face-to-face meeting (hyperlocal behavior). <!-- illustrative: not verified as live Karrot copy -->

## Agent Prompt Guide

### Quick Color Reference
- Brand and marketing CTA: `#ff6600`; pressed: `#e14d00`; tint: `#fff2ec`
- Neutral call to action: `#2a3038`
- Canvas: `#ffffff`; Background: `#f3f4f5`; Surface: `#f7f8f9`
- Text: `#1a1c20`, then `#555d6d`, then `#868b94`; Divider: `#00000010`, which is `#efefef` on white
- Error: `#fa342c`; Info: `#217cf9`; Success: `#079171`; Warning: `#9b7821`

### Example Component Prompts
- "Build a SEED Brand Solid button: `#ff6600`, white 18px/700 label, at least 52px high, 12px radius, 14px 20px padding; pressed `#e14d00`; disabled `#f3f4f5` with a `#d1d3d8` label."
- "Build a Karrot marketing header CTA with observed `#ff6600`, white text, 14px/500 in the device's own face, 36px height, and full-pill radius."
- "Create a SEED text field with outlined and underlined variants, explicit label, error message, focused, readonly, required, invalid, and disabled states."

### Iteration Guide
1. Choose the target surface first: SEED product system or Karrot marketing web.
2. Take every colour from a SEED role; use the palette only where no role fits.
3. Start from `--seed-font-family` and load Pretendard for Windows; keep Karrot Sans, or its labeled substitute, for brand pages.
4. Use only the 4/8/12/16/64 spacing observations as canonical shared values.
5. Source component behavior from the current SEED page for that component.

---

## Governance

### Known Gaps

- **Contrast, `marketing-primary`.** Text `#ffffff` on `#ff6600` measures 2.94:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `action-button`.** Text `#ffffff` on `#ff6600` measures 2.94:1, below the WCAG AA 4.5:1 minimum for normal-size text. SEED checks its pairs by APCA instead. Recorded as published, not adjusted.
- **Contrast, `marketing-secondary`.** Text `#1a1c20` on `#00000000` measures 1.23:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `marketing-ghost`.** Text `#1a1c20` on `#00000000` measures 1.23:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `flag-menu-button`.** Text `#1a1c20` on `#00000000` measures 1.23:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `flag-menu-item`.** Text `#1a1c20` on `#00000000` measures 1.23:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `location-chip`.** Text `#1a1c20` on `#00000000` measures 1.23:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `listing-card`.** Text `#2a3038` on `#00000000` measures 1.58:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `footer-link`.** Text `#555d6d` on `#00000000` measures 3.17:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `category-link`.** Text `#1a1c20` on `#00000000` measures 1.23:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
- **Contrast, `search-keyword-link`.** Text `#1a1c20` on `#00000000` measures 1.23:1, below the WCAG AA 4.5:1 minimum for normal-size text. Recorded as measured, not adjusted.
