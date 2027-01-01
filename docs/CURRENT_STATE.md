# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 낸다. 5,500바이트까지다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2027-01-01 16:47)

보고 페이지(지금 계정): https://claude.ai/artifact/4bZMMv26DYnu6sqyzoZcUM (slug `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`, 판 `1/1-13`, 버전 `1798789615-fec8`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`, 그림 `v36/`).

**오늘의 일은 전자책 「클로드 디자이너」 하나다. 42장, 434쪽, 따라 쓰기 75개.** 비공개 폴더 `~/projects/claude-101-book`(가지 draft 4fcfd07, 원격 없음). 공개 저장소에 두지 않는다.

**오너 15:03~15:05: 상세페이지가 구리다, 코드로 그린 그림을 줄이고 이미지를 기본으로.** 그래서 1, 3, 4, 5, 6, 16, 17, 34장의 결과를 사진 바탕으로 다시 만들고 글도 고쳤다. 상세페이지는 처음부터 다시(13판, 원본 `private/sale/detail2/index.html`, 사본 `plan/sale-page-0101.html`, 도구 `tools/scene.py`, `tools/panels.mjs`).

**일하는 중에 그림을 보여 드린다(오너 16:01).** 굵직한 고비마다 SendUserFile로 보내고 멈추지 않는다.

**스레드, X에는 올리지 않는다(14:18).** 작성 창도 열지 않는다. 글과 그림 22장은 `~/Downloads/클로드-디자이너/스레드-올릴-그림`, 글 정본은 `private/sale/threads.md`. 추천안: 본문은 결과 다섯 장, 첫 댓글은 1장 열두 쪽, 둘째 댓글은 그림 없이 래피드 주소(카드는 그림 없는 글에만 뜬다).

**래피드는 오너가 최종 확인한 뒤에만 공개한다(14:17).** 초안(draft_id `6b373596945ebd78f637efbd`)에 새 그림 25장, 안내 글, 가운데로 제목을 내린 대표 그림, 새 PDF(`클로드 디자이너 전자책.pdf`), 39,900원에서 35,000원 할인을 넣고 임시저장했다. 「저장하기」는 누르지 않았다. 묻는 것 둘: 공개할지와 할인 끝나는 날(추천 1월 31일), 스레드 본문 그림(추천 가). 쓴 사람 칸의 패스트캠퍼스 강의는 오너의 「계약에 문제없어」(15:26)를 허락으로 읽었고, 보고 페이지에 그렇게 적었다. 래피드 홈 화면은 계좌번호가 보이니 열지 않는다.

**고칠 때:** `manuscript/`를 고치고 `node tools/book.mjs final-N all` → `tools/widow.py`, `tools/blank.py`, `tools/check.py` → 파일 정보(제목, 글쓴이)를 넣어 `~/Downloads/클로드-디자이너/`에 둔다.

**공개한 것(오너가 11:43에 허락):** github.com/kwakseongjae/bungeoppang, https://bungeoppang-theta.vercel.app. 책 30장이 이 주소를 가리키니 지우지 않는다.

**뮤즈의 주간 영상 한도는 이 일로 찼다**(1월 5일에 풀린다).

**합친 것:** #201, #200, #202(새해 행사 지우기). `NEWYEAR_OPEN`을 절대 넣지 않는다.

**안내 페이지 `/ko/try`(#203, `worktrees/brief-first`):** 사진을 먼저 만드는 순서로 고친 뒤 전후 그림을 보여 드린다. 오너의 최종 확인 전에는 합치지 않는다.

**인터랙션 백서:** 조사 끝(`~/.omd-workers/jobs/2027-01-01/motion-research/`). 책 다음에 시안.

네이버 로고는 그대로 둔다. 앱은 오너의 신호 전까지 하지 않는다(12/30 22:16). 읽는 글에는 부품이 아니라 컴포넌트.
**글은 올리지도 예약하지도 지우지도 않는다. 준비만 하고 오너가 직접 올린다.** 묻는 것은 보고 페이지에서만.

**열린 PR:** #203 · #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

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
