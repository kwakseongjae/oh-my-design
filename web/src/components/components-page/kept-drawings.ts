/**
 * From the server components to the client components of the same render, while the page is built: they are two copies of the
 * code in one process, so this stands on what both share. It never holds anything in a browser.
 */
const kept: Map<string, string> = ((globalThis as { omdDrawings?: Map<string, string> }).omdDrawings ??= new Map());

export const keepDrawing = (id: string, html: string) => void kept.set(id, html);

export function keptDrawing(id: string): string {
  const html = kept.get(id);
  // Better no build than a page without its drawings.
  if (html === undefined) throw new Error(`no drawing was kept for ${id} (components-page/drawing.tsx)`);
  return html;
}
