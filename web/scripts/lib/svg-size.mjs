/**
 * The size an SVG is drawn at, in its own units: the viewBox, else width and height. Used by scripts/logo-sizes.mjs,
 * which writes it into the logo data, and by the test that reads every file again.
 * @param {string} svg
 * @returns {{ width: number; height: number } | null}
 */
export function svgSize(svg) {
  const tag = svg.match(/<svg\b[^>]*>/i)?.[0] ?? "";
  const attribute = (/** @type {string} */ name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1];
  const box = attribute("viewBox")?.trim().split(/[\s,]+/).map(Number);
  const [width, height] = box?.length === 4 ? box.slice(2) : [parseFloat(attribute("width") ?? ""), parseFloat(attribute("height") ?? "")];
  if (!(width > 0 && height > 0)) return null;
  const round = (/** @type {number} */ n) => Math.round(n * 100) / 100;
  return { width: round(width), height: round(height) };
}
