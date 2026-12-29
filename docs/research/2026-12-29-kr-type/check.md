# 15행 무작위 표본 대조 검증 (`check.md`)

> **다시 셈 (2026-12-29 저녁).** 열여덟 곳의 자료를 새로 읽은 뒤 다시 셌다. 표본(144곳), 16px(79곳), 행간 1.5(62곳)는 그대로다. 당근은 SEED의 `articleBody`, 네이버는 검색 결과의 `search-body`를 본문으로 고르고, 29CM는 본문 역할이 없어 빠졌다. 바뀐 숫자는 `tables.md`가 정본이고, 아래 대조 기록에는 처음 셌을 때의 숫자(자간 23곳, 소개 페이지 43곳)가 남아 있다.

- **추출 방식**: `scripts/blog/kr-type.mjs`의 고정 시드(`seed = 20261229`, Mulberry32 + Fisher-Yates)로 KR 검증 187행 중 15행 추출.
- **대조 방법**: 각 레퍼런스의 `web/references/<id>/DESIGN.md`와 `reference.json`(`verification_v2.checked`, `surfaces[].kind`)을 직접 열어 `rows.csv` 수치와 줄 단위로 대조.

## 1. 표본 15행 원문 근거

1. **`buzzvil` (버즈빌, `marketing`, `corporate`)**
   - `DESIGN.md`: 본문 `typography.body` — 크기 `18px` (L86), 굵기 `400` (L87), 행간 `1.64` (L88), 자간 `'-0.18px'` → `-0.01em` (L89). 제목 `typography.display-about` `76px` (L26, 배율 4.222x). 최소 `typography.caption` `12px` (L110). 서체 `fonts.roles.sans: Pretendard` (L232).
   - `reference.json`: `checked: 2026-09-30`, 본문 표면 `surface-2` (`corporate`, `buzzvil.com/company/about_us`). 일치.

2. **`cjonstyle` (CJ온스타일, `ecommerce`, `marketing`)**
   - `DESIGN.md`: 본문 `typography.body` — 크기 `16px` (L45), 굵기 `400` (L46), 행간 `1.5` (L47), 자간 `'-0.25px'` → `-0.0156em` (L48). 제목 `typography.module-title` `26px` (L21, 배율 1.625x). 최소 `typography.fine` `11px` (L67). 서체 `fonts.roles.ui: Pretendard` (L227).
   - `reference.json`: `checked: 2026-09-30`, 본문 표면 `home` (`marketing`, `display.cjonstyle.com/p/homeTab/main`). 수치 일치. (표면 태그 의심점은 §2 참조.)

3. **`coinone` (Coinone, `fintech`) — 본문 제외**
   - `DESIGN.md`: `typography`에 `home-control` `13px` (L14–15), `trading-tab` `13px` (L19–20)만 존재하고 본문 역할 없음. 최소 `typography.home-control` `13px` (L15).
   - `reference.json`: `checked: 2026-10-16`. 미상 제외 처리 일치.

4. **`dealicious` (신상마켓 (딜리셔스), `ecommerce`, `corporate`)**
   - `DESIGN.md`: 본문 `typography.body` — 크기 `16px` (L69), 굵기 `400` (L70), 행간 `1.5` (L71), 자간 미기재. 제목 `typography.display-hero` `60px` (L18, 배율 3.75x). 최소 `typography.fine` `14px` (L79). 서체 `fonts.roles.sans: Roboto` (L172).
   - `reference.json`: `checked: 2026-09-30`, 본문 표면 `home` (`corporate`, `dealicious.kr/`). 수치 일치. (라틴 서체·`Document default` 주의점은 §2 참조.)

5. **`drnow` (Dr.Now (닥터나우), `healthcare`, `product`)**
   - `DESIGN.md`: 본문 `typography.body-15` — 크기 `15px` (L61), 굵기 `400` (L62), 행간 `22px` → `1.4667` (L63), 자간 미기재. 제목 `typography.h-32` `32px` (L26, 배율 2.133x). 최소 `typography.caption` `12px` (L66). 서체 `fonts.roles.sans: Pretendard` (L111).
   - `reference.json`: `checked: 2026-11-03`, 본문 표면 `home` (`product-surface`). 수치 일치. (`body-15`는 선언된 CSS 유틸리티이며 `body-16`은 증상 링크 외곽선 측정값 — §2 참조.)

