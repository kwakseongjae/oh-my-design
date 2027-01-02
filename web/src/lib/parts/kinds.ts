/**
 * What kind of component each drawn part is, in the order the page of components shows them (data/part-kinds.json). A part
 * without a kind fails kinds.test.ts (the file says how to add one); one under "rest" stands on its brand's page only. `press` names the control of the
 * same file whose states a drawn button has: only where both are the same button, which the test checks by its values.
 */
import data from "@/data/part-kinds.json";

export const KINDS = ["bar", "button", "open", "card", "field", "tab", "row"] as const;
export type PartKindKey = (typeof KINDS)[number];

export const PART_KINDS = data.kinds as unknown as Readonly<Record<PartKindKey | "rest", readonly (readonly [brand: string, part: string])[]>>;
export const PART_BRANDS: readonly string[] = [...new Set(Object.values(PART_KINDS).flat().map(([brand]) => brand))];
export const PRESSES = data.press as unknown as readonly (readonly [brand: string, part: string, control: string])[];
export const pressOf = (brand: string, part: string) => PRESSES.find((p) => p[0] === brand && p[1] === part)?.[2];

/** On which windows a part is shown, when not on all: one that was measured for a desktop is never made so small that its words cannot be read, and a phone's bar stands on a phone. The line between them is in components-page.css. */
export type View = "wide" | "phone";
export const viewOf = (kind: PartKindKey, width: number): View | undefined => (width > 500 ? "wide" : kind === "bar" ? "phone" : undefined);
