# Agents connected by hand, 2026-12-29

The owner allowed direct operation, connecting included. Sign-ins, terms and permission prompts stay with the owner. One read-only question each: Karrot's main button colour, button height and typeface, "only what the server gives, say so when a value is missing".

| Agent | How | Result |
|---|---|---|
| Codex CLI 0.177.3 | `codex mcp add oh-my-design --url https://oh-my-design.kr/api/mcp` in an empty CODEX_HOME writes the right config; the question was then run with the same address as a one-run override, so the owner's config did not change | **Works.** It chose `search_references` then `get_design_brief(lang: ko)` by itself. Answer: product #FF6F0F, marketing #FF6600; height "no value for the product, 36px on the marketing site"; typeface: the system's. Nothing invented |
| Claude (web, custom connector) | Our "Add to Claude" link, in the owner's signed-in browser | **Connected, not finished.** The link fills name and address. Real steps: Continue, Review and add, then **Connect** on the page that opens (our instructions lacked this one). Sign-in is detected as none. On the first question it called `search_references("당근")` and stopped at the permission prompt, which only the owner may answer |
| Grok Build CLI 1.0.13 | `grok mcp add --scope project --transport http oh-my-design https://oh-my-design.kr/api/mcp` | Config written; not asked, the CLI is not signed in |
| Cursor CLI 2026.09.08 | `.cursor/mcp.json` in a clean folder | Not asked, the CLI is not signed in |
| ChatGPT, dots, Muse, Grok | Browser | Sign-in page in the browser used. The desktop apps are installed; driving them needs the owner to turn on Computer Use in Aside |
| Pickle | Phone only (pickle.com offers App Store and Play Store, no web app) | Needs the owner's phone |

**What this changes.** Claude's steps on the connect page gain "Connect". A `tested` date in `web/src/data/agents.ts` can be set for Codex now; not for Claude until an answer has come back.
**Left behind.** A connector named oh-my-design in the owner's Claude account, and one chat about Karrot's button.
