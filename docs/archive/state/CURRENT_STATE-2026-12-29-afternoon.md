# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 통째로 낸다. 5,500바이트를 넘으면 커밋이 막힌다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-29 14:00)

**오너 답(13:47).** 원문의 뜻만 줄여 적는다.
1. 브랜드 페이지(#178)는 **반려, 시안부터 다시.** 글자 간격과 보더 같은 디테일이 빠졌고 미감이 약하다(다듬기와 내용 둘 다: 행간, 자간, 간격, 모서리, 보더, 그림자, 색 전체를 잰 값이 있으면 보여 준다). 참고: styles.refero.design(ElevenLabs), shadcn.io/design/stripe. 색 띠와 숫자 칸은 WCAG도 어기고 보기 나쁘다. DESIGN.md 전문도, 에이전트에 보낼 글도 펼쳐 보이지 않고 복사만(로고, 복사, MCP 연결 단추). 「비슷한 곳」 → 「비슷한 기업」, 「글꼴」 → 「타이포그래피」 + 서체 이름. 에이전트에 주는 곳은 공식 로고를 쓰고 MCP 연결을 이끈다. 이 페이지의 일은 DESIGN.md를 잘 내주고 에이전트에게 잘 넘기는 것.
2. #177 합침(끝, `c50da842`).
3. 홈은 괜찮다. 웹에서 첫 화면이 낮아 답답하니 높인다.
4. 허락이 필요한 로고는 **모두 로고로**(흑백도 됨), 요청이 오면 내린다.
5. 디스크 정리 승인(끝, 17.9GB, 여유 79GB. 쓰는 중이던 다섯 곳은 남김).
6. 새로: 모은 로고와 아이콘을 한곳에서 보는 페이지, 그것을 MCP로도 내주기. 레퍼런스 확충. MCP 고도화. 피클, Muse, dots에 실제로 연결해 시험(computer use로 직접 조작해도 됨, 연동 포함).
7. 새로: 범위를 **포스터, 카드뉴스, PPT**까지. 「DESIGN.md만 주면 뚝딱」. 참고: 오너의 재주곰(launch-jaejugom…workers.dev)과 오너의 카드뉴스 · 포스터 모음(claude.ai/artifact/75q6nz4kLJXEDefzBps99w).
8. 새로: 한중일 자료가 많다는 느낌을 은근히. README와 소개 글도 필요하면 고쳐도 된다.

**이번 라운드는 Opus로만**(오너 12/28). 보고 페이지: https://claude.ai/artifact/2HBFE7LTkysLfZ8H4uy5Th (slug `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`).

**가지:** `feat/brand-pages`(#178 초안, 작업 폴더 `.claude/worktrees/brand-pages`)는 새 시안이 승인되면 그 위에서 고친다. 열린 PR: #165 #166 #168 일본어(폰 메뉴 B 뒤) · #129 충돌 · #102.

**둘째 답(14:50쯤, 시안 뒤).**
- 브랜드 페이지: 지금은 **가**가 낫지만 **가와 나를 새로 그려** 보고 정한다. 「심플과 미감」의 조화. shadcn.io/design/apple처럼 단순하게. 대비 숫자는 과하다(빼거나 세련되게). 디자인 철학을 우리가 해석해 About을 채운다.
- 목록은 분야끼리 묶고(shadcn.io/design), 호버하면 색이 들어오며 움직이는 디테일을 넣는다.
- 로고 모음 **승인**, 단 골랐을 때의 검은 테두리가 보기 나쁘다. **우리 디자인 시스템(포커스, 고름, 호버)을 손본다.** 홈, 연결 화면 승인. #179 #180 합침.
- LINE, Cybozu, Loglass 로고 **넣기**. **Codex 로고가 틀렸다, 다시 찾기. dots도 생기 있는 진짜 모습으로.**
- **서체: 「시스템 서체」로 얼버무리지 않는다.** 당근은 SEED Design부터 다시. 많이 찾는 100곳을 제대로 채우고, 대안 서체를 결이 맞는 것으로 함께(무조건 같은 추천 금지).
- 포스터, 카드뉴스, PPT: 레퍼런스를 바탕으로 더 잘 만들어 **오너 합격점을 받은 뒤 양산.** 「이 DESIGN.md로 이런 카드뉴스를 만들려면 MCP를 연결하고 이렇게 부탁하세요」 쪽.
- 에이전트는 **Muse와 dots 먼저**, computer use로. Grok Bot은 뒤로.
- 물음: 어뷰징을 막으려면 로그인과 토큰이 있어야 하나?

## 다음

1. **시안 답 대기(12/29 오후 판):** 브랜드 페이지 가와 나 새 판, 분야별 목록(호버하면 색이 들어옴), 고름과 초점 표현, 로그인을 둘지. 승인된 것(로고 모음, 홈 첫 화면, 연결 화면, 로고 셋 추가)은 이 답과 함께 `feat/brand-pages`에서 한 번에 만든다. 그린 도구 `scripts/report/mock-brand.mjs`(홈은 `mock-brands.mjs --only e-home`), 그림과 눌러 보는 파일 `~/.omd-workers/reports/2026-12-28-platform/mock5/`.
   오너 손이 필요한 것: Claude의 「항상 허용」, Aside의 Computer Use, ChatGPT · Muse · Grok 로그인, 피클(휴대폰).
2. **합침:** #179(로고 MCP, 운영에서 답함), #180(서체, 운영에서 AEON의 Poppins와 Notion의 막대 확인). 상태 기록은 이제 가지 `research/media`(워크트리 `.claude/worktrees/media`)에 있다. `chore/state-1122b`는 여기에 합쳤다.
   도는 것(지시서 `docs/research/2026-12-29-platform/briefs/`): `media-proof`가 사람들이 붙여 넣을 부탁 글 다섯과 그 결과(brief-5, 가지 `feat/media-briefs`), `type-100`이 많이 찾는 100곳의 서체와 대안(brief-4, 가지 `feat/type-100`, 처음 열 곳을 보고받은 뒤 나머지). 만들어 본 결과와 결론: `~/.omd-workers/reports/2026-12-29-media/`, 가지 `research/media`의 `2-media.md`. 에이전트 시험 기록: `docs/research/2026-12-29-platform/1-agent-tests.md`(Codex 됨, Claude는 허용 단계).
3. 승인 뒤 구현 → 프리뷰 → 최종 확인 → 합침. 그다음 폰 메뉴 B, 블로그 글 화면 B, 상위 100곳의 빈칸.

## 알아 둘 것

- **로그인 계정이 둘 사이를 오간다.** 보고 페이지는 계정마다 하나다: 위의 `0a5b5a54`(12/29 낮부터 지금 계정)와 `cbcb6cec-045c-4ee0-832f-d5f300a2885c`(12/28 밤~29 새벽의 계정, 새벽 판에서 멈춤). 올리기 전에 둘 다 열어 보고, 열리는 쪽을 고친다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 디스크: `du`는 복제본까지 세어 크게 나온다. 진짜 크기로 재고 지울 것은 오너가 고른다(12/29 13:36에 다시 잼: `.next` 아홉 곳 12.4GB, `node_modules` 11.5GB, 여유 57GB). 가장 큰 것은 `~/.cache/momo-scratch`(60GB, 쓰는 중).
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
