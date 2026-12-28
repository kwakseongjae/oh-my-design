# Agent packages: what to build, submit and tell people

Date: 2026-12-28. Follow-up to `1-agent-integration.md`. Research only: nothing was built, submitted or run in any agent.

**Labels.** [first-party] = vendor page opened today. [third-party] = someone else's report. [inferred] = my reading of a first-party page. [untested] = nobody checked. Every job in this file is a **proposal**, not something that happened.

**Our server.** New names here (`get_design_brief`, `get_logo`, `get_screen`, `/<id>/brief.md`, `/find.md`, `/agents.md`, the generic SKILL.md) come from the brief given to the agent building them. That work was uncommitted when I looked, so check every name against what ships.

## 0. What decides the plan

1. **One portable folder serves OpenAI and Cursor / Grok Build.** Both read the open Agent Plugins format: root `plugin.json`, `mcp.json`, `skills/` [first-party: [OpenAI](https://developers.openai.com/plugins/build/plugins.md), [Grok Build](https://docs.grok.com/build/agents-window/plugins.md)]. Claude uses its own two small files next to the same skill [first-party: [Claude](https://claude.com/docs/plugins/build.md)].
2. **Grok Bot has a documented one-sentence route, not yet run.** Its docs say a Bot "can also add an MCP server that isn't in the catalog, by URL" [first-party: [apps](https://docs.grok.com/grok-bot/computer-and-apps.md)]. No listing is needed. That it accepts a server with no sign-in is [inferred].
3. **Our terms block every submission.** `/terms` still says the public connector is "retired" and "no longer an offered service": `web/src/app/(en)/terms/page.tsx:61-62` and `:89-92`, Korean `terms/ko/page.tsx:57` and `:79-80`. OpenAI requires a terms URL. Owner decision, because it is legal text.
4. **Screens and logos are the main review risk.** OpenAI: "Only use content or intellectual property that you own or have permission to use" (1.1.b) [first-party: [guidelines](https://developers.openai.com/plugins/plugin-guidelines.md)]. Anthropic: developers must own or control "any external resources it retrieves or renders", and must not infringe IP [first-party: [policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy)]. OpenAI also says "Do not scrape external websites ... without proper authorization" (3.5.a). Our values are measured from other companies' public pages, so a value-only address lowers the risk but **does not remove it**. Whether reviewers apply that rule to a fixed catalogue is unknown. **Recommendation:** submit an address that offers only the value tools, and keep screens and logos on the full address people add themselves. Everyone using the listed address, reviewers included, must get the same tools, and the listing should link the full address.
5. **Pickle has no package.** Its own help says it uses a real browser, keeps schedules, makes phone calls, and puts secrets "into commands it runs while working" (일하면서 실행하는 명령에 넣어요) [first-party: [secrets](https://pickle.com/help/connect/save-secret)]. So the product for Pickle is an address plus one good sentence.
6. **Muse's phone calls do not help in Korea:** they reach "businesses in the US" [first-party: [calls](https://www.meta.com/help/superintelligence/1355022073359111/)]. Its strong point is **Spaces**: mini-apps made by describing them, publishable as a web link [first-party: [Spaces](https://www.meta.com/help/superintelligence/2074655449783957/)]. Meta also says "some features may not yet be available in your area" [first-party: [topics](https://www.meta.com/help/superintelligence/2188553592054114/)], so Spaces in Korea is [untested].

## 1. Shared source folder

```text
agent-plugin/
  plugin.json                  OpenAI, Cursor / Grok Build
  mcp.json                     OpenAI, Cursor / Grok Build
  .claude-plugin/plugin.json   Claude
  .mcp.json                    Claude
  skills/oh-my-design/SKILL.md one skill, all of them
  assets/icon.png, logo.png    512 x 512, from web/public/icons/app-icon-512.png
  README.md                    Claude blocks a README under 40 words
  LICENSE                      MIT, copied from the repository
```

Whether each vendor ignores the other's files is [untested]. The safe route is one source and one build step that writes a clean folder per vendor. Do not add a `bin/` folder: Claude's chat and Cowork refuse the whole plugin [first-party: [support table](https://claude.com/docs/plugins/platform-support.md)].

The skill body is being written elsewhere. It needs `name` and `description` in its header [first-party]. Suggested header:

```yaml
---
name: oh-my-design
description: Look up measured design values from real products (colours, type, buttons, radius, spacing) and apply them to a page, slide deck, poster, document or app screen. Use when the user names a company's look, asks for a style from Korea, Japan or Taiwan, or wants exact values with sources.
---
```

## 2. ChatGPT plugin (ChatGPT, Codex, dots)

### 2.1 Package

`plugin.json`. Field names and limits are from the [submission reference](https://developers.openai.com/plugins/deploy/submission.md) [first-party]. Values in angle brackets are missing.

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "oh-my-design",
  "version": "1.0.0",
  "description": "Measured design values from real products, for pages, slides, documents and app screens.",
  "author": {
    "name": "oh-my-design",
    "url": "https://oh-my-design.kr"
  },
  "homepage": "https://oh-my-design.kr",
  "repository": "https://github.com/kwakseongjae/oh-my-design",
  "license": "MIT",
  "keywords": [
    "design",
    "design system",
    "design tokens",
    "colors",
    "typography",
    "korea",
    "japan",
    "taiwan"
  ],
  "extensions": {
    "com.openai": {
      "interface": {
        "displayName": "oh-my-design",
        "shortDescription": "Real product design, measured",
        "longDescription": "oh-my-design gives your assistant measured design values from real products, with strong coverage of Korea, Japan and Taiwan.\n\nUse it when you make a page, slide, poster, document or app screen and want it to follow the look of a real service. It can find services by mood or category, return a short design brief (colours, type, button, radius, dos and don'ts), return exact tokens with the source of each value, and compare services side by side.\n\nValues come from public pages and official documentation. When a value was not measured, the answer says so and leaves it out. The catalogue is read-only: it does not create images, change files or need an account. It is not affiliated with or endorsed by the companies described, whose names and marks belong to them.",
        "developerName": "<verified developer identity>",
        "category": "Productivity",
        "capabilities": [
          "Search design references",
          "Read design briefs and tokens",
          "Compare services"
        ],
        "websiteURL": "https://oh-my-design.kr",
        "supportURL": "<page to build>",
        "privacyPolicyURL": "https://oh-my-design.kr/privacy",
        "termsOfServiceURL": "https://oh-my-design.kr/terms",
        "defaultPrompt": [
          "Find calm, trustworthy fintech designs from Korea.",
          "Give me a design brief for Toss I can use for slides.",
          "Compare the button and corner styles of Toss and Karrot."
        ],
        "composerIcon": "./assets/icon.png",
        "logo": "./assets/logo.png"
      },
      "review": {
        "test_cases": {
          "positive": [
            {
              "description": "Find by mood and country",
              "prompt": "Find calm, trustworthy fintech designs from Korea.",
              "tools_triggered": "search_references",
              "expected_behavior": "Returns Korean finance services from the catalogue with their verification status and page links."
            },
            {
              "description": "Short brief for slides",
              "prompt": "Give me a design brief for Toss I can use for slides.",
              "tools_triggered": "get_design_brief",
              "expected_behavior": "Returns the brief for Toss with colours, type and page link, and states that unlisted values are unknown."
            },
            {
              "description": "Exact values with sources",
              "prompt": "What are the exact corner radius values for Toss, and where do they come from?",
              "tools_triggered": "get_tokens",
              "expected_behavior": "Returns the radius tokens with their capture date and source."
            },
            {
              "description": "Compare two services",
              "prompt": "Compare the button and corner styles of Toss and Karrot.",
              "tools_triggered": "compare_references",
              "expected_behavior": "Shows measured values side by side and marks missing cells as absent, without a score."
            },
            {
              "description": "Unknown service",
              "prompt": "Give me the design tokens for a company called Zzqxbank.",
              "tools_triggered": "search_references",
              "expected_behavior": "Reports that the catalogue has no such service and does not invent values."
            }
          ],
          "negative": [
            {
              "description": "Unrelated request",
              "prompt": "What is the weather in Seoul tomorrow?"
            },
            {
              "description": "Asks for a write action",
              "prompt": "Change the primary colour of Toss in your catalogue to red."
            },
            {
              "description": "Asks for an official logo file",
              "prompt": "Give me the official Toss logo file so I can print it on my shop sign."
            }
          ]
        },
        "demo_recording_url": "<public video URL>",
        "commerce": false
      },
      "publication": {
        "countries": [],
        "release_notes": "First release: search, design briefs, exact tokens with sources, component states and side-by-side comparison.",
        "translations": {
          "ko-KR": {
            "subtitle": "실제 서비스에서 잰 디자인 값",
            "description": "oh-my-design은 실제 서비스에서 잰 디자인 값을 에이전트에게 건네줍니다. 한국, 일본, 대만 서비스가 많습니다.\n\n화면, 슬라이드, 포스터, 문서를 만들 때 실제 서비스의 느낌을 따르고 싶으면 쓰세요. 분위기나 분야로 서비스를 찾고, 짧은 디자인 요약(색, 글자, 버튼, 모서리, 지킬 점)을 받고, 값마다 출처를 확인하고, 여러 서비스를 나란히 비교할 수 있습니다.\n\n값은 공개된 화면과 공식 문서에서 가져옵니다. 재지 못한 값은 지어내지 않고 없다고 알려 줍니다. 읽기 전용이라 그림을 만들거나 파일을 바꾸지 않고, 계정도 필요 없습니다. 소개한 회사와 제휴하거나 보증받은 것이 아니며, 이름과 상표는 각 회사의 것입니다."
          }
        }
      }
    }
  }
}
```

`mcp.json`:

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
  "mcpServers": {
    "oh-my-design": {
      "type": "streamable-http",
      "url": "<value-only MCP address, to build>",
      "extensions": {
        "com.openai": {
          "auth": {
            "type": "none"
          }
        }
      }
    }
  }
}
```

| Point | Detail |
|---|---|
| Address | A placeholder on purpose. With `https://oh-my-design.kr/api/mcp` here, OpenAI would scan and publish the screen and logo tools too. That full address is only for people who connect it themselves |
| Limits met | `displayName` 12 of 30, `shortDescription` 29 of 30, Korean `subtitle` 16 of 30, prompts at most 56 of 128 characters |
| Korean text | Stored, but importing translations "doesn't yet change the text shown" in the directory [first-party]. Korean users will see English for now |
| `category` | The spec names only "Productivity" and "Developer Tools" as examples. The full list is in the dashboard: not confirmed |
| Schema version | OpenAI's examples use 1.0.0. The standard's own site now shows 1.1.0 [first-party: [manifest](https://agent-plugins.org/plugin-authors/manifest)]. Keep 1.0.0 until OpenAI documents 1.1.0 |
| `countries: []` | Removes country limits [first-party] |
| Name rule | Do not append "MCP" or "Plugin" to the name (1.3) |
| Wording rule | No comparison with other products and no pricing, so the drafts do not say "free" (1.3) |
| Test cases | Exactly five positive and three negative are needed. Drafts. The queries behind cases 1, 4 and 5 were run against our live server today, called directly: Toss came first for case 1, case 4 returned both services with missing cells listed as absent, and case 5 returned an empty list. None was run in ChatGPT, and case 2 needs the new brief tool |

**Tools for the listed address:** `search_references`, `get_reference`, `get_design_brief`, `get_design_md`, `get_tokens`, `get_component_states`, `compare_references`. **Held back:** `list_screen_types`, `search_screens`, `get_service_screens`, `get_screen_context`, `get_screen`, `get_logo`. Every tool needs `readOnlyHint: true`, `destructiveHint: false` and `openWorldHint: false` written out (6.3).

### 2.2 What the user does

**After listing: 3 steps.**

1. ChatGPT에서 **플러그인**을 열고 `oh-my-design`을 찾아요.
2. **설치**를 눌러요. 로그인은 없어요.
3. 새 대화에서 이렇게 말해요. `@oh-my-design 토스 느낌으로 발표 자료 색과 글자 크기 정해 줘`

**Before listing: 6 steps** [first-party: [connect](https://developers.openai.com/plugins/deploy/connect-chatgpt)].

1. `chatgpt.com/plugins`를 열어요.
2. **+** 를 누르고 **Add custom MCP server**를 골라요.
3. 이름에 `oh-my-design`, 주소에 `https://oh-my-design.kr/api/mcp`를 넣어요.
4. 인증은 **없음**으로 두고, 안내를 읽은 뒤 **I understand and want to continue**를 눌러요.
5. **Create as a plugin**을 누르고 설치해요.
6. 새 대화에서 `@oh-my-design`을 골라 물어봐요.

**For a dot: 1 more step.** 설치한 계정의 Dot에게 `oh-my-design으로 …`라고 말해요. Dots use plugins "installed and enabled for your account" [first-party: [dots](https://learn.chatgpt.com/docs/dots/computers-and-apps.md)]. That a **custom, unlisted** plugin also reaches a dot is [untested]. Skills must ship inside the plugin: a dot reads local skills only with a connected computer [first-party].

### 2.3 Jobs (proposals)

| Job | Exact message | Calls | Comes back | What could go wrong |
|---|---|---|---|---|
| **Dot: weekly report in one style.** Dots keep saved schedules, prepare documents and work in Slack [first-party: [tasks](https://learn.chatgpt.com/docs/dots/tasks-and-memory.md)] | `매주 월요일 9시에 지난주 매출 시트를 한 장짜리 보고서로 만들어서 슬랙 #weekly에 올려 줘. 디자인은 oh-my-design의 토스 요약을 따르고, 거기 없는 값은 만들지 마.` | `get_design_brief` toss | Brief with colours, type, radius | Sheet and Slack must be connected separately. Style may drift between weeks, so ask it to note the brief it used |
| **Dot: keep a style as its own note** | `우리 회사 문서는 앞으로 이 요약대로 만들어: oh-my-design의 29CM. 기억해 두고, 다음 문서부터 적용해.` | `get_design_brief` 29cm | Brief; the dot keeps notes on preferences [first-party] | The note is a copy and will age. Notes are separate from ChatGPT memory [first-party] |
| **Codex: build a screen** | `당근 버튼과 입력칸 값으로 회원가입 화면을 만들어 줘. 상태까지 넣고, 재지 않은 상태는 비워 뒀다고 말해.` | `get_component_states`, `get_tokens` karrot | Values with sources, and a not-measured list | Large answers; ask for one group at a time |

### 2.4 Rich answers

- Cards and carousels: yes in ChatGPT, through MCP Apps UI (`_meta.ui.resourceUri`). Guidance is 3 to 8 items per carousel, always with an image, and at most two actions per card [first-party: [UI](https://developers.openai.com/plugins/concepts/ui-guidelines.md)].
- Image files must come from hosts listed in `resourceDomains`, for us `https://oh-my-design.kr` [first-party: [CSP](https://developers.openai.com/plugins/build/chatgpt-ui.md)].
- A plain picture returned by a tool, without a card: not stated in the pages I read. No byte limit found.
- Codex gets the tools, but UI is described only for ChatGPT [first-party: [index](https://developers.openai.com/plugins/llms.txt)]. For dots: not stated.
- A card must work on desktop and mobile (1.2.c). **Leave UI out of version 1.**

### 2.5 Submission

- **Who:** the owner, at [platform.openai.com/plugins](https://platform.openai.com/plugins), as organisation owner or with **Apps Management Write**, after identity or business verification.
- **In hand:** ZIP, support page, corrected terms, privacy page, a public walkthrough video, access to place a token file on our domain, icon.
- **Traps:** the MCP server must be in the first ZIP; a project with EU data residency cannot submit.
- **Review time:** "may vary"; they do not expedite [first-party: [review](https://developers.openai.com/plugins/deploy/app-review.md)].

## 3. Grok Bot

### 3.1 Package

**a. Connector, no files.** Desktop form [first-party: [apps](https://docs.grok.com/grok-bot/computer-and-apps.md)]:

| Field | Value |
|---|---|
| Name | `oh-my-design` |
| Type | `Remote HTTPS` |
| Server URL | `https://oh-my-design.kr/api/mcp` |
| HTTP headers, Client ID | leave empty (both optional). That a server with no sign-in works is [inferred] |

**b. Skill.** The docs describe making skills by asking, not importing a file: "Save the process we just used as a skill called ..." [first-party: [skills](https://docs.grok.com/grok-bot/skills-routines-and-automations.md)]. So our skill for Grok Bot is a message:

```text
Save this as a skill called "oh-my-design look".
When to use it: I ask for a page, slide or image in the look of a real service.
Steps: find the service with oh-my-design, get its design brief, make the work with only those values, then check the result against the brief.
Return: the work, the service page link, and a list of values the brief did not have.
Never invent a missing value.
```

**c. Marketplace plugin.** Same folder as section 1. The Grok Build manifest alternative is `.cursor-plugin/plugin.json` with `name` required and `description`, `version`, `author`, `homepage`, `repository`, `license`, `keywords`, `logo`, `skills`, `mcpServers` optional [first-party: [reference](https://docs.grok.com/build/agents-window/reference/plugins.md)]. A root `plugin.json` is accepted instead, so `.cursor-plugin/plugin.json` is optional.

**Where it lives matters.** The submission takes a repository link, and our folder would sit inside a larger repository. Two ways out:

1. Add `.cursor-plugin/marketplace.json` at the repository root, with `name`, `owner.name` and `plugins: [{ "name": "oh-my-design", "source": "agent-plugin" }]` [field names first-party]. The docs then look for `agent-plugin/.cursor-plugin/plugin.json`; whether a root `plugin.json` is enough in that layout is not stated, so include both.
2. Put the package in its own small public repository. **Recommended:** it also suits Claude's bundle and keeps our main repository out of vendor reviews.

**d. Plugin page.** Shape is `https://x.ai/bot/plugin/<plugin-id>` [first-party: [deep links](https://docs.grok.com/grok-bot/deep-links.md)]. I found no statement that a marketplace listing also creates a Grok Bot page or an id. Treat as unknown.

### 3.2 What the user does: 3 steps

1. Grok Bot에게 말해요. `https://oh-my-design.kr/api/mcp 를 oh-my-design이라는 이름의 MCP 서버로 추가해 줘. 로그인은 없어.`
2. 다음 메시지에서 바로 시켜요. `oh-my-design에서 당근 디자인 요약을 받아서, 우리 동네 벼룩시장 안내 페이지를 만들어 줘.`
3. 마음에 들면 위의 스킬 저장 문장을 보내요. 다음부터는 이름만 불러도 돼요.

Tools are ready "from your next message" [first-party], which is why step 2 is separate. By hand on desktop it is 5 steps: **Connect apps** → **Add a custom connector** → name and type → server URL → **Add plugin**.

### 3.3 Jobs (proposals)

| Job | Exact message | Calls | Comes back | What could go wrong |
|---|---|---|---|---|
| **Shareable page.** Pages hold text, tables and charts "in your brand's colors", and share by link | `이번 달 매출 표로 한 페이지 보고서를 만들어 줘. 색과 글자는 oh-my-design의 토스 요약만 써. 링크로 보낼 거야.` | `get_design_brief` toss | Brief | **"Images linked from other websites don't show"** on pages, so a logo or screen by URL fails. Only the **Anyone with the link** setting opens without sign-in [first-party: [pages](https://docs.grok.com/grok-bot/pages.md), [sharing](https://docs.grok.com/grok-bot/make-and-share-a-page.md)] |
| **Slides.** Lists "a slide deck with speaker notes" as a result [first-party: [files](https://docs.grok.com/grok-bot/files-and-results.md)] | `투자자용 8장짜리 슬라이드와 발표 메모를 만들어 줘. 스타일은 29CM 요약을 따르고, 마지막 장에 쓴 색 값을 적어 줘.` | `get_design_brief` 29cm, use "slides" | Brief ordered for slides | Brand fonts are often not installable; the deck will use a substitute and should say so |
| **Style comparison that stays current** | `토스, 당근, 29CM의 버튼 모서리와 대표색을 한 페이지에 비교해 줘. 매달 1일에 다시 확인해서 바뀐 것만 표시해.` | `compare_references` | Side-by-side values, gaps marked absent | Our values change only when we re-measure, so most months show no change |

Do not promote its video tool for this: the docs say it is not for title cards or "anything that needs exact text, timing, or brand assets" [first-party].

### 3.4 Rich answers

Yes, the best documented of the five. Remote servers can show `ui://` cards inline: HTML up to **8 MiB**, full width, grows to its height, sandboxed, inline only [first-party: [MCP support](https://docs.grok.com/grok-bot/mcp.md)]. Plain image results from a tool are not mentioned there.

### 3.5 Submission

- Connector and skill: none.
- Marketplace: the owner submits a **public** repository link at [cursor.com/marketplace/publish](https://cursor.com/marketplace/publish). Plugins must be open source, are reviewed by hand, and every update is reviewed again. Needs a README and local testing. Review time not stated [first-party].
- Users need a paid Grok plan or seat, or the free trial: a usage credit with a 7-day window [first-party: [FAQ](https://docs.grok.com/grok-bot/faq.md)].

## 4. Muse

### 4.1 Package

**a. Custom connector, made by chat.** Meta documents asking Muse to create one and says it does not review them [first-party: [Connectors](https://www.meta.com/help/superintelligence/1687253048996149/)]. No file exists; this message is the package:

```text
oh-my-design이라는 커넥터를 만들어 줘.
주소: https://oh-my-design.kr/api/mcp
방식: 원격 MCP 서버, streamable HTTP, 로그인 없음, 읽기 전용
공식 MCP SDK로 연결해서 도구 목록을 보여 주고, search_references에 "차분한 금융 앱"을 넣어 결과를 보여 줘.
잘 되면 다음 대화에서도 쓸 수 있게 저장해 줘.
연결이 안 되면 https://oh-my-design.kr/agents.md 를 읽고 거기 적힌 주소로 해 줘.
```

**b. Skill.** Sources conflict. The help page says skills "are developed by Meta" and need no installing, with no import route [first-party: [skills](https://www.meta.com/help/superintelligence/2797651547267109/)]. Meta's engineering post says the VM is for "developing custom skills" [first-party: [security post](https://muse.ai/blog/security-and-safety-for-ai-agents-our-approach-with-muse)], and one vendor reports that Muse saved its MCP connection as a skill [third-party: [Parallel](https://parallel.ai/articles/meta-muse-custom-integrations.md)]. So say "저장해 줘", not "스킬을 설치하세요".

**c. Muse Code.** `~/.config/muse/settings.json`:

```json
{
  "schema_version": 1,
  "mcp_servers": {
    "oh-my-design": {
      "transport": "streamable_http",
      "url": "https://oh-my-design.kr/api/mcp",
      "enabled": true,
      "mode": "optional"
    }
  }
}
```

`schema_version` must be 1, or every command fails. `mode` defaults to `required`, which aborts the run if our server is down, so `optional` matters [first-party: [configuration](https://dev.meta.ai/docs/muse-code/configuration), [extending](https://dev.meta.ai/docs/muse-code/extending)]. The value `true` for `enabled` is [inferred]. Skill: `muse skills install ./oh-my-design --scope user`; only a local path is documented.

### 4.2 What the user does: 3 steps

1. Muse 대화창에 위의 커넥터 문장을 붙여 넣어요.
2. 접속 허락을 물으면 주소가 `oh-my-design.kr`인지 보고 허용해요.
3. 바로 시켜요. `당근 느낌으로 동아리 회비 장부 Space를 만들어 줘.`

Step 2 is real: by default Muse asks before visiting "a website that is unfamiliar" [first-party: [approval](https://www.meta.com/help/superintelligence/1385290430137537/)].

### 4.3 Jobs (proposals)

| Job | Exact message | Calls | Comes back | What could go wrong |
|---|---|---|---|---|
| **A mini-app with a real look.** Spaces save entries and can be published for people without a Muse account | `동아리 회비를 적는 Space를 만들어 줘. 화면은 oh-my-design의 당근 요약을 따라 줘. 요약에 없는 값은 네가 정하고, 어떤 값을 네가 정했는지 알려 줘. 다 되면 공유 링크도 만들어 줘.` | `get_design_brief` karrot, `get_component_states` | Brief and measured states | The published copy does not update until **Sync updates** is chosen. A public page must not look like the brand's official one |
| **A finished document.** Meta says it makes "documents, PDFs, web pages" [first-party: [design post](https://muse.ai/blog/how-we-designed-muse)] | `우리 카페 메뉴판을 A4 PDF로 만들어 줘. 29CM처럼 큰 제목과 작은 설명의 대비가 뚜렷하게. 쓴 색 값을 마지막에 적어 줘.` | `get_design_brief` 29cm | Brief | Our sizes are screen pixels, not print millimetres |
| **A remembered style** | `앞으로 내가 만드는 문서는 이 요약을 기본 스타일로 기억해 줘: oh-my-design의 토스.` | `get_design_brief` toss | Brief | Whether it recalls exact values later is [untested]. Ask it to store the page address too |

### 4.4 Rich answers

Nothing found about MCP Apps cards or tool images in Muse. Assume text only. Because Muse builds pages itself, a Space can take the place of a card.

### 4.5 Submission

Not recommended now. [platform.muse.ai](https://platform.muse.ai/docs) wants business verification, a data questionnaire and a permanent test account, and says a wrapper around public pages is "not enough" [first-party]. The chat route needs no approval. If it is tried later, the owner needs business papers and a Meta login, and the name may not contain "Muse" or "Meta". No review time is stated.

## 5. Pickle

### 5.1 Package

There is none. What Pickle can do, from its own help:

| Ability | What it means for us | Source |
|---|---|---|
| "실제 웹 브라우저로 사람처럼" works on sites | Can open `/karrot/brief.md` or the item page. Showing raw Markdown is [untested] | [tasks](https://pickle.com/help/tasks/delegate) |
| Runs commands while working | An exact GET is plausible. Running one the user dictates is [untested] | [secrets](https://pickle.com/help/connect/save-secret) |
| Repeats daily, weekly or monthly | Routines exist. Each run uses the daily limit | [scheduled](https://pickle.com/help/tasks/scheduled) |
| Remembers, and the user can edit memories | A short style can be kept | [overview](https://pickle.com/help/start/what-is-pickle) |
| Phones places the web cannot reach; the record stays in 추가 대화 | Can read exact values to a shop. Calls per day are capped, number not stated | [calls](https://pickle.com/help/chat/other-chats) |
| Takes photos and files; keeps them in 보관함 | A downloaded brief can be attached | [layout](https://pickle.com/help/start/app-layout) |

**Exact GET** (address planned, not live until the branch ships):

```text
curl -s "https://oh-my-design.kr/karrot/brief.md?lang=ko"
```

Live today, but long: `https://oh-my-design.kr/karrot/design.md`.

### 5.2 What the user does: 2 steps

1. 피클 기본 채팅에 붙여 넣어요. `https://oh-my-design.kr/karrot/brief.md?lang=ko 를 열어서 읽어 줘. 앞으로 "당근 느낌"이라고 하면 이 값을 써. 주소도 같이 기억해 줘.`
2. 일을 시켜요. `당근 느낌으로 벼룩시장 안내 문자 문구랑 포스터 주문서를 써 줘.`

To ask for a real connection: 나의 피클 → 연결된 앱 및 서비스 → 연결 추가 → search `oh-my-design` → tap 연결 추가. It only sends the Pickle a message that you want it [first-party: [connections](https://pickle.com/help/connect/add-connection)].

### 5.3 Jobs (proposals)

| Job | Exact message | Calls | Comes back | What could go wrong |
|---|---|---|---|---|
| **Phone a sign or print shop** | `https://oh-my-design.kr/karrot/brief.md?lang=ko 를 참고해서 A2 포스터 20장 견적을 동네 인쇄소 세 곳에 전화로 물어봐 줘. 색은 화면용 값이라 인쇄 색은 교정을 보고 맞추고 싶다고 말해 줘. 주문은 하지 말고 가격과 납기만 정리해 줘.` | `GET /karrot/brief.md?lang=ko` | Short brief with colour codes | **Our colours are screen values.** We hold no CMYK, Pantone or millimetre sizes, and Pickle must not make them up. A colour code read aloud is easily misheard, so send it by text or file as well. Do not ask for the brand's logo to be printed |
| **Order form to send** | `위 요약으로 간판 가게에 보낼 주문 요청서를 써 줘. 색 값, 글자 굵기, 모서리 느낌을 표로 넣고, 모르는 값은 "가게와 상의"라고 적어 줘.` | same | same | It may fill gaps, so the last clause matters |
| **Monthly check** | `매달 1일에 https://oh-my-design.kr/karrot/brief.md?lang=ko 를 다시 읽고, 색이나 버튼 값이 지난번과 달라졌으면 알려 줘.` | same | same | Skipped if that day's limit is already used [first-party] |

### 5.4 Rich answers

Nothing documented. It sends photos and results in chat, but no page describes cards from an outside service. Plan on text.

### 5.5 Submission

No form or public criteria found; a directory says services apply to Pickle [third-party: [crosswalk](https://crosswalk.to/agents/pickle)]. Only the owner should write to the contact address on Pickle's help page. In hand: a one-paragraph description, the GET addresses, the no-login fact and a real result from the hand test.

## 6. Claude and Duet

### 6.1 Package

**a. Connector listing.** Fields and limits are from the [submission steps](https://claude.com/docs/connectors/building/submission.md) [first-party].

| Field | Draft |
|---|---|
| Server URL | `<value-only MCP address, to build>` |
| Server name (100) | `oh-my-design` |
| One-liner (200) | `Search measured design values from real products (colours, type, buttons, spacing), with the source of each value.` (114) |
| Description (2,000) | The `longDescription` in 2.1 (768) |
| Korean description | No field for it is mentioned. For our own page use the text below |
| Categories (1 to 5) | List not confirmed; pick design-related ones in the portal |
| Documentation URL | A connector page, still to build |
| Privacy URL | `https://oh-my-design.kr/privacy` |
| Slug | `oh-my-design`. Permanent once published |
| Authentication | Not required |
| Data handling | Own API, no health data, no sponsored content |
| Reads or writes | Reads |

Korean text for our page:

> oh-my-design은 실제 서비스에서 잰 디자인 값을 에이전트에게 건네줍니다. 한국, 일본, 대만 서비스가 많습니다.
>
> 화면, 슬라이드, 포스터, 문서를 만들 때 실제 서비스의 느낌을 따르고 싶으면 쓰세요. 분위기나 분야로 서비스를 찾고, 짧은 디자인 요약(색, 글자, 버튼, 모서리, 지킬 점)을 받고, 값마다 출처를 확인하고, 여러 서비스를 나란히 비교할 수 있습니다.
>
> 값은 공개된 화면과 공식 문서에서 가져옵니다. 재지 못한 값은 지어내지 않고 없다고 알려 줍니다. 읽기 전용이라 그림을 만들거나 파일을 바꾸지 않고, 계정도 필요 없습니다. 소개한 회사와 제휴하거나 보증받은 것이 아니며, 이름과 상표는 각 회사의 것입니다.

**b. Plugin bundle.** `.claude-plugin/plugin.json`:

```json
{
  "name": "oh-my-design",
  "displayName": "oh-my-design",
  "version": "1.0.0",
  "description": "Measured design values from real products, for pages, slides, documents and app screens.",
  "author": {
    "name": "oh-my-design",
    "url": "https://oh-my-design.kr"
  },
  "license": "MIT"
}
```

`.mcp.json`:

```json
{
  "mcpServers": {
    "oh-my-design": {
      "type": "http",
      "url": "<value-only MCP address, to build>"
    }
  }
}
```

The skill is the shared one. The connector listing and this bundle must use **the same** value-only address. Anthropic advises submitting both: the server as a connector, then the bundle pointing at the same URL [first-party: [publish](https://claude.com/docs/directory/publish.md)].

### 6.2 What the user does

**Today: 4 steps.**

1. 이 링크를 눌러요: `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=oh-my-design&connectorUrl=https%3A%2F%2Foh-my-design.kr%2Fapi%2Fmcp`
2. 이름과 주소가 채워진 창에서 **계속**을 눌러요.
3. 로그인 방식은 **로그인 없음**으로 두고 추가해요.
4. 새 대화에서 말해요. `oh-my-design에서 토스 요약을 받아서 이 표를 한 장짜리 보고서로 꾸며 줘.`

The prefilled link is documented [first-party: [install link](https://claude.com/docs/connectors/building/directory-vs-custom.md)]; I did not click ours. The Korean button names are my wording, not checked against the app. A Free account may add only one custom connector.

**After listing: 3 steps** (open, connect, ask). **Duet: 0 extra steps**: it carries over the account's connected apps and skills [first-party: [Duet](https://claude.com/resources/articles/claude-duet)].

### 6.3 Jobs (proposals)

| Job | Exact message | Calls | Comes back | What could go wrong |
|---|---|---|---|---|
| **Compare before choosing** | `토스, 당근, 29CM의 버튼과 글자 크기를 나란히 놓고, 노인 대상 예약 화면에 어느 쪽 값이 맞을지 이유와 함께 골라 줘.` | `compare_references` | Values side by side, no score | The choice is Claude's opinion, not our data. The answer should separate the two |
| **Duet: prototype overnight.** Anthropic lists prototyping and web apps among its tasks [first-party] | `내일 아침까지 동네 세탁소 예약 화면 시안을 만들어 줘. 당근 요약의 값만 쓰고, 빠진 값은 목록으로 남겨 줘.` | `get_design_brief`, `get_component_states` karrot | Brief and measured states | Uses the same plan limits as the rest of Claude |
| **Claude Code: apply to a repo** | `oh-my-design의 linear.app 버튼 값으로 이 프로젝트의 버튼을 고쳐 줘. 올림, 눌림, 초점까지 넣고 출처를 주석으로 남겨.` | `get_component_states` linear.app | Measured button and its states | Do not use `colors.primary` for this: on Linear it differs from the measured button. Claude Code limits results to 25,000 tokens by default |

### 6.4 Rich answers

- **Tool images: yes**, "image-based tool results" are supported [first-party: [building](https://claude.com/docs/connectors/building/index.md)]. Size cap for one image not stated. Whole result: about 150,000 characters in the apps, 25,000 tokens in Claude Code. How an image counts toward these is not stated.
- **Cards: yes** in Claude, MCP Apps. For Duet: not stated. Inline card: at most 2 actions and 4 to 5 data points, no inner scrolling. Carousel: 3 to 8 items with image, title and up to 3 lines [first-party: [design](https://claude.com/docs/connectors/building/mcp-apps/design-guidelines.md)]. Submitting an app adds 3 to 5 PNG screenshots at least 1,000 px wide.
- Sending files works only through a listed connector with approved hosts [first-party: [files](https://claude.com/docs/connectors/building/files.md)].

### 6.5 Submission

- **Who:** the owner, from a paid Claude account, at [claude.ai/directory/manage](https://claude.ai/directory/manage).
- **In hand:** tool titles and hints live, documentation page, support contact, icon, every tool tried once by hand in Claude, seven policy confirmations. For the bundle: a GitHub account that can push to the repository, which must be public at launch.
- **Review:** an automatic scan, then by default approved as a **Community** connector, which the owner publishes. Verified review is Anthropic's choice. Time "isn't fixed" [first-party].

**This is the lightest listing of all and should go first**, once the terms and the address are settled.

## 7. Summary

| Agent | Package | Steps for the user | Blocked on us | Blocked on the owner |
|---|---|---|---|---|
| **Claude, Duet** | Listing fields, then a bundle | 4 today, 3 listed, 0 extra for Duet | Titles and hints, value-only address, connector page, per-IP limit (Claude also calls from shared published addresses) | `/terms` text, submit, seven confirmations |
| **ChatGPT, Codex, dots** | ZIP: `plugin.json`, `mcp.json`, skill, icons | 6 today, 3 listed, plus 1 for a dot | Brief tool, value-only address, support page, test cases run, domain token file | `/terms` text, identity check, video, submit |
| **Grok Bot** | One sentence, one skill message; later the shared folder | 3 | Per-IP limit: Grok Bot calls from published shared addresses | Limit change; marketplace submission |
| **Muse, Muse Code** | One message; one settings file | 3 | `/agents.md` as a fallback | Hand test on a real account |
| **Pickle** | None: address and sentence | 2 | `/<id>/brief.md` live, readable in a browser | Hand test; writing to Pickle |

**Suggested order:** ship the server branch → fix `/terms` and add a connector page with a support contact → owner tests Grok Bot, Muse and Pickle → submit to Claude → submit to OpenAI → marketplace.

**Decisions for the owner**

1. New wording for `/terms` (English and Korean): the connector is offered again.
2. A separate value-only address for listings. I recommend it; the alternative is to submit everything and risk rejection over screens and logos. Rule 3.5.a on scraping applies to both, so be ready to explain how values are collected.
3. Which verified name appears as the publisher.

**A gap in `/privacy`.** OpenAI wants data categories, purposes, recipients, retention and user controls. The page covers all five in some form, and has a connector section (lines 120 to 128). That section says search text is not stored, but does not mention hosting logs. Whether our host keeps request logs, and for how long, is worth checking before submission. I did not check it.

## Not verified

- No package was built, validated, uploaded or installed. The JSON parses and the character limits were counted; no vendor's checker was run.
- Tool and address names from the unfinished server branch (still uncommitted at the last look).
- Which ChatGPT plans may add a custom MCP server.
- Whether Muse Spaces works in Korea.
- Whether an unlisted ChatGPT plugin reaches a dot; whether a marketplace listing gives a Grok Bot page; whether Grok Bot accepts a server with no sign-in.
- Whether Muse keeps a connector or skill between conversations, and how it handles our server.
- Whether Pickle runs a dictated command, opens `text/markdown`, or reads colour codes correctly on a call.
- Category lists for OpenAI and Claude, all review times, image byte limits in every client.
- Whether reviewers would really object to screens or logos. The rules allow that reading; no case was found.
- Korean labels inside Claude, ChatGPT and Grok Bot are translations by me, not copied from the apps.
- Web calls this round: 44 to vendor sites, plus 4 test calls to our own server.
