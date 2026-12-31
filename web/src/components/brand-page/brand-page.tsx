/**
 * One brand's page: /design-systems/<id> and /ko/design-systems/<id> (owner-approved mock-up "B", 2026-12-29).
 *
 * One centred column. The first screen says who it is and hands the file over (`#use`: copy it, or connect an agent; old
 * /builder?ref= links land there). Then what the file records, drawn: colours, what we read in it, type, shape, parts,
 * logo, screens; then what to ask for, the agents, and companies like it. Every section comes from the reference
 * (lib/brand-page/page.server.ts) and is absent when there is nothing to show. The file itself is copied, not printed.
 */
import type { CSSProperties } from "react";
import Link from "next/link";
import { AgentRow, AgentTile } from "@/components/kit/agent-mark";
import { AgentSteps } from "@/components/kit/agent-steps";
import { BrandCard } from "@/components/kit/brand-card";
import { COPY_SAID } from "@/components/kit/copy-said";
import { Mark } from "@/components/kit/mark";
import { screensServicePath } from "@/components/screens/copy";
import { ScreensNotice } from "@/components/screens/notice";
import { SCREENS_NOTICE } from "@/components/screens/notice-copy";
import { AGENT_MARKS } from "@/data/agent-marks";
import { AGENTS, FIRST_AGENT, handoverOf } from "@/data/agents";
import type { About, BrandPageModel, Fact, LogoCard, ScreensSection, ShapeSection, TypeSection } from "@/lib/brand-page/page.server";
import { faceFor } from "@/lib/brand-page/recorded";
import { contrastRatio } from "@/lib/contrast";
import { alternativeLine, BRAND_PAGE_COPY, cornerLine, faceLine, ownLine, partFaceLine, roleLine, spacingLine, toldLines, valueLine, type BrandPageCopy } from "./copy";
import { CopyDoc, DocProvider } from "./doc";
import { Faces, InFace, WhenHere } from "./faces";
import { groundFor } from "@/lib/brand-page/ground";
import { Sample } from "./sample";
import { centred } from "@/components/kit/centred";
import { LOGO_WORDS, LogoDues } from "@/components/kit/logo-words";
import { Roles, Tray } from "./record";
import { AskCopy, CodeCopy, ColorStrip, ConnectPanel, FollowBar, LogoActions, OfficialLink, PageStart } from "./islands";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./brand-page.css";

const cols = (wide: number, narrow = 1) => ({ "--cols": wide, "--cols-s": narrow }) as CSSProperties;

export function BrandPage({ page, designMd }: { page: BrandPageModel; designMd: string }) {
  const t = BRAND_PAGE_COPY[page.locale];
  // A file written from prose shows no value, so nothing is said of where its values were read.
  const values = Boolean(page.strip.length || page.facts.length || page.type || page.shape || page.parts.length || page.told.length);
  return (
    <DocProvider reference={page.id} md={designMd}>
      <PageStart reference={page.id} />
      <Faces faces={page.faces}>
      <div className="kit" lang={page.locale}>
        <div className="kit-w kit-end">
          <Hero page={page} t={t} />
          {page.strip.length ? <ColorStrip copied={t.copied} colors={page.strip.map((c) => ({ ...c, copy: t.copyColor(c.label?.replaceAll("\u00ad", "") ?? c.name, c.hex) }))} /> : null}
          {page.facts.length ? <Facts facts={page.facts} t={t} /> : null}
          {page.about ? <AboutSection about={page.about} t={t} /> : null}
          {page.roles.length ? <Roles roles={page.roles} t={t} /> : null}
          {page.drawn.length ? <Tray page={page} t={t} /> : null}
          {page.type ? <Type type={page.type} t={t} /> : null}
          {page.shape ? <Shape shape={page.shape} t={t} /> : null}
          {page.parts.length || page.told.length ? <Parts page={page} t={t} /> : null}
          {(values && page.source) || page.refuses || page.shut || page.official ? <p className="kit-note bp-source"><Source page={values ? page : { ...page, source: null }} t={t} /></p> : null}
          {page.logos.length ? <Logos page={page} t={t} /> : null}
          {page.screens ? <Screens page={page} screens={page.screens} t={t} /> : null}
          <Asks page={page} t={t} />
          <Connect page={page} t={t} />
          {page.near.length ? (
            <section className="kit-sec" aria-labelledby="related-heading">
              <h2 id="related-heading">{t.near}</h2>
              <div className="kit-panel" style={cols(4, 2)}>{page.near.map((brand) => <BrandCard key={brand.id} brand={brand} />)}</div>
            </section>
          ) : null}
        </div>
        <FollowBar label={t.use}>
          <b>{t.h1(page.name)}</b>
          <a className="kit-pill" href="#connect"><AgentRow />{t.connect}</a>
          <CopyDoc labels={t.copyShort} />
        </FollowBar>
      </div>
      </Faces>
    </DocProvider>
  );
}

