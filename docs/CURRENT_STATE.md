# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 낸다. 5,500바이트까지다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-31 12:10)

보고 페이지(지금 계정): https://claude.ai/artifact/4bZMMv26DYnu6sqyzoZcUM (slug `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`, 판 `12/31-02`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`, 그림 `v23/`). 앞선 글은 `docs/archive/state/CURRENT_STATE-2026-12-30-2250.md`.

**마지막 말씀(12/30 22:16):** 「앱쪽은 내가 따로 신호보내면 한번에 쫙 달리는 느낌으로 … 웹 중심 사이트 먼저 진행하고, … 적절한 이미지나 아이콘들을 우리가 사진이나 svg등으로 만들어서 돌려막기나 … 퀄리티를 확 올리자. 나머진 추천대로.」 → 앱은 신호 전까지 하지 않는다.

**오너 답을 기다리는 것(보고 페이지 1~5번)**
1. #195(초안, `feat/brand-parts`): 부품을 보여 주는 브랜드 페이지와 네이버, 당근, 삼성. 회색 칸은 저희 그림 48장과 Lucide 아이콘으로 채움. 추천은 합치기. 도구 수리까지 들어와 있고 시험 통과(`87d515761`).
2. #194(초안, `feat/try-guide`): `/ko/try`와 A4 한 장. 추천은 합치기.
3. 새 실제 화면 98개(11곳) 공개. `feat/screen-archive`(`fbc4b5ea5`, 푸시 전), 낼 것은 `~/Downloads/kr-screens/web-1231`, `web/scripts/publish-screens.mjs --sheets`(먼저 dry run). 나간 뒤 `--remove`로 karrot kyobobook megabox musinsa myrealtrip inflearn jobplanet oliveyoung wanted yanolja를 내린다.
4. `/ko/screens` 시안: 가 서비스별, 나 화면 종류별(추천).
5. 네이버 회원가입 화면 파일 지우기: `artifacts/reference-evidence/visual/naver/20261230-{103011,103206,104939}`와 `~/.omd-workers/reports/2026-12-30-ten/{naver,run}` 안의 `join-phone`, `remeasure-*naver`, `naver-orchestrator-original`. 답이 있기 전에는 지우지 않는다.

**도는 일:** Opus(fill-builder)가 `feat/fill-web-1`(작업 폴더 fill-references, 커밋 안 한 파일 많음)에서 도구 결함 7건을 고치고 스타벅스, 쏘카, 티빙, 뱅크샐러드, LG유플러스, 현대를 마저 쓴다. 자료 `~/.omd-workers/fill/2026-12-31/<id>`. 끝나면 전후 그림을 보고 페이지에 올리고 오너 확인.

**행사 열기:** 세션 예약 `f41dd5e0`(31일 17:43). 세션이 바뀌면 다시 건다: `/2027`이 닫혀 있는지 → 운영에 `NEWYEAR_OPEN=1` → 17:50쯤 지금 main을 다시 배포 → 화면, 제13조, 포스터 한 장, 390px 확인. 1/8 09:00에 저절로 닫힌다. 하루 30달러, 모두 240달러. 실제 아이폰은 못 봤다.

**글은 올리지도 예약하지도 지우지도 않는다. 준비만 하고 오너가 직접 올린다.** OpenAI 한도는 더 묻지 않는다. 묻는 것은 보고 페이지에서만.

**열린 PR:** #194 #195 초안 · #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

## 다음

1. 여섯 웹 브랜드를 보이고 합친다. 그다음 많이 찾는 웹 중심 브랜드. 현대카드는 robots.txt가 답하지 않아 읽지 않는다.
2. 다음 목표는 `docs/ROADMAP.md` §5. 많이 찾는 100곳부터.
3. 네이버 N의 정식 파일(지금은 비워 두고 그렇게 적음). Linear 큰 버튼 44px→40px. `/what-is-design-md`, 없는 페이지 안내.
4. 블로그 둘째 글(`blog/agents-karrot`)은 보여 주고 낸다. 그다음 붕어빵 골목, 폰 메뉴 B.
- 유료 관측은 끔. 켜기: `vercel project observability enable oh-my-design --scope kwakseongjaes-projects`.

## 알아 둘 것

- **로그인 계정이 넷 사이를 오간다.** 보고 페이지는 계정마다 하나다: `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`(지금), `16f55a05-c710-4c8c-a442-a579e53691a3`, `cbcb6cec-045c-4ee0-832f-d5f300a2885c`, `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`. 올리기 전에 모두 열어 보고, 열리는 쪽을 고친다. 없으면 새로 만든다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
