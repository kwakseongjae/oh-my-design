# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 통째로 낸다. 5,500바이트를 넘으면 커밋이 막힌다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-30 08:45)

**첫 답에서 살아 있는 것** (원문: `docs/archive/state/CURRENT_STATE-2026-12-29-afternoon.md`): 브랜드 페이지의 일은 DESIGN.md를 잘 내주고 에이전트에게 잘 넘기는 것, 글은 펼치지 않고 복사만. 허락이 필요한 로고도 모두 로고로(흑백도 됨), 요청이 오면 내린다. 레퍼런스 확충과 MCP 고도화. 피클, Muse, dots에 실제로 연결해 시험. 한중일 자료가 많다는 느낌을 은근히. README와 소개 글도 고쳐도 된다.

보고 페이지(지금 계정): https://claude.ai/artifact/3qRwrY5kYAH14EzrpEBhea (slug `16f55a05-c710-4c8c-a442-a579e53691a3`, 판 `12/30-2`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`).

**넷째 답(19:30):** 「1. 전문은 빼도 될 거 같아. 2. 이대로 가자. 다음 글은 최근 우리가 진행하는 목표와 관련한 글로 하자. 3. 추천대로(X는 영어, Threads는 한국어). 4. 합치자. 5. 확인후 끄자. 6. 문의하기 페이지 방향성 가 좋네.」 바닥글 위 구분선과 「내려 달라고 요청하기」 섹션은 없애고, Threads 옆에 X(https://x.com/daon_kwak)와 메일을 둔다. Astra와 Neon도 적극적으로.

**다섯째 답(07:28):** 「이대로 내고, x랑 thread용으로 런칭 데모영상 추가로 찍자. 결과물 두어개 정리 … 포스터 ppt 사이트까지 … 스레드에서 인기있는 댓글 형태, 결과물을 하나씩 포스팅 … X에선 애플이나 리니어 … 새로 추가된 로고도」, 이어서 「모션그래픽을 극도로 고도하든지 아예 muse로 영상 … jolly랑 클로드코드도 등장시켜서 같이 작업하는 구도」. 영상 두 편과 게시물 완성(`~/.omd-workers/video/together/`, `~/Downloads/omd-launch-1230/`), **답 대기.** 승인되면: #185(짧은 주소) 합치기 → Aside로 Threads 6개, X 5개 올리기 → 주소 보고.

**열린 PR:** #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

**셋째 답과 둘째 답에서 살아 있는 것** (원문: `docs/archive/state/CURRENT_STATE-2026-12-29-1945.md`): 전부 새 페이지로 옮기되 옮기면서 모자란 내용을 채운다. 「시스템 서체」로 얼버무리지 않는다. 포스터, 카드뉴스, PPT는 오너 합격점을 받은 뒤 양산. computer use는 Claude Code의 것으로.

## 다음

1. **구현:** 새 사이트는 나감. 시안 원본은 `mock-brand.mjs`와 `~/.omd-workers/reports/2026-12-28-platform/mock5/`.
2. **옮기면서 채우기:** 소개 글, 특징 네 칸, 서체와 대안, 색 이름. 많이 찾는 100곳부터.
3. **dots와 Muse:** 둘 다 화면과 포스터까지 됨(12/29 16:23). 기록 `docs/research/2026-12-29-platform/6-muse-dots-by-hand.md`. 하루 한도 1천 번은 #181로 합침.
4. 다음 목표는 `docs/ROADMAP.md` §5(찾게 하기 → 만들게 하기 → 고르게 하기). 방화벽 규칙, 50달러 알림(사이트 멈춤은 끔), #182, #183 끝. **유료 관측:** #183이 운영에 나간 때는 12/29 19:33. 12/30 저녁에 하루치 호출과 요금을 재고(전에는 12시간에 8만 6천 번), 줄었으면 oh-my-design에서만 끈다(오너 승인). **답 대기(12/30-2):** 출시 영상과 게시물, 막는 사이트, 둘째 글, 작은 정리(1111, AGENTS.md 117줄). 피클은 오너가 시험, Grok Bot은 싣기만.
5. **새 사이트(#178)와 첫 글(#184):** 12/30 07:30과 07:45에 합쳐 운영 확인 끝(주소 1,204개, 옛 주소, MCP 13개, 블로그). 67곳의 두 언어 쪽 원본에 있는 `zz-this-does-not-exist`는 복사 버튼이 건네는 원문 속 대조 기록이라 정상. 남은 것: 둘째 글(답 대기), 뒤로 미룬 것은 `9-final-confirm.md`와 `11-second-review.md`.
6. **type-100:** 끝나 새 사이트와 함께 나감.
7. **블로그:** 첫 글 나감(#184). 둘째 글(당근 느낌, Muse와 ChatGPT)은 `blog/agents-karrot`에 완성, 답 대기.
지시서는 `docs/research/2026-12-29-platform/briefs/`, 끝난 소개 글은 `~/.omd-workers/reports/2026-12-28-platform/brand-notes/`. 세운 것: 부탁 글 다섯(brief-5, 가지 `feat/media-briefs`).
그다음 폰 메뉴 B, 글 화면 B. 상태 기록: 가지 `research/media`.

## 알아 둘 것

- **로그인 계정이 셋 사이를 오간다.** 보고 페이지는 계정마다 하나다: `16f55a05`(지금), `cbcb6cec-045c-4ee0-832f-d5f300a2885c`, `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`. 올리기 전에 셋을 열어 보고, 열리는 쪽을 고친다. 없으면 새로 만든다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 디스크: `du`는 복제본까지 세어 크게 나온다. 진짜 크기로 재고 지울 것은 오너가 고른다. 12/29에 17.9GB를 지웠다. 가장 큰 것은 `~/.cache/momo-scratch`(60GB, 쓰는 중).
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
