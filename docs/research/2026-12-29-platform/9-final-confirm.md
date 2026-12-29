# 새 사이트 최종 확인에 넣을 것

보고 페이지의 최종 확인 카드에 빠짐없이 옮긴다. 그림은 마지막 커밋으로 새로 찍는다(1440, 390, 전과 후).

## 지금 사이트에 있고 새 사이트에 없는 것
- 홈(한국어, 영어): 설치 명령, DESIGN.md가 화면이 되는 과정, 자주 묻는 질문의 답, 맨 아래 로고 줄, 브랜드로 바로 가는 링크 열여섯 개쯤
- 브랜드 페이지: 펼친 전문과 그 안의 근거 링크, 내려받기 버튼(전문은 빼기로 함, 12/29). 비슷한 회사는 여섯에서 넷
- 목록: 나라별 필터. 예전 주소(`?region=JP`)는 그대로 열린다
- 일본어와 대만 홈은 옛 화면 그대로. 새 홈에서 그 언어를 고르면 옛 화면이 나온다

## 시안과 달라진 글
- 홈: 「쟀습니다」 → 「모았습니다」, 「이름만 말해도 됩니다」 → 「말로 부탁할 수 있습니다」
- 연결: 「당근 느낌으로라고만」 → 「oh-my-design에서 당근 느낌으로」 (시험에서 이름을 불러야 했다)
- 당근: 「눌러야 할 곳만 주황」 → 「주황은 이웃을 잇는 버튼에」. 주요 버튼은 대부분 짙은 회색
- 토스: 「누를 곳에만」 → 「누를 곳을 알리고」
- 바닥글 위 권리 안내 줄은 오너 요청으로 없앰. 값을 확인한 곳은 브랜드 페이지의 버튼과 부품 아래로 옮김(요청에 없던 것)
- 새로 생김: 문의 페이지(가), 바닥글의 X와 메일

## 요청에 없던 변경
- 바닥글에 FAQ와 DESIGN.md 설명, 검색은 항상 전체 회사에서, 로고 화면의 파일이 검색을 따라감
- 시험하지 않은 에이전트에 그렇게 적음(ChatGPT 포함), 처음 골라진 에이전트는 시험한 것으로
- 대안 서체를 정한 굵기로 그림, 공유 카드의 색, `get_tokens` 짧은 형식과 서버 판
- 많이 찾는 순서의 저장본, 견본 글자 「가격」, /faq의 틀린 답 둘

## 오너가 정할 것
- 1111과 1111 Job Bank는 같은 회사로 보인다(삭제는 오너 결정)
- AGENTS.md의 사실 두 곳: `#use`에 내려받기가 없음, 아홉 에이전트를 모두 싣되 시험한 것만 시험했다고 적음
- 뤼이드 → 소크라 AI (사이트를 다시 읽고 함께 고침)

## 확인하지 못한 것
- 실제 조회 수로 정한 순서, 일반 ChatGPT 대화, 블로그 주소의 화면

## 2026-12-29 저녁에 더해진 것 (최종 확인에 반드시 적기)
- 부품 카드에 읽은 사이트가 한 줄 붙어 시안보다 16px 높다. 기록이 없으면 줄도 없다.
- 대표색이 없어진 곳 13: dji, eslite, evaair, framer, newspicks, pega, recruit, stripe, syosetu, upbit, xpeng(강조색뿐), intuit, sktelecom(링크색뿐). 목록 카드, 공유 그림, 짧은 요약도 같다.
- 그릴 부품이 없어진 곳: Richart, SurveyCake, eMAG (brief-18의 3번 뒤에 다시 확인).
- 값을 읽은 날은 그 값의 기록에서 가져와 「언제부터 언제까지」로 보인다.
- 연결 화면과 홈의 문장: 「이름만 말해도」가 아니라 oh-my-design을 함께 말하라고 적는다.
- 시험하지 않은 에이전트에는 그렇다고 적는다. ChatGPT와 Claude는 연결만 해 봤다고 적는다.
- MCP 서버 2.4.0: 토큰을 짧게 주는 것이 기본이 됐다.
- Windows와 Android 실기기에서는 보지 않았다.
- AGENTS.md 117번째 줄: site-build가 낸 문장은 "All nine agents in web/src/data/agents.ts are shown with their steps (owner, 2026-12-29); only those with a tested date are called tested." 오너가 정한다.
- 출시 뒤로 미룬 것: 11-second-review.md의 S3, S4, L1, N5.
- 당근의 부품 네 칸 가운데 하나를 짙은 회색 기본 버튼으로 바꾼다(SEED의 쓰임을 따라, 제가 정함).
- 로고도 확인된 색도 없어 카드에 이름만 남는 곳 23: 17live, airtable, devsisters, hp, intercom, jkopay, jumpit, kintone, meta, mintlify, mustit, nvidia, piccollage, qanda, rayark, renault, revolut, riiid, sentry, triple, uniqlo, voltagent, x.ai.
- 시키지 않은 변경: LINESeedJP를 LINE Seed JP로 읽음, "bg … fg …" 상태를 두 값으로 읽음, 쓰지 않던 chk 필드 삭제.
- 나중에: gangnamunni의 확인 날짜, Notion의 옛 파랑(quiz-data.ts:87), v3 파일을 못 읽는 측정 도구 다섯.
