/** The rows under a word: what each company's value is called, the sentence that carries it, and what the browser needs to move with it. */
import type { Move } from "./easing";
import { seconds, WORD_COPY } from "./copy";
import { moveOf, OURS, pressedScale, valueOf, type Value, type WordId, WORDS } from "./values";

/** One company's way to move a word. The distances and rests are ours and travel apart from it (values.ts OURS). */
export interface Play { move: Move; then?: Move; fade?: Move; gapMs?: number; startScale?: number; peakScale?: number; pressScale?: number; shift?: number; turnDeg?: number }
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

const { button, px } = OURS, size = `${button.width} × ${button.height}px 버튼`;
const OURS_BESIDE: Readonly<Record<string, string>> = {
  pressKarrot: `${size}(크게 그림)`,
  pressAdobe: `${size}(크게 그림)`,
  cycleIn: `글자 사이 간격 ${seconds(OURS.ms.rollGap)}`,
  staggerFluent: "두 기본값을 이은 것, 페이드를 뺀 것",
};

function exact(move: Move): string {
  if ("ms" in move) return `${move.ms}ms, ${move.ease}`;
  const s = move.spring;
  if ("bounce" in s) return `duration ${s.duration}, bounce ${s.bounce}`;
  return "dampingRatio" in s ? `stiffness ${s.stiffness}, damping ratio ${s.dampingRatio}` : `stiffness ${s.stiffness}, damping ${s.damping}`;
}

/** As an agent needs it: a spring says that it is one, and its mass. */
function whole(move: Move): string {
  if ("ms" in move) return exact(move);
  return `스프링 ${exact(move)}${"mass" in move.spring ? `, mass ${move.spring.mass}` : ""}`;
}

/** The line of code a row shows. Its time is in the name already, so a curve stands alone. */
function code(value: Value): string {
  const move = moveOf(value);
  return "ease" in move ? move.ease : exact(move);
}

/** All that the company publishes of this move, and nothing of ours. */
function published(value: Value): string {
  const move = whole(moveOf(value)), next = value.then ? valueOf(value.then) : undefined;
  if (value.gapMs && next) return `${value.name}의 기본 간격 ${value.gapMs}ms, 항목마다 ${next.name}의 기본값 ${move}`;
  if (value.basis) {
    const longest = `높이, 폭 ÷ ${value.basis.widthDivisor}, ${value.basis.min}px 가운데 가장 큰 값입니다.${value.release ? " 손을 떼면 같은 시간과 곡선으로 돌아옵니다." : ""}`;
    return value.shrinkPx
      ? `${move}. 누르면 (기준 - ${value.shrinkPx}px) ÷ 기준 배로 작아집니다. 기준은 ${longest}`
      : `${move}. 누르면 ${value.pushPx}px 뒤로 물러납니다. 원근 거리(perspective)는 ${longest}`;
  }
  if (value.pressScale && next) return `누르면 ${value.pressScale}배, ${move}. 손을 떼면 1배, ${whole(moveOf(next))}`;
  if (value.peakScale && next) return `크기 ${value.startScale} → ${value.peakScale}배와 불투명도 0 → 1은 ${move}. 이어서 크기 ${value.peakScale} → 1배는 ${whole(moveOf(next))}`;
  if (value.fade) return `크기 ${value.startScale} → 1배는 ${move}. 불투명도 0 → 1은 ${whole(value.fade)}`;
  if (value.startScale) return `크기 ${value.startScale} → 1배와 불투명도 0 → 1, ${move}`;
  if (value.shift) return `${value.shift < 0 ? "왼쪽" : "오른쪽"}으로 제 너비의 ${Math.abs(value.shift) * 100}%, 불투명도 1 → 0, ${move}`;
  if (value.swap) return `제 높이만큼 아래에서 위로, ${move}`;
  if (value.turnDeg) return `0도 → ${value.turnDeg}도, ${move}, 쉬지 않고 되풀이`;
  if (value.changes.join() === "opacity") return `불투명도 0 → 1, ${move}`;
  return move;
}

