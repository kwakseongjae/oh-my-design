/** The rules for everyone and for each name of the agent running the reader all have to let it in. */
export const NAMES = ["claude-user", "claudebot", "claude-searchbot", "claude-web", "anthropic-ai"];

/** A run of names shares the rules that follow it. Even an empty rule ends the run of names. */
export function groupsOf(text) {
  const groups = [];
  if (/^\s*</.test(text)) return groups; // a site that serves its home page for a missing file
  let open = null, ruled = false;
  for (const raw of text.split(/\r\n?|\n/)) {
    const line = /^\s*([a-z-]+)\s*:\s*([^#]*)/i.exec(raw);
    if (!line) continue;
    const key = line[1].toLowerCase(), value = line[2].trim();
    if (key === "user-agent" && value) {
      if (!open || ruled) {
        open = { agents: [], rules: [] };
        groups.push(open);
        ruled = false;
      }
      open.agents.push(value.toLowerCase());
    } else if (open && (key === "allow" || key === "disallow")) {
      ruled = true;
      if (value) open.rules.push({ allow: key === "allow", path: value });
    }
  }
  return groups;
}

// RFC 9309 §2.2.2: decode only unreserved bytes. %2F is not a slash, and %2A is not a wildcard.
function comparable(path) {
  return path.replace(/%[\da-f]{2}|[^!-~]/giu, (part) => {
    if (!part.startsWith("%")) return encodeURIComponent(part);
    const char = String.fromCharCode(parseInt(part.slice(1), 16));
    return /[a-z0-9._~-]/i.test(char) ? char : part.toUpperCase();
  });
}

// Match literal pieces in order. A long string of stars in somebody else's file must not make a regexp backtrack.
function fits(rule, path) {
  const end = rule.endsWith("$");
  const parts = (end ? rule.slice(0, -1) : rule).split("*");
  if (parts.length === 1) return end ? path === parts[0] : path.startsWith(parts[0]);
  if (!path.startsWith(parts[0])) return false;
  let from = parts[0].length;
  for (let i = 1; i < parts.length; i++) {
    const part = parts[i];
    if (end && i === parts.length - 1) return from + part.length <= path.length && path.endsWith(part);
    const at = path.indexOf(part, from);
    if (at < 0) return false;
    from = at + part.length;
  }
  return true;
}

/** Read all groups for the name together. Only a name without a group inherits "*". */
export function shutFor(groups, name, path) {
  const own = groups.filter((group) => group.agents.includes(name.toLowerCase()));
  const target = comparable(path);
  if (target === "/robots.txt") return null;
  let best = null, length = 0;
  for (const group of own.length ? own : groups.filter((group) => group.agents.includes("*"))) {
    for (const rule of group.rules) {
      const pattern = comparable(rule.path);
      if (pattern.length < length || (pattern.length === length && !rule.allow) || !fits(pattern, target)) continue;
      best = rule;
      length = pattern.length;
    }
  }
  return best && !best.allow ? best.path : null;
}

function robotsReason(groups, { pathname, search }) {
  for (const name of ["*", ...NAMES]) {
    if (name !== "*" && !groups.some((group) => group.agents.includes(name))) continue;
    const rule = shutFor(groups, name, pathname + search);
    if (rule) return `robots.txt shuts ${rule} for ${name === "*" ? "every robot" : name}`;
  }
  return null;
}

export function refusalIn(text, url) {
  return robotsReason(groupsOf(text), new URL(url));
}

async function readRules(origin) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(`${origin}/robots.txt`, {
        headers: { "user-agent": "AutomatedReader/1.0" }, redirect: "follow", signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) return { groups: groupsOf(await response.text()) };
      await response.body?.cancel().catch(() => {});
      if (response.status >= 400 && response.status < 500) return { groups: [] };
      if (attempt) return { problem: `robots.txt answers ${response.status}` };
    } catch (error) {
      if (attempt) return { problem: `robots.txt cannot be read (${error.name})` };
    }
  }
}

// Share the pending read too: two windows opened together ask once.
const robotsByOrigin = new Map();
export async function shutOut(url) {
  const at = new URL(url);
  if (!/^https?:$/.test(at.protocol)) return null;
  const host = at.hostname.replace(/\.$/, "");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(host);
  if (host.endsWith(".localhost") || host.endsWith(".test")) return null;
  // Only the loopback server on the ephemeral port chosen by check-refusals can opt in.
  if (local && !(at.protocol === "http:" && at.port && at.port === process.env.OMD_TEST_ROBOTS_PORT)) return null;
  if (!robotsByOrigin.has(at.origin)) robotsByOrigin.set(at.origin, readRules(at.origin));
  const { groups, problem } = await robotsByOrigin.get(at.origin);
  return problem ?? robotsReason(groups, at);
}
