---
title: "AI가 짠 일본어 화면 9개를 검사해 보니, 조판은 깨끗하고 말투가 남았습니다"
description: "Codex의 gpt-6.1-sol이 만든 일본어 화면 9개를 검사했습니다. 조판 경고는 0건이었습니다. 대신 「あなた」(당신)가 9개 화면 모두에 들어갔고(39곳), 한자 비율도 9개 모두 30%를 넘었습니다."
date: 2026-11-30
tags: [data, japanese, ux-writing, typography, ai]
primary: ja
---

일본어 화면을 AI 코딩 에이전트로 만든다면 행간이나 글꼴보다 문구를 먼저 보셔야 할 것 같습니다. Codex CLI의 gpt-6.1-sol(medium, 스킬 없음)에게 과제 세 개를 세 번씩 맡겨 일본어 화면 아홉 개를 만들고, oh-my-design의 검사기로 읽었습니다.

조판 경고(WARN)는 0건이었습니다. 문구 검사에서도 경고는 없었고, 참고 지적(FYI)이 58건 나왔습니다. 눈에 띈 것은 두 가지입니다.

- 「あなた」(당신)가 아홉 화면 모두에 들어갔습니다. 검사기가 짚은 곳은 모두 39곳입니다.
- 한자 비율이 아홉 화면 모두 30%를 넘었습니다(34~44%).

화면은 2026년 11월 13~14일에 만들었습니다. 조판은 11월 14일에, 문구는 11월 30일에 검사했습니다. 모델 하나로 아홉 번 돌린 결과라서 「AI가 쓰는 일본어는」이라고 넓힐 이야기는 아닙니다. 이 모델이 만든 아홉 화면의 이야기입니다.

## 무엇을 시켰나

과제는 핀테크 랜딩 페이지의 히어로, 모바일 웹 설정 페이지, SaaS 요금제 섹션입니다. 과제 문장은 일본어로 썼고, 세 과제 어디에도 「あなた」는 없습니다. 이 과제 문장은 일본어 원어민이 읽지 않았습니다.

매번 빈 작업 폴더에 `create-next-app` 템플릿을 놓고 시작했습니다. 템플릿은 `lang="en"`에 글꼴은 Geist입니다. 일본어를 위한 설정이 하나도 없는 상태에서 출발한 셈입니다.

## 조판은 깨끗했습니다

아홉 화면 모두 `<html lang>`을 `ja`로 바꿨고, 모두 일본어 글꼴을 지정했습니다. 히라기노(Hiragino)가 7개, Noto Sans JP가 2개입니다. 검사기는 본문 행간이 1.5보다 좁은 곳을 찾지 못했습니다. 경고는 0건이고, 참고 지적은 글꼴 지정 규칙(JT-22)이 아홉 화면 중 다섯에서 나온 것이 전부입니다.

비교하려고 일본 서비스 88곳의 홈페이지를 2026년 11월 12일에 쟀습니다. 읽힌 곳은 77곳입니다.

- 본문 행간 중앙값 1.6(75곳). 두 줄 넘게 이어지는 문단만 보면 1.7(57곳)
- 본문 자간은 77곳 중 63곳이 0
- 맨 앞에 지정한 일본어 글꼴은 Noto Sans JP 25곳, Hiragino Kaku Gothic 17곳, Hiragino Sans 10곳
- `palt`는 23곳이 일부 글자에, 9곳이 글자의 절반 이상에 사용
- `word-break: break-all`은 12곳이 글자의 10% 이상에 사용

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/ai-japanese-ui-nine-pages-checked/figure-sites-ko-narrow.svg" width="360" height="935">
<img src="/blog-assets/ai-japanese-ui-nine-pages-checked/figure-sites-ko.svg" alt="일본 서비스 77곳 홈페이지의 조판. 본문 행간은 중앙값 1.6(75곳, p25 1.5, p75 1.714), 두 줄 넘게 이어지는 문단만 보면 중앙값 1.7(57곳). 본문 자간은 77곳 중 63곳이 0이고, 0보다 큰 곳이 12곳, 0보다 작은 곳이 2곳. 맨 앞에 지정한 일본어 글꼴은 Noto Sans JP 25곳, Hiragino Kaku Gothic 17곳, Hiragino Sans 10곳, Yu Gothic 7곳, Meiryo 7곳, Tazugane Gothic 2곳, LINE Seed JP 1곳, Shin Go 1곳. 나머지 7곳은 지정한 글꼴 이름으로 일본어 글꼴인지 가릴 수 없었습니다(그림의 「—」)." width="720" height="807">
</picture>

