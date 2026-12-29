/**
 * The home page in English and Korean (owner-approved mock-up, 2026-12-29): what this is, the brands, one brand taken
 * apart, real screens, and the agents it all goes to. Every value and count comes from lib/home.server.ts. Japanese and
 * Traditional Chinese keep components/brand-a/landing.tsx until they have a mock-up of their own.
 */
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { preload } from "react-dom";
import Link from "next/link";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { Sample } from "@/components/brand-page/sample";
import { AgentPicture, AgentTile } from "@/components/kit/agent-mark";
import { BrandCard, FieldCard } from "@/components/kit/brand-card";
import { centred } from "@/components/kit/centred";
import { Icon } from "@/components/kit/icons";
import { CONNECT_PATH, LOGOS_PATH } from "@/components/kit/paths";
import { RightsNote } from "@/components/kit/rights-note";
import { TopBar } from "@/components/kit/top-bar";
import { SCREENS_PATH } from "@/components/screens/copy";
import { AGENT_MARKS, type AgentId } from "@/data/agent-marks";
import { AGENTS } from "@/data/agents";
import type { ComponentSample } from "@/lib/brand-page/recorded";
import type { HomeModel } from "@/lib/home.server";
import { catalogPathFor, detailHrefFor } from "@/lib/i18n/ko-detail";
import { HOME_COPY, type HomeCopy } from "./copy";
import { HomeFind } from "./home-find";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./home.css";

const cols = (wide: number, narrow = 1) => ({ "--cols": wide, "--cols-s": narrow }) as CSSProperties;
/** The agents named under the headline. */
const GOES: readonly AgentId[] = ["claude-code", "chatgpt", "muse", "grok-bot", "pickle"];

