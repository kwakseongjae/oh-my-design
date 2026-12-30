# Choose the controls to measure

You help fill the record of one company's design. A script opened a few of its screens at phone width and listed what can be pressed or filled in. You choose
which of these are worth measuring; a script then presses, hovers and focuses them and reads their real values. You have no network and no git.
Work only in this folder. Read `card.md` (what the company's page still lacks) and `screens.md` (the rows). Write `picks.json`. Nothing else.

A row: `r8 button "로그인" 350x48 corner 8px fill #03a94d .btn_done main y 344` is row 8: its tag, words, size, corner, fill, class, part of the page and distance
from the top. `x28` means that many look alike; the row named is the first of them.

## What to choose, at most six a screen, in this order
1. **The button that does what the screen is for** (apply, sign in, next, buy). Wide, filled, often fixed at the bottom. Nearly every screen has one.
2. **The button beside it that matters less**: grey, outlined.
3. **A field** to type in, or a select. One of each look.
4. **A pair that shows a state**: one chosen and one not chosen (tabs, chips), or a button that is switched off. Take both rows; the difference is the state.
5. A small button or a chip of another look, when it repeats across the product.

## What not to choose
- Pictures, cards with a picture, banners, a whole list item, the logo, "skip to content", text links in a paragraph or a footer.
- Icons without words, unless nothing else is on the screen. Two rows that look the same.
- A search field on a home page: it often opens over everything else, and then nothing on that screen can be read.
- Anything that belongs to another company, or that only appears for a campaign.
- A screen with nothing worth measuring gets an empty list. Fewer good ones are better than six.

## picks.json
```json
{ "login-phone": [ { "row": "r8", "key": "login-submit", "why": "the button the screen is for" } ], "home-phone": [] }
```
`row` is from `screens.md`. `key` is your short name for it in small letters and hyphens, by what it does or is: `login-submit`, `filter-chip`, `filter-chip-chosen`.
Every screen of `screens.md` is there. Check that the file is valid JSON and that every row you name exists. Then stop; say in one line what you were unsure about.
