import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";
import { between } from "./draw";
import { canDraw, settable, type Face } from "./faces";
import { fit } from "./fit";
import { LOOKS, LOOK_NAMES, LOOK_ROWS, type Look } from "./looks";
import { compose, HEIGHT, isComplete, WIDTH, type MeasureType, type TextShape } from "./poster";
import { greetingsFor, HAS_HANJA, LIMITS, SHOWS_NAMES, SHOWS_YEAR, START, splitNames, wordsOf, type Typed } from "./words";

/** Somewhat wider than any of the faces is. */
const measure: MeasureType = (text, { spacing }) => [...text].reduce((sum, char) => sum + (/[ -~]/.test(char) ? (char === " " ? 0.3 : 0.62) : 1) + spacing, 0);
const widthOf = ({ text, type, size }: TextShape) => measure(text, type) * size;
const leftOf = (shape: TextShape) => shape.x - (shape.align === "center" ? widthOf(shape) / 2 : shape.align === "right" ? widthOf(shape) : 0);

const poster = (look: Look, typed: Partial<Typed> = {}) => compose(look, wordsOf(look, { ...START, ...typed }), measure);
const own = (look: Look, text: string, typed: Partial<Typed> = {}) => poster(look, { greeting: "own", own: text, ...typed });
const textsOf = (look: Look, typed?: Partial<Typed>) => poster(look, typed).shapes.filter((shape): shape is TextShape => shape.kind === "text");
const wordsOn = (made: ReturnType<typeof poster>) => made.texts.map(({ text }) => text).join("|");

const AWKWARD = {
  "forty letters": "올 한 해 정말 고마웠고 내년에도 다 같이 건강하게 자주 만나요 꼭이요!!!",
  "one long word": "건강행복사랑가득한정미년새해되시길바랍니다사랑해요모두들정말로고마워요건강하세요진짜",
  "one letter": "복",
  "rare syllables": "뷁햏쀍 믜뿽",
  "loose letters": "ㅋㅋㅋㅋ ㅠㅠ ㅎㅎ",
  "marks a phone types": "“새해”… ‘복’ — 많이～！",
  "emoji and hanja": "🎉새해🐑 福 많이❤️👨‍👩‍👧",
  "English and numbers": "HAPPY NEW YEAR 2027!!! WWWWWWWWWWWWWWWW",
  "only spaces": "        ",
  "nothing a face has": "🎉🎉🎉",
};

describe("the twelve looks", () => {
  it("are the owner's two rows of six", () => {
    expect(LOOK_ROWS.map(({ title, looks }) => [title, ...looks.map((look) => LOOK_NAMES[look].name)])).toEqual([
      ["새해엔 역시", "근하신년", "떡국집 간판", "손그림 애니메이션", "카툰", "엄마 카톡", "옛날 연하장"],
      ["이 앱 느낌으로", "토스 느낌", "당근 느낌", "라인 느낌", "애플 느낌", "리니어 느낌", "배민 느낌"],
    ]);
  });
  it.each(LOOKS)("%s says where it was made, and that AI drew it if AI did", (look) => {
    const said = wordsOn(poster(look));
    expect(said).toContain("oh-my-design.kr/2027");
    expect(said.includes("AI로 그린 그림")).toBe(look !== "baemin");
  });
  /** Over the picture, on black or on white, whichever is worse; a box without a colour takes the picture's own. */
  const GROUND: Partial<Record<Look, string>> = { toss: "#2f7df6", karrot: "#feede7", line: "#02c446", apple: "#f4f4f6", linear: "#08090a", baemin: "#0cefd3" };
  it.each(LOOKS)("%s: that line can be read, 4.5 to 1", (look) => {
    const { shapes } = poster(look), at = shapes.findIndex((shape) => shape.kind === "text" && shape.text.includes("oh-my-design.kr/2027")), line = shapes[at] as TextShape;
    const under = shapes.slice(0, at).findLast((shape) => shape.kind === "box" && shape.x <= leftOf(line) && shape.x + shape.w >= leftOf(line) + widthOf(line) && shape.y < line.y && shape.y + shape.h > line.y);
    const color = under?.kind === "box" ? under.color : undefined, [r, g, b, a] = color?.startsWith("rgba") ? color.match(/[\d.]+/g)!.map(Number) : [];
    const mixed = (behind: number) => `#${[r, g, b].map((v) => Math.round(v * a + behind * (1 - a)).toString(16).padStart(2, "0")).join("")}`;
    const grounds = a === undefined ? [color ?? GROUND[look]!] : [mixed(0), mixed(255)];
    for (const ground of grounds) expect(contrastRatio(line.color, ground), `${line.color} on ${ground}`).toBeGreaterThanOrEqual(4.5);
  });
  it.each(LOOKS)("%s without the year says it nowhere but in the address", (look) => {
    if (!SHOWS_YEAR.includes(look)) return;
    const said = wordsOn(poster(look, { year: false })).replaceAll("oh-my-design.kr/2027", "");
    expect(said).not.toMatch(/2027|정미년|붉은 양/);
  });
  it.each(LOOKS)("%s prints the names and the year only where the page asks for them", (look) => {
    const names = { names: "가온, 나래" };
    expect(/가온.*나래/.test(wordsOn(poster(look, names)))).toBe(SHOWS_NAMES.includes(look));
    expect(wordsOn(poster(look, { year: true })) !== wordsOn(poster(look, { year: false }))).toBe(SHOWS_YEAR.includes(look));
  });
});

