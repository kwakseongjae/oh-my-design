# Funnel analytics — v2 activation cutover (2026-07-10)

Authoritative tracking plan for the **two core product paths**. Supersedes the
ad-hoc `reference_select` / `generation_complete` / `builder_export` / `ds_*` /
`curation_*` events. Pattern follows the reference impl
(`src/lib/fonts/analytics.ts` + `docs/font-playground-analytics.md`).

## Builder retired (2026-10-13)

The owner removed `/builder` and its customize feature (decision Q1,
docs/REDESIGN_DECISIONS_2026-10-01.md). `/builder?ref=<id>` now 308s to
`/design-systems/<id>#use`, so no page fires builder events any more. Retired
and deleted from code: every `bld_*` event (`src/lib/builder/analytics.ts` is
gone), `ds_open_in_builder`, `col_builder_click`, and the `builder` values of
`surface` (install/handoff), `origin` (collections) and `location` (share).
`mode`, `entry`, `entry_step`, `token`, `format` and `action` only ever rode on
`bld_*` events, so they stop arriving too. The only product funnel left is the
directory one below: `ds_detail_view` → `act_handoff(surface=ref_detail)`.
Historical rows below are kept for reading old GA4 data; rows marked
**retired** no longer fire.

## Why this redesign

The current taxonomy conflates intents that must be measured apart:

| Problem (today) | Evidence | Fix |
|---|---|---|
| **Builder path ≠ Directory path, but share counters** | both fire `trackRef("select"/"copy"/"download")`; GA4 `reference_select` vs `ds_detail_view` are siblings but un-unified | separate namespaces `bld_*` vs `ds_*`; GA4 owns path funnels |
| **`generation_complete` conflates as-is + customize** | as-is sets `mode:"as_is"`, customize omits `mode` → unsplittable; `customEvent:mode` unregistered (400) | always emit `mode`, register the dimension |
| **`builder_export` is not an export** | fires automatically on reaching preview; ≈1:1 with `generation_complete` (redundant) | drop it; the real export = `bld_export` (download/copy) |
| **Upstash `copy` counter is polluted** | `install-cta.tsx` fires `trackRef("copy")` → copying the npx command inflates a reference's *content*-copy popularity | route install copies to a new `install` counter |
| **Cardinality leaks** | `search_reference {query: rawText}`, `ds_detail_view {referrer: document.referrer}` | bucket / enum them |
| **Curation is dead weight** | 28d: 53 completes (~2% of builder), **0 shares, 0 shared_view** — viral hypothesis falsified | remove `curation_*` + `shared_view_*` surfaces & events |

## Decisions feeding this plan

1. **Use-as-is is the single primary builder path.** The upfront Customize/Use-as-is
   toggle is removed; picking a reference generates as-is in one step. Customize is
   **demoted** to a secondary "tweak" affordance on the preview screen (still
   measured via `bld_customize_*`, so we can later decide full removal on data).
2. **Curation quiz + share machinery removed** (`/curation`, `/result/[typeCode]`,
   survey components). KEEP `/collections` (separate curated browse, SEO value) and
   KEEP the `matchReferences` scoring lib (reuse for builder recommendations).
3. **One-time taxonomy reset is acceptable now** — the product is ~1 month old and
   just redesigned (2026-06-10); GA4 history break is cheap today, expensive later.
   Cut over on a dated boundary and annotate it in GA4.

---

## Namespace

`<surface>_<action>`, snake_case, verb form. Surfaces:

- `bld_` — the builder (`/builder`) — **retired 2026-10-13**
- `ds_` — the design-system directory (`/design-systems/[id]`)
- `act_` — activation hand-offs shared across surfaces
- `col_` — collection discovery
- `ref_` — cross-surface reference sharing
- `bm_` — versioned internal-benchmark inspection and handoff
- `screens_` — the screens pages (`/screens/<id>`, `/ko/screens/<id>`)
- `ny_` — the New Year poster page (`/2027`)

ID parameter is **always `reference`** (finite catalog ~400 → safe dimension).

---

## Primary funnels

### Builder (`bld_`) — the generator — **retired 2026-10-13**
```
bld_open            {entry_step}                    land on /builder
bld_reference_select{reference, category, entry}   pick a reference
bld_generate        {reference, mode}              DESIGN.md generated = preview reached
bld_export          {reference, channel}           actually grab the .md (download|copy)
act_install_copy    {reference, surface}           copy the npx install command  ← KEY EVENT
act_handoff         {kind, surface, reference?}    canonical activation event    ← PRIMARY KPI
```
`mode = as_is | customize`. `channel = download | copy`. `entry = search | browse | hot | deeplink`.