/** What the picture on the page does with it, and which of that is our choice (in a glide, all of it: see `say`); nothing where the value has said it already. */
function shown(id: WordId, value: Value): string | undefined {
  const chosen = (what: string) => `(${what} oh-my-design이 고른 값)`;
  switch (id) {
    case "glide": {
      const behind = value.behind ? " 뒤 화면의 시간과 곡선은 원래 쓰임에서도 시트와 같습니다." : "", fades = value.changes.includes("opacity") ? " 원래 함께 바뀌는 불투명도(0 → 1)는 뺐습니다." : "";
      return `시트가 아래에서 ${px.sheet}px 올라오고, 뒤 화면이 시트와 같은 시간과 곡선으로 ${OURS.dim * 100}%까지 어두워집니다.${behind}${fades}`;
    }
    case "springy": return `채운 하트가 가운데에서 0 → 1배로 커집니다${chosen("크기는")}.`;
    case "tap": {
      if (!value.basis) return "버튼이 가운데를 기준으로 작아졌다가 돌아옵니다.";
      const pressed = `${size}이 ${+pressedScale(value)!.toFixed(3)}배까지`;
      return value.release ? `${pressed} 작아졌다가 돌아옵니다${chosen("버튼 크기는")}.` : `${pressed} 작아지고, 손을 떼면 같은 시간과 곡선으로 돌아옵니다${chosen("버튼 크기와 돌아오는 방식은")}.`;
    }
    case "pop": return `말풍선이 꼬리 쪽(transform-origin ${OURS.popFrom})을 기준으로 커집니다${chosen("기준점은")}.`;
    case "melt": return "사진의 위치와 크기는 그대로 둡니다.";
    case "dash": return value.shift ? undefined : `알림 카드가 오른쪽으로 ${px.card}px 움직여 그림 밖으로 나갑니다${chosen("방향과 그림에 맞춘 거리는")}.`;
    case "roll": return `왼쪽 숫자부터 차례로, 지금 숫자와 새 숫자가 함께 ${px.digit}px 위로 굴러갑니다${chosen(value.gapMs ? "두 기본값을 이은 것, Slide의 페이드를 뺀 것, 그림에 맞춘 거리는" : `숫자 사이 간격 ${OURS.ms.rollGap}ms와 그림에 맞춘 거리는`)}.`;
    case "spin": return "고리가 제자리에서 돕니다.";
  }
}

const day = (read: string) => read.split("-").map(Number).join(". ") + ".";

/** What it is for at the company, its value, what the picture does with it, where it is from, and less motion: a line each. */
function say(id: WordId, value: Value): string {
  const t = WORD_COPY[id], own = `${value.company} ${value.system}`, next = value.then ? valueOf(value.then) : undefined, does = shown(id, value);
  // Where it is used and where its numbers are: a file with only a token's name does not bear them out.
  const sources = new Set([value, next].flatMap((v) => (v ? [v.source.url, ...(v.defined ?? []).map(({ url }) => url)] : [])));
  return [
    t.ask,
    `원래 쓰임: ${value.use.endsWith("때") ? `${own}에서 ${value.use} 쓰는 값입니다.` : `${own}의 ${value.use}입니다.`}`,
    `값: ${published(value)}`,
    does && `이 예시의 동작${id === "glide" ? "(oh-my-design이 고름)" : ""}: ${does}`,
    `출처: ${[...sources].join(" , ")} (${day(value.read)} 확인)`,
    `움직임 줄이기(권고): 이 설정을 켠 사람에게는 ${t.calm}`,
  ].filter(Boolean).join("\n");
}

function row(id: WordId, value: Value): Row {
  const next = value.then ? valueOf(value.then) : undefined;
  return {
    id: value.id, company: value.company, use: value.use, code: code(value), say: say(id, value), ours: OURS_BESIDE[value.id],
    time: value.gapMs ? `간격 ${seconds(value.gapMs)}` : value.ms ? seconds(value.ms) : "스프링",
    source: { what: value.source.kind, url: value.source.url },
    defined: [...(value.defined ?? []), ...(next && next.source.url !== value.source.url ? [{ what: "항목", url: next.source.url }] : [])],
    play: {
      move: moveOf(value), fade: value.fade, gapMs: value.gapMs, startScale: value.startScale, peakScale: value.peakScale, pressScale: pressedScale(value), shift: value.shift, turnDeg: value.turnDeg,
      // A gap's own move is the one that follows it already.
      then: next && !value.gapMs ? moveOf(next) : undefined,
    },
  };
}

export const ROWS = Object.fromEntries(WORDS.map(({ id, values }) => [id, values.map((value) => row(id, valueOf(value)))])) as unknown as Readonly<Record<WordId, readonly Row[]>>;
