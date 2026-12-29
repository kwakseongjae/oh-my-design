# Notes on 14 companies' design, in Korean and English

You write the short text a visitor reads first on a company's page of oh-my-design, a site that records how real services look. Everything you need is in this folder; there is no network. Write only into `out/`.

## Read first
1. `examples/*.json`: eight notes already on the site, each with its source beside it (`examples/<id>.md`). They set the shape, the length and the voice. Read all eight, in Korean and in English.
2. For each company below, all of `refs/<id>.md`: values on top (YAML), then the explanation.

Companies: krds, samsung, hyundaicard, banksalad, tossbank, ohouse, hyundai, kakaobank, yeogiotte, notion, socar, wanted, oliveyoung, kurly

## Write `out/<id>.json`
```
{ "line": {ko,en}, "lede": {ko,en}, "body": [ {ko,en}, {ko,en} ], "points": [ { "title": {ko,en}, "text": {ko,en}, "on": "<place>" } x4 ] }
```
- `line`: one sentence under the name: what you notice first. `lede`: one sentence a designer would remember. `body`: two paragraphs of two or three sentences: how the screen works, then what makes it this company's and nobody else's. `points`: four things worth copying, each a short title and one or two sentences.
- `on` is the place in the file the point rests on: `colors.primary`, `fonts.roles.sans`, `components.<name>`, `rounded.<name>`, `typography.<name>.fontSize`, or a heading such as `## Typography`. The page draws that value under the point.
- Never write a size or a colour code. Write its place in braces, as the examples do: `{typography.body.fontSize}`.

## What makes a good one
- **Only what the file says.** No history, no reason, no feeling the file does not support. Where the file is thin, say less; do not fill. If you cannot make four honest points, stop at that company and say so in the hand-over.
- **Say what the file means, not what it lists.** Not "primary is blue, radius is 8" but what that does for the person using the screen.
- **Different companies must read differently.** Two banks may both use blue: find what sets each apart. Do not reuse a sentence, a title or an opening from the examples or from another of your notes.
- Korean: 합니다체, short plain sentences a non-designer understands, spoken aloud without stumbling. No translated English, no 명사 나열, no praise (세련된, 완벽한, 직관적인), no "단순히 A가 아니라 B". No dash, middle dot or ellipsis. English: plain, its own sentence, not a translation word for word.
- A company's name as in the file; a Korean company by its Korean name.

## Check
`node check.mjs` must end with `bad 0`. Then read every Korean note aloud in your head once more and rewrite what sounds like a machine.

## Hand over (your last message, Korean, short)
Which are done; which facts you doubted and left out; which files are too thin and what is missing in them. Nothing else.
