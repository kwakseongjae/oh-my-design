/**
 * How each poster is set: from the words to a list of shapes, without a canvas (draw.ts puts them on one). The numbers are
 * those of the approved samples (owner, 2026-12-30), at 1080 x 1350.
 */
import { canDraw, settable, type Face } from "./faces";
import { fit, type Box } from "./fit";
import type { Look } from "./looks";
import type { Words } from "./words";

export const WIDTH = 1080, HEIGHT = 1350;

/** A kind of type: its faces by name, first one first. Letter spacing is in em. */
export interface Type { faces: readonly Face[]; weight: number; spacing: number }
/** Width of a text in a type at size 1, letter spacing included. */
export type MeasureType = (text: string, type: Type) => number;

export interface Shadow { y: number; blur: number; color: string }
/** Leaning by so many degrees about a point. */
export interface Turn { by: number; x: number; y: number }
export interface TextShape {
  kind: "text"; text: string; type: Type; size: number; color: string;
  /** Of the baseline, and of the left end unless `align` says otherwise. */
  x: number; y: number; align?: "center" | "right";
  stroke?: { width: number; color: string };
  /** The first is in front. They lie under the outline, or on it. */
  shadows?: readonly Shadow[]; onOutline?: boolean;
  turn?: Turn;
}
export interface BoxShape {
  kind: "box"; x: number; y: number; w: number; h: number;
  /** Left out, here and for a fade: the picture's own ground. */
  color?: string;
  /** Of the corners, from the upper left one, clockwise. */
  round?: number | readonly [number, number, number, number];
  border?: { width: number; color: string }; shadow?: Shadow; turn?: Turn;
}
/** A colour over the whole width that is full until `from` (part of the height) and gone at the end; `up`: the other way round. */
export interface FadeShape { kind: "fade"; y: number; h: number; color?: string; from: number; up?: boolean }
/** The ring before a thing to do, 30 across. */
export interface MarkShape { kind: "mark"; x: number; y: number; state: "done" | "doing" | "todo" }
export type Shape = TextShape | BoxShape | FadeShape | MarkShape;

export interface Poster {
  /** Behind the picture, where it does not reach. */
  ground: string;
  /** Where the picture stands, from which line down. */
  from: number;
  /** What is behind the type and in front of the picture, and the type. */
  shapes: Shape[];
  /** The picture may move down so that what it shows starts below this line, by no more than `most`; given `above`, it ends above that one too. Not given: it stays. */
  clear?: { below: number; most: number; above?: number };
  /** Every word on it, by faces: what must have come before it is drawn. */
  texts: { text: string; faces: readonly Face[] }[];
  /** Said to the visitor: set in another face because of these syllables; left out because no face has them. */
  lacking: string[];
  dropped: string[];
}

/** Where a line of a height stands: half of what is left over is above it, as in CSS. Ascent and descent are those the faces state. */
const METRICS: Readonly<Record<Face, readonly [number, number]>> = {
  pretendard: [0.952, 0.241], lineseed: [1.05, 0.274], gowun: [1.16, 0.288], blackhan: [0.79, 0.21], dohyeon: [0.8, 0.2], jua: [0.8, 0.2], inter: [0.969, 0.241], yuji: [1.16, 0.288],
};
const baseline = (faces: readonly Face[], size: number, lineHeight: number) => {
  const [up, down] = METRICS[faces[0]];
  return (lineHeight * size + (up - down) * size) / 2;
};

const pretendard = (weight: number, spacing: number): Type => ({ faces: ["pretendard"], weight, spacing });
const plain = (face: Face, spacing: number): Type => ({ faces: [face], weight: 400, spacing });
const linear = (weight: number, spacing: number): Type => ({ faces: ["inter", "pretendard"], weight, spacing });

const YEAR = "2027 정미년, 붉은 양의 해";
const ADDRESS = "oh-my-design.kr/2027";
const MADE_BY_AI = `AI로 그린 그림 · ${ADDRESS}`;