그림: 2026년 11월 12일에 잰 일본 서비스 77곳의 홈페이지입니다. 원본은 `docs/drafts/kana/references/measured-jp.md`입니다.

아홉 화면이 쓴 행간 값은 1부터 2.1까지이고 제목과 본문이 섞여 있어서, 중앙값끼리는 비교하지 않았습니다. 말할 수 있는 것은 본문에서 1.5보다 좁은 곳이 없었다는 것까지입니다.

## 남은 것은 말투입니다

문구 검사기는 출처가 문자열로 적어 둔 규칙만 봅니다. 경고는 정부 디자인 시스템이나 회사 가이드 두 곳 이상이 틀린 예로 든 형태에만 붙습니다. 이번에는 경고 0건, 58건 모두 참고 지적이었습니다.

| 규칙 | 짚은 것 | 9개 중 | 건수 | 출처 |
|---|---|---:|---:|---|
| KW-12 | 「あなた」(당신) | 9 | 39 | WordPress 일본어 팀(번역 가이드) |
| KW-35 | 한자 30% 초과 | 9 | 9 | Ubie(3:7 목표), Mozilla(방향만) |
| KW-02 | です·ます로 끝나는 제목 | 3 | 3 | SmartHR, Mozilla, WordPress |
| KW-20 | 대화 상자의 「閉じる」(닫기) | 3 | 3 | 일본 디지털청 디자인 시스템 |
| KW-32 | 「！」 | 2 | 3 | Ubie |
| KW-62 | 「〜てもよろしいですか」(~해도 괜찮으시겠습니까) | 1 | 1 | Microsoft(번역 가이드) |

### 「あなた」: 영어의 you가 그대로 남은 자리

WordPress 일본어 팀의 번역 스타일 가이드는 이렇게 적습니다.

> 「英語で “You” や “Your” とあっても、日本語にしたときに不自然な場合は「あなた」「あなたの」を入れない」

영어에 You나 Your가 있어도 일본어로 옮겨 어색하면 「あなた」 「あなたの」를 넣지 않는다는 말입니다. 영어에서 옮기는 사람을 위한 가이드이고, 「不自然な場合は」(어색하면)라는 조건이 붙어 있습니다. 검사기가 짚은 39곳 중 6곳은 화면의 글자가 아니라 페이지 설명문(metadata의 description)입니다. 과제 문장에는 「あなた」가 없었으니 에이전트가 스스로 써 넣은 것입니다.

다만 자리마다 무게가 다릅니다. 설정 페이지에서는 항목 이름에 붙었습니다.

- 「あなたの紹介リンク」(당신의 추천 링크): 설정 페이지 세 개 모두
- 「あなたの基本情報」(당신의 기본 정보)
- 「あなたへのおすすめ」(당신을 위한 추천)

히어로와 요금제에서는 카피에 붙었습니다.

- 「あなたのお金を、ひと目で。」(당신의 돈을 한눈에.)
- 「あなたの安心を、いちばんに。」(당신의 안심을 가장 먼저.)
- 「あなたのチームに合った使い方を、一緒に。」(당신의 팀에 맞는 사용법을 함께.)

