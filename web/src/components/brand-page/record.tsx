/**
 * What a filled reference shows more than the others: its colours by what they are for, and the parts its screens are made
 * of, each drawn from the file's own list (lib/brand-page/record.ts). Rendered on the server; only the copy button and where a wide part opens on a phone are live.
 */
import type { CSSProperties } from "react";
import type { BrandPageModel } from "@/lib/brand-page/page.server";
import { shownColor, type RoleGroup, type RoleKey } from "@/lib/brand-page/record";
import type { BrandPageCopy } from "./copy";
import { WhenHere } from "./faces";
import { PartCopy, WideStage } from "./islands";
import "./record.css";

export function Roles({ roles, t }: { roles: readonly RoleGroup[]; t: BrandPageCopy }) {
  // What says "up" or "wrong" is an accent with a meaning: one card holds both.
  const cards = roles.filter((g) => g.key !== "status" || !roles.some((o) => o.key === "accents")).map((g) => ({ key: g.key, colors: g.key === "accents" ? [...g.colors, ...(roles.find((o) => o.key === "status")?.colors ?? [])] : g.colors }));
  return (
    <section className="kit-sec" aria-labelledby="colours-heading">
      <h2 id="colours-heading">{t.record.colours}</h2>
      <div className="kit-panel bp-roles" style={{ "--cols": 2, "--cols-s": 1 } as CSSProperties}>
        {cards.map((group, i) => (
          <div key={group.key} className={`kit-card${cards.length % 2 && i === cards.length - 1 ? " kit-all" : ""}`}>
            <h3>{t.record.role[group.key as RoleKey]}</h3>
            <ul>
              {group.colors.map((c) => (
                <li key={c.value + c.use} data-role={group.key}>
                  <i style={{ "--c": c.value } as CSSProperties} aria-hidden="true">{group.key === "text" ? t.record.letter : null}</i>
                  <code>{shownColor(c.value)}</code>
                  <span>{c.use}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Tray({ page, t }: { page: BrandPageModel; t: BrandPageCopy }) {
  return (
    <section className="kit-sec" aria-labelledby="drawn-heading">
      <h2 id="drawn-heading">{t.record.parts}</h2>
      <div className="kit-panel bp-tray" style={{ "--cols": 6, "--cols-s": 1 } as CSSProperties}>
        {page.drawn.map(({ part, span }) => { const Stage = part.width > 600 ? WideStage : "div"; return (
          <div key={part.title} className="kit-card bp-drawn" style={{ "--span": span } as CSSProperties}>
            <Stage className="bp-stage" style={{ background: part.ground ?? undefined }}>
              {/* A picture to look at: nothing in it can be pressed, and its words are fillers. */}
              <div className="bp-fit" role="img" aria-label={part.title} style={{ "--w": part.width, "--h": part.height } as CSSProperties}>
                <div inert dangerouslySetInnerHTML={{ __html: part.html }} />
              </div>
            </Stage>
            <div className="bp-cap">
              <div><h3>{part.title}</h3><p>{part.use}</p></div>
              <PartCopy reference={page.id} part={part.title} text={part.copy} labels={t.copyShort} />
            </div>
          </div>
        ); })}
      </div>
      <p className="kit-note">
        {t.record.note}
        {page.drawn.some((p) => p.part.noLogo) ? ` ${t.record.noLogo}` : null}
        {" "}
        {page.partType ? <WhenHere needs={page.partType.rows.flatMap((r) => r.specimen?.needs ?? [])} otherwise={t.record.waiting}>{t.type.set(page.partType, { rest: page.ownSizes })}</WhenHere> : null}
      </p>
    </section>
  );
}
