# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 낸다. 5,500바이트까지다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2027-01-01 10:17)

보고 페이지(지금 계정): https://claude.ai/artifact/4bZMMv26DYnu6sqyzoZcUM (slug `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`, 판 `1/1-07`, 버전 `1798766169-3047`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`, 그림 `v29/`, `v30/`).

**오너 08:51: 「전부 추천 방향으로」. 09:11: 전자책을 오늘 끝낸다.** 1장 완성본 → 오너 피드백 → 나머지 글과 조판 → 오너의 「올려」 → 래피드 공개 → 스레드는 오너가 직접. 원고와 계획은 비공개 폴더 `~/projects/claude-101-book/README.md`를 먼저 읽는다. 공개 저장소에 두지 않는다.

**답을 기다리는 것(보고 페이지 여섯 장):** 1장, 표지, 표지의 로고, 아직 못 돌린 네 장(10, 12, 22, 27), 디스크, PR #202. 1장 답 전에는 2장부터의 본문을 쓰지 않는다. 시험 기록은 책 폴더의 `plan/trials-0101.md`.

**합친 것:** #201, #200(1/1 08:58, 운영에서 여섯 곳과 아홉 곳, `get_design_brief(tving)`의 첫 화면 줄 확인).

**새해 포스터 행사는 열지 않는다.** `/2027`은 404다. `NEWYEAR_OPEN`을 절대 넣지 않는다. 지우는 PR은 #202.

**안내 페이지 `/ko/try`:** 가안을 `worktrees/brief-first`(가지 `feat/try-paste`)에 만들었다. 시안과 견줘 거의 같다. 남은 것: `web/public/try/anyone-can-design.pdf`(가벼운 판), PR, 프리뷰, 오너의 최종 확인.

**인터랙션 백서**(오너 08:51, 메모 `interaction-whitepaper`): 조사 끝(`~/.omd-workers/jobs/2027-01-01/motion-research/`). 전자책 다음에 시안을 보여 드린다. 회사의 값은 회사가 공개했거나 잰 것만.

**Astra:** 1/1 09:00에 한도 오류(풀리는 시각은 1월 6일 10:48로 나왔다). 오너는 11시쯤 풀린다고 했다. 11시에 다시 불러 본다.

네이버 로고는 그대로 둔다. 앱은 오너의 신호 전까지 하지 않는다(12/30 22:16). 읽는 글에는 부품이 아니라 컴포넌트.
**글은 올리지도 예약하지도 지우지도 않는다. 준비만 하고 오너가 직접 올린다.** 묻는 것은 보고 페이지에서만.

**열린 PR:** #202 · #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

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
