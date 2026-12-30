# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 통째로 낸다. 5,500바이트를 넘으면 커밋이 막힌다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-30 16:25)

**첫 답에서 살아 있는 것** (원문: `docs/archive/state/CURRENT_STATE-2026-12-29-afternoon.md`): 브랜드 페이지의 일은 DESIGN.md를 잘 내주고 에이전트에게 잘 넘기는 것, 글은 펼치지 않고 복사만. 허락이 필요한 로고도 모두 로고로(흑백도 됨), 요청이 오면 내린다. 레퍼런스 확충과 MCP 고도화. 피클, Muse, dots에 실제로 연결해 시험. 한중일 자료가 많다는 느낌을 은근히. README와 소개 글도 고쳐도 된다.

보고 페이지(지금 계정): https://claude.ai/artifact/SAbWM1iLc5GLYTwVLgYFFH (slug `cbcb6cec-045c-4ee0-832f-d5f300a2885c`, 판 `12/30-9`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`).

**아홉째 답(12/30 16:10):** 「홍보글 … 졸리로 만든것도 살려서 두개 글」, 「세번째 글은 살리고, 두번째 글은 앞에 두 글 반응보고」, 「나머진 추천대로 ㄱㄱ」. → 붕어빵 글 게시(16:16 Threads, 16:18 X, 주소와 답글 기록: `~/.omd-workers/video/together/posted.json`), 정답 답글은 19:21에 예약(이 세션 안의 예약이라 세션이 끊기면 손으로 단다). 버튼 퀴즈는 멈춤. **답 대기: 페이지 둘**(졸리 영상 글을 올릴 때, 추천 1/2 낮 / Vercel 프리뷰 설정을 대신 켜기). 승인된 것: 열두 느낌, OpenAI, 12/31 저녁에 열기, 하루 30달러, 붕어빵 골목, 둘째 블로그 글(영상 글 뒤), #186 합치고 104 내리기(예시가 바뀐 화면을 보여 준 뒤). 앞 답: 같은 폴더 `…-1625.md`.

**행사:** `docs/research/2026-12-30-newyear/plan.md`와 `styles.md`. 에이전트 newyear-page가 #188 가지에서 화면과 엔진을 만드는 중(지시서: 보고 폴더의 `newyear/brief-page/`), 끝나면 Astra 검수. 12/31 낮 프리뷰, 오너 확인 뒤 저녁에 열기. 옷은 바꾸지 않는다. `OMD_OPENAI_API_KEY`는 운영에만 있고 프리뷰에는 없다. 104는 remove-104가 #186 가지에서 내리는 중.

올릴 자료: `~/Downloads/omd-launch-1230/붕어빵/`, 글은 `~/.omd-workers/video/together/posts-bungeo.json`. 넷째, 다섯째 답: `docs/archive/state/CURRENT_STATE-2026-12-30-noon.md`(X는 영어, Threads는 한국어).

**열린 PR:** #186 막는 사이트와 1111(두 번 검수, 고침 끝, 104 내리는 중. 합칠 때 squash) · #188 행사 서버(닫힌 채, 두 번 검수) · #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

**셋째 답과 둘째 답에서 살아 있는 것** (원문: `docs/archive/state/CURRENT_STATE-2026-12-29-1945.md`): 전부 새 페이지로 옮기되 옮기면서 모자란 내용을 채운다. 「시스템 서체」로 얼버무리지 않는다. 포스터, 카드뉴스, PPT는 오너 합격점을 받은 뒤 양산. computer use는 Claude Code의 것으로.

## 다음

1. **행사:** 서버는 #188. 만드는 중. Vercel에 `NEWYEAR_OPEN=1`(한도 둘은 Production에만).
2. **옮기면서 채우기:** 소개 글, 특징 네 칸, 서체와 대안, 색 이름. 많이 찾는 100곳부터.
3. **dots와 Muse:** 둘 다 화면과 포스터까지 됨. 기록 `6-muse-dots-by-hand.md`.
4. 다음 목표는 `docs/ROADMAP.md` §5(찾게 하기 → 만들게 하기 → 고르게 하기). 방화벽 규칙, 50달러 알림(사이트 멈춤은 끔), #182, #183 끝. **유료 관측:** #183이 운영에 나간 때는 12/29 19:33. 12/30 저녁에 하루치 호출과 요금을 재고(전에는 12시간에 8만 6천 번), 줄었으면 oh-my-design에서만 끈다(오너 승인). 피클은 오너가 시험, Grok Bot은 싣기만.
5. **새 사이트(#178)와 첫 글(#184):** 12/30 07:30과 07:45에 합쳐 운영 확인 끝. 미룬 것: `9-final-confirm.md`, `11-second-review.md`.
6. **다시 재기:** Linear 큰 버튼이 44px에서 40px(12/30 홈). GitHub, Supabase 로고 조건도 적기.
7. **블로그:** 둘째 글은 `blog/agents-karrot`에 완성, 영상 글 뒤에 낸다.
지시서는 `docs/research/2026-12-29-platform/briefs/`, 끝난 소개 글은 `~/.omd-workers/reports/2026-12-28-platform/brand-notes/`. 세운 것: 부탁 글 다섯(brief-5, 가지 `feat/media-briefs`).
그다음 폰 메뉴 B, 글 화면 B. 상태 기록: 가지 `research/media`.

## 알아 둘 것

- **로그인 계정이 셋 사이를 오간다.** 보고 페이지는 계정마다 하나다: `cbcb6cec…`(지금), `16f55a05-c710-4c8c-a442-a579e53691a3`, `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`. 올리기 전에 셋을 열어 보고, 열리는 쪽을 고친다. 없으면 새로 만든다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 디스크: `du`는 복제본까지 세어 크게 나온다. 진짜 크기로 재고 지울 것은 오너가 고른다. 12/29에 17.9GB를 지웠다. 가장 큰 것은 `~/.cache/momo-scratch`(60GB, 쓰는 중).
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
