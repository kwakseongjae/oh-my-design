import { CONTACT_EMAIL } from "@/components/brand-a/copy/r11-chrome";
import { COPY } from "./copy";

/** What somebody should know before sending a photo. The same words in the window over the page and at an address of their own. */
export function Notice({ heading: Heading }: { heading: "h1" | "h2" }) {
  const t = COPY.notice;
  return (
    <div className="ny-notice">
      <Heading>{t.title}</Heading>
      <dl>
        {t.items.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
        <div><dt>{t.keeper}</dt><dd>oh-my-design, <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></dd></div>
      </dl>
    </div>
  );
}
