/** The rows under a word: what each company's value is called, the sentence that carries it, and what the browser needs to move with it. */
import type { Move } from "./easing";
import { seconds, WORD_COPY } from "./copy";
import { moveOf, OURS, pressedScale, valueOf, type Value, type WordId, WORDS } from "./values";

/** One company's way to move a word. The distances and rests are ours and travel apart from it (values.ts OURS). */
export interface Play { move: Move; then?: Move; gapMs?: number; startScale?: number; peakScale?: number; pressScale?: number }
export interface Link { what: string; url: string }
export interface Row {
  id: string; company: string; time: string; use: string; code: string;
  /** What we had to choose to show this one. */
  ours?: string;
  /** Where the company uses it, and where it keeps the numbers when that page holds only their names. */
  source: Link; defined: Link[];
  /** The sentence and the value, for an agent. */
  say: string;
  play: Play;
}

const OURS_BESIDE: Readonly<Record<string, string>> = {
  cycleIn: `글자 사이 간격 ${seconds(OURS.ms.rollGap)}`,
  staggerFluent: "간격과 항목의 움직임을 이은 것",
};

function exact(move: Move, whole = false): string {
  if ("ms" in move) return `${move.ms}ms, ${move.ease}`;
  const s = move.spring;
  if ("bounce" in s) return `duration ${s.duration}, bounce ${s.bounce}`;
  return "dampingRatio" in s ? `stiffness ${s.stiffness}, damping ratio ${s.dampingRatio}` : `stiffness ${s.stiffness}, damping ${s.damping}${whole ? `, mass ${s.mass}` : ""}`;
}

/** The line of code a row shows. Its time is in the name already, so a curve stands alone. */
function code(value: Value): string {
  const move = moveOf(value);
  return "ease" in move ? move.ease : exact(move);
}

/** What the value asks for besides its time and curve. */
function besides(value: Value): string {
  const { width, height } = OURS.button, pressed = pressedScale(value);
  const at = pressed && value.basis ? ` (${width} × ${height}px 버튼이면 ${+pressed.toFixed(3)}배)` : "";
  if (value.shrinkPx) return `높이가 ${value.shrinkPx}px 줄게${at}`;
  if (value.pushPx) return `${value.pushPx}px 뒤로 밀리듯 작아지게${at}`;
  if (value.pressScale) return `${value.pressScale}배로 작아지게, 손을 떼면 ${exact(moveOf(valueOf(value.then!)), true)}`;
  if (value.peakScale) return `${value.peakScale}배까지 커진 다음 제 크기로 (${exact(moveOf(valueOf(value.then!)), true)})`;
  if (value.startScale) return `${value.startScale}배 크기에서 시작`;
  if (value.shift) return `제 너비의 ${value.shift * 100}%만큼 밀려나며`;
  return "";
}

const day = (read: string) => read.split("-").map(Number).join(". ") + ".";

function say(id: WordId, value: Value): string {
  const move = exact(moveOf(value), true), more = besides(value);
  const what = value.gapMs ? `간격 ${value.gapMs}ms, 하나는 ${move}` : value.turnDeg ? `한 바퀴 ${move}` : move;
  return [WORD_COPY[id].ask, more ? `${what}, ${more}` : what, `공개한 곳: ${value.company} ${value.system}, ${value.source.url} (${day(value.read)} 확인)`, WORD_COPY[id].calm].join("\n");
}

function row(id: WordId, value: Value): Row {
  const next = value.then ? valueOf(value.then) : undefined;
  return {
    id: value.id, company: value.company, use: value.use, code: code(value), say: say(id, value), ours: OURS_BESIDE[value.id],
    time: value.gapMs ? `간격 ${seconds(value.gapMs)}` : value.ms ? seconds(value.ms) : "스프링",
    source: { what: value.source.kind, url: value.source.url },
    defined: [...(value.defined ?? []), ...(next && next.source.url !== value.source.url ? [{ what: "항목", url: next.source.url }] : [])],
    // A gap's own move is the one that follows it already.
    play: { move: moveOf(value), then: next && !value.gapMs ? moveOf(next) : undefined, gapMs: value.gapMs, startScale: value.startScale, peakScale: value.peakScale, pressScale: pressedScale(value) },
  };
}

export const ROWS = Object.fromEntries(WORDS.map(({ id, values }) => [id, values.map((value) => row(id, valueOf(value)))])) as unknown as Readonly<Record<WordId, readonly Row[]>>;
