# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 낸다. 5,500바이트까지다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-30 22:00)

**첫 답에서 살아 있는 것**(원문: `…-2026-12-29-afternoon.md`): 브랜드 페이지의 일은 DESIGN.md를 잘 내주고 에이전트에게 잘 넘기는 것, 글은 펼치지 않고 복사만. 허락이 필요한 로고도 모두 로고로(흑백도 됨), 요청이 오면 내린다. 레퍼런스 확충과 MCP 고도화. 한중일 자료가 많다는 느낌을 은근히. README와 소개 글도 고쳐도 된다.

보고 페이지(지금 계정): https://claude.ai/artifact/3qRwrY5kYAH14EzrpEBhea (slug `16f55a05-c710-4c8c-a442-a579e53691a3`, 판 `12/30-24`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`).

**12/30에 나간 것:** #189, #190, #186(619곳), #191. 앞선 답(열셋째, 열넷째)의 원문은 `docs/archive/state/CURRENT_STATE-2026-12-30-2005.md`. OpenAI 한도는 **더 묻지 않는다**.

**열다섯째 말씀(20:33):** 앱 중심 회사, 찍는 김에 실제 화면도, 공개된 자료부터, 토큰 대신 정적 도구(원문 `docs/archive/state/CURRENT_STATE-2026-12-30-2005.md`) → 모델 없는 도구 셋(가지 `feat/find-sources`, `scripts/fill/`): `sources.mjs`(회사가 공개한 자료 찾기), `official.mjs`(토큰 파일 읽기, 당근 부품 106개), `app-read.swift`(앱 화면 읽기). 100곳 결과 `~/.omd-workers/reports/2026-12-30-ten/sources/`. 새 순서는 `docs/research/2026-12-30-ten/CONTRACT.md` 끝. 도는 것: fill-builder(`feat/fill-references`, 네이버·삼성은 시안 승인 뒤에 레퍼런스에 쓴다 → 당근을 SEED로). 에이전트가 부품을 이름으로 받는 것은 그 위의 `feat/mcp-parts`.

**robots.txt(21:49):** 도구가 이 파일을 안 봤다. 막아 둔 페이지의 값이 69곳, 공개한 실제 화면은 12곳 중 10곳이 막아 둔 사이트. 네이버 새 값 빼고 다시(fill-builder), 공용 도구는 `feat/robots`(Astra). 막아 둔 페이지는 열지 않는다.

**오너 답 대기 여섯(보고 페이지):** 막아 둔 곳의 공개 화면 · 행사 31일 18시 · 앱 화면 재기 · #192 합치기 · 브랜드 페이지 시안(`scripts/report/mock-parts.mjs`) · 안내 페이지.
**글은 올리지도 예약하지도 지우지도 않는다. 준비만 하고 오너가 직접 올린다**(12/30 16:23). 첫 글, 붕어빵 글, X 글, 피클은 오너가 한다.
앞서 승인된 것(`…-2026-12-30-1625.md`): 열두 느낌, OpenAI, 12/31 저녁에 열기, 하루 30달러, 붕어빵 골목, 둘째 블로그 글(내기 전에 보여 준다), #186 합치고 104 내리기(예시가 바뀐 화면을 보여 준 뒤).

**행사:** `docs/research/2026-12-30-newyear/plan.md`와 `styles.md`. 화면 완성(프리뷰에서 됨). Astra 검수 FAIL → newyear-page가 고치는 중(`newyear/review/fixes-2.md`), 다시 검수. 12/31 낮 프리뷰, 오너 확인 뒤 저녁에 열기. `OMD_OPENAI_API_KEY`는 운영과 프리뷰, `NEWYEAR_OPEN=1`은 프리뷰에만(12/30 16:57).

**열린 PR:** #188 행사(닫힌 채) · #192 눌림 모습(약 50곳, 전후 그림 올림, CI 초록) · #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

**앞선 답에서 살아 있는 것**(원문 `…-2026-12-30-1750.md`): 전부 새 페이지로 옮기며 모자란 내용을 채운다. 「시스템 서체」로 얼버무리지 않는다. 포스터, PPT는 합격 뒤.

## 다음

1. **행사:** #188. 개인정보 문단도 넣는다. 열 때 운영에 `NEWYEAR_OPEN=1`(한도 둘은 Production에만).
2. **옮기면서 채우기:** 소개 글, 특징 네 칸, 서체와 대안, 색 이름. 많이 찾는 100곳부터.
4. 다음 목표는 `docs/ROADMAP.md` §5(찾게 하기 → 만들게 하기 → 고르게 하기). **유료 관측:** 끔(12/30 19:47, oh-my-design만). 함수 호출이 12시간 8만 6천에서 24시간 1만으로 줄었다. 다시 켜기: `vercel project observability enable oh-my-design --scope kwakseongjaes-projects`.
5. **다시 재기:** Linear 큰 버튼 44px→40px.
6. **검색:** #190과 #191 나감. 남은 것은 `/what-is-design-md`(영어 주소에 한국어 글)와 없는 페이지 안내. 새 공유 그림은 `web/scripts/build-share-cards.mjs`.
7. **블로그:** 둘째 글 완성(`blog/agents-karrot`). 보여 주고 낸다.
지시서는 `docs/research/2026-12-29-platform/briefs/`, 끝난 소개 글은 `~/.omd-workers/reports/2026-12-28-platform/brand-notes/`. 세운 것: 부탁 글 다섯(brief-5, 가지 `feat/media-briefs`).
그다음 폰 메뉴 B, 글 화면 B.

## 알아 둘 것

- **로그인 계정이 셋 사이를 오간다.** 보고 페이지는 계정마다 하나다: `16f55a05…`(지금), `cbcb6cec-045c-4ee0-832f-d5f300a2885c`, `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`. 올리기 전에 셋을 열어 보고, 열리는 쪽을 고친다. 없으면 새로 만든다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
