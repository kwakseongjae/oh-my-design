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
import { COMPONENTS_PATH } from "@/components/kit/paths";
import { TopBar } from "@/components/kit/top-bar";
import { collectionLd } from "@/lib/collection-ld";
import type { Company, ComponentsPageModel, KindSection, ShownPart } from "@/lib/components-page.server";
import type { PartKindKey, View } from "@/lib/parts/kinds";
import { COMPONENTS_COPY, type ComponentsCopy } from "./copy";
import { FacesNear, KindNav } from "./islands";
import { LivePart } from "./live-part";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./components-page.css";

export function ComponentsPage({ page }: { page: ComponentsPageModel }) {
  const { locale, companies, sections, sheets } = page, t = COMPONENTS_COPY[locale];
  return (
    <>
      <TopBar locale={locale} section="components" hrefs={COMPONENTS_PATH} />
      <main id="main" className="kit cp" lang={locale}>
        <JsonLd data={collectionLd({ name: t.h1, description: t.meta.description, path: COMPONENTS_PATH[locale], locale, items: companies.map((c) => ({ name: c.name, path: c.href })) })} />
        <FacesNear sheets={sheets} />
        <header className="cp-in cp-head">
          <h1>{t.h1}</h1>
          <p>{t.sub(companies.length)}</p>
        </header>
        <KindNav label={t.nav} kinds={sections.map((s) => ({ id: placeOf(s.kind), children: <>{t.kinds[s.kind]} <Count of={s.count} /></> }))} />
        {sections.map((section) => <Kind key={section.kind} section={section} t={t} />)}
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

function Kind({ section: { kind, parts, count }, t }: { section: KindSection; t: ComponentsCopy }) {
  const at = placeOf(kind), cells = (list: readonly ShownPart[]) => list.map((p) => <Cell key={`${p.company.id}/${p.part.name}`} shown={p} kind={kind} t={t} />);
  return (
    <section id={at} className="cp-sec" data-kind={kind} aria-labelledby={`${at}-heading`}>
      <h2 id={`${at}-heading`} className="cp-in">{t.kinds[kind]} <Count of={count} /></h2>
      {kind === "open" ? <div className="cp-two" data-on="wide">{twoColumns(parts.filter((p) => p.view === "wide")).map(({ parts: column, tall }, i) => <ul key={i} style={{ "--shape": Number((10 / tall).toFixed(3)) } as CSSProperties}>{cells(column)}</ul>)}</div> : null}
      <ul className={kind === "card" ? "cp-cards" : "cp-wall"}>{cells(kind === "open" ? parts.filter((p) => !p.view) : parts)}</ul>
    </section>
  );
}

/** Two columns as nearly of one height as these parts allow, in their order; `tall`: against a width of 1. Every share of them is tried: they are few. */
function twoColumns(parts: readonly ShownPart[]): { parts: ShownPart[]; tall: number }[] {
  const tallOf = (list: readonly ShownPart[]) => list.reduce((sum, { part }) => sum + part.height / part.width, 0), share = (n: number, side: number) => parts.filter((_, i) => ((n >> i) & 1) === side);
  const apart = (n: number) => Math.abs(tallOf(share(n, 0)) - tallOf(share(n, 1)));
  let best = 0;
  // The first stays in the first column, so each share is tried once.
  for (let n = 2; n < 2 ** parts.length; n += 2) if (apart(n) < apart(best)) best = n;
  return [0, 1].map((side) => { const own = share(best, side); return { parts: own, tall: tallOf(own) }; });
}

/** How much of a row a part takes in a wall: small ones many to a row, a wide one half of it or all. */
const roomFor = (width: number) => (width <= 200 ? "s" : width <= 420 ? "m" : width <= 900 ? "l" : "xl");

function Cell({ shown: { company, part, ground, over, bare, dark, view, live }, kind, t }: { shown: ShownPart; kind: PartKindKey; t: ComponentsCopy }) {
  return (
    <li className="cp-cell" data-brand={company.id} data-on={view} data-dark={dark || undefined} data-room={roomFor(part.width)} data-bare={bare} data-live={live ? true : undefined} style={{ "--ground": ground, ...(over ? { "--over": `linear-gradient(${over},${over})`, "--wide": part.width } : {}), ...(kind === "open" ? { "--shape": Number((part.width / part.height).toFixed(3)) } : {}) } as CSSProperties}>
      <div className="cp-art">{live ? <LivePart part={part} live={live} label={t.press(company.name, part.title)} /> : <PartArt part={part} />}</div>
      <a className="cp-go" href={company.href}>
        <span className="cp-tag">
          <CompanyIcon icon={company.icon} />
          <b lang={company.nameLang}>{company.name}</b>
          <span className="sr-only"> {part.title} </span>
          <small>{t.height(Math.round(part.height))}</small>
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
