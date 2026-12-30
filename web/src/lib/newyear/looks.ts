/**
 * The twelve looks of the New Year poster (owner, 2026-12-30), in the order they are shown. Safe for the browser:
 * what the model is told is in prompts.server.ts, how a poster is set is in poster.ts.
 */
export const LOOK_ROWS = [
  { title: "새해엔 역시", looks: ["sunrise", "gukbap", "anime", "cartoon", "momtalk", "card"] },
  { title: "이 앱 느낌으로", looks: ["toss", "karrot", "line", "apple", "linear", "baemin"] },
] as const;

export type Look = (typeof LOOK_ROWS)[number]["looks"][number];
/** 배민 is a halftone made on the visitor's own device: no photo leaves it and no model is asked. */
export type PaintedLook = Exclude<Look, "baemin">;

export const LOOKS: readonly Look[] = LOOK_ROWS.flatMap((row) => row.looks);
export const PAINTED_LOOKS = LOOKS.filter((look): look is PaintedLook => look !== "baemin");
export const isPaintedLook = (value: unknown): value is PaintedLook => PAINTED_LOOKS.includes(value as PaintedLook);

/** What can be chosen: once the event is over, only what needs no AI. */
export const rowsFor = (over: boolean): readonly { title: string; looks: readonly Look[] }[] =>
  over ? [{ title: LOOK_ROWS[1].title, looks: LOOKS.filter((look) => !isPaintedLook(look)) }] : LOOK_ROWS;

/** The name under a card, and the shorter one under a thumbnail. */
export const LOOK_NAMES: Readonly<Record<Look, { name: string; short: string }>> = {
  sunrise: { name: "근하신년", short: "근하신년" },
  gukbap: { name: "떡국집 간판", short: "떡국집" },
  anime: { name: "손그림 애니메이션", short: "애니메이션" },
  cartoon: { name: "카툰", short: "카툰" },
  momtalk: { name: "엄마 카톡", short: "엄마 카톡" },
  card: { name: "옛날 연하장", short: "연하장" },
  toss: { name: "토스 느낌", short: "토스 느낌" },
  karrot: { name: "당근 느낌", short: "당근 느낌" },
  line: { name: "라인 느낌", short: "라인 느낌" },
  apple: { name: "애플 느낌", short: "애플 느낌" },
  linear: { name: "리니어 느낌", short: "리니어 느낌" },
  baemin: { name: "배민 느낌", short: "배민 느낌" },
};
