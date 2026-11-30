import { Fragment } from "react";
import data from "@/data/kana-rules.generated.json";
import { RULE_KO, type KanaLocale } from "./copy";
import { KANA_KIT } from "./locale";
import { jaLead } from "./rule-lead";

/** Pieces both kana pages set the same way: Japanese runs, quotes, source links, a rule in one line, example pairs. */

type Quote = { key: string; text: string; via?: string; label?: string; lang?: string };
export type Example = { key: string; via?: string; sides: { role: string; label: string | null; texts: string[] }[] };
type Tier = { tier: string; of4?: number };

const SOURCE = new Map(data.sources.map((s) => [s.key, s]));
const RULE = new Map(data.rules.map((r) => [r.id, r]));

/** kana, CJK ideographs and punctuation, full-width forms: a Japanese run inside Korean or English copy */
const JA_RUN = /([\u3000-\u303f\u3040-\u30ff\u31f0-\u31ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]+)/;

/** Korean (or English) copy with its Japanese words marked lang="ja" (they wrap and are set as Japanese). */
export function Mixed({ text }: { text: string }) {
  return (
    <>
      {text.split(JA_RUN).map((part, i) =>
        i % 2 ? (
          <span key={i} lang="ja">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * Phrases a Japanese heading must not be broken inside. The browser's own phrase breaking (word-break: auto-phrase)
 * exists only in Chrome and Edge, and its model splits some of these (トークンど / おり); measured on this page at
 * seven widths, 2026-11-27 (scripts/lang/kana-heading-breaks.mjs). Each phrase is set as one inline block, so a line ends between phrases in every browser.
 * A heading that is not listed keeps the browser's breaking.
 */
export const JA_KEEP = [
  "ガイドに沿って", "書き直した画面",
  "出典の原文を", "添えた", "日本語UI", "テキストの規則",
  "敬語を重ねない", "丁寧な表現",
  "操作がわかる", "ボタンと、", "直し方がわかるエラー",
  "出典によって", "見解が分かれる点",
  "不自然な", "「あなたの」は", "入れない",
  "デジタル庁", "デザインシステム", "（DADS）",
  "韓国語向けの組版と", "日本語向けの組版",
  "keep-allではなくnormal、", "見出しはauto-phrase",
  "字間は", "本文の行高は", "DADSの", "トークンどおり0〜0.02em", "トークンどおり1.7",
  "サービスで", "最初に指定された", "日本語フォント",
].sort((a, b) => b.length - a.length);

/** A heading: its listed phrases kept whole (JA_KEEP), the rest set as Mixed sets it. */
export function Phrased({ text }: { text: string }) {
  const out: { keep: boolean; s: string }[] = [];
  let rest = "";
  for (let i = 0; i < text.length; ) {
    const hit = JA_KEEP.find((p) => text.startsWith(p, i));
    if (hit) {
      if (rest) out.push({ keep: false, s: rest });
      rest = "";
      out.push({ keep: true, s: hit });
      i += hit.length;
    } else {
      rest += text[i++];
    }
  }
  if (rest) out.push({ keep: false, s: rest });
  return (
    <>
      {out.map((part, i) =>
        part.keep ? (
          <span key={i} className="km-ph">
            <Mixed text={part.s} />
          </span>
        ) : (
          <Mixed key={i} text={part.s} />
        ),
      )}
    </>
  );
}

/** A quoted string as the file gives it, in the page's own corner brackets (an English quote, Microsoft's, in curly
 *  quotes); its `code` marks (writing-rules.md's Markdown) set as code. */
export function Ja({ text, en = false }: { text: string; en?: boolean }) {
  return (
    <>
      <span className="kn-qm">{en ? "\u201C" : "\u300C"}</span>
      {text.split("`").map((part, i) =>
        i % 2 ? (
          <code key={i} className="kn-code">
            {part}
          </code>
        ) : (
          <Fragment key={i}>{en ? <Mixed text={part} /> : part}</Fragment>
        ),
      )}
      <span className="kn-qm">{en ? "\u201D" : "\u300D"}</span>
    </>
  );
}

/** One quote, as a line: the sentence in its own language and brackets. */
export function QuoteLine({ q, className = "km-q" }: { q: { text: string; lang?: string }; className?: string }) {
  const en = q.lang === "en";
  return (
    <p className={className} lang={en ? "en" : "ja"}>
      <span className="kn-qtext">
        <Ja text={q.text} en={en} />
      </span>
    </p>
  );
}

/** The source a quote or example comes from: the md's English page name, linked; a key with no URL (JTF) is named, not linked. */
export function SourceLink({ k, locale = "ko" }: { k: string; locale?: KanaLocale }) {
  const { t, orgs } = KANA_KIT[locale];
  const s = SOURCE.get(k);
  return (
    <span className="kn-src">
      {s ? (
        <a href={s.url} target="_blank" rel="noopener noreferrer" lang="en" aria-label={`${s.name}${t.paren[0]}${t.rules.newTab}${t.paren[1]}`}>
          {s.name}
          <span aria-hidden="true"> ↗</span>
        </a>
      ) : (
        <span>{orgs.find((o) => o.prefix === k)?.name ?? k}</span>
      )}
    </span>
  );
}

/** A source's wrong/right (or given) example, one line per side: the source's own label, then its texts. */
export function PairLines({ e, locale = "ko", only }: { e: Example; locale?: KanaLocale; only?: "wrong" | "right" }) {
  const { t } = KANA_KIT[locale];
  return (
    <>
      {e.sides
        .filter((s) => !only || s.role === only)
        .map((s, i) => (
          <p key={i} className={`km-pl km-pl--${s.role}`}>
            <span className="km-pl-l" lang={s.label ? (/^[A-Za-z'+−]+$/.test(s.label) ? "en" : "ja") : locale}>
              {s.label ?? (s.role === "given" ? t.rules.given : s.role === "wrong" ? t.rules.before : t.rules.after)}
            </span>
            <span className="km-pl-t" lang="ja">
              {s.texts.map((x, j) => (
                <span key={j} className="kn-qtext">
                  <Ja text={x} />
                </span>
              ))}
            </span>
          </p>
        ))}
    </>
  );
}

/** Which sources say the same thing, as one line of text (the index) or a list (the rule cards). */
export function tierText(x: Tier, locale: KanaLocale): string {
  const { t } = KANA_KIT[locale];
  return x.tier === "law"
    ? t.tiers.law
    : x.tier === "government"
      ? t.tiers.government
      : x.tier === "company"
        ? t.tiers.company(x.of4 ?? 1)
        : x.tier === "translation"
          ? t.tiers.translation
          : t.tiers.optim;
}

export function Tiers({ tiers, locale }: { tiers: readonly Tier[]; locale: KanaLocale }) {
  const { t } = KANA_KIT[locale];
  return (
    <ul className="kn-tiers" aria-label={t.tiers.label}>
      {tiers.map((x, i) => (
        <li key={i} className={x.tier === "optim-not-counted" ? "kn-tier kn-tier--muted" : "kn-tier"}>
          {tierText(x, locale)}
        </li>
      ))}
    </ul>
  );
}

/**
 * A rule in one line: our Korean reading on the Korean pages; on the Japanese pages the quote that leads its card
 * (rule-lead.ts), or else writing-rules.md's English rule. `prefer` names a source key whose quote should lead instead,
 * where there is one: a caption that names its example's source shows that source's sentence above it.
 */
export function RuleLine({ id, locale = "ko", prefer }: { id: string; locale?: KanaLocale; prefer?: string }) {
  if (locale === "ko") return <Mixed text={RULE_KO[id]} />;
  const lead = jaLead(id, prefer);
  if (lead) {
    const en = lead.quote.lang === "en";
    return (
      <span lang={en ? "en" : "ja"} className="kn-qtext">
        <Ja text={lead.quote.text} en={en} />
      </span>
    );
  }
  return (
    <span lang="en">
      <Mixed text={RULE.get(id)!.rule} />
    </span>
  );
}

/** The quote objects a rule's line already shows on the Japanese pages, so a list under it can leave that one out. */
export function leadIndex(id: string, locale: KanaLocale): number {
  return locale === "ja" ? (jaLead(id)?.index ?? -1) : -1;
}

export type { Quote };
