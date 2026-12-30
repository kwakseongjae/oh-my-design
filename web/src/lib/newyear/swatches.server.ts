import { REGISTRY_BY_ID } from "@/data/registry.generated";
import type { Look } from "./looks";

/** The colours behind a brand's look, by their names in web/references/<id>/DESIGN.md. */
const FROM: Partial<Record<Look, readonly [string, ...string[]]>> = {
  toss: ["toss", "primary", "foreground", "weak-background", "surface"],
  karrot: ["karrot", "primary", "foreground", "brand-tint", "muted"],
  line: ["line", "primary", "foreground", "text-secondary", "outline"],
  apple: ["apple", "canvas", "foreground", "muted", "primary"],
  linear: ["linear.app", "primary", "canvas", "foreground", "muted"],
};

export type Swatches = Partial<Record<Look, readonly string[]>>;

/** As recorded today. A colour the reference does not have is left out, never replaced. */
export function swatches(): Swatches {
  return Object.fromEntries(Object.entries(FROM).map(([look, [id, ...names]]) => {
    const colors: Readonly<Record<string, string>> = REGISTRY_BY_ID[id]?.tokens?.colors ?? {};
    return [look, names.flatMap((name) => (/^#[0-9a-f]{6}$/i.test(colors[name] ?? "") ? [colors[name].toLowerCase()] : []))];
  }));
}