/** How much of a line a name takes: a letter of a CJK script is nearly twice as wide as a Latin one. */
const breadth = (name: string) => [...name].reduce((n, c) => n + (/[\u1100-\uffff]/.test(c) ? 1.8 : 1), 0);

function Hero({ page, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  return (
    <section className="bp-hero">
      {page.picture ? <Mark logo={page.picture} /> : null}
      <h1 data-long={breadth(page.name) > 13 || undefined}>{page.name} <span>DESIGN.md</span></h1>
      {page.line ? <p>{page.line}</p> : null}
      <div id="use" className="bp-do" role="group" aria-label={t.use}>
        <CopyDoc labels={t.copyMd} />
        <a className="kit-pill" href="#connect"><AgentRow />{t.connect}</a>
      </div>
    </section>
  );
}

function Facts({ facts, t }: { facts: readonly Fact[]; t: BrandPageCopy }) {
  return (
    <div className="kit-panel bp-facts" data-n={facts.length}>
      {facts.map((fact) => {
        const names = fact.kind === "faces" ? [...new Set(fact.names.map((n) => n || t.system))].join(", ") : "";
        return (
          <div key={fact.kind} className="kit-card" data-kind={fact.kind}>
            <strong data-long={names.length > 34 || undefined}>
              {fact.kind === "lead" ? <><i style={{ background: fact.hex }} />{fact.hex}</> : fact.kind === "faces" ? names : [fact.size, fact.line].filter(Boolean).join(" / ")}
            </strong>
            <small>{t.facts[fact.kind]}</small>
          </div>
        );
      })}
    </div>
  );
}

function AboutSection({ about, t }: { about: About; t: BrandPageCopy }) {
  return (
    <section className="kit-sec" aria-labelledby="about-heading">
      <div className="bp-about">
        <h2 id="about-heading">{about.lede}</h2>
        {about.body.map((text) => <p key={text}>{text}</p>)}
      </div>
      <div className="kit-panel bp-points" style={cols(2)}>
        {about.points.map(({ title, text, value }) => {
          const line = valueLine(t, value);
          return (
            <div key={title} className="kit-card">
              <b>{title}</b>
              <p>{text}</p>
              {value.kind === "color" ? <em><u style={{ background: value.hex, color: contrastRatio(value.hex, "#ffffff") >= 4.5 ? "#ffffff" : "#13131a" }}>{value.hex}</u></em>
                : value.kind === "part" ? <em><Sample sample={value.sample} word={t.parts.sample.main} still /></em>
                  : line ? <InFace as="em" face={value.kind === "names" ? faceFor(value.face, line) : undefined}>{line}</InFace> : null}
            </div>
          );
        })}
      </div>
      <p className="kit-note">{t.ours}</p>
    </section>
  );
}

/** Six columns: how many each of the smaller faces takes, so that every row is full. */
const FACE_SPAN: Record<number, readonly number[]> = { 1: [6], 2: [3, 3], 3: [2, 2, 2], 4: [3, 3, 3, 3], 5: [2, 2, 2, 3, 3], 6: [2, 2, 2, 2, 2, 2] };

function Type({ type, t }: { type: TypeSection; t: BrandPageCopy }) {
  const { lead, others, rows, alternatives } = type;
  // The lines appear together: the sentence above them speaks of them all.
  const needs = rows.flatMap((r) => r.specimen?.needs ?? []);
  const line = rows.length ? t.type.set(type) : null, below = lead ? faceLine(t.type, lead, type) : "", before = lead ? faceLine(t.type, lead, type, false) : "";
  return (
    <section className="kit-sec" aria-labelledby="type-heading">
      <h2 id="type-heading">{t.type.title}</h2>
      <div className="kit-panel bp-type">
        {lead ? (
          <div className="kit-card bp-face">
            <div>
              <InFace as="strong" face={lead.name ? faceFor(lead.live, lead.name) : undefined}>{lead.name || t.system}</InFace>
              <WhenHere needs={lead.live?.needs ?? []} otherwise={before ? <p>{before}</p> : null}>{below ? <p>{below}</p> : null}</WhenHere>
            </div>
            {lead.live && lead.glyphs ? <InFace as="div" face={lead.live} only className="bp-glyphs" aria-hidden="true">{lead.glyphs}</InFace> : null}
          </div>
        ) : null}
        {others.map((face, i) => (
          <div key={face.name + face.role} className="kit-card bp-other" style={{ "--span": FACE_SPAN[others.length][i] } as CSSProperties}>
            <strong>{face.name || t.system}</strong>
            <small>{roleLine(t.type, face)}</small>
          </div>
        ))}
        {rows.length ? (
          <ul className="kit-card bp-sizes" data-placed={rows.some((r) => r.use) || undefined}>
            {line ? <li><WhenHere needs={needs} otherwise={<small>{t.type.onlySizes}</small>}><small>{line}</small></WhenHere></li> : null}
            {rows.map((r) => {
              const numbers = <span className="bp-size" data-room={r.specimen ? true : undefined} style={{ "--fz": `${r.size}px` } as CSSProperties}><i /><small>{t.type.step(r.name, r.weight)}</small></span>;
              return (
                <li key={`${r.size} ${r.weight}`}>
                  <code>{r.line ? `${r.size} / ${r.line}` : r.size}</code>
                  {r.specimen ? (
                    <WhenHere needs={needs} otherwise={numbers}>
                      <span lang={r.specimen.lang} style={{ "--fz": `${r.size}px`, fontFamily: r.specimen.css, fontWeight: r.specimen.weight ?? r.weight } as CSSProperties}>{r.specimen.text}</span>
                    </WhenHere>
                  ) : numbers}
                  {r.use ? <small>{r.use}</small> : null}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
      {alternatives.length ? (
        <div className="kit-panel bp-alts" style={cols(alternatives.length === 4 ? 2 : alternatives.length)}>
          <h3>{t.type.alternatives}</h3>
          {alternatives.map((a) => (
            <div key={a.family} className="kit-card">
              <InFace as="div" face={a} only lang={a.lang} style={{ fontWeight: a.weight }}>{a.sample}</InFace>
              <strong>{a.family}</strong>
              {alternativeLine(t.type, a) ? <p>{alternativeLine(t.type, a)}</p> : null}
              <div className="bp-foot">
                <small>{[lead && a.instead.includes(lead.name) ? null : t.type.instead(a.instead.map((n) => n || t.system)), ...a.scripts.map((s) => t.type.scripts[s]), a.free ? t.type.free : null].filter(Boolean).join(", ")}</small>
                {a.code ? <CodeCopy text={a.code} labels={t.type.code} /> : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function Shape({ shape, t }: { shape: ShapeSection; t: BrandPageCopy }) {
  const { spacing, corners, shadows } = shape;
  const cells = [spacing && t.shape.spacing, corners && t.shape.corners, shadows.length ? t.shape.shadows : null].filter((c): c is string => Boolean(c));
  return (
    <section className="kit-sec" aria-labelledby="shape-heading">
      <h2 id="shape-heading">{cells.map((c, i) => (i && t === BRAND_PAGE_COPY.en ? c.toLowerCase() : c)).join(", ")}</h2>
      <div className="kit-panel bp-shape" style={{ ...cols(cells.length), ...(shape.color ? { "--c": shape.color } : {}) } as CSSProperties} data-pale={shape.pale || !shape.color || undefined} data-deep={shape.deep || !shape.color || undefined}>
        {spacing ? (
          <div className="kit-card">
            <strong>{t.shape.spacing}</strong>
            <small>{spacingLine(t, spacing)}</small>
            <div className="bp-steps" aria-hidden="true">{spacing.shown.map((v) => <i key={v} style={{ width: v, height: v }} />)}</div>
          </div>
        ) : null}
        {corners ? (
          <div className="kit-card">
            <strong>{t.shape.corners}</strong>
            <small>{cornerLine(t, corners)}</small>
            <div className="bp-corners" aria-hidden="true">{corners.shown.map((css) => <i key={css} style={{ borderRadius: css }} data-pill={(css !== "50%" && parseFloat(css) > 40) || undefined} />)}</div>
          </div>
        ) : null}
        {shadows.length ? (
          <div className="kit-card">
            <strong>{t.shape.shadows}</strong>
            <small>{t.shape.kinds(shadows.length)}</small>
            <div className="bp-shadows" aria-hidden="true">{shadows.map((css) => <i key={css} style={{ boxShadow: css }} />)}</div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Parts({ page: { parts, told, type }, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  const n = parts.length + told.length;
  const samples = parts.map((p) => p.sample), own = ownLine(t.parts, samples), plain = samples.length ? ownLine(t.parts, samples, false) : undefined;
  return (
    <section className="kit-sec" aria-labelledby="parts-heading">
      <h2 id="parts-heading">{t.parts.title}</h2>
      <div className="kit-panel" style={cols(n === 4 ? 2 : n)}>
        {parts.map((part) => {
          const face = partFaceLine(t.parts, part.sample.family, type?.lead?.live);
          return (
          <div key={part.sample.name} className="kit-card bp-plate bp-part" data-ground={groundFor(part.sample)}>
            <Sample sample={part.sample} word={t.parts.sample[part.kind]} />
            <div className="bp-said">
              <small>{t.parts.kind[part.kind]}</small>
              <small>{t.parts.spec(part.sample)}</small>
              {part.use ? <small>{part.use}</small> : null}
              {/* A product's button beside its marketing site's is not one set, so each part says where it was read. */}
              {part.sample.site ? <small>{part.sample.site}</small> : null}
              {face ? <WhenHere needs={part.sample.family!.needs}><small>{face}</small></WhenHere> : null}
            </div>
          </div>
          );
        })}
        {told.map((part) => (
          <div key={part.button.name} className="kit-card bp-plate bp-part">
            <dl className="bp-told">{toldLines(t.parts, part).map(({ what, value }) => <div key={what}><dt>{what}</dt><dd>{value}</dd></div>)}</dl>
            <div className="bp-said">
              <small>{t.parts.kind[part.kind]}</small>
              <small>{t.parts.spec({ height: part.button.height, radius: part.button.radius })}</small>
              {part.button.site ? <small>{part.button.site}</small> : null}
            </div>
          </div>
        ))}
      </div>
      {told.length ? <p className="kit-note">{t.parts.told}</p> : null}
      <WhenHere needs={samples.flatMap((s) => s.family?.needs ?? [])} otherwise={plain ? <p className="kit-note">{plain}</p> : null}>{own ? <p className="kit-note">{own}</p> : null}</WhenHere>
    </section>
  );
}

function Logos({ page, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  return (
    <section className="kit-sec" aria-labelledby="logo-heading">
      <h2 id="logo-heading">{t.logo.title}</h2>
      <div className="kit-panel" style={cols(page.logos.length)}>
        {page.logos.map((card: LogoCard) => {
          const file = card.picture.src.split("/").pop()!;
          return (
            <div key={card.key + card.onDark} className="kit-card bp-plate bp-logo" data-ground={card.onDark ? "dark" : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element -- the company's file, as delivered */}
              <img src={card.picture.src} alt={`${page.name} ${LOGO_WORDS[page.locale].kind(card.key, card.onDark)}`} loading="lazy" decoding="async" style={centred(card.picture.shift)} />
              <LogoActions reference={page.id} variant={card.key} href={card.picture.src} name={`${page.id}-${file}`} labels={t.logo.copy} get={t.logo.get} />
            </div>
          );
        })}
      </div>
      {page.logoNote ? <p className="kit-note"><LogoDues note={page.logoNote} locale={page.locale} /></p> : null}
    </section>
  );
}

function Screens({ page, screens, t }: { page: BrandPageModel; screens: ScreensSection; t: BrandPageCopy }) {
  const all = screensServicePath(page.locale, page.id);
  const notice = SCREENS_NOTICE[page.locale];
  return (
    <section id="screens" className="kit-sec" aria-labelledby="screens-heading">
      <h2 id="screens-heading">{t.screens.title}</h2>
      {screens.phones.length ? (
        <ul className="bp-shots">
          {screens.phones.map((shot) => (
            <li key={shot.key}>
              <Link href={`${all}#${shot.key}`} prefetch={false}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a still from the image store, through our own path */}
                <img src={shot.src} alt={t.screens.alt(shot.title)} width={390} height={780} loading="lazy" decoding="async" />
              </Link>
            </li>
          ))}
        </ul>
      ) : screens.wide ? (
        <Link className="kit-panel bp-wide" href={`${all}?device=desktop#${screens.wide.key}`} prefetch={false}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a still from the image store, through our own path */}
          <img src={screens.wide.src} alt={t.screens.alt(screens.wide.title)} width={1440} height={900} loading="lazy" decoding="async" />
        </Link>
      ) : null}
      {screens.masked ? <p className="kit-note">{notice.masked}.</p> : null}
      {screens.published ? <ScreensNotice t={notice} scope="service" shot={screens.shot ? { from: screens.shot, to: screens.shot } : null} signedOut={screens.signedOut} service={page.id} className="kit-note" /> : null}
    </section>
  );
}

function Asks({ page, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  return (
    <section className="kit-sec" aria-labelledby="ask-heading">
      <h2 id="ask-heading">{t.ask.title}</h2>
      <div className="kit-panel" style={cols(page.asks.length)}>
        {page.asks.map(({ kind, text }) => (
          <div key={kind} className="kit-card bp-ask">
            <p>{text}</p>
            <div className="bp-foot"><small>{t.ask.kind[kind]}</small><AskCopy reference={page.id} kind={kind} text={text} labels={t.ask.copy} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Connect({ page, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  return (
    <section id="connect" className="kit-sec" aria-labelledby="connect-heading">
      <h2 id="connect-heading">{t.agents.title}</h2>
      <div className="kit-panel">
        <ConnectPanel
          reference={page.id} start={AGENTS.findIndex((a) => a.id === FIRST_AGENT.brand)} label={t.agents.list} said={COPY_SAID[page.locale]}
          agents={AGENTS.map((a) => ({ give: handoverOf(a, page.locale), name: AGENT_MARKS[a.id].name[page.locale], tile: <AgentTile id={a.id} />, steps: <AgentSteps agent={a} locale={page.locale} company={page.name} /> }))}
        />
      </div>
    </section>
  );
}

/** One page, however its address is written. */
const placeOf = (url: string) => { const { hostname, pathname, search } = new URL(url); return hostname.replace(/^www\./, "") + pathname.replace(/\/+$/, "") + search; };

/** Where the values were read, as one sentence at the foot, after another where the site refuses automated reading: each site is a link to a page of it that a value was read on. The company's own design site is linked too, unless it is one of those pages. */
function Source({ page, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  const { source, official } = page, said = page.refuses ? t.source.refuses : t.source;
  const isOfficial = (url: string) => official !== null && placeOf(url) === placeOf(official);
  const named = source?.hosts.some((h) => isOfficial(h.url)) ?? false;
  return (
    <>
      {page.refuses ? t.source.refuses.said(page.refuses) : null}
      {source && !source.hosts.length && source.days ? said.bare(source.days) : null}
      {source?.hosts.length ? (
        <>
          {said.before}
          {source.hosts.map(({ name, url }, i) => <span key={name}>{i ? t.source.between : ""}{isOfficial(url) ? <OfficialLink reference={page.id} href={url}>{name}</OfficialLink> : <a href={url} target="_blank" rel="noopener noreferrer">{name}</a>}</span>)}
          {said.after(source.more, source.days)}
        </>
      ) : null}
      {page.shut ? <>{" "}{t.source.shut(page.shut)}</> : null}
      {official && !named ? <> <OfficialLink reference={page.id} href={official}>{t.source.official}</OfficialLink></> : null}
    </>
  );
}