### Directory (`ds_`) — use-as-is browse
```
ds_detail_view      {reference, channel}           open a reference page
ds_export           {reference, channel}           copy/download the canonical .md as-is
act_install_copy    {reference, surface}           (if a directory install CTA exists)
act_handoff         {kind, surface, reference?}    export/prompt/install handoff
ds_agent_pick       {reference, agent}             choose an agent in "Connect the agent you use" (2026-12-28)
ds_agent_copy       {reference, agent, what}       hand it over: command, settings, address, message, or link (opened)
ds_ask_copy         {reference, kind}              copy the words of "Ask like this" (2026-12-29)
ds_logo_download    {reference, variant, how, location}  take a logo: how = copy (its SVG) or file; location = ref_detail or logos
```
The connect page (`/connect`, `/ko/connect`, 2026-12-28) belongs to no reference:
```
conn_copy           {agent, what}                  copy the address, or what one agent needs
conn_open           {agent}                        open the vendor's own page with our address filled in
```
The New Year page (`/2027`, `lib/newyear/analytics.ts`, 2026-12-30) belongs to no reference either. Never a name, a greeting or anything of the photo:
```
ny_open             {app}                          the page is opened; app = the app whose own browser it is, or browser
ny_look             {look, place}                  a look is chosen: on the first screen, beside the photo, or for one more
ny_made             {look}                         a finished poster is shown (배민 too, which no server sees)
ny_share            {look}                         the phone's share sheet took the picture
ny_save             {look, how}                    file = downloaded; press = shown to be kept by a long press
ny_fail             {why, look}                    no picture: photo (of any reason), service (ours or the way there) or limit (day, browser, event)
```
`agent` = an id in `src/data/agents.ts` or `any`; `what = message | command | ask` on the brand page, and
`address | message | command | file | values` on the connect page. Copying a message hands over a few
values, not the file, so it is not an `act_handoff` and does not move the public install count.
`channel` on `ds_detail_view` = bucketed referrer enum (`direct|search|social|ai|referral|internal`), NOT the raw referrer.

**Item-page placement (2026-10-01, IA decision D2).** Landing rows and search
now open `/design-systems/[id]` instead of `/builder`. No event was renamed and
no dimension added:
- landing → detail: `ds_detail_open {reference, source}` with `source` =
  `home_top` (most-selected row), `home_preview` (preview card) or
  `home_search` (search box); `/` and `/ko` share these values. `source` is
  sent as `event_source` by `lib/gtag.ts`. The directory grid keeps `directory`.
- every hand-off on the detail page lives in one `#use` block, one control per
  action: Copy/Download → `ds_export` + `act_handoff(surface=ref_detail)`;
  install command / first prompt → `act_install_copy` / `act_prompt_copy`
  (`surface=ref_detail`, formerly the sticky bottom bar); Raw .md →
  `ds_raw_md_open`; Customize → `ds_open_in_builder`, then
  `bld_open {entry_step: customize}` on arrival (Customize and both events
  were removed with the builder on 2026-10-13). The header Copy/Download/Raw
  buttons and the sticky bar were removed, so `surface=ref_detail` still names
  a single placement — compare across the 2026-10-01 boundary, not within it.
- expect `/builder` opens to fall by design; the item-page KPI is
  `act_handoff(surface=ref_detail)` per `ds_detail_view`.

---

## Events table (current → target)

