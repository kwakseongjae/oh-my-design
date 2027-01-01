/**
 * Moves one word and its picture, company after company, for as long as they are on the screen. Everything drawn is a
 * function of the time in the turn, so nothing drifts and any moment can be drawn alone. The pieces are found by data-part;
 * their place without a style is their place at rest, which is what a page without scripts, or with less motion, shows.
 */
import { motionOf, reach, track, type Motion } from "./easing";
import type { Play } from "./rows";
import type { Ours, WordId } from "./values";

interface Turn { move: Motion; then?: Motion; fade: Motion; over: number; gapMs?: number; startScale: number; peakScale?: number; pressScale: number; shift?: number; turnDeg: number; length: number }
type Draw = (ms: number, turn: Turn) => void;

/* ---------- one clock ---------- */
const frames = new Set<(now: number) => void>();
let waiting = 0;
function tick(now: number) {
  for (const frame of frames) frame(now);
  waiting = frames.size ? requestAnimationFrame(tick) : 0;
}
/** No frame counts for more than this, however long the last one took. */
const LONGEST = 100;
/** Calls back before every paint, with the ms it has been running, until it is told to stop. */
function everyFrame(draw: (ms: number) => void): () => void {
  let ms = 0, last: number | undefined;
  const frame = (now: number) => { ms += Math.min(now - (last ?? now), LONGEST); last = now; draw(ms); };
  // A tab that hides or comes back forgets the frame before, so that the first one after it adds nothing.
  const forget = () => { last = undefined; };
  frames.add(frame);
  document.addEventListener("visibilitychange", forget);
  waiting ||= requestAnimationFrame(tick);
  return () => {
    frames.delete(frame);
    document.removeEventListener("visibilitychange", forget);
  };
}

/* ---------- one switch ---------- */
const told = new Set<() => void>();
let stopped = false;
/** Whether someone stopped the whole page (stop-all.tsx). Every word then rests as it does for people who want less motion. */
export const switchOff = {
  get: () => stopped,
  flip() { stopped = !stopped; for (const tell of told) tell(); },
  watch(tell: () => void) { told.add(tell); return () => void told.delete(tell); },
};

/* ---------- drawing ---------- */
const soft = motionOf({ ms: 160, ease: "ease-out" }), quick = motionOf({ ms: 180, ease: "ease-in" }), hand = motionOf({ ms: 260, ease: "cubic-bezier(.3, 0, .2, 1)" });
const part = (root: HTMLElement, name: string) => [...root.querySelectorAll<HTMLElement>(`[data-part="${name}"]`)];
const round = (n: number) => Math.round(n * 1e4) / 1e4;

function put(el: HTMLElement, { x = 0, y = 0, scale = 1, wide = 1, tall = 1, turn = 0, seen, unit = "px" }: { x?: number; y?: number; scale?: number; wide?: number; tall?: number; turn?: number; seen?: number; unit?: "px" | "em" | "%" }) {
  el.style.transform = `translate3d(${round(x)}${unit}, ${round(y)}${unit}, 0) rotate(${round(turn)}deg) scale(${round(scale * wide)}, ${round(scale * tall)})`;
  if (seen !== undefined) el.style.opacity = String(round(Math.min(1, Math.max(0, seen))));
}

/** The finger: comes down from a little below, presses, lets go. `x`, `y` from its place in the style sheet. */
function finger(el: HTMLElement, rise: number, unit: "px" | "em") {
  return (ms: number, press: number, release: number) => put(el, {
    unit,
    y: track(ms, rise, [[press - 260, hand, 0]]),
    scale: track(ms, 1.2, [[press - 30, soft, 0.84], [release, soft, 1.2]]),
    seen: track(ms, 0, [[press - 260, soft, 1], [release + 80, soft, 0]]),
  });
}

