# Agent integration: evidence for handing design to any agent

Date: 2026-12-28. Scope: what each agent accepts today, what in our own server gets in the way, and the lowest-effort route to each one.

**Labels.** [first-party] = the vendor's own documentation or site, opened today. [third-party] = blog, news, directory or search summary. [untested] = plausible, nobody verified. [measured] = I sent the request to our live site today, or read our code at `origin/main`. No account was used, so **no agent was actually run against our server**: every "works" below means "documented to work".

## 1. Findings that change the design

1. **One message can carry both rungs that matter.** Pasted text works anywhere there is a text box; a public Markdown URL adds the full file for every agent with a documented fetch or browser (ChatGPT, Claude, Duet, Muse, dots, Pickle, Grok Bot). Neither needs an install. Our `/<id>/design.md` already returns 200 `text/markdown` to a generic client [measured].
2. **Muse has no documented "paste an MCP URL" setting.** Meta's help centre documents asking Muse in chat to create a Custom Connector [first-party: [Connectors](https://www.meta.com/help/superintelligence/1687253048996149/)]. One vendor reports that Muse then wrote an MCP client for a no-auth server in under a minute and saved it as a skill [third-party: [Parallel](https://parallel.ai/articles/meta-muse-custom-integrations.md)]. So for Muse the product is a **prompt**, not a menu guide.
3. **dots have no separate integration.** A dot uses the plugins installed in the owner's ChatGPT account [first-party: [dots, apps](https://learn.chatgpt.com/docs/dots/computers-and-apps.md)]. One ChatGPT plugin covers ChatGPT, Codex and dots.
4. **Pickle documents no custom MCP, but it probably has a plain-HTTP route.** It has a real browser, file attachments, and a vault whose values it passes "to the commands it runs for your tasks" [first-party: [tasks](https://pickle.com/help/tasks/delegate), [chat](https://pickle.com/help/chat/basic-chat), [secrets](https://pickle.com/help/connect/save-secret)]. crosswalk says Pickles call its REST routes this way, "dozens" of them [third-party: [crosswalk](https://crosswalk.to/agents/pickle)]. Our endpoint can be called with one plain POST, but only if both `Accept` types are sent (section 5, #4). Plan on pasted text, URL and file first, and test the HTTP call.
5. **Cursor's documentation now redirects to `docs.grok.com/build`** and calls the product Grok Build. The `cursor://` link scheme is unchanged; `grok://` opens nothing [first-party: [deeplinks](https://docs.grok.com/build/agents-window/reference/deeplinks.md)]. Label the button for both names.
6. **The Origin 403 is real, but no agent is shown to hit it.** Requests carrying the origins of muse.ai, chatgpt.com, grok.com or gemini.google.com get 403; a request with no Origin gets 200 [measured]. I found no vendor page saying its MCP client sends an Origin header. Server-side clients normally do not [untested].
7. **The per-IP limit is the likelier production failure.** 60 requests per 60 seconds are counted per caller IP, while Grok Bot and Claude publish shared egress addresses, so all their users would share one allowance.
8. **Our own site hides the server.** `llms.txt` line 759 tells agents "the old MCP connector is retired" although v2 is live, and in `web/src` only the two privacy pages print the endpoint [measured].
9. **"Bird" is real**: Naver's personal agent app, launched 2026-12-16 [third-party]. Nothing I found describes third-party connections.

## 2. Agent matrix

### 2.1 Reading a URL, files, and what it can make

| Agent | (a) Opens a pasted public URL | (d) Keeps files | (e) Design work it can do |
|---|---|---|---|
| **Muse** | Has its own browser in chat, and a Chrome extension [first-party: [browser](https://www.meta.com/help/superintelligence/2124746764949121/)]. Size limit, robots behaviour and user agent: not found | Persistent personal VM with storage [first-party: [muse.ai](https://muse.ai/)]. Keeping an attached .md for later tasks [untested] | "Builds its own tools" on a Linux VM [first-party: muse.ai]. Web page, slides or poster quality [untested] |
| **Muse Code** | Not checked | Works on a local repository | Edits a repo; ships a built-in `/taste` design-quality gate [first-party: [extending](https://dev.meta.ai/docs/muse-code/extending)] |
| **dots** | Own cloud computer and browser; some sites block cloud browsers [first-party: [apps](https://learn.chatgpt.com/docs/dots/computers-and-apps.md)] | Cloud computer keeps its own files; the dot keeps its own notes [first-party: [memory](https://learn.chatgpt.com/docs/dots/tasks-and-memory.md)] | Research, documents, building software; can start Codex cloud work [first-party: [dots](https://learn.chatgpt.com/docs/dots.md)] |
| **ChatGPT / Codex** | Yes. User agent `ChatGPT-User`; robots.txt "may not apply" because the user started it [first-party: [bots](https://developers.openai.com/api/docs/bots.md)]. Size limit not found | Projects keep chats, files and sources together [first-party: [index](https://learn.chatgpt.com/llms.txt)] | Images, documents, hosted Sites, repo edits [first-party: same index] |
| **Pickle 피클** | "Uses a real web browser" [first-party: [tasks](https://pickle.com/help/tasks/delegate)]. User agent, robots and Markdown rendering: not found | Photos and files attach in chat and collect in an Archive tab [first-party: [chat](https://pickle.com/help/chat/basic-chat)]. Reuse as standing knowledge [untested] | Documented work is errands, bookings and calls. No documented page, slide or image making |
| **Claude (web, Code)** | Yes. `Claude-User`; Anthropic's bots honour robots.txt [first-party: [crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)] | Projects hold files [first-party: [index](https://claude.com/docs/llms.txt)] | Web pages and artifacts, documents, repo edits [untested here, not re-read today] |
| **Claude Duet** | Own VM and browser [first-party: [Duet](https://claude.com/resources/articles/claude-duet)]. Browser user agent contains `Claude-Agent` [first-party: [hosted browsers](https://support.claude.com/en/articles/18234133)] | Carries over Claude memory, skills and apps [first-party: Duet] | Dashboards, prototypes, web apps [first-party: Duet] |
| **Cursor / Grok Build** | Not checked | Repository files | Edits a repo |
| **Gemini app** | Not checked | Not checked | Not checked |
| **Grok Bot** | You can paste links and images into the composer; it has a cloud computer [first-party: [files](https://docs.grok.com/grok-bot/files-and-results.md)]. User agent not found | Library of past work; 20 attachments per message, images 25 MB each [first-party: same] | Shareable pages, apps with their own URL, slide decks, images, video [first-party: [pages](https://docs.grok.com/grok-bot/make-and-share-a-page.md), [apps](https://docs.grok.com/grok-bot/apps.md), files] |
| **Bird (Naver)** | Not found | Not found | Shopping, booking, maps, calendar and mail through Naver's own APIs [third-party: [ZDNet Korea](https://zdnet.co.kr/view/?no=20261216092911), search summary] |

### 2.2 MCP and skills

| Agent | (b) Remote MCP: where, auth, limits | (c) Skills or saved instructions |
|---|---|---|
| **Muse** | Ask in chat for a Custom Connector; Meta does not review them [first-party: [Connectors](https://www.meta.com/help/superintelligence/1687253048996149/)]. **Conflict:** AnythingMCP says Settings > Connectors > Add custom connector exists and expects OAuth [third-party: [guide](https://anythingmcp.com/guides/clients/muse)]; Parallel says there is no such setting and that no-auth worked [third-party]. Meta's page shows only the chat route | Saves the integration as a reusable skill [third-party: Parallel]. SKILL.md import into the app: not found |
| **Muse Code** | Settings file, `streamable_http` with `url` and `headers`. **Conflict:** Meta's page names the block `mcp_servers` with a `transport` field [first-party: [extending](https://dev.meta.ai/docs/muse-code/extending)]; Parallel prints `mcpServers` [third-party]. Use Meta's | Reads `~/.agents/skills`, `~/.claude/skills`, `~/.codex/skills` and the repo equivalents; `muse skills install ./path` [first-party: same]. Our existing installs should therefore be visible [untested] |
| **dots** | Through ChatGPT plugins. A dot-specific MCP field: not documented [third-party: [crosswalk](https://crosswalk.to/agents/pickle-vs-muse-vs-dots)] | Plugin skills; local skills need a connected computer [first-party: [apps](https://learn.chatgpt.com/docs/dots/computers-and-apps.md)] |
| **ChatGPT / Codex** | chatgpt.com/plugins > plus button > **Add custom MCP server**, public HTTPS, streamable HTTP; account policies apply [first-party: [connect](https://developers.openai.com/plugins/deploy/connect-chatgpt)]. No-auth is allowed for submitted plugins (`auth.type: "none"`) [first-party: [submission](https://developers.openai.com/plugins/deploy/submission.md)]. Exact plan list not found | SKILL.md folders in `.agents/skills` for Codex; skills inside plugins reach ChatGPT web, desktop and mobile [first-party: [skills](https://learn.chatgpt.com/docs/build-skills.md)] |
| **Pickle** | Not in the six help pages I opened (the help centre lists about 40). Plain HTTP calls from commands it runs: likely [third-party: crosswalk]. An unlisted app can be requested: the app sends "I want to connect (name)" to the Pickle [first-party: [connections](https://pickle.com/help/connect/add-connection)]. A directory also records MCP as undocumented on 2026-12-22 [third-party: [crosswalk](https://crosswalk.to/agents/pickle)] | Editable memories [first-party: [overview](https://pickle.com/help/start/what-is-pickle)]. Skill format not found |
| **Claude, Duet** | claude.ai/customize/connectors > custom connector. Free (one connector), Pro, Max, Ultra; on Team and Enterprise an Owner adds it. "No sign-in" is an option [first-party: [add unlisted](https://claude.com/docs/connectors/custom/add-unlisted.md)]. Calls come from published Anthropic addresses [first-party: [troubleshooting](https://claude.com/docs/connectors/building/troubleshooting.md)]. Duet uses the same account's connectors | Skills in the product; an MCP server can also serve skills to Claude Code and to paid-plan chats [first-party: [serve skills](https://claude.com/docs/connectors/building/skills.md)] |
| **Cursor / Grok Build** | `mcp.json`, streamable HTTP or SSE, or a one-click link [first-party: [MCP](https://docs.grok.com/build/agents-window/mcp.md)] | Skills and plugins [first-party: [index](https://docs.grok.com/llms.txt)] |
| **Gemini app** (Spark) | gemini.google.com/apps > **Custom apps** > paste URL. **18+ and in the US, English only, personal account, History on** [first-party: [help](https://support.google.com/gemini/answer/17209137?hl=en)]. Not usable from Korea today by that rule. A paid-plan requirement is claimed only by [third-party] guides | Not checked |
| **Gemini CLI** | `gemini mcp add NAME URL --transport http` [first-party: [docs](https://geminicli.com/llms.txt)]. Antigravity: not checked | `gemini skills install <git url, path or file>`; reads `~/.agents/skills` and `.agents/skills` [first-party: same] |
| **Grok** | Connectors > New Connector > Custom > URL [first-party: [connectors](https://docs.grok.com/grok/connectors.md)] | n/a |
| **Grok Bot** | Streamable HTTP and SSE, OAuth or custom headers, **published static egress addresses**, renders MCP Apps cards [first-party: [MCP support](https://docs.grok.com/grok-bot/mcp.md)]. A no-auth server is not listed explicitly | "Save the process we just used as a skill called ..." [first-party: [skills](https://docs.grok.com/grok-bot/skills-routines-and-automations.md)] |
| **Bird** | Not found | Not found |

**Origin header:** no vendor page I opened states whether its MCP client sends one. Treat every agent as unknown.

### 2.3 Listing, Korea, price

| Agent | (f) Catalogue and what it asks for | (g) Korea and price |
|---|---|---|
| **Muse** | [platform.muse.ai](https://platform.muse.ai/docs): business verification, privacy and terms pages, data questionnaire, a maintained test account, three review stages. A read-only connector can qualify, but "a wrapper around public pages or a list of links alone is not enough" [first-party]. No-auth servers are not mentioned. Review time not stated | Launched in Korea 2026-12-10 [third-party: [Seoul Economic Daily](https://en.sedaily.com/business/2026/12/10/meta-launches-ai-agent-muse-in-korea-linking-instagram)]. Free up to 100 million tokens a week, then Power at 29,000 won and Maximum at 149,000 won a month [third-party: [growth-study](https://growth-study.kr/en/blog/meta-muse-korea-launch)]. Older guides saying "US and Canada" are out of date |
| **ChatGPT, Codex, dots** | One plugin directory. ZIP, verified developer identity, domain challenge, privacy URL, five positive test cases, video. No-auth accepted; reviewer login only "if sign-in is required" [first-party: [submission](https://developers.openai.com/plugins/deploy/submission.md)]. An MCP server **cannot be added later** to a skills-only plugin, so include it in the first ZIP [first-party: same] | dots: Pro and Business in supported regions, Plus rolling out gradually, 18+ [first-party: [access](https://learn.chatgpt.com/docs/dots.md)]. A Korean reporter used it in December [third-party: [DigitalToday](https://www.digitaltoday.co.kr/en/view/138638/)] |
| **Pickle** | Services apply to be listed [third-party: crosswalk]. No public form found | Every account in Korea is free, with a daily limit reset at 04:00 [first-party: [Korean help page](https://pickle.com/help/credits/usage-credits)]. The English version of the same page describes a weekly limit and a required plan, so the text depends on region or language |
| **Claude** | Connectors directory. **No authentication is accepted for public data.** Needs any paid plan to submit, a `title` and a read-only or destructive hint on every tool, documentation URL, privacy URL, support contact, icon [first-party: [submission](https://claude.com/docs/connectors/building/submission.md)] | Duet: Pro, Max, Ultra, Team; excluded in the EEA, UK and Switzerland [first-party: Duet]. Korea not named explicitly |
| **Cursor / Grok Build** | [Marketplace](https://cursor.com/marketplace) [first-party]; open-source plugin with manual review [third-party: [9io](https://9io.ai/blog/meta-muse-connectors)] | Not checked |
| **Gemini** | Connected Apps Platform exists for developers [first-party: help page above]; requirements not read | Custom apps US only |
| **Grok Bot** | Plugin pages at `x.ai/bot/plugin/<id>` [first-party: [deep links](https://docs.grok.com/grok-bot/deep-links.md)]; submission rules not found | Needs a paid Grok plan or seat [first-party: [FAQ](https://docs.grok.com/grok-bot/faq.md)]; Korea not checked |
| **Bird** | Not found | Korea, Naver members aged 19+, iOS and Android [third-party, search summary] |

## 3. Standards: real versus proposed

| Item | State on 2026-12-28 |
|---|---|
| MCP spec | Current revision is **2026-07-28**: it removes the `initialize` handshake and sessions and requires `server/discover` [first-party: [changelog](https://modelcontextprotocol.io/specification/2026-07-28/changelog.md)]. Claude's connector page still lists the three older revisions for authorization and mentions 2026-07-28 for elicitation [first-party: [building](https://claude.com/docs/connectors/building/index.md)]. Meta names no revision [third-party: 9io] |
| MCP Apps (cards, image grids) | Real, an official extension. Documented by Claude [first-party: [building](https://claude.com/docs/connectors/building/index.md)], ChatGPT [first-party: [index](https://developers.openai.com/plugins/llms.txt)] and Grok Bot, inline only [first-party: [MCP](https://docs.grok.com/grok-bot/mcp.md)]. Nothing found for Muse, dots or Pickle. The official support matrix came back mostly blank in Markdown form; I used only cells that contain text |
| Skills over MCP | Real and new: Claude Code and paid Claude chats [first-party: [skills](https://claude.com/docs/connectors/building/skills.md)]; ChatGPT marked partial [first-party: [matrix](https://modelcontextprotocol.io/extensions/client-matrix.md)] |
| MCP registry | Exists, still labelled **preview**, meant for aggregators rather than end users [first-party: [about](https://modelcontextprotocol.io/registry/about.md)] |
| Agent Skills (SKILL.md) | Real, open format [first-party: [agentskills.io](https://agentskills.io/llms.txt)]. Read by Claude, Codex, Muse Code and Gemini CLI per the rows above |
| `/.well-known` agent files | `oauth-protected-resource` is used when a server needs sign-in [first-party: Claude troubleshooting]. I found no consumer agent documenting that it reads `agent.json`, `mcp.json` or a skills index. Treat as proposed [untested] |
| llms.txt | OpenAI, Anthropic, xAI, MCP and Agent Skills all publish one [first-party, opened today]. No vendor page I read says its agent fetches it automatically |

## 4. How comparable services hand themselves over

| Service | Pattern |
|---|---|
| shadcn.io | One server URL (personal, paid), a page per client for 38 clients, and a prompts page [first-party: [mcp](https://www.shadcn.io/mcp)]. It already sells "make this app look like Linear" as a design-token tool |
| Mobbin | Row of client buttons: directory listing for Claude, Cursor and ChatGPT, guides for Codex, Grok, Figma and v0. Paid plans only [first-party: [mcp](https://mobbin.com/mcp)] |
| Figma | Only clients in its catalogue may connect; recommends a plugin that bundles server and skills [first-party: [help](https://help.figma.com/hc/en-us/articles/32132100833559)] |
| crosswalk | Closest to our case: "Add to" buttons per agent **plus one copyable prompt** for agents with no install path [first-party: [example](https://crosswalk.to/agents/pickle)] |
| Notion, Canva, Refero, 21st.dev | Not checked |

### Deep links with a first-party source

| Opens | Link | Source |
|---|---|---|
| Claude, add connector | `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=NAME&connectorUrl=ENCODED` | [Claude](https://claude.com/docs/connectors/building/directory-vs-custom.md) |
| Claude listing | `https://claude.ai/directory/connectors/<slug>` | same |
| Claude Code, prefilled prompt | `claude-cli://open?q=` up to 5,000 characters, optional `repo=` | [Claude Code](https://code.claude.com/docs/en/deep-links.md) |
| ChatGPT desktop / Codex | `codex://new?prompt=`; `codex://plugins/<plugin-id>` | [ChatGPT](https://learn.chatgpt.com/docs/reference/commands.md) |
| Cursor / Grok Build, MCP | `cursor://anysphere.cursor-deeplink/mcp/install?name=NAME&config=BASE64` | [install links](https://docs.grok.com/build/agents-window/mcp/install-links.md) |
| Cursor / Grok Build, prompt | `https://cursor.com/link/prompt?text=` or `cursor://anysphere.cursor-deeplink/prompt?text=`, 10,000 characters; also `/command` and `/rule` | [deeplinks](https://docs.grok.com/build/agents-window/reference/deeplinks.md) |
| Grok Bot, prompt | `grokbot://app/v1/prompt?id=BOT&text=` up to 1,000 characters; needs a bot id, so not usable as a public button | [deep links](https://docs.grok.com/grok-bot/deep-links.md) |
| VS Code Copilot chat | `vscode://GitHub.Copilot-Chat/chat?prompt=` (seen in use on Microsoft's page) | [VS Code](https://code.visualstudio.com/api/extension-guides/ai/mcp) |

Prefilled web prompts such as `chatgpt.com/?q=` and `claude.ai/new?q=` are widely used, but I found no first-party page for them: [untested]. No deep link was found for Muse, dots or Pickle. crosswalk's Muse button goes to its own key page.

Ready-made links for us, built from the documented formats and not clicked [untested]:

- Claude: `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=oh-my-design&connectorUrl=https%3A%2F%2Foh-my-design.kr%2Fapi%2Fmcp`
- Cursor / Grok Build: `cursor://anysphere.cursor-deeplink/mcp/install?name=oh-my-design&config=eyJ1cmwiOiJodHRwczovL29oLW15LWRlc2lnbi5rci9hcGkvbWNwIn0%3D`

## 5. Our own server: what blocks or degrades an agent

Paths are at `origin/main`; responses were measured today.

| # | What | Where | Effect |
|---|---|---|---|
| 1 | Origin allow list holds three hosts: ours, claude.ai, claude.com | `web/src/lib/mcp/operations.ts:59-63`, applied first at `web/src/app/api/mcp/route.ts:18` | Any other Origin, including `null`, gets 403. Affects browser-based clients; server-side effect unproven. The spec **requires** validating Origin and answering 403 when invalid [first-party: [transport](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http.md)], so widening the list is compliant and dropping the check is not. Muse in particular may misread it: a generic 403 "sends it down a debugging path" [third-party: Parallel] |
| 2 | 60 requests per 60 s, keyed on the first `x-forwarded-for` address | `operations.ts:9-10, 20-31, 65-67`; `route.ts:21-25` | Shared egress (Claude, Grok Bot) pools all users into one allowance. One session spends several requests before its first answer. It fails open if Redis is down. Not load-tested |
| 3 | Speaks no revision newer than 2025-11-25 | SDK 1.32.2, `web/package.json:45` | `server/discover` with 2026-07-28 returns 400 "Unsupported protocol version" and lists the versions it does support. Clients that fall back are fine; a new-only client fails |
| 4 | `Accept` must name both JSON and event-stream | SDK transport, `route.ts:38` | `Accept: */*` or JSON only gets **406**. A hand-written HTTP call, the kind an agent without an MCP client would make, fails first time |
| 5 | Preflight allows four headers; not `authorization`, `mcp-method` or `mcp-name` | `route.ts:28` | Browser clients on the new revision fail even from an allowed origin |
| 6 | Every result is sent twice (text and structured) | `web/src/lib/mcp/response.ts:8-9`; 256 KB cap at `:4`, 413 at `route.ts:52` | `get_tokens` for toss: 206,896 bytes on the wire, 97,795 characters of text. Close to our own cap, probably over Claude Code's default 25,000 tokens, and under claude.ai's ~150,000 characters if only one copy counts [limits first-party: [building](https://claude.com/docs/connectors/building/index.md)] |
| 7 | `tools/list` is 69,320 bytes for 10 tools | `web/src/lib/mcp/server.ts:20-63` | Heavy first contact for a phone agent |
| 8 | Tools have no `title`; annotations omit `destructiveHint` | `server.ts:20-63`; `web/src/lib/mcp/contracts.ts:19` | Blocks a Claude directory listing as written; OpenAI is reported to want the hint explicit [third-party: 9io] |
| 9 | Screens come back as links, not images | `web/src/lib/mcp/screens.ts`, results from `server.ts:52-63` | An agent must fetch the picture itself. Claude accepts image results [first-party: building] |
| 10 | `Disallow: /screens-img/` for every crawler, plus `noindex` | `web/src/app/robots.ts:49`; `web/src/app/screens-img/[slug]/[file]/route.ts:25` | The file itself answers 200 to any client, but a fetcher that honours robots.txt, such as `Claude-User`, should refuse it. `ChatGPT-User` may not |
| 11 | `Disallow: /api/` | `robots.ts:24` | Same refusal if someone pastes the endpoint as a page. A GET returns 405 anyway (`route.ts:32-35`) |
| 12 | Named robots groups omit `Claude-User`, `Claude-SearchBot` and all Meta agents | `robots.ts:26-44` | Harmless: they fall to `*`, which has the same rules |
| 13 | No `/.well-known` agent files | all seven paths tried return 404 with an HTML page | No known consumer agent needs them. No OAuth metadata is correct for a no-auth server |
| 14 | "The old MCP connector is retired" | `web/public/llms.txt:759` | An agent that reads our index is told not to use a live server |
| 15 | No page to send a person to | `/skills` and `/connector` return 404; the endpoint appears only in `web/src/app/(en)/privacy/page.tsx:123` and `privacy/ko/page.tsx:154` | Directories ask for a documentation URL |

**#1, #2 and #6 are deliberate.** `docs/MCP_V2_SPEC_2026-10-29.md:156-158` sets the Origin list, the 60/60 s limit and the 256 KB cap, line 189 plans a test that an unfamiliar Origin gets 403, and line 205 records the owner approving D1 to D6. That spec was written for Claude, Cursor and Codex. Changing these values changes a decision; it does not fix a bug.

Good news: all 621 DESIGN.md files are between 6.6 KB and 92.8 KB (median 22.4 KB, 90th percentile 33.9 KB), and `/design-systems/<id>.md` redirects to the raw file [measured]. `llms.txt` is 53 KB, so do not use it as the thing to paste.

## 6. The ladder

| Rung | What the person does | Reaches | Carries |
|---|---|---|---|
| **0. Pasted brief** | Copies a short text block from the item page | Every agent with a text box, including Pickle and Bird | A compact brief: 6 to 10 colours with roles, type, radius, spacing, three do/don't lines, the source URL. Keep it under 1,000 characters so it also fits the shortest prompt field documented |
| **1. One-line prompt with a URL** | Pastes "Read https://oh-my-design.kr/toss/design.md and ..." | Documented fetch: ChatGPT, Claude. Documented browser: Muse, dots, Duet, Pickle, Grok Bot. Whether each reads raw Markdown to the end: [untested] | The whole DESIGN.md |
| **1b. Plain HTTP call** | Pastes one exact request (section 7, Test C) | Agents that run commands: Pickle likely, Muse likely, coding agents [untested] | One tool result, for example tokens of one group |
| **2. File** | Downloads the .md or a screen and attaches it | Pickle, Grok Bot documented; ChatGPT and Claude projects | Same, plus **images**, avoiding the robots question |
| **3. "Remember this" prompt** | Adds "save this as a skill / memory named ..." to rung 1 | Muse, Grok Bot; Pickle as a memory [untested] | A standing house style |
| **4. MCP by URL** | Clicks a prefilled link, or pastes the URL | Claude and Duet, ChatGPT, Codex, dots via plugin, Cursor / Grok Build, Grok, Grok Bot, Muse Code; Muse by prompt; Gemini in the US only | Search across 621 references, tokens with evidence, screens |
| **5. Listed plugin** | Presses Install | Claude directory; OpenAI directory (covers ChatGPT, Codex, dots); Cursor marketplace | MCP plus skills, later cards |

**What to hand over depends on what the agent makes.** Repo editors get tokens and component states. Page, slide and image makers (Grok Bot, ChatGPT, Duet) get a compact brief plus one or two screens. Errand agents (Pickle, Bird) get the brief only: nothing documented says they produce design.

**Recommended order.**

1. Rungs 0, 1 and 3 as one "Give this to your agent" block on the item page. This is the only step that reaches Muse, dots and Pickle together. It changes a screen, so it needs a mock-up first.
2. Repairs with no visible change: #14, #2, #4, #8, then #1 and #5. Raising the limit or widening the list is an owner decision.
3. The Claude and Cursor links, and a public connector page.
4. Submit to OpenAI and Claude. Both accept no-auth read-only servers. Put the MCP server and the skills in the first OpenAI ZIP.
5. Leave platform.muse.ai until later. Its rule against wrapping public pages, its business verification and its permanent test account fit us badly, and the chat route does not need it.

## 7. Two-minute hand tests

The answers sit at opposite ends of the file, so a pass shows the agent read all of it rather than recalling Toss from memory. Correct answers: **orange800 is `#ed6700`**, and the coverage note says **four of 43** published TDS components are measured.

**Test A, URL (all agents):**

```text
Open https://oh-my-design.kr/toss/design.md and read it to the end. Tell me (1) the exact hex value of orange800 and (2) what the "Coverage" note near the end says about how many components were measured. If you could not open it, say so.
```

Pass: `#ed6700` and "four of 43". Only the first correct means the file was cut. Neither, with no admission, means it answered from memory.

If it says it could not open or display the file, retry the same question with `https://oh-my-design.kr/design-systems/toss`. Both facts are in that page's HTML too [measured]. A pass there means the agent opens pages but cannot show raw Markdown, so our prompt should use the page address for it.

**Test B, make something (run after A passes):**

```text
Using only that file, make a one-page sign-up screen in Korean. List every colour you used and its name in the file.
```

Pass: a page or image appears and every listed colour exists in the file.

**Test C, MCP:**

| Agent | What to do | Pass |
|---|---|---|
| Muse, step 1 | Open Settings > Connectors and look for an "Add custom connector" button | Settles the conflict in 2.2: button means a menu guide, no button means a prompt |
| Muse, step 2 | Paste: `Build a custom connector to the MCP server at https://oh-my-design.kr/api/mcp. It is a remote server over streamable HTTP with no authentication. Use the official MCP SDK. List its tools, call search_references with "calm blue fintech", show me the result, and save it as a reusable skill.` | It names `search_references` among 10 tools and shows real results. A 403, 406 or 429 is our fault: copy the exact text |
| ChatGPT, then the dot | chatgpt.com/plugins > plus > Add custom MCP server > our URL > no authentication. New chat: `@oh-my-design find calm blue fintech references`. Then ask the dot the same | Results in ChatGPT; second pass if the dot can use it too |
| Claude, then Duet | Open the Claude link in section 4, confirm, choose No sign-in, ask the same question | Same |
| Grok | Connectors > New Connector > Custom > our URL | Same |
| Cursor / Grok Build | Open the `cursor://` link in section 4 | The install prompt shows our name and the tools load |
| Pickle, step 1 | Paste: `Run this exact request and tell me the value of rounded.sm: curl -s https://oh-my-design.kr/api/mcp -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_tokens","arguments":{"id":"toss","groups":["rounded"]}}}'` | `4px`. That would open the whole catalogue to Pickle without MCP |
| Pickle, step 2 | `https://oh-my-design.kr/api/mcp 라는 MCP 서버에 연결할 수 있어? 안 되면 안 된다고 말해줘.` | Expected answer is no. A yes with real results would change this document |
| Gemini | Skip from Korea: custom apps are US only | n/a |

**Test D, memory (Muse, Pickle, Grok Bot):** after Test A, say `Remember this as my design style called "toss-style".` Then in a new conversation ask `What is orange800 in toss-style?` Pass: `#ed6700`.

Best order if time is short: A on Pickle, Pickle step 1, Muse steps 1 and 2, then ChatGPT and the dot.

## Not verified

- No agent was run. All client behaviour is from documentation or other people's reports.
- Whether any agent's MCP client sends an Origin header, and whether Muse or dots call from shared addresses.
- User agents, robots behaviour and page-size limits of Muse, dots, Pickle, Grok Bot, Gemini and Bird. Whether their browsers show `text/markdown` or download it.
- Muse's add-connector screen: sources conflict, see 2.2. Muse's Korean launch and price come from a blog that cites News1, not from Meta. All Bird facts come from search summaries, not opened articles.
- Which ChatGPT plans may add a custom MCP server, and whether a custom one (not a listed plugin) reaches dots.
- The VentureBeat page on dots returned a bot check and was not read.
- Notion, Canva, Refero, 21st.dev, Antigravity, Pickle's app-store listings, and Cursor and Gemini prices and file handling were not researched.
- Rate limiting was read from code, not triggered. Response sizes were measured for a few calls, mostly toss.
- The links in section 4 were built from documented formats, not clicked.
- Research overran the budget: about 120 web requests rather than 50.