| Target event | Status | Replaces | Params | Fires when |
|---|---|---|---|---|
| `bld_open` | **retired 2026-10-13** (keep+fix) | — | entry_step | /builder mounts; differentiates select/customize/preview deep links |
| `bld_reference_select` | **retired 2026-10-13** (rename) | `reference_select` | reference, category, entry | a reference is picked |
| `bld_generate` | **retired 2026-10-13** (rename+merge) | `generation_complete` (+`builder_export`) | reference, **mode** | DESIGN.md generated / preview reached |
| `bld_export` | **retired 2026-10-13** (rename+merge) | `download_designmd`, `copy_designmd` | reference, channel | user downloads/copies the generated .md |
| `bld_customize_open` | **retired 2026-10-13** (rename) | `wizard_step_view`/`skip_wizard_toggle` | reference | customize panel opened (demoted path) |
| `bld_customize_change` | **retired 2026-10-13** (rename) | `style_preference` | reference, token | a style token changed (`color\|font\|weight\|radius\|dark\|components`) |
| `bld_search` | **retired 2026-10-13** (rename+fix) | `search_reference` | query_len_bucket, has_results | search in builder (**no raw query**) |
| `bld_category_filter` | **retired 2026-10-13** (rename) | `category_filter` | category | category chip toggled |
| `ds_detail_view` | keep+fix | `ds_detail_view` | reference, channel | detail page mounts (**referrer→enum**) |
| `ds_export` | rename+merge | `ds_copy_md`, `ds_download_md` | reference, channel | copy canonical .md (`channel=download` has no button since 2026-12-29) |
| `ds_external_click` | keep | `ds_external_click` | reference, destination | outbound to official DS |
| `ds_md_view_toggle` | merge | `ds_view_toggle`, `md_view_toggle` | reference, view | not sent since 2026-12-29: the page no longer shows the file |
| `ds_agent_pick` | add 2026-12-28 | — | reference, agent | an agent is chosen on the brand page |
| `ds_agent_copy` | add 2026-12-28 | — | reference, agent, what | what that agent needs is copied, or its own page opened (`what=link`) |
| `ds_ask_copy` | add 2026-12-29 | — | reference, kind | the example request is copied |
| `ds_logo_download` | add 2026-12-28 | — | reference, variant, how, location | a logo is taken: its SVG copied or the file downloaded |
| `conn_copy` | add 2026-12-28 | — | agent, what | the server's address, or the text for one agent, is copied on /connect |
| `conn_open` | add 2026-12-28 | — | agent | a vendor's page for adding the server is opened from /connect |
| `ny_open` · `ny_look` · `ny_made` · `ny_share` · `ny_save` · `ny_fail` | add 2026-12-30 | — | app · look, place, how, why | the New Year poster page, from opening to a kept picture |
| `ds_philosophy_toggle` | rename | `philosophy_toggle` | reference, on | philosophy section toggled |
| `act_prompt_copy` | rename | `prompt_copy` | reference, surface | copy the agent prompt |
| `ds_browse` | merge | `browse_ds_directory`, `browse_open`, `hot_filter` | filter | directory browse / filter |
| `act_install_copy` | rename | `install_copy` | reference, surface | npx install command copied ← **KEY EVENT** |
| `act_handoff` | **add** | dual-fired from export/prompt/install | kind, surface, reference? | canonical deduplicated activation audience |
| `bld_source_format_view` | **retired 2026-10-13** (add) | — | reference, format | DESIGN.md/Tailwind/CSS/DTCG source tab selected |
| `bld_source_format_export` | **retired 2026-10-13** (add) | — | reference, format, action | selected source artifact copied/downloaded |
| `col_view` | **not sent** (the list has no collection menu since 2026-12-29) | — | collection, color_family? | collection landing rendered |
| `col_open` | **not sent** since 2026-12-29 | — | collection, origin, color_family? | collection opened from index/directory/related (`builder` origin retired 2026-10-13) |
| `col_builder_click` | **retired 2026-10-13** (add) | — | collection, color_family | color collection transferred into builder filter |
| `ref_share_copy` | add | — | reference, location, artifact | detail/evolution share URL copied |
| `bm_entry` | add | — | origin, experiment_version | Home CLI evidence link opened |
| `bm_view` | add | — | experiment_version | internal benchmark mounted |
| `bm_inspect` | add | — | target, experiment_version | bounded method/source inspected |
| `bm_handoff_view` | add | — | experiment_version | benchmark-end module reached |
| `bm_handoff` | add | — | destination, outcome, experiment_version | benchmark-end copy/navigation outcome |
| `screens_download` | add | — | reference, scope, device | a screens page download: one still from the large view (on the link press), or a type's or the whole set's zip once saved (a partial zip counts, a failed one does not). Not a DESIGN.md hand-off: no `act_handoff`, no Upstash counter (`lib/screens/analytics.ts`) |
| — | **remove** | `curation_*` (10), `shared_view_*` (3) | — | curation surfaces deleted |
| — | **remove** | `builder_export` | — | redundant with `bld_generate` (1:1 auto-fire) |

Generic collisions to namespace in a follow-up (likely landing-scope, out of this surface): `cta_click`, `click`, `nav_click`, `outbound_click`. Flagged, not in scope here.

---

## Parameters table

