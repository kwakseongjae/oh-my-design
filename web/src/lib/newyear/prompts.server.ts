import type { PaintedLook } from "./looks";

/** What the model is told for each look, word for word as in the calls that were looked at on 2026-12-30. */
const KEEP = "Keep them recognisable: same face, hair, clothes, the same number of people; keep the breed and fur of animals.";
const NO_TEXT = "Absolutely no text, letters, numbers, logos or borders.";

const inScene = (scene: string, { keep = KEEP, style = "" } = {}) =>
  `Image 1 shows a finished style. Make a new picture in exactly that style: the same way of drawing, the same colours, light, background and empty area at the top. ${style}Do not take any person from image 1. The people in the new picture are only those in image 2, a photo: ${scene}. ${keep} The upper 36 percent stays empty background. They fill the lower 64 percent. ${NO_TEXT}`;

/** The looks added on 2026-12-30 also say that nobody's clothes are changed: without it the model dressed people for the scene. */
const KEEP_CLOTHES = "Keep them recognisable: same face, same hair, same clothes, the same number of people; keep the breed and fur of animals. Everyone keeps the exact clothes they wear in the photo; do not change, add to or restyle any clothing.";
const inOwnClothes = (scene: string) => inScene(scene, { keep: KEEP_CLOTHES });

const PROMPTS: Readonly<Record<PaintedLook, string>> = {
  sunrise: inOwnClothes("they stand together, waist up and large, in front of the rising sun and the sea"),
  gukbap: inOwnClothes("they sit behind the one enormous steaming bowl of rice cake soup, each person holding a spoon"),
  anime: inOwnClothes("drawn as simple hand-drawn animated characters with flat cel colours and thin ink outlines, never as portraits, they stand together on the hill above the snowy seaside village, wind in their hair"),
  cartoon: inOwnClothes("they jump into the air together, laughing, with the small red sheep"),
  momtalk: inOwnClothes("they are close together inside the heart-shaped wreath of flowers"),
  card: inScene("they sit together laughing among the clouds under the pine and the red sun, with the sheep beside them"),
  toss: inScene("they sit close together on the white cloud with the red sheep in front", {
    // Without this the model leaves a photographic face on a drawn body.
    style: "Turn everyone from the photo into the same smooth, rounded, matte 3D characters as the ones in image 1, with simplified glossy hair and soft toy-like skin, not a photograph. ",
  }),
  karrot: inScene("behind the small stall with the orange awning they hold out steaming bowls of rice cake soup, the red sheep with the scarf beside the stall"),
  line: inScene("make exactly one large die-cut sticker for each person and each animal in image 2, every one of them drawn only once, plus the round red sheep as one more sticker; spread them well"),
  apple: inScene("they hug close together, large, drawn with the same flowing gradient line"),
  linear: inScene("close together, large, in front of the ringed sun and the hairline mountains"),
};

export const promptFor = (look: PaintedLook): string => PROMPTS[look];
