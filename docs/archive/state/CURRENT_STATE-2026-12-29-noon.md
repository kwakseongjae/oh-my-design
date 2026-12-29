# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 통째로 낸다. 5,500바이트를 넘으면 커밋이 막힌다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-28 저녁)

**오너 지시(18:28): 이번 라운드는 Opus로만 한다**(기획, 조사, 구현, 검수). 자동화, 최적화, 오류, CI의 병목을 리팩터링 수준으로 99% 이상 개선한다(트랙 P).

**오너 답(12/28 21:40):** 홈 첫 화면은 B의 절반, 아래는 C. 피클과 Grok Bot은 진짜 로고, ChatGPT와 Dots는 따로. 나머지는 추천대로. **답 대기(12/29 13:37 판, 다섯 가지):** 보고 페이지 https://claude.ai/artifact/2HBFE7LTkysLfZ8H4uy5Th (slug `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`, 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`). #178 합치기, #177 합치기, 홈 시안, 허락이 필요한 로고, 디스크. Muse · 피클 · Grok Bot 시험도 부탁드려 둠.

**도는 것(같은 세션의 Opus 에이전트, 최대 둘)**
| 일 | 가지 · 작업 폴더(`.claude/worktrees/`) | 상태 |
|---|---|---|
| 승인된 화면(브랜드, 연결) | `feat/brand-pages`(#178, 초안) · `brand-pages` | 다 만듦. 검사 통과, 프리뷰 확인, 그림을 오너에게 보냄(`final1/`) → **최종 확인 대기**. 홈은 시안 확인 뒤에 `site-build`가 시작(지시서 `briefs/brief-6-pages.md`) |
| 에이전트 로고 | #178에 들어 있음 | 여섯(Claude, Claude Code, ChatGPT, Codex, Dots, Muse)은 회사가 허락을 먼저 요구해 이름만 나온다. 로고로 할지는 오너 답 대기. `web/src/data/agent-marks.ts` 한 곳에서 바뀐다. 해 본 에이전트만 보인다(`web/src/data/agents.ts`의 `tested`) |
| 기아, 신한은행 로고와 쓰기 안내 | `feat/logos-and-lock`(#177) | 전후 그림을 오너에게 보냄, 머지 대기. 구글은 신청 필요, 테슬라와 레볼루트는 사이트가 막음 |

**합쳐짐(22:00쯤):** #171 Next.js 16.5.3 · #172 에이전트 서버 · #173 도구 목록 · #174 CI · #176 약관. 운영에서 도구 12개를 모두 불러 확인. main의 필수 검사: 「CLI」, 「Web and reference integrity」. **열린 PR:** #165 #166 #168 일본어 묶음(폰 메뉴 B 구현 뒤) · #129 충돌 · #102.

## 오늘 정해진 것 (오너 17:45)

- 방향은 브랜드 먼저, 회사 로고와 참고 사이트(shadcn.io/design) 수준의 완성도. 첫 시안은 반려, 다시 그린 것이 답 대기.
- 에셋은 로고까지. 양산은 상위 100곳의 빈칸부터(낡은 잠금 글 `CORE_V2_CATALOG_WRITE_BLOCKED` 수정 포함). DESIGN.md 요약 추가. 폰 메뉴 B, 블로그 글 화면 B, 경량화 일정 전체.
- 「피클, 뮤즈, 닷츠, 그록봇에 제대로 물린다」가 핵심. 에이전트별 묶음과 단계: `docs/research/2026-12-28-platform/4-agent-packages.md`.
- 확인 셋은 끝남: 제품의 Codex 지원 유지, 검색어 문단 삭제, 보고 자료 iCloud 복사.

## 다음

1. 오너가 Muse, 피클, Grok Bot에서 한 번씩 시험(보낼 글은 연결 화면 시안) → 값만 주는 등록용 주소 → 공식 목록 제출.
2. 홈 구현(오너 확인 뒤), 상위 100곳의 빈칸 채우기.
3. 승인된 화면 구현(홈, 브랜드, 연결), 폰 메뉴 B, 글 화면 B. 목록 페이지 HTML이 1.3MB라 구현할 때 같이 줄인다.
4. 브랜드 아이콘 352개에는 사용 규칙 기록이 없다. 많이 설치하는 100곳을 확인함: 열둘이 허락을 먼저 요구한다(`docs/research/2026-12-28-platform/5-icon-permissions.md`) → 오너 답 대기. LINE 등 네 곳은 싣지 않고, Apple은 오너가 알고 싣기로 했다.

## 알아 둘 것

- **로그인 계정이 둘 사이를 오간다.** 보고 페이지는 계정마다 하나다: 위의 `0a5b5a54`(12/29 낮부터 지금 계정)와 `cbcb6cec-045c-4ee0-832f-d5f300a2885c`(12/28 밤~29 새벽의 계정, 새벽 판에서 멈춤). 올리기 전에 둘 다 열어 보고, 열리는 쪽을 고친다. 묻지 않아도 된다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 디스크: `du`는 복제본까지 세어 크게 나온다. 진짜 크기로 재고 지울 것은 오너가 고른다(12/29 13:36에 다시 잼: `.next` 아홉 곳 12.4GB, `node_modules` 11.5GB, 여유 57GB). 가장 큰 것은 `~/.cache/momo-scratch`(60GB, 쓰는 중).
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
