/**
 * How to connect an agent to this site: /connect and /ko/connect (owner-approved mock-up, 2026-12-29). Everything about
 * an agent comes from data/agents.ts. /docs/connector redirects here.
 */
import Link from "next/link";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import { AgentPicture, AgentTile } from "@/components/kit/agent-mark";
import { AgentSteps } from "@/components/kit/agent-steps";
import { COPY_SAID } from "@/components/kit/copy-said";
import { JsonLd } from "@/components/kit/json-ld";
import { CONNECT_PATH, type PageLocale } from "@/components/kit/paths";
import { TopBar } from "@/components/kit/top-bar";
import { AGENT_MARKS } from "@/data/agent-marks";
import { AGENTS, FIRST_AGENT, handoverOf, MCP_ADDRESS, type Agent } from "@/data/agents";
import { SITE_ORIGIN } from "@/lib/site";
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
        <JsonLd data={connectorLd(locale)} />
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
          {t.next ? <p className="kit-note">{t.next.before}<Link href={t.next.href} prefetch={false}>{t.next.label}</Link>{t.next.after}</p> : null}
          <p className="kit-note">{t.privacy} <Link href={t.privacyLink.href} prefetch={false}>{t.privacyLink.label}</Link></p>
        </div>
      </main>
      <SiteFooterA locale={locale} current={locale} />
    </>
  );
}

/** The address itself, for whoever reads the page without seeing it. */
const connectorLd = (locale: PageLocale) => ({
  "@context": "https://schema.org",
  "@type": "WebAPI",
  name: "oh-my-design MCP server",
  description: CONNECT_COPY[locale].meta.description,
  url: MCP_ADDRESS,
  documentation: `${SITE_ORIGIN}${CONNECT_PATH[locale]}`,
  inLanguage: locale,
  isAccessibleForFree: true,
  provider: { "@type": "Organization", name: "oh-my-design", url: SITE_ORIGIN },
});

function How({ agent, locale }: { agent: Agent; locale: PageLocale }) {
  const { setup, note } = agent;
  return (
    <>
      <AgentSteps agent={agent} locale={locale} given={setup.kind === "link" ? null : setup.text[locale]} />
      {note ? <small>{note[locale].split("`").map((part, k) => (k % 2 ? <code key={k}>{part}</code> : part))}</small> : null}
    </>
  );
}
