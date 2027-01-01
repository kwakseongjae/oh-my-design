/** The companies' values (data/motion-words.json) as the page reads them, and the rule that puts each under its word. */
import data from "@/data/motion-words.json";
import { measure, motionOf, type Move, type Spring } from "./easing";

export type WordId = "glide" | "springy" | "tap" | "pop" | "melt" | "dash" | "roll" | "spin";
export interface Limits {
  halfMax?: number; halfMin?: number; peakMax?: number; peakMin?: number; ninetyMaxMs?: number; lastsMinMs?: number; unevenMax?: number;
  startScaleMax?: number; swapMin?: number; gapMinMs?: number; turnMinDeg?: number; phase?: string; only?: string;
}
export interface Value {
  id: string; company: string; system: string; use: string;
  /** What the company calls the motion, where two are put together. */
  name?: string;
  /** When the company uses it, and what it moves with it. */
  phase: string; changes: string[];
  ms?: number; ease?: string; spring?: Spring; gapMs?: number;
  /** How its opacity moves, where that is not the move above. */
  fade?: Move;
  /** A fixed part of the size under the finger; or 2px, whatever the size (basis: the length the 2px are taken from). */
  pressScale?: number; shrinkPx?: number; pushPx?: number; basis?: { widthDivisor: number; min: number };
  startScale?: number; peakScale?: number; swap?: number; turnDeg?: number;
  /** How far it goes sideways, as a share of its own width; less than 0 is to the left. */
  shift?: number;
  /** The screen behind it, and a button let go, where the company moves them by this same value. */
  behind?: "same"; release?: "same";
  /** The value that follows this one: letting go, landing, or what each item of a row does. */
  then?: string;
  token?: string; source: { kind: string; url: string }; defined?: { what: string; url: string }[]; read: string;
}

export const WORDS = data.words as { id: WordId; limits: Limits; values: string[] }[];
export const OURS = data.ours;
export type Ours = typeof OURS;
const BY_ID = new Map((data.values as unknown as Value[]).map((value) => [value.id, value]));

export function valueOf(id: string): Value {
  const value = BY_ID.get(id);
  if (!value) throw new Error(`no such value: ${id}`);
  return value;
}

/** The move itself; a value that is only a gap moves as the one that follows it. */
export function moveOf(value: Value): Move {
  if (value.spring) return { spring: value.spring };
  if (value.ms !== undefined && value.ease) return { ms: value.ms, ease: value.ease };
  if (value.gapMs !== undefined && value.then) return moveOf(valueOf(value.then));
  throw new Error(`${value.id} has no move`);
}

/** How small a button of this size gets under the finger, by the company's own rule. */
export function pressedScale(value: Value, { width, height }: { width: number; height: number } = OURS.button): number | undefined {
  if (value.pressScale) return value.pressScale;
  if (!value.basis) return undefined;
  const basis = Math.max(height, width / value.basis.widthDivisor, value.basis.min);
  // SEED takes the 2px from the length; Spectrum pushes the button 2px away from an eye that is that far off.
  return value.shrinkPx ? (basis - value.shrinkPx) / basis : value.pushPx ? basis / (basis + value.pushPx) : undefined;
}

/** Which of a word's limits a value breaks; none for every value on the page (motion.test.tsx). */
export function breaks(limits: Limits, value: Value): (keyof Limits)[] {
  const m = measure(motionOf(moveOf(value)));
  const holds: Record<keyof Limits, boolean> = {
    halfMax: m.half <= limits.halfMax!,
    halfMin: m.half >= limits.halfMin!,
    peakMax: m.peak <= limits.peakMax!,
    peakMin: m.peak > limits.peakMin!,
    ninetyMaxMs: m.ninetyMs <= limits.ninetyMaxMs!,
    lastsMinMs: m.lastsMs >= limits.lastsMinMs!,
    unevenMax: m.uneven <= limits.unevenMax!,
    startScaleMax: value.startScale !== undefined && value.startScale <= limits.startScaleMax!,
    turnMinDeg: (value.turnDeg ?? 0) >= limits.turnMinDeg!,
    phase: value.phase === limits.phase,
    only: value.changes.length === 1 && value.changes[0] === limits.only,
    // One or the other: it changes places with the one before it, or comes after it.
    swapMin: (value.swap ?? 0) >= limits.swapMin! || (value.gapMs ?? 0) >= limits.gapMinMs!,
    gapMinMs: (value.swap ?? 0) >= limits.swapMin! || (value.gapMs ?? 0) >= limits.gapMinMs!,
  };
  return (Object.keys(limits) as (keyof Limits)[]).filter((key) => !holds[key]);
}
