# The launch posts, redone (2026-12-30)

Owner, 12/30 15:05: the promotion of oh-my-design is too weak; develop the posts first.

**What was wrong with the first set.** The main post never named oh-my-design, the plain side of the comparison looked good too, and the only thing to do was to connect an agent.

**What it is now.** One request, eight company names: a stall that sells bungeoppang. The main post asks which company each one feels like, the replies open the answers one by one, and the last one takes names for the next ten stalls. Then a button quiz, then the film that already exists for people who know DESIGN.md.

**How it was made.** Claude Code (claude-opus-5-6), one run each, only the oh-my-design MCP, three shared cut-out photos drawn by an image model. The request is in the sixth reply word for word; it asks for the layout and the tone of voice of the company too, so the posts must not present the tone as a surprise.

**Checked.**
- With names hidden, Astra and Neon named all eight Korean stalls, Astra all eight English ones.
- Colours on the rendered Korean pages found in our reference: Toss 11 of 11, Apple 9 of 9, Baemin 7 of 7, Karrot 9 of 9, Nintendo 7 of 7, Starbucks 10 of 10, Musinsa 5 of 8, Netflix 5 of 24 (its posters are invented).
- The same request without oh-my-design, one run each: Toss used the same colours (7 of 7); Karrot used #ff6f0f where the button on daangn.com is #ff6600; Baemin used #2ac1bc where baemin.com is #0cefd3 today. Baemin announced a brighter mint on 2025-07-22. That #2ac1bc was the mint before is not confirmed, so the posts only say it is not today's.
- The request with only the address of a summary (brief.md) works in Claude Code without our connection: Karrot and Baemin, one run each. No other app was tried.
- Linear's large button measured 40px today (44px in the reference).

Files: ~/.omd-workers/video/together/bungeo, bungeo-en, bungeo-plain, posts-bungeo.json, bungeo-tools; to upload: ~/Downloads/omd-launch-1230/붕어빵.
