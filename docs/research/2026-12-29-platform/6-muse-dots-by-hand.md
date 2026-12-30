# Muse and dots with our server, by hand (2026-12-29)

Status: **Muse and dots both work, screens and pictures** (16:25, in the Aside browser, which the owner opened for it).

Why Claude Code's own computer use is missing in this session, two separate reasons:
1. The session runs in Code Mode (`CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1` in `~/.claude/settings.json`). The docs list computer use as unavailable there (code.claude.com/docs/en/code-mode, "Code Mode limitations"). With `0` in the shell of a new session it stays off.
2. The account signed in is on a Team plan with the role "user"; on Team, computer use is "Owner-enabled" (docs, feature availability). Whether the Owner has enabled it was not checked.

Aside instead: `aside mcp --computer-use --app Muse --app ChatGPT` starts and offers one `repl` tool limited to those two apps, but every call answers "Computer Use is turned off. Ask the user to turn it on in Aside, in Settings › Capabilities › Computer Use." (The state file says it was turned on at 14:36; at 15:17 it is off.) macOS permissions are not checked yet.

## What the server gives (read with curl at 15:11, raw answers in `baseline/`)

| Value | Server says |
|---|---|
| Product orange | #ff6f0f (box-button background, white text), hover and pressed #ff9e66 |
| Marketing orange | #ff6600 (marketing-primary, 36px high, radius 9999px, 14px / 500) |
| Text | #212124; muted #868b94; hairline #eaebee; background #f2f3f6; surface #f7f8fa |
| Button height | product: not given; marketing: 36px |
| Faces | `System` only; no named face |
| Radius | 6, 8, 9999px |
| Body | 16px / 400 / 150% |
| Logos | Karrot: combined.svg, symbol.svg. Toss: wordmark.svg, symbol.svg. All "company's own, no licence found" |

Server: oh-my-design 2.3.0, 13 tools, all marked read-only, about 1 to 2 s an answer. `agents.md` answers 200, 2,103 bytes.

## Muse (web, muse.ai in Aside, 15:20 to 15:27, by the main session)

Works. It writes its own connector to our server and keeps it.

| Step | What happened | Time | Allow clicks |
|---|---|---|---|
| 1. New side chat (채팅 및 사이드 채팅 열기, 새로운 사이드 채팅), paste our "first message" | Connector `custom.oh-my-design` and a skill made and saved; 13 tools seen; search for a calm finance app gave K bank, Klarna, Toss | 2 min 19 s | 10 |
| 2. Another new chat: 당근 느낌으로 중고 자전거를 파는 화면을 만들어 줘. oh-my-design에서 값을 가져와서 써 줘. | Used the saved connector without being told the address; made a phone screen that can be pressed | under 2 min | 10 |
| 3. Same chat: 당근이랑 토스 로고 줘 | Links to the right four SVG files, with the licence warning | under 1 min 45 s | 2 |

- **Right:** every value it named is the server's (K bank, Klarna, Toss in step 1; ten Karrot values in step 2).
- **Its own:** the green of the manner temperature, emoji as thumbnails, a made-up seller and text (it said the bicycle and the text were new).
- **Wrong:** Korean lines break inside words (부드/럽습니다, 드릴/게요).
- **Friction:** it asks again for every call: 한 번만 허용 / 이 사이트 항상 허용 / 거부. "Always" covers oh-my-design.kr and its subdomains. 22 clicks in all with "once".
- **Logos** show as link cards with a file name, not as a picture.

**Our page should say:** paste the first message; when it asks, check the address; 이 사이트 항상 허용 saves some ten clicks a task. After that, name oh-my-design in the request.
**Our server should:** put the Korean line-break rule (word-break: keep-all) in the brief of a Korean reference; offer a PNG beside each SVG, so a chat can show it (not tried).

Pictures: muse-1-connected.png, muse-2-karrot.png, muse-3-screen.png, muse-4-logos.png.

## Pictures (16:19, the same request to both)

oh-my-design에서 당근의 색과 분위기를 가져와서, 동네 벼룩시장을 알리는 세로 포스터를 이미지로 한 장 그려 줘. 글자는 “이번 주말, 동네 벼룩시장” 한 줄만 넣고 로고는 넣지 마.

| | Muse | dots |
|---|---|---|
| Time | under 3 min 40 s, 7 allow clicks | under 3 min 50 s, none |
| Words in the picture | right, on two lines | right, on one line |
| Colour | orange, near-black, white as told; greens and browns its own | the same |
| Logo | none, as asked | none, as asked |

One run each. The ChatGPT account is Pro and Muse's plan was not looked at, so this says nothing about free accounts. The orange is still the old #ff6f0f: feat/type-100 is not live.

## ChatGPT (dots), chatgpt.com in Aside, by the main session

The owner allowed the agreement and the button. Pro account, no developer mode needed. Steps as shown in Korean:
1. 플러그인 (left menu), 추가, 사용자 지정 MCP 서버 추가.
2. 이름 `oh-my-design`; 설명 optional; 연결: 서버 URL (not 터널) `https://oh-my-design.kr/api/mcp`; 인증: change OAuth to 인증 없음.
3. Tick 이해했으며 계속 진행하겠습니다, then 플러그인으로 생성 (takes some ten seconds).
4. A box opens: oh-my-design 연결. After that it is listed under the owner's name.
5. A dot has one running conversation, no new chat. It used the plugin at once, without being told where it is.

Asked: 당근 느낌으로 중고 자전거를 파는 화면을 만들어 줘. oh-my-design에서 값을 가져와서 써 줘. In about 4 min it made a private site (ChatGPT Sites) and checked it in a browser: #ff6f0f, #ffffff, #212124, radius 8px, body 16px, all as the server gives them. No question about each call. The site itself was not opened: it asks for a sign-in consent that is the owner's.

A plugin made this way belongs to the account that made it. To be found by others it goes through OpenAI's review as a ZIP that may hold the MCP entry and skills together (developers.openai.com/plugins/deploy/submission).

## "토요일 골목장", 2026-12-30 (for the launch film and the second article)

The same text went to both, one run each:

> 당근 느낌으로 동네 벼룩시장 ‘토요일 골목장’ 포스터를 이미지로 한 장 그려 줘. 디자인 값은 oh-my-design에서 가져와서 써 줘.
> 
> - 세로 4:5
> - 글자는 “토요일 골목장” 하나만, 아주 크게
> - 골목에 좌판이 늘어서고 이웃들이 물건을 고르는 장면
> - 우리는 당근과 상관없는 동네 모임이니까 당근 로고나 캐릭터는 넣지 마

- Muse, 07:49: the poster of the film. It looked the Karrot values up on our server first.
- dots, 12:12: ready within 4 min 40 s (looked at 2 min 5 s and at 4 min 39 s), no question about permission. Its answer: "최신 oh-my-design의 당근 오렌지(#FF6600)와 흰색·짙은 회색을 참고한 포스터입니다. 로고나 캐릭터 없이 골목장만의 분위기를 살렸어요."
- Oranges measured by scripts/blog/agent-pictures.py: Muse title #fb6100, Muse awning #fd7e21, dots awning #fc7020; ours #ff6600.
- Claude Code, same day: site and deck from one request in 305 s, the logos in a second one of 37 s (runs: ~/.omd-workers/video/together/runs).
