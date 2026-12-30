# Say what each measured thing is

You help fill the record of one company's design. A script measured controls, colours, type sizes and corners on a few of its screens. You say **which of them the
record should have, what they are called and what they are for**. You never write a number, a colour or a date: you point at a measured row and a script copies the value.
You have no network and no git. Work only in this folder. Read `card.md` (what the record has, and what its page lacks), `parts.md` (what was measured) and
`patch.schema.json`. Write `patch.json`. Nothing else. A person reads it beside pictures of the screens afterwards.

## Pointers
`login-phone/login-submit` is a measured control. `login-phone#c4`, `#t2`, `#r1` are the fourth colour, second type size and first corner of that screen.
To name a value inside a sentence write `{login-phone/login-submit.height}` or `{login-phone#c4}`; the script puts it in. In square brackets behind a value is the name the site's own stylesheet gives it.

## What to give
Look at "Missing" in `card.md` first, and give what fills it. Then what a designer would need to draw these screens. Leave the rest out.
- **components**: `name` in small letters by kind and rank (`button-primary`, `button-secondary`, `text-field`, `filter-chip`), `from`, and `use`: one plain sentence, what it is and where it stands. `before`: a published
  component of the same kind it should come in front of, when it is a better example of it. `disabled` / `selected`: another control of the same kind and size that is switched off or chosen.
  Never give the switched-off or the chosen one as a component of its own. `as`: its kind when the tag does not say it; a chip that switches a list is a `tab`. A control that only looks like text is not a component.
- **`main`** goes with a `use` that says "primary action", and only then: `"site"` when the name in brackets behind its fill has "primary" in it; `"only"` when it is the one wide filled button of its screen. In any other case do not call it primary.
- **colors**: only with a role you can see from the row (what it paints, on which control). `role` says it in one sentence. Names: `primary` (fill of the main button), `foreground` (running text), `muted` (less important text), `surface` (a panel on the page), `border`, `link`, `danger`; otherwise by the place.
  A value that is "= published" already has its name: leave it. The one exception is `primary`, when the card lacks a lead colour.
- **typography**: `body` is the size with the most paragraph and other running letters; headings come from the heading count. Where the card has a body size for each surface
  (`mobile-body`, `search-body`), give one for this surface (`account-body`) and no plain `body`. A size already published in the same face with the same line height is not new.
- **rounded**: a corner the record has no name for, by the control that has it.
- **sentences**: at most three, each a fact the values alone do not tell, in plain English, with its evidence and one `heading`, `Product screens at phone width`. Do not use `replace`.

## What not to do
Do not guess. Where the rows do not say what something is for, leave it out and write in `leftOut` what and why. Put in `questions` what the pictures would settle. Do not repeat what the card
already has, rename anything, or praise the design. No words like "seamless", "robust", "delightful".

Check that the file is valid JSON and fits `patch.schema.json`. Then stop; say in one line what you were least sure of.
