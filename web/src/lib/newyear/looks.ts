/** What the model is told for each look, word for word as in the eleven calls that were looked at on 2026-12-30. */
const KEEP = "Keep them recognisable: same face, hair, clothes, the same number of people; keep the breed and fur of animals.";
const NO_TEXT = "Absolutely no text, letters, numbers, logos or borders.";

const inScene = (scene: string) =>
  `Image 1 shows a finished style. Make a new picture in exactly that style: the same way of drawing, the same colours, light, background and empty area at the top. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: ${scene}. ${KEEP} The upper 36 percent stays empty background. They fill the lower 64 percent. ${NO_TEXT}`;

const PROMPTS = {
  toss: inScene("they sit close together on the white cloud with the red sheep in front"),
  karrot: inScene("behind the small stall with the orange awning they hold out steaming bowls of rice cake soup, the red sheep with the scarf beside the stall"),
  line: inScene("make exactly one large die-cut sticker for each person and each animal in image 2, every one of them drawn only once, plus the round red sheep as one more sticker; spread them well"),
  apple: inScene("they hug close together, large, drawn with the same flowing gradient line"),
  linear: inScene("close together, large, in front of the ringed sun and the hairline mountains"),
  card: inScene("they sit together laughing among the clouds under the pine and the red sun, with the sheep beside them"),
  cinema: `Image 1 shows a finished style: a hand-painted cinema billboard. Make a new picture in exactly that style: the same oil paint and visible brushwork, the same red sky with warm streaks, the same dramatic side light and the same dark green painted area. Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: paint them as the stars of the billboard, large, close together, heads and shoulders, smiling. ${KEEP} Leave a narrow band of plain red sky above the heads. The people end in rough brush strokes at 60 percent of the height; the lower 40 percent is only the plain dark green painted board. ${NO_TEXT}`,
};

export type Look = keyof typeof PROMPTS;
export const LOOKS = Object.keys(PROMPTS) as Look[];
export const isLook = (value: unknown): value is Look => LOOKS.includes(value as Look);
export const promptFor = (look: Look): string => PROMPTS[look];
