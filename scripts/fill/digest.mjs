/**
 * A surveyed screen as at most 3 KB: what there is to press or fill in, one line for each look, so that a model can choose
 * the controls worth measuring (docs/workers/FILL_CONTROLS_BRIEF.md). It names rows (r12); findOf() turns a row into what
 * the probe looks for and refuses one that would not be found again.
 *
 * The ink is left out on purpose: a survey reads the wrapper's, and the label's own is measured with the states.
 */
import { paint } from "./parts.mjs";

const LIMIT = 3000;
const label = (r) => r.text || r.aria || r.ph || "";
const field = (r) => ["input", "textarea", "select"].includes(r.tag) || ["combobox", "searchbox", "textbox"].includes(r.role);
const lineOf = (r) => (r.border && r.border !== "none" ? r.border.replace(/rgba?\([^)]*\)/g, (c) => paint(c) ?? c) : null);
const drawn = (r) => (paint(r.bg) ?? "transparent") !== "transparent" || lineOf(r);

export function digestOf(screen) {
  const groups = new Map();
  const shape = (r) => [r.tag, r.role, r.type, r.radius, r.border, Math.round(r.h / 4), drawn(r) ? r.cls : "", r.landmark].join("|"), fills = new Map();
  for (const r of screen.survey.rows) (fills.get(shape(r)) ?? fills.set(shape(r), new Set()).get(shape(r))).add(r.bg);
  // Three fills of one shape are kinds of a control; more are covers and pictures, each in its own colour.
  const varied = (r) => fills.get(shape(r)).size > 3;
  screen.survey.rows.forEach((r, i) => {
    const look = `${shape(r)}|${varied(r) ? "" : r.bg}`;
    (groups.get(look) ?? groups.set(look, []).get(look)).push({ r, n: i + 1 });
  });
  const worth = ([{ r }]) => (field(r) ? 4 : 0) + (varied(r) ? 0 : drawn(r) ? 3 : 0) + (r.h >= 40 && r.w >= 200 && drawn(r) ? 2 : 0) + (r.role === "tab" ? 2 : 0) + (r.h >= 28 ? 0.5 : 0);
  const lines = [...groups.values()].sort((a, b) => worth(b) - worth(a) || a[0].n - b[0].n).map((group) => {
    const { r, n } = group[0], names = [...new Set(group.map(({ r }) => label(r).slice(0, 22)).filter(Boolean))], widths = group.map(({ r }) => r.w), few = names.slice(0, 4).map((t) => `"${t}"`).join(", ");
    return [`r${n}`, group.length > 1 ? `x${group.length}` : "", `${r.tag}${r.role ? `[${r.role}]` : ""}${r.type && r.type !== r.tag ? `:${r.type}` : ""}`, few || "no words", names.length > 4 ? `+${names.length - 4}` : "",
      `${Math.min(...widths)}${Math.max(...widths) - Math.min(...widths) > 1 ? `-${Math.max(...widths)}` : ""}x${r.h}`, r.radius !== "0px" ? `corner ${r.radius}` : "", varied(r) ? "each its own fill" : paint(r.bg) !== "transparent" ? `fill ${paint(r.bg)}` : "", lineOf(r) ? `line ${lineOf(r)}` : "",
      r.cls ? `.${r.cls.slice(0, 40)}` : "", r.landmark !== "-" ? r.landmark : "", `y ${r.y}`].filter(Boolean).join(" ");
  });
  const head = [`## ${screen.id}`, `${screen.survey.boot.title} · ${screen.url.replace(/^https?:\/\//, "").slice(0, 80)} · ${screen.viewport} · ${screen.why ?? ""}`];
  const out = [...head];
  for (const [i, text] of lines.entries()) {
    if ([...out, text].join("\n").length > LIMIT - 40) { out.push(`… ${lines.length - i} plainer looks left out`); break; }
    out.push(text);
  }
  return out.join("\n") + "\n";
}

const norm = (s) => String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase();
/** What the probe looks for, from a row: its words where it has some, its class where not, and which of several it is. */
export function findOf(rows, n) {
  const row = rows[n - 1];
  if (!row) throw new Error(`r${n}: no such row`);
  const words = label(row), whole = words.length < 60, first = row.cls?.split(".")[0];
  if (!words && !first) throw new Error(`r${n}: neither words nor a class to find it by`);
  const same = words
    ? (r) => r.tag === row.tag && [r.text, r.aria, r.ph].some((t) => (whole ? norm(t) === norm(words) : norm(t).includes(norm(words))))
    : (r) => r.tag === row.tag && r.cls?.split(".").includes(first);
  const nth = rows.filter(same).indexOf(row);
  return { ...(words ? { tag: row.tag, text: words, ...(whole ? { exact: true } : {}) } : { selector: `${row.tag}.${CSS_ESCAPE(first)}` }), ...(nth ? { nth } : {}) };
}
const CSS_ESCAPE = (name) => name.replace(/[^\w-]/g, (c) => `\\${c}`);
const KEY = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/**
 * picks.json → controls.json. picks: { "<screen>": [{ "row": "r12", "key": "login-submit", "why": "…" }] }.
 * Every row has to exist, to be found again, and to be picked once; at most six a screen. The size goes along, so that
 * states.mjs can tell when the probe measured another control than the one that was chosen.
 */
export function controlsFrom(picks, screens) {
  const problems = [], controls = {};
  for (const [id, list] of Object.entries(picks)) {
    const screen = screens.get(id);
    if (!screen) { problems.push(`${id}: no such screen`); continue; }
    if (!Array.isArray(list) || list.length > 6) { problems.push(`${id}: a list of at most six`); continue; }
    const seen = new Set(), out = [];
    for (const { row, key } of list) {
      const n = Number(/^r(\d+)$/.exec(row ?? "")?.[1]);
      if (!n || !KEY.test(key ?? "")) { problems.push(`${id}: ${JSON.stringify({ row, key })} needs a row like r12 and a name like login-submit`); continue; }
      if (seen.has(n) || out.some((c) => c.key === key)) { problems.push(`${id}: ${row} or ${key} is there twice`); continue; }
      seen.add(n);
      try { const r = screen.survey.rows[n - 1]; out.push({ key, find: findOf(screen.survey.rows, n), expect: { w: r?.w, h: r?.h } }); } catch (error) { problems.push(`${id}: ${error.message}`); }
    }
    if (out.length) controls[id] = { controls: out };
  }
  return { controls, problems };
}
