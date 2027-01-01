# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 낸다. 5,500바이트까지다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2027-01-01 18:15)

보고 페이지(지금 계정): https://claude.ai/artifact/4bZMMv26DYnu6sqyzoZcUM (slug `1d1ea425-a7fa-4b66-9f7b-dddb3f39d29e`, 판 `1/1-19`, 버전 `1798794746-bb83`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`, 그림 `v39/`).

**전자책 「클로드 디자이너」를 17:02에 래피드에 공개했다(오너 「레피드 ㄱㄱㄱㄱㄱ」): https://www.latpeed.com/products/G-eOU** 42장, 434쪽, 따라 쓰기 75개. 비공개 폴더 `~/projects/claude-101-book`(가지 draft, 원격 없음). 공개 저장소에 두지 않는다.

**2월 1일에 할인을 끈다.** 39,900원에서 35,000원 할인, 페이지에 「1월 31일까지 4,900원, 2월 1일부터 39,900원」이라고 적었다. 결제 뒤 파일이 잘 가는지는 첫 구매 때 확인한다.

**스레드에 오너가 17:41쯤 올렸다:** https://www.threads.com/@daon_k/post/DhpZSmwgBtt (링크 열림 확인). 앞으로도 글은 오너가 직접 올리고, 작성 창도 열지 않는다. 글과 그림은 `~/Downloads/클로드-디자이너/스레드-최종`.

**책 링크(오너 17:49, 18:07):** 프로필 리드미(kwakseongjae/kwakseongjae #5)와 링크트리(linktr.ee/daon_k, 무료 요금제)에 넣었다. oh-my-design에는 넣지 않는다(오너 「오마이 디자인에는 넣지마」, #204 닫음).

**oh-my-design 현황(18:10에 잼):** 브랜드 619곳 중 확인 455, 일부 86, 옛 형식 78. 컴포넌트까지 채운 브랜드 15곳(많이 찾는 열 곳 중 여섯: 애플, 당근, KRDS, 삼성, 네이버, 29CM. 남은 넷: 토스, 토스뱅크, 카카오, 현대카드). 실제 화면 13곳. npm은 2.0.6(11월 2일)이라 그 뒤 main의 일이 설치판에 없다. ChatGPT와 Claude 공개 목록은 제출하지 않았다.

**오너 「추천대로」(17:34)로 정해진 것:** 가격을 제목 밑에도 보임(켰음), 후기 요청 알림톡은 구매 1주일 뒤 자동(켰음), 스레드 글은 지금 판 그대로(오너가 올린다). 후기 설문지는 질문 다섯. 상품 수정은 상품 관리 목록의 점 세 개 메뉴. 래피드 홈 화면은 계좌번호가 보이니 열지 않는다.

**일하는 중에 그림을 보여 드린다(오너 16:01).** 책과 판매 그림은 이미지 모델이 기본이고 코드는 글자만 얹는다(15:05). 도구 `tools/scene.py`, `tools/desk.py`, `tools/panels.mjs`.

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
