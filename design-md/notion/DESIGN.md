---
name: Notion
colors:
  primary: '#0075de'
  primary-hover: '#005bab'
  canvas: '#ffffff'
  ink: '#000000'
  muted: '#615d59'
  docs-layer: '#f9f9f8'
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
    use: menu, cards and running text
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
    fontSize: 20px
    fontWeight: 420
    lineHeight: 30px
    fontFamily: Die Grotesk, Hanken Grotesk, sans-serif
    use: statement beside a picture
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
rounded:
  docs-input: 5px
  control: 8px
  card: 12px
  pill: 9999px
spacing:
  xs: 4
  sm: 8
  md: 12
  lg: 16
  xl: 24
components:
  marketing-primary-action:
    type: button
    backgroundColor: '#0075de'
    textColor: '#ffffff'
    rounded: 8px
    padding: 4px 14px
    height: 36
    typography: 16px/500 NotionInter
    states: hover/pressed/focus captured on marketing; values remain selector-specific
    use: Global marketing CTA
    hover: '#005bab'
    pressed: '#005bab'
    focus: '#005bab'
  help-search:
    type: input
    textColor: '#000000'
    border: 1px solid rgba(0,0,0,0.08)
    rounded: 5px
    padding: 7px 10px 7px 30px
    height: 36
    typography: 16px/400 NotionInter
    states: dialog-open focus style captured
    use: Help language-picker search field
fonts:
  roles:
    sans: Die Grotesk
    hangul: Apple SD Gothic Neo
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
    Apple SD Gothic Neo:
      scripts:
        - hangul
      evidence:
        - live-surface-use
      surface: Hangul on notion.com/ko, on Apple devices
      platforms:
        - web
      source: https://www.notion.com/ko
      distribution: none-asserted
      note: Die Grotesk has no Hangul and the stack names no Korean face, so each device draws its own; this is Apple's.
      substitutes:
        hangul:
          family: Pretendard Variable
          provider: other
          label: substitute — not the brand face
          licence: OFL-1.1
          why: Almost the same as the Korean page on an Apple device. Pair it with Hanken Grotesk for Latin.
    NotionInter:
      name: Notion Inter
      scripts:
        - latin
      evidence:
        - live-surface-use
      surface: the Help Center and the cookie panel of notion.com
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
---

# Design System Inspiration of Notion

## Overview

### Visual Theme & Atmosphere

