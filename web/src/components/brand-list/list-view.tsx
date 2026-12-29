"use client";

/**
 * The list of brands, in the browser. Every reference is in the HTML as a link, in the section of its field; a field's
 * section opens by its own address (#food), which CSS alone answers, so it works before and without scripts. Scripts add
 * the search, the older addresses (?region=, ?domain=, ?collection=, ?q=), and the way back to the card one left.
 */
import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandCard, CornerTile, Rings } from "@/components/kit/brand-card";
import { Icon } from "@/components/kit/icons";
import { trackDetailOpen } from "@/lib/design-systems/analytics";
import type { BrandListModel, ListField, ListGroup, ListRow } from "@/lib/brand-list.server";
import { LIST_COPY, type ListCopy } from "./copy";

const GRID = { "--cols": 4, "--cols-s": 2 } as CSSProperties;
const LEFT_KEY = "omd:brands:left";
/** Where a person was when they opened a brand: the address, the card, and how far down the window it stood. */
interface Left { at: string; id: string; top: number; t: number }
const here = () => location.pathname + location.search + location.hash;

export function ListView({ list, count }: { list: BrandListModel; count: number }) {
  const t = LIST_COPY[list.locale];
  const { rows, fields } = list;
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const [query, setQuery] = useState("");
  const [field, setField] = useState<string | null>(null);
  const [groups, setGroups] = useState<ListGroup[]>([]);
  const q = useDeferredValue(query.trim().toLowerCase());
  const root = useRef<HTMLDivElement>(null);

  /* the address says what is open; read it before the first paint, and whenever it changes */
  useLayoutEffect(() => {
    const read = () => {
      const params = new URLSearchParams(location.search), hash = decodeURIComponent(location.hash.slice(1));
      setQuery(params.get("q") ?? "");
      setGroups(list.groups.filter((g) => params.get(g.param) === g.value));
      setField(fields.some((f) => f.key === hash) ? hash : null);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, [list, fields]);

  /* back from a brand: the card one opened stands where it stood */
  useEffect(() => {
    try {
      const left = JSON.parse(sessionStorage.getItem(LEFT_KEY) ?? "null") as Left | null;
      sessionStorage.removeItem(LEFT_KEY);
      if (!left || left.at !== here() || Date.now() - left.t > 30 * 60 * 1000) return;
      const align = () => {
        const card = [...(root.current?.querySelectorAll<HTMLElement>(`a[href$="/${CSS.escape(left.id)}"]`) ?? [])].find((el) => el.offsetParent);
        if (card) scrollTo({ top: card.getBoundingClientRect().top + scrollY - left.top, behavior: "instant" });
      };
      requestAnimationFrame(align);
      const late = setTimeout(align, 350);
      return () => clearTimeout(late);
    } catch {
      // storage unavailable: the page simply starts at the top
    }
  }, []);

  /* the search is in the address, so that it can be shared and is there again on the way back */
  const typed = (value: string) => {
    setQuery(value);
    const url = new URL(location.href);
    if (value.trim()) url.searchParams.set("q", value.trim());
    else url.searchParams.delete("q");
    if (url.href !== location.href) history.replaceState(history.state, "", url);
  };

  const found = q ? rows.filter((r) => [r.name, r.kind, ...r.terms].some((term) => term.toLowerCase().includes(q))) : [];
  // Two older filters at once mean both.
  const picked = groups.length ? groups.reduce((ids, g) => ids.filter((id) => g.ids.includes(id)), groups[0].ids) : null;
  const cards = (ids: readonly string[]) => <div className="kit-panel" style={GRID}>{ids.map((id) => <BrandCard key={id} brand={byId.get(id)!} />)}</div>;

  const opened = (event: MouseEvent) => {
    const card = (event.target as Element).closest<HTMLAnchorElement>("a.kit-brand:not([data-field])");
    if (!card) return;
    const id = card.pathname.split("/").pop()!;
    trackDetailOpen({ reference: id, source: "directory" });
    try {
      sessionStorage.setItem(LEFT_KEY, JSON.stringify({ at: here(), id, top: card.getBoundingClientRect().top, t: Date.now() } satisfies Left));
    } catch {
      // storage unavailable
    }
  };

  return (
    <div ref={root} className="ls" data-view={q ? "search" : picked ? "group" : field ? "field" : undefined} onClick={opened}>
      <div className="ls-top">
        <div>
          <h1>{t.h1}</h1>
          <p>{t.sub(count)}</p>
        </div>
        <Find t={t} query={query} onType={typed} found={found} suggestions={[...rows.slice(0, 3).map((r) => r.name), ...fields.slice(0, 2).map((f) => f.name)]} />
      </div>
      {q ? (
        <section aria-live="polite">
          <h2>{found.length ? t.find.found(found.length, query.trim()) : t.find.none(query.trim())}</h2>
          {found.length ? cards(found.map((r) => r.id)) : null}
        </section>
      ) : picked ? (
        <section>
          <Heading title={groups.map((g) => g.title).join(", ")} count={t.count(picked.length)} all={t.all} />
          {groups.map((g) => (g.intro ? <p key={g.value} className="ls-intro">{g.intro}</p> : null))}
          {cards(picked)}
        </section>
      ) : null}
      <section className="ls-popular">
        <h2>{t.popular}</h2>
        {cards(list.popular)}
      </section>
      {fields.map((f) => (
        <section key={f.key} id={f.key} className="ls-field" data-open={f.key === field || undefined}>
          <Heading title={f.name} count={t.count(f.ids.length)} all={t.all} />
          {cards(f.ids)}
        </section>
      ))}
      <section id="fields" className="ls-fields">
        <h2>{t.fields}</h2>
        <div className="kit-panel" style={GRID}>{fields.map((f) => <FieldCard key={f.key} field={f} count={t.count(f.ids.length)} on={f.key === field} />)}</div>
      </section>
    </div>
  );
}

function Heading({ title, count, all }: { title: string; count: string; all: string }) {
  return (
    <div className="ls-head">
      <h2>{title} <span>{count}</span></h2>
      <a className="kit-pill kit-pill-small" href="#fields">{all}</a>
    </div>
  );
}

function FieldCard({ field, count, on }: { field: ListField; count: string; on: boolean }) {
  return (
    <a className="kit-card kit-brand kit-pick" data-field="true" href={`#${field.key}`} aria-current={on || undefined}>
      <b>{field.name}</b>
      <small>{count}</small>
      <Rings />
      {field.faces.map((picture, i) => <CornerTile key={i} picture={picture} />)}
    </a>
  );
}

/**
 * The search field: while typing, the first six matches as links, and a last row that closes the list over the page of all
 * matches. Empty and focused, a few things to try. Arrow keys move, Enter opens, Escape or a press outside closes; "/"
 * reaches it from anywhere on the page.
 */
function Find({ t, query, onType, found, suggestions }: { t: ListCopy; query: string; onType: (q: string) => void; found: readonly ListRow[]; suggestions: readonly string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim();
  const items = q ? found.slice(0, 6) : [];

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || (event.target as Element).closest?.("input,textarea,select,[contenteditable]")) return;
      event.preventDefault();
      input.current?.focus();
    };
    const onDown = (event: PointerEvent) => { if (!wrap.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, []);

  const go = (row: ListRow) => {
    setOpen(false);
    trackDetailOpen({ reference: row.id, source: "search-preview" });
    router.push(row.href);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") setOpen(false);
    else if (event.key === "Enter") {
      if (open && items[active]) { event.preventDefault(); go(items[active]); } else setOpen(false);
    } else if (items.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setOpen(true);
      setActive((i) => (event.key === "ArrowDown" ? Math.min(i + 1, items.length - 1) : Math.max(i - 1, -1)));
    }
  };

  return (
    <div className="ls-find" ref={wrap}>
      <label>
        <Icon name="search" />
        <input
          ref={input} type="search" role="combobox" aria-label={t.find.label} aria-expanded={open} aria-controls="ls-found" aria-autocomplete="list"
          aria-activedescendant={items[active] ? `ls-found-${items[active].id}` : undefined} placeholder={t.find.placeholder} autoComplete="off" spellCheck={false} value={query}
          onChange={(event) => { onType(event.target.value); setActive(-1); setOpen(true); }} onFocus={() => { setActive(-1); setOpen(true); }} onKeyDown={onKeyDown}
        />
        {query ? <button type="button" aria-label={t.find.clear} onClick={() => { onType(""); input.current?.focus(); }}><Icon name="close" /></button> : <kbd aria-hidden="true">/</kbd>}
      </label>
      {open ? (
        <div id="ls-found" className="ls-found">
          {items.length ? (
            <>
              <ul role="listbox" aria-label={t.find.label}>
                {items.map((r, i) => (
                  <li key={r.id} id={`ls-found-${r.id}`} role="option" aria-selected={i === active}>
                    <Link href={r.href} prefetch={false} tabIndex={-1} onMouseEnter={() => setActive(i)} onClick={() => { setOpen(false); trackDetailOpen({ reference: r.id, source: "search-preview" }); }}>
                      <Mini row={r} />
                      <b lang={r.nameLang}>{r.name}</b>
                      <small>{r.kind}</small>
                    </Link>
                  </li>
                ))}
              </ul>
              {found.length > items.length ? <button type="button" onClick={() => { setOpen(false); input.current?.blur(); }}>{t.find.seeAll(found.length, q)}</button> : null}
            </>
          ) : q ? <p>{t.find.none(q)}</p> : (
            <div>
              <small>{t.find.suggest}</small>
              {suggestions.map((s) => <button key={s} type="button" onClick={() => { onType(s); input.current?.focus(); }}>{s}</button>)}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function Mini({ row }: { row: ListRow }) {
  const { tile } = row;
  if (!tile) return <span className="ls-mini" />;
  if ("colors" in tile) return <span className="ls-mini" style={{ background: tile.colors[0] }} />;
  // eslint-disable-next-line @next/next/no-img-element -- a stored mark, drawn as delivered
  return <span className="ls-mini" data-ink={tile.logo.onInk}><img src={tile.logo.src} alt="" decoding="async" /></span>;
}
