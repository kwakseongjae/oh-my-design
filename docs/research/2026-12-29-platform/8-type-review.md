판정은 수정 후 재검토입니다. 토스페이스와 Apple 글꼴의 허용 조건이 빠졌고, 당근은 기기별 예시를 지정 서체로 적었습니다.  
공개 글꼴 7종은 외부인도 설치할 수 있습니다. 29CM Editorial의 기본 허용 범위는 비영리이며 상업 이용에는 사전 서면 허락이 필요합니다.

## 발견 사항 15건

아래 파일명은 web/references/ 아래 경로입니다. 조사 기록은 docs/research/2026-12-29-platform/type-100/ 아래에 있습니다. 같은 원인에서 나온 반복 오류는 한 건으로 셌습니다.

1. **토스페이스 재배포 조건이 빠졌습니다.** toss/DESIGN.md 341, 523, 694행. 사용과 전달이 자유롭다는 설명만 따르면 원본을 그대로 보내도 조건을 어길 수 있습니다. 원본을 묶어 배포하거나 다시 배포할 때 저작권 안내와 약관 전문을 포함해야 합니다. 판매 금지는 서체 자체에 적용됩니다. 약관은 허용되지 않은 수정본을 금지하므로 수정 전면 금지로 단정하거나 반대로 임의 수정을 허용한다고 읽으면 안 됩니다. [토스 약관 이용허락 1~3](https://raw.githubusercontent.com/toss/tossface/main/LICENSE) · 2026-12-29
2. **Apple 서체 다운로드 사용 자격과 대상 OS가 빠졌습니다.** apple/DESIGN.md 297, 314, 372, 383, 540행. 페이지에 실린 San Francisco 약관은 등록 Apple 개발자 또는 별도 서면 허가를 요구합니다. 일반판은 iOS·OS X·tvOS용 화면 시안, Compact는 watchOS용으로 구분합니다. Apple 기기용 시안이면 누구나 된다는 요약은 범위가 넓습니다. 같은 조항이 SF Mono에도 적용되는지는 이 페이지로 확인되지 않습니다. [Apple 다운로드 약관](https://developer.apple.com/fonts/) · 2026-12-29
3. **당근 Android 글꼴을 고정했습니다.** karrot/DESIGN.md 362, 394–403, 425, 578행과 records/karrot.json 49, 55행. SEED는 시스템 기본 글꼴을 쓰라고 하며 Noto Sans KR은 제조사와 설정에 따른 예시입니다. android 역할과 공식 사용 표시에서 특정 이름을 빼고 설명에만 예시로 남겨야 합니다. [SEED 글꼴](https://seed-design.io/foundations/typography) · 2026-12-29
4. **배민의 제목 대체 글꼴이 너무 가늘게 나옵니다.** baemin/DESIGN.md 59–72, 423–425, 451행. WORK의 유일한 Black 파일을 웹에서 400으로 부르는 것은 맞습니다. 같은 목록의 대체 글꼴 Rubik과 Gothic A1에도 400이 적용되지만 비교는 둘 다 900으로 했습니다. 대체할 때 굵기도 바꿔야 합니다. Gothic A1은 평균 폭도 2.2% 넓습니다. measurements/baemin.work.json 94–98행과 [배민 웹](https://www.baemin.com/)·[산돌](https://www.sandoll.co.kr/WORKLOVEPLAY) · 2026-12-29
5. **카카오 로그인 글자색에서 투명도가 사라집니다.** kakao/DESIGN.md 6, 136, 372행. login-label만 읽으면 불투명 검정입니다. 공식 규격은 심볼만 불투명하고 글자는 검정 85%입니다. 구성 요소와 본문은 맞습니다. [카카오 로그인 규격](https://developers.kakao.com/docs/latest/ko/kakaologin/design-guide) · 2026-12-29
6. **29CM의 굵은 제목에도 가는 글꼴용 대안이 들어갑니다.** 29cm/DESIGN.md 16–21, 111–116, 272–280, 398–399행. 700 제목에 Reddit Sans와 Asta Sans만 있어 설명에서 권한 한글 대체 글꼴 Hahmlet으로 바뀌지 않습니다. measurements/29cm.editorial-sans.json은 400·500, 29cm.editorial-serif.json 10–12, 96행은 원본 800과 대체 700을 비교했습니다. 300~600 및 700~800 전체를 측정한 것처럼 적용할 수 없습니다. [공식 굵기별 모양](https://www.29cm.co.kr/content/29-editorial/about) · 2026-12-29
7. **29CM의 네 화면 관찰을 전체 사이트와 과거 시점으로 넓혔습니다.** 29cm/DESIGN.md 267, 293, 338, 355행. records/29cm.json 4–14행의 쇼핑 화면은 홈·BEST·매거진·상품 한 건입니다. 공식 소개로는 전 페이지 전환일이나 검정이 10월까지 유지됐다는 사실을 알 수 없습니다. LEDGER.md 45행의 날짜 출처는 외부 기사입니다. 7월과 12월 관찰을 각각 적고 파트너 도구의 Pretendard도 별도 근거가 필요합니다. [서체 소개](https://www.29cm.co.kr/content/29-editorial/about)·[홈](https://www.29cm.co.kr/) · 2026-12-29
8. **29CM의 옛 본문값이 현재 공통값으로 남았습니다.** 29cm/DESIGN.md 28–32, 373–385행. 16px/400은 7월 기록이고 12월에 재확인하지 못했다고 직접 적었습니다. 현재 공통 본문이라는 용도는 빼고 과거 관찰로 남겨야 합니다. 같은 16px인 분류 메뉴는 600입니다. [홈](https://www.29cm.co.kr/)·[BEST](https://www.29cm.co.kr/best-products?period=HOURLY&ranking=POPULARITY&gender=F&age=30) 모두 403으로 현재값 확인 불가 · 2026-12-29
9. **당근 버튼 두 종류의 눌림색을 섞었습니다.** karrot/DESIGN.md 185–186, 330, 445, 794–797행. 어두워지는 #e14d00은 SEED의 밝은 모드입니다. 파일에 기록한 영문 웹 버튼은 #ff6600 위에 흰색 12%를 덮고 #e14d00은 포커스 테두리에 씁니다. 요약에서 대상을 분리해야 합니다. [SEED](https://seed-design.io/llms/foundations/color/color-role.txt)·[영문 웹](https://www.karrotmarket.com/) · 2026-12-29
10. **Pinkoi의 영문·숫자 설정이 본문과 다릅니다.** pinkoi/DESIGN.md 19–95, 310, 319, 356, 460행. 수치 표시까지 PingFang TC와 대체 글꼴 Noto Sans TC만 앞에 둡니다. 파일에 적힌 대만 CSS는 Helvetica Neue 등 라틴 글꼴이 먼저이며 마지막 예시도 라틴 대체용 Geist를 따로 씁니다. 원래 순서와 대체용 설정을 나눠야 합니다. [대만 홈](https://www.pinkoi.com/) 400으로 파일 내부 대조만 가능 · 2026-12-29
11. **기기용 글자 크기에 웹 단위를 붙였습니다.** apple/DESIGN.md 82–87, 470, 479행과 line/DESIGN.md 47–51, 473–484행. iOS 기본 Body는 17pt, 행 높이 22pt이고 LINE Body 1은 16pt입니다. 숫자는 맞지만 앞부분은 px입니다. 원 단위를 유지하거나 웹용으로 옮긴 수치라고 명시해야 합니다. [Apple HIG](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/typography.json)·[LINE](https://designsystem.line.me/LDSM/foundation/typography-ex-en/) · 2026-12-29
12. **LINE의 라틴 대체 글꼴 순위가 기록과 다릅니다.** line/DESIGN.md 530행. Be Vietnam Pro가 약 5% 좁은 것은 맞습니다. measurements/line.seed-jp.json 90–102행의 오차는 0.0512이고 Google Fonts 후보 Comfortaa는 0.0246입니다. 가장 가깝다는 말은 빼고 둥근 모양을 고른 이유만 남기는 편이 정확합니다. 측정 대상도 JP판입니다. [LINE Seed](https://seed.line.me/index_en.html) · 2026-12-29
13. **당근의 한글 비교 이유를 라틴에도 복사했습니다.** karrot/DESIGN.md 636행과 LEDGER.md 228, 230행. 초성이 커지는 특징은 라틴에 적용되지 않습니다. measurements/karrot.karrot-sans.json의 400 기준 Noto Sans KR 대체 시 한글 폭은 1.6% 넓고 라틴은 3.2% 좁습니다. 줄바꿈에 미치는 방향도 다릅니다. [당근 회사 페이지](https://about.daangn.com/) · 2026-12-29
14. **투명한 배경을 검정으로 계산해 대비 미달이라고 적었습니다.** 29cm/DESIGN.md 626행, karrot/DESIGN.md 993–995행, kakao/DESIGN.md 631–633행, naver/DESIGN.md 786–789, 791–794행, baemin/DESIGN.md 640–641행, apple/DESIGN.md 684행, line/DESIGN.md 763행. 예를 들어 #1f1f1f와 투명색의 대비를 1.27로 고정할 수 없습니다. 흰 바탕이라면 약 16.48입니다. 반투명색도 뒤에 보이는 색과 합쳐야 합니다. 실제 바탕을 모르면 비율과 실패 판정을 생략해야 합니다. [W3C 대비 설명](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)·[29CM 홈](https://www.29cm.co.kr/) · 2026-12-29
15. **공개 배포를 확인하지 못한 글꼴을 설치 불가로 단정합니다.** karrot/DESIGN.md 635행, baemin/DESIGN.md 446, 450행. [당근](https://about.daangn.com/)과 [배민](https://www.baemin.com/)의 웹 사용, [산돌](https://www.sandoll.co.kr/WORKLOVEPLAY)의 제작 설명으로는 외부인의 허가 여부를 판단할 수 없습니다. 배포 경로와 권한이 미확인이라는 설명까지만 근거가 있습니다. · 2026-12-29

## 설치와 배포

- **외부인 설치 가능** — [카카오 큰글씨·작은글씨](https://www.kakaocorp.com/page/detail/11571)는 [회사 발표](https://www.kakaocorp.com/page/detail/11594)에서도 개인·상업용 OFL 배포를 확인했습니다. 페이지 본문만으로 세부 버전 1.1까지 확인되지는 않습니다. [LINE Seed](https://seed.line.me/index_en.html)는 OFL 1.1이며 상업용 출처 표시는 권장입니다. [Spoqa Han Sans Neo](https://github.com/spoqa/spoqa-han-sans)와 [Pretendard](https://raw.githubusercontent.com/orioncactus/pretendard/main/LICENSE)도 OFL 1.1입니다. 설치와 상업 작업은 가능하고 글꼴만 따로 판매할 수 없습니다. 재배포에는 저작권과 약관을 보존해야 합니다.
- **나눔스퀘어 네오와 나눔휴먼** — [공식 목록](https://hangeul.naver.com/fonts/search?f=nanum)에 둘 다 다운로드 항목이 있고 [네이버 약관](https://help.naver.com/service/30016/contents/18088?osType=PC&lang=ko)은 개인·기업의 설치와 상업 사용을 허용합니다. 파일 자체의 유료 판매는 제외합니다. 두 이름에 서로 다른 권리가 적용된다는 근거는 찾지 못했습니다. 네오의 버전 표기와 휴먼의 포괄적 약관 표기는 구분해서 읽어야 합니다.
- **29CM Editorial** — [상세 약관](https://www.29cm.co.kr/content/29-editorial/about)은 원본을 바꾸지 않고 무료로 안내문과 함께 전달하는 경우와 비영리 문서 삽입을 허용합니다. 상단의 짧은 재배포 금지 안내보다 구체적입니다. 회사도 비영리 범위에서 쓸 수 있고 개인도 수익이 있는 광고·콘텐츠 등에 쓸 때는 사전 서면 허락이 필요합니다.
- **토스** — [토스페이스](https://raw.githubusercontent.com/toss/tossface/main/LICENSE)는 위 1번의 조건이 있는 이모지 글꼴입니다. [앱인토스 안내](https://developers-apps-in-toss.toss.im/faq.html)는 Toss Product Sans 파일을 별도 제공하지 않고 TDS 구성 요소로 적용하라고 합니다.

## 대체 글꼴의 이유

아래 이름은 모두 대체 후보입니다. 원 글꼴로 표시하면 안 됩니다. 비교 수치는 기존 measurements/*.json에서 다시 계산했습니다. scripts/fonts/compare.mjs 93–95행에 따라 후보의 폭·높이·잉크량은 첫 비교 굵기 기준입니다. 전체 굵기의 평균은 아닙니다.

|파일과 행|두 글꼴에 맞는 이유인지|
|---|---|
|karrot 636–637|한글 획과 초성, 시스템 글꼴 대비 폭은 구체적입니다. 라틴에는 13번 문제가 있습니다. Radio Canada의 기울어진 끝 설명은 라틴에 맞습니다.|
|toss 530–531|IBM Plex Sans의 폭 +0.5%와 소문자 높이 +1.2%, Pretendard의 한글 폭 +1.3%는 재현됩니다. Manrope의 둥근 획과 Asta Sans의 폭 비교도 용도가 분명합니다.|
|kakao 440|큰글씨와 IBM Plex Sans KR의 농도 차이, 작은글씨와 Noto Sans KR의 네모난 자음 차이, Be Vietnam Pro와 Lexend의 소문자 a 등은 구체적입니다. 초성 설명은 한글 후보에만 해당합니다.|
|naver 558–559|기기 글꼴에는 Pretendard·SUIT의 폭과 높이, 나눔휴먼에는 IBM Plex Sans KR의 약 13% 낮은 농도와 획 끝을 비교해 대상이 구별됩니다.|
|baemin 451–452|WORK의 잘린 사선과 Rubik의 좁은 폭, 나눔스퀘어 네오 Heavy의 높이 설명이 구체적입니다. 900 적용은 4번과 같습니다.|
|29cm 398–399|굵기에 따라 한글의 획 끝이 바뀌는 점이 핵심입니다. Asta Sans·Reddit Sans와 Hahmlet의 역할 구분은 타당하나 설정과 시험 범위가 다릅니다.|
|apple 541–543|Inter와 DM Sans를 크기별로 구분하고 한글·가나·한자의 크기와 자간을 따로 비교했습니다. 크기 조정 후보까지 원래 크기에서 맞는 것으로 읽으면 안 됩니다.|
|line 530|M PLUS 두 후보의 가나 크기와 끝 모양은 구체적입니다. 라틴 최상위 주장은 12번과 같습니다.|
|muji 309–310|MB101과 M PLUS 1의 굵기 600, 부푼 획 끝과 높이 차이, Murecho의 높이 비교가 구체적입니다. 매장 라틴은 대체 후보를 고르지 않았습니다.|
|pinkoi 355–357|대만 자형·중간 굵기 유무, Geist의 소문자 높이는 구체적입니다. IBM Plex Sans JP는 실제 Pro가 아닌 ProN과 비교했다고 밝혀 직접 일치 여부는 미확인입니다.|

## 핵심 주장 50개

CONFIRMED 30건, WRONG 6건, CANNOT CHECK 14건입니다. 모든 주소는 2026-12-29에 열었습니다. 각 줄의 번호는 해당 DESIGN.md 행입니다. CONFIRMED는 적어 둔 범위까지만 뜻합니다. 브라우저 실행이 제한돼 공식 규격, 페이지 HTML, 연결된 CSS와 공식 페이지 데이터로 대조했습니다. CSS 선언만으로 실제 기기에서 그린 글꼴이나 누른 상태를 확정하지 않았습니다. 접근 거부는 우회하지 않았습니다.

|파일·행|주장|판정|직접 확인한 내용과 출처|
|---|---|---|---|
|karrot 362|Android는 Noto Sans KR 고정|WRONG|[SEED](https://seed-design.io/foundations/typography)는 기기 기본 글꼴을 쓰며 해당 이름은 예시입니다.|
|karrot 376–378|Windows용 Pretendard 외부 설치 가능|CONFIRMED|[SEED](https://seed-design.io/llms/react/getting-started/styling/fonts.txt)는 직접 로드를 안내합니다. [OFL](https://raw.githubusercontent.com/orioncactus/pretendard/main/LICENSE) 배포입니다.|
|karrot 4,494|밝은 주색 #ff6600|CONFIRMED|[당근 CSS](https://www.daangn.com/kr/)의 brand-solid는 [carrot-600](https://seed-design.io/llms/foundations/color/palette.txt)입니다.|
|karrot 10,499|밝은 화면 글자 #1a1c20|CONFIRMED|[당근 CSS](https://www.daangn.com/kr/)의 fg-neutral은 [gray-1000](https://seed-design.io/llms/foundations/color/palette.txt)입니다.|
|karrot 103–108|articleBody 16/24px|CONFIRMED|[구성 정의](https://seed-design.io/rootage/components/typography.json)의 크기 t5와 행 높이 t6를 [규격](https://seed-design.io/llms/foundations/typography.txt)에 대입했습니다.|
|toss 441|앱과 계열사에서 Toss Product Sans 사용|CONFIRMED|[제작기](https://toss.im/tossfeed/article/beginning-of-tps)가 당시 온·오프라인 적용을 설명합니다. [토스 웹](https://toss.im/)에도 선언됩니다.|
|toss 341|Tossface는 판매·수정 외 자유 전달|WRONG|[약관](https://raw.githubusercontent.com/toss/tossface/main/LICENSE)은 원본 재배포 시 고지와 전문을 요구합니다.|
|toss 5,405|TDS 주색 #3182f6|CONFIRMED|[TDS](https://tossmini-docs.toss.im/tds-mobile/components/button/) 밝은 모드 adaptiveBlue500입니다.|
|toss 8,408|강한 글자색 #191f28|CONFIRMED|[TDS](https://tossmini-docs.toss.im/tds-mobile/components/button/)의 adaptiveGrey900이며 [토스 웹](https://toss.im/) 글자색에도 있습니다.|
|toss 173–176,467|일반 본문 t5 17/25.5px|CONFIRMED|[모바일 표](https://tossmini-docs.toss.im/tds-mobile/foundation/typography/)와 같습니다. 118행 16/24는 496–505행 문서 사이트 수치입니다.|
|kakao 392–393|기업 웹 메뉴 Big, 기본 본문 Small 선언|CONFIRMED|[기업 웹 CSS](https://www.kakaocorp.com/page/)에서 메뉴와 body 규칙을 구분합니다.|
|kakao 439|두 글꼴 개인·상업용 설치 가능|CONFIRMED|[카카오 발표](https://www.kakaocorp.com/page/detail/11594)에서 두 종 모두 OFL입니다.|
|kakao 4,370|로그인 배경 #fee500|CONFIRMED|[로그인 규격](https://developers.kakao.com/docs/latest/ko/kakaologin/design-guide)과 같습니다. 기업 웹의 #fae100과 구별됩니다.|
|kakao 6|로그인 글자 불투명 #000000|WRONG|[로그인 규격](https://developers.kakao.com/docs/latest/ko/kakaologin/design-guide)은 85%입니다. 기업 웹 기본 글자 #333은 [CSS](https://www.kakaocorp.com/page/)와 일치합니다.|
|kakao 41–45|기업 웹 기본 본문 14/21px|CONFIRMED|[기업 웹](https://www.kakaocorp.com/page/) body 14px, 행 높이 1.5입니다.|
|naver 398–402|회사 웹에서 Inter 뒤에 NanumHuman 선언|CONFIRMED|[회사 CSS](https://www.navercorp.com/) 순서가 맞습니다. [모바일 홈](https://m.naver.com/)의 NanumSquareNeo 선언과 다릅니다.|
|naver 557|나눔스퀘어 네오·나눔휴먼 설치 가능|CONFIRMED|[글꼴 목록](https://hangeul.naver.com/fonts/search?f=nanum)과 [이용 조건](https://help.naver.com/service/30016/contents/18088?osType=PC&lang=ko)을 함께 확인했습니다.|
|naver 4,480|브랜드 초록 #03c75a|CONFIRMED|[브랜드 가이드](https://www.navercorp.com/company/brandGuide) RGB 3, 199, 90입니다.|
|naver 6,704|바로가기 글자 #2e2e2e|CONFIRMED|[홈 CSS](https://www.naver.com/) service_name이 밝은 gray-1300을 참조합니다.|
|naver 70–75|바로가기 13.65/20px|CONFIRMED|[홈](https://www.naver.com/) fzoom의 10.5px에 1.3rem을 적용합니다.|
|baemin 394|웹 제목 BAEMINWORK|CONFIRMED|[웹](https://www.baemin.com/)의 제목 선언과 [산돌](https://www.sandoll.co.kr/WORKLOVEPLAY)의 Black 단일 굵기가 일치합니다.|
|baemin 304–312|Spoqa Han Sans Neo 설치 가능|CONFIRMED|[배포자](https://github.com/spoqa/spoqa-han-sans)가 기업과 개인 사용을 허용합니다. WORK 배포 허가는 별개입니다.|
|baemin 4,372|웹 강조 #0cefd3|CONFIRMED|[배민 CSS](https://www.baemin.com/)에 글자와 테두리 색으로 있습니다.|
|baemin 6,483|다운로드 카드 글자 #222222|CANNOT CHECK|[웹](https://www.baemin.com/) 공통 링크에 같은 색은 있으나 해당 카드의 최종 색은 확인하지 못했습니다. 소개 문단은 검정입니다.|
|baemin 73–79|웹 본문 20/29px|CONFIRMED|[웹 CSS](https://www.baemin.com/) 폭 1024px 이상에서 20px와 145%입니다. 작은 화면은 16 또는 18px입니다.|
|29cm 267,355|쇼핑몰 전체가 Editorial 사용|CANNOT CHECK|[홈](https://www.29cm.co.kr/) 403. [공식 소개](https://www.29cm.co.kr/content/29-editorial/about)는 300~800의 형태 변화를 확인해 줍니다.|
|29cm 359|별도 허락 없는 이용은 비영리 한정|CONFIRMED|[상세 약관](https://www.29cm.co.kr/content/29-editorial/about)은 상업 이용 시 사전 서면 허락을 요구합니다.|
|29cm 4,338|BEST 선택 칩 #1f1f1f|CANNOT CHECK|[BEST](https://www.29cm.co.kr/best-products?period=HOURLY&ranking=POPULARITY&gender=F&age=30) 403입니다.|
|29cm 5,338|상품명과 가격 #1f1f1f|CANNOT CHECK|[BEST](https://www.29cm.co.kr/best-products?period=HOURLY&ranking=POPULARITY&gender=F&age=30) 403입니다. 보조 회색과 주황색도 재확인하지 못했습니다.|
|29cm 28–32|공통 본문 16px|CANNOT CHECK|[홈](https://www.29cm.co.kr/) 403입니다. 385행은 7월 관찰로 한정합니다.|
|apple 462–463|iOS SF Pro, watchOS SF Compact|CONFIRMED|[플랫폼 지침](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/typography.json)이 구분합니다.|
|apple 297,540|Apple 시스템용 시안이면 사용 가능|WRONG|[다운로드 약관](https://developer.apple.com/fonts/)에 개발자 자격이나 서면 허가와 OS 제한이 있습니다.|
|apple 4,442|웹 채움 버튼 #0071e3|CONFIRMED|[홈 CSS](https://www.apple.com/) 버튼 배경 RGB 0, 113, 227입니다.|
|apple 9,446|웹 본문 #1d1d1f|CONFIRMED|[홈 CSS](https://www.apple.com/) 본문 RGB 29, 29, 31입니다.|
|apple 82–87|iOS 기본 Body 17/22px|WRONG|[HIG](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/typography.json)는 17/22pt입니다. 479행 설명은 맞습니다.|
|line 454–455|메신저 라틴 iOS SF Pro, Android Roboto|CONFIRMED|[메신저 지침](https://designsystem.line.me/LDSM/foundation/typography-ex-en/)과 같습니다. [홍보 웹](https://line.me/en/)은 LINESeed를 선언합니다.|
|line 517|LINE Seed 외부 설치 가능|CONFIRMED|[배포 페이지](https://seed.line.me/index_en.html)는 전 종류 OFL 1.1입니다.|
|line 4–5|iOS #06c755, Android #4cc764|CONFIRMED|[색상표](https://designsystem.line.me/LDSM/foundation/color/line-color-guide-ex-en/)가 두 값을 구분합니다.|
|line 7,436|기본 검정 #000000|CONFIRMED|[공식 팔레트](https://designsystem.line.me/LDSM/foundation/color/line-color-guide-ex-en/)에 검정이 있습니다. 모든 문구의 적용색까지 뜻하지 않습니다.|
|line 47–51|Body 1은 16px|WRONG|[지침](https://designsystem.line.me/LDSM/foundation/typography-ex-en/)은 포인트 기준 Regular 16입니다.|
|muji 253|일본 매장 Noto Sans JP 사용|CANNOT CHECK|[매장](https://www.muji.com/jp/ja/store) 응답 시간 초과입니다. [회사](https://www.ryohin-keikaku.jp/)도 429로 MB101 적용을 확인하지 못했습니다.|
|muji 168,308|Noto Sans JP 설치 가능|CONFIRMED|[배포 약관](https://raw.githubusercontent.com/google/fonts/main/ofl/notosansjp/OFL.txt)은 OFL 1.1입니다.|
|muji 4,230|매장 빨강 #7f0019|CANNOT CHECK|[매장](https://www.muji.com/jp/ja/store) 응답 시간 초과입니다.|
|muji 5,231|문단 #3c3c43|CANNOT CHECK|[매장](https://www.muji.com/jp/ja/store) 응답 시간 초과입니다.|
|muji 32–37|상품 설명 14/22.4px|CANNOT CHECK|[매장](https://www.muji.com/jp/ja/store) 응답 시간 초과입니다.|
|pinkoi 310–311|대만 PingFang TC, 일본 Hiragino, 영문 Helvetica Neue|CANNOT CHECK|[대만](https://www.pinkoi.com/)과 [일본](https://jp.pinkoi.com/) 모두 400입니다.|
|pinkoi 184–186,348|PingFang TC는 기기 글꼴이고 Pinkoi의 별도 배포 없음|CANNOT CHECK|[홈](https://www.pinkoi.com/) 400입니다. [Apple 목록](https://support.apple.com/en-us/120414)만으로 Pinkoi의 배포 여부나 외부 설치 권한을 확인할 수 없습니다.|
|pinkoi 4,272|검색 버튼 #10567b|CANNOT CHECK|[홈](https://www.pinkoi.com/) 400입니다.|
|pinkoi 14,281|문단 #202026|CANNOT CHECK|[홈](https://www.pinkoi.com/) 400입니다.|
|pinkoi 342|기본 body 13px|CANNOT CHECK|[홈](https://www.pinkoi.com/) 400입니다. 90행 소개 페이지 16px과는 다른 주장입니다.|

우아한형제들 [보도자료](https://www.woowahan.com/report/detail/975?page=1)와 [글꼴 약관](https://www.woowahan.com/fonts/license)은 403이었습니다. 배민 앱 본문, WORK의 외부 설치 허가, 당근 Karrot Sans의 외부 설치 허가도 확인되지 않았습니다. 공개 경로를 찾지 못했다는 사실만으로 모든 외부 설치가 불가능하다고 단정할 수 없습니다.