Notion is an all-in-one workspace for notes, docs, project work, knowledge, and AI-assisted workflows. Its public web expression makes a flexible “toolbox of software building blocks” feel legible rather than enterprise-heavy: white canvas, near-black type, modest 4–12px corners, and a restrained blue action color. The supplied July 2026 capture shows this language across Korean marketing, a public product-marketing route, and the Help-center shell. Notion’s own history frames the product as a response to fragmented work tools; its current careers page extends that idea to teams of people and AI agents. The most recognizable visual move is therefore reduction: sturdy typography and quiet borders let the page’s content, screenshots, and user-defined workspace structure carry the personality. [About Notion](https://www.notion.com/about) · [Careers](https://www.notion.com/careers)

The capture is deliberately narrower than an authenticated workspace or a complete internal system. Marketing and public-product promotion shared the blue CTA and the NotionInter family in July 2026. By 2026-12-29 the marketing pages were set in Die Grotesk; only the type was read again on that day. The Help route adds its own documentation controls and muted `#f9f9f8` hover layer; it is documented as Help chrome rather than promoted as a universal workspace pattern.

**Key characteristics:**
- White canvas with `rgba(0,0,0,0.95)` / `#000000` reading color
- `#0075de` public CTA, with darker selector-specific interaction states
- Die Grotesk on the marketing pages since the second half of 2026, Notion Inter in the Help Center
- 4–8px controls, 12px marketing cards, and a pill-shaped language menu trigger
- Public components are flat or whisper-bordered; the observed circular action is the only captured soft-shadow control

### Primary tasks

- Start using Notion free from the public marketing site
- Organize personal work in configurable pages and blocks
- Coordinate docs and projects so a team can find them
- Shape a workspace around a team's process instead of a fixed workflow
- Work alongside AI agents while keeping ownership of the work

### Brand Narrative

Notion’s own About page locates the company in a critique of fragmented office tools: people stitch together email, chat, documents, and storage rather than shaping software around the work at hand. Its stated response is an all-in-one workspace composed from building blocks that can be adapted to a task list, roadmap, or design repository. The page explicitly connects this goal to computing pioneers who imagined computers amplifying imagination and augmenting intellect. [About](https://www.notion.com/about)

That founding frame now includes AI. In Ivan Zhao’s official account of Notion AI, the company describes its mission as making software toolmaking ubiquitous and positions AI as a way for people to mold computers to their needs. Current careers copy describes Notion as helping teams of people and AI agents think and work together. These are current first-party framing statements, not evidence for a particular authenticated product UI. [Notion AI story](https://www.notion.com/blog/behind-the-scenes-notion-ai) · [Careers](https://www.notion.com/careers)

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

### Observed public marketing and product palette
- **Primary action** (`#0075de`): observed on the global navigation CTA and hero CTA across the marketing and public product-marketing routes.
- **Primary interaction states** (`#005bab`, `#0073d9`, `#0071d6`): hover, pressed, and focus backgrounds on the captured CTA selectors; these are state evidence, not a general color ramp.
- **Canvas** (`#ffffff`): repeated white page, card, and menu-button surface.
- **Ink** (`#000000` / `rgba(0,0,0,0.95)`): observed primary text treatment.
- **Muted text** (`#615d59` and route-local `rgba(0,0,0,0.54)`): secondary copy/control treatment; neither is a substitute for primary ink.
- **Whisper border** (`rgba(0,0,0,0.1)`): observed on the white language-picker trigger and compact card.

### Documentation-chrome boundary
- **Help hover layer** (`#f9f9f8`): observed only on the Help toggle’s hover state.
- **Help focus treatment** (`rgba(35,131,226,0.57)` inset plus `rgba(35,131,226,0.35)` outer ring): observed only on the language-picker search input after its dialog opened.

## Typography

### Faces by surface and script

| Surface | Latin and digits | Hangul | Who says so |
|---|---|---|---|
| notion.com, marketing pages | Die Grotesk | the device's own: Apple SD Gothic Neo on Apple devices | drawn by Chromium on macOS, 2026-12-29 |
| Help Center | Notion Inter | not read in Korean | drawn 2026-12-29 |
| The app | not established | not established | behind a sign-in; the picture of it on the home page is set in the device's system face |

**The website changed its face.** On 2026-07-13 every page was set in Notion Inter (`NotionInter`). By 2026-12-29 the marketing pages had moved to Die Grotesk, with lighter headlines and no tightened tracking, while the Help Center kept Notion Inter. Notion announced nothing about it that was found here; the name is the one its own style sheet gives.

Die Grotesk is by Klim Type Foundry, a variable font of 2025 shaped, as Klim puts it, "in the long shadow of Helvetica" ([Klim](https://klim.co.nz/fonts/die-grotesk/)). It has no Hangul, and the stack names no Korean face, so a Korean page looks different on each device.

### Measured steps

| Role | Face | Size | Line height | Weight | Tracking | Use | Read |
|---|---|---:|---:|---:|---:|---|---|
| `hero` | Die Grotesk | 80px | 80px | 500 | normal | first headline of a marketing page | 2026-12-29 |
| `heading` | Die Grotesk | 54px | 56px | 500 | normal | title of a part of a marketing page | 2026-12-29 |
| `help-title` | Notion Inter | 54px | 56px | 700 | -1.875px | Help Center, page title | 2026-12-29 |
| `help-heading` | Notion Inter | 32px | 40px | 700 | -0.75px | Help Center, section | 2026-12-29 |
| `lead` | Die Grotesk | 20px | 30px | 420 | normal | statement beside a picture | 2026-12-29 |
| `help-group` | Notion Inter | 20px | 28px | 700 | -0.125px | Help Center, group of topics | 2026-12-29 |
| `body` | Die Grotesk | 16px | 24px | 400 | normal | menu, cards and running text | 2026-12-29 |
| `action` | Die Grotesk | 16px | 24px | 500 | normal | button on a marketing page | 2026-12-29 |
| `help-text` | Notion Inter | 16px | 24px | 400 | normal | Help Center, text | 2026-12-29 |
| `help-link` | Notion Inter | 15px | 20px | 400 | normal | Help Center, list of articles | 2026-12-29 |
| `label` | Die Grotesk | 14px | 20px | 420 | normal | menu trigger and small controls | 2026-12-29 |
| `footnote` | Die Grotesk | 12px | 16px | 420 | normal | heads of the footer | 2026-12-29 |

Headlines on the marketing pages are Medium (500), small text is 420, a step between Regular and Medium that only a variable font has.

| Evidence class | Notion status |
|---|---|
| **Official product-use** | not stated; Notion's pages about itself name no typeface |
| **Live surface-use** | Die Grotesk on the marketing pages, Notion Inter in the Help Center, one quotation in Lyon Text and one in Termoli |
| **Official distributed asset** | none. Die Grotesk is sold by Klim; the Notion Inter files on notion.com come with no licence |
| **Declared-only** | Noto Sans Arabic, Noto Sans Hebrew, NotionHand, Permanent Marker |
| **Unresolved** | the app, and Hangul in the Help Center |

### Brand face, substitute, safe default

- **Brand faces:** Die Grotesk, which must be bought from Klim, and Notion Inter, which cannot be had.
- **Substitute for Die Grotesk, not the brand face:** Hanken Grotesk: the same plain build of the Helvetica family, 4.5% wider and 12% lighter. Heebo is as dark, 3.4% wider, with taller small letters.
- **Substitute for Notion Inter, not the brand face:** Inter, the next name in Notion's own stack: 0.6% narrower and 4% darker.
- **For Hangul:** Pretendard Variable, which matches Apple SD Gothic Neo to within 1%.
- **Safe default (not the brand face):** none listed.

## Layout

The supplied desktop capture exposes an 4, 8, 12, 16, and 24px rhythm across public marketing and Help controls. Marketing content combines wide bento cards with 12px corners and generous page-level whitespace; Help uses narrower, denser controls. No second viewport or authenticated workspace was inspected, so responsive grid columns, exact page gutters, and native-app layout are intentionally absent.

### Responsive Behavior

No viewport comparison was captured. The public controls in §4 were measured in the supplied capture only, so Notion-specific breakpoint values, mobile navigation transformation, and touch-target rules remain unverified. Implement responsive accessibility normally, but do not present it as a Notion measurement without a dedicated capture.

## Elevation & Depth

The observed public surfaces are chiefly flat. The compact card uses a `1px rgba(0,0,0,0.1)` boundary with no shadow. One circular carousel control carries a four-layer low-opacity shadow; its measured stack is retained in §4. The Help dialog’s representative container is transparent and its elevation is therefore not asserted. No generic modal, popover, or toast elevation system is inferred from this packet.

### Values kept in prose

Measured values the DESIGN.md token grammar cannot carry, kept verbatim:

- `shadow.floating-action`: `rgba(0,0,0,0.01) 0px 0.175px 1.041px, rgba(0,0,0,0.02) 0px 0.8px 2.925px, rgba(0,0,0,0.027) 0px 2.025px 7.847px, rgba(0,0,0,0.04) 0px 4px 18px`

## Motion & Easing

The supplied evidence records state snapshots but no duration, easing, transition-property, or animation timing values. Motion tokens are therefore unresolved. Do not manufacture a Notion motion scale from the visual state changes above.

## Components

The values below were read on 2026-07-13, when the marketing pages were still set in NotionInter. Their button text is now Die Grotesk at the same 16px / 24px and weight 500; colors, corners and paddings were not read again.

### Public marketing actions

**Global CTA — default**
- Background: `#0075de`
- Text: `#ffffff`
- Border: 1px solid transparent
- Radius: 8px
- Padding: 4px 14px
- Height: 36px
- Font: 16px / 500 / NotionInter
- Use: `home::[data-omd-capture="9"]`, class `button_buttonVariantPrimary__mUFQZ globalNavigation_tryFreeCta__mNYk6`; also observed on the other two captured routes.
- Hover: `#005bab` at `home::[data-omd-capture="9"]::state-hover`.
- Pressed: state captured for this selector; only the raw state observation is retained in `.verification.md`.
- Focus: state captured for this selector; only the raw state observation is retained in `.verification.md`.

**Hero CTA — default**
- Background: `#0075de`
- Text: `#ffffff`
- Border: 1px solid transparent
- Radius: 8px
- Padding: 6px 15px
- Height: 38px
- Font: 16px / 500 / NotionInter
- Use: `home::[data-omd-capture="11"]`, class `HeroCTA_cta__hOE_c button_primary__k0`; public marketing and product-marketing only.
- Pressed: `#0073d9` at `home::[data-omd-capture="11"]::state-pressed`.
- Focus: `#0071d6` at `home::[data-omd-capture="11"]::state-focus`.

**Hero secondary action — observed focus state**
- Background: `#e6f3fe`
- Text: `#005bab`
- Border: 1px solid transparent
- Radius: 8px
- Padding: 6px 15px
- Height: 38px
- Font: 16px / 500 / NotionInter
- Use: `home::[data-omd-capture="12"]`, class `HeroCTA_cta__hOE_c button_secondary__`; a focus observation, not a universal secondary-button default.
- Focus: `#e7f3fe` background at the same selector’s focus capture.

### Marketing content structures

**Compact card — default**
- Background: `#ffffff`
- Text: `rgba(0,0,0,0.898)`
- Border: 1px solid `rgba(0,0,0,0.1)`
- Radius: 12px
- Padding: 24px
- Font: 16px / 400 / NotionInter
- Use: `home::div`, class `cardCompact_cardCompact__W2i4I`; observed on marketing and public product-marketing routes.

**Bento feature tab — selected and unselected**
- Background: transparent
- Radius: 8px
- Padding: 12px 16px
- Font: 16px / 400 / NotionInter
- Use: `home::[data-omd-capture="27"]` / `home::[data-omd-capture="28"]`, role `tab`; three tab interactions recorded on marketing and public product-marketing routes.
- Selected: `rgba(0,0,0,0.95)` text at `home::[data-omd-interaction-capture="tab-1-0"]`.
- Unselected: `rgba(0,0,0,0.54)` text at `home::[data-omd-capture="28"]`.

**Circular carousel action — default**
- Background: `#ffffff`
- Text: `rgba(0,0,0,0.95)`
- Radius: 9999px
- Height: 40px
- Font: 20px / 400 / NotionInter
- Shadow: `rgba(0,0,0,0.01) 0px 0.175px 1.041px, rgba(0,0,0,0.02) 0px 0.8px 2.925px, rgba(0,0,0,0.027) 0px 2.025px 7.847px, rgba(0,0,0,0.04) 0px 4px 18px`
- Use: `home::[data-omd-capture="31"]`, a marketing carousel arrow; do not generalize this elevation to cards or dialogs.

### Help documentation chrome

**Language picker trigger — dialog opener**
- Background: `#ffffff`
- Text: `rgba(0,0,0,0.95)`
- Border: 1px solid `rgba(0,0,0,0.1)`
- Radius: 9999px
- Padding: 8px 16px
- Height: 38px
- Font: 14px / 500 / NotionInter
- Use: `home::[data-omd-capture="60"]` and equivalent product/Help selectors; the collector opened a dialog on all three routes.
- Dialog-open: language-list targets were captured; no dialog container elevation is asserted because its representative style was transparent.

**Language-picker search — focused dialog field**
- Text: `rgba(0,0,0,0.95)`
- Border: 1px solid `rgba(0,0,0,0.08)`
- Radius: 5px
- Padding: 7px 10px 7px 30px
- Height: 36px
- Font: 16px / 400 / NotionInter
- Use: `home::[data-omd-interaction-capture="dialog-0-1"]`, class `input_input__PoidJ languagePicker_searchInput__Jrbry`.
- Focus: inset `rgba(35,131,226,0.57) 0px 0px 0px 1px` plus outer `rgba(35,131,226,0.35) 0px 0px 0px 2px` shadow.

**Help toggle — default and hover**
- Text: `rgba(0,0,0,0.54)`
- Padding: 6px 8px
- Height: 32px
- Font: 16px / 400 / NotionInter
- Use: `surface-3::[data-omd-capture="11"]`, class `toggleList_toggleButtonWrapper__79NEe`; Help documentation chrome only.
- Hover: `#f9f9f8` background and 4px radius at `surface-3::[data-omd-capture="11"]::state-hover`.
- Pressed: captured for the selector; no raw pressed value is promoted as a system token.

---
**Verified:** 2026-07-13
**Tier 1 sources:** [Korean marketing](https://www.notion.com/ko), [public product marketing](https://www.notion.com/ko/product), [Korean Help](https://www.notion.com/ko/help); supplied deterministic evidence artifact only.
**Tier 2 sources:** [getdesign Notion directory](https://getdesign.md/notion); Refero query attempted at `https://styles.refero.design/?q=Notion`, but the built-in web fetch returned an internal error and is not treated as an absence claim.
**Resolution note:** The prior `#455dd3` primary-CTA claim and unobserved generic controls were removed. Fresh three-route evidence measures `#0075de` on public CTAs and records selector-specific states separately.
**Conflicts unresolved:** none

### States

Only the following states are evidenced in this packet. Empty, loading, error, success, skeleton, and disabled patterns were not captured and are deliberately not specified.

| State | Observed surface | Evidence boundary |
|---|---|---|
| CTA hover | Marketing | `#005bab` on global CTA selector only. |
| CTA pressed | Marketing | `#0073d9` on hero CTA selector only. |
| CTA focus | Marketing | `#0071d6` on hero CTA selector only. |
| Secondary CTA focus | Marketing | `#e7f3fe` / `#005bab` pair only. |
| Tab selected | Marketing/product marketing | Selected and unselected tab targets recorded by three interactions. |
| Language dialog open | Marketing/product marketing/Help | Trigger opens dialog; no container elevation asserted. |
| Help input focus | Help chrome | Blue double-ring on language-picker search only. |
| Help toggle hover | Help chrome | `#f9f9f8`, 4px radius. |

## Do's and Don'ts

### Do
- Use `#0075de` only where the captured public CTA pattern is appropriate, and preserve the observed 8px action corners.
- Set marketing headlines in Die Grotesk where it is licensed, or in Hanken Grotesk named as its substitute; use Inter for a Help Center look.
- Separate white marketing cards from Help-specific controls and focus treatment.
- Preserve tab, dialog, hover, pressed, and focus provenance rather than converting observed states into a generic component library.

### Don't
- Do not restore the earlier `#455dd3` primary CTA or treat `#005bab` as its universal default.
- Do not use Noto Sans Arabic, NotionHand or Permanent Marker as visible web typography; they are only declared.
- Do not claim an authenticated Notion workspace, native-app controls, dashboard states, or a complete design-system API from these public routes.
- Do not invent error, disabled, toast, menu, modal, or responsive variants beyond the raw observations described here.

## Voice & Tone

Notion’s official voice pairs direct utility with an expansive “tools for thought” frame. Public CTA copy is concise and action-led (“Get Notion free”); the About page explains the product through the history of work tools and early computing; the current careers page speaks about teams of humans and AI agents with craft, judgment, and customer focus. [About](https://www.notion.com/about) · [Careers](https://www.notion.com/careers)

| Do | Don't |
|---|---|
| Name the job or next action plainly. | Promise undefined transformation or use hype as a substitute for an outcome. |
| Explain a complex capability through a concrete workflow. | Treat AI as a separate, magical product layer. |
| Be direct and kind when giving guidance. | Use synthetic congratulations, blame, or invented brand aphorisms. |

Official voice examples: “Get Notion free” (public CTA); “Solve your problems your way” (About); “Customer in every room” and “Why not today” (Careers values). These examples are source-bound, not a license to reproduce product copy wholesale.

## Agent Prompt Guide

### Quick reference
- Public CTA: `#0075de` / white, 8px radius, 16px / 500 / 24px in Die Grotesk (NotionInter until July 2026); use 36px global-nav or 38px hero geometry only in the captured marketing contexts.
- Public card: white, 1px `rgba(0,0,0,0.1)` border, 12px radius, 24px padding, no shadow.
- Help search: transparent field, 5px radius, 7px 10px 7px 30px padding; its blue double-ring is a focused language-picker observation only.

### Implementation boundary
Use the public marketing, public product-marketing, and Help patterns as three related but separate surfaces. Do not call a substitute Die Grotesk or Notion Inter and do not fill missing authenticated-workspace components with generic substitutes.
