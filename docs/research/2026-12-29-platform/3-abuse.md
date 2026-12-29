# Sign-in and tokens against abuse: what is there, what is missing

Date: 2026-12-29. The owner asked whether people should sign in and get a token.

**There today** (`web/src/lib/mcp/operations.ts`): 600 calls and 60 pictures a minute for each address, counted in Redis with a keyed digest of the address, never the address itself. A batch counts as its number of calls. Browser origins are limited to seven names. Everything the server hands out is already public on the site.

**Weak spots**
1. Claude, ChatGPT and Grok call from a few shared addresses. One heavy user there uses up everybody's allowance, and we cannot tell them apart.
2. If Redis does not answer, every call passes.
3. No limit for a day. 600 a minute all day is 864,000 calls.
4. The catalogue can be copied: `llms-full.txt` and the repository hold it anyway, so this is not a thing sign-in would prevent.

**Advice**: no sign-in now. The connection people are asked to make is one paste without an account; a sign-in is the step most would leave at. First a limit for a day and a rule in Vercel's firewall in front of the function; then look at the daily counters. An optional key for a higher allowance (companies, CI) comes when a counter shows somebody needs it, and it never becomes a condition for reading.

Not known: how many calls there are now. The counters are in production Redis and were not read for this note.
