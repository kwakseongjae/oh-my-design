# oh-my-design 공개 등록 판단 · 2026-12-29

**ChatGPT는 보완 후 신청 가능하다. Muse도 읽기 전용으로 신청할 근거가 있다.** 지금은 두 곳 모두 제출을 보류한다. 가장 큰 위험은 타사 자료의 이용 권한이다. Muse에는 “토스 버튼의 색·높이·근거와 확인되지 않은 값을 한 번에 받는다”를 시연하자. 브라우저로 여러 문서를 대조하는 수고를 줄이고 조회만으로 일을 끝낸다. [OpenAI 심사][R] · [Muse §1·6][M]

[ChatGPT 패키지][B]에는 조회 도구와 스킬을 함께 넣었다. [Dots][D]는 연결 권한을 공유한다. [Muse 안내][M]와 [Meta 도움말][H]에서 같은 SKILL.md를 설치하는 방법은 확인하지 못했다. Muse에는 조회 서버를 등록하고 그림 지침은 직접 요청하는 방식부터 시험한다. 세 환경 모두 그림은 호스트 기능이 있을 때만 만들고, 없으면 프롬프트를 준다. 실제 그림 생성은 미시험이다.

## 공개 서버 점검

[운영 서버](https://oh-my-design.kr/api/mcp)에 로그인 없이 총 7회 요청했다. initialize, tools/list, search_references 1회, get_design_brief 3회, get_logo 1회다. 판정은 관찰한 범위에 한한다.

| 항목 | 판정과 근거 | 기준 |
|---|---|---|
| 연결·도구 수 | **통과** HTTPS, Streamable HTTP, 2025-06-18 협상 성공. 서버 2.3.0, 13개로 Muse 상한 200개 이내. | [심사][R] · [Muse §5.4][M] |
| 도구 표시 | **통과** 13개 모두 readOnlyHint=true, destructiveHint=false, openWorldHint=false, idempotentHint=true. 정해진 목록 안에서 조회한다. Muse 문서에는 모두 Read로 적는다. | [§6.3][G] · [Muse §3·5.6][M] |
| 이름·설명 | **이름 통과**, 고유한 동사형 13개. **설명 보완 필요(실패)**. 모두 설명과 입출력 형식은 있지만 get_logo는 허가·파일이 없을 때의 한계, get_screen_context는 image 옵션의 별도 한도를 설명하지 않는다. | [§6.1][G] · [Muse §5.4][M] |
| 오류 | **통과** 없는 ID는 unknown_reference와 재검색 안내, ID 누락은 invalid_tool_input과 입력 형식 안내. 둘 다 isError=true. 성공 3건·오류 2건 모두 출력 형식 일치. 과부하·장애 응답은 **미확인**. | [§1.2][G] · [Muse §6.3][M] |
| 개인정보·약관 | **공개 문서 통과**. [개인정보](https://oh-my-design.kr/privacy)에 목적·처리업체·검색어 미저장·제한용 식별값 60초·삭제 요청, [약관](https://oh-my-design.kr/terms)에 MCP와 권리 조건이 있다. 실제 보관·삭제 이행은 **미확인**. | [§4][G] · [제출][S] · [Muse §4·5][M] |
| 지원 | **실패**. 약관에 연락 링크는 있지만 초안의 [지원 페이지](https://oh-my-design.kr/support)는 404다. 실제 수신과 보안 담당자는 **미확인**. | [§2.2][G] · [제출][S] · [Muse §5.2][M] |
| 아이콘 | **통과**. [자체 PNG](https://oh-my-design.kr/icons/app-icon-512.png) 512×512, 19,402바이트를 동봉했다. OpenAI는 정사각 래스터 48~4096px, 최대 5MiB다. Muse 수치 기준은 **미확인**. | [제출][S] · [검사 오류][E] · [Muse §5.2][M] |
| 타사 이름·로고 | **자체 등록명 통과**, **타사 사용 권한 미확인**. 비제휴 문구가 있다. 토스 로고 2종은 공개 허가를 찾지 못했다는 응답과 함께 파일 링크가 나온다. 출처 표기만으로 허가를 입증할 수 없다. | [§1·3.5][G] · [Muse §4·5][M] |
| 심사 자료 | **실패**. 정상 5건과 거절·확인 3건, 변경 내역은 초안에 있다. 실제 환경에서 전건 재현한 기록과 심사용 영상 링크가 없다. | [제출][S] · [심사][R] · [Muse §5·6][M] |

## 작은 수정부터 진행할 순서

1. **사이트**에 /support를 열고 문의·보안 신고·자료 삭제 경로를 연결한다. 도구 설명 두 곳을 고치고, 13개별 입력·출력·권한·부작용·오류·재시도 방법을 문서화한다. 저장소 설정은 주소당 60초에 600회, 그중 화면 이미지 60회다. 운영 일일 한도는 별도 확인한다. [제출][S] · [Muse §5.2–5.6][M]
2. **서버**에서 권리 근거가 없는 로고·화면 파일과 링크를 검색·상세 양쪽에서 보류한다. 회사명은 출처 식별에만 쓰고 등록명·아이콘·홍보물에는 자체 자산을 쓴다. 수집 허가와 재배포 조건을 자료별로 대조한다. 첫 심사는 권리가 확인된 측정값 중심으로 좁히길 권한다. 스킬에서만 로고를 막아도 직접 호출은 남는다. [§1·3.5][G] · [Muse §4.3][M]
3. **시험**은 토스 검색 → 버튼 배경 #3182f6·높이 56px 확인 → 독립 시안 제작 순으로 녹화한다. 누락·거절·권리 제한도 재현한다. Muse는 모든 제출 도구와 실패 복구를 점검한다. [제출][S] · [Muse §5.5·6][M]

## 소유자가 결정하고 처리할 일

- **공통**으로 게시 명의·자료 이용 권한·공개 국가·지원 및 보안 연락처·유지보수 담당자를 확정하고 약관을 검토한다. 초안의 개발자명은 프로젝트명이며 인증 여부는 미확인이다. [심사][R] · [Muse §5][M]
- **OpenAI**에서 개인 또는 사업체를 인증하고 직접 제출하거나 Apps Management Write 권한을 위임한다. [빌드 안내][B]의 Codex 호환 형식을 썼다. [범용 스키마](https://agent-plugins.org/schemas/1.0.0/mcp.schema.json)가 [제출 안내][S]의 인증 확장 필드를 거부하기 때문이다. plugin/ 안의 숨김 파일까지 ZIP 루트에 담는다. 포털이 지정한 호스트의 `/.well-known/openai-apps-challenge`에 발급 문자열만 게시하고 인증 없음·Scan Tools·영상·정책 동의를 확인한다. 심사 승인 뒤 Publish를 누른다. [제출 절차][S] · [권한][R]
- **Muse**에서 사업체와 제출 권한 증빙, 데이터 처리 답변, 담당자와 약관 동의를 준비한다. 공개 지침은 상시 시험 계정을 요구한다. 무로그인 서버에 익명 시험이 인정되는지 먼저 확인한다. [제출 화면](https://platform.muse.ai/submission)·[약관](https://platform.muse.ai/terms)·[정책](https://platform.muse.ai/policies)은 로그인 요구로 본문을 읽지 못했다. 승인되면 에이전트와 설정에서 검색된다. [플랫폼](https://platform.muse.ai/) · [Muse §5–7][M]

[S]: https://developers.openai.com/plugins/deploy/submission.md
[R]: https://developers.openai.com/plugins/deploy/app-review.md
[G]: https://developers.openai.com/plugins/plugin-guidelines.md
[B]: https://developers.openai.com/plugins/build/plugins
[E]: https://developers.openai.com/plugins/deploy/submission-errors
[M]: https://platform.muse.ai/docs
[H]: https://www.meta.com/help/superintelligence/1687253048996149/
[D]: https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs
