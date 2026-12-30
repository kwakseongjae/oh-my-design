/**
 * The patch a model writes for one brand: read, checked, and turned into fields. It holds pointers (parts.mjs) and words;
 * a number, a colour or a date in its words has to be one of the evidence it cites, or it is refused.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { WEB } from "./page-model.mjs";
import { differs, follow, STATES, tidy } from "./parts.mjs";

const Ajv = createRequire(join(WEB, "package.json"))("ajv");
const valid = new Ajv({ allErrors: true }).compile(JSON.parse(readFileSync(new URL("./patch.schema.json", import.meta.url), "utf8")));
const LITERAL = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b\d+(?:\.\d+)?(?:px|%)|\b20\d\d-\d\d-\d\d\b|\b\d+(?:\.\d+)?:1\b/gi;
const SAYS_MAIN = /\b(?:primary|main)\b(?:\s+[\w-]+){0,3}\s+(?:actions?|ctas?|buttons?)\b/i;
const CUTOFF = 0.6;

const typeWords = (t) => [`${t.size}px`, String(t.weight), t.textLineHeight ?? t.lineHeight].filter((v) => v && v !== "normal");
/** Everything a pointer measures, as the words of a sentence may repeat it. */
function valuesOf({ kind, item, screen }) {
  if (kind === "control") return [...Object.values(item.values), ...Object.values(item.states), ...item.size.split(" x ").map((n) => `${n}px`), ...Object.values(item.bound).map((b) => b.name), screen.date, ...screen.viewport.split(" x ").map((n) => `${n}px`)].map(String);
  return [...(kind === "type" ? typeWords(item) : [item.value]), screen.date, ...screen.viewport.split(" x ").map((n) => `${n}px`)];
}
/** {screen/control.bg}, {screen/control.fill}, {screen#c4}: the measured value, or the site's own name for it. */
export function fillIn(text, evidence) {
  return text.replace(/\{([a-z0-9-]+(?:\/[a-z0-9-]+|#[ctr]\d+))(?:\.(\w+))?\}/g, (_, pointer, field) => {
    const { kind, item } = follow(evidence, pointer);
    const value = kind === "control" ? item.values[field] ?? item.states[field] ?? item.bound[field]?.name ?? (field === "size" ? item.size : undefined) : kind === "type" ? typeWords(item).join(" / ") : item.value;
    if (value === undefined) throw new Error(`{${pointer}${field ? `.${field}` : ""}}: not measured`);
    return String(value);
  });
}

/** Checks a patch against its schema and its evidence. Returns the problems, all of them, in words a model can act on. */
export function problemsOf(patch, evidence, fm) {
  if (!valid(patch)) return valid.errors.map((e) => `${e.dataPath || "patch"}: ${e.message}${e.params?.additionalProperty ? ` (${e.params.additionalProperty})` : e.params?.allowedValues ? ` (${e.params.allowedValues.join(", ")})` : ""}`);
  const problems = [], tokens = fm.tokens ?? {}, at = (where, run) => { try { run(); } catch (error) { problems.push(`${where}: ${error.message}`); } };
  if (patch.id !== evidence.plan.id) problems.push(`id: ${patch.id} is not ${evidence.plan.id}`);
  const words = (where, text, pointers, allowed = "") => at(where, () => {
    const known = [...pointers.flatMap((p) => valuesOf(follow(evidence, p))), allowed].join(" ").toLowerCase();
    fillIn(text, evidence);
    for (const literal of text.replace(/\{[^}]*\}/g, " ").match(LITERAL) ?? []) if (!known.includes(literal.toLowerCase())) problems.push(`${where}: ${literal} is not a value of the evidence it cites; point at one`);
  });
  const fresh = (group, name, where, value, replace) => { const has = tokens[group]?.[name]; if (has !== undefined && !replace) problems.push(`${where}: ${name} is published already${value ? ` (${JSON.stringify(has).slice(0, 60)})` : ""}`); };

  for (const [i, c] of (patch.components ?? []).entries()) at(`components[${i}]`, () => {
    const where = `components[${i}] ${c.name}`, { kind, item, screen } = follow(evidence, c.from);
    if (kind !== "control") return problems.push(`${where}: from has to be a measured control`);
    fresh("components", c.name, where, false, c.replace);
    if (c.replace && !tokens.components?.[c.name]) problems.push(`${where}: replace, but nothing of that name is published`);
    if (item.off) problems.push(`${where}: this control is switched off; give it as the disabled state of the one that is on`);
    if (c.before && !tokens.components?.[c.before] && !patch.components.some((o) => o.name === c.before)) problems.push(`${where}: before names no component`);
    const others = ["disabled", "selected"].filter((k) => c[k]).map((k) => [k, follow(evidence, c[k])]);
    for (const [k, other] of others) {
      if (other.kind !== "control") problems.push(`${where}: ${k} has to be a measured control`);
      else if (k === "disabled" && !other.item.off) problems.push(`${where}: ${c[k]} is not switched off`);
      else if (other.item.values.type !== item.values.type || other.item.values.radius !== item.values.radius || other.item.values.height !== item.values.height) problems.push(`${where}: ${c[k]} is not the same kind of control (${other.item.values.height} corner ${other.item.values.radius}, not ${item.values.height} corner ${item.values.radius})`);
      else if (!differs(item, other.item)) problems.push(`${where}: ${c[k]} looks the same`);
    }
    words(where, c.use, [c.from, ...others.map(([k]) => c[k])]);
    if (SAYS_MAIN.test(c.use) !== Boolean(c.main)) problems.push(`${where}: ${c.main ? "main is given, but use does not say primary action" : "use calls it the primary action without main (site or only)"}`);
    if (c.main === "site" && !(item.bound.fill?.now && /primary/i.test(item.bound.fill.name))) problems.push(`${where}: main is "site", but no rule of the site fills it from a property named primary`);
    if (c.main === "only") {
      const width = Number(screen.viewport.split(" x ")[0]);
      const wide = screen.survey.rows.filter((r) => /^rgb\((?!255, 255, 255\))/.test(r.bg) && r.h >= 36 && r.h <= 80 && r.w >= width * CUTOFF);
      if (wide.length !== 1) problems.push(`${where}: main is "only", but the screen has ${wide.length} wide filled buttons`);
    }
  });
  for (const [group, kind] of [["colors", "colours"], ["typography", "type"], ["rounded", "radii"]]) for (const [i, t] of (patch[group] ?? []).entries()) at(`${group}[${i}]`, () => {
    const where = `${group}[${i}] ${t.name}`, found = follow(evidence, t.from);
    if (found.kind !== kind) return problems.push(`${where}: ${t.from} is not a row of ${kind}`);
    fresh(group, t.name, where, true, t.replace);
    if (t.replace) {
      const old = tokens[group]?.[t.name], now = kind === "type" ? tidy(`${found.item.size}px/${found.item.weight}/${found.item.textLineHeight ?? found.item.lineHeight}`) : found.item.value;
      if (old === undefined) problems.push(`${where}: replace, but nothing of that name is published`);
      else if ((kind === "type" ? `${parseFloat(old.size)}px/${old.weight}/${typeof old.lineHeight === "number" ? `${old.lineHeight}px` : old.lineHeight ?? "normal"}` : kind === "radii" ? `${parseFloat(old)}px` : String(old).toLowerCase()) === now) problems.push(`${where}: replace, but the measurement is the same`);
    }
    if (t.role ?? t.use) words(where, t.role ?? t.use, [t.from]);
  });
  for (const [i, f] of (patch.faces ?? []).entries()) at(`faces[${i}]`, () => {
    const screen = evidence.screens.get(f.screen), same = (a) => a.toLowerCase().replace(/ variable$/, "");
    if (!screen) return problems.push(`faces[${i}]: ${f.screen} is not a screen`);
    if (!screen.loaded.some((l) => same(l).startsWith(`${same(f.family)} `))) problems.push(`faces[${i}]: ${f.family} was not loaded on ${f.screen} (${screen.loaded.join("; ") || "nothing was"})`);
    if (tokens.typography?.family?.[f.role]) problems.push(`faces[${i}]: the role ${f.role} is published already`);
  });
  for (const [i, s] of (patch.sentences ?? []).entries()) {
    const where = `sentences[${i}]`;
    if (Boolean(s.heading) === Boolean(s.replace)) problems.push(`${where}: either heading or replace`);
    words(where, s.text, s.evidence.filter((e) => typeof e === "string"), s.replace ?? "");
    for (const e of s.evidence) if (typeof e === "object") at(where, () => {
      const screen = evidence.screens.get(e.screen); if (!screen) throw new Error(`${e.screen} is not a screen`);
      const said = [JSON.stringify(screen.survey), ...[...screen.controls.values()].map((c) => JSON.stringify(c.bound))].join(" ");
      if (!said.includes(JSON.stringify(e.quote).slice(1, -1))) throw new Error(`"${e.quote.slice(0, 50)}" is not on ${e.screen}`);
    });
  }
  return problems;
}

const stackOf = (family, fm) => {
  // The file writes a stack with its measured stand-ins; a size in the same face takes the same one.
  const first = (stack) => String(stack).split(",")[0].replace(/["']/g, "").trim().toLowerCase();
  return Object.values(fm.tokens?.typography ?? {}).map((t) => t?.family).find((stack) => typeof stack === "string" && first(stack) === first(family)) ?? `${family}, sans-serif`;
};

/** A family as the file spells it: CSS does not mind case, and Naver writes both "pretendard" and "Pretendard". */
const spelled = (family, fm, patch) => [...Object.values(fm.tokens?.typography?.family ?? {}), ...(patch.faces ?? []).map((f) => f.family)].find((known) => String(known).toLowerCase() === String(family).toLowerCase()) ?? family;

/** The fields a patch stands for, each with the claim that says where it was read. Nothing is computed by a model here. */
export function fieldsOf(patch, evidence, fm, placeOf) {
  const out = { colors: [], typography: [], rounded: [], components: [] };
  const claim = (screen, method, selector) => ({ ...placeOf(screen), method, ...(selector ? { selector } : {}), captured: screen.date });
  for (const { name, from, role, replace } of patch.colors ?? []) {
    const { screen, item } = follow(evidence, from), where = [...Object.entries(item.painted ?? {}).map(([k, n]) => `${k} x${n}`), ...(item.controls ?? []).slice(0, 2)].join("; ");
    out.colors.push({ name, replace, value: item.value, role: fillIn(role, evidence), screen, claim: claim(screen, "computed-style", where) });
  }
  for (const { name, from, use, replace } of patch.typography ?? []) {
    const { screen, item } = follow(evidence, from), lineHeight = item.textLineHeight ?? item.lineHeight;
    const value = { size: tidy(`${item.size}px`), weight: item.weight, ...(lineHeight && lineHeight !== "normal" ? { lineHeight: tidy(lineHeight) } : {}), family: stackOf(spelled(item.family, fm, patch), fm), use: fillIn(use, evidence) };
    out.typography.push({ name, replace, value, screen, claim: claim(screen, "computed-style") });
  }
  for (const { name, from, replace } of patch.rounded ?? []) { const { screen, item } = follow(evidence, from); out.rounded.push({ name, replace, value: parseFloat(item.value), screen, claim: claim(screen, "computed-style") }); }
  for (const c of patch.components ?? []) {
    const { screen, item } = follow(evidence, c.from), others = ["disabled", "selected"].filter((k) => c[k]).map((k) => [k, follow(evidence, c[k])]);
    const unread = STATES.filter((s) => !item.states[s] && !(item.phone && s === "hover"));
    const said = [`rest${STATES.filter((s) => item.states[s]).map((s) => `, ${s}`).join("")} measured ${screen.date} in a ${screen.viewport} window (${item.label ? `"${item.label}", ` : ""}${item.size})${unread.length ? `; ${unread.join(", ")} not measured` : ""}`,
      ...others.map(([k, o]) => `${k} read on "${o.item.label}"${o.screen.id === screen.id ? "" : ` of ${new URL(o.screen.url).pathname}`}, ${o.screen.date}`),
      ...(item.bound.fill?.now ? [`the site's stylesheet takes the fill from ${item.bound.fill.name}`] : []), ...(c.main === "only" ? ["called the main one because no other wide filled control is on its screen"] : [])].join("; ");
    const values = { ...item.values, ...(c.as ? { type: c.as } : {}), ...item.states, ...Object.fromEntries(others.map(([k, o]) => [k, differs(item, o.item)])), states: said, use: fillIn(c.use, evidence) };
    if (values.font) values.font = values.font.replace(/(?<= \/ )[^/\d][^/]*$/, (family) => spelled(family, fm, patch));
    // A control as wide as its column takes its width from there: drawn from its side padding it would be a small square.
    const [wide, high] = item.size.split(" x ").map(Number);
    if (values.padding && wide >= Number(screen.viewport.split(" x ")[0]) * CUTOFF) {
      values.size = `${wide}px x ${high}px`;
      values.states += `; stretched to its column, so its padding (${values.padding}) does not give its width`;
      delete values.padding;
    }
    for (const k of c.omit ?? []) delete values[k];
    const path = `${item.path}${item.label ? ` "${item.label}"` : ""}`, AT = { hover: ":hover", pressed: ":active", focus: ":focus-visible" };
    const claims = Object.fromEntries(Object.keys(values).map((k) => {
      const other = others.find(([o]) => o === k)?.[1], bound = item.bound[{ bg: "fill", fg: "ink", radius: "corner" }[k]];
      return [k, other ? claim(other.screen, "computed-style", `${other.item.path} "${other.item.label}" at rest`) : AT[k] ? claim(screen, "live-state-probe", `${path} at ${AT[k]}`) : claim(screen, "computed-style", bound?.now ? `${path}; ${bound.css}` : path)];
    }));
    out.components.push({ name: c.name, before: c.before, replace: c.replace, values, claims, screen, item, others });
  }
  return out;
}

/** The measured parts of a brand as text for a model: every pointer with what it holds, at most a few KB a screen. */
export function partsText(evidence, fm) {
  const known = (name) => { const t = fm.tokens?.typography?.[name]; return t ? `${name} (${String(t.family ?? "no face").split(",")[0]}, line ${t.lineHeight ?? "none"})` : name; };
  return [...evidence.screens.values()].map((s) => [
    `## ${s.id} · ${s.url.replace(/^https?:\/\//, "").slice(0, 70)} · ${s.viewport} · ${s.date}`, `Faces loaded: ${s.loaded.slice(0, 6).join("; ") || "none"}`,
    "Controls:", ...[...s.controls.values()].map((c) => `- ${s.id}/${c.key} "${c.label}" ${c.size}${c.off ? " SWITCHED OFF" : ""}: ${Object.entries({ ...c.values, ...c.states }).map(([k, v]) => `${k} ${v}${{ bg: "fill", fg: "ink", radius: "corner" }[k] && c.bound[{ bg: "fill", fg: "ink", radius: "corner" }[k]]?.now ? ` [${c.bound[{ bg: "fill", fg: "ink", radius: "corner" }[k]].name}]` : ""}`).join(" | ")}`),
    "Colours seen:", ...s.rows.colours.slice(0, 14).map((c, i) => `- #c${i + 1} ${c.value} ${Object.entries(c.painted).map(([k, n]) => `${k} x${n}`).join(", ")}${c.interactive ? `, controls x${c.interactive}` : ""}${c.controls.length ? `; ${c.controls.slice(0, 3).join(", ")}` : ""}${c.from === "published" ? ` = published ${c.name}` : ""}`),
    "Type sizes (heading, paragraph and other running text in letters):", ...s.rows.type.slice(0, 16).map((t, i) => `- #t${i + 1} ${t.size}px / ${t.weight}, line ${t.textLineHeight ?? t.lineHeight}, ${t.family}; heading ${t.heading}, paragraph ${t.paragraph}, other ${t.running ?? 0}, controls ${t.interactive}${t.from === "published" ? `; published at this size: ${t.name.split(", ").map(known).join(", ")}` : ""}`),
    "Corners:", ...s.rows.radii.slice(0, 8).map((r, i) => `- #r${i + 1} ${r.value} x${r.interactive}${r.from === "published" ? ` = published ${r.name}` : ""}`),
  ].join("\n")).join("\n\n") + "\n";
}
