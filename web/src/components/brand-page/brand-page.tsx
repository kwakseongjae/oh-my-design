/**
 * One brand's page: /design-systems/<id> and /ko/design-systems/<id> (owner-approved mock-ups, 2026-12-28).
 *
 * The first screen says who it is and hands the file over (`#use`: Copy DESIGN.md, Download; old /builder?ref= links land
 * there). Then the values that say most, the text for an agent, the logo, the parts, the real screens, the type, the
 * whole file and four brands like it. Every section comes from what the reference records (lib/brand-page/page.server.ts)
 * and is absent when there is nothing to show; the whole file always is.
 */
import type { CSSProperties } from "react";
import Link from "next/link";
import { AgentTile } from "@/components/kit/agent-tile";
import { BrandCard } from "@/components/kit/brand-card";
import { Icon } from "@/components/kit/icons";
import { Mark } from "@/components/kit/mark";
import { CONNECT_PATH } from "@/components/kit/paths";
import { RightsNote } from "@/components/kit/rights-note";
import { SectionHead } from "@/components/kit/section-head";
import { ReferenceShareButton } from "@/components/reference-share-button";
import { screensServicePath } from "@/components/screens/copy";
import { ScreensNotice } from "@/components/screens/notice";
import { SCREENS_NOTICE } from "@/components/screens/notice-copy";
import { AGENT_MARKS } from "@/data/agent-marks";
import { shownAgents } from "@/data/agents";
import type { BrandPageModel, LogoSection, Part, ScreensSection, TypeSection } from "@/lib/brand-page/page.server";
import type { ComponentSample, DrawnState, StateKey } from "@/lib/brand-page/recorded";
import { LOGO_REMOVAL_URL } from "@/lib/brand-logos";
import { contrastRatio } from "@/lib/contrast";
import { AgentPanel, type AgentChoice } from "./agent-panel";
import { BRAND_PAGE_COPY, usesPageSize, type BrandPageCopy } from "./copy";
import { CopyDoc, DocLink, DocProvider, DocToggle, DownloadDoc, FullText } from "./doc";
import { ColorStrip, LogoDownload, OfficialLink, PageStart } from "./islands";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./brand-page.css";

export function BrandPage({ page, designMd }: { page: BrandPageModel; designMd: string }) {
  const t = BRAND_PAGE_COPY[page.locale];
  const kind = page.crumbs[1].label;
  return (
    <DocProvider reference={page.id} md={designMd}>
      <PageStart reference={page.id} stylesheets={page.type || page.parts ? page.stylesheets : []} />
      <div className="kit" lang={page.locale}>
        <div className="kit-w">
          <Hero page={page} t={t} />
          <Facts page={page} t={t} />
          <Agents page={page} t={t} />
          {page.logos ? <Logos id={page.id} name={page.name} logos={page.logos} t={t} /> : null}
          {page.parts ? <Parts parts={page.parts} t={t} /> : null}
          {page.screens ? <Screens page={page} screens={page.screens} t={t} /> : null}
          {page.type ? <Type type={page.type} t={t} /> : null}
          <section className="kit-sec" aria-labelledby="md-heading">
            <SectionHead id="md-heading" title={t.doc.title} lead={t.doc.lead} rest={t.doc.rest(page.kb)} more={<DocToggle labels={{ open: t.doc.open, close: t.doc.close }} />} />
            <div className="kit-panel bp-one"><FullText /></div>
          </section>
          {page.near.length ? (
            <section className="kit-sec" aria-labelledby="related-heading">
              <SectionHead id="related-heading" title={t.near.title} rest={t.near.rest(kind)} />
              <div className="kit-panel">{page.near.map((brand) => <BrandCard key={brand.id} brand={brand} />)}</div>
            </section>
          ) : null}
        </div>
      </div>
      <RightsNote locale={page.locale} />
    </DocProvider>
  );
}

