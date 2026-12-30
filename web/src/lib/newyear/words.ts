/**
 * The words set on the posters. Nothing here is ever sent anywhere: the page sets the type itself, after the picture has come.
 */
import type { Look } from "./looks";

/** `big` replaces the main line of the look; a line break in it is kept. `small` goes with it where the look has a second line. */
export interface Greeting {
  id: "first" | "geunha" | "parents" | "english" | "own";
  /** On the button. */
  label: string;
  big: string;
  small?: string;
}

/** The words of a look before anybody has changed them. */
const FIRST: Readonly<Record<Look, { big: string; small?: string }>> = {
  sunrise: { big: "새해 복 많이 받으세요" },
  gukbap: { big: "새해 떡국 개시", small: "나이 한 살 무료 추가" },
  anime: { big: "우리가 맞은\n첫 아침" },
  cartoon: { big: "새해다아!!" },
  momtalk: { big: "새해 복\n많이 받으세요~" },
  card: { big: "삼가 새해를\n축하드립니다" },
  toss: { big: "새해 복\n보냈어요" },
  karrot: { big: "새해 복\n나눔합니다" },
  line: { big: "새해 복 많이 받아", small: "너도! 올해도 잘 부탁해" },
  apple: { big: "복.\n역대 가장 많이." },
  linear: { big: "새해 복 많이 받으세요" },
  baemin: { big: "떡국은 곱빼기\n나이는 반 그릇", small: "새해 복 많이 받으세요" },
};

/** What the second line becomes with a greeting other than the look's own. */
const SMALL: Partial<Record<Look, Partial<Record<Greeting["id"], string>>>> = {
  gukbap: { geunha: "나이 한 살 무료 추가", parents: "나이 한 살 무료 추가", english: "나이 한 살 무료 추가", own: "나이 한 살 무료 추가" },
  toss: { geunha: "올해도 잘 부탁드립니다" },
  line: { geunha: "올해도 잘 부탁드려요", parents: "고마워, 너도 건강해", english: "You too!", own: "너도! 올해도 잘 부탁해" },
  baemin: { geunha: "올해도 잘 부탁드립니다", parents: "새해 복 많이 받으세요", english: "새해 복 많이 받으세요", own: "새해 복 많이 받으세요" },
};

/** 謹賀新年 is part of these two pictures and stays; the visitor's greeting stands beside it. */
export const HAS_HANJA: readonly Look[] = ["sunrise", "card"];

/** The greetings offered for a look, its own first. The last one is written by the visitor. */
export function greetingsFor(look: Look): Greeting[] {
  const first = FIRST[look], small = SMALL[look] ?? {};
  const offered: Greeting[] = [
    { id: "first", label: first.big.replace("\n", " "), ...first },
    { id: "geunha", label: "근하신년", big: "근하신년", small: small.geunha },
    { id: "parents", label: "엄마 아빠 건강하세요", big: "엄마 아빠\n건강하세요", small: small.parents },
    { id: "english", label: "See you next year!", big: "See you\nnext year!", small: small.english },
    { id: "own", label: "직접 쓰기", big: "", small: small.own },
  ];
  return offered.filter(({ id }) => id !== "geunha" || !HAS_HANJA.includes(look));
}

/** The lines a visitor may also change once the poster is there: what 리니어 has to do, and in 라인 the answer to the greeting. */
export const TODO = { title: "올해 할 일", labels: ["첫째 줄", "둘째 줄", "셋째 줄"], first: ["복 받기", "운동 주 3회", "여행 가기"] } as const;
export const REPLY = "답장";

/** Which looks print the names, and which the year. The page asks only for what will be printed. */
export const SHOWS_NAMES: readonly Look[] = ["toss", "card"];
export const SHOWS_YEAR: readonly Look[] = ["toss", "karrot", "line", "linear", "card", "baemin"];

export const LIMITS = { greeting: 40, names: 40, todo: 18, reply: 24 };

/** What is set on one poster. */
export interface Words {
  greeting: Greeting;
  names: readonly string[];
  year: boolean;
  extras: readonly string[];
}

/** What the visitor has chosen and typed so far. It stays when another look is made. */
export interface Typed {
  greeting: Greeting["id"];
  own: string;
  names: string;
  year: boolean;
  todo: readonly string[];
  /** Null until the visitor changes it. */
  reply: string | null;
}
export const START: Typed = { greeting: "first", own: "", names: "", year: true, todo: TODO.first, reply: null };

/** What of it goes on a poster of this look. An own greeting that is still empty leaves the look's own there. */
export function wordsOf(look: Look, { greeting, own, names, year, todo, reply }: Typed): Words {
  const offered = greetingsFor(look), chosen = offered.find(({ id }) => id === greeting) ?? offered[0];
  const set = chosen.id !== "own" ? chosen : own.trim() ? { ...chosen, big: own } : offered[0];
  return { greeting: set, names: splitNames(names), year, extras: look === "linear" ? todo : look === "line" && reply !== null ? [reply] : [] };
}

/** "지우, 태호" is two names; "지우네 가족" is one. */
export const splitNames = (typed: string): string[] => typed.split(/[,、·/]/).map((name) => name.trim()).filter(Boolean);
