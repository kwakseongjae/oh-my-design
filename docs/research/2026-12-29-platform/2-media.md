# Poster, card news and slides from one DESIGN.md: what worked, what was missing

Date: 2026-12-29. Input: only the live server (`/api/mcp`, catalogue 2.0.6). Made from each of two references: a poster, six cards, six slides as `.pptx` with editable text. Results, server answers, rejected versions, ledger of all 57 decisions: `~/.omd-workers/reports/2026-12-29-media/`.

**Answer.** The file gives the right colours and a usable type scale, not a poster. Scaled up literally it makes a web page on paper (`rejected/*-v0.png`). What made both sets work is what the server has nothing on: one picture that carries the idea, one very large line, and which colour may carry text. `for: poster` today changes the order of the lines and one sentence about units; the values are identical for all five media.

**Pair.** Picked as opposites, and to test a face that may be used against faces that may not. Baemin (KR): loud, flat, with its own sign-lettering faces that the file says may be used commercially. Financial Times (UK): quiet, warm paper, serif, neither face free to load, no Hangul recorded. Senders are made up: a slow running club (살구동 달팽이 달리기회) and a bookshop (쉼표서점).

## 1. Where each decision came from

T = taken as it is, W = worked out from a value, I = invented because nothing was there.

| Decision | Running club, from Baemin (8 T, 9 W, 11 I) | Bookshop, from FT (11 T, 7 W, 11 I) |
|---|---|---|
| Colours | T `get_tokens` primary #0cefd3, foreground #222222, canvas, panel | T canvas #fff1e5, foreground #33302e, support-text, primary #0d7680, slate, black-20 |
| Text on colour | W contrast: ink on mint 10.8:1. The pair the file records (white on mint, nav link) is 1.47:1 | W teal on paper 4.8:1, on wheat 4.1:1 |
| Headline face | T `get_design_md` Typography: Dohyeon, "display/brand asset" (not the app face WORK) | I Nanum Myeongjo as the shop's own face. Substitute for Financier: none chosen. Only "a serif carries headlines" is T |
| Text face | T Pretendard, measured on the corporate site | I the same Nanum Myeongjo |
| Small and middle sizes | W screen px x 1.75 (16 becomes 28): 31.5 / 42 / 84. Slides px x 1.5 in pt: 24 / 60 / 72 / 90 | W x 1.75: 35 / 42 / 56. Slides 24 / 30 / 36 / 60 pt |
| Largest and in-between sizes | I poster 240 px, cards 118 to 347, numeral 610; slides 30 / 33 / 48, numeral 300 pt | I poster 196 px, cards 150 and 160; slides 44 / 54 / 66 / 95, numeral 350 pt |
| Margins | W section 32 x 1.75 = 56 px; slides 48 pt | W m 32, the same |
| Tracking, leading | W text -0.02em, 1.5 (corporate-body); headline I | I, no line height in the file |
| Picture | I a snail whose shell is a running track | I a comma that is a cat |
| Layout, order, page grounds | I | I, except the dark last page (T, inverse background) |
| What the accent is for | I mint is the one big object or the ground | T "teal acts": it marks only the answer |
| Voice | T campaigns: short, observed, one turn | I "not assessed" in the file |
| Chart and theme colours | T hues, but six of twelve theme slots are greys; I order | T hues, I order |

## 2. What was missing, most needed first

1. **What the brand does with a picture**: photograph, drawing, type only or nothing; cropped or whole; on which ground. This decided both sets, and both pictures were invented.
2. **How big the big thing is.** The largest measured step is 3.75 x body (Baemin) and 3 x (FT). Against the same body scaled up (28 px, 24 pt) the posters needed 8.6 x and 7 x, main card lines 4.8 to 12.4 x, a numeral used as the picture 12.5 to 21.8 x. The slides note "keep the ratios" held for ordinary slides, not for these.
3. **Which pairs can carry text**, with the ratio. Without it an agent copies white on mint.
4. **A face per script and per job that can be installed**: family name inside the file, weights, source, licence (Jua's file says OFL, Dohyeon's only "Sandoll Communications Inc."). `fonts.faces` is absent for both and for 11 of 12 others I asked; none of the 14 lists a substitute there.
5. **How much of a page each colour may cover**, and which may be the ground.
6. **The right lines for the medium.** Baemin's poster brief keeps "Don't replace WORK … in an app-facing design" and leaves out the public font programme.
7. **Headline leading and tracking**, per script. FT has none.
8. **What would pass for the brand's own advert**: its trade, characters, slogans.
9. **For slides**: the twelve theme slots, series order, faces for both `latin` and `ea`.
10. **Speech level for a headline** in Korean, and voice where it is "not assessed".

3 and most of 9 can be computed from today's files. 4 and 7 need the fonts or pages read once more. 1, 5 and 8 need someone to look at the brand's campaign pages.

## 3. Proposal: the brief for Baemin

The server returns the brand block and one medium block. 잰 값 = measured, 셈한 값 = worked out. Medium rules are ours and say so. An unknown is named, never filled.