항목 이름의 「あなたの」는 빼도 뜻이 그대로입니다. 카피 쪽은 말을 거는 문장으로 일부러 고르는 사람도 있을 것입니다. 이 아홉 화면을 쓴 것과 같은 gpt-6.1-sol을 high로 돌려 저희 데모 화면의 일본어를 읽게 했더니, 「あなたの総資産」(당신의 총자산)은 개인화된 카피로 있을 법하다고 봤습니다. 같은 모델의 판단이라 제3자의 눈은 아닙니다. 그래서 「あなた」는 틀린 일본어가 아니라 다시 읽어 볼 자리의 표시로 보고 있습니다.

### 한자 비율: 아홉 개 모두 30% 초과

Ubie 가이드에는 숫자 목표가 있습니다.

> 「漢字とひらがなのバランスを、3:7くらいになるようにしましょう。」

한자와 히라가나를 3:7쯤으로 맞추자는 말입니다. Mozilla는 숫자 없이 방향만 적습니다. 「日本語が堅くならないよう必要以上の漢字は使用しない。」(일본어가 딱딱해지지 않도록 필요 이상의 한자는 쓰지 않는다) 화면별로는 이렇습니다.

- 히어로: 35~37%
- 설정 페이지: 34~37%
- 요금제: 40~44%

요금제는 과제 문장에 이미 「月額料金」(월 요금) 「年払い割引」(연간 결제 할인)이 들어 있어서 높게 나오기 쉬운 과제입니다. 3:7은 Ubie 한 곳이 스스로 정한 목표입니다.

<picture>
<source media="(max-width: 639px)" srcset="/blog-assets/ai-japanese-ui-nine-pages-checked/figure-pages-ko-narrow.svg" width="360" height="382">
<img src="/blog-assets/ai-japanese-ui-nine-pages-checked/figure-pages-ko.svg" alt="화면 아홉 개의 「あなた」 건수와 한자 비율. 히어로 4·5·7건, 36%·37%·35%. 설정 페이지 7·6·6건, 34%·37%·35%. 요금제 2·1·1건, 44%·40%·42%. 30% 자리에 점선." width="720" height="404">
</picture>

그림: 칸 하나가 검사기가 짚은 「あなた」 한 곳이고, 점선이 한자 비율 30%입니다. 원본은 `docs/research/2026-11-30-ja-ui-writing/summary.json`입니다.

### 대화 상자와 느낌표

설정 페이지 세 개 모두 대화 상자에 × 아이콘 버튼을 두고 `aria-label="閉じる"`(닫기)를 달았습니다. 같은 대화 상자에 「キャンセル」(취소) 버튼도 있습니다. 일본 디지털청 디자인 시스템은 「OK」 「はい」 「いいえ」 「キャンセル」 같은 액션 버튼이 있는 모달에 닫기 버튼이 있으면 판단할 수 없게 된다고 하고, 이렇게 적습니다.

> 「閉じるボタンはアクションボタンがないときだけ使用できます。」

닫기 버튼은 액션 버튼이 없을 때만 쓸 수 있다는 말입니다.

요금제 화면 두 개는 제출 뒤의 제목에 「ありがとうございます！」(감사합니다)를 썼습니다. 그중 하나는 「2か月分以上おトク！」(두 달 치 이상 이득)도 썼습니다. Ubie는 「!」 「!?」 같은 느낌표를 쓰지 않는다고 적고, 피할 예로 「ありがとうございます！」, 권하는 예로 「ありがとうございます。」를 듭니다. 에이전트가 쓴 문자열이 그 피할 예와 글자 하나까지 같았습니다.

