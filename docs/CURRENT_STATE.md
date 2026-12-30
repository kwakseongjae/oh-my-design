# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 통째로 낸다. 5,500바이트를 넘으면 커밋이 막힌다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-30 20:05)

**첫 답에서 살아 있는 것**(원문: `…-2026-12-29-afternoon.md`): 브랜드 페이지의 일은 DESIGN.md를 잘 내주고 에이전트에게 잘 넘기는 것, 글은 펼치지 않고 복사만. 허락이 필요한 로고도 모두 로고로(흑백도 됨), 요청이 오면 내린다. 레퍼런스 확충과 MCP 고도화. 한중일 자료가 많다는 느낌을 은근히. README와 소개 글도 고쳐도 된다.

보고 페이지(지금 계정): https://claude.ai/artifact/SAbWM1iLc5GLYTwVLgYFFH (slug `cbcb6cec-045c-4ee0-832f-d5f300a2885c`, 판 `12/30-18`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`).

**12/30에 나간 것:** #189, #190(공유 그림과 제목, 17:57), #186(104와 1111 정리, 619곳, 18:14), #191(자주 묻는 질문 한·영, 18:22). 모두 운영 확인. 옛 공유 그림 지우기는 오너가 직접 했다.

**열셋째 답(19:20): 둘 다 추천대로**, 비전공자 안내 페이지(수업용과 한 장), 열 곳을 당근급으로, 그 스킬과 파이프라인, Neon과 Opus 배분 → `docs/ROADMAP.md` §5 「다음 두 주」, 도는 것: fill-builder(`feat/fill-references`, 네이버·현대카드 시험), Neon `read-states`(`feat/read-states`, #192 초안, Astra 검수 중). 자료 `~/.omd-workers/reports/2026-12-30-ten/`.

**열넷째 답(19:40):** 추천대로(개인정보 문단 넣기). OpenAI 한도는 오너가 직접 한다, **더 묻지 않는다**. 「이전의 파이프라인이 만족도가 극도로 낮았어. 다른 플랫폼은 훨씬 잘하더라고. 샤드cn이랑 레포로 참고해서 최적화」 → 버튼이 아니라 화면 전체를 담는다: `docs/research/2026-12-30-ten/CONTRACT.md`. 네이버, 삼성을 먼저 만들어 오너가 본 뒤 스킬로 적는다. 답 대기 없음.
**링크드인:** 오너가 직접 올린다(17:55). 자료는 `~/Downloads/omd-launch-1230/졸리영상/LinkedIn/`.
**글은 올리지도 예약하지도 지우지도 않는다. 준비만 하고 오너가 직접 올린다**(12/30 16:23). 첫 글, 붕어빵 글, X 글, 피클은 오너가 한다.
앞서 승인된 것(`…-2026-12-30-1625.md`): 열두 느낌, OpenAI, 12/31 저녁에 열기, 하루 30달러, 붕어빵 골목, 둘째 블로그 글(내기 전에 보여 준다), #186 합치고 104 내리기(예시가 바뀐 화면을 보여 준 뒤).

**행사:** `docs/research/2026-12-30-newyear/plan.md`와 `styles.md`. 화면 완성(프리뷰에서 됨). Astra 검수 FAIL → newyear-page가 고치는 중(`newyear/review/fixes-2.md`), 다시 검수. 12/31 낮 프리뷰, 오너 확인 뒤 저녁에 열기. 옷은 바꾸지 않는다. `OMD_OPENAI_API_KEY`는 운영과 프리뷰, `NEWYEAR_OPEN=1`은 프리뷰에만(12/30 16:57).

**열린 PR:** #188 행사(닫힌 채) · #192 눌림 모습 읽기(52곳, 그림 보여 준 뒤) · #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

**앞선 답에서 살아 있는 것**(원문 `…-2026-12-30-1750.md`): 전부 새 페이지로 옮기며 모자란 내용을 채운다. 「시스템 서체」로 얼버무리지 않는다. 포스터, PPT는 합격 뒤.

## 다음

1. **행사:** #188. 개인정보 문단도 넣는다. 열 때 운영에 `NEWYEAR_OPEN=1`(한도 둘은 Production에만).
2. **옮기면서 채우기:** 소개 글, 특징 네 칸, 서체와 대안, 색 이름. 많이 찾는 100곳부터.
3. **dots와 Muse:** 됨(`6-muse-dots-by-hand.md`).
4. 다음 목표는 `docs/ROADMAP.md` §5(찾게 하기 → 만들게 하기 → 고르게 하기). **유료 관측:** 끔(12/30 19:47, oh-my-design만). 함수 호출이 12시간 8만 6천에서 24시간 1만으로 줄었다. 다시 켜기: `vercel project observability enable oh-my-design --scope kwakseongjaes-projects`.
5. **다시 재기:** Linear 큰 버튼이 44px에서 40px(12/30 홈). GitHub, Supabase 로고 조건도 적기.
6. **검색:** #190과 #191 나감. 남은 것은 `/what-is-design-md`(영어 주소에 한국어 글)와 없는 페이지 안내. 새 공유 그림은 `web/scripts/build-share-cards.mjs`.
8. **블로그:** 둘째 글은 `blog/agents-karrot`에 완성, 영상 글 뒤에 낸다.
지시서는 `docs/research/2026-12-29-platform/briefs/`, 끝난 소개 글은 `~/.omd-workers/reports/2026-12-28-platform/brand-notes/`. 세운 것: 부탁 글 다섯(brief-5, 가지 `feat/media-briefs`).
그다음 폰 메뉴 B, 글 화면 B. 상태 기록: 가지 `research/media`.

## 알아 둘 것

- **로그인 계정이 셋 사이를 오간다.** 보고 페이지는 계정마다 하나다: `cbcb6cec…`(지금), `16f55a05-c710-4c8c-a442-a579e53691a3`, `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`. 올리기 전에 셋을 열어 보고, 열리는 쪽을 고친다. 없으면 새로 만든다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
