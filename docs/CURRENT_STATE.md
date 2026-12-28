# CURRENT STATE — 단일 복원 지점

세션을 시작할 때 `scripts/context_restore.sh`가 이 파일을 통째로 낸다. 5,500바이트를 넘으면 커밋이 막힌다(`scripts/check-session-docs.mjs`). 끝난 것은 `docs/archive/state/`로 글자 그대로 옮긴다. 방향은 `docs/ROADMAP.md`, 오너 몫은 `docs/AUTONOMY_LOOP.md` §1–2.

## 지금 (2026-12-28 저녁)

**오너 지시(18:28): 이번 라운드는 Opus로만 한다**(기획, 조사, 구현, 검수). 자동화, 최적화, 오류, CI의 병목을 리팩터링 수준으로 99% 이상 개선한다(트랙 P).

**오너 답 대기:** 보고 페이지 https://claude.ai/artifact/2HBFE7LTkysLfZ8H4uy5Th (새 판: `publish_files`에 slug `0a5b5a54-c1f2-461f-a724-58d7e2b760fc`와 지금 `base_version`. 자료 `~/.omd-workers/reports/2026-12-28-platform/report.json`, 만드는 법 `scripts/report/build.mjs`). 홈 시안 A/B/C, 밝기, 브랜드 페이지, 연결 화면, 약관 문장, 공식 목록 범위, #171 머지, 서버 요청 한도 600과 웹 앱 네 곳(그림 요청은 60으로 따로), 개인정보 처리방침 한 문장(`/find.md`, #172 전에 필요).

**도는 것(같은 세션의 Opus 에이전트, 최대 둘)**
| 일 | 가지 · 작업 폴더(`.claude/worktrees/`) | 상태 |
|---|---|---|
| 에이전트 연동 서버 | `feat/agent-server`(#172) → 그 위에 `feat/agent-tools-size`(#173) · 작업 폴더 `agent-doors` | 검수 두 번 끝(`review3-server.md`, `review4-server.md`): #172는 합쳐도 됨. **오너 머지 대기**, 처리방침 문장과 함께. #173은 승인한 규격을 바꾸므로 오너 승인이 머지다. `feat/agent-doors`의 `4fe7aa8d`(한도, Origin)와 `9f0acea2`(안내 페이지)는 답 뒤에 옮긴다 |
| CI · 빌드 · 자동화(트랙 P) | `chore/fast-pipeline`(#174) · `fast-pipeline` | 다 만들고 GitHub에서 잼: 문서만 고친 PR 214초 → 29초, 전부 도는 PR 111초(캐시 없을 때 158초), Vercel은 사이트와 상관없는 푸시를 건너뜀. 표는 `docs/pipeline/RESULTS.md`. **오너 머지 대기**: 검사 시점이 바뀐다(벤치마크는 관련 PR과 main에서만, 예약은 매주) |

**열린 PR:** #172 에이전트 서버 · #173 도구 목록 줄이기(#172 뒤) · #174 CI · #171 Next.js 16.5.3(검사 모두 통과, 머지는 오너) · #165 #166 #168 일본어 묶음(폰 메뉴 B 구현 뒤) · #129 충돌 · #102 · #170 봇(#171이 대신함).

## 오늘 정해진 것 (오너 17:45)

- 방향은 브랜드 먼저, 회사 로고와 참고 사이트(shadcn.io/design) 수준의 완성도. 첫 시안은 반려, 다시 그린 것이 답 대기.
- 에셋은 로고까지. 양산은 상위 100곳의 빈칸부터(낡은 잠금 글 `CORE_V2_CATALOG_WRITE_BLOCKED` 수정 포함). DESIGN.md 요약 추가. 폰 메뉴 B, 블로그 글 화면 B, 경량화 일정 전체.
- 「피클, 뮤즈, 닷츠, 그록봇에 제대로 물린다」가 핵심. 에이전트별 묶음과 단계: `docs/research/2026-12-28-platform/4-agent-packages.md`.
- 확인 셋은 끝남: 제품의 Codex 지원 유지, 검색어 문단 삭제, 보고 자료 iCloud 복사.

## 다음

1. #172 오너 머지 → #173 → 오너가 Muse, 피클, Grok Bot에서 한 번씩 시험 → 등록 제출.
2. #174 오너 머지 → main의 첫 실행이 캐시를 채운 뒤 PR 시간을 한 번 더 확인. 필수 검사 지정(「CLI」, 「Web and reference integrity」)은 오너 몫.
3. 승인된 화면 구현(홈, 브랜드, 연결), 폰 메뉴 B, 글 화면 B. 목록 페이지 HTML이 1.3MB라 구현할 때 같이 줄인다.
4. 로고가 없는 상위 곳 채우기: 기아, 테슬라, 구글, 신한은행, 레볼루트. LINE 등 네 곳은 허가가 필요해 싣지 않는다.

## 알아 둘 것

- **로그인 계정이 12/28 19:40쯤 바뀌었다.** 보고 페이지는 앞 계정의 것이라 지금 계정에서는 열리지도 고쳐지지도 않는다. 다른 곳에 새로 올리지 말고 오너에게 묻는다. 자료는 `report.json`에 그대로 있다.
- 지우는 일은 따로 여쭌다: `design-md/` 사본, 벤치마크, 배포되는 `AGENTS.md` 줄이기, 오너 결정이 적힌 문서.
- Vercel 연결 도구의 계정에는 이 프로젝트 권한이 없다(403). 운영 오류 기록은 오너만 본다.
- 디스크 여유 90GB(12/28 20:31). `next-upgrade`의 `.next`는 권한에서 막혀 남아 있다.
- 이전 기록: `docs/archive/state/CURRENT_STATE-2026-11-09-to-2026-12-28.md`.
