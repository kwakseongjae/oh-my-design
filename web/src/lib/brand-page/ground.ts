/** What a drawn part stands on, for the page and the share card alike. */
import { contrastRatio } from "@/lib/contrast";
import type { ComponentSample } from "./recorded";

/** The ground is white. White text on no fill would vanish there, and so would a white control with no edge. */
export const groundFor = (s: ComponentSample): "dark" | "soft" | undefined => {
  const near = (v?: string) => /^#[0-9a-f]{6}$/i.test(v ?? "") && contrastRatio(v!, "#ffffff") < 1.08;
  const alpha = /^(?:rgb|hsl)a?\(.*[,/]\s*([\d.]+)(%?)\s*\)$/.exec(s.fill && s.fill.split(/[,/]/).length > 3 ? s.fill : "");
  const clear = s.fill === undefined || s.fill === "transparent" || (alpha !== null && Number(alpha[1]) / (alpha[2] ? 100 : 1) < 0.5);
  if (clear && /^#[0-9a-f]{6}$/i.test(s.text ?? "") && contrastRatio(s.text!, "#ffffff") < 1.6) return "dark";
  return near(s.fill) && !s.borderCss && !s.shadow ? "soft" : undefined;
};