| Param | Type | Cardinality | Notes |
|---|---|---|---|
| `reference` | string (catalog id) | ~400, finite | THE join key; register as custom dimension |
| `mode` | enum `as_is\|customize` | 2 | splits the demoted customize path |
| `channel` (export) | enum `download\|copy` | 2 | on `bld_export` / `ds_export` |
| `channel` (view) | enum `direct\|search\|social\|ai\|referral\|internal` | 6 | on `ds_detail_view` — bucketed referrer |
| `entry` | enum `search\|browse\|hot\|deeplink` | 4 | how the reference was reached |
| `surface` (install) | enum `hero\|final_cta\|ref_detail\|collection\|docs\|cli\|benchmark` | 7 | where the install command was copied (matches `InstallSurface` in `lib/activation/analytics.ts`) |
| `kind` (handoff) | enum `designmd_copy\|designmd_download\|prompt_copy\|install_copy` | 4 | one activation vocabulary across detail/CTA/benchmark |
| `entry_step` | enum `select\|customize\|preview` | 3 | **retired 2026-10-13** with `bld_open` |
| `taxonomy_version` | constant | 1 per cutover | attached centrally by `lib/gtag.ts` |
| `category` | enum (catalog categories) | ~12 | finite |
| `token` | enum `color\|font\|weight\|radius\|dark\|components` | 6 | which style was customized |
| `query_len_bucket` | enum (`0`,`1-5`,…) | 7 | replaces raw search query |
| `has_results` / `on` | boolean | 2 | `has_*`/`is_*` style |
| `destination` | enum `official_ds\|homepage\|github` | ~3 | outbound target |
| `format` | enum `designmd\|tailwind\|css\|dtcg` | 4 | source artifact format |
| `action` | enum `copy\|download` | 2 | source artifact action |
| `collection` | collection slug | 17, finite | color/curated collection join key |
| `color_family` | enum `neutral\|red\|orange\|yellow\|green\|teal\|blue\|purple\|pink` | 9 | deterministic primary-color family |
| `origin` | enum `index\|directory\|related` | 3 | internal collection entry point |
| `location` | enum `ref_detail\|evolution` | 2 | share affordance surface |
| `artifact` | enum `detail\|evolution` | 2 | copied share target |
| `experiment_version` | frozen patch id | 1 per experiment | isolates benchmark activation cohorts |
| `target` | bounded benchmark source enum | 7 | method or canonical evidence inspected |
| `outcome` | enum `navigate\|copied\|failed` | 3 | benchmark-end action result |
| `scope` | enum `screen\|type\|all` | 3 | on `screens_download`: one still, one type's zip on one device, or every still on every device |
| `device` | enum `mobile\|desktop\|both` | 3 | on `screens_download`: the device shown; `all` sends `both` when the service has stills on both |
| `look` | enum, `LOOKS` in `lib/newyear/looks.ts` | 12 | on every `ny_*` event but `ny_open` |
| `app` | enum `App` in `lib/newyear/browser.ts`, or `browser` | 9 | on `ny_open` |
| `why` | enum `photo\|service\|limit` | 3 | on `ny_fail`; never why a photo was turned away |

**Banned:** raw `query`, `referrer`/`url`, `brand_name`, array `.join(",")` of free text, and GA acquisition-reserved event keys (`source`, `medium`, `campaign`, etc.). The shared emitter remaps legacy reserved keys under `event_*` during the cutover.

---

## Active users (DAU / WAU / MAU) — server-side, consent-independent

GA4/Mixpanel DAU is consent-gated (EU fail-closed) and ad-blocker-lossy, so it
under-counts and *swings whenever dashboards or config change* — which is exactly
how the 2026-06-23 taxonomy reset reads as a "decline" that isn't real. The
north-star (DAU=1000) needs a floor that does NOT depend on GA4 being configured
or consent being granted.

**Mechanism (added 2026-06-24):**
- Client: `src/lib/active.ts` → `pulseActive()`, mounted once in `AnalyticsInit`.
  Generates a random first-party visitor id (`localStorage omd:vid`, no PII) and
  pings `/api/active` **once per session** (`sessionStorage` dedupe).
- Server: `POST /api/active` → `PFADD omd:active:YYYYMMDD <vid>` (+ 35-day TTL).
  One HyperLogLog per UTC day; Redis keeps an aggregate cardinality sketch only,
  never the individual ids.
