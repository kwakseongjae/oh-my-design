# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 낸다. 5,500바이트까지다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-31 14:40)

보고 페이지(지금 계정): https://claude.ai/artifact/4bZMMv26DYnu6sqyzoZcUM (slug `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`, 판 `12/31-05`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`, 그림 `v24/`).

**마지막 말씀(12/31 12:29):** 「부품 보다는 컴포넌트라는 용어가 어울리는거 같아. 나머진 좋네. 추천대로 ㄱㄱ」 → 읽는 글에는 모두 컴포넌트라고 쓴다. 카드 1~5를 추천대로 했다.
- 합침: #195 브랜드 페이지, #194 `/ko/try`, #196 실제 화면 13곳 118개. 열 곳의 파일은 저장소에서 지웠고 예전 주소는 모음으로 간다(307).
- 네이버 회원가입 파일은 지웠다.
- 앱은 오너의 신호 전까지 하지 않는다(12/30 22:16).

**오너의 최종 확인을 기다리는 것**
1. #197(초안, `feat/screens-gallery`): `/ko/screens`를 화면 종류별로. CI 통과. 보고 페이지 1번. 2번은 네이버 로고를 로고 페이지에서 빼는 일(추천: 뺀다. `logo-index.server.ts`의 withheld 자리).
2. #198(초안, `feat/fill-web-1`): 스타벅스, 쏘카, 티빙, 뱅크샐러드, LG유플러스, 현대. CI 통과, 그림 직접 확인. 보고 페이지 3번. Astra 검수 FAIL(19건, High 6). fill-web-a가 세션 scratchpad의 `fill-rev`에서 고친다(목표 17시). 고친 뒤 그림을 새로 올리고 나서만 합친다.

**도는 일:** 다음 여섯(Apple, KRDS, 29CM, Notion, Linear, 나이키)은 읽기 끝(`~/.omd-workers/fill/2026-12-31/<id>`). fill-builder가 `feat/fill-web-2`(작업 폴더 fill-references)에서 도구를 고치고 그림을 만들고 쓴다.

**행사 열기:** 세션 예약 `f41dd5e0`(31일 17:43). 세션이 바뀌면 다시 건다: `/2027`이 닫혀 있는지 → 운영에 `NEWYEAR_OPEN=1` → 17:50쯤 지금 main을 다시 배포 → 화면, 제13조, 포스터 한 장, 390px 확인. 1/8 09:00에 저절로 닫힌다. 하루 30달러, 모두 240달러. 실제 아이폰은 못 봤다.

**글은 올리지도 예약하지도 지우지도 않는다. 준비만 하고 오너가 직접 올린다.** OpenAI 한도는 더 묻지 않는다. 묻는 것은 보고 페이지에서만.

**열린 PR:** #197 초안 · #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

## 다음

1. 여섯 웹 브랜드 다음은 많이 찾는 웹 중심 브랜드. 현대카드는 robots.txt가 답하지 않아 읽지 않는다.
2. 다음 목표는 `docs/ROADMAP.md` §5. 많이 찾는 100곳부터.
3. 네이버 N의 정식 파일(지금은 비워 두고 그렇게 적음). Linear 큰 버튼 44px→40px. `/what-is-design-md`, 없는 페이지 안내.
4. 블로그 둘째 글(`blog/agents-karrot`)은 보여 주고 낸다. 그다음 붕어빵 골목, 폰 메뉴 B.
- 유료 관측은 끔. 켜기: `vercel project observability enable oh-my-design --scope kwakseongjaes-projects`.

## 알아 둘 것

- **로그인 계정이 넷 사이를 오간다.** 보고 페이지는 계정마다 하나다: `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`(지금), `16f55a05-c710-4c8c-a442-a579e53691a3`, `cbcb6cec-045c-4ee0-832f-d5f300a2885c`, `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`. 올리기 전에 모두 열어 보고, 열리는 쪽을 고친다. 없으면 새로 만든다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
