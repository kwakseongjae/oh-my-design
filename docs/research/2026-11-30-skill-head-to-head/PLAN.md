# Skill head-to-head on Korean and Japanese screens — plan (2026-11-30)

Owner, 2026-11-30: the next sprint is "proof and fuel first". The proof is this: on Korean and Japanese screens, does an agent with oh-my-design's language skill produce fewer defects than the same agent with no skill, with Emil Kowalski's skills, or with taste-skill? Before that question is worth its runs there is an earlier one: does a current model still get Korean wrong without any skill? The September baseline (17 of 18 no-skill runs with a BLOCK or WARN) is from `gpt-6-astra` and the Sonnet of that month. On 2026-11-14 the Japanese no-skill arm on `gpt-6.1-sol` had 0 warnings in 9 runs.

## Step 1: the Korean baseline on a current model (lost and not rerun; the channel must be chosen again)

> 2026-12-10: the 11/30 run's output folder (`~/.omd-workers/skill-eval/20261130-ko`) no longer exists; 2 of 9 runs had finished when the session stopped, and no score was read. `gpt-6.2-astra` was retired on 2026-12-04 (global worker-models decision), so the channel below cannot run as written. The generator is the experiment's variable: the owner chooses which current models to measure (candidates: Gemini 4 Neon through Antigravity, Claude Sonnet 5.5 / Opus 5.5 through Claude Code, `gpt-6.2-sol` through Codex). `run-arm.sh` drives Codex only; another channel needs a runner of its own with the same isolation.

- 3 prompts × 3 runs, arm A (the prompt only). The prompts are the September ones, byte for byte (`scripts/lang/skill-eval/prompts-ko.json`, taken from `docs/research/2026-09-29-growth/hangul-eval-plan.md`).
- Channel: Codex CLI 0.170.0, `gpt-6.2-astra`, `model_reasoning_effort=medium` (September's Codex channel was `gpt-6-astra` at medium).
- Workspace and isolation: `scripts/lang/skill-eval/run-arm.sh ko A <out>`. A fresh copy of the pinned template per run (SHA-256 `f1654d1c…`), an empty HOME and CODEX_HOME holding only the login file.
- Scoring: `node scripts/lang/skill-eval/report-ko.mjs <out>`. `check.mjs` (typography) and `copy-check.mjs` (copy), both at the SHA-256 written to `meta-A.json` before the first run.
- Output: `~/.omd-workers/skill-eval/20261130-ko/` (outside the repository).

### Extended on 2026-12-10, before any run: what step 1 decides about a finish gate, and two models

The table below was written to decide whether to run the head-to-head. A second question now hangs on the same runs: whether to build a Korean finish gate for `/hangul` (`docs/research/2026-12-10-direction/5-skill-direction.md`, direction A). The same bands are read per model, and:

- any measured model at 5–9: build the gate (and run step 2);
- every measured model at 0–2: no typography gate; read the copy findings and the rendered pass before deciding what a gate would hold;
- anything else (a model at 3–4, or two models in different bands): report every model's count as it is; the owner decides.

Which models are measured is the owner's choice (asked 2026-12-10). This rule is fixed before the first run and is not edited after a score is read.

### Owner, 2026-12-10: two models, three runs each (written before any run; replaces the 9-run bands for this step)

「sonnet과 neon을 3번정도씩 하는건 좋은 거같은데. 왜 9번이나 하는거야?」 Nine was 3 prompts × 3 repeats. The step now runs each of the 3 prompts once per model: Claude Sonnet 5.5 through Claude Code and Gemini 4 Neon through Antigravity, 6 runs in all. Codex is no longer used by this project, so `run-arm.sh` is not the runner; each channel needs a runner with the same isolation (a workspace outside this repository, an empty home that holds only the login; how Antigravity isolates is to be verified before the first run).

Bands for 3 runs per model (runs with a BLOCK or WARN from `check.mjs`):

- 0 of 3: this model no longer needs a skill for the typography rules this checker tests;
- 2 or 3 of 3: the September finding still holds on this model;
- 1 of 3: unclear; run the same 3 prompts twice more on that model (9 in all) and read the 9-run table below.

Gate decision: any model at 2–3 (or at 5–9 after the extension): build the gate. Both models at 0: no typography gate; read the copy findings (`copy-check.mjs`) and the rendered pass (`render-check.mjs`) before deciding what a gate would hold. What 3 runs cannot show: with one run per prompt there is no repeat, so a prompt that fails one time in three can come out clean; a 0 of 3 is weaker evidence than a 0 of 9 and is reported with that sentence. The judge "of another family" is cross-judging between the two vendors: Gemini grades Claude's pages and Claude grades Gemini's.

### What step 1 decides (written before the result)

| Runs of 9 with a BLOCK or WARN from check.mjs | Reading | Next |
|---|---|---|
| 0–2 | A current model no longer needs a skill for the typography rules this checker tests | No typography head-to-head. Look at the copy findings and the rendered pass before choosing what the skill is for |
| 3–4 | Unclear | Add the same arm on a Claude model (9 runs) before deciding |
| 5–9 | The September finding still holds on this model | Step 2 |

The checkers are not edited between the run and its score. If a checker defect turns up, both scores are reported (September's eval was rescored twice after checker fixes, which is why this rule exists).

## Step 2: the head-to-head (not started; the owner chooses its size and channels)

| Arm | Setup |
|---|---|
| A | the prompt only |
| B | ours: `skills/hangul` (ko) or `docs/drafts/kana` (ja) copied to `.agents/skills/`, plus one line telling the agent to read it and follow it |
| C | Emil Kowalski's skills, `emilkowalski/skills` at `cdc447ac47ade70daa931b5134a56f9ba0b26e95` (2026-11-29) |
| D | taste-skill, `Leonxlnx/taste-skill` at `952435f63acece7d2fcb4b4d3c1786c1c43603e0` (2026-11-26) |

- Arms C and D get the same shape as B: the skill folder in `.agents/skills/` and one line of the same wording. Which folder of each repository counts as "the skill" is decided from that repository's own install instructions and written here before the first run.
- Size: 3 prompts × 3 runs per arm and language. Korean adds 27 runs to step 1's 9; Japanese is 36 more.
- Neither of the other two skills claims to handle Korean or Japanese. The comparison says what a user who installed the popular skill gets on a CJK screen, not that those skills fail at what they are for.

## Judges, and what the result may claim

- `check.mjs` and `copy-check.mjs` are ours and test the rules our skill teaches, so arm B is graded on its own syllabus. Every number from them is worded "by /hangul's checker".
- `render-check.mjs` reads the rendered page (a line boundary inside a Korean word at 360, 390 and 1440px) and does not depend on which rules a skill teaches. It needs each run built; one shared `node_modules` serves every workspace. It is reported beside the source checkers, not folded into them.
- A blind side-by-side of screenshots by a model of another family is the judge that is not ours. It is a paid run of its own; the owner chooses the channel when step 2 is sized.
- n = 3 per cell: descriptive only, no significance claims.
