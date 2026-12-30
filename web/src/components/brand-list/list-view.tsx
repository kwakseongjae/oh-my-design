"use client";

/**
 * The list of brands, in the browser. Every reference is in the HTML as a link, in the section of its field; a field's
 * section opens by its own address (#food), which CSS alone answers, so it works before and without scripts. Scripts add
 * the search, the older addresses (?region=, ?domain=, ?collection=, ?q=), and the way back to the card one left.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandCard, FieldCard } from "@/components/kit/brand-card";
import { watchHash } from "@/components/kit/use-pick";
import { FindField } from "@/components/kit/find-field";
import { catalogPathFor } from "@/lib/i18n/ko-detail";
import { trackDetailOpen } from "@/lib/design-systems/analytics";
import type { BrandListModel, ListGroup, ListRow } from "@/lib/brand-list.server";
import { LIST_COPY, type ListCopy } from "./copy";

const GRID = { "--cols": 4, "--cols-s": 2 } as CSSProperties;
const LEFT_KEY = "omd:brands:left";
/** Where a person was when they opened a brand: the address, the card, and how far down the window it stood. */
interface Left { at: string; id: string; top: number; t: number }
const here = () => location.pathname + location.search + location.hash;

/**
 * One thing at a time, and the address says which: a search looks through every company, a field shows all of its own,
 * and only without either does an older filter count. The list has one order, so an old ?sort= goes too.
 */
export function listAddress(href: string, field: boolean) {
  const url = new URL(href);
  url.searchParams.delete("sort");
  if (field || url.searchParams.get("q")) for (const older of ["region", "domain", "collection"]) url.searchParams.delete(older);
  return url;
}
const readdress = (url: URL) => { if (url.href !== location.href) history.replaceState(history.state, "", url); };

export function ListView({ list, count }: { list: BrandListModel; count: number }) {
  const t = LIST_COPY[list.locale];
  const { rows, fields } = list;
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const [query, setQuery] = useState("");
  const [field, setField] = useState<string | null>(null);
  const [groups, setGroups] = useState<ListGroup[]>([]);
  const q = query.trim().toLowerCase();
  const root = useRef<HTMLDivElement>(null);

  /* the address says what is open; read it before the first paint, and whenever it changes */
  useLayoutEffect(() => watchHash((hash) => {
    const open = fields.some((f) => f.key === hash) ? hash : null;
    const url = listAddress(location.href, !!open);
    readdress(url);
    setQuery(url.searchParams.get("q") ?? "");
    setField(open);
    setGroups(list.groups.filter((g) => url.searchParams.get(g.param) === g.value));
    // The browser went to the field while the filtered list still stood above it.
    if (open && root.current?.dataset.view === "group") requestAnimationFrame(() => document.querySelector(".ls-field[data-open]")?.scrollIntoView());
  }), [list, fields]);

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
    readdress(listAddress(url.href, false));
    if (value.trim()) setGroups([]);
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
      <div className="kit-head ls-top">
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
          <Heading title={groups.map((g) => g.title).join(", ")} count={t.count(picked.length)} all={t.all} href={`${catalogPathFor(list.locale)}#fields`} />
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
        <div className="kit-panel" style={GRID}>{fields.map((f) => <FieldCard key={f.key} name={f.name} count={t.count(f.ids.length)} faces={f.faces} href={`#${f.key}`} on={f.key === field} />)}</div>
      </section>
    </div>
  );
}

/** `href`: from an older address, the page without its filter. */
function Heading({ title, count, all, href = "#fields" }: { title: string; count: string; all: string; href?: string }) {
  return (
    <div className="ls-head">
      <h2>{title} <span>{count}</span></h2>
      <a className="kit-pill kit-pill-small" href={href}>{all}</a>
    </div>
  );
}

/**
 * The search field: while typing, the first six matches as links, and a last row that closes the list over the page of all
 * matches. Empty and focused, a few things to try. Arrow keys move, Enter opens, Escape or a press outside closes.
 */
function Find({ t, query, onType, found, suggestions }: { t: ListCopy; query: string; onType: (q: string) => void; found: readonly ListRow[]; suggestions: readonly string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const input = () => wrap.current?.querySelector("input");
  const q = query.trim();
  const items = q ? found.slice(0, 6) : [];
  const expanded = open && items.length > 0;
  const close = () => { setOpen(false); setActive(-1); };

  useEffect(() => {
    const onDown = (event: PointerEvent) => { if (!wrap.current?.contains(event.target as Node)) close(); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const go = (row: ListRow) => {
    close();
    trackDetailOpen({ reference: row.id, source: "search-preview" });
    router.push(row.href);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape") close();
    else if (event.key === "Enter") {
      if (open && items[active]) { event.preventDefault(); go(items[active]); } else close();
    } else if (items.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setOpen(true);
      setActive((i) => (event.key === "ArrowDown" ? Math.min(i + 1, items.length - 1) : Math.max(i - 1, -1)));
    }
  };

  return (
    <div className="ls-find" ref={wrap} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) close();
    }}>
      <FindField
        label={t.find.label} clear={t.find.clear} value={query} role="combobox" aria-expanded={expanded} aria-controls={expanded ? "ls-found" : undefined} aria-autocomplete="list"
        aria-activedescendant={expanded && items[active] ? `ls-found-${items[active].id}` : undefined}
        onValue={(value) => { onType(value); setActive(-1); setOpen(true); }} onFocus={() => { setActive(-1); setOpen(true); }} onKeyDown={onKeyDown}
      />
      {open ? (
        /* Safari gives no focus to what is pressed: without this the list would close before the press counts. */
        <div className="ls-found" onMouseDown={(event) => event.preventDefault()}>
          {items.length ? (
            <>
              <ul id="ls-found" role="listbox" aria-label={t.find.label}>
                {items.map((r, i) => (
                  <li key={r.id} id={`ls-found-${r.id}`} role="option" aria-selected={i === active}>
                    <Link href={r.href} prefetch={false} tabIndex={-1} onMouseEnter={() => setActive(i)} onClick={() => { close(); trackDetailOpen({ reference: r.id, source: "search-preview" }); }}>
                      <Mini row={r} />
                      <b lang={r.nameLang}>{r.name}</b>
                      <small>{r.kind}</small>
                    </Link>
                  </li>
                ))}
              </ul>
              {found.length > items.length ? <button type="button" onClick={() => { close(); input()?.blur(); }}>{t.find.seeAll(found.length, q)}</button> : null}
            </>
          ) : q ? <p>{t.find.none(q)}</p> : (
            <div>
              <small>{t.find.suggest}</small>
              {suggestions.map((s) => <button key={s} type="button" onClick={() => { onType(s); input()?.focus(); }}>{s}</button>)}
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
  return <span className="ls-mini" data-shape={tile.logo.shape} data-ink={tile.logo.onInk} data-flat={tile.logo.flat}><img src={tile.logo.src} alt="" decoding="async" /></span>;
}
