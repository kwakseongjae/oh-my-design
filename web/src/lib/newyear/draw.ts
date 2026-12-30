/** Puts a poster (poster.ts) on a canvas. */
import { familyOf, loadFaces } from "./faces";
import type { Look } from "./looks";
import { compose, HEIGHT, isComplete, WIDTH, type MeasureType, type Poster, type Shadow, type Shape, type TextShape, type Turn, type Type } from "./poster";
import type { Words } from "./words";

type Context = CanvasRenderingContext2D;
/** The picture under the type: the model's, the halftone, or while it is being painted the sample out of focus. */
export type Picture = HTMLCanvasElement;

export function newCanvas(width: number, height: number): [HTMLCanvasElement, Context] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  // Its pixels are read back once or not at all.
  return [canvas, canvas.getContext("2d")!];
}

const fontOf = ({ faces, weight }: Type, size: number) => `${weight} ${size}px ${faces.map(familyOf).join(", ")}`;

/** Where each letter starts, at a size: kept apart by hand, since not every browser's canvas knows letter spacing. */
function placesOf(context: Context, text: string, type: Type, size: number): { chars: string[]; at: number[]; width: number } {
  context.font = fontOf(type, size);
  const chars = [...text], spacing = type.spacing * size;
  let before = "";
  const at = chars.map((char, i) => {
    const x = context.measureText(before + char).width - context.measureText(char).width + i * spacing;
    before += char;
    return x;
  });
  return { chars, at, width: context.measureText(text).width + chars.length * spacing };
}

/** Measured large and once: a line is asked for many times while it is being fitted. */
function measurer(context: Context): MeasureType {
  const known = new Map<string, number>();
  return (text, type) => {
    const key = `${type.faces}|${type.weight}|${type.spacing}|${text}`;
    let width = known.get(key);
    if (width === undefined) known.set(key, width = placesOf(context, text, type, 100).width / 100);
    return width;
  };
}

function turned(context: Context, turn: Turn | undefined, paint: () => void) {
  context.save();
  if (turn) {
    context.translate(turn.x, turn.y);
    context.rotate((turn.by * Math.PI) / 180);
    context.translate(-turn.x, -turn.y);
  }
  paint();
  context.restore();
}

/** A canvas measures shadows in its own pixels, whatever the scale. */
function cast(context: Context, shadow: Shadow | undefined, scale: number, aside = 0) {
  context.shadowColor = shadow?.color ?? "transparent";
  context.shadowBlur = (shadow?.blur ?? 0) * scale;
  context.shadowOffsetX = aside * scale;
  context.shadowOffsetY = (shadow?.y ?? 0) * scale;
}

/** Only the shadow of what `paint` paints: that itself falls outside the canvas, or its edges would be painted twice. */
function shadowOnly(context: Context, shadow: Shadow, scale: number, paint: () => void) {
  const aside = WIDTH * 3;
  context.save();
  cast(context, shadow, scale, aside);
  context.translate(-aside, 0);
  paint();
  context.restore();
}

function drawText(context: Context, { text, type, size, color, x, y, align, stroke, shadows = [], onOutline }: TextShape, scale: number) {
  const { chars, at, width } = placesOf(context, text, type, size), left = x - (align === "center" ? width / 2 : align === "right" ? width : 0);
  context.lineJoin = "miter";
  context.miterLimit = 4;
  context.lineWidth = stroke?.width ?? 0;
  context.strokeStyle = stroke?.color ?? color;
  context.fillStyle = color;
  const outline = () => stroke && chars.forEach((char, i) => context.strokeText(char, left + at[i], y));
  const letters = () => chars.forEach((char, i) => context.fillText(char, left + at[i], y));
  // The outline throws the shadow, or the letters do, onto it.
  const under = () => [...shadows].reverse().forEach((shadow) => shadowOnly(context, shadow, scale, stroke && !onOutline ? outline : letters));
  if (!onOutline) under();
  if (stroke) outline();
  if (onOutline) under();
  letters();
}

