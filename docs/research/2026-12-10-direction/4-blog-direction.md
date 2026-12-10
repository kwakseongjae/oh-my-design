# Blog direction: article programme and article-page study

Date: 2026-12-10. Research only; nothing was built, drawn or changed. Every outside fact carries its URL and was checked on 2026-12-10 unless marked otherwise. No traffic numbers appear in this file (docs/CONTENT_TRACKING.md).

## Summary

1. The data-story rule and the owner's how-to list fit together as one form: **a how-to question answered with OmD's distribution** ("explainer with our data"). Typography, colour, spacing and radius can all be written that way today. A plain how-to (what a design token is, what the 8pt grid is, how to connect Figma MCP) already exists many times over and OmD adds nothing to it. "Nobody else has this" is not claimed anywhere below: two Korean DESIGN.md catalogs and one brand gallery were opened today (section 0) and none publishes cross-brand measured articles, but that is three sites, not a survey.
2. The strongest demand signal found is **Figma MCP limits and cost**: in Google autocomplete the first suffixes after "피그마 mcp", "figma mcp" (ko, ja, en) are limit, cost, free, connect, Claude Code. Figma's own documentation answers it in one table. OmD's angle is narrower than a setup guide: what to do when there is no Figma file to read, and what a repository file saves against a call limit.
3. "design.md" autocomplete in Korean reads like a description of this product ("design.md 모음 사이트", "design.md 한국", "design.md 사용법"). That is the nearest demand to what OmD holds.
4. The catalog supports articles today on **body size and line-height (KR 132 / 104 verified references), fonts (KR 78 named faces), button radius and height (394 / 376 verified), spacing scales (260), primary colour (344)**. It does not support letter-spacing outside the 67-service measurement, motion, or a Japanese typography piece (JP line-height n = 18).
5. A finding that can carry article 1: the catalog's median body line-height is 1.5 in Korea (n 104) and the US (n 41), and 7 of the 104 Korean values are 1.7 or more. That equals what KRDS specifies ("최소 150% 이상", every style at 150%; page opened today) and is below the 1.7 to 1.9 that Korean blog advice argues for (search summaries, pages not opened). Caveat: the catalog's "body" role is often list or navigation text, not article paragraphs. Japan (n 18) and Taiwan (n 11) are too few to state.
6. OmD's live article page sets its body at **14px / 1.625 in a 720px column**, about 51 Hangul characters a line. It is the smallest body among the pages whose size could be read; Toss Tech sets 17px / 1.6 in 700px (about 41 characters). site design.md already names a 17px reading body, but marks it "in code, outside the approval".
7. Three directions for the page are described in section 5: a reading page (type and width only), a data-story page (wide figures, answer box, brand links, method footer), and a notebook page (inline live specimens).

## 0. How the two forms fit

The queue's rule (docs/BLOG_ARTICLE_QUEUE.md) is one question x several brands x measured values. The owner's list adds typography, colour, spacing and practical posts such as Figma MCP. Sorted by what OmD can prove:

| Topic | Can OmD write it with its own evidence? (no equivalent found today) | Why |
|---|---|---|
| Body size, line-height | Yes | Frontmatter values for 274 verified references (132 Korean); per-service table for 67 Korean services. Existing guides give recommended numbers, not what ships. |
| Fonts per service | Yes | Named faces for 210 verified references, with evidence class (official, live, declared-only). Brand-font queries already reach the catalog (local Search Console pull, query topics only). |
| Brand colour, primary-action colour | Yes | Done once for Korea (185 services); the script runs on other countries and categories. |
| Button radius, height, pressed state | Yes | 394 verified references with a button radius, 376 with a height, 356 with a pressed state. |
| Spacing, 8pt grid | Probably | 260 verified references carry a spacing scale. How the scale was derived per reference has to be checked before any share is quoted. |
| Screens (empty, error, login, home) | Yes | 12 Korean services, 270 records, each at 390px and 1440px. |
| Figma MCP | Partly | Setup, tools and limits are Figma's documentation; many guides restate it. OmD's own part is the no-Figma-file case and a measured comparison, which needs a Figma account. |
| "What is typography / a design token / the 8pt grid" | No | Definition posts. Autocomplete shows the demand ("디자인 토큰이란", "デザイントークンとは"), and the first results are already full of them. |
| Colour psychology, "how to choose a brand colour" | No | Opinion pieces; OmD holds no evidence on choice, only on what was chosen. |
| Motion | Not yet | No motion tokens in frontmatter; 117 verified references mention a duration or easing value in prose, unparsed. |

Neighbours opened today, home pages only: getdesign.kr (the site of github.com/CaesiumY/ko-design-md) is a catalog of Korean brands, one DESIGN.md per brand, about 30 entries, each built from cited public sources with a "Known Gaps" section and a use-design-md skill; no articles were found on it. oppadu.com/ai/design-systems-site is a gallery of 326 mostly global brands with colour, region, font and industry filters and a count per colour family (blue 107 of 326), so a "which colour is most common" count already exists there for global brands. Neither shows computed-style measurements or cross-brand articles on the pages opened. The "Yes" cells above mean that, no more.

So the rule stays, with one addition: a how-to title is allowed when the answer is OmD's table. "한글 행간은 얼마로" is a how-to question; "132곳은 1.5로 낸다" is the data story that answers it.

## 1. Demand

### Method and limits

- Google autocomplete (suggestqueries.google.com, client=firefox, hl/gl set per language) and Naver autocomplete (ac.search.naver.com), 37 lookups. **These show that a phrase is typed and in what order it is suggested, not how often.** No volume number exists in this file.
- Nine web searches through the session's search tool, which leans towards English pages; it is not Naver or Google.co.kr. Result lists are a proxy for "what ranks".
- Query topics (not counts) from the repository's local Search Console pull, data/analytics/raw/gsc.json (90 days, gitignored).
- Velog, Brunch, Yozm, Zenn, Qiita and X/Threads popularity lists were not read (see Not verified).

