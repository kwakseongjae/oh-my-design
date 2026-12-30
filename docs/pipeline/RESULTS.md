# Pipeline: what it cost, what it costs

Measured 2026-12-28 on branch `chore/fast-pipeline` against `52afddb3` (origin/main).

Local numbers: 18-core Mac shared with other sessions, two clones side by side, runs alternating before / after, median of three unless a range is given. GitHub "before" numbers are the step times of runs 52264777789 (pull request), 52238146487 and 52063856811 (schedule).

## Measured

| What | Before | After | Change | How measured | Floor |
|---|---|---|---|---|---|
| Preview builds on Vercel | 101 | 52 | -49 % | the 113 deployments since 11-22 (12 production) replayed through the planner; a build is 114 s median (36 builds), so about 93 minutes. Builds, not deployments: Vercel still counts a cancelled one towards the daily quota and a build slot | 15 builds had site changes; 33 were the first push of a branch and 4 lay beyond Vercel's ten-commit clone, where there is nothing to compare with. 3 of the 33 could have been skipped |
| Merged pull requests that need the benchmark tests | 60 of 60 | 22 of 60 | -63 % | last 60 merged pull requests replayed | a change to skills, agents or the CLI is an input of these tests |
| Merged pull requests that need no check beyond the guards | 0 of 60 | 9 of 60 | | same replay | |
| Decision itself (`plan.mjs`) | none | 0.03 s | | shallow clone, four cases | starting node |
| `activation-reuse` flake, CI starting state | failed 5 of 5 | failed 0 of 5 | -100 % | run beside a packaged smoke test | |
| CLI job: web install | 43 to 67 s | 0 | -100 % | core and package suites pass in a clone with no `web/node_modules` | |
| Reference query tests | 8.1 s | 1.9 s | -77 % | one file | vitest start and one read of the catalog |
| Capture fixture | 15.2 s | 6.4 s | -58 % | `npm run capture:fixture:check` | a real Chrome opening menus, dialogs and tabs |
| Evidence integrity tests | 9.0 s | 3.8 s | -58 % | one file | parsing 621 references once |
| Generated data, check | 11.3 s | 6.5 s | -43 % | `npm run check:reference-pipeline` | the registry has to exist before the rest; 621 files parsed per process |
| Generated data, before `next build` | 4.4 s | 3.5 s | -21 % | `generate.mjs` against the four commands it replaces | same |
| Three packaged smoke tests | 23.3 s | 19.2 s | -18 % | three files, 4 workers. Processor time falls more than wall time: the three ran side by side before | one build, pack, offline install, four-channel install and doctor: about 8 s |
| Committing one reference | 27.5 s | 19.6 s | -29 % | `git commit` with the hook | 9 to 10 s of it is Google's linter reading 621 documents. That is the check |
| Committing docs | 0.32 s | 0.37 s | none | same | three guards and the planner |
| Web tests, all | 15.4 to 20.0 s | 16.3 to 18.2 s | none | two runs each. The evidence file got faster but was not the last to finish | |
| **`npm test`, everything in one go** | 58 to 64 s | 63 to 71 s | **7 to 11 % slower** | two runs each. vitest finishes the shared package setup (about 8 s) before any test starts, and there are 38 new tests | does not apply to CI, where the parts are separate jobs |
| New worktree, dependencies included | not measured | 10.8 s, 13 MB | | `wt.mjs new` on a full-size clone. `fs.cpSync` took 25 s and 890 MB for `web/node_modules` alone, `cp -Rc` 8.5 s and none | |

99 % was reached only where work disappeared. Where work remains, the floor is in the last column.

## Measured on GitHub

Pull request #174, run 52284146459, 2026-12-28. Wall time from the run's creation to its end, like the times before.

| What | Before | After | How |
|---|---|---|---|
| Pull request, everything, warm cache | 214 s median, 245 s max | 111 s | run 52287104654; 92 s of it from the first job's start. Longest job: CLI tests, 72 s |
| Pull request, everything, empty cache | same | 158 s | first attempt. Web tests took 92 and 128 s, half of it `npm ci` |
| Pull request, docs only | same | 29 s | run 52285734926 (#175, docs on top of this branch): six jobs skipped, both verdicts passed |
| Vercel, a push that changes no site file | 114 s build | no build | same push: "Canceled by Ignored Build Step" |
| Scheduled runs | 7 a week | 1 a week | the schedule itself |

A cache made by a pull request is visible to that pull request only. The first run on main fills the shared one.

## Checks that moved to another moment

- Benchmark tests: on a pull request only when the plan asks for them. Always on main, weekly and by hand.
- The report custody check among them reads every tracked source, so it also runs as a guard on every pull request.
- The full suite on a pull request became "what the change can affect". main always runs everything.
- The schedule: daily to weekly.
- One font test moved from the root suite to the web suite.
- `spec/reference-v2.md` and `spec/regional-sources.yaml` no longer start the catalog gate of the hook. No check opens them.

Every job was also run in the state GitHub gives it: a depth-1 clone with only that job's dependencies, the types before anything is generated, the package tests with an empty npm cache.

No assertion was removed or loosened. The generated-data gate was tried against four stale files (registry, quality, ledger, version) and failed on each. The verdict jobs were tried against eleven combinations of results, including a cancelled plan and a job skipped without being told to.

## The daily schedule

Date expiry has been off since 2026-11-13. With the clock moved 0, 30, 200 and 800 days ahead, the generated-data gate and the query data check pass. The evidence tests use fixed dates. What a scheduled run still catches is change without a commit: the runner image, its Chrome, a Node 22 release. Weekly is enough for that. It runs on Thursday because the reverify queue reads the same cache on Monday and GitHub drops a cache nobody read for seven days.

## How the rules were found

Every check, the data generation and a complete `next build` (1,853 pages) ran with a hook that logged each repository file Node opened. All 33,108 reads were then compared with the rules, the root suite again on the final tests. Two kinds are left to another check on purpose, both noted in `plan.mjs`: the site build type-checks the test files, and the catalog data counts public skills.

Outside `web/` the site build reads: `package.json`, `README.md`, `CHANGELOG.md`, `docs/guide/*.md`, `skills/*/SKILL.md`, `agents/`, `spec/design-md-core-v2.md`, three files in `data/` and `scripts/gen-llms-full.cjs`.

The hook sees Node's file calls, not reads made by native code or by programs that are not Node. `scripts/ci/check-plan.mjs`, a guard on every pull request, covers part of that gap: it fails when code names a file the rules call unread, when a shipped file does not run the packaged tests, and when a rule matches nothing.

## Not deleted, with evidence

| What | Evidence |
|---|---|
| `design-md/` (2,227 files, 53 MB) | byte-identical copy of `web/references/`, held equal by `catalog-integrity`. A public path |
| 180 benchmark tests | skipped on every run |
| `packages/mcp` | archived by its own README; `scripts/workers/capture-mcp.mjs` still uses its install |
| `scripts/growth-snapshot.mjs`, `scripts/publish-r2.mjs` | no tracked file names them |
| `scripts/check-mirror-drift.mjs` | the tests check the same equality; `scripts/wave-close.mjs` still calls it |
| `scripts/test-web-core-verifier-closure.cjs`, `scripts/smoke-md-twins.mjs`, `scripts/measure-design-md-weight.mjs`, `scripts/check-browser-harness.sh` | named by one document each |