export function compose(look: Look, words: Words, measureType: MeasureType): Poster {
  const { greeting, names, year, extras } = words, english = greeting.id === "english";
  const shapes: Shape[] = [], texts: Poster["texts"] = [];
  const lacking = new Set<string>(), dropped = new Set<string>();
  let clear: Poster["clear"];

  /** A text somebody typed, in the look's face or, when that lacks a syllable, all of it in Pretendard. */
  const typed = (text: string, type: Type): { text: string; type: Type } => {
    const set = settable(text, type.faces);
    set.lacking.forEach((char) => lacking.add(char));
    set.dropped.forEach((char) => dropped.add(char));
    return { text: set.text, type: set.faces === type.faces ? type : { ...type, faces: set.faces, weight: 800 } };
  };
  const text = (words: string, type: Type, at: Omit<TextShape, "kind" | "text" | "type" | "y"> & { top: number; lineHeight?: number }) => {
    if (!words) return;
    const { top, lineHeight = 1, ...rest } = at;
    texts.push({ text: words, faces: type.faces });
    shapes.push({ kind: "text", text: words, type, ...rest, y: top + baseline(type.faces, at.size, lineHeight) });
  };
  /** One line that becomes smaller when it is too long. */
  const line = (words: string, type: Type, width: number, at: Parameters<typeof text>[2]) => {
    const size = Math.min(at.size, width / Math.max(measureType(words, type), 0.01));
    text(words, type, { ...at, size, top: at.top + (at.size - size) * (at.lineHeight ?? 1) / 2 });
    return size;
  };
  /** The greeting in its box, from `top` down. Answers where it ends. */
  const title = (set: { text: string; type: Type }, box: Box, at: { x: number; top: number; middle?: boolean } & Pick<TextShape, "color" | "align" | "shadows" | "onOutline"> & { stroke?: { width: number; color: string } }) => {
    if (!set.text) return at.top;
    const { lines, size } = fit(set.text, box, (part) => measureType(part, set.type));
    const { top, middle, stroke, ...rest } = at, height = lines.length * size * box.lineHeight, first = middle ? top + (box.h - height) / 2 : top;
    // The outline goes with the size of the letters.
    lines.forEach((one, i) => text(one, set.type, { ...rest, stroke: stroke && { ...stroke, width: stroke.width * size }, size, lineHeight: box.lineHeight, top: first + i * size * box.lineHeight }));
    return first + height;
  };
  /** The line that says who drew it, on a ground of its own where the picture is busy. */
  const footer = (color: string, ground: string, type = pretendard(500, -0.01), bottom = 26, [padX, padY, round] = [16, 9, 10]) => {
    const w = measureType(MADE_BY_AI, type) * 22 + padX * 2, h = 22 + padY * 2, y = HEIGHT - bottom - 22;
    shapes.push({ kind: "box", x: (WIDTH - w) / 2, y: y - padY, w, h, round, color: ground });
    text(MADE_BY_AI, type, { x: WIDTH / 2, top: y, size: 22, align: "center", color });
  };

  const big = greeting.big, small = greeting.small ?? "";
  let ground = "#ffffff", from = 0;
  switch (look) {
    case "toss": {
      ground = "#2f7df6";
      const pale = "#d6e6ff", white = "#ffffff";
      if (year) text(english ? "Happy New Year 2027" : YEAR, pretendard(600, -0.02), { x: 64, top: 62, size: 36, color: pale });
      const credit = measureType(MADE_BY_AI, pretendard(500, -0.01)) * 22;
      shapes.push({ kind: "box", x: WIDTH - 64 - credit - 14, y: 62, w: credit + 28, h: 38, round: 10, color: "#1a57c0" });
      text(MADE_BY_AI, pretendard(500, -0.01), { x: WIDTH - 64, top: 70, size: 22, align: "right", color: pale });
      let bottom = title(typed(big, pretendard(800, -0.045)), { w: 960, h: small ? 200 : 326, max: [142], lineHeight: 1.14, lines: small ? 1 : 3 }, { x: 58, top: 122, color: white });
      if (small) { text(small, pretendard(700, -0.03), { x: 58, top: bottom - 6, size: 74, lineHeight: 1.5, color: white }); bottom += 105; }
      clear = { below: bottom + 40, most: 120 };
      shapes.push({ kind: "box", x: 48, y: 1148, w: 984, h: 158, round: 40, color: white, shadow: { y: 18, blur: 50, color: "rgba(8,40,110,.28)" } });
      const senders = typed(names.join(" · "), pretendard(500, -0.02)), get = english ? "Get" : "받기", button = measureType(get, pretendard(700, -0.02)) * 34 + 84;
      if (senders.text) line(senders.text, senders.type, 984 - 74 - button - 30, { x: 88, top: 1181, size: 28, color: "#6b7684" });
      text(english ? "2,027 lucks" : "복 2,027개", pretendard(800, -0.035), { x: 88, top: senders.text ? 1225 : 1202, size: 50, color: "#191f28" });
      shapes.push({ kind: "box", x: 998 - button, y: 1183, w: button, h: 88, round: 24, color: "#3182f6" });
      text(get, pretendard(700, -0.02), { x: 998 - button / 2, top: 1183, size: 34, lineHeight: 88 / 34, align: "center", color: white });
      break;
    }
    case "karrot": {
      ground = "#feede7";
      const set = typed(big, pretendard(800, -0.045)), box: Box = { w: 956, h: 315, max: [138], lineHeight: 1.14, lines: 3 };
      const notice = measureType(MADE_BY_AI, pretendard(500, -0.01)) * 22;
      // The line at the upper right stands beside the first line of the greeting; a long one goes below it.
      const { lines, size } = fit(set.text, box, (part) => measureType(part, set.type));
      const beside = measureType(lines[0], set.type) * size < WIDTH - 62 - notice - 30 - 62;
      const bottom = title(set, beside ? box : { ...box, h: 270 }, { x: 62, top: beside ? 60 : 104, color: "#1a1c20" });
      text(`우리 동네 · 1월 1일${year ? " · 붉은 양의 해" : ""}`, pretendard(500, -0.02), { x: 68, top: bottom + 21, size: 36, color: "#868b94" });
      shapes.push({ kind: "box", x: WIDTH - 62 - notice - 14, y: 62, w: notice + 28, h: 38, round: 10, color: ground });
      text(MADE_BY_AI, pretendard(500, -0.01), { x: WIDTH - 62, top: 70, size: 22, align: "right", color: "#7f6250" });
      clear = { below: bottom + 21 + 36 + 24, most: 200 };
      break;
    }
    case "line": {
      ground = "#01c350";
      const bubble = (set: { text: string; type: Type }, size: number, top: number, pad: readonly [number, number, number], mine: boolean) => {
        const inner = WIDTH - 104 - pad[1] * 2, one = Math.min(size, inner / Math.max(measureType(set.text, set.type), 0.01));
        // Two lines once one would be small.
        const two = one < size * 0.66 ? fit(set.text, { w: inner, h: size * 1.6, max: [0, size * 0.72], lineHeight: 1.22, lines: 2 }, (part) => measureType(part, set.type)) : undefined;
        const lines = two && two.size > one ? two.lines : [set.text], used = two && two.size > one ? two.size : one, step = lines.length > 1 ? 1.22 : 1;
        const w = Math.max(...lines.map((part) => measureType(part, set.type))) * used + pad[1] * 2, h = lines.length * used * step + pad[0] + pad[2], x = mine ? WIDTH - 52 - w : 52;
        shapes.push({ kind: "box", x, y: top, w, h, round: mine ? [54, 14, 54, 54] : [14, 54, 54, 54], color: mine ? "#1e1e1e" : "#ffffff" });
        lines.forEach((part, i) => text(part, set.type, { x: x + pad[1], top: top + pad[0] + i * used * step, size: used, lineHeight: step, color: mine ? "#ffffff" : "#000000" }));
        return { bottom: top + h, x };
      };
      const seed = plain("lineseed", -0.03), said = typed(big.replace("\n", " "), seed), reply = typed(extras[0] ?? small, seed);
      let bottom = said.text ? bubble(said, 74, 56, [34, 42, 32], false).bottom : 56;
      if (reply.text) {
        const answer = bubble(reply, 62, bottom + 24, [32, 40, 30], true);
        bottom = answer.bottom;
        if (answer.x > 330) for (const [i, note] of ["읽음", "오전 12:00"].entries()) text(note, plain("lineseed", 0), { x: 302, top: bottom - 72 + i * 32.4, size: 24, lineHeight: 1.35, align: "right", color: "#d2ffe3" });
      }
      const foot = `${year ? "2027 붉은 양의 해 · " : ""}${MADE_BY_AI}`, w = measureType(foot, plain("lineseed", -0.01)) * 22 + 32;
      // Seen only when a sticker is cut off by the lower edge.
      shapes.push({ kind: "box", x: (WIDTH - w) / 2, y: HEIGHT - 62, w, h: 40, round: 20 });
      text(foot, plain("lineseed", -0.01), { x: WIDTH / 2, top: HEIGHT - 52, size: 22, align: "center", color: "#003816" });
      clear = { below: bottom + 20, most: 120, above: HEIGHT - 72 };
      break;
    }
    case "apple": {
      ground = "#f4f4f6";
      const set = typed(big, pretendard(700, -0.045)), box: Box = { w: 960, h: 255, max: [118], lineHeight: 1.08, lines: 3 };
      const { lines, size } = fit(set.text, box, (part) => measureType(part, set.type)), slack = box.h - lines.length * size * box.lineHeight;
      // The picture fades out below, behind the last line.
      shapes.push({ kind: "fade", y: HEIGHT * 0.88, h: HEIGHT * 0.12, from: 0.25, up: true });
      const bottom = title(set, box, { x: WIDTH / 2, top: 92 + slack * 0.455, align: "center", color: "#1d1d1f" });
      text("새해 복 많이 받으세요.*", pretendard(500, -0.025), { x: WIDTH / 2, top: bottom + 29, size: 42, align: "center", color: "#6e6e73" });
      const foot = `* 복의 양은 사람에 따라 다를 수 있습니다. ${MADE_BY_AI}`, w = measureType(foot, pretendard(500, -0.01)) * 22 + 28;
      shapes.push({ kind: "box", x: (WIDTH - w) / 2, y: HEIGHT - 60, w, h: 38, round: 10, color: ground });
      text(foot, pretendard(500, -0.01), { x: WIDTH / 2, top: HEIGHT - 52, size: 22, align: "center", color: "#6e6e73" });
      clear = { below: bottom + 29 + 42 + 40, most: 140 };
      break;
    }
    case "linear": {
      ground = "#030306";
      shapes.push({ kind: "fade", y: 0, h: 520, color: "#08090a", from: 0.7 });
      const grey = "#8a8f98", dim = "#62666d";
      if (year) {
        text("2027", linear(510, -0.01), { x: 64, top: 66, size: 26, color: grey });
        const at = 64 + measureType("2027 ", linear(510, -0.01)) * 26, after = at + measureType("/ ", linear(510, -0.01)) * 26;
        text("/", linear(510, -0.01), { x: at, top: 66, size: 26, color: dim });
        text("정미년, 붉은 양의 해", pretendard(500, -0.01), { x: after, top: 66, size: 26, color: grey });
      }
      text(MADE_BY_AI, linear(500, -0.01), { x: WIDTH - 64, top: 68, size: 22, align: "right", color: grey });
      title(typed(big.replace("\n", " "), linear(600, -0.045)), { w: 950, h: 100, max: [92], lineHeight: 1.08, lines: 2 }, { x: 61, top: 122, middle: true, color: "#f7f8f8" });
      const states = [["done", "완료"], ["doing", "진행 중"], ["todo", "할 일"]] as const;
      states.forEach(([state, label], i) => {
        const y = 262 + i * 68, todo = typed(extras[i] ?? "", linear(510, -0.02));
        shapes.push({ kind: "box", x: 64, y, w: WIDTH - 128, h: 1.5, color: "#23252a" }, { kind: "mark", x: 64, y: y + 20, state });
        line(todo.text, todo.type, 740, { x: 114, top: y + 1, size: 32, lineHeight: 67 / 32, color: "#d0d6e0" });
        text(label, linear(510, -0.02), { x: WIDTH - 64, top: y + 1, size: 26, lineHeight: 67 / 26, align: "right", color: grey });
      });
      clear = { below: 494, most: 220 };
      break;
    }
    case "baemin": {
      ground = "#0cefd3";
      from = 560;
      const ink = "#1b1b1b", type = plain("dohyeon", -0.05);
      const set = typed(big, type), box: Box = { w: 985, h: 437, max: [330, 206], lineHeight: 1.06, lines: 3 };
      const one = fit(set.text, box, (part) => measureType(part, set.type)).lines.length === 1;
      title(set, one ? { ...box, lineHeight: 1.3, lines: 1 } : box, { x: 50, top: 48, middle: true, color: ink });
      const sub = typed(`${year ? "2027 붉은 양의 해, " : ""}${small}`, plain("dohyeon", 0));
      line(sub.text, sub.type, 960, { x: 60, top: 492, size: 40, color: ink });
      const w = measureType(ADDRESS, plain("dohyeon", -0.01)) * 26 + 44;
      shapes.push({ kind: "box", x: WIDTH - w, y: HEIGHT - 57, w, h: 57, color: ground });
      text(ADDRESS, plain("dohyeon", -0.01), { x: WIDTH - w + 22, top: HEIGHT - 41, size: 26, color: ink });
      break;
    }
    case "sunrise": {
      ground = "#c4160e";
      const cream = "#ffe9b8";
      text("謹賀新年", plain("yuji", -0.02), { x: WIDTH / 2, top: 58, size: 206, align: "center", color: cream, shadows: [{ y: 4, blur: 0, color: "#a3120c" }, { y: 10, blur: 26, color: "rgba(110,8,4,.5)" }] });
      title(typed(big.replace("\n", " "), plain("gowun", 0)), { w: 940, h: 128, max: [greeting.id === "first" ? 50 : 60, 46], lineHeight: 1.4, lines: 2 }, { x: WIDTH / 2, top: 284, align: "center", color: "#fff8e6", stroke: { width: 0.18, color: "#94180e" } });
      footer(cream, "rgba(94,10,6,.72)");
      break;
    }
    case "gukbap": {
      ground = "#fbe6b8";
      const cream = "#fff6da", dark = "#2a1710";
      title(typed(big.replace("\n", " "), plain("blackhan", -0.03)), { w: 980, h: 160, max: [158, 80], lineHeight: 1, lines: 2 }, { x: WIDTH / 2, top: 42, middle: true, align: "center", color: "#c81f14", stroke: { width: 0.076, color: cream }, shadows: [{ y: 7, blur: 0, color: dark }], onOutline: true });
      const w = measureType(small, plain("blackhan", 0)) * 40 + 36;
      shapes.push({ kind: "box", x: 50, y: 210, w, h: 64, round: 8, color: dark });
      text(small, plain("blackhan", 0), { x: 68, top: 223, size: 40, color: cream });
      footer(cream, "rgba(42,23,16,.82)");
      break;
    }
    case "anime": {
      ground = "#4f8fdc";
      const bottom = title(typed(big, plain("gowun", -0.05)), { w: 780, h: 236, max: [130, 96], lineHeight: 1.22, lines: 3 }, { x: 66, top: 62, color: "#ffffff", shadows: [{ y: 2, blur: 14, color: "rgba(20,60,130,.55)" }] });
      text("2027년 1월 1일", plain("gowun", -0.02), { x: 70, top: bottom + 16, size: 34, color: "#17396b" });
      footer("#ffffff", "rgba(20,40,80,.72)");
      break;
    }
    case "cartoon": {
      ground = "#ffe000";
      const set = typed(big.replace("\n", " "), plain("blackhan", -0.04));
      title(set, { w: 860, h: 216, max: [214, 104], lineHeight: 1, lines: 2 }, { x: WIDTH / 2, top: 34, middle: true, align: "center", color: "#ffffff", stroke: { width: 0.1215, color: "#111111" } });
      // The whole block leans, about its middle.
      for (const shape of shapes) if (shape.kind === "text") shape.turn = { by: -3, x: WIDTH / 2, y: 141 };
      const bleat = "메에에~", w = measureType(bleat, plain("dohyeon", 0)) * 46 + 52, turn = { by: 5, x: 830 + w / 2, y: 1052 };
      shapes.push({ kind: "box", x: 833, y: 1013, w: w - 6, h: 78, round: 37, color: "#ffffff", border: { width: 6, color: "#111111" }, turn });
      text(bleat, plain("dohyeon", 0), { x: 830 + w / 2, top: 1030, size: 46, align: "center", color: "#111111", turn });
      footer("#ffe600", "#111111");
      break;
    }
    case "momtalk": {
      ground = "#f0b6d6";
      const white = "#ffffff";
      title(typed(big, plain("jua", -0.03)), { w: 980, h: 288, max: [170, 128], lineHeight: 1.12, lines: 3 }, { x: WIDTH / 2, top: 52, align: "center", color: "#ff2e88", stroke: { width: 0.125, color: white }, shadows: [{ y: 6, blur: 8, color: "rgba(160,40,120,.45)" }] });
      text("건강이 최고입니다 사랑합니다♡", plain("jua", 0), { x: WIDTH / 2, top: HEIGHT - 146, size: 60, align: "center", color: "#7a2bd0", stroke: { width: 12, color: white }, shadows: [{ y: 4, blur: 6, color: "rgba(120,40,160,.4)" }] });
      footer("#8a3a78", "rgba(255,255,255,.86)");
      break;
    }
    case "card": {
      ground = "#f0cfa5";
      const ink = "#201a16", batang = plain("gowun", -0.03);
      [..."謹賀新年"].forEach((char, i) => text(char, plain("yuji", 0), { x: WIDTH - 86 - 58, top: 49 + i * 116, size: 116, align: "center", color: ink }));
      const bottom = title(typed(big, batang), { w: 760, h: greeting.id === "first" ? 156 : 190, max: greeting.id === "first" ? [52] : [72, 62], lineHeight: 1.5, lines: 3 }, { x: 70, top: 84, color: ink });
      const info = [`${year ? "2027 정미년 " : ""}새해 아침`, names.join(" ")].filter(Boolean).map((one) => typed(one, plain("gowun", -0.02)));
      const widths = info.map(({ text: one, type }, i) => measureType(one, type) * line(one, type, 640, { x: 70, top: bottom + 28 + i * 48, size: 32, lineHeight: 1.5, color: "#6a4a35" }));
      const seal = Math.max(392, 70 + Math.max(...widths) + 27), top = bottom + 42, turn = { by: -3, x: seal + 37, y: top + 37 };
      shapes.push({ kind: "box", x: seal, y: top, w: 74, h: 74, round: 10, color: "#c8331f", turn });
      text("福", plain("yuji", 0), { x: seal + 37, top, size: 52, lineHeight: 72 / 52, align: "center", color: "#fbe9d2", turn });
      footer("#3b2a20", "rgba(244,222,190,.86)", plain("gowun", -0.01), 24, [16, 8, 9]);
      clear = { below: bottom + 28 + info.length * 48 + 16, most: 90 };
      break;
    }
  }
  return { ground, from, shapes, clear, texts, lacking: [...lacking], dropped: [...dropped] };
}

/** Every character of a poster can be drawn by one of the faces it is set in. */
export const isComplete = ({ texts }: Pick<Poster, "texts">): boolean =>
  texts.every(({ text, faces }) => [...text].every((char) => faces.some((face) => canDraw(face, char))));