/* ---------- how each word and its picture move ---------- */
function drawing(id: WordId, root: HTMLElement, ours: Ours): Draw {
  const { em, px, ms: time, tap, dash } = ours;
  const one = (name: string) => part(root, name)[0];
  const word = one("word"), letters = part(root, "letter"), thing = one("thing"), dim = one("dim");
  const left = (ms: number, turn: Turn) => track(ms, 1, [[turn.length - time.leave, quick, 0]]);
  const arrived = (ms: number, turn: Turn, late = 0) => track(ms, 0, [[time.start + late, turn.move, 1]]);

  switch (id) {
    case "glide": return (ms, turn) => {
      const way = arrived(ms, turn), seen = left(ms, turn), open = way * seen;
      put(word, { y: em.glide * (1 - way), unit: "em", seen: Math.min(seen, track(ms, 0, [[time.start, soft, 1]])) });
      put(thing, { y: px.sheet * (1 - open) });
      dim.style.opacity = String(round(ours.dim * open));
    };
    case "springy": {
      const press = finger(one("finger"), 30, "px");
      return (ms, turn) => {
        const seen = left(ms, turn);
        letters.forEach((letter, i) => {
          const late = i * time.letterGap, way = arrived(ms, turn, late), past = Math.max(0, way - 1);
          put(letter, { y: -em.springy * (1 - Math.min(1, way)) + past * 0.3, wide: 1 + past * 0.3, tall: 1 - past * 1.5, unit: "em", seen: Math.min(seen, track(ms, 0, [[time.start + late, soft, 1]])) });
        });
        put(thing, { scale: Math.max(0, arrived(ms, turn)), seen: ms < time.start ? 0 : seen });
        press(ms, time.start - 90, time.start);
      };
    }
    case "tap": {
      const fingers = part(root, "finger"), onWord = finger(fingers[0], 0.22, "em"), onThing = finger(fingers[1], 30, "px");
      return (ms, turn) => {
        const up = turn.then ?? turn.move;
        const scale = track(ms, 1, [[tap.press, turn.move, turn.pressScale], [tap.release, up, 1], [tap.pressAgain, turn.move, turn.pressScale], [tap.releaseAgain, up, 1]]);
        put(word, { scale });
        put(thing, { scale });
        for (const press of [onWord, onThing]) if (ms < 1000) press(ms, tap.press, tap.release); else press(ms, tap.pressAgain, tap.releaseAgain);
      };
    }
    case "pop": return (ms, turn) => {
      const scale = turn.then && turn.peakScale
        ? track(ms, turn.startScale, [[time.start, turn.move, turn.peakScale], [time.start + turn.over, turn.then, 1]])
        : track(ms, turn.startScale, [[time.start, turn.move, 1]]);
      const seen = Math.min(left(ms, turn), track(ms, 0, [[time.start, turn.fade, 1]]));
      put(word, { scale, seen });
      put(thing, { scale, seen });
    };
    case "melt": return (ms, turn) => {
      const seen = Math.min(arrived(ms, turn), left(ms, turn));
      put(word, { seen });
      put(thing, { seen });
    };
    case "dash": return (ms, turn) => {
      const way = track(ms, 0, [[dash.start, turn.move, 1]]), come = track(ms, 0, [[60, soft, 1]]);
      // A company that says how far goes as far, and fades out on the way; for the others it is out of the picture.
      const seen = turn.shift ? Math.min(come, 1 - way) : come;
      put(word, { x: (turn.shift ? turn.shift * letters.length : em.dash) * way, unit: "em", seen });
      put(thing, turn.shift ? { x: 100 * turn.shift * way, unit: "%", seen } : { x: px.card * way, seen });
    };
    case "roll": {
      const old = part(root, "old"), next = part(root, "next"), away = motionOf({ ms: 240, ease: "ease-in" });
      return (ms, turn) => {
        const gap = turn.gapMs ?? time.rollGap, back = ms > turn.length - 200;
        letters.forEach((letter, i) => put(letter, { unit: "em", y: ms > turn.length - 330 ? -em.roll * track(ms, 0, [[turn.length - 320, away, 1]]) : em.roll * (1 - arrived(ms, turn, i * gap)) }));
        old.forEach((digit, i) => put(digit, { y: -px.digit * arrived(ms, turn, i * gap), seen: back ? 0 : 1 }));
        next.forEach((digit, i) => put(digit, { y: px.digit * (1 - arrived(ms, turn, i * gap)), seen: back ? track(ms, 1, [[turn.length - 200, quick, 0]]) : 1 }));
      };
    }
    case "spin": return (ms, turn) => {
      const angle = turn.turnDeg * turn.move.at(ms % turn.move.end);
      letters.forEach((letter) => put(letter, { turn: angle }));
      put(thing, { turn: angle });
    };
  }
}

