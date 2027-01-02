---
name: omd-fill-reference
description: "Fill or correct a catalog reference from what the company publishes and from its own pages: the look, colours by role, type steps, layout, six to twelve parts with their inside, icons and pictures by name. Writes are open and go through the DESIGN.md v3 writer. A model points at measured things and never types a value."
argument-hint: "<id>"
metadata:
  internal: true
---

# omd:fill-reference — describe a whole page, not its controls

**Catalog writes are open** in DESIGN.md v3. Tokens live in the frontmatter of `DESIGN.md`, their evidence in `reference.json`, the raw record in `.verification.md`.
**The test that counts: every part drawn from the new file alone, beside its cut from the site.** If someone cannot draw the part from the text, the text is not done.

## When
- A reference is there and its page is thin, or a value may have changed. This skill.
- **New company**: `omd:add-reference`, CREATE, for the story, the faces and the licence. Then here.
- Web-centred companies. An app is not read until the owner has decided about it: `app-read.swift` confirms a value and makes none.
- Not for logo files, stand-ins for a face or the screens archive: each has its own tool.

## First: may it be read?
Every tool here asks `robots.txt` before each request, and again for each address it is led to (`web/scripts/lib/open-browser.mjs`). A page that is shut to every robot, or to any of Claude's names, is left, and so is one whose robots.txt cannot be read.
Look at the **host**, not the company: a portal can be open while its search and its sign-in are shut. Not again, not under another name, not through a person's browser. Say in the file what was not read.
A page that fails ends the run with 1 and may be read again. One that refuses ends it with 3 and stands in `~/.omd-workers/fill/refused.jsonl` from then on, by its address and the one that led there, for every folder: no tool here asks it again, and what was read there before is not used. An address nobody has asked yet may lead to it; that one is known from then on too. A file that was not given (403) stands there by itself, without its host. A line of that file that cannot be read stops everything. A line stays until a person has decided and takes it out. Never do that yourself; leave the page out of the plan.
This holds while you are still **choosing** a company. Whoever is passed over because its page refused, or cut off a browser that says what it is, gets a line there as well, by hand where no tool wrote one: `{"at":["www.a.example"],"why":"what was seen, and where","day":"2026-12-29"}`. A server error (500) is no refusal.

## The steps
Work in a folder outside the repository: `H=~/.omd-workers/fill/<date>/<id>`.

| Step | Who | What |
|---|---|---|
| 1 what the company publishes | `sources.mjs <id> --out $H`, then `official.mjs --from $H/<id>.json --out $H/official.json` | token and component files, each value with a pointer. Articles are leads for prose, never a value |
| 2 which screens | **you** | `plan.sweep.json`, below |
| 3 one visit a page | `sweep.mjs $H/plan.sweep.json` | every visible thing with its values, cuts of the parts, states of the main button and first field; the first screen for the archive in `$H/screens`. Some screens alone: `--only home,cart`. A page that says ZOOMED there measures its letters otherwise than its boxes: take nothing from inside the zoom |
| 4 one look | `look.mjs $H` | `read/`: `look.md` (8 KB at most), pictures of the screens, the parts and the marks |
| 5 one reading | Neon, `wm.py pick ref-refine`, in a folder with `read/` and `docs/workers/FILL_READ_BRIEF.md` | `read.json`: names, roles, what each icon and picture is. Pointers only |
| 6 judge | **you**, beside the pictures | `reading.json` |
| 7 draw | `file.mjs $H` | `DESIGN.after.md`, `after.json`, `parts.html` and `parts.png`. Nothing in the repository changes |
| 8 write | `file.mjs $H --write` | the reference, its mirror, and the Korean of its page (`web/src/data/brand-parts/<id>.json`). A second run changes nothing |
| 9 review | Astra, several brands at once | |

A page is read beside what is there, and takes its place only when it is whole. One that fails leaves what was read before, with `tried.json` beside it. One sweep at a time works in a folder; a second one says so and opens nothing.
Swept again? `carry.mjs $H` finds every pointer again by what it stood for, and marks as `lost` what is gone or could be either of two; nothing is written until you have pointed again.
The look, the reading and the sweeps belong together: another address, width or kind of page under an old name is refused, and so is a sweep that does not say its kind (all from before 31 December 2026): sweep those again.
A second reading touches the fields it gives and their evidence. A field it does not give stays, and `file.mjs` names it; what a page was measured not to have any more goes.