describe("every greeting on every look", () => {
  const cases = LOOKS.flatMap((look) => [
    ...greetingsFor(look).map(({ id, label }) => [look, label, { greeting: id }] as const),
    ...Object.entries(AWKWARD).map(([name, text]) => [look, name, { greeting: "own", own: text.slice(0, LIMITS.greeting), names: text.slice(0, LIMITS.names), reply: text.slice(0, LIMITS.reply), todo: [1, 2, 3].map(() => text.slice(0, LIMITS.todo)) }] as const),
  ]);
  it.each(cases)("%s, %s: nothing leaves the poster, and a face of ours has every letter", (look, _, typed) => {
    const made = poster(look, typed);
    expect(isComplete(made)).toBe(true);
    for (const shape of made.shapes) {
      if (shape.kind !== "text") continue;
      expect(shape.size).toBeGreaterThan(12);
      expect(leftOf(shape)).toBeGreaterThanOrEqual(0);
      expect(leftOf(shape) + widthOf(shape)).toBeLessThanOrEqual(WIDTH);
      expect(shape.y - shape.size * 0.75).toBeGreaterThanOrEqual(0);
      expect(shape.y).toBeLessThanOrEqual(HEIGHT);
    }
  });
  it.each(LOOKS)("%s keeps a long greeting above the people", (look) => {
    const made = own(look, AWKWARD["forty letters"]), said = new Set(AWKWARD["forty letters"].split(" ").filter((word) => word.length > 1));
    const lines = made.shapes.filter((shape): shape is TextShape => shape.kind === "text" && shape.text.split(" ").some((word) => said.has(word)));
    expect(lines.length).toBeGreaterThan(0);
    // Where the picture cannot move, its people start no higher than this in the approved samples.
    const below = made.clear?.below ?? (look === "baemin" ? made.from : 440);
    for (const line of lines) expect(line.y).toBeLessThan(below);
  });
});

describe("라인's stickers stand between the bubbles and the last line", () => {
  const at = (start: number, end: number, apart = true) => {
    const { size, y } = between({ start: start / 1350, end: end / 1350, apart }, 1350, 364, 1278);
    return { size, from: Math.round(y + start * size), to: Math.round(y + end * size) };
  };
  it("where they are when they fit, moved when they do not", () => {
    expect(at(390, 1125)).toEqual({ size: 1, from: 390, to: 1125 });
    expect(at(300, 1100)).toEqual({ size: 1, from: 364, to: 1164 });
    expect(at(410, 1300)).toEqual({ size: 1, from: 388, to: 1278 });
  });
  it("smaller when they are too tall, but not when one is cut off at a side", () => {
    expect(at(360, 1330)).toMatchObject({ from: 364, to: 1278 });
    expect(at(360, 1330, false)).toMatchObject({ size: 1, from: 364 });
  });
  it("one that is cut off below stays at the lower edge", () => expect(at(405, 1350)).toEqual({ size: 1, from: 405, to: 1350 }));
});

