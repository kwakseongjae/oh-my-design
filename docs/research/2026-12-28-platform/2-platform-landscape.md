# Platform landscape: what design platforms put in one place, how it is made, and what is open

Research note, 2026-12-28. Research only: nothing was installed, no account, key or paid call was used.

**Labels.** [first-party] = the vendor's own page, docs or repository, opened today. [third-party] = someone else's page. [untested] = plausible, nobody verified. [repo] = counted in this repository today. [repo note, date] = taken from an earlier OmD research note and **not re-opened today**. Vendor counts are self-reported.

**Method and its limits.** 57 page or API fetches by curl, plus 79 stylesheet downloads for section 6. That is over the brief's "about 50". No browser was used, so section 6 compares *declared CSS and served HTML*, not rendered values. Several sources named in the brief were never opened; they are listed under "Not verified".

## 0. Short answer

1. **shadcn.io's strength is the path, not the data.** One site holds 500 brand files, 6,241 blocks, 294k icons, templates and 22 MCP tools, and every page leads to "your agent installs it". The brand files are free; the agent delivery is Pro.
2. **It barely covers Asia.** About 23 of its 500 brands are Korean, Japanese or Chinese and none is Taiwanese; they are mostly global car and electronics names. No Toss, Kakao, Naver, Coupang, LINE, Mercari or Rakuten.
3. **Its values drift.** Linear's page background, body size, typeface and button shape are all wrong against today's CSS, and so is Stripe's button shape. OmD's Linear and Airbnb files match on the fields checked. OmD's Stripe file describes the docs site, not the stripe.com look people ask for.
4. **Volume is not an edge.** Refero Styles claims 2,000+ and getdesign.md 733. OmD's own ground is Asian services, keyboard-focus and pressed states, per-value evidence, and screens tied to a company's tokens. "Measured" alone is no longer unique: Brandfetch measures homepages, and @mozaika says it installs measured systems as shadcn themes.
5. **OmD can publish shadcn themes, but not by copying `colors.primary`.** Up to 378 of 622 references have the needed colour roles by name, and up to 137 also have a button, input and card. Both are upper bounds. OmD's own October note already proposed this registry.

## 1. shadcn.io in depth

### 1.1 Parts and how they connect

