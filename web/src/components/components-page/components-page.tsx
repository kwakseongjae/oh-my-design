/**
 * /components and /ko/components: the components of every filled reference, stacked by kind on their own grounds (mock-up
 * chosen by the owner, 2027-01-02). Each is drawn by the same code as on its brand's page and leads there. What was
 * measured for a desktop shows on wide windows only, a phone's bar on narrow ones, and each number counts what one sees.
 */
import type { CSSProperties } from "react";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { PartArt } from "@/components/brand-page/part-art";
import { centred } from "@/components/kit/centred";
import { JsonLd } from "@/components/kit/json-ld";
import { COMPONENTS_PATH, type PageLocale } from "@/components/kit/paths";
import { TopBar } from "@/components/kit/top-bar";
import { collectionLd } from "@/lib/collection-ld";
import type { Company, ComponentsPageModel, KindSection, ShownPart } from "@/lib/components-page.server";
import type { PartKindKey, View } from "@/lib/parts/kinds";
import { COMPONENTS_COPY } from "./copy";
import { Drawing } from "./drawing";
import { FacesNear, KindNav } from "./islands";
import { DrawingsBack } from "./kept";
import { LivePart } from "./live-part";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./components-page.css";

export function ComponentsPage({ page }: { page: ComponentsPageModel }) {
  const { locale, companies, seen, sections, sheets } = page, t = COMPONENTS_COPY[locale];
  return (
    <>
      <TopBar locale={locale} section="components" hrefs={COMPONENTS_PATH} />
      <main id="main" className="kit cp" lang={locale}>
        <JsonLd data={collectionLd({ name: t.h1, description: t.meta.description, path: COMPONENTS_PATH[locale], locale, items: companies.map((c) => ({ name: c.name, path: c.href })) })} />
        <FacesNear sheets={sheets} />
        <DrawingsBack page={COMPONENTS_PATH[locale]} />
        <header className="cp-in cp-head">
          <h1>{t.h1}</h1>
          <p>{seen.wide === seen.phone ? t.sub(seen.wide) : <><span data-on="wide">{t.sub(seen.wide)}</span><span data-on="phone">{t.sub(seen.phone)}</span></>}</p>
        </header>
        <KindNav label={t.nav} kinds={sections.map((s) => ({ id: placeOf(s.kind), children: <>{t.kinds[s.kind]} <Count of={s.count} /></> }))} />
        {sections.map((section) => <Kind key={section.kind} section={section} locale={locale} />)}
        <p className="cp-in cp-note">{t.note}<br />{t.faces}</p>
      </main>
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}

/** "#main" is the page itself and short words may be taken by other parts of it. */
const placeOf = (kind: PartKindKey) => `kind-${kind}`;

/** How many one sees: another number on a phone, where a desktop's are left out. */
const Count = ({ of: { wide, phone } }: { of: Record<View, number> }) => (wide === phone ? <small>{wide}</small> : <><small data-on="wide">{wide}</small><small data-on="phone">{phone}</small></>);

function Kind({ section: { kind, parts, count }, locale }: { section: KindSection; locale: PageLocale }) {
  const t = COMPONENTS_COPY[locale], at = placeOf(kind), cells = (list: readonly ShownPart[]) => list.map((p) => <Cell key={`${p.company.id}/${p.part.name}`} shown={p} kind={kind} locale={locale} />);
  return (
    <section id={at} className="cp-sec" data-kind={kind} aria-labelledby={`${at}-heading`}>
      <h2 id={`${at}-heading`} className="cp-in">{t.kinds[kind]} <Count of={count} /></h2>
      {kind === "open" ? <div className="cp-two" data-on="wide">{twoColumns(parts.filter((p) => p.view === "wide")).map(({ parts: column, tall }, i) => <ul key={i} style={{ "--shape": Number((10 / tall).toFixed(3)) } as CSSProperties}>{cells(column)}</ul>)}</div> : null}
      <ul className={kind === "card" ? "cp-cards" : "cp-wall"}>{cells(kind === "open" ? parts.filter((p) => !p.view) : parts)}</ul>
    </section>
  );
}

/** Two columns of nearly one height: the tallest first, each under the shorter column; in a column they keep their order. `tall`: against a width of 1. */
function twoColumns(parts: readonly ShownPart[]): { parts: ShownPart[]; tall: number }[] {
  const tallOf = ({ part }: ShownPart) => part.height / part.width, columns = [0, 1].map(() => ({ parts: [] as ShownPart[], tall: 0 }));
  for (const p of [...parts].sort((a, b) => tallOf(b) - tallOf(a))) { const column = columns[0].tall <= columns[1].tall ? columns[0] : columns[1]; column.parts.push(p); column.tall += tallOf(p); }
  return columns.filter((c) => c.parts.length).map((c) => ({ ...c, parts: parts.filter((p) => c.parts.includes(p)) }));
}

/** How much of a row a part takes in a wall: small ones many to a row, a wide one half of it or all. */
const roomFor = (width: number) => (width <= 200 ? "s" : width <= 420 ? "m" : width <= 900 ? "l" : "xl");

function Cell({ shown: { company, part, ground, over, bare, dark, lightName, view, live }, kind, locale }: { shown: ShownPart; kind: PartKindKey; locale: PageLocale }) {
  const t = COMPONENTS_COPY[locale], drawing = <Drawing id={`${locale}/${company.id}/${part.name}`} html={part.html} />;
  return (
    <li className="cp-cell" data-brand={company.id} data-on={view} data-dark={dark || undefined} data-light-name={lightName || undefined} data-room={roomFor(part.width)} data-bare={bare} data-live={live ? true : undefined} style={{ "--ground": ground, ...(over ? { "--over": `linear-gradient(${over},${over})`, "--wide": part.width } : {}), ...(kind === "open" ? { "--shape": Number((part.width / part.height).toFixed(3)) } : {}) } as CSSProperties}>
      <div className="cp-art">{live ? <LivePart part={part} live={live} label={t.press(company.name, part.title)}>{drawing}</LivePart> : <PartArt part={part}>{drawing}</PartArt>}</div>
      <a className="cp-go" href={company.href}>
        <span className="cp-tag">
          <CompanyIcon icon={company.icon} />
          <b lang={company.nameLang}>{company.name}</b>
          {" "}<small>{t.height(part.tall)}</small>
          <span className="sr-only">, {part.title}</span>
        </span>
      </a>
    </li>
  );
}

const CompanyIcon = ({ icon }: { icon: Company["icon"] }) => icon && (
  <i data-shape={icon.shape} data-ink={icon.onInk}>
    {/* eslint-disable-next-line @next/next/no-img-element -- a stored mark, drawn as delivered */}
    <img src={icon.src} alt="" loading="lazy" decoding="async" style={centred(icon.shift)} />
  </i>
);
