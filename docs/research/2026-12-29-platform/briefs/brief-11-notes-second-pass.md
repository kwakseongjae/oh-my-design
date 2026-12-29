# Second pass on the fourteen notes

The first pass (`out/*.json`, kept in `draft-1/`) is right in its facts and tells the companies apart. Keep that. It is too dense: a visitor reads it in ten seconds beside large pictures. Rewrite every note in `out/` in place, Korean and English.

Hold each one against `examples/toss.json`, `examples/kakao.json` and `examples/line.json`: how long a sentence is, how much a paragraph carries.

- One idea per sentence. A Korean sentence rarely needs more than 45 characters; if it has two commas, make two sentences or drop one half.
- `body`: two paragraphs, two short sentences each, three at most. No values in braces there unless the two values are the point (as in Kakao's two yellows). What happens on hover, press or keyboard focus belongs in a point, not in the body.
- Titles: up to about 14 Korean characters, a plain thing said plainly: 「주황은 누를 곳에만」, not 「탐색과 실행을 나눈 두 초록」.
- A point: one or two short sentences, one value at most.
- Cut words that only add colour: 묵직하게, 단단하게, 조용히, 또렷이, 차분히, 한눈에, 결, 표정, 덩어리감, 못 박아, 눌러 담아. In English: cleanly, quietly, steadily, crisp.
- No UI jargon a shopper would not know: 캐러셀, 호버, 칩, 알약 필터, 토글. Say 넘겨 보는 사진, 마우스를 올리면, 둥근 단추.
- Nothing new: you may drop a fact, never add one. If a sentence needs the file, read `refs/<id>.md` again.

`node check.mjs` must end with `bad 0`; then `node copy-check.mjs` on an HTML page of all Korean strings must show no BLOCK (write that page to `ko.html`, with lang="ko").

Last message, Korean: three lines. Which note you are least sure of, and why.
