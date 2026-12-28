/**
 * How to connect an agent to this site: /connect and /ko/connect (owner-approved mock-up, 2026-12-28). Everything about
 * an agent comes from data/agents.ts; a visitor sees only those somebody has run. /docs/connector redirects here.
 */
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { AgentName, AgentTile, squareMark } from "@/components/kit/agent-mark";
import { Linked } from "@/components/kit/linked";
import { CONNECT_PATH, type PageLocale } from "@/components/kit/paths";
import { RightsNote } from "@/components/kit/rights-note";
import { SectionHead } from "@/components/kit/section-head";
import { TopBar } from "@/components/kit/top-bar";
import { AGENT_MARKS, type AgentId } from "@/data/agent-marks";
import { MCP_ADDRESS, shownAgents, type Agent } from "@/data/agents";
import { ConnectCopyButton, ConnectOpen } from "./controls";
import { CONNECT_COPY, type ConnectCopy } from "./copy";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./connect.css";

/** The grid starts with the agents that take one line. */
const GRID: readonly AgentId[] = ["claude-code", "cursor", "codex", "chatgpt", "dots", "muse", "grok-bot", "pickle", "claude"];

export function ConnectPage({ locale, agents = shownAgents() }: { locale: PageLocale; agents?: readonly Agent[] }) {
  const t = CONNECT_COPY[locale];
  const talk = agents.filter((a) => a.by === "talk");
  const settings = agents.filter((a) => a.by === "settings" && !a.codes);
  const coding = agents.filter((a) => a.codes);
  const nameOf = (a: Agent) => AGENT_MARKS[a.id].name[locale];
  return (
    <>
      <TopBar locale={locale} section="connect" hrefs={CONNECT_PATH} />
      <div id="main" className="kit" lang={locale}>
        <div className="kit-w">
          <section className="cn-hero">
            <h1>{t.h1[0]}<br />{t.h1[1]}</h1>
            <p>{t.sub[0]} <br />{t.sub[1]}</p>
            <div className="cn-address kit-mono">
              <span>{MCP_ADDRESS.replace("https://", "")}</span>
              <ConnectCopyButton agent="any" what="address" text={MCP_ADDRESS} labels={t.address} className="kit-pill kit-pill-primary kit-pill-small" />
            </div>
          </section>

          {/* With one or two agents a grid of them says nothing the sections do not. */}
          {agents.length > 2 ? (
            <nav className="kit-sec" aria-label={t.agents}>
              <div className="kit-panel cn-grid" style={{ "--cols": 3, "--cols-s": 3 } as CSSProperties}>
                {GRID.flatMap((id) => agents.filter((a) => a.id === id)).map((a) => (
                  // Without a square mark the name itself is what one sees: larger, at the foot of the card.
                  <a key={a.id} className="kit-card cn-agent" href={`#${a.id}`} data-named={!squareMark(a.id) || undefined}>
                    <b><AgentName id={a.id} name={nameOf(a)} /></b>
                    <small>{a.codes ? a.way[locale] : t.steps(a.steps[locale].length)}</small>
                    {squareMark(a.id) ? <span className="kit-mark" aria-hidden="true"><i /><i /><i /><AgentTile id={a.id} /></span> : null}
                  </a>
                ))}
              </div>
            </nav>
          ) : null}

          {talk.length ? (
            <section className="kit-sec" aria-labelledby="talk-heading">
              <SectionHead id="talk-heading" title={t.talk.title} lead={t.talk.lead} rest={t.talk.rest} />
              <div className="kit-panel cn-list">{talk.map((a) => <OneAgent key={a.id} agent={a} name={nameOf(a)} locale={locale} t={t} />)}</div>
            </section>
          ) : null}

          {settings.length || coding.length ? (
            <section className="kit-sec" aria-labelledby="settings-heading">
              <SectionHead id="settings-heading" title={t.settings.title} lead={settings.length ? t.settings.lead : t.settings.codesOnly} />
              <div className="kit-panel cn-list">
                {settings.map((a) => <OneAgent key={a.id} agent={a} name={nameOf(a)} locale={locale} t={t} />)}
                {coding.length ? <CodingAgents agents={coding} names={coding.map(nameOf)} locale={locale} t={t} /> : null}
              </div>
            </section>
          ) : null}

          <div className="kit-sec cn-notes">
            {agents.every((a) => a.tested) ? <p className="kit-note">{t.tested}</p> : null}
            <p className="kit-note">{t.privacy} <Link href={t.privacyLink.href} prefetch={false}>{t.privacyLink.label}</Link></p>
          </div>
        </div>
      </div>
      <RightsNote locale={locale} />
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}

/** One card: what the agent is and the steps on the left, what to give it on the right. */
function Card({ id, tile, name, about, steps, children }: { id: string; tile?: ReactNode; name: ReactNode; about: string; steps: readonly string[]; children: ReactNode }) {
  return (
    <article id={id} className="kit-card cn-how">
      <div className="cn-steps">
        {tile}
        <h3>{name}</h3>
        <p>{about}</p>
        <ol>{steps.map((step) => <li key={step}><span>{step.split("**").map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}</span></li>)}</ol>
      </div>
      <div className="cn-give">{children}</div>
    </article>
  );
}

function Ask({ agent, locale, t }: { agent: Agent; locale: PageLocale; t: ConnectCopy }) {
  return (
    <>
      <p className="cn-label">{t.then}</p>
      <div className="cn-box cn-say">{agent.ask[locale]}</div>
    </>
  );
}

function OneAgent({ agent, name, locale, t }: { agent: Agent; name: string; locale: PageLocale; t: ConnectCopy }) {
  const { setup } = agent;
  return (
    <Card id={agent.id} tile={<AgentTile id={agent.id} />} name={<AgentName id={agent.id} name={name} />} about={agent.about[locale]} steps={agent.steps[locale]}>
      {setup.kind === "link" ? (
        <>
          <p className="cn-label">{t.first.link}</p>
          <div className="cn-box"><ConnectOpen agent={agent.id} href={setup.href}>{setup.label[locale]}</ConnectOpen></div>
        </>
      ) : (
        <Give agent={agent} label={setup.kind === "message" ? t.first.message : t.first.values} what={setup.kind} text={setup.text[locale]} name={name} t={t} />
      )}
      <Ask agent={agent} locale={locale} t={t} />
      {agent.note ? <p className="cn-note">{agent.note[locale]}</p> : null}
    </Card>
  );
}

function CodingAgents({ agents, names, locale, t }: { agents: readonly Agent[]; names: readonly string[]; locale: PageLocale; t: ConnectCopy }) {
  const [first] = agents;
  const one = agents.length === 1;
  return (
    <Card id="coding" tile={one ? <AgentTile id={first.id} /> : null} name={one ? <AgentName id={first.id} name={names[0]} /> : names.join(", ")} about={first.about[locale]} steps={one ? first.steps[locale] : t.coding.steps}>
      {agents.map((agent, i) => agent.setup.kind === "link" ? null : (
        <div key={agent.id} id={agent.id} className="cn-part">
          <Give agent={agent} label={agent.setup.kind === "file" ? t.file(names[i], agent.setup.name) : names[i]} what={agent.setup.kind} text={agent.setup.text[locale]} name={names[i]} t={t} />
          {agent.note ? <p className="cn-note">{agent.note[locale]}</p> : null}
        </div>
      ))}
      <Ask agent={first} locale={locale} t={t} />
    </Card>
  );
}

function Give({ agent, label, what, text, name, t }: { agent: Agent; label: string; what: "message" | "command" | "values" | "file"; text: string; name: string; t: ConnectCopy }) {
  return (
    <>
      <div className="cn-label">
        <span>{label}</span>
        <ConnectCopyButton agent={agent.id} what={what} text={text} labels={t.copy} name={`${t.copy.copy}: ${name}`} className="kit-pill kit-pill-line kit-pill-small" />
      </div>
      <div className="cn-box" data-mono={what !== "message" || undefined}><Linked text={text} on={what === "message" || what === "values"} /></div>
    </>
  );
}
