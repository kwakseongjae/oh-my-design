/** Where a part that is wider than the phone opens: at the first thing to be seen in it, not on an empty stretch. */

/** One element of a drawn part, from the left of what is moved with a finger. */
export interface Thing {
  left: number; width: number; height: number;
  /** Words or a sign. */
  ink?: boolean;
  /** A colour, a gradient or a shadow of its own. */
  paint?: boolean;
  outline?: boolean;
  /** `ratio`: width over height of the picture itself. */
  photo?: { fit: string; ratio: number };
}

/** The room left before the first thing. */
const MARGIN = 20;

export function firstSeen(things: readonly Thing[], part: number): number {
  return Math.min(...things.flatMap(({ left, width, height, ink, paint, outline, photo }) => {
    if (photo) return photo.fit === "contain" ? [left + Math.max(0, width - height * photo.ratio) / 2] : [left];
    // What goes from edge to edge is the ground, or a line across it.
    return ink || outline || (paint && width < part * 0.98) ? [left] : [];
  }));
}

export function opensAt(things: readonly Thing[], part: number): number {
  const first = firstSeen(things, part);
  return Number.isFinite(first) && first > MARGIN * 2 ? Math.round(first - MARGIN) : 0;
}

/**
 * How far it is moved when a phone's width begins: where the reader left it (`left`; a wider window, a phone on its side, has
 * room for all of it and forgets that), else where it stands, else at the first thing.
 */
export const standsAt = (left: number | undefined, now: number, first: () => number): number => left ?? (now || first());

/** The elements of a drawn part as they stand on the page. */
export function thingsIn(stage: HTMLElement, part: HTMLElement): Thing[] {
  const from = stage.getBoundingClientRect().left - stage.scrollLeft, words = document.createRange();
  return [part, ...part.querySelectorAll<HTMLElement>("*:not(svg *)")].map((el) => {
    const style = getComputedStyle(el), spoken = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()); if (spoken) words.selectNodeContents(el);
    const { left, width, height } = (spoken ? words : el).getBoundingClientRect();
    return {
      left: left - from, width, height, ink: spoken || el.tagName === "svg",
      paint: style.backgroundColor !== "rgba(0, 0, 0, 0)" || style.backgroundImage !== "none" || style.boxShadow !== "none",
      outline: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0,
      photo: el instanceof HTMLImageElement ? { fit: style.objectFit, ratio: Number(el.getAttribute("width")) / Number(el.getAttribute("height")) || 1 } : undefined,
    };
  }).filter((t) => t.width >= 1 && t.height >= 1);
}
