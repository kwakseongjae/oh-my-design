import type { CSSProperties } from "react";
import { labelOf, type ComponentSample, type Paint } from "@/lib/brand-page/recorded";
import { sidePadding } from "./copy";
import { InFace } from "./faces";
import "./sample.css";

const VARS: readonly [keyof Paint, string][] = [["fill", "bg"], ["text", "fg"], ["border", "bd"], ["shadow", "sh"], ["outline", "ol"], ["outlineOffset", "oo"], ["opacity", "op"], ["transform", "tf"], ["filter", "fi"], ["underline", "ul"]];
/** A state's paint as custom properties, so that the real pointer and the real keyboard bring it out (brand-page.css). */
const vars = (paint: Paint, prefix = "") => Object.fromEntries(VARS.flatMap(([key, name]) => (paint[key] === undefined ? [] : [[`--${prefix}${name}`, paint[key]]])));

/** What a control looks like at rest, near the pointer (h), pressed (a) and reached by the keyboard (f), each as far as its file records it. */
export function paintVars(s: ComponentSample) {
  const paint = (...keys: string[]) => s.states.find((state) => keys.includes(state.key))?.paint ?? {};
  return { ...vars({ fill: s.fill, text: s.text, border: s.borderCss, shadow: s.shadow }), ...vars(paint("hover"), "h-"), ...vars(paint("pressed", "active"), "a-"), ...vars(paint("focus"), "f-") };
}

/** One part, drawn from its recorded values. It answers the pointer and the keyboard only in the ways the file records. */
export function Sample({ sample: s, word, still = false }: { sample: ComponentSample; /** Its label when the file quotes none. */ word: string; still?: boolean }) {
  const pressState = s.press ?? (s.states.some((state) => state.key === "pressed" || state.key === "active") ? "read" : "unrecorded");
  const label = labelOf(s, word);
  const props = {
    className: "bp-pt",
    "data-type": s.type,
    "data-press": pressState,
    style: {
      ...paintVars(s),
      borderRadius: s.radius, height: s.height, padding: s.padding, fontSize: s.fontSize, fontWeight: s.fontWeight,
    } as CSSProperties,
  };
  const answers = !still && s.states.some((state) => ["hover", "pressed", "active", "focus"].includes(state.key));
  // No padding at the sides means the control has a width of its own. Where that is not recorded the room is this page's.
  const text = sidePadding(s) === 0 && s.type !== "input" ? <span className="bp-pt-room">{label}</span> : label;
  return answers ? <InFace as="button" type="button" face={s.family} {...props}>{text}</InFace> : <InFace face={s.family} {...props}>{text}</InFace>;
}
