/**
 * In which face a sample is set. A web face this site can load is asked for by its own name and nothing else. A face that
 * only comes with some devices is asked for first, and behind it stands a web face we load ourselves, so that the page can
 * say what a visitor sees on any device without looking at theirs: the next face in the file's own stack that loads, else
 * the stand-in measured for it, else the safe default of its script. A name that some systems answer with another face
 * (Arial) promises nothing, so it is not asked for: only the web face is, and the page names that. The rest is not drawn.
 */
import { getSubstitutes, type FontScript } from "@/lib/fonts/substitutes";
import { resolveRuntimeFont, webFace } from "@/lib/fonts/runtime-family";
import { isSystemFace, sampleFor, type Face } from "./recorded";

export const SCRIPT_LANG: Record<FontScript, string> = { latin: "en", hangul: "ko", kana: "ja", "han-hant": "zh-Hant", "han-hans": "zh-Hans" };
/** The owner's safe default per script (2026-10-13): never the brand's face, and named wherever it shows. */
const SAFE: Readonly<Record<string, string>> = { en: "Noto Sans", ko: "Noto Sans KR", ja: "Noto Sans JP", "zh-Hant": "Noto Sans TC", "zh-Hans": "Noto Sans SC" };

const APPLE_SYSTEM = /^(?:-apple-system|BlinkMacSystemFont)$/i;
/** On every iPhone and Mac. */
const ON_APPLE = /^(?:SF Pro|SF Compact|San Francisco|Apple SD Gothic Neo|PingFang|Hiragino|Heiti (?:TC|SC))\b/i;
/** On some devices, and which ones depends on their edition and language. */
const ON_SOME = /^(?:Helvetica Neue|Segoe UI|Malgun Gothic|맑은 고딕|Microsoft (?:JhengHei|YaHei)|微軟正黑體|Meiryo|Yu Gothic|Menlo|Consolas)\b/i;
/**
 * Names that are answered with another face: Android's font list maps them all to its own (AOSP data/fonts/fonts.xml), and
 * Chrome takes Arial and Helvetica, and the two Couriers, for each other (Blink's alternate_font_family.h). Both read 2026-12-29.
 */
const ANOTHER_ANSWERS = /^(?:Arial|Helvetica|Tahoma|Verdana|Georgia|Times(?: New Roman)?|Palatino|Baskerville|Courier(?: New)?|Monaco)$/i;
const SANS = /^(?:Arial|Helvetica|Tahoma|Verdana)$/i, FOR_CODE = /^(?:Menlo|Consolas)/i;
/** The name of one face in another language, which some systems know it by. */
const ALSO: Readonly<Record<string, string>> = { 微軟正黑體: "Microsoft JhengHei" };

export const plainName = (family: string) => family.replace(/ Variable$/, "");

/** `page`: the language of the page, for a face that covers it. */
export function faceOf(id: string, stack: string, page: "en" | "ko"): (Face & { lang: string }) | undefined {
  const families = stack.split(",").map((f) => f.replace(/['"]/g, "").trim()).filter(Boolean), first = families[0];
  if (!first) return undefined;
  const { mode } = resolveRuntimeFont(first), { lang } = sampleFor(first, page);
  if (mode === "real") {
    const { family } = webFace(first)!;
    return { css: `"${family}"`, needs: [family], lang };
  }
  const apple = APPLE_SYSTEM.test(first);
  // "system-ui": whatever each device uses, and the page calls it that.
  if (!apple && isSystemFace(first)) return { css: /mono/i.test(first) ? `${first}, monospace` : /^(?:sans-|ui-)?serif$|^ui-/i.test(first) ? `${first}, sans-serif` : "system-ui, sans-serif", needs: [], lang };
  const promised = !ANOTHER_ANSWERS.test(first);
  const on = apple || ON_APPLE.test(first) ? "apple" as const : ON_SOME.test(first) ? "some" as const : null;
  if (!on && promised) return undefined;

  const covers = (family: string) => lang === "en" || sampleFor(family, page).lang === lang;
  const named = apple ? families.find((f) => ON_APPLE.test(f) && sampleFor(f, page).lang === lang) : first;
  const measured = () => getSubstitutes(id).find((s) => (s.brandFamily === named || s.brandFamily === first) && SCRIPT_LANG[s.script] === lang && s.cssUrl)?.family;
  const loaded = families.slice(1).find((f) => resolveRuntimeFont(f).mode === "real" && covers(f));
  if (!on) {
    // What was measured for it is drawn at the weights its file gives (page.server.ts standing()).
    const web = loaded ? webFace(loaded)!.family : SANS.test(first) && !measured() ? SAFE[lang] : undefined;
    return web ? { css: `"${web}"`, needs: [web], lang, another: plainName(web) } : undefined;
  }
  const next = loaded ?? measured() ?? (FOR_CODE.test(first) ? undefined : SAFE[lang]);
  if (!next) return undefined;
  const web = webFace(next)?.family ?? next;
  // Apple's interface face answers to its own keyword, not to its name.
  const asked = [...(apple ? [] : [first]), ...(apple || /^SF /i.test(first) ? ["-apple-system", "BlinkMacSystemFont"] : []), ...(apple && named ? [named] : []), ...(ALSO[first] ? [ALSO[first]] : [])];
  return {
    css: [...asked.map((f) => (/^(?:-apple|Blink)/.test(f) ? f : `"${f}"`)), `"${web}"`].join(", "),
    needs: [web], lang,
    device: { name: named ?? (lang === "ko" ? "Apple SD Gothic Neo" : "San Francisco"), on, instead: plainName(web) },
  };
}
