# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 통째로 낸다. 5,500바이트를 넘으면 커밋이 막힌다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-29 15:10)

**첫 답(13:47)에서 아직 살아 있는 것** (원문: `docs/archive/state/CURRENT_STATE-2026-12-29-afternoon.md`): 브랜드 페이지의 일은 DESIGN.md를 잘 내주고 에이전트에게 잘 넘기는 것, 글은 펼치지 않고 복사만. 허락이 필요한 로고도 모두 로고로(흑백도 됨), 요청이 오면 내린다. 레퍼런스 확충과 MCP 고도화. 피클, Muse, dots에 실제로 연결해 시험. 한중일 자료가 많다는 느낌을 은근히. README와 소개 글도 고쳐도 된다.

**이번 라운드는 Opus로만**(오너 12/28). 보고 페이지: https://claude.ai/artifact/2HBFE7LTkysLfZ8H4uy5Th (slug `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`).

**가지:** `feat/brand-pages`(#178 초안, 작업 폴더 `.claude/worktrees/brand-pages`)는 새 시안이 승인되면 그 위에서 고친다. 열린 PR: #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

**셋째 답(15:08, 새 시안 뒤).** 브랜드 페이지는 **나**(가운데 한 줄). 나머지는 추천대로: 분야별 목록, 고름과 초점 표현, 로그인 없이 하루 한도와 방화벽만 보강. **전부 새 페이지로 옮기되, 옮기면서 모자란 내용을 채운다.** 힘들면 많이 찾는 100곳부터, 하나씩 옮기고 채우기. 앱만 있는 곳(토스 같은)의 화면은 어떻게 할지 답할 것(토스는 TDS가 있다). computer use는 **Aside 말고 Claude Code의 것**으로, Rex에서 다른 터미널을 열어 써도 된다. dots와 Muse는 앱에 로그인돼 있다.

**둘째 답에서 아직 살아 있는 것** (원문: `docs/archive/state/CURRENT_STATE-2026-12-29-1500.md`): 「시스템 서체」로 얼버무리지 않고, 대안 서체를 결이 맞는 것으로 함께. LINE, Cybozu, Loglass 로고 넣기. 포스터, 카드뉴스, PPT는 오너 합격점을 받은 뒤 양산. 에이전트는 Muse와 dots 먼저.

## 다음

1. **구현(지금):** `feat/brand-pages`(#178, 워크트리 `brand-pages`)에서 브랜드 페이지 나, 분야별 목록, 로고 모음, 연결 화면, 홈 첫 화면, 고름과 초점 표현, 로고 셋을 한 번에. 시안 도구 `scripts/report/mock-brand.mjs`(홈은 `mock-brands.mjs --only e-home`), 시안 파일 `~/.omd-workers/reports/2026-12-28-platform/mock5/`. 프리뷰와 전후 그림으로 최종 확인을 받은 뒤 합친다.
2. **옮기면서 채우기:** 소개 글(우리가 읽은 디자인), 특징 네 칸, 서체와 대안, 색 이름. 많이 찾는 100곳부터.
3. **dots와 Muse:** 둘 다 화면과 포스터까지 됨(12/29 16:23). 기록 `docs/research/2026-12-29-platform/6-muse-dots-by-hand.md`. 하루 한도 1천 번은 #181로 합침(하루 약 200번 씀).
4. **답 대기(보고 페이지 판 `12/29-6`, 지금 계정의 페이지는 cbcb6cec):** 방화벽 규칙. 100만 번에 0.65달러라 멈춤, 받은 답: 로고 모두 유지, 클립 칸 빼기, 17곳 영문 이름, `AGENTS.md`(95fb4834에 고침).
5. **워커(오너 12/29: Astra와 Neon도 적극):** `~/.omd-workers/reports/2026-12-29-workers/`의 notes-neon(소개 글 14곳), type-review(Astra, 서체 사실 대조), plugin-astra(ChatGPT와 Muse 공개 목록 초안).
6. **가지:** `feat/brand-pages`(f7a07c73, 푸시 전) 새 페이지가 621곳에 들어감, 목록·로고·홈 진행. `feat/type-100`(66f5a50b, 푸시 전) 서체 첫 열 곳과 당근 SEED V3, 둘 다 다시 돌고 있음(site-build는 홈, type-100은 이름 17곳과 서체 스무 곳). 합치는 순서는 type-100을 brand-pages에 넣은 뒤 프리뷰.
도는 것(지시서 `docs/research/2026-12-29-platform/briefs/`): `site-build`가 브랜드 페이지 나와 목록, 로고, 연결, 홈(brief-7), `type-100`이 100곳의 서체와 대안(brief-4). 소개 글은 본 세션이 쓴다(`~/.omd-workers/reports/2026-12-28-platform/brand-notes/`, 여덟 곳 끝). 세운 것: 부탁 글 다섯(brief-5, 가지 `feat/media-briefs`, 매체별 요약은 끝남). 주간 한도가 75%라 옮기기를 먼저 한다.
그다음 폰 메뉴 B, 블로그 글 화면 B. 상태 기록은 가지 `research/media`(워크트리 `media`)에 있다.

## 알아 둘 것

- **로그인 계정이 둘 사이를 오간다.** 보고 페이지는 계정마다 하나다: 위의 `0a5b5a54`(12/29 낮부터 지금 계정)와 `cbcb6cec-045c-4ee0-832f-d5f300a2885c`(12/28 밤~29 새벽의 계정, 새벽 판에서 멈춤). 올리기 전에 둘 다 열어 보고, 열리는 쪽을 고친다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 디스크: `du`는 복제본까지 세어 크게 나온다. 진짜 크기로 재고 지울 것은 오너가 고른다. 12/29에 17.9GB를 지웠다. 가장 큰 것은 `~/.cache/momo-scratch`(60GB, 쓰는 중).
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
