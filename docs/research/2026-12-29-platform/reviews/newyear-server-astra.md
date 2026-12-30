0
FAIL — 내일 유료 사진 변환을 그대로 열면 안 됩니다. 비용 상한과 사진 무보관 모두 보장되지 않습니다.

**P0 · 출시 차단**
- **사진 보관 가능.** `paint.server.ts:56–69`의 `zdr:true`에도 Google은 안전 필터에 걸린 프롬프트를 최대 90일 보관할 수 있습니다. OpenRouter도 검토·신고 예외가 있습니다. [ZDR 정책](https://openrouter.ai/docs/guides/features/zdr) · [데이터 정책](https://openrouter.ai/docs/guides/privacy/data-collection). 무보관이 절대 조건이면 얼굴은 브라우저에서만 처리해야 합니다.
- **제공자 미고정.** `plan.md:15`와 달리 `provider.only`가 없습니다. `allow_fallbacks:false`는 최초 제공자를 고정하지 않습니다. `only:["google-vertex/global"]`을 추가하고 계정에서 ZDR only를 강제하세요. 현재 경로가 막힐 수 있습니다. [Images API](https://openrouter.ai/docs/guides/overview/multimodal/image-generation)
- **일·총액 초과 가능.** `budget.server.ts:8–9,19–20,92–95`의 $0.12는 실측 기반 예약액입니다. 상한 $0.12에 모의 청구 $0.20을 넣자 두 장부 모두 $0.08 초과하는 정산값이 나왔습니다. 동시 요청만큼 초과가 누적됩니다.
- `styles.md:41`의 11회 측정은 최대 비용의 증명이 아닙니다. 보장된 호출당 최대액을 예약하고 전용 키 총액과 일일 guardrail을 함께 설정하세요. [OpenRouter 자체 예약도 추정액입니다.](https://openrouter.ai/docs/api_reference/limits)
- **봇 방어 누락.** `plan.md:17`, `route.ts:37–51`. IP와 UA만으로 기기를 구분하고 실패하면 횟수를 돌려줍니다. BotID 검증과 실패도 포함하는 요청 빈도 제한을 사진 처리 전에 추가하세요.

**P1 · 높음**
- **외부 사이트에서 비용 소진 가능.** `route.ts:37–44`에 Origin·Sec-Fetch-Site 검사가 없습니다. 타 출처 multipart 모의 요청도 200이었습니다. 정확한 자사 Origin만 허용하고 교차 출처 요청을 본문 파싱 전에 차단하세요.
- **Preview가 운영 예산 공유.** `budget.server.ts:67–71`. 같은 Redis라면 총액을 우회하지는 않지만 운영 몫을 소진합니다. 최소 수정은 Preview에서 유료 경로를 닫는 것입니다. 필요하면 별도 키·예산·접두사를 함께 분리하세요.
- **취소해도 결제 진행.** `route.ts:49–52`, `paint.server.ts:59`. 이미 취소한 모의 요청도 모델까지 갔습니다. 예약 전 취소 검사, `request.signal`과 타임아웃 결합, [Vercel 취소 설정](https://vercel.com/docs/functions/functions-api-reference)을 적용하세요.
- **과도한 환불 판정.** `paint.server.ts:76–83`은 숫자 오류 코드만 있으면 비용 미상도 전액 반환합니다. 숫자 502 모의 응답에서 재현했습니다. 확인된 미과금 오류만 반환하고 출처 불명 응답은 예약을 유지하세요.
- [Images 과금 문서](https://openrouter.ai/docs/guides/overview/multimodal/image-generation#billing-and-cancellation)상 실제 생성 실패·취소는 무료, 완료는 전액입니다. 브라우저 이탈과 생성 취소는 별개입니다. 75초 타임아웃 시 예약 유지 처리는 보수적으로 맞습니다.
- **정산 실패가 조용히 묻힙니다.** `budget.server.ts:38–44,91–95`. 프로세스 사망·정산 실패 시 한 시간 뒤 예약 표식만 사라지고 금액은 남습니다. 초과 청구분은 누락됩니다. 사진 없는 정산 실패 계측과 대사 절차를 추가하세요.
- **장부 유실 위험.** `budget.server.ts:16,39`. 사라진 카운터를 0으로 취급하며 총액 키가 사라진 뒤 음수 정산도 가능합니다. [Redis eviction](https://upstash.com/docs/redis/features/eviction)을 끄고 장부 유실 시 결제를 차단하세요.
- **사진 처리 자원·잔존 위험.** `paint.server.ts:19–29`. 형식 검사 전에 픽셀 제한 없이 헤더를 해석하며 5천만 픽셀은 메모리·임시파일 안전 기준이 아닙니다. 매직바이트 선검사, 디코딩 용량·동시성 제한, [libvips 임시파일 경로](https://www.libvips.org/API/current/how-it-opens-files.html) 검증이 필요합니다.
- **sharp 캐시 활성.** 합성 사진 5회 처리 후 연산 캐시가 30→70개로 증가했습니다. 원본 잔존까지 입증한 것은 아닙니다. 전용 처리 환경에서 [`sharp.cache(false)`](https://sharp.pixelplumbing.com/api-utility/)를 적용하세요.
- **애니메이션·출력 검증 부족.** `paint.server.ts:23–28,85–89`. 2프레임 WebP가 통과했고 모의 결과의 EXIF와 뒤에 붙인 문자열도 그대로 반환됐습니다. 다중 프레임을 거절하고 출력도 크기 제한 후 디코딩·재인코딩하세요.

**P2 · 중간**
- `route.ts:19–30`에서 08:59:59.990에 판정하고 09:00:00.010에 응답하자 Retry-After가 86,400초였습니다. 판정 시각을 함께 반환하거나 경계에서 재조회하세요. 기존 예약의 정산은 원래 날짜 키를 사용합니다.
- `paint.server.ts:79–83`, `route.ts:54–55`. 공급자 오류 원문은 노출되지 않지만 키 소진과 일시 장애가 모두 `busy`입니다. 명시적인 콘텐츠 차단만 `refused`로 하고 결제 중단·재시도 가능 여부를 구분하세요.
- `route.test.ts:8–35,156–189`는 Lua를 JS로 다시 구현해 실제 원자성·만료·재시도 오류를 못 잡습니다. 실제 Redis 통합시험이 필요합니다. `:118–120`도 배포 파일 포함 여부까지 증명하지 못합니다.

**확인된 정상 동작**
- `budget.server.ts:26–44`의 예약·정산 중복 방지는 타당합니다. 실제 Upstash SDK에 응답 유실을 모의하니 두 작업 모두 동일한 명령으로 재시도했습니다.
- `route.ts:41–51`은 두 동의를 외부 전송 전에 확인합니다. 입력 EXIF 제거와 방향 교정도 확인했습니다. SVG 등 비허용 형식은 모델에 전달되지 않습니다.
- `route.ts:10,53–59`, `paint.server.ts:58`에 사진 로그·직접 디스크 저장·공유 캐시 경로는 발견되지 않았습니다. `client-ip.ts:2–4`는 기존 구현 그대로이며 sharp도 버전 변경 없이 운영 의존성으로 이동했습니다.

**미확인** — 실제 키 한도·만료·ZDR 설정, Redis 운영 설정과 실제 Lua 실행, Vercel 로그·오류 수집·임시파일, 실물 기기 동의 화면입니다. 읽기 전용으로 합성 이미지와 모의 응답만 사용했으며 변경·커밋·삭제·유료 호출은 없습니다.