### Korean (Google unless noted)

| Seed | Suggestions, in order | Reading |
|---|---|---|
| 피그마 mcp | 한도, 연결, 비용, 호출 한도, 클로드, 클로드 연결, 무료 한도, 연결 방법, 제한 | Limits and cost first, then connecting to Claude. Naver: 요금, 뜻, 연결방법. |
| figma mcp | 한도, 사용법, 연결, 호출 한도, 가격, server, 유료, claude, claude code | Same. |
| design.md | 사이트, 파일, github, 모음 사이트, 모음, 추천, 한국, 사용법, 란 | People look for a collection, a Korean one, and how to use it. |
| 클로드 코드 디자인 | 스킬, 스킬 추천, 플러그인, 시스템, 사용법, 플러그인 추천, mcp, 프롬프트, md | Skill and plugin recommendations. |
| 디자인 시스템 | 가이드, 사이트, md, 예시, 구축, ai, 모음, 피그마, 이란 | "md" and "모음" appear. On Naver the same seed returns lighting and furniture products, so Naver is a weak channel for this term. |
| 컬러 시스템 | 만들기, 사이트, 플러그인, 정리, 가이드, ui 컬러 시스템, 토스 컬러 시스템 | A brand-specific suffix (Toss). |
| 브랜드 컬러 | 팔레트, 가이드, 사이트, 정하기, 시스템, 추천, 의미 | Mostly choosing, not observing. |
| 행간 | 뜻, 행간 자간, 행간 160 | Thin as a bare word (dictionary senses dominate). "행간 160" is a concrete value query. |
| 자간 | 줄이기 단축키, 줄이기, 뜻 | Word-processor use; medical terms mixed in. |
| 폰트 크기 | 체감, mm, 단위, 단축키, pt | Print and office use. Naver's only suffix for "토스 폰트" is "토스 폰트 크기". |
| 디자인 토큰 | 이란, 뜻, 추출, 시스템, 네이밍, 피그마, 예시, json | Definition, then extraction and naming. |
| 8pt 그리드 | 8pt 그리드 시스템 | One suggestion. |
| 버튼 radius | 안드로이드 버튼 radius | Almost none. |
| ai 디자인 | 사이트, 프롬프트, 스킬, 툴, 프롬프트 예시, 참고 사이트, 특징 | Tools and prompts. |

Reading: bare typography words carry little designer intent in Korean search. Intent shows where a tool or a brand is named: Figma MCP, design.md, 클로드 코드, 토스. Titles should carry those words.

### Japanese (Google, hl=ja)

| Seed | Suggestions, in order |
|---|---|
| figma mcp | 無料, 料金, 使い方, 上限, claude code, できること, とは, codex, 制限 |
| デザインシステム | とは, デジタル庁, claude, 作り方, figma, 人気, 参考, おすすめ, ai |
| デザイントークン | とは, css, デザインシステム 違い, figma, 命名規則, 作り方, tailwind, w3c, 例 |
| ブランドカラー | とは, 一覧, 決め方, 配色, ギャラリー, 有名 |
| 字間 | とは, css, 調整, ベタとは, 字間 行間, 文字詰め 違い |
| 行間, フォントサイズ, 余白 デザイン | Idiom, office and print senses dominate; "余白 デザイン" returns books and posters. |

Reading: the Japanese list has two things the Korean list lacks: "一覧 / ギャラリー / 参考 / おすすめ" (lists of examples) and "デジタル庁" (the government system as the reference point). A measured list of Japanese services answers the first directly.

### English (Google, hl=en)

figma mcp: server, claude, claude code, limits, cost, rate limit, setup. design.md: files, github, examples, google, inspector, skill, generator, claude. design tokens: in figma, explained, examples, vs css variables. brand colors: generator, meaning, palette, hex codes.

### What already reaches the catalog

Topics of the queries in the local Search Console pull (no counts): brand name plus "design system", "font", "brand guidelines", "colour" or "design md" (Revolut, Toss, Monzo, Wise, Mercury, Linear and others); "ai slop design" and variants; "design.md" and "디자인 md 사이트"; bare hex codes; Korean ones such as "토스 컬러", "토스 컬러 시스템", "토스 디자인 가이드", "위버스 ui". The pattern is brand x property, which is the item page's job; an article earns its place when it compares brands on one property and links to those pages.

### What ranks for the main queries (search tool result lists)

- Korean typography guidance: KRDS typography page (opened: https://www.krds.go.kr/html/site/style/style_03.html ; body at least 16px, 17px as the default for Pretendard GOV, line-height at least 150% in relative units, its style table at 150%), Brunch series, wper.kr "한글 본문의 행간, 1.5로는 왜 부족한가" (not opened; the tool's summary: 1.7 or more for long text, 1.8 to 1.9 for long reading). OmD's own rule HG-4 (skills/hangul/references/rules.md) says body 1.5, long-form up to 1.6 to 1.7, and notes the 1.7 cap is a skill call.
- Japanese typography guidance: sevendex.com, fumufumuui.com, tantoma.com and others; summary: 16px, line-height 1.7 to 1.8 (some 1.4 to 1.6), about 35 to 40 characters a line, letter-spacing 0 to +0.05em. Pages not opened (fumufumuui.com was fetched but its text is script-rendered and was not read).
- Figma MCP: in Japanese at least nine setup-and-limits guides (bytech.jp, swaaab.co.jp, shift-ai.co.jp, a Qiita post and others). For the Korean query the tool returned only English pages; whether Korean guides are scarce or the tool simply prefers English is not verified.
- DESIGN.md: English explainers tie the format to Google Stitch and a google-labs-code/design.md repository; they disagree on whether an agent reads the file without being told. Not opened; the repository claim is not verified.
- Korean DESIGN.md catalogs seen in result lists: getdesign.kr, github.com/CaesiumY/ko-design-md, oppadu.com (opened afterwards; see section 0).

## 2. Figma MCP

Source for everything in this section unless marked: Figma developer documentation, https://developers.figma.com/docs/figma-mcp-server/ , /rate-limits-access/ and /tools-and-prompts/ , and https://help.figma.com/hc/en-us/articles/32132100833559 (all fetched 2026-12-10). These are Figma's own statements.

### State on 2026-12-10

- **Two servers.** Remote (recommended): https://mcp.figma.com/mcp , no desktop app, signs in with the Figma account, "the broadest set of features". Desktop: runs through the Figma desktop app, "intended for specific organization and enterprise needs", needs a Dev or Full seat on a paid plan. Figma for Government has the desktop server only.
- **Reads and writes.** It gives agents design context to generate code and "lets agents write native Figma content back to the canvas" (Figma Design, FigJam, Slides). Writing needs the remote server and, outside drafts, a Full seat.
- **Tools named in the documentation.** Read: get_design_context (the main one; React and Tailwind by default), get_metadata, get_screenshot, get_variable_defs, search_design_system, get_libraries, get_code_connect_map, get_comments, get_motion_context, download_assets, get_figjam, whoami and others. Write: use_figma, generate_figma_design ("turns live web UI into design layers"), html_to_figma, create_new_file, create_branch, add_code_connect_map, generate_image, send_code_to_figma and others. One MCP prompt: create_design_system_rules.
- **Code Connect** maps Figma components to code components so generated code reuses them; on Professional one framework is active at a time.
- **Other pieces.** Figma Make resources can be read as context and prompted (send_prompt uses AI credits). Figma Specs (figma-spec skill) is in open beta. Figma recommends installing its plugin or skills for the client; the client table lists Claude Code, Claude Desktop, Codex, Cursor, Copilot CLI, Gemini CLI and more.
- **Limits** (read tools only; "Figma may change rate limits at any time"):

| Seat | Starter | Professional | Organization | Enterprise |
|---|---|---|---|---|
| View, Collab | 20 per month | 20 per month | 20 per month | 20 per month |
| Full, Dev | not offered | 200 per day, 10 per minute | 200 per day, 15 per minute | 600 per day, 20 per minute |

Exempt tools include add_code_connect_map, create_new_file, generate_figma_design and whoami (Figma's list). generate_image, generate_vector_illustration and send_prompt use Figma AI credits. Some third-party guides still print 6 calls a month for View seats; the documentation says 20.

### Guides that exist and questions still asked

- Japanese: many (see section 1). Korean: not verified. English: many, most of them vendor blogs.
- Questions visible in autocomplete in all three languages: the limit, the price, whether it is free, how to connect it to Claude Code or Codex, what it can do.
- Setup commands that guides repeat (claude plugin install figma@claude-plugins-official; claude mcp add --transport http figma https://mcp.figma.com/mcp) come from third-party pages in the search results; the Claude-specific Figma help page was not opened. Not verified.

### Where OmD has an angle

| Angle | What OmD would show | Honest limit |
|---|---|---|
| No Figma file | Figma's server works "with Figma files you already have access to". For another company's product there is no file; a measured DESIGN.md is the substitute. | This is positioning, not new evidence. It is one paragraph and a table, not an article. |
| A file against a call limit | On a Starter plan or a View seat the budget is 20 read calls a month. Tokens kept in a repository file cost no calls. A post could count the read calls one screen takes with and without a DESIGN.md in the repository. | Needs a Figma account and a file to test on. Sign-in is the owner's. Without the test it is arithmetic on Figma's table. |
| Live site: Figma's capture against OmD's measurement | generate_figma_design turns a live page into design layers; OmD measures computed styles and states from the same page. Running both on one public page and listing what each keeps (states, tokens, fonts, layer structure) would be evidence nobody has published. | Needs the remote server, a client the feature supports and an account. The result may flatter neither side. |
| Two MCP servers side by side | OmD's server (search_references, get_reference, get_design_md, get_tokens, get_component_states, compare_references; web/src/lib/mcp/server.ts) returns reference values; Figma's returns the team's own file. A short recipe: reference from one, variables from the other. | A recipe post, generic unless it carries a recorded run. |
| create_design_system_rules against DESIGN.md | Figma's prompt writes a rules file from a Figma library; DESIGN.md is a rules file measured from the product. Compare the two for one brand that publishes a Figma library and is in the catalog. | Needs an account; depends on a public community file existing for the brand. |

Recommendation: do not publish a setup guide alone. Publish the limits table with the no-file and call-budget angle in Korean first (short), and decide separately whether to spend an account session on the capture comparison, which is the only part with new evidence.

## 3. Datasets the catalog holds today

### Method

A one-off script (Python, PyYAML) read the frontmatter of all 622 web/references/<id>/DESIGN.md files, joined country from web/src/data/registry.generated.ts and status from web/src/data/reference-quality.generated.ts, and counted fields. Counted 2026-12-10. The two scripts were copied into the repository by the lead on 2026-12-10 as `docs/research/2026-12-10-direction/scripts/count.py` (reads the frontmatter, writes rows.json: `python3 count.py <repo> <rows.json>`; argument order as in the file) and `count2.py` (counts from the rows). The rows file is not committed; it is regenerated by the first script. The numbers are a first look and must be rerun and reviewed before any article quotes them. Known simplifications: "body" is the frontmatter role named body or starting with body; "button" is the first component of type button in file order, not the primary-action rule of the colour article's compute.py; a pill is a radius of 50px or more.

Status of the 622: verified_v2 455, partial 86, legacy_snapshot 81. The published colour article used verified references only, so the table below does too. (That article counted 185 Korean verified references from a 2026-11-13 input; today's generated file gives 187.)

### Verified references carrying each value

| Value | KR | JP | TW | US | CN | HK | Other | All |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Verified references | 187 | 76 | 34 | 60 | 17 | 7 | 74 | 455 |
| Primary colour token (colors.primary) | 151 | 53 | 29 | 47 | 5 | 7 | 52 | 344 |
| Body role with a font size | 132 | 36 | 17 | 46 | 5 | 0 | 38 | 274 |
| Body line-height as a ratio | 104 | 18 | 11 | 41 | 1 | 0 | 10 | 185 |
| Body letter-spacing | 18 | 1 | 3 | 5 | 0 | 0 | 1 | 28 |
| Letter-spacing on any role | 81 | 7 | 5 | 27 | 1 | 1 | 4 | 126 |
| Three or more distinct type sizes | 164 | 53 | 23 | 41 | 13 | 4 | 21 | 319 |
| Named sans face (fonts.roles.sans) | 78 | 33 | 8 | 18 | 7 | 3 | 63 | 210 |
| Spacing scale, three or more values | 140 | 33 | 14 | 52 | 5 | 3 | 13 | 260 |
| Radius scale | 187 | 76 | 34 | 60 | 17 | 7 | 74 | 455 |
| Button with a radius | 169 | 65 | 27 | 45 | 13 | 7 | 68 | 394 |
| Button with a height | 163 | 62 | 29 | 36 | 10 | 7 | 69 | 376 |
| Button pressed state recorded | 157 | 60 | 24 | 35 | 11 | 7 | 62 | 356 |
| Button focus state recorded | 91 | 34 | 14 | 25 | 6 | 3 | 52 | 225 |
| A duration or easing value in prose (ms, cubic-bezier) | 52 | 28 | 7 | 12 | 5 | 1 | 12 | 117 |
| Capture bundle on this machine (artifacts/reference-evidence) | 143 | 17 | 12 | 45 | 4 | 0 | 5 | 226 |

Counting all 622 regardless of status the larger figures are: body size 435, line-height 338, spacing scale 423, button radius 556, button height 450.

### What the values look like (verified only; first look, not article-ready)

| | KR | JP | TW | US |
|---|---|---|---|---|
| Body size, median | 16px (n 132): 14px 29, 15px 9, 16px 71, 17px or more 12, under 14px 10 | 15.5px (n 36): 14px 14, 16px 18 | 16px (n 17) | 16px (n 46) |
| Body line-height, median (p25 to p75) | 1.5 (1.46 to 1.5), n 104; 7 at 1.7 or more | 1.5 (1.48 to 1.71), n 18; 5 at 1.7 or more | 1.5, n 11 | 1.5 (1.45 to 1.52), n 41 |
| Button height, median | 44px (n 163); 79 below 44px | 45px (n 62); 25 below 44px | 46px (n 29) | 44px (n 36) |
| Button radius: square 0 / 1-4 / 5-8 / 9-16 / 17-49 / pill | 22% / 15% / 27% / 11% / 12% / 13% (n 169) | 20% / 29% / 29% / 5% / 5% / 12% (n 65) | 30% / 15% / 22% / 11% / 11% / 11% (n 27) | 11% / 27% / 16% / 4% / 16% / 27% (n 45) |
| Spacing scales made only of multiples of 4 | 39 of 140 | 13 of 33 | 3 of 14 | 36 of 52 |
| Most common named sans | Pretendard family 45 of 78 (Pretendard 30, Variable 10, GOV 5), Noto Sans KR 4, Toss Product Sans 3 | Noto Sans JP 15 of 33 | Noto Sans TC 4 of 8 | no face named more than once in 18 |

Two cautions. The spacing row may reflect how scales were extracted rather than how teams design; check the derivation per reference first. The Korean line-height median matches skills/hangul/references/measured-67.md (median 1.5, n 53), which also warns that its "body" role is often list or navigation text, not article paragraphs.

### By topic

| Topic | Datasets | Supports an article today? |
|---|---|---|
| Typography | Frontmatter body size (KR 132, JP 36, TW 17, US 46 verified) and line-height (104 / 18 / 11 / 41); named faces (210 verified) with evidence classes in the fonts block; measured-67 (67 Korean services: font, body and heading size, line-height, letter-spacing, per-service table, captured 2026-07-11..13); the nine AI-written Japanese screens (PR #168); skills/hangul/references/eval-2026-09.md. | Korea: yes. Japan: size yes, line-height thin (18), letter-spacing no (1). A Japanese typography piece needs a new measurement; only 17 Japanese capture bundles are on this machine. |
| Colour | docs/research/2026-11-14-kr-brand-colours/ (compute.py, rows.json, tables.md, method.md, live contrast recheck): 185 Korean verified services, seven rules, JP 76 and TW 34 compared under one rule; primary token on 344 verified references; registry primaryColor on all 622. | Yes for any country or category with the existing script; Japan 53 to 76, Taiwan 29 to 34. |
| Spacing | Spacing scale on 260 verified references (KR 140, US 52, JP 33). | After a method check. |
| Components, radius | Radius scale on all 455 verified; a button with radius 394, height 376; component types across all 622: button 583, card 411, tab 282, input 256, badge 187, listItem 83, toggle 49, dialog 44, toast 28. | Yes for buttons. Cards, tabs and inputs are possible but unexamined. |
| Motion, states | Pressed state on 356 verified buttons, focus on 225; a duration or easing value in prose on 117; no motion block in any frontmatter (the registry type allows tokens.motion; this pattern found none in web/references). | States: yes after parsing the pressed and focus strings. Motion proper: no. |
| Screens | web/src/data/screens-public.generated.json (generated 2026-11-23): 12 Korean services, 270 records, 137 at 390px and 133 at 1440px. Types: 목록 56, 검색 결과 36, 홈 24, 이벤트 22, 오류 22, 상세 20, 고객센터 16, 로그인 15, 팝업 11, 지도 6, 카테고리 6, 회원가입 4 and others; 18 records are empty states. | Yes for home (24), error (22), search results and empty states (36 / 18), login (15). "137 screens" elsewhere in the project equals the 390px count; which unit the site shows was not checked. |

Not found by this count: a "## Proof" heading in any reference body (0 of 622 by heading pattern), and labelled font substitutes beyond 2 references (web/src/data/font-substitutes.generated.json also lists 2).

## 4. Proposed articles

Effort: S up to two days, M up to a week, L more than a week or needs a new measurement. "Best existing" is the strongest piece found today; "not opened" means it was seen in a result list and its content was not read. Japanese editions that link to item pages depend on PR #166 (Japanese item pages) and PR #168 (Japanese blog edition), both open.

| Rank | Working title (Korean) | Search question | Form | Dataset, brands | Editions | Effort | Why OmD's version; best existing piece |
|---:|---|---|---|---|---|---|---|
| **1** | 한글 본문은 몇 px, 행간은 얼마로: 한국 서비스 132곳이 실제로 쓰는 값 | 행간 자간 기준, 본문 폰트 크기, 행간 160, 토스 폰트 크기 | Explainer with our data | Frontmatter body size (132) and line-height (104), measured-67 for letter-spacing (67) | ko, then en | M (decide whether to re-measure the July capture) | Guides give recommended values; this gives what ships and names each service: median 1.5, which is KRDS's 150% and not the 1.7 to 1.9 of blog advice. Must say that the "body" role is often UI text. Best existing: KRDS typography, https://www.krds.go.kr/html/site/style/style_03.html (opened; a specification, not a survey). Already queue item 2. |
| **2** | 피그마 MCP 한도와 비용, 그리고 피그마 파일이 없을 때 | 피그마 mcp 한도 / 비용 / 연결 방법 / 클로드 | How-to, with OmD's part clearly separated | Figma's documentation; optional call-count test | ko, then ja | S without the test, M with it | The limits table in Korean with the date checked, plus the no-file case. Best existing: Figma's own page, https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/ (opened). Risk: generic if the test is skipped; limits change. |
| **3** | 한국 서비스는 어떤 폰트를 쓰나: 프리텐다드는 몇 곳인가 | 토스 폰트, (브랜드) 폰트, 프리텐다드 | Data story | Named faces KR 78 verified (Pretendard family 45), fonts block with evidence class; measured-67 (Pretendard 40 of 67) | ko, en | S to M | Brand-font queries already reach the catalog; one page that lists every service's face with its evidence class and links to each item page. Best existing: none found as a measured list; not searched specifically (not verified). |
| **4** | 日本のサービス76社のブランドカラーを数えた (일본 서비스 76곳의 브랜드 컬러) | ブランドカラー 一覧 / 有名 / 決め方 | Data story, Japanese readers first | compute.py on JP verified (76; primary token 53), three-country table already in tables.md | ja first, ko | S to M | Reuses the Korean article's method and figures; Japanese search asks for a list. Best existing: not searched in Japanese (not verified). |
| 5 | 日本のボタンは角が小さいのか: 日韓台米のボタン角丸と高さ (버튼 모서리와 높이, 4개국) | デザインシステム 参考, 버튼 radius | Data story, Japanese readers first | Button radius 394 verified (JP 65, KR 169, TW 27, US 45), height 376 | ja first, ko, en | M (switch to the primary-button rule) | Pill share: US 27%, KR 13%, JP 12%; non-pill median JP 4px, KR 6px. No cross-country count was found today; no search was run for one (not verified). |
| 6 | 토스 블루는 두 개다: 브랜드 색과 버튼 색이 다른 서비스들 | 토스 컬러 시스템, 토스 컬러, 브랜드 컬러 시스템 | Explainer with our data | Colour research rows (185); registry colour against measured primary | ko | S | A named, checkable difference between brand kit and product. Best existing: https://toss.tech/article/tds-color-system-update (opened; first-party, about Toss only). |
| 7 | 8pt 그리드, 실제로 지키는 곳은 몇 곳인가 | 8pt 그리드 시스템, 여백 간격 | Explainer with our data | Spacing scales, 260 verified (KR 140) | ko, en | M (method check first) | The pieces in today's result list explain the rule; none of their titles or summaries counts who follows it. Best existing: English explainers only in the result list, e.g. https://pixso.net/articles/8-point-grid-spacing-system/ (not opened). |
| 8 | 검색 결과가 없을 때 한국 앱은 무엇을 보여 주나 | 빈 화면 디자인, 검색 결과 없음 문구, empty state 예시 | Data story with screens | Screen archive: 18 empty-state records, 36 search-result records, 12 services | ko, ja | M | Real screens at two widths beside the Korean UX-writing rules of /hangul. Best existing: not searched (not verified). |
| 9 | 한국 서비스 12곳의 오류 화면과 문구 | 404 페이지 디자인, 에러 문구 | Data story with screens | Screen archive: 22 error records; skills/hangul/references/ux-writing.md | ko | M | Screens plus wording checked against stated rules. Best existing: not searched (not verified). |
| 10 | 한국 앱 12개의 홈 화면을 나란히 | 앱 홈 화면 디자인 레퍼런스 | Data story with screens | Screen archive: 24 home records | ko, ja | S to M | Queue item 5. The archive is live, so its precondition is met. |
| 11 | DESIGN.md를 에이전트는 정말 읽나: 파일만 둔 경우와 한 줄 적은 경우 | design.md 사용법, design.md란, 클로드 코드 디자인 md | How-to with a test | A small run on one repository, with and without the instruction line | ko, en | M (model runs; paid) | Guides disagree on auto-loading; a recorded test settles it. Best existing: English explainers (not opened). The site already has /what-is-design-md; do not duplicate it. |
| 12 | 핀테크 브랜드 컬러를 재 봤다 (English: Fintech brand colours, measured) | revolut / monzo / wise brand colours | Data story | compute.py on the fintech category | en | S | Queue item 3; brand-colour queries in English already reach the catalog. |
| 13 | 버튼을 누르면 무슨 일이 생기나: 356곳의 pressed 상태 | 버튼 인터랙션, pressed 상태 | Data story | Pressed state strings on 356 verified buttons (scale, opacity, colour) | ko, en | M to L (parse free text) | Ties to /omd-feel. Best existing: https://emilkowal.ski/ui/great-animations (opened; principles, no counts). |
| 14 | AI가 만든 한국어·일본어 화면은 아직도 틀리나 | AI 한국어 UI, AI 日本語 UI | Data story | Re-run of eval-2026-09 on current models | ko, ja | M (paid runs) | Queue item 4; follows the nine-screen Japanese post. |
| 15 | 디자인 토큰 이름, 회사들은 주 색을 뭐라고 부르나 | 디자인 토큰 네이밍, デザイントークン 命名規則 | Data story | Colour token names in frontmatter; missing-32.md | ko, ja | M | Only valid for references whose tokens come from a published design system; for measured references the names are OmD's. Best existing: https://blog.smartbank.co.jp/entry/2023/06/19/095816 and https://note.com/okamotomai/n/n198c894aea17 (both opened; single-company accounts). |

First four: 1, 2, 3, 4. Japanese-reader-first: 4 and 5. Screen archive: 8, 9, 10.

Why this order: 1 and 3 use data that is ready and titles that contain words people type; 2 is the owner's named topic and the clearest demand, kept short; 4 gives the Japanese edition a second post from an existing script. 6 is the cheapest of all and can replace any of the four if one stalls.

## 5. Article-page study

### Method and limits

Each page's HTML and up to eight of its stylesheets were fetched with plain HTTP and read as text. **Values are from stylesheets, not from a rendered page.** A headless browser was not used (the brief names plain HTTP; a question to the lead about the installed headless shell had no answer by the time of writing). Characters per line are estimates: column width / font size for Hangul and kana, column width / (0.5 x font size) for Latin. Mobile at 390px was not measured for any outside page. "Not resolved" means the rule was not found in the files fetched.

### Twelve pages

| Page (URL) | Text column | Body | Headings | Figures, code | Navigation aids | Meta, next read | Dark |
|---|---|---|---|---|---|---|---|
| Toss Tech, https://toss.tech/article/tds-color-system-update | max-width 740px, padding 20px: 700px. About 41 Hangul | 17px / 1.6, letter-spacing 0, #333d4b | Title 48px / 1.25, 700, keep-all. h2 30px / 1.55 bold | Cover 700px, 7:4, radius 12px. 15 figures, no figcaption. Live code editor (Sandpack) | A fixed element at bottom left; purpose not resolved | Author name 17px 600 with 14px grey line; related block present | No |
| Josh W. Comeau, https://www.joshwcomeau.com/css/interactive-guide-to-flexbox/ | Grid 1fr / 686px / 350px / 1fr: 686px text, 350px side column. About 76 Latin | 18px | Title 40px, weight 500 | Shiki with light and dark themes; block #e8f1fc, radius 6px, 64px below; a full-bleed class; 9 asides | Table of contents in the side column, label letter-spaced 2px | Not resolved | Yes |
| Emil Kowalski, https://emilkowal.ski/ui/great-animations | max-w 692px, padding 24px: 644px. About 80 Latin | Page default size (no size class on paragraphs), line-height 1.65, 26px between paragraphs, 90% opacity | h1 and h2 carry weight only (600, 550), no size class; h2 has an id and anchor link, scroll-margin 32px | Code: 12px radius, top and bottom border, full width on a phone; 5 videos | None | None found | Yes |
| Rauno Freiberg, https://rauno.me/craft/interaction-design | max-width 720px | 16px / 28px (1.75) | Same size as body (16px); 16 h3, no h2 | 50 images | None found | Not resolved | Not resolved |
| Vercel, https://vercel.com/blog/the-state-of-production-ai-in-2026 | 12-column grid, article 8 columns with an aside; a 640px max-width appears 16 times (element not identified) | 16px / 24px, 18px / 28px in a wide container | h1 40px / 48px, 600, -2.4px. h2 32px / 40px, 600, -1.28px | 17 figures, 5 blockquotes, 1 table; inline code in a bordered chip at 14px | Aside holds date and byline | Byline present | Yes |
| Figma, https://www.figma.com/blog/introducing-figma-mcp-server/ | Not resolved | 18px, 20px at a wider breakpoint; line-height 1.4; weight 330 | Not resolved | 4 figures with captions; a breakout-block class for wide figures; mono code at 16 to 18px | Table of contents and progress strings present | Date present; related block present | Not resolved |
| Linear, https://linear.app/now/how-we-redesigned-the-linear-ui | Centred prose block; title max-width 900px | Not resolved (59 stylesheets) | Not resolved | Not resolved | Not resolved | Not resolved | Not resolved |
| Stripe, https://stripe.com/blog/accessible-color-systems | Not resolved (per-component stylesheets) | Not resolved | Not resolved | 16 figures, 17 pictures, 1 video, 6 asides, footnotes | Not resolved | Author list with avatars; date; JSON-LD | Not resolved |
| note.com, https://note.com/okamotomai/n/n198c894aea17 | Padding 40px, 16px on a phone; width not resolved | Paragraph line-height 32px; size not resolved. Serif (Mincho) by default with a sans option, used here | h2 28px / 36px | 24 figures, 12 captions; quotes 14px; code 12px / 18px on #F5F8FA | None found | Date 12px; related block present | Yes |
| inSmartBank (Hatena Blog), https://blog.smartbank.co.jp/entry/2023/06/19/095816 | max-width 780px, padding 16px: 748px. About 47 kana with the tracking | 15px / 1.7, letter-spacing 0.05em | Not resolved | 9 code blocks (Prism), 6 figures with captions | None found | Date; related block present | No |
| Goodpatch Blog, https://goodpatch.com/blog/2026-12-knowledge-accumulation | 37.3rem, 40.3rem, 44.5rem by breakpoint (root size not resolved) plus 1.5rem padding; sidebar layout | line-height 2.0, Yu Gothic Pr6N web font, font-kerning none, page #f6f6f6 | h2 1.43rem, h3 1.25rem, 4rem above each | 16 images | Table of contents string present; sidebar | Date 0.91rem in a Latin grotesque; related block present | No |
| **OmD (live)**, https://blog.oh-my-design.kr/korean-brand-colors-measured | max-w-3xl 768px, padding 24px: 720px. About 51 Hangul. At 390px: padding 16px, 358px, about 25 Hangul (from the classes, not rendered) | **14px / 1.625**, ink #13131a at 85%, Wanted Sans Variable, keep-all | Title 30px, 36px from 640px, bold. h2 24px semibold with a bottom border. h3 18px | Figures as picture elements (10 in this post); 5 tables at 14px in a scrolling box; code 12px, no highlighting | None: headings have no ids | Date 11px mono uppercase, tag chips 10px; no author, no reading time; footer is one install-command card; no next read | No (light only since 2026-10-16) |

### What the set has in common

- Body 16 to 20px in Latin, 15 to 17px in Korean and Japanese; among the pages whose size was resolved, nothing below 15px except OmD.
- Text column 640 to 750px. Where a page is wider, the extra width holds a side column (Josh Comeau 350px, Vercel's aside, Goodpatch's sidebar), not longer lines.
- Japanese pages lead more: 1.7 (Hatena), 2.0 (Goodpatch, note's 32px lines). PR #168's 16px / 1.8 for OmD's Japanese posts sits inside that range.
- Two schools of heading: scaled (Toss 48/30, Vercel 40/32) and flat (Emil, Rauno: headings at body size, set apart by weight and space).
- Wide material leaves the column through a named class (full-bleed, breakout-block).
- Headings that can be linked (ids and anchors) on the pages that teach.

### OmD's page on the same dimensions (code: web/src/components/blog/post-view.tsx, web/src/components/markdown.tsx; live HTML agrees)

- The body comes from the shared Markdown renderer written for the item page's DESIGN.md pane: text-sm (14px), leading-relaxed. site design.md lists "Reading body 17px, 16px on a phone" for the item page with the status "In code, outside the approval"; the blog does not use it.
- 720px at 14px gives the longest line of the set in characters (about 51 Hangul; Toss about 41; Japanese guidance in the result lists says 35 to 40).
- h2 has a bottom border and the title is followed by a rule; design.md says "Separate by space and tone, not by lines".
- Sizes do not follow the approved scale (page title 40 / 32 / 28px, section heading 26 / 22px); the title is 30 / 36px.
- Links are Iris (text-primary). design.md keeps Iris for the main action and selected states; whether body links count is a question for the mock-ups.
- No heading ids, so no table of contents and no link to a section; the colour post has 12 h2.
- Tables and figures are limited to the text column; the colour post has 5 tables and 10 figures.
- The only footer is the CLI install card. The queue asks for ten or more item-page links per article and a link back from each item page; the template has no place for either.
- The live page already has the 13px figure caption and plain topic names ("데이터", "컬러") in place of raw tags. PR #168 (open) adds the Japanese post styles (16px / 1.8, no negative tracking, upright quotes). The local main branch is behind origin/main, so the live HTML, not local main, is the reference for everything in this list.

### Directions for the mock-ups (words only)

**A. Reading page.** Change type and width, add nothing. Body to the 17px reading body (16px on a phone) at 1.6 to 1.7 for Korean (the long-form range of /hangul rule HG-4; Toss Tech uses 1.6), keeping 16px / 1.8 for Japanese (kana rule JT-01); column narrowed to about 680px so a Korean line holds about 40 characters; title and section headings on the approved scale (40 / 32 / 28px and 26 / 22px, whole pixels); the h2 border and the rule under the title removed in favour of space; code to 14px with radius.inner; captions stay 13px. Links tested in ink with an underline against Iris. Smallest change, and it brings the page inside design.md. It needs the owner to approve the 17px reading body, which design.md marks as outside the approval.

**B. Data-story page.** A, plus the parts the article form needs. The answer first: a box under the title holding the one table or figure that answers the title's question. Figures and tables may run wider than the text, up to about 960px inside the 1360px page width, with radius.card. A side table of contents from 1280px built from heading ids. Brand names in the body and a closing strip reuse the service card to link item pages (the queue's ten links). A method footer in mono: measured date, repository path, script. Next read: two posts and the item pages named. One accent throughout: Iris only on the closing action. This is the direction that matches what the queue says an article is.

**C. Notebook page.** Headings at body size set apart by weight and space, no table of contents, 644 to 680px column, and live specimens in the text: the measured value shown working (a paragraph of Hangul that switches between 1.5 and 1.7, a row of real button radii, a swatch wall). Closest to the pages the owner measures the skills against, and the only direction that needs new interactive components; each specimen is its own mock-up and build. Suits one or two showcase articles, not every post.

A and B are not alternatives: B contains A. A reasonable sequence is A as the base for every post and B's parts added as the first data articles need them.

## 6. Process: what the mock-up rule covers

The rule (CLAUDE.md, 2026-11-30): still mock-ups, 2 to 3 options, on the report page; the owner confirms; build; desktop and 390px screenshots; preview; the owner's final confirmation; merge. No exception for another language edition.

| Change | Under the rule? |
|---|---|
| Article page restyle (any of A, B, C) | Yes |
| Blog index: layout, cards, topic chips, intro text | Yes |
| Any new page (topic page, series page, author page) | Yes |
| A new element in the template (table of contents, answer box, brand strip, method footer, next read, live specimen) | Yes, each one |
| Japanese or English edition styles | Yes; the rule names this case |
| Header or footer changes on the blog host | Yes |
| A new post in the existing template, text and tables only | No mock-up. Still needs the playbook's gate 5 (rendered at 1440 and 390 from the bytes to be published) and the owner's final approval, which the playbook keeps as the person's step |

Ambiguous, worth asking once:

1. **Figures and covers made for one post.** They are new pictures inside an existing template. Mock-up round, or shown once with the post's preview?
2. **Links from item pages back to an article** (queue rule). It is a visible change on the item page, the product's main surface, repeated for every article.
3. **A Markdown element used for the first time** (a callout, a wide table, a footnote). Template change or content?
4. **Applying the 17px reading body to the blog.** The value is in design.md but marked outside the approval.
5. **PR #168.** It changes the index (topic grid, home styles) and adds Japanese post styles. Whether its screens went through a mock-up round was not checked.
6. **The Open Graph card** for a post: seen outside the site, generated by a route.
7. **Fixes to a published post's wording or title** (the Baemin post's title and 11 sentences in the queue): content only, but the title shows on the index card.

## Options for the owner

| Option | What it is | Cost | Risk | One-day test |
|---|---|---|---|---|
| 1. One form, two entrances | Keep the data-story rule and allow how-to titles when the answer is OmD's table. Start with articles 1 and 3. No pure how-to posts. | Lowest: data exists; one script to commit, one brief each | Titles may still miss search; the July capture is five months old | Commit the counting script, produce the article 1 table with its rows and a filled seven-line brief; the owner reads the table and says go or re-measure |
| 2. Add a practical track, Figma MCP first | Option 1 plus short how-to posts where demand is clear, each with one measured part. Article 2 first. | S for the limits post; an account session (owner signs in) for the capture or call-count test | Generic without the test; Figma's limits change, so the post dates; a second track is how the queue stalled before | Write the Korean limits post from Figma's documentation only (no account) and stop; separately list the exact steps of the call-count test so the owner can judge the sign-in |
| 3. Page first | Restyle the article page (direction A as base, B's parts) before publishing more. | Mock-up round, build, preview, approval: about a week of elapsed time with the owner's two confirmations | Delays articles again; a nicer page does not bring readers by itself | Three still mock-ups of the published colour article at 1440 and 390: A, B, and A with the answer box only; nothing built |
| 4. Japanese readers next | After PR #166 and #168 merge, run article 4 (Japanese brand colours) as the second Japanese post, then 5. | S to M; depends on two open PRs | No native reviewer (model review plus one cross-check is the standing rule); Japanese item pages cover verified references only | Run compute.py on the 76 Japanese verified references and read the tables; no writing |

Recommendation: option 1 now, with option 3's one-day test run beside it, since the mock-ups block nothing. Take option 2's limits post only as a short piece and decide on the account test after seeing its steps. Option 4 follows the two PRs.

## Not verified

- Search volume for any term. Autocomplete shows presence and order only.
- Whether Korean-language Figma MCP guides are scarce; the search tool returned English pages for the Korean query and Naver results were not read.
- Popular posts on Velog, Brunch, Yozm (the design list page loaded but its article links were not extracted), Toss Tech's index, Kakao, Naver and LINE blogs, Zenn, Qiita, and anything on X or Threads.
- The content of every page marked "not opened", including wper.kr, the Japanese typography guides and the DESIGN.md explainers. Statements about them come from the search tool's summaries. getdesign.kr, ko-design-md and oppadu were opened at their home pages only: entry counts are read from those pages ("about 30" is the highest entry number shown), and "no articles" means no blog link was found there.
- The google-labs-code/design.md repository, Google Stitch's use of DESIGN.md, and whether agents load the file without an instruction.
- Claude Code setup commands for Figma MCP (third-party pages only), and Figma's "Connect Claude to Figma" help page.
- Whether Figma's rate limit attaches to the user or to the team that owns the file (a third-party claim).
- Every article-page value as rendered: all are read from stylesheets. Not resolved at all: Linear, Stripe, Figma's column width, note.com's body size and column, Goodpatch's root font size. No outside page was checked at 390px. Dark-mode entries rest on the presence of a prefers-color-scheme rule or a theme attribute, not on seeing the page.
- "Best existing piece" for articles 3, 4, 5, 8, 9 and 10: no search was run for them.
- The spacing-scale shares (how each reference's scale was derived), the button rows (first button in file order, not the primary action), and the JP, TW and US rows generally: computed today by an uncommitted script, not reviewed.
- Whether the '137 screens' figure used in the project means records at 390px or something else.
- Whether local main matches what is deployed; the live page was checked by fetching it, and it shows the 14px body and 768px column described above.

Requests made for this file: 37 autocomplete lookups, 9 searches, 26 page fetches and roughly 70 stylesheet files, which is over the brief's budget of about 45; the stylesheet downloads are most of the excess. The work also ran past the 25-minute box.
