# 6. Lightening audit: what steers our sessions, what we ship, what the repository carries

Written 2026-12-10 (KST) for the lead session. Method: step 1 of Lauren Tan's 2026-12-03 audit (inventory, classification, baseline timings). Steps 2 to 4 are costed in section 7 and scheduled in section 8; none of them was run. Nothing in the repository was changed, deleted or installed; this file is the only file written.

Where the numbers come from: "main" means the read-only snapshot of origin/main at 52afddb3; "state branch" means the working tree on chore/state-1122b (docs 53 commits ahead of main, code 29 behind). Byte counts for main are git blob sizes (`git ls-tree -r -l origin/main`). The three buckets are reported separately and their numbers are never added together.

## 1. Summary

1. **The state file breaks its own rule by a factor of four.** docs/CURRENT_STATE.md is 166,001 B on the state branch; scripts/context_restore.sh warns above 40,000 B. The "now" block alone is 155,156 B (90,278 characters, lines 7 to 478). The session-start hook prints 5,500 B of it and then tells the session to read the file. docs/JOURNAL.md is 825,310 B.
2. **design-md/ is a byte-identical second copy of web/references/ on main:** 2,227 files, 53.08 MB, every blob equal. Across the whole tree, 2,550 tracked files (63.9 MB of 245.4 MB) are exact copies of another tracked file. The brief's "said to be a stale mirror" does not hold on main: the copy is current.
3. **Benchmark tests are most of the root suite.** test/unit/bench is 82 of 146 test files, 1,046 of 1,810 tests and 143 s of the 366 s summed file time; all 180 skipped tests are there, 106 of them behind an unconditional `describe.skip`. `npm test` is the longest CI step (90 to 141 s in the last three runs).
4. **Generated bundles are committed twice.** skills/omd-reference-capture/scripts/capture-reference-evidence.mjs is 7.28 MB and its copy under .claude/skills/ is another 7.28 MB; .claude/skills/ as a whole is 9.93 MB of tracked mirror.
5. **Most dated docs are write-once.** Of 92 top-level files in docs/, 66 (798 KB) have no inbound reference from code or from the documents that steer a session; 30 (226 KB) have no inbound reference at all. docs/design-md-weight/ (1,320 files, 27.89 MB) is the output of a script that nothing references.

Codex-only worker tooling is small in bytes (scripts/workers/ is 53 KB) but it is what stops reference collection from running at all today; section 6 lists it.

**The single change that speeds up every session most:** make the size rule for docs/CURRENT_STATE.md a failing check (file at most 40,000 B, "now" block at most 5,500 B, checked in pre-commit and by context_restore.sh) and move the rest to docs/archive/state/. Every session is currently pointed at a 166 KB file; all other session-start text that this repository controls adds up to at most 68,599 B.

## 2. Baseline timings

Local timings were taken once each on an 18-core machine whose load average was 189 / 162 / 133 at the start and 175 at the end (other sessions were building). Treat them as contended; the CI column is the cleaner number. CI figures are from the last three Quality runs (`gh run view <id> --json jobs`).

| What | Command | Local wall time (contended) | CI step time | Result |
|---|---|---|---|---|
| web type-check | `cd web && npx tsc --noEmit` | 9.1 s | 11 to 14 s | exit 0 |
| web tests | `cd web && npx vitest run` | 14.4 s (54.9 s summed test time) | 37 to 49 s | 102 files; 1,605 passed, 2 skipped (state branch; the lead saw 1,692 on main on 11-30) |
| root type-check | `npm run lint` | 0.65 s | 1 to 2 s | exit 0 |
| root tests | `npx vitest run` (what `npm test` runs) | 49.0 s (366 s summed file time) | 90 to 141 s | 146 files; 1,629 passed, 180 skipped, 1 failed locally (see note) |
| pre-commit, no data-plane change | `bash scripts/check-release-hygiene.sh staged` + `node scripts/check-counts.mjs` + `node scripts/check-reader-blindness.mjs` | 0.23 + 0.22 + 0.27 = 0.72 s | n/a | all exit 0 |
| pre-commit, data-plane change | adds `npm run check:catalog`, `evidence:ledger:check` and three web test files | not run (it rewrites tracked generated files in a tree another session was editing) | `check:reference-pipeline` 10 to 13 s | n/a |
| session-start hook 1 | `bash scripts/context_restore.sh` | 0.12 s | n/a | prints 9,337 B, 56 lines |
| session-start hook 2 | `node .claude/hooks/session-state-loader.cjs` | 0.03 s | n/a | prints 163 B ("Pending preferences: 220") |
| prompt hook | `node .claude/hooks/skill-activation.cjs` | 0.02 s | n/a | 0 B for the prompt tried |

Root-test failure note: the one failure is `test/unit/bench/ui-resolve-autopilot-v2-readiness-generator.test.mjs` ("runs the exact deterministic provider-zero command"), which ended at 20.96 s with no assertion message, on a machine at load 189. The same command is green on main in all 26 recent CI runs, and docs/PARALLEL_WORK.md already records load-induced timeouts in this suite. I read it as a timeout, not a regression; I did not rerun it (one run per command).

**Ten slowest test files, root suite (local, contended):**

| File | Seconds | Tests |
|---|---|---|
| test/unit/cli/packaged-aphrodite-smoke.test.ts | 48.0 | 1 |
| test/unit/cli/install-skills.test.ts | 30.5 | 46 |
| test/unit/bench/ui-resolve-provider-neutral.test.mjs | 29.3 | 46 |
| test/unit/cli/packaged-autopilot-smoke.test.ts | 28.9 | 1 |
| test/unit/bench/ui-resolve-bench.test.mjs | 26.2 | 236 |
| test/unit/bench/ui-resolve-autopilot-v2-readiness-generator.test.mjs | 24.0 | 4 |
| test/unit/cli/doctor.test.ts | 22.1 | 38 |
| test/unit/cli/packaged-design-md-core-smoke.test.ts | 16.4 | 1 |
| test/unit/scripts/adopt-design-md-core.test.ts | 13.7 | 37 |
| test/unit/bench/ui-resolve-prepared-admission.test.mjs | 13.5 | 10 |

Summed file time by folder: test/unit/cli 164 s (13 files), test/unit/bench 143 s (82 files), test/unit/scripts 43 s (28 files), test/unit/skills 15 s (13 files), everything else under 2 s.

**Ten slowest test files, web suite (local, contended):**

| File | Seconds | Tests |
|---|---|---|
| web/__tests__/catalog-integrity.test.ts | 10.5 | 641 |
| web/__tests__/evidence-integrity.test.ts | 9.0 | 8 |
| web/src/lib/mcp/search.test.ts | 5.4 | 9 |
| web/__tests__/og-image-paths.test.ts | 4.5 | 4 |
| web/src/app/(en)/design-systems/[id]/page.test.ts | 3.8 | 14 |
| web/__tests__/reference-ast-fleet.test.ts | 3.0 | 1 |
| web/src/app/(en)/design-systems/[id]/preview-tokens.test.ts | 3.0 | 7 |
| web/src/app/(en)/design-systems/archive-rows.server.test.ts | 2.8 | 25 |
| web/src/app/(ko)/ko/design-systems/[id]/page.test.ts | 2.6 | 17 |
| web/src/app/api/mcp/route.test.ts | 2.2 | 27 |

**CI (last 30 runs, `gh run list --limit 30`):**

| Workflow | Runs in the 30 | Median duration | Min / max | Conclusions |
|---|---|---|---|---|
| Quality (PR, push to main, daily cron) | 26 | 212.5 s | 156 / 595 s | 26 success |
| Reverify Queue (Monday cron) | 2 | 77.5 s | 73 / 82 s | 2 success |
| Growth Snapshot (Monday cron) | 2 | 17.5 s | 17 / 18 s | 2 success |
| Release to npm (tag push; outside the 30) | last 5 | 4 to 11.6 min | | 4 success, 1 failure (v2.0.3 first attempt, 2026-10-13) |

Quality job steps, last three runs: CLI job `npm test` 90 / 141 / 118 s, "Install web quality dependencies" 40 / 63 / 58 s; Web job `npm ci` 49 / 50 / 35 s, `npm test` 48 / 49 / 37 s, `capture:fixture:check` 15 / 15 / 22 s, `typecheck` 14 / 14 / 11 s, `check:reference-pipeline` 12 / 13 / 10 s. Nothing is red. Skipped or absent by design: Growth Snapshot skips private statistics when METRICS_REPO is not configured; `gate:quality:strict` is not in any workflow (release.yml says CI cannot run it, and docs/workers/ROLES.md §4 records that all five releases shipped on an exception).

**Session-start text (state branch, bytes):**

| Source | Bytes | Loaded |
|---|---|---|
| Skill and agent descriptions under .claude/ (43 skills, 26 agents; the `description` field as written on disk) | 28,186 | upper bound: the listing a session receives may shorten or omit some descriptions |
| AGENTS.md (via `@AGENTS.md` in CLAUDE.md) | 16,243 | every session |
| MEMORY.md index (51 entries; the memory folder holds 52 files, 175,136 B in total) | 10,664 | every session |
| scripts/context_restore.sh output | 9,337 | every session start, resume, clear and compact |
| CLAUDE.md | 4,006 (2,474 on main) | every session |
| session-state-loader.cjs output | 163 | every session |
| web/AGENTS.md + web/CLAUDE.md | 327 + 11 | when working under web/ |
| ~/.claude/CLAUDE.md (global, outside this repository) | 5,257 | every session |
| Total this repository controls (first six rows; the first row is an upper bound) | 68,599 | |

The restore script's own comment says its output must stay under 9 KB because a longer hook output is cut to its first 2 KB. It prints 9,337 B today. Whether the harness is cutting it is not verified (section 9).

**Disk (`du -sk`, local):**