function Hero({ page, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  return (
    <section className="bp-hero" style={page.color ? ({ "--c": page.color } as CSSProperties) : undefined}>
      <nav className="bp-crumb" aria-label={t.trail}>
        <ol>
          {page.crumbs.map((c, i) => (
            <li key={c.href}>
              {i < page.crumbs.length - 1 ? <Link href={c.href} prefetch={false}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      {page.picture ? <div className="bp-halo"><Mark picture={{ logo: page.picture }} /></div> : null}
      {/* The page's one h1. The file's own title, in the full text below, is plain text. */}
      <h1>{t.h1(page.name)}</h1>
      {page.line ? <p className="bp-sub">{page.line}</p> : null}
      <div id="use" className="kit-acts bp-acts" role="group" aria-label={t.use}>
        <a className="kit-pill kit-pill-primary" href="#give">{t.agents.title}</a>
        <CopyDoc labels={t.copyMd} />
        <DownloadDoc label={t.download} />
      </div>
    </section>
  );
}

function Facts({ page, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  return (
    <section className="kit-sec bp-facts" aria-label={t.h1(page.name)}>
      {page.strip.length || page.facts.length ? (
        <div className="kit-panel" style={{ "--cols": Math.min(4, page.facts.length) || 1, "--cols-s": Math.min(2, page.facts.length) || 1 } as CSSProperties}>
          {page.strip.length ? <ColorStrip copied={t.copied} colors={page.strip.map((c) => ({ ...c, copy: t.copyColor(c.label, c.hex) }))} /> : null}
          {page.facts.map((fact) => {
            const { value, label } = t.fact(fact.kind, fact.value, fact.place);
            return (
              <div key={fact.kind} className="kit-card bp-fact">
                <strong className="kit-num" data-long={value.length > 15 || undefined}>{fact.kind === "lead" ? <i style={{ background: fact.value }} /> : null}<span>{value}</span></strong>
                <p>{label}</p>
              </div>
            );
          })}
        </div>
      ) : null}
      <div className="kit-note bp-source">
        {page.source ? <p>{page.source}</p> : null}
        <p>
          {page.official ? <OfficialLink reference={page.id} href={page.official}>{t.official}</OfficialLink> : null}
          <ReferenceShareButton reference={page.id} location="ref_detail" labels={t.share} path={page.crumbs[2].href} variant="text" />
        </p>
      </div>
    </section>
  );
}

function Agents({ page, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  const connect = CONNECT_PATH[page.locale];
  const agents = shownAgents();
  const choices = agents.map((agent): AgentChoice => {
    const name = AGENT_MARKS[agent.id].name[page.locale];
    const base = { id: agent.id, name, way: agent.way[page.locale], tile: <AgentTile id={agent.id} codes={agent.codes} />, connect: `${connect}#${agent.id}` };
    // A coding agent connects with one command and then reads the values itself; any other takes them in the message.
    if (agent.codes && agent.setup.kind !== "link") {
      return { ...base, title: agent.setup.kind === "file" ? t.agents.fileFor(name) : t.agents.commandFor(name), text: agent.setup.text[page.locale], command: true, ask: t.agents.askFor(page.name, page.id) };
    }
    return { ...base, title: t.agents.messageFor(name), text: page.message, command: false };
  });
  // The message works in any chat, so while no agent that takes one is listed it stands under its own name.
  if (choices.every((c) => c.command)) {
    choices.unshift({ id: "any", name: t.agents.any, way: t.agents.anyWay, tile: <AgentTile id="any" />, title: t.agents.messageForAny, text: page.message, command: false, connect });
  }
  return (
    <section id="give" className="kit-sec" aria-labelledby="give-heading">
      <SectionHead id="give-heading" title={t.agents.title} lead={t.agents.lead} rest={t.agents.rest} />
      <AgentPanel reference={page.id} agents={choices} labels={{ list: t.agents.list, ask: t.agents.askLabel, copyText: t.agents.copyText, copyCommand: t.agents.copyCommand, connect: t.agents.connect }} />
    </section>
  );
}

function Logos({ id, name, logos, t }: { id: string; name: string; logos: LogoSection; t: BrandPageCopy }) {
  if (logos.refused) {
    return (
      <section className="kit-sec" aria-labelledby="logo-heading">
        <SectionHead id="logo-heading" title={t.logo.title} lead={t.logo.refusedLead(name)} rest={t.logo.refusedWhy(logos.by)} more={logos.guideline ? { label: t.logo.guideline, href: logos.guideline, external: true } : undefined} />
      </section>
    );
  }
  return (
    <section className="kit-sec" aria-labelledby="logo-heading">
      <SectionHead id="logo-heading" title={t.logo.title} lead={t.logo.lead(logos.from, logos.icon)} rest={t.logo.rest(logos.icon)} />
      <div className="kit-panel" style={{ "--cols": logos.cards.length, "--cols-s": 1 } as CSSProperties}>
        {logos.cards.map((card) => {
          const label = t.logo.card(card.key, card.onDark);
          const file = card.picture.src.split("/").pop()!;
          return (
            <div key={card.key + card.onDark} className="kit-card bp-logo">
              <div className="bp-logo-s" data-dark={card.onDark || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element -- the company's file, as delivered */}
                <img src={card.picture.src} alt={`${name} ${label}`} loading="lazy" decoding="async" />
              </div>
              <p>
                {label}
                <LogoDownload reference={id} variant={card.key} href={card.picture.src} name={`${id}-${file}`}><Icon name="down" />{card.format}</LogoDownload>
              </p>
            </div>
          );
        })}
      </div>
      <p className="kit-note">{t.logo.note} <a href={LOGO_REMOVAL_URL} target="_blank" rel="noopener noreferrer">{t.logo.ask}</a></p>
    </section>
  );
}

function Sample({ part, state, t }: { part: Part; state?: DrawnState; t: BrandPageCopy }) {
  const s: ComponentSample = part.sample;
  const p = state?.paint ?? {};
  // A label the file quotes ("송금하기") is the control's own; otherwise a plain word stands in.
  const quoted = /["'“”‘’「」]([^"'“”‘’「」]{1,18})["'“”‘’「」]/.exec(s.name)?.[1];
  return (
    <span
      className="bp-sample"
      data-type={s.type}
      style={{
        background: p.fill ?? s.fill, color: p.text ?? s.text, border: p.border ?? s.borderCss, borderRadius: s.radius, height: s.height, padding: s.type === "input" ? undefined : sidePadding(s.padding),
        boxShadow: p.shadow ?? s.shadow, outline: p.outline, outlineOffset: p.outlineOffset, opacity: p.opacity, fontFamily: s.family, fontSize: s.fontSize, fontWeight: s.fontWeight,
      }}
    >
      {quoted ?? t.parts.sample[part.kind]}
    </span>
  );
}

/** A control recorded with no side padding has a fixed width in its product; here the page's own 16px keeps the label inside. */
const sidePadding = (padding?: string) => {
  const parts = padding?.split(/\s+/) ?? [];
  return parseFloat(parts[1] ?? parts[0] ?? "") > 0 ? padding : undefined;
};

/** The stage is white. White text on no fill would vanish there, and so would a white control with no edge. */
const stageFor = (s: ComponentSample): "dark" | "soft" | undefined => {
  const near = (v?: string) => /^#[0-9a-f]{6}$/i.test(v ?? "") && contrastRatio(v!, "#ffffff") < 1.08;
  const clear = s.fill === undefined || s.fill === "transparent";
  if (clear && /^#[0-9a-f]{6}$/i.test(s.text ?? "") && contrastRatio(s.text!, "#ffffff") < 1.6) return "dark";
  return near(s.fill) && !s.borderCss && !s.shadow ? "soft" : undefined;
};

function Parts({ parts, t }: { parts: NonNullable<BrandPageModel["parts"]>; t: BrandPageCopy }) {
  const drawn = parts.shown.map((part) => {
    const pointer = part.sample.states.filter((s) => s.key === "hover" || s.key === "pressed");
    // Rest and at most two more (a field is wide: one): the pointer's when both can be told from rest, else whatever else is recorded.
    const states = (pointer.length === 2 ? pointer : [...pointer, ...part.sample.states.filter((s) => !pointer.includes(s))]).slice(0, part.sample.type === "input" ? 1 : 2);
    return { part, states };
  });
  const keys = [...new Set(drawn.flatMap((d) => d.states.map((s) => s.key)))] as StateKey[];
  return (
    <section className="kit-sec" aria-labelledby="parts-heading">
      <SectionHead
        id="parts-heading" title={t.parts.title} lead={keys.length ? t.parts.states(keys) : t.parts.still}
        rest={usesPageSize(parts.shown.map((p) => p.sample)) ? t.parts.fifteen : undefined}
        more={parts.total ? <DocLink section="Components" label={t.parts.more(parts.total)} /> : undefined}
      />
      <div className="kit-panel" style={{ "--cols": drawn.length, "--cols-s": 1 } as CSSProperties}>
        {drawn.map(({ part, states }) => (
          <div key={part.sample.name} className="kit-card bp-part">
            <div className="bp-stage" data-ground={stageFor(part.sample)}>
              <span className="bp-state"><Sample part={part} t={t} />{states.length ? t.parts.rest : null}</span>
              {states.map((state) => <span key={state.key} className="bp-state"><Sample part={part} state={state} t={t} />{t.parts.state[state.key]}</span>)}
            </div>
            <div className="bp-cap">
              <h3>{t.parts.kind[part.kind]}</h3>
              <p className="kit-num">{t.parts.spec(part.sample)}</p>
              <code>{part.sample.name}</code>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Screens({ page, screens, t }: { page: BrandPageModel; screens: ScreensSection; t: BrandPageCopy }) {
  const all = screensServicePath(page.locale, page.id);
  const notice = SCREENS_NOTICE[page.locale];
  return (
    <section id="screens" className="kit-sec" aria-labelledby="screens-heading">
      <SectionHead id="screens-heading" title={t.screens.title} lead={t.screens.lead(screens.count)} rest={screens.wide && screens.phones.length ? t.screens.rest : undefined} more={{ label: t.screens.all(screens.count), href: all }} />
      {screens.wide ? (
        <div className="kit-panel bp-one">
          <Link className="kit-card bp-window" href={`${all}?device=desktop#${screens.wide.key}`} prefetch={false}>
            <span className="bp-bar" aria-hidden="true"><span>{page.name}</span></span>
            {/* eslint-disable-next-line @next/next/no-img-element -- a still from the image store, through our own path */}
            <img src={screens.wide.src} alt={t.screens.alt(screens.wide.title)} width={1440} height={900} loading="lazy" decoding="async" />
          </Link>
        </div>
      ) : null}
      {screens.phones.length ? (
        <ul className="bp-phones" tabIndex={0} aria-label={t.screens.title}>
          {screens.phones.map((shot) => (
            <li key={shot.key}>
              <Link href={`${all}#${shot.key}`} prefetch={false}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a still from the image store, through our own path */}
                <img src={shot.src} alt={t.screens.alt(shot.title)} width={390} height={760} loading="lazy" decoding="async" />
                <b lang="ko">{shot.title}</b>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {screens.masked ? <p className="kit-note">{notice.masked}.</p> : null}
      {screens.published ? <ScreensNotice t={notice} scope="service" shot={screens.shot ? { from: screens.shot, to: screens.shot } : null} signedOut={screens.signedOut} service={page.id} className="kit-note" /> : null}
    </section>
  );
}

function Type({ type, t }: { type: TypeSection; t: BrandPageCopy }) {
  const drawn = type.rows.some((r) => r.specimen);
  const named = [...new Map(type.faces.map((f) => [f.name, f])).values()];
  const system = named.filter((f) => f.license === "System"), other = named.filter((f) => f.license !== "System");
  const loaded = other.filter((f) => f.live && !f.live.startsWith(`"${f.name}"`));
  const source = other.find((f) => f.source)?.source;
  // A role draws its own face. Where none does, each named face shows itself, and the sizes stand as bars.
  const faces = drawn ? [] : other;
  return (
    <section className="kit-sec" aria-labelledby="type-heading">
      <SectionHead
        id="type-heading" title={type.faces.length ? t.type.title : t.type.sizes}
        lead={other.length ? t.type.faces(other.map((f) => f.name)) : system.length ? t.type.system : undefined}
        rest={[
          drawn && other.length ? t.type.drawn : null,
          ...loaded.map((f) => t.type.editions(f.name, f.live!.split(",")[0].replaceAll('"', ""))),
          !drawn && other.length && !other.some((f) => f.live) ? t.type.bars : null,
        ].filter(Boolean).join(" ") || undefined}
        more={source ? { label: t.type.get(source.name), href: source.url, external: true } : undefined}
      />
      <div className="kit-panel bp-one">
        <div className="kit-card bp-type">
          {faces.map((f) => (
            <div key={f.role + f.family}>
              <span><b>{t.type.role[f.role] ?? <span lang="en">{f.role}</span>}</b> {f.license ? t.type.license[f.license] : null}</span>
              <strong lang="en" style={f.live ? { fontFamily: f.live, fontSize: 40 } : undefined} data-face={f.live ? undefined : ""}>{f.name}</strong>
            </div>
          ))}
          {type.rows.map((r) => {
            const tier = t.type.tier(r.name);
            return (
              <div key={r.name}>
                <span className="kit-num"><b lang={tier.lang}>{tier.label}</b> {r.size}px{r.weight ? ` ${t.type.weight(r.weight)}` : ""}</span>
                {r.specimen
                  ? <strong lang={r.specimen.lang} style={{ "--fz": `${r.size}px`, fontFamily: r.specimen.css, fontWeight: r.weight, letterSpacing: r.tracking?.css } as CSSProperties}>{r.specimen.text}</strong>
                  : <i style={{ width: `${Math.max(2, r.share * 100)}%` }} aria-hidden="true" />}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
