# The eight looks: how the samples were made (2026-12-30)

Two steps. A sample per look is drawn once from an invented photo. At the event the sample goes to the model as image 1 and the visitor's photo as image 2, so every poster comes out in the sample's look; our type goes on top. Files: `~/.omd-workers/reports/2026-12-28-platform/newyear/` (`img2/` pictures, `mock2/c-*.html` type set on them, `or/` the runs on OpenRouter, `or.mjs` the call).

| Look | Picture | Type on it | Faces |
|---|---|---|---|
| 토스 | gp-t-toss | 새해 복 보냈어요 / 복 2,027개 | Pretendard (substitute, Toss Product Sans is not licensed) |
| 당근 | gp-k-karrot | 새해 복 나눔합니다 | Pretendard |
| 라인 | gp-l-line | 새해 복 많이 받아 / 너도! 올해도 잘 부탁해 | LINE Seed KR (OFL) |
| 애플 | gp-a-line | 복. 역대 가장 많이. | Pretendard (substitute, SF is not licensed) |
| 리니어 | gp-r-linear | 새해 복 많이 받으세요, three to-dos | Inter, Pretendard |
| 배민 | halftone drawn in the browser, no AI | 떡국은 곱빼기, 나이는 반 그릇 | Do Hyeon |
| 옛날 연하장 | gp-h-minhwa | 謹賀新年 / 삼가 새해를 축하드립니다 | Yuji Boku, Gowun Batang |
| 극장 간판 | img/ (film poster) | the year's title | Black Han Sans, Yeon Sung |

No logos, no company characters. The four Korean lines were searched on 12/30 and are not known campaign lines; Baemin's 2026 line was "복 배달 완료", so it is not used.

## Prompt at the event

> Image 1 shows a finished style. Make a new picture in exactly that style: the same way of drawing, the same colours, light, background and empty area at the top. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: {scene}. Keep them recognisable: same face, hair, clothes, the same number of people; keep the breed and fur of animals. The upper 36 percent stays empty background. They fill the lower 64 percent. Absolutely no text, letters, numbers, logos or borders.

`{scene}` by look:

- 토스: they sit close together on the white cloud with the red sheep in front
- 당근: behind the small stall with the orange awning they hold out steaming bowls of rice cake soup, the red sheep with the scarf beside the stall
- 라인: make exactly one large die-cut sticker for each person and each animal in image 2, every one of them drawn only once, plus the round red sheep as one more sticker; spread them well
- 애플: they hug close together, large, drawn with the same flowing gradient line
- 리니어: close together, large, in front of the ringed sun and the hairline mountains
- 옛날 연하장: they sit together laughing among the clouds under the pine and the red sun, with the sheep beside them

"Three or more stickers" drew one person twice, hence "exactly one".

극장 간판 has its people at the top and its words at the bottom, so it has a prompt of its own:

> Image 1 shows a finished style: a hand-painted cinema billboard. Make a new picture in exactly that style: the same oil paint and visible brushwork, the same red sky with warm streaks, the same dramatic side light and the same dark green painted area. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: paint them as the stars of the billboard, large, close together, heads and shoulders, smiling. Keep them recognisable: same face, hair, clothes, the same number of people; keep the breed and fur of animals. Leave a narrow band of plain red sky above the heads. The people end in rough brush strokes at 60 percent of the height; the lower 40 percent is only the plain dark green painted board. Absolutely no text, letters, numbers, logos or borders.

What the visitor's greeting replaces: the biggest line of every look. LINE's second bubble, Linear's three to-dos and the film's upper line have a default and can be edited at the end. Names are printed only by 토스, 옛날 연하장 and 극장 간판.

## Measured on OpenRouter, 12/30

`google/gemini-nano-banana-3`, `provider: {zdr: true, data_collection: 'deny', allow_fallbacks: false}`, 4:5, 1K, two input pictures: eleven runs, all answered, every look that uses AI at least once. 14.6 to 34.7 s, median 19 s; 0.046 to 0.078 USD, mean 0.056. The picture itself is 0.034; the rest is the model thinking (1,450 to 5,400 tokens), and `reasoning.effort` low or minimal did not lower it. The answer has no field that says where the picture was kept.

## Prompts of the first samples

