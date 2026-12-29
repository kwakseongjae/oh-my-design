/**
 * A DESIGN.md as HTML, from the one string the page already carries for its copy button. The site's usual renderer
 * (components/markdown.tsx) runs on the server, and what a server component draws travels twice, as HTML and as data; run in
 * the browser it would bring its parser along. These files use a small part of Markdown, and this reads that part. On
 * 2026-12-29 all 621 came out as the usual renderer has them but for nine, where this keeps closer to what is written:
 * "<name>" in a sentence stays text, and bold ends before a Korean particle. full-text.test.tsx holds a part of them to it.
 */
import { createElement, Fragment, type ReactNode } from "react";

/** The page's own h1 and the line that opens this text stand above its headings. */
const DOWN = 2;
const LIST = /^( *)([-*+]|\d{1,9}[.)])( +|$)/, FENCE = /^ {0,3}(`{3,}|~{3,})/, HEADING = /^ {0,3}(#{1,6})(?: +(.*?))?(?: +#+)? *$/, RULE = /^ {0,3}([-*_])(?: *\1){2,} *$/, QUOTE = /^ {0,3}> ?/;
const DELIMITER = /^ *\|? *:?-+:? *(?:\| *:?-+:? *)*\|? *$/;
const table = (lines: readonly string[], i: number) => lines[i].includes("|") && DELIMITER.test(lines[i + 1] ?? "") && cells(lines[i]).length === cells(lines[i + 1]).length;
const starts = (lines: readonly string[], i: number) => HEADING.test(lines[i]) || FENCE.test(lines[i]) || RULE.test(lines[i]) || QUOTE.test(lines[i]) || /^ {0,3}(?:[-*+]|1[.)]) +\S/.test(lines[i]) || table(lines, i);

function cells(row: string): string[] {
  const out = [""];
  for (const part of row.trim().replace(/^\|/, "").match(/\\[\s\S]|\||[^\\|]+|\\$/g) ?? []) {
    if (part === "|") out.push("");
    else out[out.length - 1] += part === "\\|" ? "|" : part;
  }
  if (/(?:^|[^\\])\|\s*$/.test(row)) out.pop();
  return out.map((c) => c.trim());
}

/* ─────────── inside a line ─────────── */

const INLINE = /\\([!-/:-@[-`{-~])|(`+)(?!`)([\s\S]*?[^`])\2(?!`)|<(https?:\/\/[^\s<>]+)>|\[((?:[^[\]\\]|\\.|\[[^\]]*\])*)\]\(((?:[^\s()]|\([^\s()]*\))+)(?: +"[^"]*")?\)|((?:https?:\/\/|(?<![\w./@-])www\.)[^\s<]*[^\s<?!.,:;*_~'")])|\*\*(?=\S)([\s\S]*?\S)\*\*(?!\*)|(?<![\w*])\*(?=[^\s*])([^*]*[^\s*])\*(?![\w*])|(?<![\w_])_(?=[^\s_])([^_]*[^\s_])_(?![\w_])|~~(?=\S)([\s\S]*?\S)~~|<\/?[a-z][^<>]*>/gi;
const link = (href: string, said: ReactNode, key: number) => (/^https?:\/\//.test(href) ? <a key={key} href={href} target="_blank" rel="noopener noreferrer">{said}</a> : <Fragment key={key}>{said}</Fragment>);

/** `linked`: inside a link's own words, where there is no second link. A tag in a sentence is what the sentence is about, so it stays as written. */
function inline(text: string, linked = false): ReactNode[] {
  const out: ReactNode[] = [];
  let from = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > from) out.push(text.slice(from, m.index));
    const [all, escaped, , code, auto, label, href, bare, strong, em, em2, del] = m, key = m.index;
    if (escaped) out.push(escaped);
    else if (code !== undefined) out.push(<code key={key}>{code.replace(/\n/g, " ").replace(/^ (.*\S.*) $/, "$1")}</code>);
    else if (auto) out.push(linked ? auto : link(auto, auto, key));
    else if (href) out.push(link(href.replace(/^<|>$/g, ""), inline(label, true), key));
    else if (bare) out.push(linked ? bare : link(bare.startsWith("www.") ? `http://${bare}` : bare, bare, key));
    else if (strong) out.push(<strong key={key}>{inline(strong, linked)}</strong>);
    else if (em ?? em2) out.push(<em key={key}>{inline((em ?? em2)!, linked)}</em>);
    else if (del) out.push(<del key={key}>{inline(del, linked)}</del>);
    else out.push(/^<br/i.test(all) ? <br key={key} /> : all);
    from = m.index + all.length;
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

/* ─────────── lines to blocks ─────────── */

/** `tight`: inside a list whose items have no empty line between them, where a paragraph is only its text. */
function blocks(lines: readonly string[], tight = false): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i], key = i;
    if (!line.trim()) { i++; continue; }
    const fence = FENCE.exec(line), heading = HEADING.exec(line);
    if (fence) {
      const from = ++i;
      while (i < lines.length && !lines[i].trimStart().startsWith(fence[1])) i++;
      out.push(<pre key={key}><code>{lines.slice(from, i++).join("\n")}</code></pre>);
    } else if (heading) {
      out.push(createElement(`h${Math.min(6, heading[1].length + DOWN)}`, { key }, ...inline(heading[2] ?? "")));
      i++;
    } else if (RULE.test(line)) {
      out.push(<hr key={key} />);
      i++;
    } else if (QUOTE.test(line)) {
      while (i < lines.length && lines[i].trim() && (QUOTE.test(lines[i]) || !starts(lines, i))) i++;
      out.push(<blockquote key={key}>{blocks(lines.slice(key, i).map((l) => l.replace(QUOTE, "")))}</blockquote>);
    } else if (table(lines, i)) {
      const head = cells(line);
      i += 2;
      const from = i;
      while (i < lines.length && lines[i].trim() && !(starts(lines, i) && !lines[i].includes("|"))) i++;
      out.push(
        <table key={key}>
          <thead><tr>{head.map((c, n) => <th key={n}>{inline(c)}</th>)}</tr></thead>
          {i > from ? <tbody>{lines.slice(from, i).map((r, n) => { const row = cells(r); return <tr key={n}>{head.map((_, c) => <td key={c}>{inline(row[c] ?? "")}</td>)}</tr>; })}</tbody> : null}
        </table>,
      );
    } else if (LIST.test(line)) {
      const [items, next, loose] = list(lines, i);
      const Tag = /\d/.test(LIST.exec(line)![2]) ? "ol" : "ul";
      out.push(<Tag key={key}>{items.map((item, n) => <li key={n}>{blocks(item, !loose)}</li>)}</Tag>);
      i = next;
    } else {
      i++;
      while (i < lines.length && lines[i].trim() && !starts(lines, i)) i++;
      const text = inline(lines.slice(key, i).map((l) => l.trim()).join("\n"));
      out.push(tight ? <Fragment key={key}>{text}</Fragment> : <p key={key}>{text}</p>);
    }
  }
  return out;
}

