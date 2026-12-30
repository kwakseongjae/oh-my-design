# Filling references to Karrot's depth: what we found, and the way we do it (30 Dec 2026)

> 12/30 20:00: the aim and the steps below are replaced by `CONTRACT.md` after the owner asked to learn from shadcn.io/design and Refero. What was found about screens and costs still holds.

Owner, 30 Dec 19:20: think about how to research and fill the ten at the level of Karrot; make a skill of what we learn, for repairing and adding references
later; a pipeline that collects fast and yields quality in quantity at a low cost in tokens and machine time; Neon and Opus mixed in a fitting ratio.

The ten: toss, apple, karrot, krds, samsung, hyundaicard, naver, kakao, 29cm, tossbank (the most viewed).

## What we found
1. **Karrot is deep because of which screens were measured, not because its file is long.** Of its ten surfaces seven are its design system and its product. Kakao was
   measured on its company site and its login guide; Hyundai Card on its home and company pages; Toss Bank on its home and disclosure documents; Naver on the portal and search.
2. **One visit at phone width to a screen where something is done gives most of what is missing.** Naver's sign-in form (20 s, no model): the main button 350 x 48, corner 8,
   #03a94d, the grey second button, the underlined field that turns green on focus, and 28 colours under Naver's own token names (`--color-primary-background…`).
   Hyundai Card's page of one card (34 s): "신청하기" 358 x 56, corner 8, black. The list of cards: chips, chosen and not.
3. **Much was measured and is not shown.** 265 references have states in words the page's reader does not understand. Neon is teaching the reader (branch feat/read-states).
4. The cost was never the browser: in November 77 % of a worker's time and nearly all tokens went to reading raw evidence and writing the whole file again (6.3 M input
   tokens a reference, 200 k of them uncached, 50 k output, 13 to 29 minutes). A full rewrite also changed names and choices that were right.

## The way
| Step | Who | What goes in | What comes out |
|---|---|---|---|
| 1 Card | script | the page's own model and the main button rule | what is missing for this brand, and why |
| 2 Screens | Opus, once a brand, short | the card, the surfaces already measured | plan.json: 3 to 6 first-party screens where something is done, at phone width, signed out |
| 3 Survey | script, no model, no window | plan.json | survey, text census, pictures, or "refuses" |
| 4 Controls | Neon | a digest of the survey (rows only) | controls.json: at most six a screen |
| 5 States | script | controls.json | compiled parts with the published names pinned |
| 6 Refine | Neon | the card and the compiled parts, never raw JSON | patch.json: **pointers, not values** |
| 7 Decide | Opus | the card, the patch, the pictures | the patch corrected, the prose, what stays absent and why |
| 8 Apply | script | patch.json and the compiled parts | the reference, changed only where the patch says |
| 9 Check | script | | remeasure, diff, lint, counts, the card again |
| 10 Review | Astra | the diff and the evidence, several brands at once | pass, or what to correct |

**The model never types a value.** A patch names a control or a candidate row, and the script copies the number. So a value can be wrong only if the measurement is.
**A patch touches fields, never the file.** Published names and values stay unless a new measurement differs.
**Unknown stays absent**, with its reason in the report. **A site that refuses an automated browser is not read.** No sign-in, no form is sent.

## When it is good
Per brand: the page's parts all there, a main button in the file's own evidence, at least three product screens at phone width, states of the main button and a field, every
new value with its screen and date. Cost aim: under 40 k uncached input and 8 k output tokens a brand over all models, under 15 minutes of machine time, no more than one
Opus call of judgement. We write down what it really took.
