/**
 * Does a site refuse to be read by this? Its robots.txt is asked before a page is opened, never after.
 *
 * We are an automated reader run by a Claude agent, so a page is refused when the rules for every robot ("*") shut it, or the
 * rules for any of Claude's names do. A robots.txt that is not there refuses nothing; one that cannot be read does.
 */
export const NAMES = ["claude-user", "claudebot", "claude-searchbot", "claude-web", "anthropic-ai"];

/** [{ agents, rules: [{ allow, path }] }] */
export function groupsOf(text) {
  const groups = []; let open = null, ruled = false;
  for (const raw of text.split(/\r?\n/)) {
    const m = /^\s*([a-z-]+)\s*:\s*(.*)$/i.exec(raw.replace(/#.*$/, "")); if (!m) continue; const key = m[1].toLowerCase(), value = m[2].trim();
    if (key === "user-agent") { if (!open || ruled) { groups.push(open = { agents: [], rules: [] }); ruled = false; } open.agents.push(value.toLowerCase()); }
    else if ((key === "allow" || key === "disallow") && open) { ruled = true; if (value) open.rules.push({ allow: key === "allow", path: value }); }
  }
  return groups;
}
const fits = (rule, path) => new RegExp(`^${rule.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*").replace(/\\\$$/, "$")}`).test(path);
/** The rule that shuts a path for one name, or null: the longest one decides, and "allow" wins a tie. A name without rules of its own has those for "*". */
export function shutFor(groups, name, path) {
  const own = groups.filter((g) => g.agents.includes(name)), rules = (own.length ? own : groups.filter((g) => g.agents.includes("*"))).flatMap((g) => g.rules).filter((r) => fits(r.path, path)).sort((a, b) => b.path.length - a.path.length || b.allow - a.allow);
  return rules[0] && !rules[0].allow ? rules[0].path : null;
}
/** Why a page may not be read, in words; null when it may. */
export function refusalIn(text, url) {
  const { pathname, search } = new URL(url), groups = groupsOf(text);
  for (const name of ["*", ...NAMES]) { const rule = shutFor(groups, name, pathname + search); if (rule) return `robots.txt shuts ${rule} for ${name === "*" ? "every robot" : name}`; }
  return null;
}
const read = new Map();
export async function shutOut(url) {
  const { origin } = new URL(url); if (!read.has(origin)) read.set(origin, fetch(`${origin}/robots.txt`, { signal: AbortSignal.timeout(20000) }).then(async (r) => (r.ok ? { text: await r.text() } : r.status < 500 ? { text: "" } : { problem: `robots.txt answers ${r.status}` })).catch((e) => ({ problem: `robots.txt cannot be read (${e.name})` })));
  const { text, problem } = await read.get(origin); return problem ?? refusalIn(text, url);
}