/** The items of the list that starts here, where it ends, and whether empty lines stand between them. */
function list(lines: readonly string[], start: number): [string[][], number, boolean] {
  const items: string[][] = [], first = LIST.exec(lines[start])!, mark = first[2].slice(-1);
  let i = start, loose = false;
  while (i < lines.length) {
    const m = LIST.exec(lines[i]);
    if (!m || m[1].length > first[1].length + 3 || m[2].slice(-1) !== mark || RULE.test(lines[i])) break;
    const inner = m[3] ? m[0].length : m[0].length + 1, item = [lines[i].slice(m[0].length)];
    i++;
    let gap = 0;
    while (i < lines.length) {
      const l = lines[i], indent = l.length - l.trimStart().length;
      if (!l.trim()) { gap++; i++; continue; }
      if (indent >= inner) { if (gap && indent < inner + 2) loose = true; item.push(...Array(gap).fill(""), l.slice(inner)); }
      else if (!gap && !starts(lines, i) && !LIST.test(l)) item.push(l.trimStart());
      else break;
      gap = 0;
      i++;
    }
    items.push(item);
    const more = LIST.exec(lines[i] ?? "");
    if (gap && more && more[1].length <= first[1].length + 3 && more[2].slice(-1) === mark && indentOf(lines[i]) < inner) loose = true;
  }
  return [items, i, loose];
}
const indentOf = (line: string) => line.length - line.trimStart().length;

/** The file below its front matter, without the notes in it that a reader is not meant to see. */
export function fullText(md: string): ReactNode[] {
  return blocks(md.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/<!--[\s\S]*?-->/g, "").replace(/\t/g, "    ").split(/\r?\n/));
}
