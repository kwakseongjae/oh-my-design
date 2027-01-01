"use client";

/** One word: the word itself, what it does to a thing, and the companies whose values fit it. They take turns moving both. */
import { useEffect, useRef, useState } from "react";
import { CopyButton } from "@/components/brand-a/copy-button";
import { COPY_SAID } from "@/components/kit/copy-said";
import { MOTION_COPY as T, WORD_COPY } from "./copy";
import { PICTURES } from "./pictures";
import { startPlayer, type Player, type Said } from "./player";
import type { Link, Row } from "./rows";
import type { Ours, WordId } from "./values";

const LABELS = { copy: T.copy, ...COPY_SAID.ko };

const Source = ({ company, what, url }: { company: string } & Link) => <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${company} ${what}`}>{what}</a>;

export function Word({ id, rows, rule, ours }: { id: WordId; rows: readonly Row[]; rule: string; ours: Ours }) {
  const t = WORD_COPY[id], letters = [...t.word];
  const root = useRef<HTMLDivElement>(null), player = useRef<Player>(null);
  const [{ turn, moving, held }, setSaid] = useState<Said>({ turn: 0, moving: false, held: -1 });

  useEffect(() => {
    const own = startPlayer(root.current!, id, rows.map(({ play }) => play), ours, (said) => setSaid((was) => ({ ...was, ...said })));
    player.current = own;
    return own.stop;
  }, [id, rows, ours]);

  return (
    <section className="mo-sec" aria-labelledby={`${id}-word`}>
      <h2 id={`${id}-word`} className="sq-sr">{t.word}</h2>
      <div className="kit-panel" id={id} ref={root}>
        <div className="kit-card kit-all mo-word">
          <div className="mo-stage" style={{ "--n": letters.length } as React.CSSProperties} aria-hidden="true">
            {id === "spin" ? null : <span className="mo-big mo-ghost">{t.word}</span>}
            <span className="mo-big" data-part="word">
              {letters.map((letter, i) => {
                const own = <i key={i} data-part="letter">{letter}</i>;
                return id === "roll" ? <span key={i} className="mo-slot">{own}</span> : own;
              })}
            </span>
            {id === "tap" ? <i className="mo-finger" data-part="finger" /> : null}
          </div>
          <p>{t.means}</p>
        </div>
        <div className="kit-card mo-thing">
          <div className="mo-picture" style={{ "--w": ours.button.width, "--h": ours.button.height, "--from": ours.popFrom } as React.CSSProperties} aria-hidden="true"><div>{PICTURES[id]}</div></div>
          <div className="mo-say">
            <p>{t.ask}</p>
            <CopyButton text={rows[turn].say} labels={LABELS} icon className="kit-pill kit-pill-small kit-pill-primary" aria-label={`${t.word} ${rows[turn].company} ${rows[turn].time} ${T.copy}`} />
            {/* Shown to people who asked for less motion (motion.css): nothing moves for them until they say so. */}
            <button type="button" className="kit-pill kit-pill-small mo-once" onClick={() => player.current?.once()}>{T.once}</button>
            <code>{rows[turn].code}</code>
          </div>
        </div>
        <div className="kit-card mo-rows">
          <ol>
            {rows.map((row, i) => {
              const name = (
                <>
                  <b>{row.company} <span>{row.time}</span>{held === i ? <em>{T.held}</em> : null}</b>
                  <span>{row.use}</span>
                  <code>{row.code}</code>
                </>
              );
              return (
                <li key={row.id} data-on={moving && turn === i ? true : undefined}>
                  <button type="button" className="mo-row" aria-pressed={held === i} aria-current={turn === i || undefined} onClick={() => player.current?.press(i)}>{name}</button>
                  {/* Without scripts a press does nothing and nothing copies: the name is text, and the sentence is there to select. */}
                  <noscript><div className="mo-row">{name}</div></noscript>
                  <span className="mo-from">
                    <Source company={row.company} {...row.source} />
                    <span>{row.defined.map((link) => <Source key={link.url} company={row.company} {...link} />)}</span>
                  </span>
                  {row.ours ? <small>{T.ours(row.ours)}</small> : null}
                  <noscript><p className="mo-plain">{row.say}</p></noscript>
                </li>
              );
            })}
          </ol>
          <p className="mo-rule"><b>{T.rule}</b>{rule}</p>
        </div>
      </div>
    </section>
  );
}
