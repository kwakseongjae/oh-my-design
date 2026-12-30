# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 통째로 낸다. 5,500바이트를 넘으면 커밋이 막힌다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-30 16:00)

**첫 답에서 살아 있는 것** (원문: `docs/archive/state/CURRENT_STATE-2026-12-29-afternoon.md`): 브랜드 페이지의 일은 DESIGN.md를 잘 내주고 에이전트에게 잘 넘기는 것, 글은 펼치지 않고 복사만. 허락이 필요한 로고도 모두 로고로(흑백도 됨), 요청이 오면 내린다. 레퍼런스 확충과 MCP 고도화. 피클, Muse, dots에 실제로 연결해 시험. 한중일 자료가 많다는 느낌을 은근히. README와 소개 글도 고쳐도 된다.

보고 페이지(지금 계정): https://claude.ai/artifact/SAbWM1iLc5GLYTwVLgYFFH (slug `cbcb6cec-045c-4ee0-832f-d5f300a2885c`, 판 `12/30-7`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`).

**여덟째 답(12/30 15:05):** 「oh-my-design 홍보가 너무 아쉬워. … 게시물 쪽 작업을 먼저」, 「새해에 자주 쓰는듯한 국밥같은 스타일 … 지브리 스타일이나 카툰 스타일로도」, 「Openrouter 말고 openai api key … 그걸로도 되는지」. → 붕어빵 가게 여덟 곳 글, 새 느낌 다섯, OpenAI 시험. **답 대기: 페이지 1~9번**(첫 글 / 새해 느낌 열둘 / OpenAI로 바꾸기 / 여는 때 / 붕어빵 골목 / 이어서 올릴 글 / 둘째 글 / 하루 한도 / #186과 104). 앞 답 원문: `docs/archive/state/CURRENT_STATE-2026-12-30-1600.md`.

**행사:** `docs/research/2026-12-30-newyear/plan.md`, 부탁문은 `styles.md`. 2, 3번 답이 오면 12/31 낮 프리뷰, 확인 뒤 저녁에 열기. OpenAI(`gpt-image-2.6-flare`)는 보통 9초에 0.05달러, 대신 최대 30일 보관. 옷은 바꾸지 않는다. 키: `OMD_OPENAI_API_KEY`(맨 위 `.env.local`, 운영은 미확인), OpenRouter 키는 같은 파일의 `OPENAI_API_KEY`와 운영의 `OPENROUTER_API_KEY`(1/29 13:00에 끝남).

올릴 자료: `~/Downloads/omd-launch-1230/붕어빵/`, 글은 `~/.omd-workers/video/together/posts-bungeo.json`. 앞 답 원문: `docs/archive/state/CURRENT_STATE-2026-12-30-noon.md`(넷째: X는 영어, Threads는 한국어, 유료 관측은 확인 뒤 끄기 / 다섯째: 이대로 내기, 영상 두 편).

**열린 PR:** #186 막는 사이트와 1111(두 번 검수, 고침 끝, 오너 확인 대기. 합칠 때 squash) · #188 행사 서버(닫힌 채, 두 번 검수) · #187 Threads 링크를 홈으로(글을 올릴 때 합침) · #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

**셋째 답과 둘째 답에서 살아 있는 것** (원문: `docs/archive/state/CURRENT_STATE-2026-12-29-1945.md`): 전부 새 페이지로 옮기되 옮기면서 모자란 내용을 채운다. 「시스템 서체」로 얼버무리지 않는다. 포스터, 카드뉴스, PPT는 오너 합격점을 받은 뒤 양산. computer use는 Claude Code의 것으로.

## 다음

1. **행사:** 서버는 #188. 2, 3번 답 뒤 느낌과 엔진을 바꾸고 화면, BotID, 안내문. Vercel에 `NEWYEAR_OPEN=1`(한도 둘은 Production에만).
2. **옮기면서 채우기:** 소개 글, 특징 네 칸, 서체와 대안, 색 이름. 많이 찾는 100곳부터.
3. **dots와 Muse:** 둘 다 화면과 포스터까지 됨. 기록 `6-muse-dots-by-hand.md`.
4. 다음 목표는 `docs/ROADMAP.md` §5(찾게 하기 → 만들게 하기 → 고르게 하기). 방화벽 규칙, 50달러 알림(사이트 멈춤은 끔), #182, #183 끝. **유료 관측:** #183이 운영에 나간 때는 12/29 19:33. 12/30 저녁에 하루치 호출과 요금을 재고(전에는 12시간에 8만 6천 번), 줄었으면 oh-my-design에서만 끈다(오너 승인). 피클은 오너가 시험, Grok Bot은 싣기만.
5. **새 사이트(#178)와 첫 글(#184):** 12/30 07:30과 07:45에 합쳐 운영 확인 끝. 미룬 것: `9-final-confirm.md`, `11-second-review.md`.
6. **다시 재기:** Linear 큰 버튼이 44px에서 40px(12/30 홈). GitHub, Supabase 로고 조건도 적기.
7. **블로그:** 둘째 글은 `blog/agents-karrot`에 완성, 답 대기.
지시서는 `docs/research/2026-12-29-platform/briefs/`, 끝난 소개 글은 `~/.omd-workers/reports/2026-12-28-platform/brand-notes/`. 세운 것: 부탁 글 다섯(brief-5, 가지 `feat/media-briefs`).
그다음 폰 메뉴 B, 글 화면 B. 상태 기록: 가지 `research/media`.

## 알아 둘 것

- **로그인 계정이 셋 사이를 오간다.** 보고 페이지는 계정마다 하나다: `cbcb6cec…`(지금), `16f55a05-c710-4c8c-a442-a579e53691a3`, `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`. 올리기 전에 셋을 열어 보고, 열리는 쪽을 고친다. 없으면 새로 만든다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 디스크: `du`는 복제본까지 세어 크게 나온다. 진짜 크기로 재고 지울 것은 오너가 고른다. 12/29에 17.9GB를 지웠다. 가장 큰 것은 `~/.cache/momo-scratch`(60GB, 쓰는 중).
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