function drawShape(context: Context, shape: Shape, scale: number, sky: () => string) {
  if (shape.kind === "text") return turned(context, shape.turn, () => drawText(context, shape, scale));
  if (shape.kind === "box") {
    return turned(context, shape.turn, () => {
      const { x, y, w, h, round = 0 } = shape, [a, b, c, d] = (typeof round === "number" ? [round, round, round, round] : round).map((r) => Math.min(r, w / 2, h / 2));
      context.beginPath();
      context.moveTo(x + a, y);
      context.arcTo(x + w, y, x + w, y + h, b);
      context.arcTo(x + w, y + h, x, y + h, c);
      context.arcTo(x, y + h, x, y, d);
      context.arcTo(x, y, x + w, y, a);
      context.closePath();
      cast(context, shape.shadow, scale);
      context.fillStyle = shape.color ?? sky();
      context.fill();
      cast(context, undefined, scale);
      if (shape.border) {
        context.lineWidth = shape.border.width;
        context.strokeStyle = shape.border.color;
        context.stroke();
      }
    });
  }
  if (shape.kind === "fade") {
    const { y, h, color = sky(), from, up } = shape, ramp = context.createLinearGradient(0, up ? y + h : y, 0, up ? y : y + h);
    ramp.addColorStop(0, color);
    ramp.addColorStop(from, color);
    ramp.addColorStop(1, `${color}00`);
    context.fillStyle = ramp;
    return context.fillRect(0, y, WIDTH, h);
  }
  // A ring of 14 units, drawn 30 across.
  context.save();
  context.translate(shape.x, shape.y);
  context.scale(30 / 14, 30 / 14);
  const ring = (radius: number) => { context.beginPath(); context.arc(7, 7, radius, 0, Math.PI * 2); };
  if (shape.state === "done") {
    ring(7);
    context.fillStyle = "#5e6ad2";
    context.fill();
    context.beginPath();
    context.moveTo(4, 7.2);
    context.lineTo(6.1, 9.3);
    context.lineTo(10.2, 5);
    context.lineWidth = 1.5;
    context.strokeStyle = "#ffffff";
    context.stroke();
  } else {
    const color = shape.state === "doing" ? "#f2c94c" : "#8a8f98";
    ring(6);
    context.lineWidth = 1.6;
    context.strokeStyle = color;
    context.stroke();
    if (shape.state === "doing") {
      context.beginPath();
      context.arc(7, 7, 3.6, -Math.PI / 2, Math.PI / 2);
      context.fillStyle = color;
      context.fill();
    }
  }
  context.restore();
}

interface Sky {
  color: string;
  /** Between which parts of its height the picture shows something; 0 and 1 when it does so up to the edge. */
  start: number;
  end: number;
  /** Nothing is cut off at the left or the right. */
  apart: boolean;
}
const skies = new WeakMap<Picture, Sky>();
/** The plain ground of a picture, by its first line, and where something stands out from it. */
function skyOf(picture: Picture): Sky {
  let sky = skies.get(picture);
  if (!sky) {
    const w = 72, h = 90, [, small] = newCanvas(w, h);
    small.drawImage(picture, 0, 0, w, h);
    const { data } = small.getImageData(0, 0, w, h), at = (x: number, y: number, c: number) => data[(y * w + x) * 4 + c];
    const mean = [0, 1, 2].map((c) => { let sum = 0; for (let x = 0; x < w; x++) sum += at(x, 1, c); return Math.round(sum / w); });
    const stands = (x: number, y: number) => Math.hypot(...mean.map((value, c) => at(x, y, c) - value)) > 44;
    const rows = Array.from({ length: h }, (_, y) => { let count = 0; for (let x = 0; x < w; x++) if (stands(x, y)) count++; return count >= 3; });
    const first = rows.indexOf(true), sides = [0, w - 1].flatMap((x) => rows.map((_, y) => stands(x, y)));
    sky = { color: `#${mean.map((value) => value.toString(16).padStart(2, "0")).join("")}`, start: first < 0 ? 1 : first / h, end: (rows.lastIndexOf(true) + 1) / h, apart: sides.filter(Boolean).length < 2 };
    skies.set(picture, sky);
  }
  return sky;
}