6. **`jobplanet` (잡플래닛, `consumer-tech`, `product`)**
   - `DESIGN.md`: 본문 `typography.body` — 크기 `13px` (L25), 굵기 `400` (L26), 행간 `1.5` (L27), 자간 미기재. 제목 `typography.heading` `22px` (L70, 배율 1.692x). 최소 `typography.body` `13px` (L25). 서체 `fonts.roles.body: Pretendard Variable` (L152).
   - `reference.json`: `checked: 2026-11-14`, 본문 표면 `home` (`product-surface`). **주의**: L28 `use`가 `"Retained published name ... Not the dominant paragraph size."`라고 명시하며, 실제 주 문단 크기는 `typography.body-lg` `16px` (L49–53)임. (규칙 기반 추출과 실제 의미의 불일치 — §2 참조.)

7. **`kakaogames` (카카오게임즈, `consumer-tech`) — 본문 제외**
   - `DESIGN.md`: `typography`에 `hero` `50px` (L8–9), `section-title` `34px` (L14–15), `footer` `14px` (L19–20)만 존재하고 본문 역할 없음. 최소 `typography.footer` `14px` (L20).
   - `reference.json`: `checked: 2026-07-13`. 미상 제외 처리 일치.

8. **`kyobobook` (교보문고, `ecommerce`, `product`)**
   - `DESIGN.md`: 본문 `typography.body` — 크기 `16px` (L53), 굵기 `400` (L54), 행간 `1.5` (L55), 자간 `'-0.16px'` → `-0.01em` (L56). 제목 `typography.title` `24px` (L29, 동일 표면 `home`, 배율 1.5x). 최소 `typography.fine` `10px` (L89). 서체 `fonts.roles.commerce: Pretendard` (L249; `home` 포털에는 `portal: Roboto, NotoSansKR` L250도 병기).
   - `reference.json`: `checked: 2026-10-16`, 본문 표면 `home` (`product`). 수치 일치. (서체 선택 경계는 §2 참조.)

9. **`laundrygo` (런드리고, `consumer-tech`, `marketing`)**
   - `DESIGN.md`: 본문 `typography.body` — 크기 `16px` (L75), 굵기 `400` (L76), 행간 `1.4` (L77), 자간 미기재. 제목 `typography.display-hero` `62px` (L20, 배율 3.875x). 최소 `typography.legal` `14px` (L85). 서체 `fonts.roles.body: Pretendard` (L183).
   - `reference.json`: `checked: 2026-10-16`, 본문 표면 `home` (`marketing`). 수치 일치.

10. **`lemonbase` (레몬베이스, `saas`, `marketing`)**
    - `DESIGN.md`: 본문 `typography.body` — 크기 `14px` (L29), 굵기 `400` (L30), 행간 `1.57` (L31), 자간 미기재. 제목 `typography.hero` `56px` (L13, 배율 4x). 최소 `typography.body` `14px` (L29). 서체 `fonts.roles.body: Pretendard Regular` (L164).
    - `reference.json`: `checked: 2026-09-30`, 본문 표면 `home` (`marketing`). 수치 일치.

11. **`oliveyoung` (Olive Young (올리브영), `ecommerce`, `product`)**
    - `DESIGN.md`: 본문 `typography.storefront-body` — 크기 `14px` (L13), 굵기 `400` (L14), 행간 `20` (단위 없는 px) → `1.4286` (L15), 자간 `'-0.56px'` → `-0.04em` (L16). 제목 `corporate-display` `25.2px` (L19)는 `corporate-home` 표면이라 다른 표면 구분으로 제외 (`heading_different_surface_class`). 최소 `typography.storefront-body` `14px` (L13). 서체 `fonts.roles.storefront: Montserrat` (L118).
    - `reference.json`: `checked: 2026-07-13`, 본문 표면 `storefront-home` (`storefront`). 수치 일치. (`Montserrat`는 라틴 전용 서체 — §2 참조.)

12. **`pinkfong` (더핑크퐁컴퍼니, `consumer-tech`, `marketing`)**
    - `DESIGN.md`: 본문 `typography.corporate-body` — 크기 `16px` (L10), 굵기 `400` (L11), 행간 `1.5715` (L12), 자간 미기재. 제목 `typography.corporate-heading` `38px` (L15, 배율 2.375x). 최소 `typography.corporate-body` `16px` (L10). 서체 `fonts.roles.corporate-ui: Spoqa Han Sans Neo` (L157).
    - `reference.json`: `checked: 2026-10-16`, 본문 표면 `corporate-home` (`marketing`, `thepinkfongcompany.com/`). 수치 일치.

