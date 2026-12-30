import type { CSSProperties } from "react";
import { labelOf, type ComponentSample, type Paint } from "@/lib/brand-page/recorded";
import { sidePadding } from "./copy";
import { InFace } from "./faces";
import "./sample.css";

const VARS: readonly [keyof Paint, string][] = [["fill", "bg"], ["text", "fg"], ["border", "bd"], ["shadow", "sh"], ["outline", "ol"], ["outlineOffset", "oo"], ["opacity", "op"], ["transform", "tf"], ["underline", "ul"]];
/** A state's paint as custom properties, so that the real pointer and the real keyboard bring it out (brand-page.css). */
const vars = (paint: Paint, prefix = "") => Object.fromEntries(VARS.flatMap(([key, name]) => (paint[key] === undefined ? [] : [[`--${prefix}${name}`, paint[key]]])));

/** One part, drawn from its recorded values. It answers the pointer and the keyboard only in the ways the file records. */
export function Sample({ sample: s, word, still = false }: { sample: ComponentSample; /** Its label when the file quotes none. */ word: string; still?: boolean }) {
  const paint = (...keys: string[]) => s.states.find((state) => keys.includes(state.key))?.paint ?? {};
  const hover = paint("hover"), press = paint("pressed", "active"), focus = paint("focus");
  const label = labelOf(s, word);
  const props = {
    className: "bp-pt",
    "data-type": s.type,
    style: {
      ...vars({ fill: s.fill, text: s.text, border: s.borderCss, shadow: s.shadow }), ...vars(hover, "h-"), ...vars(press, "a-"), ...vars(focus, "f-"),
      ...(focus.shadow && !focus.outline ? { "--f-ol": "none" } : {}),
      borderRadius: s.radius, height: s.height, padding: s.padding, fontSize: s.fontSize, fontWeight: s.fontWeight,
    } as CSSProperties,
  };
  const answers = !still && s.states.some((state) => ["hover", "pressed", "active", "focus"].includes(state.key));
  // No padding at the sides means the control has a width of its own. Where that is not recorded the room is this page's.
  const text = sidePadding(s) === 0 && s.type !== "input" ? <span className="bp-pt-room">{label}</span> : label;
  return answers ? <InFace as="button" type="button" face={s.family} {...props}>{text}</InFace> : <InFace face={s.family} {...props}>{text}</InFace>;
}