shadcn.io is an independent project, not the official shadcn/ui (its own llms.txt says so). [first-party: https://www.shadcn.io/llms.txt]

| Part | Holds | Free or Pro | Source |
|---|---|---|---|
| /design | 500 DESIGN.md files, 29 categories | Free, no account | https://www.shadcn.io/design |
| /blocks | 6,241 page sections, 56 categories | Previews free, code Pro | https://www.shadcn.io/blocks |
| /icons | 294k icons, 222 libraries, licence shown per library | Free account | https://www.shadcn.io/icons |
| /template | 14 premium and 215 community templates | Premium are Pro | https://www.shadcn.io/template |
| /prompts | 25 rules files, each with the path for five agent homes | Free | https://www.shadcn.io/prompts |
| /tools | 498 in-browser tools | Free | https://www.shadcn.io/tools |
| /mcp | 22 tools over HTTP; setup guides for 38 clients | Pro only (403 without it) | https://www.shadcn.io/mcp |
| Components | 173 components, 331 charts, 1,009 examples, six frameworks | Free account | llms.txt |

All rows [first-party]. Price: $99 a month, or $399 a year, per seat. The /license page still describes Individual, Team and Lifetime licences, with Individual non-commercial; that conflicts with the pricing block, which gives every Pro seat commercial use.

The parts are joined by navigation and one repeated offer, not by data. Every page carries the same Pro block and the same terminal demo (`search_blocks`, `get_block`, `npx shadcn add`). A brand page links to its categories, eight similar brands, and the shared menu. On the three brand pages checked I found no install command for that brand's theme and no blocks shown in that brand's look.

### 1.2 A brand page, section by section

Read on /design/stripe, with /design/linear and /design/airbnb fetched for their files. [first-party]

1. H1 "Stripe Inspired Design System", a one-sentence look, Download button.
2. Ten swatches, then a fact row: primary colour, typeface, shape, base radius, and token counts.
3. "About": byline ("Curated by Dov Azencot, updated May 12, 2026"), a source link, prose, five "What makes it distinct" points.
4. "Live at stripe.com": a scrollable full-page capture.
5. Colours grouped by role, type tokens as specimens, layout, radius, components.
6. The full body text, including Do's and Don'ts, Responsive Behavior and **Known Gaps**.
7. Similar brands, the Pro block, a brand FAQ.

### 1.3 The raw file

Served at `/design/<slug>/raw` as text/markdown; `/design/<slug>.md` returns 404. The format is Google Labs' DESIGN.md: YAML tokens, then prose. [first-party]

| File | Bytes | Tokens in the YAML | Tokens the file's own intro claims | Body sections |
|---|---|---|---|---|
| Stripe | 32,454 | 20 colours, 15 type, 15 components | 22, 16, 21 | 10 |
| Linear | 17,222 | 23 colours, 13 type, 21 components | 22, 14, 22 | 2 (Overview, Known Gaps) |
| Airbnb | 36,070 | 23 colours, 18 type, 33 components, 7 radii | 23, 18, 33, 9 radii | 8 |

About 14 KB of each file is front matter, and it includes SEO title, meta description and FAQ answers. An agent that loads the file loads that too. OmD's three equivalents are 14 to 15 KB each. [repo]

### 1.4 Regional coverage

Counted from the 500 slugs in https://www.shadcn.io/sitemap-design.xml. Rule: home country of the parent brand, by my own recognition of the name. [first-party list, my classification]

| Region | Count | Slugs |
|---|---|---|
| Korea | 5 | hyundai, kia, genesis (assumed to be the car brand), lg, samsung |
| Japan | 13 | acura, asics, honda, lexus, mazda, muji, nintendo, nissan, playstation, sony, subaru, toyota, uniqlo |
| China | 5 | deepseek, dji, minimax, tiktok, ugreen |
| Taiwan | 0 | |

Volvo and Polestar are left out although Chinese-owned. OmD holds KR 229, JP 93, TW 81, CN 17. [repo]

### 1.5 Evidence and accuracy claims

- Its FAQ says colours are sampled, type is measured and components are reverse-engineered from the public site, and calls the result an "interpretation". [first-party, https://www.shadcn.io/design]
- Files are checked against a schema when the site loads them. That tests the format, not the values.
- No per-value source, capture date, viewport or selector is shown on the pages checked. The Stripe file's Known Gaps admits that hover states and motion were not captured.

### 1.6 The 22 MCP tools

Discover and inspect: `list_components`, `search_components`, `search_demos`, `get_component`, `get_component_api`, `get_component_docs`, `get_demo`. Blocks: `list_blocks`, `search_blocks`, `get_block`, `plan_page`. Install: `get_install_command`, `get_install_plan`, `get_project_setup`. Icons: `list_icon_libraries`, `search_icons`, `get_icon`. Design and guides: `search_designs`, `get_design`, `search_templates`, `get_guide`. Account: `whoami`. [first-party, llms.txt]

- `search_designs` takes a query (brand, product type or colour), a category and a limit. It returns name, categories, description, a five-colour palette, slug and URL.
- `get_design` takes a slug and optional `sections`, for example `["tokens"]`. It returns the Markdown and a `next` field telling the agent to save it as DESIGN.md and then theme the components.
- `plan_page` turns a brief into a stack of blocks with alternatives.

**From brand page to build:** `search_designs`, `get_design`, save the file, map tokens to `--primary`, `--background`, `--foreground` and `--radius` by hand or by agent, then install blocks that inherit the theme. The mapping is left to the agent.

### 1.7 Compared with OmD

| shadcn.io does better | shadcn.io cannot claim |
|---|---|
| A next step on every page, and a `next` field in tool answers | Per-value evidence |
| A theming guide beside the file (`get_guide`); partial reads exist in OmD's MCP too | Measured hover and keyboard focus |
| Search by colour and by feel | Korean, Japanese and Taiwanese services |
| Something to install after the brand file | Currency: all three files checked say 2026-05-12 |
| A visible Known Gaps section and a page capture | Free agent delivery |

## 2. Others that combine two or more kinds

| Platform | Holds (self-reported) | Agent delivery | Price | Asia | Lacks | Label |
|---|---|---|---|---|---|---|
| getdesign.md | 733 DESIGN.md, 256 website, 84 app and 156 slide templates, 1,119 launch videos, 870 OG images; 200K+ sign-ups | MCP saves the DESIGN.md **and a theme** into the project; URL-to-DESIGN.md generator; canvas | Files free; Pro price not read | Korean interface; brand coverage not counted | Evidence per value (none seen) | [first-party] https://getdesign.md/ |
| VoltAgent/awesome-design-md | The repository behind getdesign.md; 147,411 stars | Copy | Free, MIT | Not counted | Same | [first-party] GitHub API |
| @webdesignhot/design-md-mcp | "400+ real-brand design systems" | npm MCP: list, get, search, diff, export, component resolution; v0.2.0, last published 2026-08-06 | MIT package | Not counted | Nearly five months without a release | [first-party] npm registry |
| Refero Styles | "2,000+ AI-readable design systems", beta | DESIGN.md per style, copy into five named tools; "Connect to your AI" | Not read | Not counted | Evidence per value (not seen) | [first-party] https://styles.refero.design/ |
| Refero (screens) | 145,000+ screens, 12,000+ flows | MCP on paid plans | $10 a month, yearly | Few Korean services | Tokens | [repo note, 2026-11-13] |
| Mobbin | "over 600,000 real product screens" | Hosted MCP on Pro and Team, unlimited during beta | Paid; $10 a month yearly on 2026-11-13 | Few Korean services on 2026-11-13 | Tokens, code | [first-party] https://mobbin.com/mcp |
| 21st.dev | Apps, sites, videos, components, themes, icons | "Eight agents"; MCP and CLI; a **Taste** store of saved items, each with a reason | Free: 2 unlocks a day; $10 per editor a month, yearly | Not seen | Brand tokens | [first-party] https://21st.dev/ |
| Open Design | 151 DESIGN.md packages, 100+ skills | Skills, CLI, MCP, 26 agent CLIs | Apache-2.0; paid cloud | README in 15 languages incl. Korean and Japanese | Evidence per value (not checked) | [first-party] https://github.com/nexu-io/open-design |
| Lazyweb | Now leads with AI-agent traffic analytics, plus "28K+ real A/B tests"; 281,000+ screens on 2026-11-13 | Not re-read | Not re-read | Not seen | Moving away from a gallery | [first-party] https://www.lazyweb.com/ |
| Brandfetch | Logos, colours, fonts and, with `designLanguage=true`, radius, shadow, spacing, layout, component styles and **button hover**, measured on the rendered homepage | APIs, MCP, pay per request ($0.10) | Logo API free to 1M requests a month | Not counted | Focus, pressed and disabled states (its docs say these are not measured), screens | [first-party] https://docs.brandfetch.com/brand-api/design-language.md |
| UIBowl | Korean apps, websites, games; filters by MAU, pattern, category, colour | MCP guide in its menu; Figma export | Membership, price not shown | **Korea is the focus** | Tokens, code | [first-party] https://uibowl.io/ |
| SANKOU! | Japanese websites, updated to 2026-12-24 | None seen | Free, with ads | **Japan only** | Tokens, agent access | [first-party] https://sankoudesign.com/ |
| Page Flows | Recorded user flows by task verb | Not checked | $99 a year | Not seen | Tokens | [repo note, 2026-12-10] |
| WWIT | Small Korean app archive, last post 2025-04 | None | Free | Korea | Upkeep | [repo note, 2026-11-13] |

What moved: **Brandfetch now measures homepage styling, including button hover**, which makes it the closest rival on method. 21st.dev has turned from a component shop into "save it and say why".

**No platform I opened combines Asian services, per-value evidence, interaction states and screens.** This is a finding about the pages above, not about the whole market.

## 3. Assets

### 3.1 What agents get wrong, and where they could fetch

The "usual failure" column is judgement [untested]. Licences and counts are [first-party] unless marked.

| Kind | Usual failure | Best open sources | Licence and access | Index or host |
|---|---|---|---|---|
| Icons | Mixed sets, invented paths, emoji as icons | Lucide (2,204), Tabler (7,027), Phosphor (9,072), Material Symbols (15,828) through Iconify: 296 sets, 626,980 icons | ISC, MIT, MIT, Apache-2.0. https://api.iconify.design/collections gives a licence for every set. Mixed: 59 sets CC-BY-4.0, 9 CC-BY-SA, 6 GPL, 1 non-commercial | Index |
| Latin and CJK fonts | A Latin face with no Hangul or kana, a silent system fallback | Fontsource API: 3,227 families; subset tags on 173 Korean, 115 Japanese, 37 Simplified and 23 Traditional Chinese | https://api.fontsource.org/v1/fonts. 3,157 are OFL-1.1; licence given per family | Index |
| Emoji | Platform emoji used as artwork | Noto Emoji, Fluent Emoji, Twemoji, OpenMoji, Tossface | See 3.3 | Index |
| 3D, HDRI, textures | Invented model URLs | Poly Haven | CC0: may be redistributed, even in a product. https://polyhaven.com/license | Index; hosting allowed |
| Gradients, shaders | One generic purple gradient | paper-design/shaders | Apache-2.0 (GitHub API). ShaderGradient shows no detected licence there | Index |
| Motion | Hand-written Lottie JSON | LottieFiles | Free to use and redistribute, but the licence gives **no right to compile the files into a similar or competing service**. https://lottiefiles.com/page/license | Link only |
| Logos | Redrawn or outdated marks | The company's own brand page, Simple Icons (3,478), Brandfetch | See 3.4 | Link to source |
| Photos, illustration, sound | Dead or random URLs | Not researched today | - | - |

### 3.2 CJK fonts

| Font | Scripts | Licence | Note |
|---|---|---|---|
| Pretendard | Korean, Latin; JP, Std and Gov editions | OFL-1.1, reserved font names (LICENSE read) | On Fontsource, type "other" |
| SUIT | Korean | OFL-1.1 (GitHub API) | "other"; repository quiet since 2024-07 |
| Wanted Sans | Korean, Latin | OFL-1.1 (GitHub API) | "other"; repository quiet since 2024-05 |
| Noto Sans KR, JP, SC, TC, HK | All | OFL-1.1 (Fontsource) | On Google Fonts |
| IBM Plex Sans KR, JP, SC, TC | All | OFL-1.1 (Fontsource) | KR and JP are type "google", SC and TC "other" |
| LINE Seed | Korean, Japanese, Traditional Chinese, Latin, Thai | OFL-1.1 (GitHub API) | JP is type "google"; KR and TW "other"; repository active 2026-11 |
| M PLUS, Zen Kaku Gothic New | Japanese | OFL-1.1 | On Google Fonts |
| LXGW WenKai (TC) | Chinese | OFL-1.1 | On Google Fonts |

"google" and "other" are Fontsource's `type` field. It matters because shadcn's font item supports only the `google` provider (section 4), so the three main Korean interface faces need another install route.

OmD today: 555 references have a `fonts` block, but only **8** carry font-face metadata with source and licence, and 2 name a measured substitute. [repo]

### 3.3 Emoji licences

- Twemoji: the GitHub API reports MIT, Iconify lists CC-BY-4.0. The sources conflict; follow the stricter one until the repository's artwork licence is read.
- Noto Emoji: the GitHub API reports OFL-1.1, Iconify Apache-2.0. Also unresolved.
- Fluent Emoji: MIT. OpenMoji: CC-BY-SA-4.0, so derived artwork must be shared alike.
- Tossface: the original may be used, bundled and redistributed with its notice. It may not be sold by itself, and unapproved modified versions are not allowed. [first-party: LICENSE in toss/tossface]

### 3.4 Logos

- **Simple Icons:** the project is CC0, but its disclaimer says individual icons may not be. It asks users to seek permission, links each brand's guidelines, and removes a mark on the company's request. [first-party: DISCLAIMER.md]
- **Brandfetch:** its licence does not cover the original logos, which stay with their owners. Logo API images must be hotlinked, other API data may be cached for 30 days, and self-hosting needs an Enterprise contract. [first-party: https://brandfetch.com/terms and docs]
- **What this means for OmD:** neither service gives a right to redistribute a company's mark. The public `web/public/brand-svg/` folder is a small landing subset that already keeps source, licence, usage note and risk tier per file. That record is the right shape. Publishing the full gallery would also need a removal contact and a link to each brand's guidelines, and is an owner decision. This is not legal advice.

## 4. Components and the shadcn registry

### 4.1 The format today

All [first-party], from https://ui.shadcn.com/docs/registry (registry-json, registry-item-json, namespace and mcp pages).

- **Types:** `registry:base` (entire design systems), `style`, `theme`, `font`, `block`, `component`, `ui`, `lib`, `hook`, `page`, `file`, `item`.
- **Theme values** go in `cssVars` under `theme`, `light` and `dark`; extra rules go in `css`. `docs` prints a message on install and `meta` takes any key.
- **Fonts:** `registry:font` has a `provider` field and today only `google` is supported.
- **Namespaces** are decentralised: `@name` maps to a URL template in `components.json`, with optional headers for private registries. A public GitHub repository can act as a registry with no setup.
- **MCP:** the official shadcn MCP server works with any registry that serves `registry.json` at its root.

### 4.2 Could OmD publish one item per reference?

Yes, as static JSON files. The limit is data. [repo]

| Readiness, by token name | References |
|---|---|
| All | 622 |
| Accent, canvas, text and border colours, plus radius | 378 (KR 143, US 64, TW 57, JP 56) |
| The same, plus a button | 360 |
| The same, plus button, input and card | 137 (KR 57, TW 29, US 28, JP 14) |
| Colours and radius, plus one button with **both** hover and a distinct focus recorded | 120 (KR 39, JP 23, US 13, TW 8) |

These counts match on names, so they are **upper bounds**.

**This is not a new idea here.** The 2026-10-13 trend note (`TRENDS.md` items 6 and line 177) already proposed an `@omd` registry of per-reference themes, and warned that **@mozaika** in the shadcn directory describes the same thing: design systems measured from real product UI, installed as shadcn themes, plus MCP. [repo note, 2026-10-13; not re-opened today] Also, `/r/<id>` on OmD's site already serves the raw DESIGN.md, so registry JSON needs another path or a `.json` rule beside it. [repo: `web/src/app/r/[id]/route.ts`]

Five rules decide whether an item is correct:

1. **Take `--primary` from the measured primary button, not from `colors.primary`.** OmD's Linear file has `primary: #5e6ad2` but `primary-action: #e5e5e6`, and the button is the second. Its Airbnb file calls Rausch "not an inferred fill for every CTA". Its Stripe file has no `primary`.
2. **Emit only what was measured.** A shadcn theme has more variables than OmD measures (chart and sidebar colours, for example). Omit the rest, list the omissions in `docs` and `meta`, and say that the user's existing values will show through.
3. **Emit no dark set.** OmD has no dark-mode pass.
4. **Fonts by script.** For Pretendard, SUIT and Wanted Sans use `dependencies` plus `css`. [untested]
5. **Never emit a surface without its measured text colour.** A dark canvas such as Linear's, laid over default light values, can make muted text, borders and inputs unreadable. Start with light-canvas references. [untested]

**References** that record each component, and the states with a value: button 583 (hover 341, pressed 360, focus 229), card 411 (hover 124), tab 282 (hover 75), input 256 (focus 77), list row 83 (hover 4). Some of those values say "no distinct change". [repo] Button is ready for a pilot, card and input partly, and list rows are not.

### 4.3 Who does this already

- **getdesign.md** says its MCP saves the DESIGN.md and a theme into the project. How that theme is built was not checked.
- **shadcn.io** has a general theme generator. On the three brand pages checked there was no registry link, and its FAQ describes manual mapping.
- **tweakcn** (10,675 stars, Apache-2.0) is a visual theme editor with presets. Whether it ships brand themes or registry items was not verified.

- **@mozaika** (see 4.2) is the closest: measured, installable, with MCP.

So neither "first brand themes" nor "first measured themes" is open. What is left to claim: **Korean, Japanese and Taiwanese companies, evidence per value, focus and pressed states, and a list of what was left out.**

### 4.4 Lines others state

shadcn.io says its files are not official and not endorsed or reviewed by the brand; do not present a product as made or endorsed by the brand; keep its names and logos out. It titles some files "Inspired". OmD would need the same lines on every item, and neutral wording such as "values measured on toss.im", not "Toss theme by Toss".

## 5. Curation beyond screens

| Curator | Main axes | Editorial or database | Label |
|---|---|---|---|
| Mobbin | Screens, UI elements, flows; public glossary of element names | Database; the MCP page shows screens annotated with why they work | [first-party] https://mobbin.com/glossary |
| Page Flows | Task verbs: Onboarding, Booking, Buying, Resetting Password | Database of recordings | [repo note, 2026-12-10] |
| Refero Styles | A one-line mood per site ("Editorial finance desk"); entry chips such as "Brutalist portfolio", "Like Raycast" | Generated-looking captions, no named curator seen | [first-party] |
| shadcn.io | 29 industries, colour words | Database with a byline | [first-party] |
| UIBowl | General and detailed patterns, category, colour, **MAU** | Database | [first-party] |
| SANKOU! | Twelve groups: type, industry, style, mobile focus, layout, colour, typeface, motion, UI parts, content, no-code tool, production background | Human-tagged gallery, no written reason seen | [first-party] |
| 21st.dev | The user's own saves, each with "Why" | Personal curation that an agent reads | [first-party] |

SANKOU! has the richest public taxonomy I found, and much of it is absent from the English-language taxonomies I opened: vertical writing (縦書き), Japanese-dominant versus English-heavy text, Mincho versus Gothic versus rounded Gothic, strong size contrast in type (文字のジャンプ率), manga style, trust (誠実･信頼感), recruitment sites, anniversary sites.

**Axes I found unserved for Korea, Japan and Taiwan:**

1. **Local tasks as flows:** identity check by phone carrier, simple-pay choice, 1-won account check, address search, points and coupons, convenience-store pickup and payment, LINE login. I saw none of them as a category on the pages opened, but UIBowl's full pattern list loads by script and was not read. Demand is [untested].
2. **Density:** how much text and how many entry points a first screen holds, as a number.
3. **Measured CJK typography:** line height, line breaking and Latin pairing as values. SANKOU! already files Japanese sites by typeface class, vertical writing and size contrast, but without values, and I found nothing like it for Korea or Taiwan. OmD already measures type for these services.
4. **Tokens with screens:** "finance apps whose main button is a pill" needs both. Of the platforms opened, none offers it.
5. **Collections with a reason:** a short, signed set ("Eight Korean checkouts that show the final price early") citing measured values and screens.

## 6. Mass production and accuracy

### 6.1 Signs of how it is done

- **Batches.** All three shadcn.io files carry the same date, 2026-05-12, and all 530 sitemap entries share one lastmod, 2026-12-23. [first-party]
- **One template.** Same YAML groups, "What makes it distinct" with five points, same FAQ shape.
- **Prose and data made separately.** All three intros claim token counts that differ from their own YAML (section 1.3).
- **Uneven depth.** Linear's body has two sections, Stripe's has ten, under the same byline.
- **Unsupported font names.** The Linear file names "Linear Display", "Linear Text" and "Linear Mono". None appears in the CSS fetched, whose tokens name Inter Variable and Berkeley Mono.

That pattern fits model-written files from a screenshot or page capture, edited lightly. This is an inference: shadcn.io says only "hand-curated".

### 6.2 Three brands, field by field

Method: `curl` of stripe.com, linear.app and airbnb.com with a desktop Chrome user agent, then the stylesheets they link: 39 of 41 for Stripe, 39 of 51 for Linear, 1 of 1 for Airbnb plus inline styles. I read token declarations, the rules that use them, and button classes in the served HTML. "Not found" means not in the sheets fetched.

| Field | Live CSS today | shadcn.io | OmD |
|---|---|---|---|
| **Linear** background | `#08090a` (html and body, dark theme) | `#010102`: **no**; matches a declared `--color-bg-marketing` I found no use of | `#08090a`: **yes** |
| Linear body | 15px / 1.6 (`--text-regular`) | 16px / 1.5: **no** | 15px / 1.6: **yes** |
| Linear typeface | Inter Variable | "Linear Text": **no** | Inter: **yes** |
| Linear main button | `#e5e5e6`, fully rounded; home page uses the 40px and 32px sizes | `#5e6ad2`, 8px radius: **no** | `#e5e5e6`, fully rounded: **yes**; records the 44px size, which is defined but not on the buttons I listed |
| Linear brand colour | `#5e6ad2` | **yes** | **yes** |
| **Airbnb** primary | `#FF385C` | **yes** | **yes** |
| Airbnb body | 14px / 20px and 16px / 24px both declared | 16px / 1.5 and 14px / 1.43: **yes** | 14px / 1.43 and 16px / 1.5: **yes** |
| Airbnb card radius | Scale is 4, 8, 12, 16, 20, 24, 28, 32 | 14px: **not on the token scale**, though 2 raw rules use it | 12px: **on the scale**; actual card not rendered |
| **Stripe** primary | `#533afd` | **yes** | Not comparable |
| Stripe body | 16px / 1.4 / 300 | `body-lg` **yes**; `body-md` 15px is not a text token I found | Not comparable |
| Stripe button radius | 4px large, 2px small | Fully rounded pill: **no** | Not comparable |

**Reading it.** shadcn.io gets the headline brand colour right 3 times out of 3 and is weakest on shape, type and background, which decide whether a build looks right. Its Do's and Don'ts tell the agent *not* to replace Stripe's pills with rounded rectangles; getdesign.md's current Stripe sample says the opposite, 4px corners and no pills. Stripe may have changed since May, so this shows staleness or error, not which.

**OmD's own gap.** Its Stripe file was measured on docs.stripe.com, and says so. It is honest evidence for the wrong request: someone who asks for "Stripe's look" gets a documentation page. OmD's captures of all three date from 2026-07-12 and 07-13; Linear's button states were re-measured on 2026-09-17.

Three brands are a spot check, not an error rate.

## 7. Recommendations

### Five worth adding, in order

Ranked by user value times feasibility under OmD's evidence rules. Effort is not estimated.

1. **An install item per reference: measured theme plus button.** It closes the gap between "read the file" and "it is in my project", for free, where shadcn.io charges for agent delivery. Start with about 20 Korean, Japanese and Taiwanese references from the 70 in those countries with one button that records both states, light canvas first, using the five rules in 4.2. Re-open @mozaika before building. Acceptance test: installed in a blank shadcn project, the button matches the recorded values and every text and surface pair passes a contrast check.
2. **A component-state index across companies.** "Show the primary buttons of Korean finance services at rest, hover, pressed and focus" as a page and an MCP tool. OmD's MCP already returns states for **one** company (`get_component_states`); the missing part is asking across companies by component, country and industry. The data exists (341 references with a button hover, 229 with focus). Brandfetch returns button hover for one brand at a time and does not measure focus or pressed; none of the platforms opened compares states across companies. Show the states that were measured and omit the rest.
3. **Curated collections that join screens and tokens, with a reason.** Ten small signed sets on the unserved axes in section 5, each item linking a screen, its company's file and one measured fact. The limit is 12 services with screens, so the first sets must be Korean.
4. **A CJK font guide an agent can query.** For each script: family, licence, install route, weights, and which measured companies use it. Index only. First fill the font-face metadata, which 8 references have.
5. **An asset router, not an asset library.** One page and one tool that answer "which icon, emoji, 3D or shader source, under what licence, by what URL", with licence conflicts stated. Low cost, but others cover parts of it.

Two repairs come first because they affect trust and use: **measure stripe.com's home page** (and check which other well-known references describe only a docs or help site), and **add a `next` hint to OmD's MCP answers**, telling the agent what to do with the file. I found no such field in `web/src/lib/mcp/server.ts` or `contracts.ts`; `sections` already exists there.

### Three to avoid

1. **A general block library or a race for file count.** shadcn.io has 6,241 blocks, and Refero claims 2,000+ styles. Neither uses what only OmD holds.
2. **Hosting or repackaging other people's assets,** in particular company logos as a downloadable set, or compiled LottieFiles animations. The sources above exclude or restrict it.
3. **Filling theme gaps with plausible values,** or generating reference files from a URL without the measuring step. It would remove the advantage section 6 shows.

## Not verified

- **Never opened today:** Land-book, Godly, Awwwards, Figma Community, Google Stitch, GDWEB, Muzli. No claim is made about them.
- **Not re-opened, taken from earlier OmD notes:** Page Flows, WWIT, Refero's screen counts and price, Lazyweb's screen count, Mobbin's price.
- **refero.design/mcp** returned a script shell with no readable content.
- **Photo, illustration and sound sources** were not researched.
- **Rendered values.** Section 6 is declared CSS and served HTML; 14 linked stylesheets (2 Stripe, 12 Linear) were not fetched.
- **OmD's Stripe values** were not checked against docs.stripe.com today.
- **@mozaika** was not opened today; its description comes from the October note, which did not check its quality either.
- **tweakcn's** registry output and presets; **getdesign.md's** theme quality and Pro price; Asia coverage at getdesign.md, Refero Styles and webdesignhot.
- **The shadcn install route for Pretendard, SUIT and Wanted Sans**, and any OmD registry item: nothing was built or installed.
- **Twemoji and Noto Emoji** licence conflicts.
- **The genesis slug** on shadcn.io was assumed to be the car brand.
- **Production method** of any catalogue: section 6.1 is inference from public traces.
- **Count note:** the repository holds 622 references; the brief says 621.
