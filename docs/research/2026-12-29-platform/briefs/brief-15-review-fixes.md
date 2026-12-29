# The review of the new pages: what to fix, who, how

Report: `~/.omd-workers/reports/2026-12-29-workers/pages-review/review.md` (Astra, on 1e6497d1). I read all of it and accept every finding; decisions where there was a choice are below. This file is the order. Two hands work at the same time and must not meet in a file.

## site-build (branch feat/brand-pages), after the red build, the true sentences and the ask prompts
Blocking, first:
- **B1, faces a device may not have.** No detection. The sample's font stack is the device face, then a face we load ourselves and name. The sentence under it is true on every device: 「Apple 기기에서는 Apple SD Gothic Neo로, 다른 기기에서는 Pretendard로 보입니다.」 in the sense of each case. Never fall to system-ui unnamed. The home uses the same sample component as the brand page, with its stylesheet. If the stylesheet does not load, sizes stay as numbers.
- **B2, backgrounds.** A button's resting background comes only from a value recorded for it: angle, every stop and position as recorded. Nothing is read out of `use` or a state. Without a value: no background picture, everything else stays.
- **B3, the lead colour.** One function decides it from explicit evidence, for the page, the description, the Article and the brief alike. A link colour is shown as a link colour. No evidence: no lead colour anywhere.
Before release:
- **S1** the same evidence check for the colours on cards and in the list. **S2** choose the rows from all sizes first, then decide row by row whether it can be drawn; numbers stay. **S3** say beside a part which product or site it is from; the home takes the same button as the conversation under it. **S4** a recorded padding is applied and a recorded 0 is a value.
- **S8, agents.** The owner decided: all nine are listed. AGENTS.md is to say so. The one chosen first must be one that we ran: Claude Code on the brand page, Muse on /connect as drawn. Every agent whose `tested` is null shows the short line that we have not tried it yet, also where steps exist (Claude, ChatGPT, Cursor, Grok Bot, Pickle).
- **S9, get_tokens.** The short form stays. Raise the server's version, say in the tool's answer how to get the full form (`groups`), and write the change into the changelog.
- **S12** is number 3 of brief-13, with the evolution page and llms.txt in it.
- **L4** load only the stylesheets of faces the page draws; one address per face.
Then brief-13 without its number 6, then the closed full-text line as the last commit.

## Astra (branch fix/pages-controls)
S5, S6, S7, S10, S11, S13, L1, L2, and number 6 of brief-13 (real links on /logos; FAQ, /what-is-design-md and docs reachable from the footer). Files: `components/brand-list/*`, `components/logos/*`, `components/kit/top-bar.tsx`, `kit.css`, `use-pick.ts`, `components/connect/controls.tsx`, `components/brand-a/site-footer.tsx`, a shared JSON-LD function and its callers' one line.

## After release
L3 (the list rebuilds 621 cards on every key), L5 (dead code), L6 (the public file carries 191 bytes the copy does not).

When both are in: Astra reads the fixes of site-build once more, I read Astra's.
