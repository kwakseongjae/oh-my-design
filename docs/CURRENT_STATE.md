# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 낸다. 5,500바이트까지다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-31 18:20)

보고 페이지(지금 계정): https://claude.ai/artifact/4bZMMv26DYnu6sqyzoZcUM (slug `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`, 판 `12/31-07`, 버전 `1798702871-5f87`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`, 그림 `v24/` `v25/`).

**마지막 말씀(12/31 18:00~18:10):** 「새해 포스터는 그냥 포기 … 전자책쪽에 조금 더 집중하자.」 · 「123은 추천대로」 · 4번 PDF는 실제 전자책 느낌으로 · 5번(`/ko/try` 새 화면)은 오너가 고민 중 · 대화창 시험은 어사이드로 내가 한다.

**새해 포스터 행사는 열지 않는다.** 예약을 지웠고 `/2027`은 404다. `NEWYEAR_OPEN`을 절대 넣지 않는다. 코드와 키 정리는 오너에게 따로 여쭌다.

**주된 일: 전자책.** 원고, 조사, 물을 것은 공개 저장소에 두지 않는다. 맥북의 비공개 폴더 `~/projects/claude-101-book/README.md`를 먼저 읽는다. 오너의 최종 승인 없이 올리거나 팔지 않는다.

**합친 것(12/31):** #198 여섯 브랜드 · #199 홈의 화면 다섯 장 · #197 화면 모음(이름은 「화면」, 영어 Screens).

**도는 일**
- fill-builder: #200(초안, `feat/fill-web-2`, Apple · KRDS · 29CM · Notion · Linear · 나이키). Astra 검수 FAIL(High 8, `~/.codex-fleet/runs/review-fill2-20261231T170731/last-message.md`). 고친 뒤 재검수 → 그림을 보고 페이지에 → 오너 확인 → 합치기.
- fill-web-a: `feat/brief-first-screen`(작업 폴더 brief-first). 에이전트가 받는 회사 요약에 「첫 화면」 한 줄. 시험에서 결과가 뚜렷이 나아졌다(`~/.omd-workers/anyone/2026-12-31/sheet4.png`).

**붙여 넣는 문장 시험**(`~/.omd-workers/anyone/2026-12-31/`): 회사 이름만 말하면 색이 틀리고, 값만 넣으면 밋밋하고, 무엇을 크게 보여 줄지까지 말하면 Claude와 GPT 모두 됐다. 참고 그림은 쓰지 않았다.

네이버 로고는 그대로 둔다. 앱은 오너의 신호 전까지 하지 않는다(12/30 22:16). 읽는 글에는 부품이 아니라 컴포넌트.
**글은 올리지도 예약하지도 지우지도 않는다. 준비만 하고 오너가 직접 올린다.** 묻는 것은 보고 페이지에서만.

**열린 PR:** #200 초안 · #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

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
