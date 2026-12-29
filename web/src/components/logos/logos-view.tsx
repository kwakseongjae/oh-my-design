"use client";

/** The collection, in the browser: narrow it by name or country, choose a company, take its files. */
import { useLayoutEffect, useMemo, useState, type MouseEvent } from "react";
import Link from "next/link";
import { centred } from "@/components/kit/centred";
import { trackLogoDownload } from "@/components/kit/analytics";
import { COPY_SAID } from "@/components/kit/copy-said";
import { FindField } from "@/components/kit/find-field";
import { LOGO_WORDS, LogoDues } from "@/components/kit/logo-words";
import type { PageLocale } from "@/components/kit/paths";
import { usePick, watchHash } from "@/components/kit/use-pick";
import { useSvgCopy } from "@/components/kit/svg-copy";
import type { LogoRow } from "@/lib/logo-page.server";
import { LOGOS_COPY } from "./copy";

export function visibleLogo(shown: readonly LogoRow[], id: string) {
  return shown.find((r) => r.id === id) ?? shown[0];
}

export function LogosView({ locale, rows }: { locale: PageLocale; rows: readonly LogoRow[] }) {
  const t = LOGOS_COPY[locale];
  const chips = Object.entries(t.countries).map(([code, name]) => ({ code, name, count: code === "all" ? rows.length : rows.filter((r) => r.country === code).length }));
  const country = usePick(chips.length, 0);
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const [id, setId] = useState("");

  /* #karrot opens the page on that company */
  useLayoutEffect(() => watchHash(setId), []);

  const { code } = chips[country.at];
  const shown = useMemo(
    () => rows.filter((r) => (code === "all" || r.country === code) && (!q || [r.name, ...r.terms].some((term) => term.toLowerCase().includes(q)))),
    [rows, code, q],
  );
  const picked = visibleLogo(shown, id);
  const { group, option } = usePick(shown.length, 0, (i) => {
    setId(shown[i].id);
    history.replaceState(history.state, "", `#${shown[i].id}`);
  }, shown.indexOf(picked));
  // The name is a link for a new tab and for search engines; a plain press chooses, like the rest of the tile.
  const choose = (event: MouseEvent, i: number) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    option(i).onClick();
  };

  return (
    <div className="lg">
      <div className="kit-head lg-top">
        <div>
          <h1 id="logos-heading">{t.h1}</h1>
          <p>{t.sub(rows.length)}</p>
        </div>
        <FindField label={t.find.label} clear={t.find.clear} value={query} onValue={setQuery} />
      </div>
      <div className="kit-chips lg-chips" {...country.group} aria-label={t.country}>
        {chips.map((c, i) => <button key={c.code} className="kit-pick" {...country.option(i)}>{c.name}<small>{c.count}</small></button>)}
      </div>
      <div className="lg-cols">
        {shown.length ? (
          <div className="kit-panel lg-grid" {...group} aria-labelledby="logos-heading">
            {shown.map((r, i) => (
              <div key={r.id} className="kit-card lg-cell">
                <button {...option(i)} aria-label={r.name} lang={r.nameLang}><Picture row={r} /></button>
                <span lang={r.nameLang}>{r.href ? <a href={r.href} tabIndex={-1} onClick={(event) => choose(event, i)}>{r.name}</a> : r.name}</span>
              </div>
            ))}
          </div>
        ) : <p className="lg-none" role="status">{t.find.none(query.trim())}</p>}
        {picked ? <Details key={picked.id} row={picked} locale={locale} /> : null}
      </div>
    </div>
  );
}

const ground = ({ picture }: LogoRow) => ({ "data-shape": picture.shape, "data-ink": picture.onInk, "data-flat": picture.flat });

function Picture({ row }: { row: LogoRow }) {
  return (
    <span className="lg-mark" {...ground(row)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a stored mark, drawn as delivered */}
      <img src={row.picture.src} alt="" loading="lazy" decoding="async" style={centred(row.picture.shift)} />
    </span>
  );
}

function Details({ row, locale }: { row: LogoRow; locale: PageLocale }) {
  const words = LOGO_WORDS[locale];
  const [first] = row.files;
  const places = row.note.from.join(", ");
  return (
    <aside className="kit-panel lg-side" aria-labelledby="logo-name">
      <div className="kit-card lg-show" {...(first ? { "data-ink": first.onDark || undefined } : ground(row))}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the company's file, as delivered */}
        <img src={first?.src ?? row.picture.src} alt={row.name} decoding="async" style={centred(first ? first.shift : row.picture.shift)} />
      </div>
      <div className="kit-card lg-files">
        <h2 id="logo-name" lang={row.nameLang}>{row.href ? <Link href={row.href} prefetch={false}>{row.name}</Link> : row.name}</h2>
        {row.files.map((file) => <FileRow key={file.src} id={row.id} file={file} locale={locale} />)}
      </div>
      <div className="kit-card lg-note">
        <p>{places ? <>{(first ? words.from : words.icon)(places)} </> : null}{words.use}<LogoDues note={row.note} locale={locale} /></p>
      </div>
    </aside>
  );
}

function FileRow({ id, file, locale }: { id: string; file: LogoRow["files"][number]; locale: PageLocale }) {
  const t = LOGOS_COPY[locale], said = COPY_SAID[locale];
  const { state, copy } = useSvgCopy(file.src, () => trackLogoDownload({ reference: id, variant: file.key, how: "copy", location: "logos" }));
  return (
    <div>
      <span>{LOGO_WORDS[locale].kind(file.key, file.onDark)}</span>
      <button type="button" className="kit-pill kit-pill-small" onClick={copy}><span aria-live="polite">{state === "ok" ? said.copied : state === "fail" ? said.failed : t.copy}</span></button>
      <a className="kit-pill kit-pill-small" href={file.src} download={`${id}-${file.src.split("/").pop()}`} onClick={() => trackLogoDownload({ reference: id, variant: file.key, how: "file", location: "logos" })}>{t.get}</a>
    </div>
  );
}