/** How long each company has the word: its own move, and a rest to see it in. */
function turnsOf(id: WordId, plays: readonly Play[], { ms, tap, dash }: Ours): Turn[] {
  return plays.map(({ move, then, fade, startScale = 1, pressScale = 1, turnDeg = 360, ...rest }) => {
    const motion = motionOf(move), next = then && motionOf(then), over = reach(motion, 0.996);
    const length = id === "spin" ? Math.ceil(ms.spinLeast / motion.end) * motion.end : id === "tap" ? tap.length : id === "dash" ? dash.length
      : ms.start + Math.max(ms.least, rest.peakScale && next ? over + next.end : motion.end) + ms.rest;
    return { ...rest, move: motion, then: next, fade: fade ? motionOf(fade) : motion, over, startScale, pressScale, turnDeg, length };
  });
}

/** What the player tells the page: whose turn it is (none while still), and who is held. */
export interface Said { turn: number; moving: boolean; held: number }
export interface Player { press: (row: number) => void; once: () => void; stop: () => void }

/** A panel starts when this much of it is on the screen, and stops when none of it is. */
const ENOUGH = 0.14;

export function startPlayer(root: HTMLElement, id: WordId, plays: readonly Play[], ours: Ours, tell: (said: Partial<Said>) => void): Player {
  const turns = turnsOf(id, plays, ours), draw = drawing(id, root, ours);
  const less = window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => less.matches || switchOff.get();
  // `held`: pressed by someone. `kept`: the keyboard is in the panel, so what its copy button copies stays what it was.
  let halt = () => {}, on = false, held = -1, kept = root.querySelectorAll(":focus-visible").length ? 0 : -1, turn = 0;

  const say = (next: number) => { if (next !== turn) tell({ turn: (turn = next) }); };
  const stop = () => { halt(); halt = () => {}; tell({ moving: false }); };
  const rest = () => {
    stop();
    root.querySelectorAll<HTMLElement>("[data-part]").forEach((el) => { el.style.transform = ""; el.style.opacity = ""; });
  };
  const loop = () => {
    stop();
    tell({ moving: true });
    let from = 0;
    halt = everyFrame((ms) => {
      if (ms - from >= turns[turn].length) {
        from += turns[turn].length;
        say(held >= 0 ? held : kept >= 0 ? kept : (turn + 1) % turns.length);
      }
      draw(ms - from, turns[turn]);
    });
  };
  const once = () => {
    stop();
    tell({ moving: true });
    halt = everyFrame((ms) => { if (ms < turns[turn].length) draw(ms, turns[turn]); else rest(); });
  };
  /** Off the screen it waits at the start of a turn, so that whoever scrolls to it sees it arrive. */
  const settle = () => {
    if (still()) rest();
    else if (on) loop();
    else { stop(); say(Math.max(held, kept, 0)); draw(0, turns[turn]); }
  };

  const watch = new IntersectionObserver((entries) => {
    // A quick jump can bring several at once; the last is where the panel is.
    const entry = entries[entries.length - 1];
    const now = on ? entry.isIntersecting : entry.intersectionRatio >= ENOUGH;
    if (now === on) return;
    on = now;
    // While still nothing starts by being seen, so a move someone asked for is not cut short either.
    if (!still() || !on) settle();
  }, { threshold: [0, ENOUGH] });
  settle();
  watch.observe(root);
  less.addEventListener("change", settle);
  const unwatch = switchOff.watch(settle);
  const enter = (event: FocusEvent) => { if (kept < 0 && (event.target as Element).matches(":focus-visible")) kept = turn; };
  const leave = (event: FocusEvent) => { if (!root.contains(event.relatedTarget as Node | null)) kept = -1; };
  root.addEventListener("focusin", enter);
  root.addEventListener("focusout", leave);

  return {
    press(row) {
      held = held === row ? -1 : row;
      if (kept >= 0) kept = row;
      tell({ held });
      say(row);
      if (still()) { once(); return; }
      on = true;
      loop();
    },
    once,
    stop() {
      halt();
      watch.disconnect();
      less.removeEventListener("change", settle);
      unwatch();
      root.removeEventListener("focusin", enter);
      root.removeEventListener("focusout", leave);
    },
  };
}
