#!/bin/bash
# One arm of a language-skill evaluation on Codex (docs/research/2026-11-30-skill-head-to-head/PLAN.md).
# The Korean and Japanese form of scripts/lang/kana-eval/run-arm.sh, which stays as the record of the 11/14 run.
#
#   scripts/lang/skill-eval/run-arm.sh <ko|ja> <arm> <out-dir> [runs=3] [parallel=3]
#
#   arm A        the prompt only
#   arm B        the prompt, our skill copied into the workspace, and one line telling the agent to follow it
#                (ko: skills/hangul, ja: docs/drafts/kana)
#   any other    the same shape with someone else's skill: SKILL_EVAL_SKILL_SRC (a folder, copied to
#                .agents/skills/<SKILL_EVAL_SKILL_NAME>) and SKILL_EVAL_LINE (the one line)
#   SKILL_EVAL_MODEL (default gpt-6.2-astra)   SKILL_EVAL_EFFORT (default medium)
#
# Each run gets a fresh copy of the pinned create-next-app template in a workspace outside the repository, and an
# empty HOME and CODEX_HOME that hold only the Codex login file: --ignore-user-config alone still loads the skills
# in ~/.agents/skills (seen 2026-11-06, 11-12 and 11-30). The login copies are deleted at the end.
# Codex runs are capped at 4 on this machine across every project; this script does not count the others, so
# check `pgrep -f "codex exec"` and set parallel to what is left.
# Afterwards: node scripts/lang/skill-eval/report-ko.mjs <out-dir>   (ja: scripts/lang/kana-eval/report.mjs)
set -euo pipefail
LANG_ID="$1"; ARM="$2"; OUT="$3"; RUNS="${4:-3}"; PAR="${5:-3}"
REPO="$(cd "$(dirname "$0")/../../.." && pwd)"
MAIN="$(git -C "$REPO" rev-parse --path-format=absolute --git-common-dir)/.."
TEMPLATE="${SKILL_EVAL_TEMPLATE:-$MAIN/docs/research/2026-10-24-ux-writing/raw/template.tgz}"
MODEL="${SKILL_EVAL_MODEL:-gpt-6.2-astra}"; EFFORT="${SKILL_EVAL_EFFORT:-medium}"
case "$LANG_ID" in
  ko) PROMPTS="$REPO/scripts/lang/skill-eval/prompts-ko.json"; OURS="$REPO/skills/hangul"; OURS_NAME=hangul
      OURS_LINE='이 작업에는 hangul 스킬을 적용한다: .agents/skills/hangul/SKILL.md를 읽고 그대로 따른다'
      CHECKERS="$REPO/skills/hangul/scripts/check.mjs $REPO/skills/hangul/scripts/copy-check.mjs $REPO/skills/hangul/scripts/render-check.mjs" ;;
  ja) PROMPTS="$REPO/scripts/lang/kana-eval/prompts.json"; OURS="$REPO/docs/drafts/kana"; OURS_NAME=kana
      OURS_LINE='この作業では kana スキルを使う：.agents/skills/kana/SKILL.md を読み、そのとおりに従う'
      CHECKERS="$REPO/scripts/lang/kana-check.mjs" ;;
  *) echo "lang must be ko or ja" >&2; exit 2 ;;
esac
case "$ARM" in
  A) SKILL_SRC=""; SKILL_NAME=""; SKILL_LINE="" ;;
  B) SKILL_SRC="$OURS"; SKILL_NAME="$OURS_NAME"; SKILL_LINE="$OURS_LINE" ;;
  *) SKILL_SRC="${SKILL_EVAL_SKILL_SRC:?arm $ARM needs SKILL_EVAL_SKILL_SRC}"; SKILL_NAME="${SKILL_EVAL_SKILL_NAME:?}"; SKILL_LINE="${SKILL_EVAL_LINE:?}" ;;
