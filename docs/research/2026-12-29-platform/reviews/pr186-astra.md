FAIL

**높음 — 승인 조건 미충족**

1. **배포용 캡처 도구가 차단 사이트를 다시 방문합니다.** `skills/omd-reference-capture/scripts/capture-reference-evidence.mjs:162322–162325`와 `.claude/` 복사본은 존재하지 않는 상대 경로에서 목록을 읽고, ENOENT이면 빈 Map을 반환합니다.
2. **리다이렉트를 통한 재접속도 가능합니다.** `web/scripts/harvest-brand-icons.mjs:70,140–141,428–430`은 최초 주소만 검사합니다. 수집 대상인 `triple.guide`가 차단 목록의 `nol.yanolja.com`으로 이동한다고 코드에 이미 기록돼 있습니다.
3. **아이콘 재수집 시 기존 파일 28개가 사라질 수 있습니다.** `harvest-brand-icons.mjs:428–429,602–615,669`에서 차단된 항목은 `blocked`로 기록하고, 컴파일할 때 `chosen` 이외 파일을 삭제합니다. 현재 수집 대상·차단 목록·기존 아이콘의 교집합은 28개입니다.
4. **배포용 MCP에서 옛 ID가 깨집니다.** `packages/mcp/src/data.ts:183–184`, `tools/get-design-md.ts:14–19`, `server.ts:100–114`는 별칭 없이 직접 조회합니다. 재빌드하면 `get_design_md`와 `design://1111-jobbank`가 실패합니다.
5. **웹 MCP도 일부 누락됐습니다.** `web/src/lib/mcp/logo.ts:19–21`에서 실제 호출 결과 `Unknown id '1111-jobbank'`. `catalog.ts:353`의 비교 도구에 두 ID를 함께 주면 `['1111','1111']`이 반환됩니다.
6. **출처 안내 문구가 사실과 다릅니다.** `page.server.ts:512,561`은 모든 출처의 호스트를 모으고 날짜만 표시 값에 맞춥니다. 84개 중 66개에서 값의 claim에 연결되지 않은 호스트까지 표시됩니다.
   - `104/reference.json:22,63–84`는 기업 자료를 토큰 근거에서 제외하지만 페이지는 `corp.104.com.tw`에서도 값을 읽었다고 합니다.
   - `evaair/.verification.md:7–9,49`의 GitHub는 Roboto 라이선스 출처인데, 페이지는 `evaair.com, github.com에서 … 읽은 것입니다`라고 표시합니다.
   - `refusing-sites.json:2–3`의 근거도 12월 29일 단일 관측입니다. 현재형으로 상시 차단을 단정할 근거는 부족합니다.

**중간 — 병합 손실 및 검증 약화**

7. **1111 고유 정보가 일부 유실됐습니다.** 삭제 전 `1111-jobbank/DESIGN.md:164,212,217`의 필터 부모 행간 `22.4px`, 서비스 카드 부제 `#495057`, 공고 링크의 `0px` 모서리와 흰 바탕 위 투명 배경이 병합본 `1111/DESIGN.md:315–324`에 없습니다.
8. **공식 문서의 원래 날짜가 JSON에서 빠졌습니다.** 삭제 전 `reference.json:65–75`의 약관·제품 안내 출처는 11월 3일입니다. 병합본 `reference.json:59–75`에는 11월 12일 기록만 있고, 원래 날짜는 `.verification.md:164`에만 남았습니다.
9. **검색어가 유실됐습니다.** 삭제 전 `search-descriptors.generated.json:191–252`의 다국어 표현을 이전하지 않았습니다. 웹 MCP에서 대만 대상으로 `履歷媒合` 검색 결과가 `[]`입니다.
10. **리다이렉트 회귀 테스트가 약해졌습니다.** `merged-reference-redirects.test.ts:37–47,63–65`는 기존 고정 기대값을 구현 테이블에서 생성합니다. 양쪽 테이블에서 1111 매핑을 함께 삭제해도 해당 검사가 통과합니다.
11. **내부 brief 주소가 누락됐습니다.** `web/src/app/b/[lang]/[id]/route.ts:16–23`은 정적 ID만 허용합니다. `/b/ko/1111-jobbank`, `/b/en/1111-jobbank`는 404가 됩니다.

**정상 확인**

- `git diff` 최종 58파일. 104 원본·미러, `catalog-integrity.test.ts`, `reference-quality.mjs`, `build-registry.mjs` 모두 main 대비 차이 0입니다. `6d0b55345`의 게이트 완화는 `2576bbc96`에서 복구됐습니다.
- 추가한 배경색 2개와 패딩 4개는 삭제 전 `DESIGN.md:16–18,41–45`와 일치하며 병합본 `reference.json:661–696`에 11월 3일 출처가 있습니다. 테두리도 기존 `.verification.md:129`에서 확인됩니다.
- 웹 공용 도구는 89개 도메인 전부 차단했습니다. 페이지·brief는 84개만 안내하며 지역 차단인 Folio·Gousto는 제외합니다. 860개 언어·용도 조합 검사에서 불일치 0건입니다.
- URL 리다이렉트 규칙 7개 정상, 웹 API는 200 및 `1111`과 동일 응답입니다. sitemap·hreflang·국가 목록·README에서 깨지는 잔존 ID는 없고 정본과 `design-md/` 모두 620개입니다.

**승인 범위 밖 변경**

- `AGENTS.md:117` 에이전트 9개 노출 정책 문구 변경.
- `design-md/{nike,starbucks}/.verification.md:5` 미러 동기화.
- 기존 `tokyo`의 MCP·API 별칭 처리 확대 및 brief 샘플 12건 교체.
- 104 삭제와 대만 랜딩 변경은 중간 커밋에 있었으나 최종 diff에서는 철회됐습니다.

읽기 전용으로 검토했으며 파일 변경·커밋은 없습니다.