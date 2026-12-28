/**
 * One switch for the dark pages (styles/dark.css), read when the site is built: OMD_DARK=1 lets every page follow the
 * device, anything else keeps the site light. It stays unset in production until every page has a dark form
 * (owner, 2026-12-28); a preview sets it. Server only: the client reads the result from <html data-scheme>.
 */
export function deviceScheme(env: Record<string, string | undefined> = process.env): "device" | undefined {
  return env.OMD_DARK === "1" ? "device" : undefined;
}
