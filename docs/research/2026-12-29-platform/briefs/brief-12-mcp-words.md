# Three small corrections to the MCP server's words

Repository checkout: this folder (branch feat/mcp-words, from main). Read `web/AGENTS.md` first, then `web/src/lib/mcp/` and `web/src/lib/brief/`. Do not commit, push or touch git; the main session does that.

Why: Muse and ChatGPT's dots were tried by hand today. A review of the server against OpenAI's plugin rules found two descriptions wanting.

1. **get_logo**: its description must also say what comes back when there is no permission on record or no file (read what the code returns: withheld, no_file, not_found and the licence note), so an agent knows before it calls.
2. **get_screen_context**: its description must also say that asking for the picture has a smaller limit of its own (`MAX_PICTURES` in operations.ts, per minute) and that everything else works without it.
3. **The design brief of a reference whose screens are in Korean** gets one line: Korean lines break between words, never inside one (in CSS `word-break: keep-all` with `overflow-wrap: break-word`). Muse broke 부드/럽습니다 and 드릴/게요. It is our advice for setting Korean, not a value read from the company, and the line must say so in a word or two. Decide from data that is there (country or script), find where such lines of our own already live in the brief, and put it there; the Korean brief gets it in Korean. The brief has a length limit: keep it, and say in the hand-over which references come near it.

Keep each description short: an agent pays for every word on every call. No new tool, no new field, no rename. Update the tests that pin these texts and add one test for point 3 (a Korean reference has the line, a Japanese and an American one do not).

Run: `cd web && npx vitest run src/app/api/mcp src/lib/mcp src/lib/brief src/app/agents.md src/app/find.md` and `npx tsc --noEmit`.

Last message, Korean, short: what changed (files), the three texts as they are now, test results, anything you changed that was not asked.
