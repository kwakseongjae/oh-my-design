# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 낸다. 5,500바이트까지다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2027-01-01 18:25)

보고 페이지(지금 계정): https://claude.ai/artifact/4bZMMv26DYnu6sqyzoZcUM (slug `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`, 판 `1/1-19`, 버전 `1798794746-bb83`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`, 그림 `v39/`).

**오너(18:15): 당분간 oh-my-design에 집중한다.** 줄 셋을 같이 돌린다(`docs/ROADMAP.md` §5 「지금 스프린트」).

1. **레퍼런스:** 가지 `feat/fill-3`(`worktrees/fill-references`), 작업 폴더 `~/.omd-workers/fill/2027-01-01`(걸린 시간은 `steps.log`). 첫 묶음 셋: 토스, 원티드, 컬리. 묶음이 도는 동안 `scripts/fill`을 고치지 않는다. 고칠 것은 `tool-faults.md`에 적어 묶음 사이에 고친다.
2. **새 기능:** 안내 페이지 `/ko/try`(#203, `worktrees/brief-first`)를 사진 먼저 만드는 순서로 고쳐 전후 그림을 보인다 → 인터랙션 백서 시안(조사 끝: `~/.omd-workers/jobs/2027-01-01/motion-research/`) → 여러 브랜드의 같은 컴포넌트를 나란히 보는 화면 시안. 화면은 시안 → 승인 → 구현 → 프리뷰 → 최종 확인 → 머지.
3. **스레드:** 하나 끝날 때마다 실제 화면 스크롤 영상과 초안을 `~/Downloads/<주제>/`에. **올리지도 예약하지도 지우지도 않고 작성 창도 열지 않는다. 오너가 올린다.**

**현황(18:10에 잼):** 619곳 중 확인 455, 컴포넌트까지 15곳, 실제 화면 13곳. npm은 2.0.6(11월 2일)이라 그 뒤의 일이 설치판에 없다: 2.0.7에 들어갈 것을 정리해 출시 승인을 여쭌다. ChatGPT와 Claude 공개 목록은 미제출.

**전자책 「클로드 디자이너」는 판매 중이다:** https://www.latpeed.com/products/G-eOU (비공개 폴더 `~/projects/claude-101-book`, 공개 저장소에 두지 않는다). **2월 1일에 할인을 끈다**(오너). 첫 구매 때 파일이 잘 가는지 확인한다. 책 30장이 가리키는 https://bungeoppang-theta.vercel.app 은 지우지 않는다. oh-my-design에는 책 링크를 넣지 않는다(오너 18:07). 자세한 것은 `docs/archive/state/CURRENT_STATE-2027-01-01-1815.md`.

앱은 오너의 신호 전까지 하지 않는다(12/30 22:16). 읽는 글에는 부품이 아니라 컴포넌트. 화면 일은 하는 중에 그림을 보여 드린다(1/1 16:01). 묻는 것은 보고 페이지에서만. `NEWYEAR_OPEN`을 절대 넣지 않는다. 네이버 로고는 그대로 둔다. 뮤즈의 주간 영상 한도는 1월 5일에 풀린다.

**열린 PR:** #203 · #165 #166 #168 일본어(폰 메뉴 B 뒤, main과 충돌) · #129 충돌 · #102.

## 다음

1. 첫 묶음 뒤 여섯: 토스뱅크, 카카오, 현대카드, 올리브영, 네이버페이, 여기어때. 현대카드의 robots.txt는 1월 1일에 열려 있고 여러 로봇에 허용이다(주소마다 도구가 다시 묻는다). 배민, 오늘의집, 카카오뱅크, 무신사, 쿠팡은 닫혀 있어 읽지 않는다.
2. 네이버 N의 정식 파일, Linear 큰 버튼 44px→40px, `/what-is-design-md`, 없는 페이지 안내.
3. 블로그 둘째 글(`blog/agents-karrot`)은 보여 주고 낸다. 붕어빵 골목, 폰 메뉴 B.
- 유료 관측은 끔. 켜기: `vercel project observability enable oh-my-design --scope kwakseongjaes-projects`.

## 알아 둘 것

- **로그인 계정이 넷 사이를 오간다.** 보고 페이지는 계정마다 하나다: `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`(지금), `16f55a05-c710-4c8c-a442-a579e53691a3`, `cbcb6cec-045c-4ee0-832f-d5f300a2885c`, `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`. 올리기 전에 모두 열어 보고, 열리는 쪽을 고친다. 없으면 새로 만든다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