/** The picture fills the poster's width. Moved down, it leaves a strip that its own empty top, turned over, fills. */
function drawPicture(context: Context, picture: Picture, { from, clear }: Poster) {
  const height = HEIGHT - from, scale = Math.max(WIDTH / picture.width, height / picture.height), w = picture.width * scale, h = picture.height * scale;
  if (clear?.above) return drawBetween(context, picture, { w, h, below: clear.below, above: clear.above });
  const start = clear ? skyOf(picture).start * h : 0, down = clear ? Math.max(0, Math.min(clear.below - from - start, clear.most, start)) : 0;
  context.save();
  context.imageSmoothingQuality = "high";
  context.translate((WIDTH - w) / 2, from + down);
  context.drawImage(picture, 0, 0, w, h);
  if (down) {
    context.scale(1, -1);
    // One line over the seam.
    context.drawImage(picture, 0, 0, picture.width, (down + 1) / scale, 0, -1, w, down + 1);
  }
  context.restore();
}

/**
 * Where a picture of things on one plain colour goes, so that all of them stand between two lines: moved, and made smaller if
 * they are taller than that. Cut off at the bottom it stays down there; too tall all the same, it keeps clear of the upper line,
 * where the faces are.
 */
export function between({ start, end, apart }: Omit<Sky, "color">, height: number, below: number, above: number): { size: number; y: number } {
  const size = apart && end < 1 ? Math.min(1, Math.max(0.8, (above - below) / ((end - start) * height))) : 1;
  const highest = below - start * height * size, lowest = above - end * height * size;
  return { size, y: end === 1 ? Math.max(0, highest) : Math.max(highest, Math.min(lowest, 0)) };
}

/** Its ground goes on to the poster's edges. */
function drawBetween(context: Context, picture: Picture, { w, h, below, above }: { w: number; h: number; below: number; above: number }) {
  const { size, y } = between(skyOf(picture), h, below, above), wide = w * size, tall = h * size, x = (WIDTH - wide) / 2;
  const across = [[0, 1, 0, x], [0, picture.width, x, wide], [picture.width - 1, 1, x + wide, WIDTH - x - wide]];
  const down = [[0, 1, 0, y], [0, picture.height, y, tall], [picture.height - 1, 1, y + tall, HEIGHT - y - tall]];
  context.save();
  context.imageSmoothingQuality = "high";
  // The edges first, a little longer than they need to be, so that no seam shows.
  for (const [i, j] of [[0, 0], [2, 0], [0, 2], [2, 2], [1, 0], [1, 2], [0, 1], [2, 1], [1, 1]]) {
    const [sx, sw, dx, dw] = across[i], [sy, sh, dy, dh] = down[j], lapX = i === 1 ? 0 : 1, lapY = j === 1 ? 0 : 1;
    if (dw > 0.01 && dh > 0.01) context.drawImage(picture, sx, sy, sw, sh, dx - (i === 2 ? lapX : 0), dy - (j === 2 ? lapY : 0), dw + lapX, dh + lapY);
  }
  context.restore();
}

export interface Drawing { lacking: string[]; dropped: string[] }

/**
 * Draws a poster over the whole of `canvas`. Nothing is drawn before every face it needs has come, and nothing at all when
 * one does not come (it rejects) or when `stale` says that something newer is being drawn.
 */
export async function drawPoster(canvas: HTMLCanvasElement, look: Look, words: Words, picture: Picture | null, stale: () => boolean = () => false): Promise<Drawing | null> {
  const context = canvas.getContext("2d")!, scale = canvas.width / WIDTH;
  // Which characters it takes does not depend on how wide they are, so this first go is only to know what to fetch.
  const { texts } = compose(look, words, (text) => text.length);
  if (!isComplete({ texts })) throw new Error("newyear: a character no face has");
  await Promise.all(texts.map(({ text, faces }) => loadFaces(text, faces)));
  if (stale()) return null;
  const poster = compose(look, words, measurer(context));
  context.save();
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.textBaseline = "alphabetic";
  // A Mac draws letters fatter than a phone does unless told not to (Safari listens to the page's own style instead).
  context.textRendering = "geometricPrecision";
  context.fillStyle = poster.ground;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  if (picture) drawPicture(context, picture, poster);
  for (const shape of poster.shapes) drawShape(context, shape, scale, () => (picture ? skyOf(picture).color : poster.ground));
  context.restore();
  return { lacking: poster.lacking, dropped: poster.dropped };
}
