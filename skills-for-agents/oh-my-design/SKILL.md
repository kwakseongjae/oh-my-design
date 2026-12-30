---
name: oh-my-design
description: Make a web page, slide deck, poster, print piece or message in the visual style of a real company (Toss, Karrot, Apple, Linear and hundreds more, many of them Korean, Japanese and Taiwanese), using values measured on the company's own public screens instead of remembered ones. Use when someone says "in the style of", "make it look like", "토스 느낌으로", "당근처럼", asks for brand colours, button sizes or a typeface, or wants a real design to start from. Works with the oh-my-design MCP server or by opening plain web addresses. Not for copying a company's site or posing as it.
license: MIT
---

# oh-my-design

oh-my-design keeps measured design files of real companies. Your memory of a brand is usually a little wrong: the button colour is often not the logo colour. This skill replaces memory with four steps: find, brief, make, check.

## 1. Find

- With the MCP server (`https://oh-my-design.kr/api/mcp`): call `search_references` with the person's own words.
- Without it: open `https://oh-my-design.kr/find.md?q=calm+blue+fintech`.

Words can be a company, a kind of product, a mood or a colour, in English, Korean, Japanese or Chinese. Pick the reference the person named. If they named none, offer two or three and say in one line how they differ. If the company is not there, say so and stop, or offer a listed one; never fill in its values from memory.

## 2. Brief

- With MCP: `get_design_brief` with the id, and `for` set to what you are making (`web`, `slides`, `poster`, `print`, `message`).
- Without it: open `https://oh-my-design.kr/<id>/brief.md` (`?lang=ko` for Korean labels).

Keep the brief in view while you work. Fetch more only for something the brief lacks and you need: `get_tokens` with a group, `get_component_states`, `get_screen_context` for a real screen (with `image` for the picture), `search_logos` for one or many companies' logos; or, without MCP, `https://oh-my-design.kr/<id>/design.md`.

## 3. Make

- Give each value the job the brief gives it: the canvas colour behind everything, the text colour for text, the main button's colour for the one main action.
- One main action per screen, slide or poster.
- The brand colour is not the button colour unless the brief says so.
- **Typeface:** use the named face only if you can really load it. If you cannot, use a plain one that is available and tell the person which.
- **Slides, posters, print:** the sizes were read on a screen. Keep the proportions between them; do not read px as points.
- **Messages:** plain text has no colours. Keep the rules, and write the way the person asked.
- Write your own words and use your own pictures. Do not copy the company's text, pictures or logo to make something look official.

## 4. Check, then report

List every colour, size, corner radius and typeface in what you made. Each one is either in the brief or the file, or it was your choice. Change the ones that should have come from the brief.

Then tell the person, briefly:

1. which reference you used, with its page address;
2. what was missing from it (the brief leaves unknown values out, and the tools list them under `absent`) and what you chose instead;
3. whether the brief said `UNVERIFIED`, and whether the typeface is the real one.

## Never

- Never invent a value and present it as the company's.
- Never call a substitute typeface by the brand's name.
- Never remove a label such as "substitute" or "UNVERIFIED" when you pass values on.
