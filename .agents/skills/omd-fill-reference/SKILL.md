---
name: omd-fill-reference
description: "Fill what a catalog reference lacks, or correct it, from the company's own screens: main button, fields, states, colours, sizes. Writes are open and go through the DESIGN.md v3 writer. A model points at measured rows and never types a value."
argument-hint: "<id>"
metadata:
  internal: true
---

# omd:fill-reference — fill a reference from the company's own screens

**Catalog writes are open** in DESIGN.md v3. Tokens live in the frontmatter of `DESIGN.md` (`colors`, `typography`, `rounded`, `spacing`, `components`),
their evidence in `reference.json`, the raw rows in `.verification.md`. This skill is the way to add or correct them. It took the place of
`omd-token-backfill` and `omd-component-harvest` (2026-12-30).

## When
- **Repair**: a reference is there and its page lacks a part (main button, states, body size, lead colour), or a value may have changed. This skill.
- **New company**: `omd:add-reference`, CREATE. It needs the story, the faces and the licence, which no survey gives. Then come back here with product screens.
- **Every value written from prose** (`docs/research` gap list): too much for a patch. Write it anew with CREATE.
- Not for the logo files, our own reading of the design (`web/src/data/brand-notes`), stand-ins for a face, or the screens archive: each has its own tool.

## Choosing the screens decides how good it gets
A reference is deep because of **which screens were measured**, not because its file is long. Karrot's surfaces are its design system and its product, and its page lacks nothing;
Hyundai Card had a home page and company pages, eleven components, and no button a person could be told to use.

- Three to six screens **where something is done**: sign in, one product, a list with filters, a step of a flow. At phone width (390 x 844), signed out, first-party.
- One of them should show a **button that is switched off** or a **chip that is chosen**. That is where drawable states come from: on a phone most buttons do not change under a pointer.
- **Naver**: the sign-in form (20 s) gave the main button, the second button, the field and its line; the first step of signing up gave the same button switched off and the running text. Its busy home page
  gave little: its search layer opens under the Tab key and covers everything.
- **Hyundai Card**: the page of one card gave "신청하기"; the list of cards gave chips, chosen and not, and what a press does to them. The home page gave one outlined button.
- A home page, a company page, a newsroom and a login guide are not product screens. A site's own design system is better than all of them: read it first (`omd:add-reference`, "First, read the site's own index").

## The steps
Work in a folder outside the repository, named by the id. The runner goes on by itself and stops twice.

```bash
H=~/.omd-workers/fill/<date>/<id>; mkdir -p $H
node scripts/fill/run.mjs $H              # card.md: what the page lacks, and why. Stops: write plan.json
node scripts/fill/run.mjs $H              # survey, Neon chooses controls, states, Neon drafts. Stops: write patch.json
node scripts/fill/run.mjs $H              # dry run: the difference
node scripts/fill/run.mjs $H --write      # the file, its generated data, the card again
```

| Step | Who | File |
|---|---|---|
| 1 what is missing | `card.mjs`, from the page's own model | `card.md` |
| 2 which screens | **you** | `plan.json`: `{ "id", "locale", "surfaces": [{ "id", "url", "viewport": "phone", "why" }] }` |
| 3 survey, no window | `survey.mjs` | `surveys.json` |
| 4 which controls | Neon, `docs/workers/FILL_CONTROLS_BRIEF.md` | `picks.json`, `controls.json` |
| 5 states and the stylesheet's names | `states.mjs`, `bindings.mjs` | `compiled/` |
| 6 what each thing is | Neon, `docs/workers/FILL_REFINE_BRIEF.md` | `patch.neon.json` |
| 7 decide | **you**, beside the pictures | `patch.json` |
| 8 write | `apply.mjs`, dry run first | the reference and its mirror |
| 9 check | below | `card-after.md`, `record.json` |
| 10 review | Astra (`wm.py pick ref-review`), several brands at once | |

In a worktree add `--evidence <main checkout>/artifacts/reference-evidence/visual`: captures stay in one place and are never committed.