- Read: `GET /api/active` → `{ dau, wau, mau }`. The analytics pull reports the
  last complete UTC DAU separately from the current partial day; rolling WAU/MAU
  = `PFCOUNT` *union* of the trailing 7 / 30 complete-day keys (no per-window
  writes). CLI: `node scripts/analytics/pull-active.mjs` (writes
  `data/analytics/raw/active.json` incl. a 30-day per-day DAU series).

**Why it's privacy-safe & consent-independent:** the beacon carries no analytics
payload (no page, no referrer, no event) — purely "a unique browser was active
today" — and is irreversibly folded into an aggregate HLL. Treat it as the truth
for *active users*; keep GA4/Mixpanel for *what they did* (the funnel). If legal
later wants this consent-gated, move `pulseActive()` behind the same gate as GA —
but you then re-inherit the ad-blocker/consent under-count.

## Upstash counter fix (per-reference popularity)

Keep `omd:counter:{select,generate,download,copy}` as the unified popularity
leaderboard, with TWO fixes:

1. **`install-cta.tsx` must stop calling `trackRef("copy")`.** Add a new event type
   `install` → `omd:counter:install`. Net: copying the npx command increments
   per-reference *install intent* (a genuinely useful leaderboard) instead of
   polluting content-copy popularity.
   ```ts
   // src/lib/kv.ts
   export type TrackEvent = "select" | "generate" | "download" | "copy" | "install";
   export const TRACK_EVENTS = ["select","generate","download","copy","install"] as const;
   ```
2. (Optional) If path-separated popularity is wanted, namespace keys
   `omd:counter:<surface>:<event>`. Recommendation: **don't** — keep Upstash as
   surface-agnostic "which references do people want", and let GA4 `bld_*`/`ds_*`
   own path-separated conversion. (Role-split: Upstash=popularity, GA4=funnel.)

---

## GA4 admin setup (one-time, after deploy)

**Custom dimensions (event-scoped):** register so the funnel is queryable via the
Data API (these are currently 400-erroring):

| Dimension | Param | Scope |
|---|---|---|
| Reference | `reference` | Event |
| Mode | `mode` | Event |
| Export channel | `channel` | Event |
| Entry | `entry` | Event |
| Install surface | `surface` | Event |
| Handoff kind | `kind` | Event |
| Builder entry step | `entry_step` | Event |
| Taxonomy version | `taxonomy_version` | Event |
| Source format | `format` | Event |
| Source action | `action` | Event |
| Collection | `collection` | Event |
| Color family | `color_family` | Event |
| Collection origin | `origin` | Event |
| Share location | `location` | Event |
| Share artifact | `artifact` | Event |

**Key events (conversions):** `act_install_copy`, `act_handoff` (`bld_generate` retired with the builder on 2026-10-13 — un-mark it in GA4).
Use weekly unique `act_handoff` users as the product activation KPI.

**Annotation:** add a GA4 annotation on the cutover date marking the taxonomy reset.

---

## Funnel Exploration specs (GA4 UI)

**Builder activation funnel** — retired 2026-10-13, kept for reading pre-removal data (open → select → generate → export → install):
`bld_open` → `bld_reference_select` → `bld_generate` → `act_handoff(surface=builder)`,
breakdown by `mode` and `entry`.

**Directory as-is funnel:** `ds_detail_view` → `act_handoff(surface=ref_detail)`,
breakdown by `channel`.

