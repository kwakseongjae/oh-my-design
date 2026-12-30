/**
 * The evidence of one brand as things a patch can point at (.agents/skills/omd-fill-reference/SKILL.md): the measured
 * controls and the candidate rows of every screen in its plan. A pointer names a place, never a value:
 *
 *   login-phone/login-submit     a measured control
 *   login-phone#c4  #t7  #r2     a row of that screen's colours, type sizes or corners (candidates.json, counted from 1)
 *
 * Everything here is read from the capture by code. A control's values are those a person sees: the label's ink and
 * weight, not the wrapper's (Naver's sign-in button is black 400 on the element and white 600 on its label).
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { compileControl, describeChange, mergeControls, NO_BRAND_CHANGE, paintsNoShadow, parseColor, resolveColourSpaces } from "../../web/scripts/compile-evidence.mjs";

const json = (file) => JSON.parse(readFileSync(file, "utf8"));
export const STATES = ["hover", "pressed", "focus"];

/** A computed colour as the file writes one: hex when opaque, rgba() when not, "transparent" when clear. */
export function paint(value) {
  const c = parseColor(value);
  return !c ? null : c.alpha === 0 ? "transparent" : c.alpha === 1 ? c.hex : value;
}
/** 14.9338px was computed by a browser from a scaled page; the file keeps two places, as it does everywhere (18.13px). */
export const tidy = (value) => String(value).replace(/\d+\.\d{3,}/g, (n) => String(Math.round(Number(n) * 100) / 100));
const inWords = (value) => String(value).replace(/rgba?\([^)]*\)/g, (c) => paint(c) ?? c);
/** "1px solid #e5e5e5", or, for a line on one side only, words that no reader takes for a box. */
export function line(border, of = "") {
  if (!border || border === "none") return null;
  const sides = border.split(" | ");
  if (sides.length === 1) return paint(/rgba?\([^)]*\)/.exec(border)?.[0]) === "transparent" ? null : inWords(border) + of;
  const drawn = sides.map((side, i) => [["top", "right", "bottom", "left"][i], side]).filter(([, side]) => side !== "none");
  if (!drawn.length) return null;
  return new Set(drawn.map(([, side]) => side)).size === 1 ? `${inWords(drawn[0][1])} on the ${drawn.map(([name]) => name).join(" and ")} edge${of}` : inWords(drawn.map(([name, side]) => `${name} ${side}`).join(", ")) + of;
}

const AROUND = " of the element around it";

/** A state in the words the page's reader draws (bg, fg, border, shadow, opacity); anything else as it was measured. */
export function stateWords(changes) {
  if (changes === null) return null;
  if (!changes.length) return NO_BRAND_CHANGE;
  const own = changes.filter((c) => c.set === "self" || c.set === "label"), clauses = new Map();
  for (const { prop, to } of own) {
    const field = /(?:^|\.)(bg|fg|border|shadow|opacity)$/.exec(prop ?? "")?.[1], colour = field === "bg" || field === "fg" ? paint(to) : null;
    const words = colour ? `${field} ${colour}` : field === "border" && !/\|/.test(to) && to !== "none" ? `border ${inWords(to)}` : field === "shadow" ? `shadow ${inWords(to)}` : field === "opacity" ? `opacity ${to}` : null;
    // The label's ink is what is seen: it comes after the wrapper's and replaces it.
    if (words) clauses.set(field, words);
  }
  const whole = own.length === changes.length && own.every(({ prop }) => /(?:^|\.)(?:bg|fg|border|shadow|opacity)$/.test(prop ?? "")) && clauses.size;
  // The line of a field drawn by the element around it: said once, as the field's own border says it.
  const around = (c) => (c.set === "ancestor" && /border$/.test(c.prop ?? "") && /\|/.test(`${c.from}${c.to}`) ? line(c.to, AROUND) ?? `no line${AROUND}` : null);
  return whole ? [...clauses.values()].join(", ") : inWords([...new Set(changes.map((c) => around(c) ?? describeChange(c)))].join("; "));
}

const ALIASES = /^(?:-apple-system|system-ui|BlinkMacSystemFont|sans-serif|serif)$/i;