## The patch
Pointers, not values (`scripts/fill/patch.schema.json`). `login-phone/login-submit` is a control, `login-phone#c4` a colour, `#t2` a size, `#r1` a corner; in a sentence, `{login-phone/login-submit.bg}`.
The script copies the number and writes the claim: screen, day, selector. It refuses a number, colour or date that the cited evidence does not hold, a published name used again, a switched-off
button given as one of its own, and any change the patch does not name.

- **Main button.** `use` says "primary action" only with `main`: `"site"`, the rule that fills it uses a property named primary (Naver: `.btn_done { background-color: var(--color-primary-background-default) }`),
  or `"only"`, it is the one wide filled button on its screen (Hyundai Card). One value can have five names, so equal colours prove nothing; the rule does.
- **States.** `disabled` and `selected` point at another control of the same height and corner; the script writes what differs.
- **No hover from a phone page.** Nothing hovers there: its `:hover` rule is what a tap shows, and is given as `pressed`. The desktop page can have another. Hyundai Card's chip goes black on the
  phone page and `#e0e0e0` on the desktop one, by two stylesheets. Where hover matters, put the desktop page of the same address into the plan (`"viewport": "desktop"`).
- **Order.** The page draws four parts, the first of each kind in the file. `before` puts a better example in front.
- **A new face** (`faces`) takes a role the page has words for (`role` in `web/src/components/brand-page/copy.ts`: `login`, `body`, `mobile-tabs`); any other shows as its key, in English, on the Korean page.
- **What the file said before.** Correct sentences that are no longer true ("desktop only") with `replace`. A published value goes the same way: `"replace": true` on a component, colour, size or
  corner, refused when the measurement is the same. Lines of text that still give the old value are listed as `LOOK`: say in the patch what becomes of them.
- **A patch corrected after it was written** stops the runner: put the reference back as it was, move `applied.json` away, run again.

## What is left to judgement
The screens. What a control is for. Whether a role holds beyond one screen: a colour on two elements has none. A plain `body` where the file keeps one for each surface: leave it out, and say so.
Look at every value of the draft on the picture: `viewport.png` of the survey, and `shots/` of the states for hover, press and focus.

## Check
```bash
node scripts/brand-gaps.mjs --order <ids.json> --out <file.md>          # the same reasons over the catalogue
cd web && node --no-warnings --experimental-strip-types scripts/build-brief-samples.ts --write   # the list of main buttons
npx vitest run && cd .. && node scripts/check-counts.mjs
node scripts/t1/remeasure.mjs <id> --runs 1                             # measures the same controls again, a phone capture as a phone
```
Then open `/ko/design-systems/<id>` at 1440 and 390 beside the evidence. **If the page does not show what the picture shows, the pipeline is wrong, not the picture.** That look found that a
stretched button drawn from its 4px side padding is a small square, which no test had said.

## What must never happen
- A value typed by a model, a state nobody measured ("not measured" is not "no change"), a role guessed from a count. Unknown stays absent, with its reason in `leftOut`.
- A sign-in, a form sent, terms or cookies accepted, a visible window. A site that refuses an automated browser is left: not again, not under another name.
- Pictures of other companies' screens or raw captures in a commit.
- A published name or value changed because it could be nicer. Only a new measurement that differs changes it (`replace`), read at the same width: two widths are two pages.
- `LEGACY_CATALOG_FORMAT_BLOCKED`: a `tokens:` block or numbered sections in a catalog file, a text patch on a v3 file (`apply-state-values`, `apply-measured-palette`, `apply-primary-tasks` stop on one), an edit of the
  `design-md/` mirror, of generated data or of a quality tier.

## What a brand costs (measured 2026-12-30)
| | Naver | Hyundai Card |
|---|---:|---:|
| Machine time, first card to the file and the second card | 8 min 04 s | 8 min 14 s |
| Neon: uncached input / cached / output tokens | 100 k / 234 k / 26 k | 102 k / 229 k / 23 k |
| Fields the draft offered: kept or reworded / refused / added by hand | 8 / 12 / 10 | 13 / 6 / 4 |

Opus was not metered; it read the card, the draft and five to eight pictures, and wrote a patch of 4 to 6 KB. About 35 k of Neon's input is its own start, twice or three times a brand,
so two brands in one run cost less than two runs. The aim (40 k in, 8 k out, 15 minutes) holds for the time, not yet for the tokens.