```json
{ "id": "…", "locale": "ko-KR", "surfaces": [
  { "id": "home", "url": "https://…", "viewport": "desktop", "why": "the page that carries the look" },
  { "id": "company", "url": "https://…", "viewport": "phone", "kind": "corporate", "why": "…" },
  { "id": "seed-chip", "url": "https://…", "viewport": "phone", "kind": "design-system", "parts": ["seed-chip__root"], "why": "the system's own example" } ] }
```
- One desktop page that carries the look, and two or three phone pages where something is done.
- `kind`: `product` when left out. What is read on one kind of page is not told of another; the title of a part says which it is from.
- A company that documents its system draws its components live: name them in `parts` by the class it gives them. The page around them is not read as design. They come first in `look.md`.
- One that opens on a press, a dialog, a sheet, a toast: `"press": "BottomSheet 열기"`, the words on its button. Only on a page of kind `design-system`, and the record says what was pressed.
- The states of the largest filled button are read by themselves. `"controls": ["계정이 이미 있습니다"]` names others by their words, a white one beside it or the one of a dark page; in the reading, `"words"` in an entry of `states` says that it is that one.

## The reading
`c3`, `t2`, `p7` are numbers in `look.md`; `home/4` is any part, `home:#2196f3` any colour and `home:16.8/800/23` any step read there; `rootage:…#…`, `npm:…@version/file#--name` and `gh:…@commit/file#path` point into what the company publishes (`dark ` in front for the dark theme).
- **look**: a line, a paragraph, three to five points, in English and Korean, marked in the file as our reading. **scope**: what was read and what was not, when a reader could think otherwise.
- **colors** by role, each with where it is; **type** steps, each with what it is for; **rounded**; **scales**, a row of values published together; **controls**, a component whose fields are all published. A state is given by name, `"pressed": { "bg": "rootage:…" }` (`bg`, `fg`, `border`, `shadow`, `opacity`), padding as a list of two to four pointers.
- **faces**: what the letters of the brand are set in, `{ "sans": "t3" }` (`sans`, `serif`, `display`, `heading`, `body`, `ui`): a step where it was seen. The script takes the face that the browser says all letters of this look are set in, when the page had loaded it under one name of the stack; where some of them are in another face, or in one of this machine, there is none to name. A sweep from before 3 January 2027 does not say it, and then no face is named: the page is swept again, or asked for its faces alone: `worn.mjs $H --only home`, one visit and no other value, then `worn.mjs $H --settle --write` holds the names in the file against the answers and says in the record which stay and which go. A page whose rule asks this machine for the face before its own file (`local("Pretendard")`) gets the one that is installed here, and sweeping it again changes nothing: then no face is named. The `font` of a button follows the same rule. Brand pages and the brief name it; leave it out when the file has it. A name a framework makes up (`__pretendard_64e6b3`) is written nowhere: such a step stands with the face after it that its letters are in, or without one.
- **parts**: six to twelve a person would know the company by, never one that is cut in half, twice there, or an advertisement. `words` names the open places, `say` keeps words of the interface, `open` opens words that are content. `people`: words that name someone, for the sheet to cover. `"within": "live/7"` takes the part as it stands in a larger one of the same page: what lies over it from outside its own element, an arrow at the end of a row, is read there only. `"type": "button"` also writes the part among the tokens, with the states that were read on this very one; when the file has that control from an earlier reading and it is another now, take its name and say `"replaces": true`: the new values take its place whole, no field of an earlier reading stays beside them wherever it was read, and what went stands in the record with its day and place. A sweep notes which control the states were read on, and only a part that is this control gets them. One whose `sweep.json` has no `nodes` beside the states does not say it (all read up to 1 January 2027): when controls with the same words and size look unlike there, none gets them, and the page is swept again. In the text about states, `states` says which one was read: `"button": [{ "at": "pricing-phone", "is": "the black button of a plan" }]`.
- **opening**: the name of the part that opens the home page, the first page of the plan, under its top bar. The brief (`/<id>/brief.md`, `get_design_brief`) gives its `use` before any value, so that `use` has to describe the whole first screen to someone who has not seen it. Leave it out when only a piece of the opening was read, or a menu bar: no line is better than a wrong one.
- **marks**: what each icon and picture is. The script holds an icon's name against Lucide's drawing and finds its weight and colour; a logo is always the genuine file, and only where its proportions are those that were measured. `{ "same": 10 }` is for a frame the page paints in two layers: it is written once, and the record says so.
- **moves**: text that tells how something was measured goes over to `.verification.md`, word for word. When it says that a passage was reasoned and not read, that passage goes with it. Nothing is deleted. A sentence of the front matter is named by its place, with new words and the page that bears them out: `{ "at": "components.header-subscribe-pill.use", "on": "home", "put": "…" }` (`use` and `states` of a component, `use` of a step; never a value). A value that turns out to be measured on something else goes by **drops**: `{ "at": "components.product-list-control.height", "why": "…" }`; the record keeps it with its place and the reason.
- **renames**: a name of the file that belongs to another value now, `canvas` when the pages stand on another colour: `{ "from": "canvas", "to": "parchment", "why": "…" }`, and a colour of this reading called `canvas`. The old value stays under its new name with the day and the place it was read.
- **titles**: a title that stands in the file already, and not from here, is refused. Give the part another, or `moves` the old section first. The record keeps a list of the sections written here; only those are replaced or taken out by a later run.
- A name the file has stays, also when its line height has no unit there: `1.5` at 16px is 24px. The step gains the tracking and the stack it did not have; give its sentence new words by `moves` when it now says more. A step that only looks the same (another face, say) stands apart with `"beside": "why"`, and so does a colour whose name in the file says another thing (the black of `login-symbol`): both names stay, each with its own evidence. A system that names its own steps (`t4Bold`) keeps its names.

