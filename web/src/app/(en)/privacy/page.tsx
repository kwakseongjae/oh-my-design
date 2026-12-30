import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { SiteHeaderA } from "@/components/brand-a/site-header";
import { SiteFooterA } from "@/components/brand-a/site-footer";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ManageConsentButton } from "@/components/manage-consent-button";
import { isOpen } from "@/lib/newyear/open.server";

/** The New Year event is a part of this page only while it is open; its day is the day it opens. */
const updated = (event: boolean) => (event ? "December 31, 2026" : "December 28, 2026");

export const metadata: Metadata = pageMetadata({
  title: "Privacy — oh-my-design",
  description: "What little oh-my-design collects — anonymous analytics, no accounts, no ads — in plain language.",
  path: "/privacy", locale: "en", languages: { en: "/privacy", ko: "/privacy/ko", "x-default": "/privacy" }, image: shareImage("home", "en"),
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  const event = isOpen(), UPDATED = updated(event);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeaderA />

      <article id="main" className="mx-auto max-w-3xl px-4 sm:px-6 pt-12 pb-24">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>

        <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
          Privacy
        </div>
        <h1 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-xs text-muted-foreground">Last updated: {UPDATED}</p>

        <Section title="The short version">
          <p>
            oh-my-design is an open-source tool with no accounts and no sign-up.
            We don&apos;t sell your data and we don&apos;t run ads. This page
            explains the little we do collect — anonymous analytics, to learn
            what&apos;s useful — in plain language.
            {event ? " The New Year poster event also handles a photo; it has a section of its own below." : null}
          </p>
        </Section>

        <Section title="Who we are">
          <p>
            oh-my-design is maintained by an individual. You can reach us any
            time at{" "}
            <a href="mailto:gkffhdnls13@gmail.com" className="underline underline-offset-2 hover:text-foreground">
              gkffhdnls13@gmail.com
            </a>
            .
          </p>
        </Section>

        <Section title="What we collect & why">
          <p>
            We never ask for your name, email, or an account. We collect
            anonymous usage analytics — which pages and references you view, and
            actions like select / generate / download / copy — to learn
            what&apos;s useful and improve the tool. We also log JavaScript
            errors and scroll depth to fix bugs.
          </p>
          <p>
            We <strong className="font-medium text-foreground">never</strong>{" "}
            store your IP address in our own counters.
            {event ? " For the New Year poster event we store only a value that does not show the original address." : null}
          </p>
          {event ? (
            <p>
              The New Year poster event is an exception: there you choose a photo and can write names on the
              poster. We do not receive the names. The event handles the one photo you choose, the random
              number in its cookie, the values used for counting and the request details used for the bot
              check; see &ldquo;New Year poster event&rdquo; below.
            </p>
          ) : null}
        </Section>

        <Section title="Cookies & identifiers">
          <p>
            Google Analytics sets a cookie (<code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">_ga</code>) to count
            visits. It does not identify you personally. Our own popularity
            counters store only an event name and a reference ID — nothing about
            you. Our short links (<code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">oh-my-design.kr/go/…</code>) count
            clicks per link, day and country as totals, with no cookie and without
            storing your IP address or User-Agent.
          </p>
          <p>
            <strong className="font-medium text-foreground">Vercel Web Analytics</strong> counts page views
            with the page, the referring site, country, and device type. It sets no
            cookie and stores nothing in your browser; Vercel tells visits apart with
            a hash of the request that it discards after 24 hours. Choosing Decline
            turns it off as well.
          </p>
          {event ? (
            <p>
              The New Year poster event sets a cookie of its own, <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">ny</code>: a
              random number, used only to count your posters of the day and deleted at the next 9:00 a.m.,
              Korean time. When you ask for an AI poster, cookies used for the bot check may be stored as
              well; their names start with <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">KP_</code>.
              The event has counters of its own; see &ldquo;New Year poster event&rdquo; below.
            </p>
          ) : null}
        </Section>

        <Section title="Who processes the data">
          <p>
            We use <strong className="font-medium text-foreground">Google Analytics</strong> for analytics, plus{" "}
            <strong className="font-medium text-foreground">Vercel</strong> (hosting and cookieless page-view analytics{event ? ", and the bot check of the New Year poster event" : null}) and{" "}
            <strong className="font-medium text-foreground">Upstash</strong> (counters). We also use{" "}
            <strong className="font-medium text-foreground">Google Search Console</strong> to see aggregated, anonymized search
            performance (no personal data).
          </p>
          <p>
            These providers operate in the <strong className="font-medium text-foreground">United States</strong>, so some
            anonymous analytics data is processed on servers outside Korea and
            the EEA. Google LLC self-certifies under the EU–US Data Privacy
            Framework.
          </p>
          {event ? (
            <p>
              For the New Year poster event we also use{" "}
              <strong className="font-medium text-foreground">OpenAI</strong>, in the United States, to draw
              the poster. It gets the one photo you agreed to send, over an encrypted connection. The request
              details used for the bot check go to Vercel.
            </p>
          ) : null}
        </Section>

        <Section title="Read-only connector (MCP)">
          <p>
            The read-only v2 connector at{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">oh-my-design.kr/api/mcp</code>{" "}
            records aggregate call counts per tool and reference, plus a daily count of non-MCP GET requests.
            These counters contain nothing about the person: no search text, IP address, account, or raw User-Agent.
            Rate limiting uses a keyed digest that expires after 60 seconds. Search runs entirely on our server: the query text is not sent to any other service and is not stored.
          </p>
          <p>
            When you search by address instead of the connector (oh-my-design.kr/find.md), the search text is part of the
            address, so it can appear in the access logs of our host, Vercel. We do not store or count it ourselves.
          </p>
        </Section>

        {event ? (
          <Section title="New Year poster event">
            <p>
              The New Year poster event is open until 9:00 a.m. on January 8, Korean time. If you
              choose a look that is drawn by AI and agree to both points, we send the one photo you
              chose to OpenAI in the United States to draw the poster. We do not store the photo or
              the poster. OpenAI may keep them for up to 30 days to prevent misuse, and longer where
              the law requires it. The Baemin look does not send your photo.
            </p>
            <p>
              One browser can make three AI posters a day, so we count them. Opening the event page puts a
              cookie, <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">ny</code>, with a random number in your browser. When you
              ask for an AI poster, we turn that number and your IP address each into a value that does not
              show the original (a keyed digest), and count posters and requests under those values at
              Upstash. Without the cookie, we use a value made from your IP address and browser details
              (User-Agent) together instead of the number. We store neither the IP address itself nor the
              photo. The cookie and these counts are deleted at the next 9:00 a.m., Korean time.
            </p>
            <p>
              When you ask for an AI poster, Vercel BotID runs a check in your browser, and Vercel uses its
              result and the headers of the request to tell whether an automated program sent it.
            </p>
          </Section>
        ) : null}

        <Section title="Your choices">
          <p>
            In the EU, UK, and Switzerland we ask before turning on cookie-based
            analytics (Google Analytics) — you&apos;ll see a banner.
            Choose <strong className="font-medium text-foreground">Decline</strong> and no
            analytics cookies or identifiers are set, and the cookieless page-view
            count (Vercel Web Analytics) stops as well.
          </p>
          <p>
            Changed your mind, anywhere?{" "}
            <ManageConsentButton label="Reopen the analytics choice" /> — Decline
            there turns analytics back off. You can also opt out via your
            browser&apos;s cookie settings or the{" "}
            <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
              Google Analytics opt-out add-on
            </a>
            .
          </p>
        </Section>

        <Section title="How long we keep it">
          <p>
            Google Analytics keeps event data for up to 14 months.
            Our own counters keep only running totals, with no personal data.
            {event ? " What the New Year poster event counts for each visitor is deleted at the next 9:00 a.m., Korean time." : null}
          </p>
        </Section>

        <Section title="Your rights, children & changes">
          <p>
            Email{" "}
            <a href="mailto:gkffhdnls13@gmail.com" className="underline underline-offset-2 hover:text-foreground">
              gkffhdnls13@gmail.com
            </a>{" "}
            to ask about this data or request deletion. EU/UK users have GDPR
            rights (access, deletion, objection, withdrawing consent); Korean
            users have rights under PIPA — see the{" "}
            <Link href="/privacy/ko" className="underline underline-offset-2 hover:text-foreground">
              Korean policy
            </Link>
            . This site isn&apos;t directed at children under 14. If anything
            here changes, we&apos;ll update this page and the date at the top.
          </p>
        </Section>
      </article>
      <SiteFooterA />
    </div>
  );
}
