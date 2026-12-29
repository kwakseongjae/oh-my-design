# site-build: the order from 92e796a6 to the release

Written 2026-12-29 18:55 by the main session. Several of my messages reached you late or not at all; this file replaces them all. Answer first with one line that you have read it.

Your report of 92e796a6 was exactly what I needed; brief-13 is done.

## 1. Merge
`fix/pages-controls` (contains 92e796a6, so it is a fast-forward if you have not committed since): the search rule, the file panel on /logos, `<main>`, the JSON-LD function, LocaleLink in the footer, and the notes of 21 companies, each sentence held against its file. Your link tiles and footer labels won the conflicts. Then `feat/type-100` as far as it is (1bc181519 or later: Notion read again after its redesign, the days in the brief, the names). With Notion's new file comes its new note: copy `~/.omd-workers/reports/2026-12-28-platform/brand-notes/next/notion.json` to `web/src/data/brand-notes/`. The old blue is gone from Notion's marketing pages, so its colour in the catalogue is black now.

## 2. The three blocking findings of brief-15 (B1, B2, B3)
Read `brief-15-review-fixes.md` and the review it names. In short: a sample names the face each device really gets; a button's resting background comes only from a value recorded for it; the lead colour needs explicit evidence, for the page, the description, the Article, the brief and the share card alike.

## 3. Then the rest of brief-15 under "Before release"
S1, S2, S3, S4, S8, S9, L4. (S12 is done with your number 3.)

**And the day on the page** (found by type-100): the brand page, the landing, the share card and the evolution page print `checked`, the day of the last look at any part, so 2026-12-29 stands over colours read in July. Take the days from the claims of the values shown (`verification_v2.claims[path].captured`, as `readOn` in `lib/mcp/catalog.ts` on feat/type-100 does) and print a span when there are two: 「2026년 7월 12일부터 12월 29일까지 확인한 값」 and the same in English. The sitemap's date follows the same rule or stays out.

## Answers to your questions
- **Karrot's orange:** you were right. The note is corrected in `fix/pages-controls`: orange is for what connects two neighbours, most main buttons are dark grey, a selected tab is near-black.
- **"Just say the name":** the tests say that the request must name oh-my-design. Connect: 「그다음부터는 “oh-my-design에서 당근 느낌으로”라고 말하면 됩니다.」 Home, the lead of the agents section: 「한 번 연결하면 말로 부탁할 수 있습니다.」 (the example under it shows the whole sentence). The same in English. `data/agents.ts`: every example names oh-my-design unless E2E.md shows that agent working without it.
- **The foot of every page:** 「공개된 화면과 문서에서 모은 값이고, 회사가 만들거나 확인한 자료가 아닙니다.」 and the same in English.
- **Share card:** the rule of B3. Where there is no evidence, no colour. Give me three cards before and after.
- **AGENTS.md:** do not edit it. Send me the two sentences you would write; the owner decides on instruction files.
- **Sources that the closing sentence cannot reach:** leave it; the closed full-text line will hold them.
- **ChatGPT:** if only a dot was asked, ChatGPT is not tested. Its `tested` is null until somebody asks a normal ChatGPT chat.

## 4. The full text
The owner answered (19:30): no full text on the page, not even behind a closed line. Do not build it. The strip above the footer goes (branch fix/footer-contact), /support comes from branch feat/support.

## When you are done
One message: the commit, what changed on the screen since 92e796a6, what you did unasked, what you could not prove. New pictures at 1440 and 390, before (oh-my-design.kr) and after, whole pages, without a coloured frame.