describe("the faces", () => {
  it("know which syllables they lack", () => {
    for (const face of ["pretendard", "lineseed", "gowun"] satisfies Face[]) expect([..."뷁햏쀍힣가"].every((char) => canDraw(face, char))).toBe(true);
    expect(canDraw("jua", "햏")).toBe(false);
    expect(canDraw("yuji", "가")).toBe(false);
  });
  it("change for the whole line, not for one letter of it, and say so", () => {
    const made = own("momtalk", "햏 새해");
    expect(made.lacking).toEqual(["햏"]);
    expect(made.texts.find(({ text }) => text.includes("새해"))?.faces).toEqual(["pretendard"]);
  });
  it("leave out what none of them has, and say so", () => {
    const { text, dropped } = settable("🎉새해 👨‍👩‍👧 복 福", ["pretendard"]);
    expect(text).toBe("새해 복");
    expect(dropped).toEqual(["🎉", "👨‍👩‍👧", "福"]);
  });
  it("read letters that came in pieces, as a Mac's file names do", () => {
    expect(settable("새해".normalize("NFD"), ["jua"]).text).toBe("새해");
  });
});

describe("a line that is too long", () => {
  const box = { w: 10, h: 100, max: [10], lineHeight: 1, lines: 3 };
  it("breaks between words, evenly", () => {
    expect(fit("새해 복 많이 받으세요", { ...box, w: 60, max: [12], lines: 2 }, (text) => [...text].length).lines).toEqual(["새해 복", "많이 받으세요"]);
  });
  it("keeps the break somebody chose", () => {
    expect(fit("새해\n복", { ...box, w: 100 }, (text) => [...text].length).lines).toEqual(["새해", "복"]);
  });
  it("never starts a line with a closing mark", () => {
    const { lines } = fit("가나다라마바사아자차카타!!!!", box, (text) => [...text].length);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.some((line) => /^[!,.?~]/.test(line))).toBe(false);
  });
});

describe("the words", () => {
  it.each(LOOKS)("%s: an own greeting not yet written leaves the look's own there", (look) => {
    for (const nothing of ["", "   "]) expect(wordsOf(look, { ...START, greeting: "own", own: nothing }).greeting).toEqual(greetingsFor(look)[0]);
  });
  it("謹賀新年 stays on its two looks, which do not offer it again in Hangul", () => {
    for (const look of LOOKS) {
      expect(greetingsFor(look).some(({ id }) => id === "geunha")).toBe(!HAS_HANJA.includes(look));
      expect([...own(look, "안녕").texts.map(({ text }) => text).join("")].includes("謹")).toBe(HAS_HANJA.includes(look));
    }
  });
  it("a greeting chosen for one look is offered by the next, or its own stands there", () => {
    expect(wordsOf("card", { ...START, greeting: "geunha" }).greeting.id).toBe("first");
    expect(wordsOf("karrot", { ...START, greeting: "geunha" }).greeting.big).toBe("근하신년");
  });
  it("names are told apart by commas, or by spaces when there are none", () => {
    expect(splitNames("지우, 태호 ,서연")).toEqual(["지우", "태호", "서연"]);
    expect(splitNames("")).toEqual([]);
  });
  it("라인's answer can be changed, and taken away", () => {
    expect(textsOf("line", { reply: "그래 고마워" }).some(({ text }) => text === "그래 고마워")).toBe(true);
    expect(textsOf("line", { reply: "" }).some(({ text }) => text.includes("부탁해"))).toBe(false);
  });
});