/** One control as fields of a component, in the older field names the writer takes (bg, fg, radius, font). */
export function partOf(control, bound = {}, phone = false) {
  // The compiler reads "card" in a key as a card; here a model gave the key, and card-apply is a button.
  const { fields, per } = compileControl({ ...control, key: "control" }), { identity: id, rest } = control;
  const label = (id.text || id.aria || id.placeholder || "").slice(0, 40), wordless = ["a", "button"].includes(id.tag) && !(id.text ?? "").trim();
  const ink = wordless ? null : paint(rest?.label?.fg ?? rest?.fg), font = rest?.label?.font ?? id.font;
  let border = line(rest?.border);
  if (!border && fields.type === "input") {
    // A field's line is often drawn by the element around it; it says so, and is not drawn as a box.
    const around = (rest?.ups ?? []).find((up) => up.border && up.border !== "none");
    if (around) border = line(around.border, AROUND) ?? null;
  }
  const values = {
    type: fields.type, bg: paint(rest?.bg) ?? "transparent", ...(ink && ink !== "transparent" ? { fg: ink } : {}), ...(border ? { border } : {}),
    ...(fields.radius !== undefined ? { radius: `${fields.radius}px` } : {}), ...(fields.width ? { width: fields.width } : {}), height: `${id.rect.h}px`, ...(id.padding ? { padding: id.padding } : {}),
    ...(font && !/^0px/.test(font) && !wordless ? { font: `${tidy(font).replace("/", " / ")}${ALIASES.test(id.family ?? "") || !id.family ? "" : ` / ${id.family}`}` } : {}),
    ...(rest?.shadow && !paintsNoShadow(rest.shadow) ? { shadow: inWords(rest.shadow) } : {}), ...(rest?.opacity && rest.opacity !== "1" ? { opacity: Number(rest.opacity) } : {}),
  };
  // Nothing hovers on a phone. A phone page's :hover rule is what a tap shows, and that is read as pressed; the desktop page can
  // have another (Hyundai Card's chip: black on the phone page, #e0e0e0 on the desktop one). The raw record keeps the reading.
  const states = Object.fromEntries(STATES.filter((s) => !(phone && s === "hover")).flatMap((s) => { const words = stateWords(per[s]); return words ? [[s, words]] : []; }));
  const kind = id.disabled || id.disabledKinds?.length ? "disabled" : id.ariaSelected === "true" || id.ariaCurrent ? "selected" : null;
  return { key: control.key, label, values, states, phone, per, size: `${id.rect.w} x ${id.rect.h}`, path: id.path, off: kind === "disabled", chosen: kind === "selected", bound, raw: control };
}

/** What another control's rest differs in: how "disabled" or "selected" looks beside the one that is neither. */
export function differs(from, to) {
  const clauses = ["bg", "fg", "border", "shadow", "opacity"].flatMap((k) => (to.values[k] !== undefined && to.values[k] !== from.values[k] ? [`${k} ${to.values[k]}`] : []));
  return clauses.length ? clauses.join(", ") : null;
}

/**
 * The type rows with the running text that stands outside a <p>: the compiler counts headings and paragraphs only, and
 * Naver writes its terms in <div>. `running` is that text in letters; a size only it has is added at the end.
 */
function withRunningText(rows, folder) {
  const file = join(folder, "text-census.json");
  if (!existsSync(file)) return rows;
  const type = rows.type.map((t) => ({ ...t }));
  for (const { size, weight, chars, lineHeight, family } of json(file).roles?.other ?? []) {
    const row = type.find((t) => t.size === size && t.weight === weight && t.family?.toLowerCase() === family?.toLowerCase());
    if (row) { row.running = chars; if (!row.heading && !row.paragraph) row.textLineHeight = lineHeight; }
    else type.push({ size, weight, interactive: 0, heading: 0, paragraph: 0, running: chars, controls: [], lineHeight, family });
  }
  return { ...rows, type };
}

/** Every screen of a plan, with its controls, its candidate rows and the day it was read. */
export function evidenceOf(home) {
  const plan = json(join(home, "plan.json")), surveys = existsSync(join(home, "surveys.json")) ? json(join(home, "surveys.json")) : {};
  const screens = new Map();
  for (const surface of plan.surfaces) {
    const { folder, states, uncovered } = surveys[surface.id] ?? {};
    if (!folder) continue;
    const survey = resolveColourSpaces(json(join(folder, "survey.json"))), at = join(home, "compiled", surface.id);
    const other = new Set(surveys[surface.id].notChosen), measured = mergeControls([states, uncovered].filter(Boolean).map((at) => resolveColourSpaces(json(join(at, "states.json"))))).filter((c) => !other.has(c.key));
    const bindings = existsSync(join(at, "bindings.json")) ? json(join(at, "bindings.json")) : {};
    screens.set(surface.id, {
      ...surface, folder, states, survey, date: new Date(survey.boot.startedAt).toLocaleDateString("en-CA"), viewport: survey.boot.viewport.replace("x", " x "),
      controls: new Map(measured.map((c) => [c.key, partOf(c, bindings[c.key], (surface.viewport ?? "phone") === "phone")])),
      rows: existsSync(join(at, "candidates.json")) ? withRunningText(json(join(at, "candidates.json")), folder) : { colours: [], type: [], radii: [] },
      loaded: survey.census?.fonts?.loaded ?? [],
    });
  }
  return { plan, screens };
}

const ROWS = { c: "colours", t: "type", r: "radii" };
/** What a pointer names: { kind: "control" | "colours" | "type" | "radii", screen, item }. Throws when it names nothing. */
export function follow(evidence, pointer) {
  const m = /^([a-z0-9-]+)(?:\/([a-z0-9-]+)|#([ctr])(\d+))$/.exec(pointer), screen = m && evidence.screens.get(m[1]);
  if (!m) throw new Error(`"${pointer}" is not a pointer (screen/control or screen#c4)`);
  if (!screen) throw new Error(`${pointer}: no such screen was measured`);
  const item = m[2] ? screen.controls.get(m[2]) : screen.rows[ROWS[m[3]]][Number(m[4]) - 1];
  if (!item) throw new Error(`${pointer}: nothing there`);
  return { kind: m[2] ? "control" : ROWS[m[3]], screen, item };
}