```text
# 배달의민족 디자인 요약
oh-my-design이 공개 화면에서 2026-07-12에 확인한 값이에요. 회사가 만들거나 승인한 자료가 아니에요.
색 (잰 값, 배민 웹): 바탕 #ffffff, #f6f6f6 / 글자 #222222 / 브랜드 #0cefd3
글자를 올려도 되는 짝 (셈한 값): #222222와 #ffffff 15.9:1, #222222와 #f6f6f6 14.7:1, #222222와 #0cefd3 10.8:1
쓰지 말 짝 (셈한 값): #0cefd3 위 #ffffff 1.47:1. 배민 웹 메뉴에 있지만 읽기 어려워요.
제목 글꼴 (공식 문서): 도현, 주아 같은 배민 배포 글꼴. 상업 이용 가능, 글꼴 파일만 따로 팔 수 없음.
앱 글꼴 WORK: 쓸 수 있는 파일을 확인하지 못함. 대신할 글꼴: 고르지 않음.
본문 글꼴 (잰 값, 회사 사이트): Pretendard Variable. 자간 -0.02em, 행간 1.5 (셈한 값)
말투 (파일): 짧게, 일상을 관찰해 한 번만 비틀기. 슬로건은 그대로 쓰지 않기.
확인되지 않음: 그림과 사진 규칙, 색마다 차지하는 넓이, 제목 글꼴의 행간, 인쇄 색.
```
```text
## 포스터 (1080 x 1350)
크기 (셈한 값, 화면 px x 1.75): 28 (회사 본문 16) / 42 (배민 웹 24) / 70 (회사 40) / 84 (글꼴 목록 48) / 105 (배민 웹 60). 여백 56 (회사 32).
가장 큰 글자: 이 브랜드에서 확인된 값 없음. 잰 비율은 본문의 3.75배까지예요.
매체 규칙 (브랜드 값 아님): 제목은 폭을 채우기. 28px 본문의 7배, 200px 안팎부터. 물건 하나로 말하기. 메뉴, 버튼, 상자는 넣지 않기.
```
```text
## 카드뉴스 (1080 x 1350, 여섯 장)
크기 (셈한 값, 화면 px x 1.75): 28 (회사 본문 16) / 42 (배민 웹 24) / 70 (회사 40) / 84 (글꼴 목록 48) / 105 (배민 웹 60). 여백 56 (회사 32).
가장 큰 글자: 이 브랜드에서 확인된 값 없음.
매체 규칙 (브랜드 값 아님): 제목은 130px부터, 숫자가 그림이면 600px까지. 한 장에 한 문장. 하나는 그 자리에 두고 하나만 움직이기. 보내는 곳은 첫 장과 끝 장에만.
```
```text
## 슬라이드 (13.33 x 7.5인치)
크기 (셈한 값, 화면 px x 1.5 = pt): 본문 24 (회사 16) / 소제목 36 (배민 웹 24) / 제목 60 (회사 40) / 첫 장 90 (배민 웹 60). 여백 48pt.
테마 색 (잰 값): dk1 222222, lt1 ffffff, dk2 000000, lt2 f6f6f6, accent1 0cefd3. accent2부터 확인된 유채색 없음.
글꼴 이름은 latin과 ea에 모두 적기. 받는 컴퓨터에 없으면 다른 글꼴로 바뀌어요.
매체 규칙 (브랜드 값 아님): 제목은 결론 한 문장. 숫자가 주인공이면 그 숫자를 그림처럼 키우기.
```

## 4. What to tell the agent

1. **Say it in one sentence, find one object that shows it, and let the object shape the page.** Bookshop cards 2 to 4 were redone after a look at the board: the cat sat beside the sentence; now it is the pause that splits it.
2. **Let the largest line fill the width.** At the measured ratio a third (Baemin) and over half (FT) of the page stayed empty.
3. **Leave the interface behind.** The literal version had a menu bar, a grey box and a button.
4. **Check every text and ground pair, including those the brand uses itself.** White on mint fails.
5. **Cover the sender's name and ask who is talking.** A line about 떡볶이 in Dohyeon on mint read as Baemin's own advert; it was changed.
6. **Give the accent one job.** The shop name in teal weakened "teal is the answer"; it went back to ink.
7. **In a set, keep one thing still and move one.** The words stay; the comma and the word it cuts off move.
8. **Break Korean lines by hand and look at the render.** Lost line breaks and a tail across a letter looked fine in code.
9. **Prove the face is there.** LibreOffice silently replaced Nanum Myeongjo in 6 of 11 conversions with the correct name. Read the fonts embedded in the PDF.
10. **Open the `.pptx` in a second program.** Grouped shapes vanished in macOS QuickLook; SVG with a PNG fallback shows.

## 5. Checked, and not proven

Checked by script on the final files: contrast behind every word (lowest 4.8:1), nothing cut, smallest text 31.5 px on cards and 24 pt on slides, no split words on the cards. `hangul`: wording no BLOCK or WARN; typography one WARN, Pretendard "never loaded", which the linked style sheet does load. "Fifteen uses" is the count in the 「한글 맞춤법」 appendix, section 4.

Not proven: the decks were opened in LibreOffice and QuickLook (first slide only), not PowerPoint or Keynote, and need BM DoHyeon OTF, Pretendard and Nanum Myeongjo installed. The size rules rest on two sets. Quality against the owner's board (34 pictures studied) is my own judgement, and so is that Dohyeon on full mint (club cards 3 and 5, slide 5) does not pass for Baemin. No photograph was used: a photo-led brand is untested.