13. **`postype` (포스타입, `consumer-tech`, `product`)**
    - `DESIGN.md`: 본문 `typography.body` — 크기 `16px` (L45), 굵기 `400` (L46), 행간 `1.5` (L47), 자간 미기재. 제목 `typography.heading` `32px` (L24, 배율 2x). 최소 `typography.chip` `11px` (L80). 서체 `fonts.roles.sans: Postype Sans-serif KR` (L279).
    - `reference.json`: `checked: 2026-09-30`, 본문 표면 `home` (`product`). 수치 일치.

14. **`soop` (숲, `consumer-tech`, `product`)**
    - `DESIGN.md`: 본문 `typography.body` — 크기 `14px` (L11), 굵기 `400` (L12), 행간 `16.8px` → `1.2` (L13), 자간 미기재. 제목 `typography.list-title` `15px` (L16, 배율 1.071x). 최소 `typography.body` `14px` (L11). 서체 `fonts.roles.ui: Pretendard` (L174).
    - `reference.json`: `checked: 2026-07-14`, 본문 표면 `home` (`public-product-home`). 수치 일치.

15. **`wrtn` (뤼튼, `ai`, `product`)**
    - `DESIGN.md`: 본문 `typography.body` — 크기 `16px` (L19), 굵기 `400` (L20), 행간 미기재(L21 `use`: `wrtn.ai body text (line height computes normal)`), 자간 미기재. 제목 `typography.page-title` `20px` (L33, 동일 표면 구분 `product`, 배율 1.25x). 최소 `typography.caption` `12px` (L48). 서체 `fonts.roles.sans: Pretendard` (L219). (기업 사이트 `wrtn.io`는 별도 `corp-body` `16px / 1.6` L52–55 존재.)
    - `reference.json`: `checked: 2026-10-16`, 본문 표면 `home` (`product-web`). 수치 일치.

## 2. 의심되는 지점과 한계

1. **문서 기본값(`<body>` computed style)과 실제 문단(`<p>`) 혼재**: `dealicious`, `kyobobook`, `laundrygo`, `postype` 등 다수 레퍼런스의 `typography.body`가 `Document default`에서 채집됐다. 전체 117개 행간 중 `1.30` 미만인 14개 중 8개가 `1.0` 또는 `1.15`(`normalize.css`·CSS reset의 `html/body` 기본값)로, 실제 장문 문단의 행간보다 낮게 잡혔을 가능성이 크다.
2. **기존 토큰명 유지로 인한 역할명-의미 어긋남**: `jobplanet`은 `typography.body`가 `13px`이지만 `use` 설명에 `"Not the dominant paragraph size"`라 적혀 있고 실제 주 문단은 `body-lg` (`16px`)다. 역할명 우선순위만으로는 이런 예외를 자동 판별하지 못한다.
3. **자간 표본의 편향 (n=23 / 144, 16.0%)**: 대부분의 서비스가 브라우저 기본 `letter-spacing: normal`을 써서 토큰으로 기록되지 않았다. 따라서 자간 중앙값 `-0.016em`은 "한국 서비스 전체의 자간"이 아니라 **자간을 명시적으로 지정한 23개 서비스의 조건부 분포**다.
4. **표면 구분(`surfaces[].kind`) 태그의 경계 모호성**: `cjonstyle`은 이커머스 홈 탭(`display.cjonstyle.com/p/homeTab/main`)이 `marketing`으로, `pinkfong`은 기업 사이트(`thepinkfongcompany.com`)가 `marketing`으로 분류돼 있다. 제품/마케팅/기업 구분은 `reference.json` 작성 시점의 분류에 의존한다.
5. **라틴 전용 서체 및 다중 표면 서체 매핑**: `dealicious`(`Roboto`), `oliveyoung`(`Montserrat`)은 파일에 선언된 서체가 라틴 전용이어서 한글 글리프는 시스템 폴백으로 렌더된다. `kyobobook`은 `commerce: Pretendard`와 `portal: Roboto, NotoSansKR`이 병존해 `home` 기준 서체가 단일하지 않다.
6. **선언 CSS 토큰 vs 실측 문단 혼재 및 스케일 왜곡**: `drnow`의 `body-15`는 실측 문단이 아니라 선언된 CSS 유틸리티(`typography-ui-15r`)다. 전체 집합에서는 `42dot`(`10.8px`)처럼 뷰포트/루트 축소 스케일이 그대로 실측된 이상치와 `modetour`(`22px`)처럼 큰 문단 실측치가 소수 포함돼 있다.
7. **최소 텍스트 크기의 관찰 범위 한계**: 187개 중 16개(8.6%)는 최소 크기가 `16px` 이상으로 집계되는데, 실제로 16px 미만 텍스트가 없는 것이 아니라 해당 레퍼런스가 작은 캡션·푸터 토큰을 채집하지 않았기 때문이다.