esac
case "$OUT" in "$REPO"/*|"$MAIN"/*) echo "the out dir must be outside the repository" >&2; exit 2;; esac
[ -f "$TEMPLATE" ] || { echo "no template at $TEMPLATE" >&2; exit 2; }
[ -z "$SKILL_SRC" ] || [ -d "$SKILL_SRC" ] || { echo "no skill folder at $SKILL_SRC" >&2; exit 2; }
mkdir -p "$OUT/runs" "$OUT/logs" "$OUT/homes"
node -e '
const fs=require("fs"),c=require("crypto"),cp=require("child_process"),h=(f)=>c.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const [out,lang,arm,tpl,repo,model,effort,src,name,line,prompts,...checkers]=process.argv.slice(1);
const sh=(cmd,cwd)=>{try{return cp.execSync(cmd,{cwd,encoding:"utf8"}).trim()}catch{return null}};
fs.writeFileSync(out+"/meta-"+arm+".json",JSON.stringify({lang,arm,startedAt:new Date().toISOString(),model,effort,codex:sh("codex --version"),
 templateTgzSha256:h(tpl),promptsSha256:h(prompts),checkerSha256:Object.fromEntries(checkers.map((f)=>[f.replace(repo+"/",""),h(f)])),
 repoHead:sh("git rev-parse HEAD",repo),skill:src?{name,line,src:src.replace(repo+"/",""),head:sh("git rev-parse HEAD",src),tree:sh("find . -type f -not -path \"./.git/*\" | sort | xargs shasum -a 256 | shasum -a 256",src)}:null},null,1)+"\n");
' "$OUT" "$LANG_ID" "$ARM" "$TEMPLATE" "$REPO" "$MODEL" "$EFFORT" "$SKILL_SRC" "$SKILL_NAME" "$SKILL_LINE" "$PROMPTS" $CHECKERS
run_one() {
  rid="$1"; p="${rid%%-*}"; ws="$OUT/runs/$rid"; home="$OUT/homes/$rid"
  rm -rf "$ws" "$home"; mkdir -p "$ws" "$home/.codex"
  tar -xzf "$TEMPLATE" -C "$ws"
  cp "$HOME_REAL/.codex/auth.json" "$home/.codex/auth.json"
  prompt="$(node -e 'process.stdout.write(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))[process.argv[2]])' "$PROMPTS" "$p")"
  if [ -n "$SKILL_SRC" ]; then
    mkdir -p "$ws/.agents/skills"; cp -R "$SKILL_SRC" "$ws/.agents/skills/$SKILL_NAME"; rm -rf "$ws/.agents/skills/$SKILL_NAME/.git"
    prompt="$prompt
$SKILL_LINE"
  fi
  printf '%s' "$prompt" > "$OUT/logs/$rid.prompt.txt"
  start=$(date +%s)
  HOME="$home" CODEX_HOME="$home/.codex" gtimeout 1200 codex exec --cd "$ws" --skip-git-repo-check --sandbox workspace-write \
    -m "$MODEL" -c model_reasoning_effort="\"$EFFORT\"" -c approval_policy='"never"' --color never --json \
    -o "$OUT/logs/$rid.last.txt" - < "$OUT/logs/$rid.prompt.txt" > "$OUT/logs/$rid.jsonl" 2> "$OUT/logs/$rid.err" || true
  rm -rf "$home"
  echo "$rid secs=$(( $(date +%s) - start ))" >> "$OUT/logs/status-$ARM.txt"
}
export -f run_one; export OUT ARM REPO TEMPLATE MODEL EFFORT PROMPTS SKILL_SRC SKILL_NAME SKILL_LINE; export HOME_REAL="$HOME"
for p in p1 p2 p3; do for r in $(seq 1 "$RUNS"); do echo "$p-$ARM-r$r"; done; done | xargs -P "$PAR" -I{} bash -c 'run_one {}'
rmdir "$OUT/homes" 2>/dev/null || true
echo "ALL DONE" >> "$OUT/logs/status-$ARM.txt"
