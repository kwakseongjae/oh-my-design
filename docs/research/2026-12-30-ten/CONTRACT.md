# What a good reference contains, and the shorter way to it (30 Dec 2026, 19:55; replaces the steps and the aim in PLAN.md)

The owner: satisfaction with our collecting was very low, others do it far better, learn from shadcn.io/design and Refero.

## What the comparison showed (Linear in all three; Samsung on shadcn.io and ours; pictures in `/Users/kwakseongjae/.omd-workers/reports/2026-12-30-ten/compare/`)
- **We collect controls. They describe a page.** Our survey keeps links, buttons and fields; at most six are measured. Theirs has the colours of every surface and text, 8 to 13 type steps, the layout, and
  the parts a page is recognised by (navigation, hero, cards, chips, rows, footer), all on the brand's own ground, beside a picture of the site.
- **Every colour has a role and a place** there ("page canvas", "card, one step above it"). Ours is a strip of eight numbers.
- **They begin with how it looks**, in one line and one paragraph that ties values to the feeling. We begin with "The main color is blue".
- **Our files spend their length on the audit** (evidence boundaries, values kept in prose, governance), theirs on the design.
- **What they do badly, and we must not copy:** many of their components are a word in a box ("Global Nav", "Hero Chapter Dark"); the two disagree on Linear's canvas and accent; no value has a source or a date;
  hover is missing. Our ground stays: measured values, states, Asia, a source per value.
Never use their files or values as a source, and never put them in the repository.

## The aim, per brand
1. **Look**: one line, one paragraph, three to five points that set it apart. Marked as our reading.
2. **Colours by role**: canvas, surfaces from low to high, text from strong to weak, lines, accent, status. Ranked by painted area or text length, each with where it is used. As many as the page really has (often 12 to 20).
3. **Type steps**: every step in real use, with family, size, weight, line height, tracking and where.
4. **Layout**: container width, columns, gaps, the space between sections, at 1440 and 390.
5. **Parts with their inside**: 6 to 12 the page is recognised by. Navigation, hero, buttons, each kind of card, field, chip or tab, list row, footer. Not a name in a box: the box (size, padding, gap, corner, fill, line, shadow),
   the text steps inside it, the picture's ratio and corner, in order. A page or an agent must be able to draw the part from it.
6. **Pictures**: photo, render, illustration, icon; share of the page, crop, corner, ground. Read from the picture.
7. **States** of the main button and one field. More only if the capture gave them anyway.
The audit text leaves the file for the evidence file beside it; nothing is deleted.

## The way
| Step | Who | |
|---|---|---|
| 1 Screens | Opus, a few lines | one desktop page that carries the look, and two or three phone screens where something is done |
| 2 Sweep | script | `scripts/fill/sweep.mjs`: one visit a screen. **Every visible element**, not only controls: surfaces by painted area and depth; text by style and length, with the ground behind it; repeated siblings
and landmarks folded into kinds of parts, each with one example down to four levels and a cropped picture; container, columns, gaps; pictures by area and ratio; declared custom properties with their names; the label's own colour,
not the button's inherited one. The states of the largest filled button and the first field, chosen by the script. Pictures: viewport, whole page |
| 3 Digest | script | at most 8 KB for all screens of a brand |
| 4 Read | Neon, **one call**, with the pictures and the digest | names, roles, which parts matter, the look, the points: pointers, never values |
| 5 Judge | Opus, **one call** | against the pictures: wrong roles, missing parts, the prose in Korean and English |
| 6 Apply and check | script | copies the values, writes the file, refuses what nobody named |
| 7 Review | Astra, several brands at once | |
Look first at what exists: `/Users/kwakseongjae/projects/oh-my-design/.claude/worktrees/screens/tools/screen-archive/web-shoot.mjs` and `link-tokens.mjs` (stills with element styles), `web/scripts/text-census.mjs`, the survey's `--census`. One visit should feed
the values, the parts and the screen archive. The card, the patch and apply from the first brief stay.

## Proof, on Naver first, then Samsung (Hyundai Card third)
1. Beside each other: the site's picture, the file before, the file after, as counts and as drawings (`/Users/kwakseongjae/.omd-workers/reports/2026-12-30-ten/<id>/after.json` in a shape a page can draw: colours by role, steps, parts with their inside).
2. Draw every part from the new file alone, as plain HTML, beside its crop from the site. Where they differ, the sweep or the reading is wrong. Put the sheet in `/Users/kwakseongjae/.omd-workers/reports/2026-12-30-ten/<id>/parts.html` with a screenshot. **This is the test that counts.**
3. Real cost per brand: seconds, tokens per model, dollars nowhere.
The skill is written after the owner has seen Naver and Samsung.

## Added 30 Dec, 21:00 (owner: official documents, DESIGN.md files, repositories and articles first; app-centred companies; screens from the same visit; build static tools instead of spending tokens)

**Order for every brand. Each step is a script; a model comes only at the end.**
1. `scripts/fill/sources.mjs <id>` (branch feat/find-sources): what the company itself publishes. One web search limited to its own sites goes beside it (`<id>.search.json`; the main session runs it). Articles land in "leads": history, reasons and principles for the prose, never a value.
2. `scripts/fill/official.mjs --from <id>.json`: values from published token and component files, each with a pointer. Karrot: 578 tokens and 2,975 component values in 106 components, 40 s, no model. KRDS: its Figma token file.
3. The sweep, for what is not published, and to see whether the product really looks like its published system. Where the two differ, keep both, each under its own surface and date.
4. Apps: `scripts/fill/app-read.swift` on a screenshot taken by a phone (tools/phone-recorder gives PNG and the place of every element). On a lossless picture with known values it read 9 of 10 plates to within 1 pt; on old JPEGs of Karrot's app it read 52/12, 40, 36, 48, 20, as SEED says. Until the owner has decided, a picture confirms values and makes none. Store pictures are scaled advertising: look, do not measure, do not publish.
5. Then Neon names and points, Opus judges and writes.

**Screens from the same visit.** Every page the sweep opens is also a real screen for the archive: keep the first screen at 390 and 1440 (2x PNG) with url, date and title beside the values, outside the repository, in the shape `tools/screen-archive` reads (branch feat/screen-archive: masks, withheld.json). Publication is the owner's, with the list and the pictures in front of them.
