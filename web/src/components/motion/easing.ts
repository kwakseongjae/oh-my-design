/**
 * How a published value moves, as a function of time: a curve with a length, or a spring. Pure, so that the page, the rule
 * under each word and the test read the same numbers. A spring is solved exactly; companies write it three ways.
 */
export type Spring = { stiffness: number; damping: number; mass: number } | { stiffness: number; dampingRatio: number } | { duration: number; bounce: number };
export type Move = { ms: number; ease: string } | { spring: Spring };

/** `at`: how much of the way is done after so many ms. 1 is the place it stops at; a spring may pass it. */
export interface Motion { at: (ms: number) => number; end: number }

/** CSS keywords. A utility class of the same name may be another curve (Tailwind's ease-in-out is), so a company's is written out. */
const KEYWORDS: Readonly<Record<string, string>> = { linear: "0 0 1 1", "ease-in": ".42 0 1 1", "ease-out": "0 0 .58 1" };

function curve(ease: string): (share: number) => number {
  const [x1, y1, x2, y2] = ((KEYWORDS[ease] ?? ease).match(/-?[\d.]+/g) ?? []).map(Number);
  if (y2 === undefined) throw new Error(`not a curve: ${ease}`);
  const on = (a: number, b: number, t: number) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
  return (share) => {
    let low = 0, high = 1, t = share;
    for (let i = 0; i < 30; i++) {
      const off = on(x1, x2, t) - share;
      if (Math.abs(off) < 1e-6) break;
      if (off > 0) high = t; else low = t;
      t = (low + high) / 2;
    }
    return on(y1, y2, t);
  };
}

/** A spring is taken to have arrived when it stays this close to its place. */
const NEAR = 0.0015;

function sprung(spring: Spring): Motion {
  // Apple's pair: one swing takes `duration`, and bounce is what is missing from a damping ratio of 1.
  const swing = "duration" in spring ? (2 * Math.PI) / spring.duration : Math.sqrt(spring.stiffness / ("mass" in spring ? spring.mass : 1));
  const ratio = "bounce" in spring ? 1 - spring.bounce : "dampingRatio" in spring ? spring.dampingRatio : spring.damping / (2 * Math.sqrt(spring.stiffness * spring.mass));
  const along = (s: number) => {
    if (Math.abs(ratio - 1) < 1e-4) return 1 - Math.exp(-swing * s) * (1 + swing * s);
    if (ratio < 1) {
      const turn = swing * Math.sqrt(1 - ratio * ratio);
      return 1 - Math.exp(-ratio * swing * s) * (Math.cos(turn * s) + ((ratio * swing) / turn) * Math.sin(turn * s));
    }
    const q = swing * Math.sqrt(ratio * ratio - 1), slow = q - ratio * swing, fast = -q - ratio * swing;
    return 1 + (fast * Math.exp(slow * s) - slow * Math.exp(fast * s)) / (slow - fast);
  };
  let end = 0;
  for (let ms = 0; ms < 4000; ms += 4) if (Math.abs(along(ms / 1000) - 1) > NEAR) end = ms + 4;
  return { at: (ms) => (ms <= 0 ? 0 : ms >= end ? 1 : along(ms / 1000)), end };
}

export function motionOf(move: Move): Motion {
  if ("spring" in move) return sprung(move.spring);
  const along = curve(move.ease), { ms: end } = move;
  return { at: (ms) => (ms <= 0 ? 0 : ms >= end ? 1 : along(ms / end)), end };
}

/** The first ms at which so much of the way is done. */
export function reach({ at, end }: Motion, share: number): number {
  for (let ms = 0; ms < end; ms++) if (at(ms) >= share) return ms;
  return end;
}

/** What the rules under the words speak of: when half the way is done (as a share of the time), when 90% is, and how far it goes. */
export function measure(motion: Motion) {
  let peak = 0, uneven = 0;
  for (let ms = 0; ms <= motion.end; ms++) {
    const p = motion.at(ms);
    peak = Math.max(peak, p);
    uneven = Math.max(uneven, Math.abs(p - ms / motion.end));
  }
  return { half: reach(motion, 0.5) / motion.end, ninetyMs: reach(motion, 0.9), peak, uneven, lastsMs: motion.end };
}

/** Where a thing is at `ms` when it is sent from place to place. Each leg takes over from wherever the one before it is. */
export function track(ms: number, from: number, legs: readonly (readonly [start: number, motion: Motion, to: number])[]): number {
  let place = from;
  legs.forEach(([start, motion, to], i) => {
    if (ms < start) return;
    const next = legs[i + 1]?.[0] ?? Infinity;
    place += (to - place) * motion.at(Math.min(ms, next) - start);
  });
  return place;
}
