import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "./icons";

/** A section's heading, one line on it (the first words strong), and at most one way on. */
export function SectionHead({ id, title, lead, rest, more }: {
  /** Of the h2, for the section's aria-labelledby. */
  id: string;
  title: ReactNode;
  lead?: ReactNode;
  rest?: ReactNode;
  more?: { label: string; href: string; external?: boolean } | ReactNode;
}) {
  const link = more && typeof more === "object" && "href" in more ? more : null;
  return (
    <div className="kit-head">
      <div>
        <h2 id={id}>{title}</h2>
        {lead || rest ? <p>{lead ? <b>{lead}</b> : null}{lead && rest ? " " : null}{rest}</p> : null}
      </div>
      {link ? (
        link.external ? (
          <a className="kit-pill kit-pill-line kit-pill-small" href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<Icon name="arrow" /></a>
        ) : (
          <Link className="kit-pill kit-pill-line kit-pill-small" href={link.href} prefetch={false}>{link.label}<Icon name="arrow" /></Link>
        )
      ) : (more as ReactNode) ?? null}
    </div>
  );
}