The compiler refuses a pointer that leads nowhere, a name for a value that has one, a size that stands there in two faces, a word of the day, a mark without a maker, a list that does not read back to the letter, a reading of another sweep, values of one field from two files, a colour typed into a sentence, a title or a name, the ground of a product shot that was not read, and any change nobody named. It also refuses a component that cannot be written so that the page comes out again: a place or a gradient that no exact number gives, something faded in something that is faded itself, a faded box with more than one paint under words that are not (`look.md` says `CANNOT BE WRITTEN`). Take another one. What a list has no word for, the opacity of a picture or a veil over it, is told and goes to the record.
In the evidence every published value cites its own file and all its pointers. What a thing is and what it is for (`type`, `use`) are marked `editorial`: they are our words. A stack of faces is the one that was read; one that is in the file is kept only when the company's own faces are the same in the same order.

## What is left to judgement
- Everything has a Korean, without backticks. In Korean a part of a screen is 컴포넌트, never 부품 (the owner's word). The Korean of a word for a value is a value that reads as a real one (`36.5°C`, `$25`), never the one that stood there.
- The page draws the lists with the same code as the sheet (`web/src/lib/parts`), in pictures of our own chosen by the words of the list (`web/src/data/stock.json`). `file.mjs` says what has nothing to show: a picture that is missing is made, not replaced by a poor one. One made on white is cut out with `web/scripts/cut-stock.mjs` and marked `plain`. A photograph under light letters is darkened; one that is dark enough for them as it is, a deep blue sky, is marked `dark` and stays as it is.
- A text of two or more lines gets a sample: `"samples": { "part text": { "ko": "…", "en": "…" } }` in the part, by the place's word; a list of them when the place comes again. Our own words for that kind of thing, matching the picture beside them: nothing the page says, no name of theirs, no price, promise or number, and nothing that reads as a benefit of theirs or as how their service works. Only where the place itself holds a value (`"ko": "10GB"`) may its samples be values, several in turn, so that what belongs together stands in one row; none of those the page has. `file.mjs` says which place has none, and which sample leaves lines empty or is cut short.
- Where no picture of ours shows the thing itself, the place stays a plain tile in the ground that was read, and `file.mjs` names it. Do not name another subject to get a picture; a new one is made (`web/src/data/stock.json`).
- Words set down the side of a picture are left out of the list, for the reading does not hold which way they are turned. Say in the part's sentence that they stand there.
- Where the page has a sign or a picture of its own, a mark may also say what we draw there: `"ours": { "icon": "cake-slice" }` (the nearest of Lucide, a list for repeats), `{ "picture": "studio" }` (one of our pictures), `{ "word": { "ko": "무료", "en": "Free" }, "tag": true }` (a word as text, with `ink` a colour of the reading, and `"room": 0.6` where the page leaves room around drawn letters) or `{ "skip": true }`. The DESIGN.md does not change by it, and it is never called the company's.
- A text with words of another weight or colour says where they stand: `first words …`, `last words …`, or `some words …` when they are in the middle, and then the drawing leaves them out. One word of the sample stands for them, so its Korean needs two words or more (`1,250,000원 7%`). A place that has its name from its form (`price`, `number`) is renamed in `words` by that name: `"price": { "en": "price and discount", "ko": "…" }`; when the part has more of them, by `"price 1"`, `"price 2"` in reading order. `file.mjs` lists what is not shown.
- Look at `parts.png` before `--write`. A part that draws badly is a wrong sweep or a wrong choice, not a detail: take another example, or leave it out.
- Say what was seen, and on which page. `file.mjs` also names every sentence of the file that says how an empty screen, an error, a success or a toast speaks when nobody saw one and no page is cited: move it by `moves`, or cite the page. "Never", "only" and "every" are usually wrong; `file.mjs` lists such sentences, and those with a size in them, to be held against the pictures and the states once more. A control seen at rest may look otherwise in use: read its states before you say what colour it is.
- "3 × box" holds for all three: one size within 1px, as many lines, the same icon. What differs is written apart. Small pictures have no sketch in a sweep, so another drawing in each is seen by you, not by the script.
- A sign in a tile, or on a button of its own, stands in the list as a box of that size with the sign in it as large as its ink. A sweep from before 1 January 2027, 19:00 may have the whole round button as the sign: where `parts.png` shows one too large, sweep that page again and `carry.mjs`, and name the sign alone: a `circle-plus` is a `plus` now, for the circle is in the list as a box. A pale disc that is drawn into the picture of the sign itself is read as such a box since 2 January 2027; in a sweep from before, it is not there.
- What lies over the rest of a part keeps its place in the box around it: `laid over at top 8px right 12px`, `laid under at middle left 0px`, `laid over in the middle`. A line or a box that is turned says so: `turned -45°`.
- The day of a reading is the one in Seoul; `file.mjs` lists a sentence that names another.
- Two sources that differ both stand, each with its kind of page and its day.
- Cuts and stills show other people's photos, posts and names. The sheet blurs photos and names by itself; look whether something is left. None of it goes into a commit.

## After writing
```bash
node web/scripts/generate.mjs --reverify && node web/scripts/build-evidence-ledger.mjs && node scripts/build-reference-quality-data.mjs
(cd web && npx tsx scripts/build-brief-samples.ts --write && npx vitest run) && npm test && node scripts/check-counts.mjs
```
Other scripts and pages read the lists: a part is a `### ` heading under `## Components`, its list starts with `- part:`, no two headings are alike. Whoever changes the words of a list tells them first.
A page that changes visibly waits for the owner's yes.

## What must never happen
- A value typed by a model, a state nobody read, a stand-in face or a borrowed picture given as the company's own.
- A sign-in, a form sent, terms or cookies accepted, a visible window, a page that refuses.
- Files or values of other catalogues as a source. Pictures of other companies' screens in a commit.
- `LEGACY_CATALOG_FORMAT_BLOCKED`: a `tokens:` block or numbered sections in a catalog file, a text patch on a v3 file, an edit of the `design-md/` mirror, of generated data or of a quality tier.

## What a brand costs (measured 2026-12-30)
| | Naver | Samsung | Karrot |
|---|---:|---:|---:|
| Sweep | 57 s, 4 pages | 66 s, 3 pages | 170 s, 12 pages |
| Neon, one call: time | 114 s | 130 s | 113 s |
| uncached input / cached / output tokens | 47 k / 122 k / 16 k | 48 k / 155 k / 17 k | 45 k / 119 k / 15 k |

Naming the marks came later and is not in these numbers. Opus was not metered. Naver was written again from two of its four pages, because the other two refuse.