Use your built-in image generation tool (Nano Banana) five times, once per picture below, each time with the reference photo /Users/kwakseongjae/.omd-workers/reports/2026-12-28-platform/newyear/img2/p-group.png attached (open it first). Save each result in /Users/kwakseongjae/.omd-workers/reports/2026-12-28-platform/newyear/img2 under the given name with the prefix nb- (nb-t-toss.png and so on; .jpg if that is what the tool gives). Portrait 3:4. Do not write code to draw. Do not retry a picture more than once.

## t-toss
Turn the four friends in the attached photo into friendly, polished 3D characters like clean app illustration: matte soft plastic, rounded forms, gentle studio light from the upper left. Each is clearly recognisable by face, hair, round glasses, moustache, beanie and the same clothes. They stand close together on a soft white cloud, one plump fluffy red sheep sits in front of them; behind them a big smooth coral-red sun, half hidden. The background is one flat clear blue, #3182f6. Everything sits in the lower 62 percent; the upper 38 percent is empty flat blue. Keep every person recognisable: the same faces, hair, glasses, facial hair, hats and the same clothes as in the photo, natural bodies, the same number of people. Change only how it is painted, the light, the arrangement and the background. Absolutely no text, letters, numbers, signs with writing, logos or borders anywhere in the picture.