export function Home({ home }: { home: HomeModel }) {
  const { locale } = home, t = HOME_COPY[locale], brands = catalogPathFor(locale);
  // the headline's face (styles/wanted-sans-latin.css), fetched with the page
  preload("/fonts/wanted-sans/WantedSansVariable.split.90.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <>
      <TopBar locale={locale} />
      <div id="main" className="kit" lang={locale}>
        <Hero home={home} t={t} />
        <div className="kit-w hm">
          <section aria-labelledby="find-heading">
            <Head id="find-heading" h2={t.find.h2} more={t.find.more} href={brands} rest={t.find.rest(home.countries)}
              lead={<>{home.named.map(({ name, logo }, i) => (
                // eslint-disable-next-line @next/next/no-img-element -- a stored mark beside its name
                <span key={name}>{i ? ", " : null}<img src={logo.src} alt="" data-shape={logo.shape} decoding="async" />{name}</span>
              ))}{t.find.lead(home.count - home.named.length)}</>} />
            <HomeFind action={brands} label={t.find.label} clear={t.find.clear} />
            <div className="kit-panel" style={cols(4, 2)}>{home.popular.map((brand) => <BrandCard key={brand.id} brand={brand} />)}</div>
          </section>
          <section aria-labelledby="fields-heading">
            <Head id="fields-heading" h2={t.fields.h2} more={t.fields.more} href={`${brands}#fields`} lead={t.fields.lead(home.fieldCount)} rest={t.fields.rest} />
            <div className="kit-panel" style={cols(4, 2)}>{home.fields.map((f) => <FieldCard key={f.key} name={f.name} count={t.fields.count(f.ids.length)} faces={f.faces} href={`${brands}#${f.key}`} />)}</div>
          </section>
          <Example home={home} t={t} />
          {home.screens ? (
            <section aria-labelledby="screens-heading">
              <Head id="screens-heading" h2={t.screens.h2} more={t.screens.more} href={SCREENS_PATH[locale]} lead={t.screens.lead(home.screens.services, home.screens.shots, home.screens.korean)} rest={t.screens.rest} />
              <ul className="hm-phones">
                {home.screens.tiles.map((tile) => (
                  <li key={tile.href}>
                    <Link href={tile.href} prefetch={false}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- a still from the image store, through our own path */}
                      <img src={tile.src} alt={t.screens.alt(tile.name, tile.type)} width={390} height={760} loading="lazy" decoding="async" />
                      <span aria-hidden="true">{tile.name} <small>{tile.type}</small></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <section aria-labelledby="agents-heading">
            <Head id="agents-heading" h2={t.agents.h2} more={t.agents.more} href={CONNECT_PATH[locale]} lead={t.agents.lead} rest={t.agents.rest} />
            <div className="kit-panel kit-agent-cells">
              {AGENTS.map((agent) => (
                <Link key={agent.id} className="kit-card kit-pick kit-agent-cell" href={`${CONNECT_PATH[locale]}#${agent.id}`} prefetch={false}>
                  <b>{AGENT_MARKS[agent.id].name[locale]}</b>
                  <small>{agent.way[locale]}</small>
                  <AgentPicture id={agent.id} />
                </Link>
              ))}
            </div>
            <Talk home={home} t={t} />
          </section>
        </div>
      </div>
      <RightsNote locale={locale} />
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}

function Head({ id, h2, lead, rest, more, href }: { id: string; h2: string; lead: ReactNode; rest: string; more?: string; href?: string }) {
  return (
    <div className="hm-head">
      <div>
        <h2 id={id}>{h2}</h2>
        <p><b>{lead}</b> {/* our name does not break at its hyphens */ rest.split("oh-my-design").map((part, i) => <Fragment key={i}>{i ? <span>oh-my-design</span> : null}{part}</Fragment>)}</p>
      </div>
      {more && href ? <Link className="kit-pill kit-pill-small" href={href} prefetch={false}>{more}</Link> : null}
    </div>
  );
}

function Hero({ home, t }: { home: HomeModel; t: HomeCopy }) {
  const { locale } = home;
  return (
    <section className="hm-hero">
      {/* The logos stay upright, sharp and in their own colours; the shade under each tile is its company's. */}
      <div className="hm-around" aria-hidden="true">
        {home.around.map(({ id, logo, size, x, y, phone, glow }) => (
          <span key={id} data-shape={logo.shape} data-ink={logo.onInk} data-web={phone === null || undefined} style={{ "--s": `${size}px`, "--x": `${x}%`, "--y": `${y}px`, "--mx": `${phone ?? 0}%`, "--c": glow } as CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a stored mark, drawn as delivered */}
            <img src={logo.src} alt="" decoding="async" style={centred(logo.shift)} />
          </span>
        ))}
      </div>
      <h1>{t.h1[0]}<br />{t.h1[1]}</h1>
      <p>{t.sub(home.count)}</p>
      <div className="hm-do">
        <Link className="kit-pill kit-pill-primary" href={catalogPathFor(locale)} prefetch={false}>{t.browse}</Link>
        <Link className="kit-pill" href={CONNECT_PATH[locale]} prefetch={false}>{t.connect}</Link>
      </div>
      <ul className="hm-goes">{GOES.map((id) => <li key={id}><AgentTile id={id} />{AGENT_MARKS[id].name[locale]}</li>)}</ul>
    </section>
  );
}

/** One control as it looks at rest, hovered and pressed, drawn still: only the looks its file records. */
function looksOf(samples: readonly ComponentSample[]): { key: "rest" | "hover" | "pressed"; sample: ComponentSample }[] {
  const has = (s: ComponentSample, ...keys: string[]) => s.states.find((state) => keys.includes(state.key))?.paint;
  const buttons = samples.filter((s) => s.type === "button");
  const sample = buttons.find((s) => has(s, "hover") && has(s, "pressed", "active")) ?? buttons[0];
  if (!sample) return [];
  const look = (paint: ReturnType<typeof has>): ComponentSample => ({ ...sample, ...(paint?.fill ? { fill: paint.fill } : {}), ...(paint?.text ? { text: paint.text } : {}), states: [] });
  const hover = has(sample, "hover"), pressed = has(sample, "pressed", "active");
  return [{ key: "rest", sample: look(undefined) }, ...(hover ? [{ key: "hover" as const, sample: look(hover) }] : []), ...(pressed ? [{ key: "pressed" as const, sample: look(pressed) }] : [])];
}

function Example({ home, t }: { home: HomeModel; t: HomeCopy }) {
  const { example: page, locale } = home, e = t.example;
  const logos = page.logos.filter((l) => !l.onDark).slice(0, 2), looks = looksOf(page.parts.map((p) => p.sample));
  const face = page.type?.lead, phones = page.screens?.phones.slice(0, 3) ?? [];
  return (
    <section aria-labelledby="example-heading">
      <Head id="example-heading" h2={e.h2} rest={e.rest} lead={<Link href={detailHrefFor(locale, page.id, true)} prefetch={false}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a stored mark beside its name */}
        {page.picture ? <img src={page.picture.src} alt="" data-shape={page.picture.shape} decoding="async" /> : null}{e.lead(page.name)}
      </Link>} />
      <div className="kit-panel hm-apart" style={cols(3)}>
        <Cell title={e.logo[0]} sub={e.logo[1]} className="hm-logos">
          {logos.map((l) => (
            // eslint-disable-next-line @next/next/no-img-element -- the company's file, as delivered
            <span key={l.key}><img src={l.picture.src} alt="" loading="lazy" decoding="async" /></span>
          ))}
        </Cell>
        <Cell title={e.color[0]} sub={e.color[1]} className="hm-colors">
          {page.strip.slice(0, 6).map((c, i) => <span key={c.name} style={{ background: c.hex, color: c.on }}>{i ? null : c.hex}</span>)}
        </Cell>
        {face ? (
          <Cell title={e.type} sub={[face, ...page.type!.others].slice(0, 2).map((f) => f.name).filter(Boolean).join(", ")} className="hm-type">
            {face.live && face.glyphs ? <strong style={{ fontFamily: face.live }}>{face.glyphs}</strong> : null}
            <ul>{page.type!.rows.slice(0, 4).map((r) => <li key={r.size}><b>{r.size}px</b> {r.weight}</li>)}</ul>
          </Cell>
        ) : null}
        {looks.length ? (
          <Cell title={e.parts[0]} sub={e.parts[1]} className="hm-looks">
            {looks.map(({ key, sample }) => <span key={key}><Sample sample={sample} word={t.agents.made.button} still /><small>{e.states[key]}</small></span>)}
          </Cell>
        ) : null}
        {phones.length ? (
          <Cell title={e.screens[0]} sub={e.screens[1]} className="hm-shots">
            {phones.map((s) => (
              // eslint-disable-next-line @next/next/no-img-element -- a still from the image store, through our own path
              <img key={s.key} src={s.src} alt="" width={390} height={760} loading="lazy" decoding="async" />
            ))}
          </Cell>
        ) : null}
        <Cell title={e.file[0]} sub={e.file[1]} className="hm-file"><code>{home.file}</code></Cell>
      </div>
    </section>
  );
}

/** What it is, in words, and the thing itself: a picture of what the brand's page has in full. */
function Cell({ title, sub, className, children }: { title: string; sub: string; className: string; children: ReactNode }) {
  return (
    <div className="kit-card hm-cell">
      <h3>{title}</h3>
      <small>{sub}</small>
      <div className={className} aria-hidden="true">{children}</div>
    </div>
  );
}

/** An example of the talk with an agent, and what it makes. The values in it are the example brand's own. */
function Talk({ home, t }: { home: HomeModel; t: HomeCopy }) {
  const button = home.example.parts.map((p) => p.sample).find((s) => s.type === "button");
  if (!button?.fill || !button.height) return null;
  const { me, steps, said, made, example } = t.agents;
  const icons = ["search", "copy", "check"] as const;
  return (
    <div className="kit-panel hm-talk">
      <div className="kit-card hm-said">
        <p className="hm-me">{me}</p>
        <ul>{steps.map(([tool, text], i) => <li key={text}><Icon name={icons[i]} /><span>{tool ? <><code>{tool}</code> </> : null}{text}</span></li>)}</ul>
        <p className="hm-it">{said({ fill: button.fill, height: button.height })}</p>
      </div>
      <div className="kit-card hm-made">
        <small>{example}</small>
        <div>
          <b>{made.title[0]}<br />{made.title[1]}</b>
          <p>{made.place}</p>
          {made.fields.map((f) => <span key={f}>{f}</span>)}
          <Sample sample={{ ...button, states: [] }} word={made.button} still />
        </div>
      </div>
    </div>
  );
}