| What | Size |
|---|---|
| git worktrees | 15 registered: the main checkout, 12 under .claude/worktrees/ (2.80 GiB together, 186 to 295 MiB each), this audit's snapshot, and one stale entry in /private/tmp that git marks prunable |
| node_modules | root 72 MiB, web 668 MiB (worktrees link to web/node_modules or have none) |
| artifacts/ | 2.48 GiB: reference-evidence 2.34 GiB, reference-evidence-2026-07 145 MiB, reverify 2.3 MiB, reference-create 0.4 MiB |
| docs/ | 821 MiB locally, of which docs/research is 800 MiB (5,103 local files, 124 tracked, 4.18 MB tracked) |
| test-v2/ | 1.82 GiB locally (23.0 MB tracked) |
| benchmarks/ | 366 MiB locally (14.6 MB tracked) |
| .omd/ | 328 MiB |
| .git | 297 MiB |
| Volume | 104 GiB free of 926 GiB (89 % used) |

Worktree state: 11 of the 12 are clean; t1-trust has 2 uncommitted entries. Every one of the 12 branches is ahead of origin/main (1 to 31 commits), so none is "merged and clean" by the global disk rule. The two `worktree-agent-*` branches last moved on 2026-09-29 and 09-30, `feat/hangul-launch-page` on 10-01, `feat/mcp-connector-docs` on 11-03.

## 3. Bucket A: text that steers our own sessions and workers

### 3.1 Inventory