## k-karrot
Turn the attached photo into a warm flat editorial illustration with clean shapes and a few soft shadows, portrait 3:4. The four friends, clearly recognisable, are neighbours behind a small street stall with an orange awning (#ff6600) in a snowy alley of low Korean houses on a winter morning, handing out steaming bowls of rice cake soup. A small red sheep with a white scarf stands beside the stall. Pale red sun low behind the roofs. The upper 38 percent is empty pale peach sky (#fff2ec). Keep every person recognisable: the same faces, hair, glasses, facial hair, hats and the same clothes as in the photo, natural bodies, the same number of people. Change only how it is painted, the light, the arrangement and the background. Absolutely no text, letters, numbers, signs with writing, logos or borders anywhere in the picture.

## l-line
Turn the attached photo into five die-cut messenger stickers on one flat green background (#06c755), portrait 3:4. Four stickers are the four friends, one person each, head and shoulders, simplified cute characters with clean dark outlines, clearly recognisable: one waves, one raises a paper cup, one bows a little with both hands together, one shows a thumbs up. The fifth is a round fluffy red sheep. Every sticker has a thick white die-cut border and a soft small shadow, tilted a little, with free green space between them. They fill the lower 68 percent; the upper 32 percent is empty green. Keep every person recognisable: the same faces, hair, glasses, facial hair, hats and the same clothes as in the photo, natural bodies, the same number of people. Change only how it is painted, the light, the arrangement and the background. Absolutely no text, letters, numbers, signs with writing, logos or borders anywhere in the picture.

## a-apple
A premium studio group portrait made from the attached photo, portrait 3:4, photographic. The same four friends shoulder to shoulder, waist up, laughing, seen straight on, crisp soft key light, thin warm rim light, against a seamless deep red studio backdrop that fades to near black at the top. Calm, precise, minimal, like a product presentation. They fill the lower 60 percent; the upper 40 percent is plain dark red fading to black, empty. Keep every person recognisable: the same faces, hair, glasses, facial hair, hats and the same clothes as in the photo, natural bodies, the same number of people. Change only how it is painted, the light, the arrangement and the background. Absolutely no text, letters, numbers, signs with writing, logos or borders anywhere in the picture.

## r-linear
Turn the attached photo into a precise technical engraving on near-black (#08090a), portrait 3:4. The four friends, waist up and clearly recognisable, are drawn only with fine luminous off-white contour lines and hatching. Behind them a large sun made of thin concentric rings in muted indigo (#5e6ad2) rises above mountains built of stacked thin isometric planes drawn with hairlines. Elegant, quiet, lots of black. They fill the lower 60 percent; the upper 40 percent is empty near-black. Keep every person recognisable: the same faces, hair, glasses, facial hair, hats and the same clothes as in the photo, natural bodies, the same number of people. Change only how it is painted, the light, the arrangement and the background. Absolutely no text, letters, numbers, signs with writing, logos or borders anywhere in the picture.

Final message: the saved paths, nothing else.


애플: Turn the four friends in the attached photo into an elegant contour portrait drawn with one continuous flowing line, portrait 3:4, on a perfectly plain off-white background (#f5f5f7). The line is a smooth glossy ribbon with a soft gradient running from warm red to coral, orange and pink, varying a little in thickness, with tiny soft shadows where it crosses itself. Faithful likeness: the laughing faces, the round glasses, the bob, the long waves, the moustache, the beanie, the raised paper cup. No fills, no skin colour, lots of clean white space, bright and joyful, extremely refined. They fill the lower 62 percent; the upper 38 percent is empty off-white.

옛날 연하장: Turn the attached photo into a Korean folk painting (minhwa) for the New Year, portrait 3:4, mineral colours on warm mulberry paper with visible fibres: a big red sun, blue-green peaks, pine trees, white cloud bands. The four friends, clearly recognisable by face, hair, round glasses, moustache and beanie and wearing the same clothes as in the photo, sit together laughing on a rock among the clouds, painted with fine ink outlines and flat colour; a gentle red sheep with curled horns lies beside them and a magpie sits on the pine. They fill the lower 64 percent; the upper 36 percent is plain empty paper with only the faintest cloud.

Dropped: a realistic Apple photo (Instagram lowers realistic AI pictures without a label, and real people are not altered realistically here) and red anodised aluminium (dark and heavy).


## Third edition, 12/30 16:00: five New Year looks and a spare, on gpt-image-2.6-flare

`/v1/images/edits`, medium, 1024x1280, jpeg. A sample is made from the photo alone; a visitor's picture sends the sample as image 1 and the photo as image 2. The files are in ~/.omd-workers/reports/2026-12-28-platform/newyear/or (samples) and looks2 (with type).

### sunrise (n3-sunrise.jpg)

Sample: A classic Korean New Year greeting card illustration, the kind every family sends: a huge golden sun rising from the sea between pine-covered rocks, warm red to gold sky with soft gold-foil clouds, two cranes flying low beside the rocks at the left and right edges, never in the upper part. In front the four friends waist up, large, smiling warmly at us, rich painterly digital illustration with gold accents. The people are the four friends in the attached photo: keep them recognisable (faces, hair, round glasses, moustache, beanie) and exactly four of them. The upper 36 percent of the picture is plain warm red sky, calm and empty, with no birds and no clouds in its middle, for a title. The sun sits just below it. Absolutely no text, letters, numbers, logos, watermarks or borders. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing.

Visitor: Image 1 shows a finished style. Make a new picture in exactly that style: the same way of drawing, the same colours, light, background and empty area at the top. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: they stand together, waist up and large, in front of the rising sun and the sea. Keep them recognisable: same face, same hair, same clothes, the same number of people; keep the breed and fur of animals. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing. The upper 36 percent stays empty background. They fill the lower 64 percent. Absolutely no text, letters, numbers, logos or borders.

### sebae (n2-sebae.jpg)

Sample: A warm Korean New Year illustration in deep red and gold: the four friends sit close together on a big embroidered red silk cushion and greet us, laughing, each holding up an embroidered silk lucky pouch with a tassel in both hands; more pouches, folded gold paper and a small brass tray of yakgwa cookies in front, plain deep red silk wall behind. Cute semi-realistic illustrated characters, soft light, luxurious texture. The people are the four friends in the attached photo: keep them recognisable (faces, hair, round glasses, moustache, beanie) and exactly four of them. The upper 36 percent of the picture is calm and empty for a title. Absolutely no text, letters, numbers, logos, watermarks or borders. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing.

Visitor: Image 1 shows a finished style. Make a new picture in exactly that style: the same way of drawing, the same colours, light, background and empty area at the top. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: they sit close together on the red silk cushion, each person holding up a silk lucky pouch, more pouches in front. Keep them recognisable: same face, same hair, same clothes, the same number of people; keep the breed and fur of animals. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing. The upper 36 percent stays empty background. They fill the lower 64 percent. Absolutely no text, letters, numbers, logos or borders.

### gukbap (n-gukbap.jpg)

Sample: An appetising, funny retro illustration for a Korean soup restaurant at New Year: the four friends sit shoulder to shoulder behind one enormous steaming black earthenware bowl of rice cake soup with sliced beef, egg strips and spring onion, each holding a spoon and laughing, side dishes of kimchi in front, thick steam rising. Style of an old hand-painted Korean restaurant sign: bold outlines, saturated red, yellow and cream paint, slightly worn. Plain cream painted background above. The people are the four friends in the attached photo: keep them recognisable (faces, hair, round glasses, moustache, beanie) and exactly four of them. The upper 36 percent of the picture is calm and empty for a title. Absolutely no text, letters, numbers, logos, watermarks or borders.

Visitor: Image 1 shows a finished style. Make a new picture in exactly that style: the same way of drawing, the same colours, light, background and empty area at the top. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: they sit behind the one enormous steaming bowl of rice cake soup, each person holding a spoon. Keep them recognisable: same face, same hair, same clothes, the same number of people; keep the breed and fur of animals. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing. The upper 36 percent stays empty background. They fill the lower 64 percent. Absolutely no text, letters, numbers, logos or borders.

### momtalk (n-momtalk.jpg)

Sample: An over-the-top sweet greeting picture of the kind Korean parents send in family group chats: the four friends in a glowing heart-shaped wreath of pink roses, peonies and magnolias, a sunrise over a misty lake behind, sparkles, light rays, two white doves, dreamy soft focus, pastel pink and gold, lovingly kitsch, polished airbrushed illustration. The people are the four friends in the attached photo: keep them recognisable (faces, hair, round glasses, moustache, beanie) and exactly four of them. The upper 36 percent of the picture is calm and empty for a title. Absolutely no text, letters, numbers, logos, watermarks or borders.

Visitor: Image 1 shows a finished style. Make a new picture in exactly that style: the same way of drawing, the same colours, light, background and empty area at the top. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: they are close together inside the heart-shaped wreath of flowers. Keep them recognisable: same face, same hair, same clothes, the same number of people; keep the breed and fur of animals. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing. The upper 36 percent stays empty background. They fill the lower 64 percent. Absolutely no text, letters, numbers, logos or borders.

### anime (n4-anime.jpg)

Sample: A single frame from a gentle, old-fashioned hand-drawn animated feature film, painted on cels. The four friends in the attached photo stand on a grassy winter hill above a small Korean seaside village on New Year's morning. Draw them as simple animated characters, not as portraits: flat cel colours with one soft shadow tone, thin even ink outlines, small simple noses, small round dark eyes, open happy mouths, slightly rounder faces, no skin texture, no photographic shading. Keep what identifies each of them: hair shape, round glasses, moustache, green beanie, clothes, and exactly four people. The background is lush hand-painted gouache: towering soft white clouds in a clear blue winter morning sky, the low New Year sun just above the glittering sea, light snow on tiled roofs and grass, warm first sunlight, a few snowflakes in the air. The friends are large, from the knees up, in the lower 64 percent; the upper 36 percent is open sky for a title. Absolutely no text, letters, numbers, logos, watermarks or borders. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing. No scarves, coats or hats that are not in the photo; wind only in their hair.

Visitor: Image 1 shows a finished style. Make a new picture in exactly that style: the same way of drawing, the same colours, light, background and empty area at the top. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: drawn as simple hand-drawn animated characters with flat cel colours and thin ink outlines, never as portraits, they stand together on the hill above the snowy seaside village, wind in their hair. Keep them recognisable: same face, same hair, same clothes, the same number of people; keep the breed and fur of animals. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing. The upper 36 percent stays empty background. They fill the lower 64 percent. Absolutely no text, letters, numbers, logos or borders.

### cartoon (n-cartoon.jpg)

Sample: A loud, cheerful newspaper-comic cartoon: the four friends with exaggerated big heads, huge open laughing mouths and rubbery arms jump into the air together, thick uneven black ink outlines, flat bright yellow background with a red sun-burst, limited palette of red, yellow, sky blue, black and white, visible halftone dots, motion lines, a small red sheep jumping with them. The people are the four friends in the attached photo: keep them recognisable (faces, hair, round glasses, moustache, beanie) and exactly four of them. The upper 36 percent of the picture is calm and empty for a title. Absolutely no text, letters, numbers, logos, watermarks or borders.

Visitor: Image 1 shows a finished style. Make a new picture in exactly that style: the same way of drawing, the same colours, light, background and empty area at the top. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: they jump into the air together, laughing, with the small red sheep. Keep them recognisable: same face, same hair, same clothes, the same number of people; keep the breed and fur of animals. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing. The upper 36 percent stays empty background. They fill the lower 64 percent. Absolutely no text, letters, numbers, logos or borders.

### toss, changed for this model

Without this the model keeps a photographic face: "Turn everyone from the photo into the same smooth, rounded, matte 3D characters as the ones in image 1, with simplified glossy hair and soft toy-like skin, not a photograph."