**As-is vs customize** (retired 2026-10-13): segment `bld_generate` by `mode`; compare downstream
`act_handoff` rates → answers "do customizers convert better?"
(the question we currently can't answer).

**Source-format adoption** (retired 2026-10-13): `bld_generate` → `bld_source_format_view` →
`bld_source_format_export`, breakdown by `format` and `action`. This measures
whether non-DESIGN.md exports are discovery-only or genuine handoff artifacts.

**Color discovery:** `col_view` → `col_open` → `ds_detail_view` (the
`col_builder_click` → `bld_generate` leg retired 2026-10-13), breakdown
by `color_family`; use `origin` on `col_open` to compare directory,
related, and the collection index as acquisition surfaces.

**Reference sharing:** `ref_share_copy`, breakdown by `artifact` and `location`;
compare evolution shares against downstream `/design-systems/*/evolution` landing
sessions.

---

## Helper modules (to create)

- `src/lib/builder/analytics.ts` (deleted 2026-10-13) — `trackOpen`, `trackReferenceSelect`,
  `trackGenerate`, `trackExport`, `trackCustomizeOpen`, `trackCustomizeChange`,
  `trackSearch`, `trackCategoryFilter` (+ shared `lenBucket`).
- `src/lib/design-systems/analytics.ts` — `trackDetailView`, `trackExport`,
  `trackExternalClick`, `trackMdViewToggle`, `trackPhilosophyToggle`,
  `trackPromptCopy`, `trackBrowse`.
- `src/lib/activation/analytics.ts` — `trackInstallCopy`.

All `track*` wrap `@/lib/gtag` `event()` + the appropriate `trackRef()`/install
counter. **No raw `event("...")` left at any callsite.**

---

## Implementation status (2026-06-23 — DONE, staged)

### 2026-07-13 discovery/share extension — code complete

- Added canonical source-format events (`bld_source_format_*`), collection
  discovery (`col_*`), and reference sharing (`ref_share_copy`).
- GA4 pull now emits optional `source_formats`, `collections`, and
  `reference_shares` reports; the digest prints each block even before data is
  available.
- `setup-ga4.mjs` declares the seven finite dimensions needed by those reports.
  Apply only after deployment and first event observation.
- Baseline and removal/expansion rules live in `spec/v2-measurement.md`.

✅ **Shipped in this changeset** (tsc clean · `next build` green · 553 tests pass):
1. **Curation removed** — deleted `/curation`, `/result/[typeCode]`, all of
   `components/survey/`; 308 redirects added (`/curation`→`/builder`,
   `/result/:typeCode`→`/design-systems`); sitemap + footer + builder links
   pruned. Kept `lib/survey/` (`matchReferences` + `DESIGN_TYPES`) and `/collections`.
2. **Upstash `install` counter** — `kv.ts` + `gtag.ts` add the `install` type;
   `install-cta` now fires `trackRef("install")` (was the polluting `copy`).
3. **3 helper modules** — `lib/builder/analytics.ts`, `lib/design-systems/analytics.ts`,
   `lib/activation/analytics.ts`. All funnel callsites migrated; `builder_export`
   deleted; `bld_generate` always carries `mode`; query/referrer/url leaks bucketed.
4. **Customize demoted** — builder mode toggle removed (pick → as-is → preview);
   `Customize` button on the preview screen opens the wizard; `bld_customize_*`
   measures the opt-in path.

✅ **Original GA4 admin config DONE (2026-06-23)** — via `scripts/analytics/setup-ga4.mjs --apply`
(idempotent; needs the Admin API enabled + the SA at Editor). The 2026-07-10 script
also declares `entry_step`, `kind`, `taxonomy_version`, and `act_handoff`; run it
again with `--apply` after deploying the v2 event once. The old key events (`copy_designmd`,
`download_designmd`, `ds_copy_md`, `ds_download_md`, `cli_install_cta_click`) go
stale after deploy — harmless; optionally prune later.

⏭️ **Remaining (post-deploy):**
- **Admin sync** — run `node scripts/analytics/setup-ga4.mjs --apply` after GA4 has seen `act_handoff`.
- **Cutover annotation** — add a GA4 reporting annotation on the DEPLOY date
  (UI, ~10s) marking the taxonomy reset. (Do it after deploy, not now.)
- **DebugView verify** — confirm `bld_generate{mode}` / `bld_export{channel}` /
  `act_install_copy{surface}` fire once each post-deploy.
- **2-week read**, then decide full customize deletion from the `mode` split.
- **Peripheral events NOT migrated** (out of the activation funnel — left as raw
  `event()` to avoid history churn): `browse-modal` (`browse_*`),
  `content-preview-modal` (`copy_content`/`download_content`), `preview.tsx`
  (`component_add`/`component_remove`), `landing-v2/nav` (`nav_click`/`cta_click`/
  `outbound_click`). `playground_*` stays untouched per the house rule.

---

## Debug checklist

- [ ] DebugView: `bld_reference_select` → `bld_generate{mode}` → `bld_export{channel}`
      → `act_install_copy{surface}` all fire once per interaction.
- [ ] `bld_generate` carries `mode=as_is` on direct pick, `mode=customize` after a tweak.
- [ ] No raw query/referrer in any payload.
- [ ] No event payload contains acquisition-reserved `source`/`medium`/`campaign`; every event carries `taxonomy_version=v2-2026-07-10`.
- [ ] Each export/prompt/install action emits exactly one matching `act_handoff`.
- [ ] Upstash: copying npx increments `omd:counter:install`, NOT `:copy`.
- [ ] No `curation_*` / `shared_view_*` / `builder_export` events appear.
