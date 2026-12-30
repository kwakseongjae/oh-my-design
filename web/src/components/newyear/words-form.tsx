import { usePick } from "@/components/kit/use-pick";
import type { Drawing } from "@/lib/newyear/draw";
import type { Look } from "@/lib/newyear/looks";
import { greetingsFor, LIMITS, REPLY, SHOWS_NAMES, SHOWS_YEAR, TODO, wordsOf, type Typed } from "@/lib/newyear/words";
import { COPY } from "./copy";

/** The words of a poster. It asks only for what this look prints. */
export function WordsForm({ look, typed, onTyped, done, together, drawing, label }: {
  look: Look;
  typed: Typed;
  onTyped: (typed: Typed) => void;
  done: boolean;
  /** The label over the greeting speaks for the names too. */
  together: boolean;
  drawing?: Drawing;
  label: string;
}) {
  const t = COPY.words, offered = greetingsFor(look), at = Math.max(0, offered.findIndex(({ id }) => id === typed.greeting));
  const { group, option } = usePick(offered.length, 0, (index) => onTyped({ ...typed, greeting: offered[index].id }), at);
  const field = (name: string, value: string, max: number, change: (value: string) => void, more: { placeholder?: string; "aria-describedby"?: string } = {}) => (
    <input className="ny-field" type="text" aria-label={name} value={value} maxLength={max} autoComplete="off" enterKeyHint="done" onChange={(event) => change(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur(); }} {...more} />
  );
  return (
    <div className="ny-words">
      <p className="ny-label">{label}</p>
      <div className="ny-chips" {...group} aria-label={t.own}>
        {offered.map(({ id, label: words }, i) => <button key={id} {...option(i)}>{words}</button>)}
      </div>
      {offered[at].id === "own" ? (
        <>
          {field(t.own, typed.own, LIMITS.greeting, (own) => onTyped({ ...typed, own }), { placeholder: t.ownExample, "aria-describedby": "ny-own" })}
          <p className="ny-fine" id="ny-own">{t.ownHint}</p>
        </>
      ) : null}
      {drawing?.lacking.length || drawing?.dropped.length ? (
        <p className="ny-fine" role="status">
          {drawing.lacking.length ? t.lacking(drawing.lacking.join("")) : null} {drawing.dropped.length ? t.dropped(drawing.dropped.join(" ")) : null}
        </p>
      ) : null}
      {SHOWS_NAMES.includes(look) ? (
        <>
          {together ? null : <p className="ny-label">{t.names}</p>}
          {field(t.names, typed.names, LIMITS.names, (names) => onTyped({ ...typed, names }), { placeholder: t.namesExample })}
        </>
      ) : null}
      {done && look === "line" ? (
        <>
          <p className="ny-label">{REPLY}</p>
          {field(REPLY, typed.reply ?? wordsOf(look, typed).greeting.small ?? "", LIMITS.reply, (reply) => onTyped({ ...typed, reply }))}
        </>
      ) : null}
      {done && look === "linear" ? (
        <>
          <p className="ny-label">{TODO.title}</p>
          <div className="ny-todo" role="group" aria-label={TODO.title}>
            {TODO.labels.map((name, i) => <div key={name}>{field(name, typed.todo[i], LIMITS.todo, (text) => onTyped({ ...typed, todo: typed.todo.map((one, j) => (j === i ? text : one)) }))}</div>)}
          </div>
        </>
      ) : null}
      {SHOWS_YEAR.includes(look) ? (
        <button type="button" className="ny-switch" role="switch" aria-checked={typed.year} onClick={() => onTyped({ ...typed, year: !typed.year })}>{t.year}<i aria-hidden /></button>
      ) : null}
    </div>
  );
}