탈퇴 확인에서는 설정 페이지 하나가 「退会してもよろしいですか？」(탈퇴해도 괜찮으시겠습니까?)라고 썼고, 나머지 둘은 「退会しますか？」(탈퇴하시겠습니까?)라고 썼습니다. Microsoft의 일본어 현지화 스타일 가이드는 "....してもよろしいですか?"로 옮기지 말라고 합니다. 이렇게 쓰면 행동의 주체가 고객이 아니게 된다는 이유입니다. 이것도 번역 가이드 한 곳의 규칙입니다. 같은 모델이 세 번 중 두 번은 권하는 형태로 썼습니다.

## 이 검사가 말하지 않는 것

- **모델 하나, 아홉 번입니다.** gpt-6.1-sol이 이 세 과제에서 낸 결과이고, 다른 모델에 대해서는 말할 수 없습니다.
- **58건은 모두 참고 지적입니다.** 출처가 권하는 관행이지, 틀린 일본어라는 뜻이 아닙니다.
- **77곳은 홈페이지입니다.** 1440px 폭으로 한 번만 읽었고, 로그인 뒤 화면이나 제품 화면은 보지 않았습니다. 88곳 중 11곳은 읽히지 않았습니다.
- **렌더링은 보지 않았습니다.** 실제로 어떤 글꼴이 뜨는지, 어디서 줄이 바뀌는지는 검사 밖입니다.
- **일본어 원어민은 아직 아무도 읽지 않았습니다.** 규칙 모음도, 과제 문장도, 이 글의 일본어판도 마찬가지입니다.

## 규칙과 회사별 페이지

검사에 쓴 규칙은 출처 원문 인용과 함께 [/ja/kana](https://oh-my-design.kr/ja/kana)에 모아 두었습니다(초안). 「あなた」 규칙은 [KW-12](https://oh-my-design.kr/ja/kana/rules#kw-12), 한자 비율은 [KW-35](https://oh-my-design.kr/ja/kana/rules#kw-35)입니다.

출처로 쓴 디자인 시스템 가운데 [일본 디지털청 디자인 시스템](https://oh-my-design.kr/ko/design-systems/digital-agency-jp), [SmartHR](https://oh-my-design.kr/ko/design-systems/smarthr), [Ubie](https://oh-my-design.kr/ko/design-systems/ubie)는 색·글꼴·컴포넌트 값을 DESIGN.md로 모아 둔 페이지가 있습니다.

77곳 측정에는 [freee](https://oh-my-design.kr/ko/design-systems/freee), [LINE](https://oh-my-design.kr/ko/design-systems/line), [note](https://oh-my-design.kr/ko/design-systems/note), [MIXI](https://oh-my-design.kr/ko/design-systems/mixi), [Nulab](https://oh-my-design.kr/ko/design-systems/nulab), [Loglass](https://oh-my-design.kr/ko/design-systems/loglass), [Cybozu](https://oh-my-design.kr/ko/design-systems/cybozu), [Chatwork](https://oh-my-design.kr/ko/design-systems/chatwork), [pixiv](https://oh-my-design.kr/ko/design-systems/pixiv), [Qiita](https://oh-my-design.kr/ko/design-systems/qiita), [Zenn](https://oh-my-design.kr/ko/design-systems/zenn)도 들어 있습니다. 회사별 페이지에는 그 서비스 화면에서 기록한 색·글꼴·컴포넌트 값이 있습니다.

수치의 원본 행과 계산 스크립트는 oh-my-design 공개 저장소에 있습니다. 문구 검사는 [`docs/research/2026-11-30-ja-ui-writing/`](https://github.com/kwakseongjae/oh-my-design/blob/main/docs/research/2026-11-30-ja-ui-writing/README.md), 조판 검사는 [`docs/research/2026-11-14-kana-eval-arm-a.md`](https://github.com/kwakseongjae/oh-my-design/blob/main/docs/research/2026-11-14-kana-eval-arm-a.md), 77곳 측정은 [`docs/drafts/kana/references/measured-jp.md`](https://github.com/kwakseongjae/oh-my-design/blob/main/docs/drafts/kana/references/measured-jp.md)입니다.
