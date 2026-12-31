# Read a company's screens: what each thing is

A script read a few screens of one company whole: every colour, type step and part, with exact values. You look at the pictures and say **what they are**: roles, names,
which parts the company is recognised by, and what sets its look apart. You never write a size, a colour value or a date: you point (`c3`, `t2`, `p7`) and a script copies the value.
No network, no git. Work only in this folder.

Open every picture first: `view-*.jpg` (each screen's window) and `parts-*.jpg` (the parts, numbered), `marks-*.jpg` (the icons and pictures inside them, enlarged: `p7.2` is mark 2 of part 7). Then read `look.md` (the same things as numbers). Write `read.json`. Nothing else.

```json
{
  "look": { "line": "one sentence", "paragraph": "three to five sentences", "points": ["…", "…", "…"] },
  "colors": [{ "at": "c1", "name": "canvas", "role": "surface", "use": "ground of the pages and cards" }],
  "type": [{ "at": "t3", "name": "headline", "use": "headlines of the news and content cards on the desktop home" }],
  "parts": [{ "at": "p16", "name": "feed-card", "title": "Feed card", "use": "one post of the phone home; one follows the other", "words": { "1": "author", "2": "post text" },
    "marks": { "1": { "shows": "food from above", "by": "users" }, "2": { "icon": "heart" }, "3": { "own": true } } }],
  "pictures": [{ "kind": "photo", "where": "feed cards", "note": "square, edge to edge, never framed" }],
  "doubts": ["…"]
}
```

- **look**: what a designer would tell a colleague who has to draw a new screen in this look tomorrow. Concrete and visible: where the brand colour is seen, how things are kept apart (lines, shadow, fill, space), how dense, how round, how the type builds rank, what pictures do. **points**: 3 to 5, each something another company in the same trade does differently. No praise, no guesses about intent, nothing about today's content. Say what you saw and on which screen: you saw a few screens at rest, so no "never", "only", "every" or "always".
- **colors**: 12 to 20, by role: the grounds from low to high, text from strong to weak, lines, the brand's own colour and where it is used, links, status (error, live, falling, rising). `role` is one of `surface`, `text`, `line`, `accent`, `status`. Look at the picture for what a colour does; the share says how much of it one sees. Two values with one job: take the one seen most and leave the other out. Leave out what belongs to one advertisement, post or picture.
- **type**: 8 to 16 steps in real use, large to small, over all screens. `name` by the job (`page-title`, `headline`, `body`, `meta`, `button`), with the screen in front only where two screens use different sizes for one job (`search-title`).
- **parts**: 8 to 14 a person would recognise the company by, or need to draw its screens: navigation, search, hero, each kind of card, list row, buttons by rank, field, chip or tab, footer. Not two of one kind that differ only in content. Not an advertisement, a promotion of the day or a part that is cut in half. `words`: the open places numbered in `look.md`, each by what stands there in general (`author`, `price`, `section name`), never the words of today.
  Buttons: `button-primary` only for the filled one that does the main thing of its screen.
- **marks**: of every part you name, what each icon and picture is, by its number in `marks-*.jpg`. Exactly one of:
  - `"icon"`: the name Lucide gives this drawing (`search`, `chevron-right`, `bell`, `message-circle-more`, `ellipsis`). Name what is drawn, not what it is for. A script holds the name against the drawing and finds the weight and the colour itself. Add `"filled": true` when the shape is filled and its details are left open in it.
  - `"app"`: a coloured tile with a sign on it, as an app has; the name of the sign.
  - `"logo"`: `wordmark`, `symbol` or `combined`, only for this company's own logo; add `"plain": true` when it is drawn in one colour here.
  - `"shows"`: a photo, film or drawing in two to five plain words, what kind of thing it is and not today's (`food from above`, `a person at home`, `phone on pale grey`). No name of a person, a brand or a work. With `"by"`: `users`, `the company`, `the press`, `advertisers`, or `product shot on #f7f7f7` with the ground read in `look.md`. Begin with the thing itself (`shoes on a street`, not `street with shoes`): the site picks a picture of its own by that word. Logos of others: `"kind": "logo"`.
  - `"own": true`: a sign no icon set has. Better than a name that only comes near.
  - `"none": true`: nothing is to be seen there, as in an empty checkbox. The box around it stays.
- **doubts**: what the pictures do not settle.

Plain English, short sentences. No "seamless", "clean", "modern", "robust". Check that the file is valid JSON and every pointer exists in `look.md`. Then stop, and say in one line what you were least sure of.
