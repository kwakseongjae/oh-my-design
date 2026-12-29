/**
 * How to connect an agent to this site: /connect and /ko/connect (owner-approved mock-up, 2026-12-29). Everything about
 * an agent comes from data/agents.ts. /docs/connector redirects here.
 */
import type { CSSProperties } from "react";
import Link from "next/link";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { AgentPicture, AgentTile } from "@/components/kit/agent-mark";
import { COPY_SAID } from "@/components/kit/copy-said";
import { CONNECT_PATH, type PageLocale } from "@/components/kit/paths";
import { RightsNote } from "@/components/kit/rights-note";
import { TopBar } from "@/components/kit/top-bar";
import { AGENT_MARKS } from "@/data/agent-marks";
import { AGENTS, FIRST_AGENT, handoverOf, MCP_ADDRESS, untriedLine, type Agent } from "@/data/agents";
import { AgentChooser, CopyAddress, type Choice } from "./controls";
import { CONNECT_COPY } from "./copy";
import "@/components/brand-a/chrome.css";
import "@/components/kit/kit.css";
import "./connect.css";

export function ConnectPage({ locale }: { locale: PageLocale }) {
  const t = CONNECT_COPY[locale];
  const choices = AGENTS.map((agent): Choice => ({
    give: handoverOf(agent, locale),
    name: AGENT_MARKS[agent.id].name[locale],
    way: agent.way[locale],
    picture: <AgentPicture id={agent.id} />,
    tile: <AgentTile id={agent.id} />,
    how: <How agent={agent} locale={locale} />,
  }));
  return (
    <>
      <TopBar locale={locale} section="connect" hrefs={CONNECT_PATH} />
      <main id="main" className="kit" lang={locale}>
        <div className="kit-w kit-end">
          <section className="cn-hero">
            <h1>{t.h1[0]}<br />{t.h1[1]}</h1>
            <p>{t.sub}</p>
            <div className="cn-address">
              <code>{MCP_ADDRESS.replace("https://", "")}</code>
              <CopyAddress address={MCP_ADDRESS} labels={t.address} />
            </div>
          </section>
          <AgentChooser choices={choices} start={AGENTS.findIndex((a) => a.id === FIRST_AGENT.connect)} label={t.agents} said={COPY_SAID[locale]} />
          <p className="kit-note">{t.privacy} <Link href={t.privacyLink.href} prefetch={false}>{t.privacyLink.label}</Link></p>
        </div>
      </main>
      <RightsNote locale={locale} />
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}

function How({ agent, locale }: { agent: Agent; locale: PageLocale }) {
  const { setup, steps, givenAt = 0, note } = agent;
  const text = setup.kind === "link" ? null : setup.text[locale], untried = untriedLine(agent, locale);
  return (
    <>
      {untried ? <p>{untried}</p> : null}
      {steps ? (
        <ol style={{ "--n": steps[locale].length } as CSSProperties}>
          {steps[locale].map((step, i) => (
            <li key={step}>
              <span>
                {step.split("**").map((part, k) => (k % 2 ? <b key={k}>{part}</b> : part))}
                {i === givenAt && text ? <code>{text}</code> : null}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <p>{CONNECT_COPY[locale].paste[setup.kind]}</p>
          <code>{text}</code>
        </>
      )}
      {note ? <small>{note[locale]}</small> : null}
    </>
  );
}