| File | Bytes (state branch) | Bytes (main) | What it is |
|---|---|---|---|
| CLAUDE.md | 4,006 | 2,474 | session rules; imports AGENTS.md |
| AGENTS.md | 16,243 | 16,243 | mixed: our session rules and the Codex-user shim that ships in the npm package |
| docs/CURRENT_STATE.md | 166,001 | 83,712 | restore point; 5 sections, the first is 155,156 B |
| docs/JOURNAL.md | 825,310 | 813,067 | append-only log; the hook prints the two newest entries (capped at 1,800 B) |
| JOURNAL.md (repository root) | n/a | 57,692 | an older journal, last commit 2026-10-23; duplicates the role of docs/JOURNAL.md |
| docs/ROADMAP.md | 26,886 | 22,195 | direction and tracks; the hook prints its tracks table (capped at 1,500 B) |
| docs/AUTONOMY_LOOP.md | 5,787 | 5,078 | what is asked of the owner and what is not |
| docs/PARALLEL_WORK.md | 4,085 | 4,085 | lanes, worktrees, shared resources; its inventory section is dated 2026-11-09 |
| docs/workers/ROLES.md | 15,405 | 8,720 | roles and models |
| docs/workers/REFERENCE_ORDER_TEMPLATE.md | 15,665 | | order template for reference workers |
| docs/workers/FINAL_REVIEW_ORDER_TEMPLATE.md | 5,121 | | order template for the independent review |
| docs/workers/COMPILED_PARTS.md | 4,425 | | what the compiler emits for a worker |
| docs/workers/WORK_ORDER_TEMPLATE.md | 1,709 | | generic order template |
| .claude/agents/omd-*.md (20) | 112,395 | | mirror of the product agents (agents/); 20 of 20 differ from agents/ byte-wise |
| .claude/agents/ops/*.md (6) | 11,794 | | internal agents: builder, measure-analyst, rule-checker, scout, showcase, source-researcher |
| .claude/hooks/*.cjs + lib (6) | 31,221 | | the product hooks, installed on ourselves (each carries an `omd:installed-hook` hash) |
| .claude/settings.json | 1,550 | | wires 5 hooks: UserPromptSubmit, SessionStart ×2, PostToolUse on Edit/Write, Stop |
| .claude/settings.local.json | 1,456 | | permissions and plugin switches; no hooks |
| .claude/skills/skill-rules.json | 24,307 | 24,307 | the hook that used to read it says in its header that the file was removed from use on 2026-05-07; still tracked |
| scripts/context_restore.sh | 2,172 | | SessionStart hook; output measured above |
| Memory folder | 175,136 (52 files) | | index 10,664 B; contents not quoted here |
| Other top-level docs/*.md and *.json | 1,960,707 for all 92 on main | | table in 3.4 |

Per file, .claude/agents (state branch, bytes): a11y-auditor 6,526; art-director 5,555; asset-curator 13,575; codex-image 1,950; critic 7,543; design-system-architect 4,736; designer-review 1,872; final-qa 1,398; humanizer 2,797; kr-writer 2,626; locale-adapter 1,977; master 11,363; microcopy 4,806; orchestrator 2,242; persona-tester 5,038; slop-auditor 2,097; ui-junior 7,011; ux-engineer 14,554; ux-researcher 3,967; ux-writer 10,762. ops/: builder 1,739; measure-analyst 1,658; rule-checker 1,854; scout 1,744; showcase 1,931; source-researcher 2,868. Hooks: post-edit-watch.cjs 11,010; session-end-foldin.cjs 5,053; session-state-loader.cjs 3,873; skill-activation.cjs 4,586; lib/preferences-parser.cjs 3,064; lib/preferences-writer.cjs 3,635.

Three things the hooks do to our own sessions that nobody asked for: the PostToolUse hook (296 lines) runs on every Edit and Write and appends "drift" entries to .omd/preferences.md, which is now 139,100 B with 220 pending entries; the SessionStart hook reports that count every session; no one has reviewed them. These are product hooks working as designed on a repository that is not their intended user.

### 3.2 Root instructions, claim by claim

Classes: **R** restates code, types or another document; **E** mechanically enforceable; **J** judgment. "Stale" marks a claim that is no longer true.

**CLAUDE.md (state branch, 4,006 B)**

| Claim | Class | Replacement or note |
|---|---|---|
| The codebase is yours; clean up duplicates and old structure while working | J | keep, one sentence |
| Reference values are measured facts; change them only on a new measurement | E in part | the pre-commit data-plane gate already runs on web/references/; add to it: a changed token value must come with a new session in data/evidence-ledger.json (extend `web/scripts/build-evidence-ledger.mjs --check`). The "taste" part stays J |
| Owner decisions follow docs/AUTONOMY_LOOP.md §1 | R | pointer; keep one line |
| Unrequested changes are listed in the report, from the diff | J, E in part | `scripts/report/build.mjs` can refuse a report.json without an "unrequested" field |
| Everything the owner reads is in Korean | J, E in part | build.mjs can reject report text with no Hangul |
| Announce long work, update, end with a summary | J | keep |
| Reports do not end in a question; only owner decisions are asked, with options and a recommendation | E in part | schema on the "to decide" cards in report.json: `change`, `open` (one URL or file), `recommendation` required. build.mjs today validates only that pictures exist (one `throw`, line 39) |
| Decisions are never named by number or internal name only | J | the schema above covers the fields, not the wording |
| The report is one artifact page with five groups, republished at the same address | E | build.mjs: require the five groups; then delete the sentence |
| Screens to approve are pictured before and after at 1440 and 390 | E | build.mjs: each approval card needs both widths and, for a change, both states |
| ROADMAP is canonical; parallel rules in PARALLEL_WORK | R | pointer |
| Workers only for independent work; Codex at most 4, Claude agents at most 2 | Stale + E | Codex is not used since 2026-12-10. The cap belongs in the launcher (`wm.py pick` can refuse when the count is reached) |
| UI work: still mock-ups first, owner confirms, then build | J + E in part | a PR check: a diff under web/src/app or web/src/components needs a label the owner sets. Needs the owner (it changes how merges work) |
| Scripts named by committed docs live in the repository | E | new `scripts/check-doc-paths.mjs` in pre-commit: every `scripts/...`, `web/scripts/...` and `docs/...` path named in CLAUDE.md, AGENTS.md, ROADMAP, AUTONOMY_LOOP, PARALLEL_WORK and docs/workers/ must exist. It fails today: see 3.3 |
| No windowed browser while the owner is at the computer | J | time of day is not known to a check |
| main changes by PR only; agents commit, the main session pushes | R | a global hook already denies pushes to main; keep half a line for the agent rule |

**AGENTS.md (16,243 B, same on both branches; it also ships in the npm package)**

| Section | Bytes | Class | Note |
|---|---|---|---|
| Repository quick map | 1,844 | R, partly stale | says a root `references` symlink is derived from web/references: it exists in the working tree but is ignored by .gitignore (`/references`), so a fresh clone or a worktree does not have it. Says artifacts/reference-evidence is 145 MB: it is 2.34 GiB; 145 MiB is the size of reference-evidence-2026-07. Says packages/mcp/data/references is derived: packages/mcp/data holds only .gitkeep and the package README says "archived" |
| Build / test / lint | 216 | R | package.json says the same |
| Design harness mode, Codex flow, checkpoints | 3,421 | R of .claude/agents/omd-master.md and skills/omd-harness | product text for Codex users: **owner decides** |
| OmD apply | 565 | R of skills/omd-apply | product text: **owner decides** |
| Browser execution for the restart tracks (2026-09-07) | 1,494 | Stale for us | it instructs Codex sessions of this project; Codex is not used. Dated owner preference: **owner decides** |
| Product surface ownership | 3,269 | mostly R of code that tests appear to pin (read from test names, section 9) | the h1 and title format, JSON-LD types, the /builder redirect, Korean item pages and hreflang are asserted in `web/src/app/(en)/design-systems/[id]/page.test.ts`, `(ko)/ko/design-systems/[id]/page.test.ts`, `web/__tests__/prune-redirects.test.ts` and the sitemap tests. What tests cannot hold: "preview means the item page", and the acceptance path Home → row → item page → #use. Dated owner decisions: **owner decides** whether the history moves to docs/REDESIGN_DECISIONS_2026-10-01.md |
| Hard rules | 4,170 | J with E parts; **keep list** | per rule below |
| Session continuity protocol | 748 | E in part | "keep the file short" is the rule this audit found broken; make it the check in section 1 |

Hard rules, one by one (all stay; the column says what a check could carry so the prose can be shorter, with the owner's agreement):

| Rule | Class | Check that could carry part of it |
|---|---|---|
| Unknown means absent, at the smallest boundary | J + E | web/__tests__/catalog-integrity.test.ts already walks every reference; add a property test: for each reference, removing one token group from the fixture removes only that group from the rendered item page |
| Never replace the body or add Partial chrome | J + E | a render test that no item page contains status chrome in place of a section |
| Reference depth (§1 and §3 content) | J | sampling by a reviewer of the other model family |
| Narrative evidence is not token evidence; domains are separate | J | none |
| No unlabelled font substitution | E mostly | `web/src/lib/fonts/substitutes.test.ts` exists (9 tests); extend it to fail on any rendered family that is neither the brand face nor labelled |
| Never fabricate; no `[FILL IN]` from a new writer | E | a grep test over writer output (`test/unit/skills/omd-core-v2-writer-cutover.test.mjs` is the place) |
| No token outside DESIGN.md without Phase 5 | E in part | the PostToolUse hook already detects exactly this |
| A component library is not a brand reference; use a nonsense-path control | J + E | a script that fetches the name's page and a nonsense path and compares bytes would make the control automatic (network; run by the main session) |
| Never download from Pinterest | E | a denylist test in the asset-fetch path |
| Never emit SUS / NPS from synthetic personas | E | a grep test over persona-tester output schemas |
| Never auto-skip checkpoints | J + E | the harness state file could refuse to advance without a recorded user reply |
| Never delete a run directory | E | a PreToolUse hook that denies `rm` under .omd/runs and artifacts/reference-create |

**docs/CURRENT_STATE.md, top block (state branch)**

The header (3 lines) is a rule: "this file is kept short"; the restore script reads "about 5 KB". Class E, and broken: the "now" block is 472 lines and 155,156 B (90,278 characters), with 295 bullet lines, 163 lines carrying an owner quote mark, 81 sub-headings, 27 distinct month/day stamps and one line of 4,686 B. I did not classify its 155 KB sentence by sentence. By shape it is a dated log of decisions and results, not instructions: the part a new session needs is the first paragraph (what is waiting on the owner, the report address, what is running). Replacement: the size check of section 1; the dated material moves to docs/archive/state/ as the file's own header prescribes. Because the block is dense with dated owner quotes, moving is fine and deleting is **owner decides**.

**docs/workers/ROLES.md (state branch, 15,405 B)**

| Part | Class | Note |
|---|---|---|
| §1 assignment (2026-11-11), 3,414 B, a 13-row table | Stale + R | the 12/10 section says in bold that it overrides this table and the 11/30 section. Three rows assign work to Codex and one more names it as a second reader |
| 12/10 section: role table | R | restates `~/.claude/worker-models/config.json`, which `wm.py show` prints. The section itself says "do not read model names from this document" |
| 12/10 section: what Codex's removal stopped, cross-family review, what agy cannot do, quota | J + facts | keep; the quota line is a dated reading (12 % on 12/10) and will be wrong within days |
| 11/30 section (Codex 6.2), 3,057 B | Stale | void by the 12/10 section; carries a dated owner quote: move to archive, **owner decides** on deletion |
| §2 notes per model | J | keep; the Codex paragraph is stale |
| §3 six things to write in an order | J; item 6 (isolation) is E | the eval runner should create the empty HOME itself and fail if a transcript opens a state document |
| §4 bottlenecks table (Oct to Nov) | R of history | seven of its twelve rows already say "make this a script". It is the to-do list for this audit's conversions and belongs in ROADMAP T0, not in a roles document |

Section sizes: §1 3,414 B, 12/10 section 4,868 B, 11/30 section 3,057 B, §2 1,919 B, §3 684 B, §4 2,379 B. The 12/10 section overrides §1's table and the 11/30 section, so up to 6,471 B of the file is void by its own text (three bullets under §1's table still hold).

### 3.3 Paths that steering documents name and that do not exist on main

Found while checking the claims above; each is what `check-doc-paths.mjs` would catch.

- AGENTS.md: the root `references` symlink is local-only (ignored by .gitignore), so the path it names is missing in a fresh clone.
- ROLES.md (12/10) and the audit brief: `scripts/lang/skill-eval/run-arm.sh` exists only on the state branch; main has `scripts/lang/kana-eval/run-arm.sh`.
- docs/PARALLEL_WORK.md: the landing worktree `.claude/worktrees/reverify-w1` and `../oh-my-design-3d` are not in `git worktree list`; its inventory says 20 worktrees, there are 15.
- `scripts/check-mirror-drift.mjs` says "run this before every commit that touches either tree" and that the two trees are "kept identical by hand"; no hook, npm script or workflow runs it (its only callers are `scripts/wave-close.mjs` and documents), and the statement is out of date: `web/scripts/sync-catalog.mjs` re-copies the mirror and `catalog-integrity.test.ts` asserts it (C1).

### 3.4 The rest of docs/ (main): which files are read again

Inbound references were counted by file name over all tracked text except the archives, the journals, CHANGELOG, benchmark reports, test-v2 and the reference trees. "Code" means a reference from a file that is not Markdown; "live" means from CLAUDE.md, AGENTS.md, CURRENT_STATE, ROADMAP, AUTONOMY_LOOP, PARALLEL_WORK, ROLES or package.json. A count of 0 / 0 / 0 is the evidence for "one-off": 30 files, 225,919 B. Files with no code and no live reference: 66 files, 798,478 B. Many of them record owner decisions with dates, so the proposal is to move them under docs/archive/, never to delete without the owner.

| File | Bytes | Inbound (all) | from code | from live docs |
|---|---|---|---|---|
| ADOPTION_CHAIN_2026-09-18.md | 9,452 | 0 | 0 | 0 |
| ADOPTION_TRUNCATES_BODY_2026-09-20.md | 3,674 | 0 | 0 | 0 |
| AI_SLOP_RESEARCH.md | 11,384 | 0 | 0 | 0 |
| ANALYTICS_RECOVERY_2026-09-18.md | 2,926 | 0 | 0 | 0 |
| APHRODITE_HANDOVER.md | 14,107 | 2 | 0 | 0 |
| APHRODITE_REBOOT_2026-09-07.md | 7,234 | 5 | 0 | 0 |
| ASIDE_PIPELINE_2026-09-22.md | 5,485 | 0 | 0 | 0 |
| BENCHMARK_RESTART_2026-09-07.md | 10,242 | 4 | 0 | 0 |
| BLOG_ARTICLE_QUEUE.md | 5,742 | 7 | 0 | 1 |
| BLOG_PUBLISH_PLAYBOOK.md | 9,226 | 7 | 0 | 1 |
| BLOG_SUBDOMAIN_PLAN.md | 16,948 | 1 | 0 | 0 |
| CAPTURE_ATTRIBUTION_2026-09-17.md | 7,551 | 0 | 0 | 0 |
| CAPTURE_PIPELINE_RETRO.md | 14,011 | 1 | 0 | 0 |
| CJK_EXPANSION_CANDIDATES_2026-09-17.md | 4,990 | 2 | 0 | 0 |
| CLI_QUICKSTART.md | 16,016 | 5 | 2 | 1 |
| CLI_V2_AUTOPILOT_CONTRACT.md | 7,844 | 3 | 2 | 0 |
| CLI_V2_STRATEGY.md | 6,851 | 0 | 0 | 0 |
| CN_WAVE1_CANDIDATES_2026-09-22.md | 5,322 | 0 | 0 | 0 |
| COLLECTOR_MODEL_TRIAL_2026-09-22.md | 20,702 | 0 | 0 | 0 |
| CONTENT_TRACKING.md | 2,484 | 5 | 1 | 0 |
| CORE_TYPOGRAPHY_ASSETS_GAP_2026-09-21.md | 3,643 | 0 | 0 | 0 |
| CORE_V2_DISTANCE_2026-09-17.md | 4,200 | 0 | 0 | 0 |
| DEAD_CITATIONS_2026-09-21.md | 10,746 | 0 | 0 | 0 |
| DESIGN_MD_CORE_V2_MIGRATION_PLAN.md | 16,906 | 4 | 2 | 1 |
| DRIFT_MEASUREMENT_2026-09-20.md | 12,308 | 2 | 1 | 1 |
| EGO_LITE_SETUP_2026-09-22.md | 5,510 | 0 | 0 | 0 |
| EXPANSION_BRIEF_2026-09-22.md | 7,213 | 1 | 0 | 0 |
| EXPANSION_PLAN_2026-09-20.md | 13,057 | 1 | 0 | 0 |
| FRESHNESS_CONFLICT_2026-09-16.md | 5,168 | 0 | 0 | 0 |
| GROWTH_DECISIONS_2026-09-29.md | 13,118 | 2 | 0 | 0 |
| GROWTH_PLAN_2026-09-29.md | 32,646 | 4 | 0 | 0 |
| GROWTH_PLAN_2026-10-13.md | 9,308 | 1 | 0 | 0 |
| GROWTH_PLAN_2026-11-03.md | 5,528 | 0 | 0 | 0 |
| HANGUL_LAUNCH_PLAN_2026-10-21.md | 4,087 | 3 | 3 | 0 |
| HANGUL_VIRAL_2026-11-05.md | 10,306 | 1 | 1 | 0 |
| JP_DEPTH_2026-09-21.md | 19,889 | 0 | 0 | 0 |
| KRDS_ADOPTION_BLOCKED_2026-09-19.md | 5,562 | 0 | 0 | 0 |
| MCP_SCREENS_2026-11-23.md | 7,863 | 2 | 1 | 0 |
| MCP_V2_SPEC_2026-10-29.md | 15,243 | 2 | 0 | 0 |
| MEASURABILITY_SURVEY_2026-09-17.md | 3,347 | 0 | 0 | 0 |
| MEASUREMENT_METHOD_2026-09-22.md | 19,151 | 1 | 0 | 0 |
| MIGRATION_TYPED_PROMOTION_2026-09-18.md | 9,350 | 0 | 0 | 0 |
| MOTION_TEMPLATE_2026-09-17.md | 11,836 | 2 | 1 | 0 |
| NARRATIVE_CONTEXT_DESIGN_HARNESS.md | 14,570 | 3 | 0 | 0 |
| NATIVE_CORE_AUTHORING_2026-09-21.md | 8,933 | 1 | 0 | 0 |
| NEXT_2026-09-21.md | 7,242 | 2 | 0 | 0 |
| OMD_2_0_GOALS_REVIEW_2026-08-18.md | 5,496 | 0 | 0 | 0 |
| OMD_2_0_GROK_RESTART_SEED.md | 4,809 | 3 | 1 | 0 |
| OMD_2_0_LUNA_MAX_RELEASE_PLAN.md | 9,857 | 2 | 1 | 0 |
| OMD_3TRACK_PLAN.md | 19,399 | 9 | 0 | 0 |
| OMD_APHRODITE_PLAN.md | 4,103 | 1 | 0 | 0 |
| OMD_DOGFOOD_2026-09-02.md | 2,390 | 2 | 0 | 0 |
| OMD_EXECUTION_BOARD_2026-09-07.json | 43,341 | 3 | 0 | 0 |
| OMD_EXECUTION_DESIGN_2026-09-17.md | 52,379 | 1 | 0 | 0 |
| OMD_EXECUTION_PLAN_2026-09-07.md | 33,929 | 6 | 0 | 0 |
| OMD_EXECUTION_PLAN_2026-09-16.md | 16,202 | 1 | 0 | 0 |
| OMD_FORMAT_STRATEGY_2026-09-16.md | 26,153 | 1 | 0 | 0 |
| OMD_GPT90_PLAN_2026-09-08.md | 5,492 | 1 | 0 | 0 |
| OMD_GPT90_RESULT_2026-09-08.md | 9,436 | 0 | 0 | 0 |
| OMD_NEXT_ROADMAP_2026-09-08.md | 11,206 | 5 | 0 | 0 |
| OMD_PLAN_2026-09-02.md | 21,011 | 5 | 0 | 0 |
| OMD_ROADMAP_2026-09-16.md | 56,994 | 4 | 0 | 0 |
| OMD_SPRINT_SEED_2026-09-02.md | 5,408 | 2 | 0 | 0 |
| OMD_T1T2_EXECUTION_PLAN.md | 5,061 | 1 | 0 | 0 |
| OMD_T3_RESTART_PLAN.md | 7,910 | 2 | 0 | 0 |
| OWNER_DECISIONS_2026-09-17.md | 10,020 | 0 | 0 | 0 |
| PALETTE_GROUNDING_2026-09-17.md | 5,934 | 0 | 0 | 0 |
| PAYPAY_STYLEGUIDE_TRAP_2026-09-21.md | 6,815 | 0 | 0 | 0 |
| PLAN_2026-09-18.md | 11,686 | 0 | 0 | 0 |
| PRIMARY_TASKS_2026-09-18.md | 6,798 | 0 | 0 | 0 |
| PROBE_BRIEF.md | 10,315 | 3 | 2 | 0 |
| PROPOSAL_FORMAT_FONT_SHADER_2026-10-13.md | 7,248 | 0 | 0 | 0 |
| PROVIDER_ROUTING_POLICY.md | 4,879 | 11 | 3 | 0 |
| PUBLIC_CORE_SCHEMAS.md | 1,247 | 0 | 0 | 0 |
| REDESIGN_DECISIONS_2026-10-01.md | 5,688 | 7 | 3 | 1 |
| REDESIGN_R11_PLAN_2026-10-20.md | 14,967 | 24 | 22 | 0 |
| ROUTE_IDENTITY_2026-09-17.md | 5,539 | 0 | 0 | 0 |
| SKILL_3D_HERO_DESIGN_2026-11-06.md | 4,694 | 1 | 0 | 0 |
| SKILL_BRAND_LOOK_DESIGN_2026-11-09.md | 36,759 | 3 | 1 | 1 |
| SOURCE_INDEX_BLINDNESS_2026-09-17.md | 27,159 | 1 | 0 | 0 |
| SURFACE_SWEEP_2026-09-21.md | 7,985 | 1 | 0 | 0 |
| THREADS_PLAN_2026-11.md | 13,587 | 1 | 1 | 0 |
| VERIFICATION_V2_BACKLOG_2026-09-17.md | 8,103 | 2 | 1 | 0 |
| VOCABULARY_RESURVEY_2026-09-21.md | 9,726 | 1 | 0 | 0 |
| WAVE1_SERENDIE_2026-09-21.md | 9,410 | 0 | 0 | 0 |
| WORKER_PLAN_2026-10-29.md | 20,510 | 5 | 3 | 0 |
| WRONG_MARKET_CAPTURES_2026-09-21.md | 4,004 | 1 | 0 | 0 |

Sub-folders of docs/ on main: design-md-weight 1,320 files, 27.89 MB (measurement output; its generator `scripts/measure-design-md-weight.mjs` has no inbound reference); research 113 files, 4.18 MB; archive 9 files, 2.41 MB (one file is 1.75 MB); readme 4 files, 2.22 MB (four GenUI recordings the READMEs show); reviews 167 files, 1.95 MB; design-excellence 152 files, 0.82 MB (138 of them are also committed under .claude/skills/omd-aphrodite/, byte-identical); drafts 19 files, 0.56 MB; primary-tasks-drafts 1 file, 0.50 MB.

## 4. Bucket B: skills and agents shipped to users

skills/ has 35 folders on main. The 35 SKILL.md files are 565,876 B together; their side files are 9,099,841 B, of which 7.28 MB is one generated bundle. package.json `files` ships 33 of them; `src/cli/install-skills.ts` marks two as development-only. `check-counts.mjs` reports "12 public / 33 bundled"; docs/guide/skills.md links 11 skill pages.

| Skill | SKILL.md bytes | Side files | Side bytes | Script files | In npm `files` | In docs/guide/skills.md | Description language | Named outside its own folder (files) |
|---|---|---|---|---|---|---|---|---|
| claude-design | 30,523 | 7 | 156,619 | 5 | yes | no | Korean | src 2, site 2, tests 2, scripts 1, package/README 1 |
| hangul | 53,407 | 73 | 387,266 | 7 | yes | yes | English | src 1, site 45, tests 2, other skills/agents 14, scripts 11, package/README 1 |
| omd-3d-hero | 23,584 | 7 | 84,800 | 6 | yes | no | English | src 1, site 2, other skills/agents 1, package/README 1 |
| omd-aphrodite | 15,223 | 0 | 0 | 0 | yes | no | Korean | src 2, site 1, tests 1, other skills/agents 2, package/README 1 |
| omd-apply | 79,128 | 4 | 159,979 | 3 | yes | yes | Korean | src 2, site 13, tests 17, other skills/agents 7, scripts 2, package/README 1 |
| omd-asset-fetch | 11,534 | 0 | 0 | 0 | yes | no | Korean | src 1, site 1, other skills/agents 3, package/README 1 |
| omd-autopilot | 36,826 | 20 | 474,606 | 0 | yes | yes | English + Korean terms | src 2, site 4, tests 19, other skills/agents 2, scripts 5, package/README 1 |
| omd-brand-look | 6,944 | 6 | 84,956 | 5 | no (dev-only) | no | English | src 1 |
| omd-cjk-type-shader | 15,912 | 2 | 37,134 | 1 | yes | yes | English + Korean terms | src 1, site 7, other skills/agents 2, package/README 1 |
| omd-codex-image | 7,620 | 0 | 0 | 0 | yes | no | Korean | src 1, site 2, other skills/agents 3, package/README 1 |
| omd-designer-review | 9,548 | 0 | 0 | 0 | yes | no | Korean | src 1, site 2, other skills/agents 6, package/README 1 |
| omd-experiment-gallery | 7,620 | 0 | 0 | 0 | yes | no | English + Korean terms | src 1, site 1, package/README 1 |
| omd-feel | 12,385 | 2 | 155,602 | 0 | yes | yes | Korean | src 1, site 7, tests 2, other skills/agents 2, scripts 1, package/README 1 |
| omd-final-qa | 8,249 | 0 | 0 | 0 | yes | no | English + Korean terms | src 1, site 2, tests 2, other skills/agents 3, package/README 1 |
| omd-harness | 35,609 | 6 | 21,609 | 0 | yes | no | Korean | src 2, site 3, tests 10, other skills/agents 13, scripts 5, package/README 1 |
| omd-humanize | 7,824 | 3 | 6,939 | 0 | yes | yes | Korean | src 1, site 4, tests 3, other skills/agents 5, package/README 1 |
| omd-init | 25,668 | 1 | 15,181 | 1 | yes | yes | Korean | src 2, site 9, tests 7, other skills/agents 15, scripts 1, package/README 1 |
| omd-issue | 6,917 | 0 | 0 | 0 | yes | no | Korean | src 1, site 1, package/README 1 |
| omd-kr-writer | 19,337 | 0 | 0 | 0 | yes | no | Korean | src 1, site 3, tests 1, other skills/agents 3, package/README 1 |
| omd-lab-02-design-harness | 4,950 | 54 | 119,125 | 1 | no (dev-only) | no | Korean | src 1, other skills/agents 1 |
| omd-landing | 16,396 | 0 | 0 | 0 | yes | yes | English | src 1, site 3, tests 1, other skills/agents 2, package/README 1 |
| omd-learn | 10,600 | 0 | 0 | 0 | yes | no | Korean | src 1, site 1, tests 3, other skills/agents 2, package/README 1 |
| omd-locale-adapter | 5,436 | 0 | 0 | 0 | yes | no | Korean | src 1, site 3, tests 2, other skills/agents 4, package/README 1 |
| omd-media | 7,001 | 0 | 0 | 0 | yes | no | English | src 1, site 1, package/README 1 |
| omd-orchestrator | 9,799 | 1 | 273 | 0 | yes | no | English + Korean terms | src 1, site 2, tests 2, other skills/agents 2, package/README 1 |
| omd-reference-capture | 33,934 | 4 | 7,288,668 | 1 | yes | no | Korean | src 1, site 1, tests 3, other skills/agents 5, package/README 1 |
| omd-remember | 5,153 | 0 | 0 | 0 | yes | no | Korean | src 1, site 1, tests 1, other skills/agents 2, package/README 1 |
| omd-restraint | 16,001 | 5 | 56,890 | 2 | yes | yes | Korean | src 2, site 3, other skills/agents 1, package/README 1 |
| omd-setup | 4,557 | 0 | 0 | 0 | yes | no | English | src 2, site 1, other skills/agents 1, scripts 1, package/README 1 |
| omd-shader-hero | 13,851 | 4 | 38,779 | 2 | yes | yes | English | src 1, site 3, other skills/agents 5, package/README 1 |
| omd-showcase | 2,512 | 0 | 0 | 0 | yes | no | English | src 1, site 1, package/README 1 |
| omd-slop-audit | 7,203 | 3 | 11,195 | 0 | yes | yes | Korean | src 1, site 3, tests 1, other skills/agents 3, package/README 1 |
| omd-sync | 6,875 | 0 | 0 | 0 | yes | no | English + Korean terms | src 1, site 2, tests 1, other skills/agents 2, package/README 1 |
| omd-taste | 5,724 | 0 | 0 | 0 | yes | no | Korean | src 1, site 1, tests 3, package/README 1 |
| omd-update | 2,026 | 1 | 220 | 0 | yes | no | English | src 1, site 1, tests 2, package/README 1 |

The last column counts tracked files under src/, web/src, docs/guide, test/unit, skills/, agents/, scripts/, .github, package.json, README.md and web/public/llms.txt that contain the skill's name as a word; the .claude and .agents mirrors were left out. A skill named `hangul` also matches the site's /hangul code, so its count overstates.

Observations:
- **Description language is mixed:** the listing a user's agent sees is Korean for about half the skills and English for the rest. Whether an English-speaking user's agent triggers the Korean ones as reliably is an ablation question (section 7), not something this inventory can answer.
- **omd-apply:** one section, "Phase 2.25 — Contract-first edit + acceptance packet", is 60,874 B of the file's 79,128 B.
- **omd-reference-capture:** the 7.28 MB side file is built by tsup from `web/scripts/capture-reference-evidence.ts` (tsup.config.ts lines 100 to 104) and committed.
- **omd-lab-02-design-harness:** 55 files, 119 KB, development-only, holds run records (`runs/v4-self-test`). Run records are on the keep list: **owner decides**.
- **omd-codex-image**, the two `agents/openai.yaml` files, .codex/agents (20 TOML files), .codex/data (4 files; the whole .codex tree is 0.71 MB) and .agents/skills (35 tracked files, 0.17 MB): product-side Codex support that users install. Not legacy. **Owner decides.**
- **agents/:** 20 product agents plus AGENT.md, 116,570 B. The .claude/agents mirror differs from every one of them byte-wise (the installer rewrites them), so the mirror cannot be checked by simple equality; `scripts/sync-runtime-mirrors.cjs --check` is the existing check and runs only at publish time.
- **Data shipped three times:** reference-fingerprints.json (0.56 MB) is tracked under data/, .claude/data/ and .codex/data/.

### Sample classification of the six largest SKILL.md files

This is a sample, not a full reading. For each file I took the section sizes and three 520-byte windows at 25 %, 50 % and 75 % of the text (18 windows in all) and classified what the window says. Counts of imperative lines (must, never, 금지, 반드시 and similar) are from a pattern match over the whole file.

| Skill (bytes) | Imperative lines | Code fences | What the three windows contain | Class of the sampled text |
|---|---|---|---|---|
| omd-apply (79,128) | 76 | 4 | all three sit in Phase 2.25 and spell out a JSON packet: required keys, exact literals, cardinalities, which selectors a runner rejects, which boolean fields must be true for "quality closure" | E: this is a schema and a validator written as prose. `scripts/reflow-artifact.mjs` (116 KB) and `reflow-browser.py` (42 KB) already implement a runner; a JSON Schema plus the runner's own error messages could carry most of 60 KB. Largest single candidate in bucket B |
| hangul (53,407) | 17 | 3 | a typography rule with its source (HG-14), a scope statement (law is not the subject), checker behaviour (which files it skips, how `--context` is chosen) | rule text: J where it explains why, E where a checker already tests it (the file names two deterministic checkers); the checker-behaviour window is R of `scripts/check.mjs` and `copy-check.mjs` |
| omd-autopilot (36,826) | 65 | 0 | exact CLI commands for staging and adoption, a wall-clock budget split (first 40 %), data-rendering rules for dashboards | first is R of the CLI (`omd design-md ...`), second is E (the controller can enforce the budget), third is J |
| omd-harness (35,609) | 39 | 21 | shell that locates and runs a helper, a fixed question batch with its answer file format, a keyword → surface table | R / E: bootstrap shell, a JSON shape and a lookup table are code kept in Markdown. The file's largest section, Step 2.5 (12,155 B), describes what `scripts/ctx-prime.cjs` computes |
| omd-reference-capture (33,934) | 25 | 17 | a licence-note template, a browser-harness call pattern with inline JS, a JS extraction snippet | R / E: templates and snippets that could be files the skill copies or runs. The file also keeps headings for retired phases ("Phase 0 (v1.3.3 폐기)", "Phase 6.5 retired clone outputs", "Legacy mode metadata") |
| claude-design (30,523) | 36 | 6 | script behaviour and flags, the driver's waiting protocol for a questions tab, UI steps for the create panel | first is R of the scripts' own help, second and third are J (operating a third-party UI that changes) |

Reading of the sample: of 18 windows, about 11 describe a schema, a command, a table or a template that already exists as code or could be a file; about 5 are judgment; 2 are scope statements. That is a sample of 9 KB out of 269 KB and should be treated as a reason to run the ablation on these six first, not as a measurement of the whole.

## 5. Bucket C: code, tests, CI, hooks and tooling

Tracked on main: 11,289 files, 245.4 MB.

| Top-level | Files | MB | Note |
|---|---|---|---|
| web/ | 3,580 | 82.13 | web/references 53.58 (621 DESIGN.md files are 14.4 MB; five `_research` screenshots are 5.7 MB), web/src 16.25, web/public 10.18 |
| design-md/ | 2,227 | 53.08 | exact copy of web/references (below) |
| docs/ | 1,891 | 42.60 | 27.89 is docs/design-md-weight |
| test-v2/ | 1,076 | 23.03 | 90-comparison is 744 files, 17.35 |
| benchmarks/ | 1,210 | 14.56 | one bench: fixtures 6.89, tasks 2.46, scripts 2.23, reports 1.91 |
| .claude/ | 365 | 10.68 | skills mirror 9.93 |
| skills/ | 238 | 9.67 | 7.28 is one bundle |
| test/ | 156 | 2.20 | test/unit/bench is 83 files, 1.38 |
| data/ | 30 | 2.15 | |
| artifacts/ | 83 | 1.49 | local-store.manifest.json is 1.41 (keep list) |
| scripts/ | 252 | 1.37 | |
| everything else | | under 1 each | src/ is 11 files, 0.22 MB |

### Findings

**C1. design-md/ duplicates web/references/ exactly.** Evidence: all 2,227 blobs in design-md/ have the same hash as the file at the same path under web/references/ (which has 19 more files, all under `krds/.omd/`). Last commit touching design-md: 2026-11-30. It is kept equal by `web/scripts/sync-catalog.mjs` (step 3, "byte-identical re-copy") and asserted by `web/__tests__/catalog-integrity.test.ts` (line 473: the mirror "must exist AND be byte-identical"), which the pre-commit data-plane gate and CI both run. The older guard `scripts/check-mirror-drift.mjs` (11,900 B) is wired to nothing and is itself a removal candidate. Readers that name `design-md` in code: `src/cli/book.ts`, `web/scripts/sync-catalog.mjs`, `scripts/fonts/apply.mjs`, `scripts/design-md-v3/*`, `web/scripts/apply-state-values.mjs`, `scripts/collection-r4/make-folder.py`, the pre-commit path list, and three tests. Removing the copy saves 53 MB per checkout (15 worktrees today) and one copy step in every landing; the git history keeps its objects. The public path `design-md/<id>/DESIGN.md` may be linked from outside: **owner decides**. No new guard is needed in the meantime; the test already holds the copy equal.

**C2. .claude/skills/ is a tracked mirror of skills/.** 327 files, 9.93 MB; 133 identical to skills/, 36 differing, 158 with no counterpart (mostly the eight internal skills that exist only there, such as omd-add-reference and omd-batch-launch, and the aphrodite docs copy). It cannot simply be generated: the internal-only skills live nowhere else. The 7.28 MB bundle inside it can (it is byte-identical to the one under skills/).

**C3. Generated files in git.** `web/src/data/reference-verification.generated.ts` 7.89 MB, `registry.generated.ts` 2.52 MB, `search-descriptors.generated.json` 0.94 MB, `reference-quality.generated.ts` 0.38 MB, `presets.generated.ts` 0.28 MB, `web/public/llms-full.txt` 0.55 MB, the 7.28 MB capture bundle twice. `check:reference-pipeline` rebuilds the registry and fails on a diff in `registry.generated.ts` (and in three small generated files not listed here), so at least that one is committed on purpose (Vercel builds from the tree; the bundle must exist for `npx skills add`). `reference-ast.generated.json` is already ignored. The cost is merge conflicts and the "generated files out of step" bottleneck that ROLES.md §4 counts six times; `search-descriptors.generated.json` needs a model to build, so it has to stay. Which of the rest the Vercel build could produce itself is not verified.

**C4. The root suite carries a benchmark that is not running.** test/unit/bench: 82 files, 1,046 tests, 143 s summed. Skips: 180, all in this folder. Unconditional `describe.skip`: four "Luna Max" files (10 + 4 + 54 + 12 tests) and the autopilot smoke controller (26 tests), 106 tests that can never run. Environment-gated: 14 greenfield end-to-end files and two more (they need a browser flag), plus 3 that need an artifact root. Splitting the folder into its own `npm run test:bench` (run on a change under benchmarks/ or test/unit/bench, and nightly) would take it out of every PR; deleting the 106 dead tests and the Luna files is a benchmark-track decision: **owner decides**.

**C5. Gates that cannot fail.** In web/__tests__/catalog-integrity.test.ts two tests are advisory and only print: "143 refs render an empty Guidelines section" and "llms.txt Examples missing 304 brands". The block "adopted references survive every catalog reader" is skipped because no reference is adopted, so that whole block is vacuous on the state branch. `design-md-v3-parity` is skipped unless LEGACY_ROOT is set, which CI never sets. `gate:quality:strict` exists as an npm script and is in no workflow. Each should either become a real assertion with a ratchet (fail if the count rises above today's number) or be removed.

**C6. Tests that read generated output.** The slowest web files walk every reference through generated data: catalog-integrity (641 tests, 10.5 s), evidence-integrity (8 tests, 9.0 s), mcp/search (9 tests, 5.4 s), og-image-paths (4 tests, 4.5 s, renders every item page twice), the two item-page files (3.8 and 2.6 s). They grow with the catalog (the vitest config raised the timeout to 30 s for this reason). The item-page render is repeated by at least four files; a shared rendered fixture would remove the repeats. Not measured: how much.

**C7. Scripts with no caller.** 336 files under scripts/ and web/scripts/ on main; 98 are test fixtures. Of the other 238, 26 (154 KB) are named nowhere else in the tracked tree and 41 (262 KB) are named only by Markdown or text files. Method: file-name match, so a script a person runs by hand from a document's instruction counts as "docs only", and one that is run from memory counts as "none". Treat the first table as candidates to delete after opening each, the second as candidates to archive with the document that names them.

No inbound reference at all:

| Script | Bytes | Last commit |
|---|---|---|
| web/scripts/extract-tokens.mjs | 9,319 | 2026-06-09 |
| web/scripts/token-sheet.mjs | 5,275 | 2026-06-09 |
| web/scripts/token-status.mjs | 6,037 | 2026-06-09 |
| scripts/growth-snapshot.mjs | 2,459 | 2026-06-10 |
| scripts/analytics/SETUP.md | 4,873 | 2026-06-23 |
| scripts/analytics/analyze-modes.mjs | 5,576 | 2026-06-23 |
| scripts/measure-design-md-weight.mjs | 21,704 | 2026-08-22 |
| scripts/publish-r2.mjs | 3,516 | 2026-08-24 |
| web/scripts/survey-uncited-sources.mjs | 6,110 | 2026-09-17 |
| web/scripts/add-fingerprint.mjs | 1,355 | 2026-09-23 |
| web/scripts/reference-deepen/check-claims.mjs | 1,853 | 2026-09-29 |
| web/scripts/reference-deepen/examples/spec-lguplus.mjs | 5,706 | 2026-09-29 |
| web/scripts/reference-deepen/examples/spec-toss-securities.mjs | 5,879 | 2026-09-29 |
| web/scripts/reference-deepen/append-components.mjs | 3,332 | 2026-09-30 |
| web/scripts/reference-deepen/apply-edits.mjs | 1,923 | 2026-09-30 |
| web/scripts/apply-measured-palette.mjs | 9,881 | 2026-10-14 |
| web/scripts/restraint-measure.mjs | 8,778 | 2026-10-16 |
| web/scripts/brand-logo.mjs | 2,122 | 2026-10-17 |
| scripts/readme/record-genui.cjs | 6,330 | 2026-10-23 |
| scripts/content/state-reel.mjs | 26,621 | 2026-11-03 |
| scripts/lang/quote-check.py | 4,618 | 2026-11-12 |
| scripts/collection-r4/names.py | 3,070 | 2026-11-13 |
| scripts/workers/recompile-states.py | 2,936 | 2026-11-13 |
| web/scripts/blog-covers/covers/baemin-typography-decisions.mjs | 1,799 | 2026-11-24 |
| web/scripts/blog-covers/covers/korean-brand-colors-measured.mjs | 1,324 | 2026-11-24 |
| web/scripts/blog-covers/covers/v2-a-design-system-your-agent-can-hold.mjs | 1,642 | 2026-11-24 |

Named only by documents:

| Script | Bytes | Last commit | Named by (first two) |
|---|---|---|---|
| scripts/bench/score-init.mjs | 4,277 | 2026-06-10 | scripts/bench/README.md, web/public/llms-full.txt |
| scripts/bench/score-taste.mjs | 7,561 | 2026-06-10 | scripts/bench/README.md, web/public/llms-full.txt |
| scripts/smoke-md-twins.mjs | 5,060 | 2026-06-22 | web/docs/aeo-and-public-design-md.md |
| scripts/analytics/pull-curation.mjs | 1,911 | 2026-06-23 | scripts/analytics/RESTORE-2026-10.md |
| scripts/analytics/pull-ga4-modes.mjs | 3,586 | 2026-06-23 | docs/ANALYTICS_RECOVERY_2026-09-18.md, scripts/analytics/RESTORE-2026-10.md |
| scripts/analytics/annotate-ga4.mjs | 2,530 | 2026-06-24 | scripts/analytics/RESTORE-2026-10.md |
| scripts/analytics/prune-ga4-keyevents.mjs | 2,724 | 2026-06-24 | scripts/analytics/RESTORE-2026-10.md |
| scripts/analytics/pull-all.mjs | 2,744 | 2026-07-14 | scripts/analytics/RESTORE-2026-10.md, scripts/analytics/SETUP.md |
| scripts/analytics/summarize.mjs | 9,016 | 2026-07-14 | spec/v2-measurement.md |
| scripts/check-browser-harness.sh | 276 | 2026-07-14 | spec/reference-collection-final.md |
| web/scripts/match-state-candidates.mjs | 4,873 | 2026-09-16 | docs/OMD_EXECUTION_DESIGN_2026-09-17.md |
| web/scripts/diagnose-palette.mjs | 5,200 | 2026-09-17 | docs/PALETTE_GROUNDING_2026-09-17.md |
| web/scripts/match-tokens-to-bundle.mjs | 6,767 | 2026-09-17 | docs/PALETTE_GROUNDING_2026-09-17.md |
| web/scripts/survey-measurability.mjs | 8,554 | 2026-09-17 | docs/MEASURABILITY_SURVEY_2026-09-17.md |
| scripts/test-web-core-verifier-closure.cjs | 3,434 | 2026-09-18 | docs/reviews/evidence/core-adoption-2026-09-07/sol-d1-baemin-report.md |
| web/scripts/verify-primary-tasks.mjs | 10,868 | 2026-09-18 | docs/PRIMARY_TASKS_2026-09-18.md |
| web/scripts/compare-component-names.mjs | 5,897 | 2026-09-19 | docs/SOURCE_INDEX_BLINDNESS_2026-09-17.md |
| web/scripts/scout-candidates.mjs | 6,050 | 2026-09-22 | docs/AUTONOMY_LOOP.md, docs/COLLECTOR_MODEL_TRIAL_2026-09-22.md |
| scripts/design-md-v3/mapping.mjs | 252 | 2026-10-13 | docs/research/2026-10-13-format/PHASE1.md, spec/design-md-v3.md |
| scripts/design-md-v3/smoke-pages.sh | 1,135 | 2026-10-13 | docs/research/2026-10-13-format/PHASE2.md |
| scripts/design-md-v3/convert-core-native.mjs | 3,108 | 2026-10-14 | docs/research/2026-10-13-format/PHASE2.md |
| scripts/design-md-v3/run-batch.sh | 1,534 | 2026-10-14 | docs/research/2026-10-13-format/PHASE2.md |
| scripts/design-md-v3/run-samples.mjs | 1,899 | 2026-10-14 | docs/research/2026-10-13-format/PHASE1.md, docs/research/2026-10-13-format/TOSS-VERIFY.md |
| scripts/design-md-v3/writer-idempotence.mjs | 1,519 | 2026-10-14 | docs/research/2026-10-13-format/PHASE2.md |
| web/scripts/apply-state-values.mjs | 12,766 | 2026-10-14 | docs/OMD_EXECUTION_DESIGN_2026-09-17.md |
| web/scripts/migrate-frontmatters.mjs | 43,714 | 2026-10-14 | web/public/llms-full.txt |
| scripts/workers/remeasure.sh | 2,243 | 2026-11-09 | docs/AUTONOMY_LOOP.md, docs/CURRENT_STATE.md |
| scripts/lang/summarize-typography.mjs | 11,712 | 2026-11-12 | docs/drafts/kana/references/measured-jp.md |
| scripts/workers/declared-to-prose.py | 3,245 | 2026-11-12 | docs/research/2026-11-09-collection-method-test.md |
| scripts/workers/land-batch.sh | 4,169 | 2026-11-12 | docs/AUTONOMY_LOOP.md, docs/CURRENT_STATE.md |
| scripts/workers/make-review-order.py | 2,406 | 2026-11-12 | docs/handoff/2026-11-20-code-mode.md, docs/workers/ROLES.md |
| scripts/lang/kana-draft/build_rules.py | 8,862 | 2026-11-13 | scripts/lang/kana-draft/README.md |
| scripts/lang/kana-draft/check_kana_draft.py | 7,811 | 2026-11-13 | scripts/lang/kana-draft/README.md |
| scripts/lang/kana-draft/rules_footer.md | 1,682 | 2026-11-13 | scripts/lang/kana-draft/README.md |
| scripts/lang/kana-draft/rules_header.md | 4,441 | 2026-11-13 | scripts/lang/kana-draft/README.md |
| scripts/t1/summary.mjs | 4,256 | 2026-11-13 | docs/research/2026-11-09-collection-method-test.md |
| scripts/workers/run-queue.sh | 5,882 | 2026-11-13 | docs/AUTONOMY_LOOP.md, docs/PARALLEL_WORK.md |
| scripts/lang/kana-page-stills.mjs | 18,940 | 2026-11-21 | docs/CURRENT_STATE.md |
| scripts/site-audit/designmd-specimen.mjs | 12,595 | 2026-11-21 | docs/CURRENT_STATE.md, docs/research/2026-11-21-site-design-system/diff.md |
| scripts/site-audit/item-hero-stills.mjs | 11,989 | 2026-11-21 | docs/CURRENT_STATE.md |
| scripts/workers/sieve-earlier-record.mjs | 4,759 | 2026-11-21 | docs/CURRENT_STATE.md |

**C8. Archived package still in the tree.** packages/mcp (17 files, 0.15 MB): its README says "archived, deprecated and no longer built or published". Last commit 2026-11-04 was a dependency bump for a CVE, which is maintenance cost for dead code. One live dependency: `scripts/workers/capture-mcp.mjs` uses the MCP SDK installed under packages/mcp (section 6).

**C9. Two journals, three fingerprint files, one orphan rules file.** Root JOURNAL.md (57,692 B, last commit 2026-10-23) next to docs/JOURNAL.md; reference-fingerprints.json three times (C2, bucket B); .claude/skills/skill-rules.json (24,307 B) named only by a comment saying it was removed, by CHANGELOG, by lab run records and by llms-full.txt.

**C10. test-v2/ and docs/design-md-weight/.** test-v2/90-comparison is 744 files, 17.35 MB of comparison screenshots; six files under test-v2/tools ship in the npm package, so the folder cannot go as a whole. docs/design-md-weight is 27.89 MB of per-reference measurement output. Both are experiment records: **owner decides**; moving them to the local-only store that artifacts/README.md describes would take 45 MB out of every checkout.

**C11. Web source files nothing imports (candidates).** Of 243 non-test, non-generated `.ts` / `.tsx` files under web/src outside `app/`, ten are named by no other file under web/src, web/scripts, web/__tests__ or scripts/ (word match on the file's base name): `components/ab-picker.tsx` (2,261 B), `components/component-modal.tsx` (3,807), `components/content-preview-modal.tsx` (8,242), `components/font-card.tsx` (5,392), `components/runtime-font-loader.tsx` (1,217), `components/ui/radio-group.tsx` (1,653), `components/ui/scroll-area.tsx` (1,624), `lib/hot-refs.ts` (1,482), `lib/new-refs.ts` (1,457), `lib/use-mounted.ts` (290): 27.4 KB together. An eleventh hit, `lib/mcp/build-catalog.ts`, is a false positive (web/package.json runs it). None was opened; `cd web && npx tsc --noEmit` and `npx vitest run` after removal is the check. A lint for this (an unused-file rule in the existing eslint config, or `knip`) would keep the list at zero without anyone looking.

## 6. Codex-only worker tooling

Decided 2026-12-10: this project no longer uses Codex; workers are Antigravity Neon first, Claude second (docs/workers/ROLES.md, 12/10 section). The table lists what on main was built for Codex workers. Label **Codex-only** means it has no use without Codex; **neutral** means it works on files and survives; **product / bench** is outside this decision.

| Piece | Bytes | What it does | Depends on it | Label | Under Neon / Claude |
|---|---|---|---|---|---|
| scripts/workers/spawn.sh | 6,076 | starts one background worker: `codex exec` (default, gpt-6.1-sol, effort max) or `claude -p` with `--engine claude`; counts live Codex workers | run-queue.sh, the three make-*-order.py, collection-r4/run.sh; ROLES, ROADMAP, WORK_ORDER_TEMPLATE, PROBE_BRIEF | Codex by default, Claude branch exists | replace model choice with `wm.py pick`; keep the Claude branch or fold it into the Agent tool; an agy branch is new work (no network, no commits) |
| scripts/workers/run-queue.sh | 5,882 | keeps the "Sol slots" filled from a queue file and prints one line per event | documents only (AUTONOMY_LOOP §4, PARALLEL_WORK, ROLES) | Codex-only | a queue runner over the new launcher; nothing exists yet |
| scripts/workers/capture-mcp.mjs | 7,878 | stdio MCP server with one tool, `probe_page`, so a sandboxed Codex worker can run `web/scripts/probe-keyboard-states.mjs` outside its sandbox; uses the MCP SDK under packages/mcp | spawn.sh (`--mcp capture`), remeasure.sh reads the config it records | Codex-only (the sandbox is the reason it exists) | a Claude worker can call the probe script directly; an agy worker cannot capture at all (ROLES: `ref-capture` goes to Sonnet then Opus, "before pilot"). Once it goes, packages/mcp has no user |
| scripts/workers/make-reference-order.py, make-reverify-order.py, make-review-order.py | 3,907 / 6,063 / 2,406 | build a worker folder and its order from the templates | run-queue.sh, each other, collection-r4/make-folder.py | neutral content, written for the Codex sandbox (English, one folder, `probe_page`) | keep; edit the tool paragraph of the templates per engine |
| scripts/workers/land-reference.sh, land-batch.sh | 3,459 / 4,169 | copy a finished worker's output into a worktree and run the pipeline once | AUTONOMY_LOOP §4, ROLES, PARALLEL_WORK | neutral | keep as is |
| scripts/workers/remeasure.sh, scripts/t1/remeasure.mjs | 2,243 / 8,447 | re-measure a worker's controls with no model | AUTONOMY_LOOP §4, ROLES | neutral | keep |
| scripts/workers/sieve-earlier-record.mjs, declared-to-prose.py, recompile-states.py | 4,759 / 3,245 / 2,936 | post-process a worker's draft | CURRENT_STATE; one research note; nothing | neutral | keep the first two; recompile-states.py has no inbound reference |
| scripts/lang/kana-eval/run-arm.sh (main) and scripts/lang/skill-eval/run-arm.sh (state branch only) | 3,526 / not on main | one arm of a skill evaluation on Codex, each run in a workspace outside the repository with an empty HOME and CODEX_HOME | the evaluation plans under docs/research | Codex-only runner, reusable isolation | rewrite the launch line for `claude -p` and `agy`; the isolation part is the valuable half and section 7 needs it |
| scripts/collection-r4/ (7 files) | 27 KB | round 4 of the collection-method experiment; `run.sh <arm> <engine> ...` | one research note | experiment record, Codex arms | archive with its note |
| web/scripts/adapters/run-codex-create.mjs, run-codex-reverify.mjs; web/scripts/check-codex-reverify.ts (`npm run reverify:codex:check`); config/reverify-runner.codex-terra.example.json; config/hybrid-reverify-v2.json | 7,179 / 5,521 / 2,444 | the July runner adapters for Codex "terra" (last commits 2026-07-14) | `web/scripts/run-create-batch.ts` calls run-codex-create.mjs (`npm run create:batch`); `run-reverify-batch.ts` defaults to the codex-terra config (`npm run reverify:batch`); check-codex-reverify.ts is `npm run reverify:codex:check`. No workflow under .github names any of them. A Claude adapter (`run-claude-reverify.mjs`, `config/reverify-runner.claude.example.json`) sits beside them | Codex-only, already superseded in October by scripts/workers | go together with the two batch runners' Codex default, or repoint the default to the Claude adapter. Not opened beyond their headers |
| scripts/wave-run.mjs, wave-marathon.mjs, wave-close.mjs, agent-budget.sh, extract-verdict.sh | 29 / 14 / 4 / 1.8 / 0.9 KB | the September migration-wave runner (agent-budget.sh speaks of Grok workers) | September plans and reviews only | earlier worker generation, engine not checked | archive candidates; not opened beyond their headers |
| scripts/execution/worker-lifecycle.mjs, artifact-receipt.mjs | 17 / 9 KB | not opened | each has a unit test (`test/unit/scripts/worker-lifecycle.test.mjs`, `artifact-receipt.test.mjs`) and is named by the September execution board; no script calls either | tested but uncalled; engine unknown | open before deciding |
| docs/workers/REFERENCE_ORDER_TEMPLATE.md, FINAL_REVIEW_ORDER_TEMPLATE.md, WORK_ORDER_TEMPLATE.md, COMPILED_PARTS.md | 15,665 / 5,121 / 1,709 / 4,425 | the orders themselves; none contains the word Codex | the make-*-order scripts | neutral text with Codex assumptions | keep; re-test with the new writer (ROLES: three sites against the batch-9 numbers) |
| docs/WORKER_PLAN_2026-10-29.md, docs/PROBE_BRIEF.md | 20,510 / 10,315 | the design of the Codex worker setup and the probe tool brief | spawn.sh and capture-mcp.mjs comments, make-reference-order.py | Codex-era design record | archive when the scripts that cite them change |
| Sentences in steering documents | | ROLES §1 table and the 11/30 section; AUTONOMY_LOOP §4 step ② ("Codex 워커, 동시에 4개까지"); PARALLEL_WORK lanes table; CLAUDE.md ("Codex 워커는 동시에 4개까지"); AGENTS.md "Browser execution for the restart tracks" | | stale | rewrite in the same change that ports the tooling |
| .mcp.json | 172 | wires only the Playwright MCP server; no Codex capture wiring lives here | | not Codex | none |
| benchmarks/ui-resolve-bench/scripts/run-codex.mjs and the 197 bench files and 48 test files that mention Codex | | the Codex arm of the benchmark | `npm run bench:ui:run` | **product / bench: owner decides** | |
| .codex/agents, .codex/data, .agents/skills, AGENTS.md harness sections, skills/omd-codex-image, agents/omd-codex-image.md, `agents/openai.yaml` in two skills, Codex paths in src/cli (128 mentions in 4 files) | | what a Codex user installs | the installer and its tests | **product: owner decides** | |

What can simply go once the port exists: run-queue.sh, capture-mcp.mjs (and with it the last use of packages/mcp), the Codex branch of spawn.sh, the July adapters and their config, the Codex launch lines of the two run-arm.sh files. What must be built first: a launcher keyed on `wm.py pick`, a capture path for Claude workers, and a queue runner. ROLES.md names the order as docs/ROADMAP.md §5-1 and marks `ref-capture` and `ref-write` "before pilot".

Global skills on this machine that drive Codex (codex-fleet, codex-image, the codex plugin) are outside the repository and were not audited.

## 7. What steps 2 to 4 of the method would cost here

**Step 2 (prune and enforce).** No model runs are required for the checks themselves; it is build work. Count from sections 3 and 5: three new checks (state size, doc paths, report schema), about six extensions of existing tests (font labels, `[FILL IN]`, persona metrics, Pinterest denylist, absent-field property test, ratchets for the two advisory counts), one PreToolUse hook (run directories), and the test split. By the roles table that is `build-plain` work with a review by the other family: on the order of 10 to 12 small builds and as many reviews.

**A zero-cost measurement before step 3.** "Which docs and skills were never opened" can be read from existing session transcripts (the JSONL files of this project's sessions) by counting Read calls per path. That needs a script and no model run, and it should come first because it tells the ablation which text to test.

**Step 3 (blinded ablation).** The method's design applied here:

| Item | Bucket A (our steering text) | Bucket B (a product skill) |
|---|---|---|
| Representative task 1 | Land one prepared reference from a worker folder into a worktree: objective rubric is `npm run check:catalog` green, `node scripts/check-counts.mjs` green, status `verified_v2`, no file outside the landing set changed | Korean UI copy and typography on the pinned template used by the 11-30 plan (docs/research/2026-11-30-skill-head-to-head/PLAN.md): rubric is the two deterministic hangul checkers plus a blinded judge |
| Representative task 2 | A change to the item page where one field is unknown (stress test of "unknown means absent"): rubric is the web suite plus a probe test that the field's group is omitted and nothing else is | `omd-apply` on a fixture project with a DESIGN.md: rubric is the reflow runner's own gate plus a probe for invented tokens |
| Conditions | A: full current text. B: domain-only (hard rules and product-surface facts). C: minimal root instructions | A: full SKILL.md. B: SKILL.md cut to its judgment sections. C: description and scripts only |
| Replicates | 3 per condition per task | 3 per condition per task |
| Generation runs | 2 tasks × 3 conditions × 3 = 18 | 18 per skill; the six largest skills would be 108, so start with two skills = 36 |
| Generator | one model, fixed in the plan (the roles table treats the generator as an experimental variable): Sonnet 5.5 via `claude -p`, or Neon via `agy` | same; running both generators doubles the count |
| Judge | the other family: Gemini judges Claude's diffs, Claude judges Gemini's; one judging pass per run, blinded to condition | same |
| Automated probes | the commands named in the rubric rows | the checkers named above |
| Transcript audit | a script that lists every path each run opened; a run that opens CURRENT_STATE, MEMORY or a user-level skill is discarded | same |

Total for a first round: 18 generation runs and 18 judge passes for bucket A, 36 and 36 for two skills in bucket B. Constraints that shape the schedule: agy workers have no network and cannot commit, so dependencies must be installed and the three commits prepared by the main session; ROLES.md records Gemini's weekly quota at 12 % until 2026-12-13 06:51 and Antigravity's Claude and GPT quota at 0 % until 12-13 10:10, so a Neon-generated or Gemini-judged round cannot start before then.

**Isolation requirements.** On 2026-10-24 an evaluation subagent inherited this repository's CLAUDE.md and hooks. Instruction text reaches a session by six routes, and a clean condition must close each: (1) CLAUDE.md and its `@AGENTS.md` import, which is the text under test and must differ between the three commits and nothing else may; (2) the memory folder, which is keyed to the project path, so a workspace at a new path outside this repository starts empty; (3) SessionStart and PostToolUse hooks in .claude/settings.json, which must be removed from all three commits or be part of the text under test; (4) the skill and agent listing (28,186 B of descriptions here), which is text under test for bucket B and must be absent for bucket A's C condition; (5) the user-level ~/.claude/CLAUDE.md (5,257 B) and user-level skills and plugins, closed only by an empty HOME; (6) for Gemini runs, the equivalent Antigravity configuration folder. `scripts/lang/skill-eval/run-arm.sh` already builds an empty HOME for Codex; that part is what to port.

**Step 4 (scorecard and deletion).** No extra runs; it is the write-up plus the deletions the pre-registered rule selects. A rule that fits this repository: text is deleted when the condition without it scores within the replicate spread of the condition with it on the automated probes and the judge's blinded ranking does not prefer the fuller condition in at least 2 of 3 replicates; any failure that recurs across replicates becomes a test, not a sentence. Anything on the keep list that fails the rule goes to the owner as a decision, not to deletion.

## 8. Proposed order of work

Savings are the measured sizes above; where a saving is in seconds it is the measured step time, not a forecast.

| Phase | What is removed or converted | Verified by | Saving | Risk | Owner needed |
|---|---|---|---|---|---|
| 0. Measure and guard (no deletions) | add the state-size check, `check-doc-paths.mjs` and the transcript read-count script | `node scripts/check-doc-paths.mjs` reports at least the breaks listed in 3.3 (no full path sweep was run for this audit, so it may report more); pre-commit no-op stays under 1 s (0.72 s today) | none yet; it makes every later phase checkable | low | no |
| 1. State and journal diet | move everything but the current paragraph of the "now" block, and the four dated sections, to docs/archive/state/; split docs/JOURNAL.md by month; decide the root JOURNAL.md | `wc -c docs/CURRENT_STATE.md` ≤ 40,000 and `bash scripts/context_restore.sh | wc -c` ≤ 9,000 | 126 KB off the file every session is told to read; 800 KB off the journal | low (moves, not deletions) | no for the move; yes for deleting anything with a dated owner quote |
| 2. Port the worker tooling off Codex | launcher on `wm.py pick`, capture path for Claude workers, queue runner; then remove run-queue.sh, capture-mcp.mjs, the Codex branch of spawn.sh, the July adapters; rewrite the stale sentences in CLAUDE.md, ROLES, AUTONOMY_LOOP, PARALLEL_WORK | a three-site pilot against the batch-9 numbers (ROLES); `git grep -n -i -E "codex|gpt-6" -- CLAUDE.md docs/AUTONOMY_LOOP.md docs/PARALLEL_WORK.md scripts/workers scripts/lang` returns nothing, and the same search in docs/workers returns only the dated owner quote and the "what stopped" note of the 12/10 section; `npm test` and `cd web && npx vitest run` green | up to 6,471 B of overridden text in ROLES.md; reference collection can run again | medium (new launcher, an unproven writer model) | no for internal tooling (decided 12/10); the pilot result is reported |
| 3. Root instructions | convert the E claims of 3.2 into checks, then cut CLAUDE.md to its judgment lines and the internal half of AGENTS.md to hard rules plus pointers | each new check red on a seeded violation and green on main; the two test commands above | AGENTS.md 16.2 KB toward roughly a third (the hard rules are 5 KB); ROLES.md 15.4 KB toward half | medium: AGENTS.md ships in the npm package and holds the Codex-user shim | **yes**: anything in AGENTS.md users install, the hard rules' wording, dated decisions |
| 4. Mirrors and bundles | remove the unwired `check-mirror-drift.mjs`; later remove design-md/ and repoint its readers (src/cli/book.ts, sync-catalog.mjs and the others in C1); drop the bundle copy under .claude/skills | `npm run check:catalog`, `npm test`, `node scripts/sync-runtime-mirrors.cjs --check`, `npm run build` | 53.08 MB and 2,227 files per checkout; 7.28 MB | medium: a public path may be linked from outside; the CLI reads it | **yes** for removing design-md/ (public path); no for the unwired script and the bundle copy |
| 5. Tests and CI | move test/unit/bench to `npm run test:bench` (path-triggered and nightly); delete or revive the 106 never-run tests; turn the two advisory tests and the vacuous block into ratchets | `npm test` green and its file count drops from 146 to 64; Quality workflow green on the PR | bench is 143 s of the 366 s summed locally; the CI step is 90 to 141 s today | low for the split; the deletions touch the benchmark | **yes** for retiring benchmark tests; no for the split and the ratchets |
| 6. One-off docs, scripts and records | archive the 66 unreferenced docs; open and delete or archive the 26 + 41 scripts of C7; move docs/design-md-weight and test-v2/90-comparison to the local-only store; remove packages/mcp after phase 2; remove skill-rules.json | `node scripts/check-doc-paths.mjs`, `npm test`, `npm pack --dry-run` lists the same files as before | 798 KB of docs out of the top level; up to 416 KB of scripts; 45 MB of records; 0.15 MB package | low to medium (each script needs opening first) | **yes** for experiment records and for docs that record owner decisions; no for scripts with no caller |
| 7. Ablation (steps 3 and 4 of the method) | what phases 1 to 6 left: the remaining root instructions and the six largest skills, two first | the pre-registered rule of section 7 | unknown until run; that is the point of running it | cost: 18 + 18 runs for bucket A, 36 + 36 for two skills | **yes** for deleting any shipped skill text; the round itself needs a go because it spends quota |

Phases 0 and 1 need no decision and no model runs and can start at once.

## 9. Not verified

- All local timings were taken once at load average 133 to 189; idle-machine times were not measured. The root-suite failure was read as a timeout from its duration and CI history; the test was not rerun.
- The pre-commit data-plane path was not timed locally (it rewrites tracked generated files); its time is inferred from CI steps.
- Whether the harness truncates the 9,337 B restore output to 2 KB, as the script's comment says it does above 9 KB, was not observed.
- Test counts are from the state branch (code 29 commits behind main): web 1,607 here against the 1,692 the lead saw on main.
- "No inbound reference" is a file-name match over tracked text. It misses scripts run by hand from memory or from documents outside the repository, dynamic paths, and references from the excluded archives and journals. No script in C7 was opened; the Codex adapters, the wave runner and scripts/execution were read only at their headers.
- Unused code inside src/ was not measured. For web/src the ten candidates in C11 come from a base-name match, which cannot see dynamic imports or files under `app/` (route files are entry points and were excluded); exports that are unused inside files that are imported were not looked for.
- CURRENT_STATE's 155 KB block was profiled by shape (line, bullet, quote and date counts), not read sentence by sentence; the six SKILL.md files were sampled at 18 windows (about 9 KB of 269 KB).
- The statement that tests already pin the product-surface facts of AGENTS.md (h1 and title format, JSON-LD types, redirects, hreflang) was read from test file and test names, not from the assertions.
- That docs/design-md-weight is the output of `scripts/measure-design-md-weight.mjs` is inferred from the names.
- Which generated files the Vercel build could produce itself, whether anything outside the repository links to `design-md/<id>/DESIGN.md`, and what `reverify.yml` still calls from the July runner were not checked.
- Skill and agent description bytes cover the project's .claude/ folder only; user-level skills, plugins and MCP tool descriptions also load every session and were not counted. Global skills that drive Codex were not audited.
- Worktree "ahead of main" counts compare branch tips with origin/main and do not tell whether the work was merged by squash.
- The file `scripts/report/mock-header.mjs` showed as modified and `scripts/report/mock-article.mjs` as untracked in the working tree during this audit; neither is this audit's doing (another session was editing them).
